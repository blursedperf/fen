/**
 * The app was called Quire, Docketeer, Caselore, and Obiterism before it was renamed Fen. Electron names its
 * user-data folder after the app, so the app-wide settings (recent homebases, the last one open, app-wide hotkeys) are copied
 * across from the newest old folder that has them, on the first launch after the rename. Old folders are left
 * as they were.
 *
 * Kept free of Electron so it can be tested with plain Node.
 */
import { existsSync } from 'node:fs';
import * as fsp from 'node:fs/promises';
import * as path from 'node:path';

/**
 * The user-data folder's name. The app is called Reedlight, but its folder keeps the name it had as Fen, so the
 * settings and the page's stored data stay where they are (and a renamed app does not start afresh).
 */
export const USER_DATA_NAME = 'Fen';
/** The user-data folder's earlier names, newest first. */
export const LEGACY_APP_NAMES = ['Obiterism', 'Caselore', 'Docketeer', 'Quire'];
/** The app-wide settings file in the user-data folder. */
export const CONFIG_NAME = 'fen.json';
/** Earlier names of the settings file, newest first (migrated on first launch). */
export const LEGACY_CONFIG_NAMES = ['obiterism.json', 'quire.json'];
/** Earlier name of the settings file (kept for callers importing the single constant). */
export const LEGACY_CONFIG_NAME = LEGACY_CONFIG_NAMES[0]!;

/**
 * Copy the settings into `newDir/fen.json` from an earlier config file in `newDir` or the first of `oldDirs` that has
 * settings, when `newDir/fen.json` is absent; returns whether it copied.
 */
export async function migrateUserData(oldDirs: string[], newDir: string): Promise<boolean> {
	const to = path.join(newDir, CONFIG_NAME);
	if (existsSync(to)) return false;
	const sameDirLegacy = LEGACY_CONFIG_NAMES.map((n) => path.join(newDir, n)).find((p) => existsSync(p));
	if (sameDirLegacy) {
		await fsp.copyFile(sameDirLegacy, to, fsp.constants.COPYFILE_EXCL);
		return true;
	}
	for (const d of oldDirs) {
		if (path.resolve(d) === path.resolve(newDir)) continue;
		const src = [CONFIG_NAME, ...LEGACY_CONFIG_NAMES].map((n) => path.join(d, n)).find((p) => existsSync(p));
		if (!src) continue;
		await fsp.mkdir(newDir, { recursive: true });
		await fsp.copyFile(src, to, fsp.constants.COPYFILE_EXCL);
		return true;
	}
	return false;
}
