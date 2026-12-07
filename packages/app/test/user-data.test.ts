import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { CONFIG_NAME, LEGACY_APP_NAMES, LEGACY_CONFIG_NAME, LEGACY_CONFIG_NAMES, migrateUserData } from '../src/main/user-data';

const tmp = mkdtempSync(join(tmpdir(), 'fen-user-data-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** A user-data folder under an earlier name, holding `text` as its settings. */
function oldDir(name: string, app: string, text: string, file = CONFIG_NAME): string {
	const dir = join(tmp, name, app);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, file), text);
	return dir;
}

/** The earlier user-data folders under `name`, newest first, as main.ts passes them. */
const oldDirs = (name: string) => LEGACY_APP_NAMES.map((app) => join(tmp, name, app));

describe('migrateUserData', () => {
	it('copies the settings from the Docketeer folder on the first launch, and leaves the old folder as it was', async () => {
		const old = oldDir('a', 'Docketeer', '{"recent":[{"path":"/notes"}]}');
		const now = join(tmp, 'a', 'Fen');
		expect(await migrateUserData(oldDirs('a'), now)).toBe(true);
		expect(readFileSync(join(now, CONFIG_NAME), 'utf8')).toBe('{"recent":[{"path":"/notes"}]}');
		expect(readFileSync(join(old, CONFIG_NAME), 'utf8')).toBe('{"recent":[{"path":"/notes"}]}');
	});

	it('copies from the Quire folder when there was never a newer one', async () => {
		oldDir('e', 'Quire', '{"last":"/quire"}', 'quire.json');
		const now = join(tmp, 'e', 'Fen');
		expect(await migrateUserData(oldDirs('e'), now)).toBe(true);
		expect(readFileSync(join(now, CONFIG_NAME), 'utf8')).toBe('{"last":"/quire"}');
	});

	it('prefers Docketeer\'s settings to older ones from Quire', async () => {
		oldDir('f', 'Quire', '{"last":"/quire"}');
		oldDir('f', 'Docketeer', '{"last":"/docketeer"}');
		const now = join(tmp, 'f', 'Fen');
		expect(await migrateUserData(oldDirs('f'), now)).toBe(true);
		expect(readFileSync(join(now, CONFIG_NAME), 'utf8')).toBe('{"last":"/docketeer"}');
	});

	it('prefers Obiterism\'s settings to older ones from Caselore, Docketeer and Quire', async () => {
		oldDir('g', 'Quire', '{"last":"/quire"}', 'quire.json');
		oldDir('g', 'Docketeer', '{"last":"/docketeer"}', 'quire.json');
		oldDir('g', 'Caselore', '{"last":"/caselore"}', 'quire.json');
		oldDir('g', 'Obiterism', '{"last":"/obiterism"}', 'obiterism.json');
		const now = join(tmp, 'g', 'Fen');
		expect(await migrateUserData(oldDirs('g'), now)).toBe(true);
		expect(readFileSync(join(now, CONFIG_NAME), 'utf8')).toBe('{"last":"/obiterism"}');
	});

	it('never replaces Fen\'s own settings', async () => {
		oldDir('b', 'Obiterism', '{"last":"/old"}', 'obiterism.json');
		const now = join(tmp, 'b', 'Fen');
		mkdirSync(now, { recursive: true });
		writeFileSync(join(now, CONFIG_NAME), '{"last":"/new"}');
		expect(await migrateUserData(oldDirs('b'), now)).toBe(false);
		expect(readFileSync(join(now, CONFIG_NAME), 'utf8')).toBe('{"last":"/new"}');
	});

	it('migrates legacy obiterism.json and quire.json inside the Fen folder to fen.json', async () => {
		for (const [i, legacy] of LEGACY_CONFIG_NAMES.entries()) {
			const now = join(tmp, `h-${i}`, 'Fen');
			mkdirSync(now, { recursive: true });
			writeFileSync(join(now, legacy), `{"last":"/same-dir-${i}"}`);
			expect(await migrateUserData(oldDirs(`h-${i}`), now)).toBe(true);
			expect(readFileSync(join(now, CONFIG_NAME), 'utf8')).toBe(`{"last":"/same-dir-${i}"}`);
		}
		expect(LEGACY_CONFIG_NAME).toBe('obiterism.json');
	});

	it('does nothing when there was no earlier folder, or when it is the same folder', async () => {
		expect(await migrateUserData(oldDirs('c'), join(tmp, 'c', 'Fen'))).toBe(false);
		const same = oldDir('d', 'Docketeer', '{}');
		expect(await migrateUserData([same], same)).toBe(false);
	});
});
