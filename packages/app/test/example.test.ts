import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error: a build script in plain JavaScript
import { buildExample, lectureWav, readingPdf, samplePng } from '../example/build.mjs';
import { parse as parseYaml } from 'yaml';
import { fillExampleDates } from '../../api/src/example-dates';
import { readBase, run } from '../../../plugins/database/src/base';
import type { Row } from '../../../plugins/database/src/expr';
import { EXAMPLE_MARKER, EXAMPLE_NAME, LEGACY_EXAMPLE_NAMES, installExample } from '../src/main/example';

const tmp = mkdtempSync(join(tmpdir(), 'fen-example-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

function files(dir: string, root = dir, out: string[] = []): string[] {
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (statSync(p).isDirectory()) files(p, root, out);
		else out.push(relative(root, p).split('\\').join('/'));
	}
	return out;
}

describe('the example homebase', async () => {
	const out = join(tmp, 'built');
	await buildExample(out);
	const all = files(out);
	const notes = all.filter((f) => f.endsWith('.md'));

	it('has its notes, its sample recording and reading, and the files that mark and lay it out', () => {
		for (const f of ['Start here.md', 'Torts/Negligence/Donoghue v Stevenson.md', 'Torts/Negligence/Week 3 lecture.wav',
			'Torts/Readings/The neighbour principle (sample reading).pdf', 'attachments/Sample picture.png', 'Tasks.md', 'Cases.base',
			'Assessments.base', '.fen/example.json', '.fen/workspace.json', '.fen/plugins.json', '.fen/types.json']) {
			expect(all, f).toContain(f);
		}
	});

	it('links only to things that are in it', () => {
		const resolve = (target: string) => {
			const want = /\.[a-z0-9]+$/i.test(target) && !target.endsWith('.md') ? target : `${target.replace(/\.md$/, '')}.md`;
			return all.some((f) => f === want || f.endsWith(`/${want}`));
		};
		const broken: string[] = [];
		// A link to a note not written yet, on purpose: clicking it makes the note.
		const missing = new Set(['A note to write later']);
		for (const n of notes) {
			// Code is not links: blocks and inline code are left out.
			const text = readFileSync(join(out, n), 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
			for (const m of text.matchAll(/!?\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|[^\]]*)?\]\]/g)) if (!missing.has(m[1]!.trim()) && !resolve(m[1]!.trim())) broken.push(`${n}: ${m[0]}`);
		}
		expect(broken).toEqual([]);
	});

	// The example as it is once opened: its dates filled in from a fixed day, so the views below are the same every run.
	const today = new Date(2026, 11, 9);
	const filled = (f: string) => fillExampleDates(readFileSync(join(out, f), 'utf8'), today);
	const frontmatter = (text: string) => { const m = /^---\n([\s\S]*?)\n---\n/.exec(text); return m ? parseYaml(m[1]!) as Record<string, unknown> : {}; };

	it("fills every example date, and every note's properties are valid YAML once filled", () => {
		for (const f of all.filter((n) => n.endsWith('.md') || n.endsWith('.base'))) {
			const text = filled(f);
			expect(text, f).not.toContain('{{example-date');
			if (f.endsWith('.base')) expect(() => parseYaml(text), f).not.toThrow();
			else expect(() => frontmatter(text), f).not.toThrow();
		}
		expect(frontmatter(filled('Torts/Negligence/Caparo Industries v Dickman.md')).review).toBe('2026-12-09');
		expect(frontmatter(filled('Fen tour/Properties.md')).due).toBe('2026-12-16');
	});

	it('has databases whose views show the notes they say they do', () => {
		const rows: Row[] = notes.map((path) => {
			const props = frontmatter(filled(path));
			const name = path.replace(/^.*\//, '').replace(/\.md$/, '');
			const tags = Array.isArray(props.tags) ? props.tags.map(String) : [];
			return { path, name, folder: path.includes('/') ? path.replace(/\/[^/]*$/, '') : '', ext: 'md', mtime: 0, ctime: 0, size: 0, tags, links: [], props };
		});
		const view = (file: string, name: string) => {
			const base = readBase(parseYaml(filled(file)));
			const result = run(base, base.views.find((v) => v.name === name)!, rows);
			expect(result.error, `${file} › ${name}`).toBeFalsy();
			return result.groups.map((g) => `${g.label}: ${g.rows.map((r) => r.name).join(', ')}`);
		};
		expect(view('Cases.base', 'To brief')).toEqual([': Caparo Industries v Dickman, Wagon Mound (No 1), Australian Woollen Mills v Commonwealth']);
		expect(view('Cases.base', 'By court').map((g) => g.split(':')[0])).toEqual(['Court of Appeal', 'High Court of Australia', 'House of Lords', 'Privy Council']);
		expect(view('Cases.base', 'Torts')[0]).toBe(': Donoghue v Stevenson, Wagon Mound (No 1), Caparo Industries v Dickman, Sullivan v Moody');
		expect(view('Assessments.base', 'Due soonest')).toEqual([': Torts problem question, Contracts essay']);
	});

	it('has a sample picture that is a PNG', () => {
		const png = samplePng();
		expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
		expect(png.toString('latin1', 12, 16)).toBe('IHDR');
	});

	it('opens on notes that exist', () => {
		const layout = readFileSync(join(out, '.fen/workspace.json'), 'utf8');
		for (const m of layout.matchAll(/"file": "([^"]+)"/g)) expect(all, m[1]).toContain(m[1]);
	});

	it('has a 3-page reading labelled from 101, and an 80-second recording', () => {
		const pdf = readingPdf().toString('latin1');
		expect(pdf.startsWith('%PDF-1.4')).toBe(true);
		expect(pdf).toContain('/Count 3');
		expect(pdf).toContain('/St 101');
		const xref = Number(/startxref\n(\d+)/.exec(pdf)![1]);
		expect(pdf.slice(xref, xref + 4)).toBe('xref');
		const wav = lectureWav();
		expect(wav.toString('ascii', 0, 4)).toBe('RIFF');
		expect(wav.readUInt32LE(40)).toBe(80 * 8000);
	});
});

describe('installExample', () => {
	const source = join(tmp, 'source');
	mkdirSync(join(source, '.fen'), { recursive: true });
	writeFileSync(join(source, EXAMPLE_MARKER), '{}');
	writeFileSync(join(source, 'Start here.md'), 'Hello');

	it('copies the example into a folder of its own, then opens that copy again as it is', async () => {
		const docs = join(tmp, 'docs1');
		const first = await installExample(source, docs);
		expect(first).toBe(join(docs, EXAMPLE_NAME));
		writeFileSync(join(first, 'Start here.md'), 'Changed by the user');
		const again = await installExample(source, docs);
		expect(again).toBe(first);
		expect(readFileSync(join(first, 'Start here.md'), 'utf8')).toBe('Changed by the user');
	});

	it('leaves a folder of the same name that is not the example alone', async () => {
		const docs = join(tmp, 'docs2');
		mkdirSync(join(docs, EXAMPLE_NAME), { recursive: true });
		writeFileSync(join(docs, EXAMPLE_NAME, 'mine.md'), 'mine');
		const dest = await installExample(source, docs);
		expect(dest).toBe(join(docs, `${EXAMPLE_NAME} 2`));
		expect(readdirSync(join(docs, EXAMPLE_NAME))).toEqual(['mine.md']);
		expect(existsSync(join(dest, 'Start here.md'))).toBe(true);
	});

	it('opens an "Obiterism example", "Caselore example", "Docketeer example" or "Quire example" made before a rename, as it is', async () => {
		for (const [i, name] of LEGACY_EXAMPLE_NAMES.entries()) {
			const docs = join(tmp, `docs4-${i}`);
			const legacy = join(docs, name);
			mkdirSync(join(legacy, '.fen'), { recursive: true });
			writeFileSync(join(legacy, EXAMPLE_MARKER), '{}');
			writeFileSync(join(legacy, 'Start here.md'), 'Changed by the user');
			expect(await installExample(source, docs)).toBe(legacy);
			expect(existsSync(join(docs, EXAMPLE_NAME))).toBe(false);
			expect(readFileSync(join(legacy, 'Start here.md'), 'utf8')).toBe('Changed by the user');
		}
	});

	it('opens the newest of the old examples when there are both', async () => {
		const docs = join(tmp, 'docs5');
		for (const name of LEGACY_EXAMPLE_NAMES) {
			mkdirSync(join(docs, name, '.fen'), { recursive: true });
			writeFileSync(join(docs, name, EXAMPLE_MARKER), '{}');
		}
		expect(await installExample(source, docs)).toBe(join(docs, 'Obiterism example'));
	});

	it('refuses a source that is not the example', async () => {
		await expect(installExample(join(tmp, 'nowhere'), join(tmp, 'docs3'))).rejects.toThrow(/missing/);
	});
});
