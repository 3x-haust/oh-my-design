import { readFileSync, realpathSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import type { ProjectWriteAdapter } from '../runtime/project-write.ts';
import { projectRelative } from './archive.ts';
import { put, THIN_ARCHIVE, ThinError } from './state.ts';
import { compareStructure } from './structure.ts';
import { VIEWPORTS } from './capture.ts';

export type ReviewView = keyof typeof VIEWPORTS | 'frame';
type Capture = { path: string; image: PNG; width: number; height: number; cropped: boolean };

// Review the first screen at equal CSS scale. Never stretch a short drawing to fill a tall phone.
// A print/deck frame keeps its full aspect ratio, including the bottom edge.
function capture(root: string, path: string, file: string, view: ReviewView): Capture {
  const relative = projectRelative(realpathSync(root), file);
  const stats = statSync(file);
  if (relative.startsWith(THIN_ARCHIVE + '/') || relative.startsWith('.omd/thin/review/') ||
      !/\.png$/i.test(relative) || !stats.isFile() || stats.size > 64 * 1024 * 1024) {
    throw new ThinError(`review needs a current project PNG up to 64 MB: ${path}`);
  }
  const bytes = readFileSync(file);
  if (bytes.length < 24 || bytes.readUInt32BE(16) * bytes.readUInt32BE(20) > 32_000_000) {
    throw new ThinError(`invalid or oversized PNG: ${path}`);
  }
  const source = PNG.sync.read(bytes);
  const { width, height } = source;
  const frame = view === 'frame' ? { width, height } : VIEWPORTS[view];
  const scale = view === 'frame' ? Math.min(640 / width, 860 / height) : Math.min(640 / frame.width, 1) * frame.width / width;
  const w = Math.max(1, Math.round(width * scale));
  const h = view === 'frame' ? Math.max(1, Math.round(height * scale))
    : Math.max(1, Math.min(Math.round(height * scale), Math.round(w * frame.height / frame.width)));
  // Map the rounded frame dimensions to the entire source, including its last row and column.
  const column = (x: number) => Math.floor(view === 'frame' ? x * width / w : x / scale);
  const rowAt = (y: number) => Math.floor(view === 'frame' ? y * height / h : y / scale);
  const image = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = column(x), y0 = rowAt(y);
    const right = Math.min(width, Math.max(x0 + 1, column(x + 1)));
    const bottom = Math.min(height, Math.max(y0 + 1, rowAt(y + 1)));
    const offset = (y * w + x) * 4;
    const sum = [0, 0, 0];
    for (let row = y0; row < bottom; row++) for (let col = x0; col < right; col++) {
      const i = (row * width + col) * 4;
      const alpha = source.data[i + 3]! / 255;
      for (let c = 0; c < 3; c++) sum[c]! += source.data[i + c]! * alpha + 255 * (1 - alpha);
    }
    for (let c = 0; c < 3; c++) image.data[offset + c] = Math.round(sum[c]! / ((right - x0) * (bottom - y0)));
    image.data[offset + 3] = 255;
  }
  return { path, width, height, image, cropped: Math.round(height * scale) > h };
}

function grid(images: PNG[], columns: number): Buffer {
  const gap = 12;
  const w = Math.max(...images.map(image => image.width)) + gap;
  const h = Math.max(...images.map(image => image.height)) + gap;
  const sheet = new PNG({ width: w * Math.min(columns, images.length) + gap, height: h * Math.ceil(images.length / columns) + gap });
  sheet.data.fill(38);
  for (let i = 3; i < sheet.data.length; i += 4) sheet.data[i] = 255;
  images.forEach((image, index) => PNG.bitblt(image, sheet, 0, 0, image.width, image.height, gap + (index % columns) * w, gap + Math.floor(index / columns) * h));
  return PNG.sync.write(sheet);
}

// Compare colour and local contrast in tiles. Small shifts in text rendering matter less than
// a missing illustration, a new panel or a much busier region. These are leads for inspection.
function tile(image: PNG, x: number, y: number, right: number, bottom: number) {
  let r = 0, g = 0, b = 0, squares = 0;
  const count = (right - x) * (bottom - y);
  for (let row = y; row < bottom; row++) for (let col = x; col < right; col++) {
    const i = (row * image.width + col) * 4;
    const red = image.data[i]!, green = image.data[i + 1]!, blue = image.data[i + 2]!;
    r += red; g += green; b += blue;
    squares += red ** 2 + green ** 2 + blue ** 2;
  }
  r /= count; g /= count; b /= count;
  return { r, g, b, contrast: Math.sqrt(Math.max(0, squares / count - r ** 2 - g ** 2 - b ** 2) / 3) };
}

function compare(target: PNG, actual: PNG) {
  const width = Math.min(target.width, actual.width), height = Math.min(target.height, actual.height);
  const heat = new PNG({ width, height });
  const areas = new Map<string, { change: number; contrast: number; light: number; pixels: number }>();
  const size = Math.max(4, Math.round(width / 36));
  for (let y = 0; y < height; y += size) for (let x = 0; x < width; x += size) {
    const right = Math.min(width, x + size), bottom = Math.min(height, y + size);
    const a = tile(target, x, y, right, bottom), b = tile(actual, x, y, right, bottom);
    const contrast = b.contrast - a.contrast;
    const change = Math.hypot(b.r - a.r, b.g - a.g, b.b - a.b, 2 * contrast) / 2;
    const region = ['top', 'middle', 'bottom'][Math.floor(1.5 * (y + bottom) / height)] + '-' +
      ['left', 'centre', 'right'][Math.floor(1.5 * (x + right) / width)];
    const area = areas.get(region) ?? { change: 0, contrast: 0, light: 0, pixels: 0 };
    const pixels = (right - x) * (bottom - y);
    area.pixels += pixels;
    area.change += pixels * change;
    area.contrast += pixels * contrast;
    area.light += pixels * (b.r + b.g + b.b - a.r - a.g - a.b) / 3;
    areas.set(region, area);
    const intensity = Math.min(1, change / 80);
    for (let row = y; row < bottom; row++) for (let col = x; col < right; col++) {
      const i = (row * width + col) * 4;
      heat.data[i] = 20 + 98 * intensity;
      heat.data[i + 1] = 24 + 76 * intensity ** 2;
      heat.data[i + 2] = 36;
      heat.data[i + 3] = 255;
    }
  }
  const differences = [...areas].map(([region, a]) => ({
    region, change: Math.round(a.change / a.pixels), contrastDelta: Math.round(a.contrast / a.pixels), rgbMeanDelta: Math.round(a.light / a.pixels),
  })).filter(area => area.change > 0).sort((a, b) => b.change - a.change);
  return { heat, differences, structure: compareStructure(target, actual, heat) };
}

// Compare the spatial distribution of detail, without matching colours or copy. Ignore the
// outer navigation bands. Shared chrome by itself must not make two work areas look alike.
const LAYOUT_COLS = 12;
const WORK_COLS = LAYOUT_COLS - 3;
function layout(image: PNG): number[] {
  const cols = LAYOUT_COLS, rows = 15;
  if (image.width < cols * 2 || image.height < rows * 2) return [];
  const cells: number[] = [];
  const left = (i: number) => Math.floor(image.width * i / cols);
  const top = (i: number) => Math.floor(image.height * i / rows);
  for (let y = 2; y < rows - 2; y++) for (let x = 2; x < cols - 1; x++) {
    cells.push(tile(image, left(x), top(y), left(x + 1), top(y + 1)).contrast);
  }
  return cells;
}

function normalized(cells: number[]): number[] {
  if (!cells.length) return [];
  const mean = cells.reduce((sum, value) => sum + value, 0) / cells.length;
  const centred = cells.map(value => value - mean);
  const norm = Math.hypot(...centred);
  if (norm < 1 || cells.filter(value => value > mean).length < 8) return [];
  return centred.map(value => value / norm);
}

// Letterbox edges dominate the correlation even when the slides inside have nothing in common.
function hasEmptyBands({ width, height, data }: PNG): boolean {
  const band = Math.floor(height / 5);
  if (band === 0) return false;
  for (const row of [0, height - band]) {
    for (let i = row * width * 4; i < (row + band) * width * 4; i += 4) {
      for (let c = 0; c < 3; c++) if (Math.abs(data[i + c]! - data[c]!) > 4) return false;
    }
  }
  return true;
}

// At phone scale a stack of full-width panels can survive a complete change of copy,
// charts and theme. Look for aligned gutters, not individual table rules or shared chrome.
function panelGaps({ width, height, data }: PNG): number[] {
  const edges: number[] = [];
  for (let y = Math.ceil(height * 0.12); y < height * 0.88; y++) {
    let lighter = 0, darker = 0;
    for (let i = y * width * 4, end = i + width * 4; i < end; i += 4) {
      const j = i - 4 * width;
      const delta = data[i]! + data[i + 1]! + data[i + 2]! - data[j]! - data[j + 1]! - data[j + 2]!;
      if (delta >= 12) lighter++;
      if (delta <= -12) darker++;
    }
    if (Math.max(lighter, darker) >= width * 0.7 && y - (edges.at(-1) ?? -5) > 4) edges.push(y);
  }
  const gaps: number[] = [];
  for (let i = 1; i < edges.length; i++) {
    const from = edges[i - 1]!, to = edges[i]!;
    if (to - from >= 6 && to - from <= 28 && from - (gaps.at(-1) ?? -60) >= 60) {
      gaps.push(Math.round((from + to) / 2));
    }
  }
  return gaps;
}

// A different font or a little extra padding moves each successive gutter farther
// down the phone. Compare the first three gaps only for regular, tall panels.
function similarPanelSpacing(a: number[], b: number[]): boolean {
  if (a.length < 3 || b.length < 3 || Math.abs(a[0]! - b[0]!) > 16) return false;
  const steps = [a, b].flatMap(gaps => [gaps[1]! - gaps[0]!, gaps[2]! - gaps[1]!]);
  const shortest = Math.min(...steps);
  return shortest >= 84 && Math.max(...steps) <= 1.12 * shortest;
}

function sharedStacks(screens: Capture[]): string[] {
  const gaps = screens.map(screen => panelGaps(screen.image));
  const notes: string[] = [];
  for (const [i, a] of gaps.entries()) for (let j = i + 1; j < gaps.length; j++) {
    const b = gaps[j]!;
    const match = a.filter(y => b.some(other => Math.abs(y - other) <= 3));
    if (match.length >= 3) {
      notes.push(`Aligned mobile panels in ${screens[i]!.path} and ${screens[j]!.path} near y=${match.join(', ')}px. Check whether the same stack delays different tasks.`);
    } else if (similarPanelSpacing(a, b)) {
      notes.push(`Similarly spaced mobile panels in ${screens[i]!.path} and ${screens[j]!.path} near y=${a.slice(0, 3).join(', ')} vs ${b.slice(0, 3).join(', ')}px. Check what each task needs before the first action.`);
    }
    if (notes.length === 3) return notes;
  }
  return notes;
}

function repeatedLayouts(screens: Capture[]) {
  if (screens.length < 2) return [];
  const layouts = screens.map(screen => layout(screen.image));
  const pairs: { paths: string[]; correlation: number }[] = [];
  for (const [i, left] of layouts.entries()) for (let j = i + 1; j < layouts.length; j++) {
    const right = layouts[j]!;
    if (!left.length || !right.length) continue;
    // A common empty tail inflates correlation for short tools. Trim the same rows
    // from both, preserving vertical alignment and content present on just one side.
    let end = left.length;
    while (end && left.slice(end - WORK_COLS, end).every((v, k) => v <= 4 && right[end - WORK_COLS + k]! <= 4)) {
      end -= WORK_COLS;
    }
    // Keep ordinary bottom padding. Only discount a blank tail taking up
    // at least a quarter of the work area on both screens.
    if (end > left.length * 0.75) end = left.length;
    const a = normalized(left.slice(0, end)), b = normalized(right.slice(0, end));
    if (!a.length || !b.length) continue;
    const correlation = a.reduce((sum, value, k) => sum + value * b[k]!, 0);
    // Only strong correlations are worth a second look. Repeated states often share the same layout on purpose.
    if (correlation >= 0.7) pairs.push({ paths: [screens[i]!.path, screens[j]!.path], correlation });
  }
  return pairs.sort((a, b) => b.correlation - a.correlation).map(pair => pair.paths);
}

/** Kept outside result/ and packet/ so neither the target nor the analysis reaches the blind reviewer. */
export function reviewScreens(writer: ProjectWriteAdapter, view: ReviewView, paths: string[], comp?: string) {
  if (!paths.length || paths.length > 16 || new Set(paths).size !== paths.length) throw new ThinError('review takes 1 to 16 distinct screen paths');
  const inputs = comp === undefined ? paths : [...paths, comp];
  const files = inputs.map(path => realpathSync(join(writer.projectRoot, projectRelative(writer.projectRoot, path))));
  if (new Set(files).size !== files.length) throw new ThinError('review needs distinct captures and a separate comp');
  const read = (path: string, index: number) => capture(writer.projectRoot, path, files[index]!, view);
  const screens = paths.map(read);
  const target = comp === undefined ? null : read(comp, paths.length);
  const first = screens[0]!;
  const notes: string[] = [];
  for (const screen of screens) {
    if (view !== 'frame' && (screen.width !== VIEWPORTS[view].width || screen.path.endsWith(view === 'mobile' ? '-desktop.png' : '-mobile.png'))) {
      notes.push(`${screen.path}: verify ${view} viewport (${screen.width}px source)`);
    }
  }
  const comparable = screens.filter(screen => !hasEmptyBands(screen.image));
  if (screens.length > 1 && comparable.length < screens.length) {
    notes.push(`Skipped layout matching for ${screens.length - comparable.length} captures with empty top and bottom bands. Review the content frame directly.`);
  }
  const repeated = repeatedLayouts(comparable);
  if (view === 'mobile' && comparable.length > 1) notes.push(...sharedStacks(comparable));
  const dir = '.omd/thin/review';
  const overview = `${dir}/${view}.png`;
  const match = target && `${dir}/${view}-match.png`;
  const comparison = target && compare(target.image, first.image);
  if (target && match && comparison) {
    if (target.image.height !== first.image.height || target.image.width !== first.image.width ||
        (target.cropped && target.height * target.image.width / target.width > target.image.height * 1.02)) {
      notes.push('Frame mismatch: compare only the shared top-left area. Check the crop before drawing conclusions.');
    }
    put(writer, match, grid([target.image, first.image, comparison.heat], 3));
  }
  put(writer, overview, grid(screens.map(screen => screen.image), view === 'mobile' ? 4 : 3));
  // Report locations on the original PNG that owns the strokes. A phone render
  // may be long and a comp may use a different device pixel ratio.
  const structure = target && comparison ? comparison.structure.map(area => {
    const source = area.direction === 'lost' ? target : first;
    const sx = source.width / source.image.width, sy = source.cropped ? sx : source.height / source.image.height;
    const x = Math.floor(area.x * sx), y = Math.floor(area.y * sy);
    const width = Math.min(source.width, Math.ceil((area.x + area.width) * sx)) - x;
    const height = Math.min(source.height, Math.ceil((area.y + area.height) * sy)) - y;
    return { direction: area.direction, region: area.region, path: source.path, x, y, width, height };
  }) : [];
  const summary = ({ path, width, height, cropped }: Capture) => ({ path, width, height, cropped });
  return { view, overview, repeated, screens: screens.map(summary), match, target: target && summary(target),
    structure, differences: comparison?.differences ?? [], notes };
}
