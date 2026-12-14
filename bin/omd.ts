#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PUBLIC_COMMANDS } from './cli/public-surface.ts';
import { ROOT, bootstrapNativeArgs } from './cli/runtime.ts';

async function main(): Promise<never> {
  const args = await bootstrapNativeArgs(process.argv.slice(2));
  const command = args[0];

  if (command === '--version') {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as { version: string };
    console.log(pkg.version);
    process.exit(0);
  }
  if (command === 'help' || command === '--help' || command === '-h') {
    const help = await import('./commands/help.ts');
    if (!args.includes('--all') && existsSync(join(process.cwd(), '.omd/thin/state.json'))) return help.printThinUsage();
    return help.printUsage(0);
  }
  if (command === undefined) return (await import('./commands/help.ts')).printUsage();

  if (command === 'lifecycle') return (await import('./commands/lifecycle.ts')).runLifecycle(args);
  if (['route', 'schema', 'stage', 'guard'].includes(command)) {
    return (await import('./commands/route.ts')).runRouteGroup(args);
  }
  if (command === 'ref') return (await import('./commands/references.ts')).runReferences(args);
  if (['feedback', 'language', 'ai-judgment', 'locale'].includes(command)) {
    return (await import('./commands/context.ts')).runContext(args);
  }
  if (['first-render', 'render', 'record', 'check', 'probe', 'flow-probe', 'slop', 'lighthouse', 'measure'].includes(command)) {
    return (await import('./commands/inspection.ts')).runInspection(args);
  }
  if (command === 'figma' || command === 'target') {
    return (await import('./commands/figma.ts')).runFigma(args);
  }
  if (command === 'taste') return (await import('./commands/taste.ts')).runTaste(args);
  if (command === 'studio') return (await import('./commands/studio.ts')).runStudio(args);
  if (command === 'brief') return (await import('./commands/brief.ts')).runBrief(args);
  if (command === 'imagegen') return (await import('./commands/brief.ts')).runImagegen(args);
  if (command === 'thin') return (await import('./commands/thin.ts')).runThin(args);
  if (['pack', 'doctor', 'browser', 'coach', 'learn', 'usage', 'hash'].includes(command)) {
    return (await import('./commands/tooling.ts')).runTooling(args);
  }

  const { closestNames } = await import('../core/schema/suggestions.ts');
  const commands = PUBLIC_COMMANDS.filter(name => name !== '--version' && name !== 'help');
  const suggestion = closestNames(command, [...commands]).slice(0, 1)
    .map(name => `did you mean: omd ${name}?`).join(' ');
  throw new Error(`unknown command ${command}; ${suggestion || 'run omd help'}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
