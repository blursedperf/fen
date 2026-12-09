/**
 * Database: the pond's notes in a table, by their properties. A database is a `.base` file (the same YAML as
 * Obsidian's Bases) saying which notes to show, the columns, the sort and the grouping; it opens in a pane.
 */
import { type OpenWhere, Plugin, type SearchResult, TFile, normalizePath, stringifyYaml } from '@fen/api';
import { newBase } from './base';
import { DATABASE_VIEW, DatabaseView } from './view';

export default class DatabasePlugin extends Plugin {
	override async onload(): Promise<void> {
		this.registerView(DATABASE_VIEW, (leaf) => new DatabaseView(leaf));
		this.registerExtensions(['base'], DATABASE_VIEW);

		this.addCommand({
			id: 'new',
			name: 'New database',
			icon: 'table',
			callback: () => void this.create(),
		});

		this.registerSearchProvider({
			id: 'databases',
			title: 'Databases',
			prefixes: [''],
			search: (q) => {
				const words = q.text.toLowerCase().split(/\s+/).filter(Boolean);
				if (!words.length && q.only !== 'Databases') return [];
				return this.app.vault.getFiles()
					.filter((f) => f.extension === 'base' && words.every((w) => f.path.toLowerCase().includes(w)))
					.map((f): SearchResult => ({
						id: f.path,
						type: 'Databases',
						title: f.basename,
						detail: f.parent && f.parent.path !== '/' ? f.parent.path : undefined,
						tip: 'Open this database',
						icon: 'table',
						score: f.basename.toLowerCase().startsWith(words[0] ?? '') ? 60 : 40,
						open: (where) => this.open(f, where),
					}));
			},
		});
	}

	/** A new database in the folder of the note open, showing every note; opened to be shaped. */
	private async create(): Promise<void> {
		const active = this.app.workspace.getActiveFile();
		const folder = active?.parent && active.parent.path !== '/' ? active.parent.path : '';
		let path = normalizePath(`${folder ? `${folder}/` : ''}Untitled database.base`);
		for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = normalizePath(`${folder ? `${folder}/` : ''}Untitled database ${n}.base`);
		const file = await this.app.vault.create(path, stringifyYaml(newBase()));
		await this.open(file, 'current');
	}

	private async open(file: TFile, where: OpenWhere): Promise<void> {
		const leaf = where === 'current' ? this.app.workspace.getLeaf(false) : this.app.workspace.getLeaf('split', where === 'below' ? 'horizontal' : 'vertical');
		await leaf.openFile(file);
	}
}
