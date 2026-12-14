import type { PNG } from 'pngjs';

// Compare local boundaries rather than absolute colours. A strong edge in one capture
// can match a much fainter edge of the same orientation in the other, in either polarity.
function edges(image: PNG, width: number, height: number) {
  const mask = new Uint8Array(width * height);
  const step = image.width * 4;
  const delta = (a: number, b: number) => Math.max(
    Math.abs(image.data[a]! - image.data[b]!),
    Math.abs(image.data[a + 1]! - image.data[b + 1]!),
    Math.abs(image.data[a + 2]! - image.data[b + 2]!));
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const at = (y * image.width + x) * 4;
    const dx = delta(at - 4, at + 4), dy = delta(at - step, at + step);
    // Low bits are possible matches, high bits are candidates worth inspecting.
    mask[y * width + x] = (dx >= 18 ? 1 : 0) | (dy >= 18 ? 2 : 0) |
      (dx >= 72 ? 4 : 0) | (dy >= 72 ? 8 : 0);
  }
  return mask;
}

type Direction = 'lost' | 'added';

function unmatched(source: Uint8Array, other: Uint8Array, heat: PNG, direction: Direction) {
  const { width, height } = heat;
  const tolerance = Math.max(1, Math.round(width / 200));
  const cell = Math.max(4, Math.round(width / 44));
  const cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
  const counts = new Uint16Array(cols * rows);
  const near = (x: number, y: number, axis: number) => {
    for (let row = Math.max(0, y - tolerance); row <= Math.min(y + tolerance, height - 1); row++) {
      for (let col = Math.max(0, x - tolerance); col <= Math.min(x + tolerance, width - 1); col++) {
        if (other[row * width + col]! & axis) return true;
      }
    }
    return false;
  };
  const ink = direction === 'lost' ? [255, 96, 78] : [49, 224, 247];
  for (let i = 0; i < source.length; i++) {
    const axis = source[i]! >> 2;
    if (!axis || (other[i]! & axis)) continue;
    const x = i % width, y = Math.floor(i / width);
    if (near(x, y, axis)) continue;
    counts[Math.floor(y / cell) * cols + Math.floor(x / cell)]!++;
    heat.data.set(ink, i * 4);
  }

  // Join nearby strokes into one inspection area, even across the coarse colour grid.
  // Keep removals and additions separate so a decorative addition cannot crowd out a loss.
  const clusters = [];
  for (let i = 0; i < counts.length; i++) {
    if (counts[i]! < 2) continue;
    const queue = [i];
    let left = cols, right = 0, top = rows, bottom = 0, pixels = 0, coverage = 0;
    while (queue.length) {
      const index = queue.pop()!;
      if (counts[index]! < 2) continue;
      pixels += counts[index]!;
      // One stroke across a cell is enough to represent its extent. Dense hatching
      // in a small patch should not outrank a change that spans the whole title.
      coverage += Math.min(cell, counts[index]!);
      counts[index] = 0;
      const x = index % cols, y = Math.floor(index / cols);
      left = Math.min(left, x); top = Math.min(top, y);
      right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
      for (let row = Math.max(0, y - 1); row <= Math.min(y + 1, rows - 1); row++) {
        for (let col = Math.max(0, x - 1); col <= Math.min(x + 1, cols - 1); col++) {
          if (counts[row * cols + col]! >= 2) queue.push(row * cols + col);
        }
      }
    }
    if (pixels < Math.max(20, width / 10)) continue;
    const x = left * cell, y = top * cell;
    const w = Math.min(width, right * cell) - x, h = Math.min(height, bottom * cell) - y;
    const region = ['top', 'middle', 'bottom'][Math.floor(3 * (y + h / 2) / height)] + '-' +
      ['left', 'centre', 'right'][Math.floor(3 * (x + w / 2) / width)];
    clusters.push({ direction, region, x, y, width: w, height: h, coverage });
  }
  return clusters.sort((a, b) => b.coverage - a.coverage).slice(0, 3);
}

/** Shared preview coordinates. Unmatched strokes can be decoration, not necessarily missing content. */
export function compareStructure(target: PNG, actual: PNG, heat: PNG) {
  const a = edges(target, heat.width, heat.height), b = edges(actual, heat.width, heat.height);
  return [...unmatched(a, b, heat, 'lost'), ...unmatched(b, a, heat, 'added')];
}
