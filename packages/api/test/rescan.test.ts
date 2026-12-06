import { describe, expect, it } from 'vitest';
import type { HostBridge, HostEntry } from '../src/host';
import { Vault } from '../src/vault';

describe('Vault.rescan', () => {
	it('applies additions, modifications and deletions missed by the watcher', async () => {
		let disk: HostEntry[] = [
			{ path: 'Keep.md', type: 'file', size: 10, mtime: 100, ctime: 100 },
			{ path: 'Edit.md', type: 'file', size: 10, mtime: 100, ctime: 100 },
			{ path: 'Gone.md', type: 'file', size: 10, mtime: 100, ctime: 100 },
		];
		let editBody = 'before';
		const host = {
			vault: { path: '/v', name: 'Vault' },
			fs: {
				tree: async () => disk,
				read: async (p: string) => (p === 'Edit.md' ? editBody : ''),
				exists: async () => false,
			},
			onFsEvents: () => undefined,
		} as unknown as HostBridge;

		const vault = new Vault(host);
		await vault.load();
		expect(await vault.cachedRead(vault.getFileByPath('Edit.md')!)).toBe('before');

		const created: string[] = [];
		const modified: string[] = [];
		const deleted: string[] = [];
		vault.on('create', (f) => { created.push(f.path); });
		vault.on('modify', (f) => { modified.push(f.path); });
		vault.on('delete', (f) => { deleted.push(f.path); });

		editBody = 'after edit';
		disk = [
			{ path: 'Keep.md', type: 'file', size: 10, mtime: 100, ctime: 100 },
			{ path: 'Edit.md', type: 'file', size: 20, mtime: 200, ctime: 100 },
			{ path: 'Torts', type: 'folder', size: 0, mtime: 200, ctime: 200 },
			{ path: 'Torts/New.md', type: 'file', size: 5, mtime: 200, ctime: 200 },
		];

		const diff = await vault.rescan();
		expect(diff).toEqual({ added: 1, modified: 1, removed: 1 });
		expect(created).toEqual(['Torts', 'Torts/New.md']);
		expect(modified).toEqual(['Edit.md']);
		expect(deleted).toEqual(['Gone.md']);
		expect(vault.getFileByPath('Gone.md')).toBeNull();
		expect(vault.getFileByPath('Torts/New.md')).not.toBeNull();
		// Cache for Edit.md was invalidated so cachedRead fetches the new disk content.
		expect(await vault.cachedRead(vault.getFileByPath('Edit.md')!)).toBe('after edit');

		// A second rescan with no changes reports all zeroes.
		expect(await vault.rescan()).toEqual({ added: 0, modified: 0, removed: 0 });
	});
});
