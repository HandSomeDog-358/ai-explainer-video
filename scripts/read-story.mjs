// Load the data-only story using the project's installed TypeScript compiler.
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/story.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const moduleUrl = 'data:text/javascript;base64,' + Buffer.from(outputText).toString('base64');
const { STORY, layoutShots } = await import(moduleUrl);
process.stdout.write(JSON.stringify(
  process.argv.includes('--layout') ? { shots: STORY.shots, ...layoutShots(STORY.shots) } : STORY.shots,
));
