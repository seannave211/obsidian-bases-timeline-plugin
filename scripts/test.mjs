// Bundles the TypeScript tests with esbuild and runs them with Node's test runner.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import esbuild from 'esbuild';

const outdir = mkdtempSync(join(tmpdir(), 'bases-timeline-tests-'));
let status = 1;
try {
	const entryPoints = readdirSync('tests')
		.filter((file) => file.endsWith('.test.ts'))
		.map((file) => join('tests', file));
	await esbuild.build({
		entryPoints,
		outdir,
		bundle: true,
		platform: 'node',
		format: 'esm',
		outExtension: { '.js': '.mjs' },
		sourcemap: 'inline',
		logLevel: 'warning',
	});
	const outputs = readdirSync(outdir).map((file) => join(outdir, file));
	status =
		spawnSync(process.execPath, ['--enable-source-maps', '--test', ...outputs], {
			stdio: 'inherit',
		}).status ?? 1;
} finally {
	rmSync(outdir, { recursive: true, force: true });
}
process.exit(status);
