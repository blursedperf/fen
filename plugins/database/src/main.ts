/**
 * Database: the pond's notes in a table, by their properties. A database is a `.base` file (the same YAML as
 * Obsidian's Bases) saying which notes to show, the columns, the sort and the grouping; it opens in a pane.
 */
import { type OpenWhere, Plugin, type SearchResult, TFile, debounce, normalizePath, stringifyYaml } from '@fen/api';
import { type Base, newBase } from './base';
import { type PanelState, propertiesPanel } from './panel';
import { DATABASE_VIEW, DatabaseView } from './view';

export default class DatabasePlugin extends Plugin {
	override async onload(): Promise<void> {
		this.registerView(DATABASE_VIEW, (leaf) => new DatabaseView(leaf));
		this.registerExtensions(['base'], DATABASE_VIEW);

		// The Properties panel in the Jetty, drawn again as notes' properties change.
		const state: PanelState = { expanded: new Set() };
		this.registerDocketPanel(propertiesPanel({ app: this.app, databaseFor: (key) => this.databaseFor(key), open: (f, where) => this.open(f, where) }, state));
		const refresh = debounce(() => this.app.docket.refreshPanel(`${this.manifest.id}:properties`), 300, true);
		this.registerEvent(this.app.metadataCache.on('changed', () => refresh()));
		this.registerEvent(this.app.metadataCache.on('deleted', () => refresh()));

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
		await this.make('Untitled database', newBase());
	}

	/** A database of the notes that have `key`, grouped by its values (from the Properties panel). */
	async databaseFor(key: string): Promise<void> {
		const id = `note.${key}`;
		await this.make(key.replace(/[\\/:*?"<>|#^[\]]/g, ' ').trim() || 'Property', {
			filters: { and: [`file.hasProperty(${JSON.stringify(key)})`] },
			views: [{ type: 'table', name: key, order: ['file.name', id, 'file.folder'], groupBy: { property: id, direction: 'ASC' } }],
		});
	}

	/** Save `base` as "<name>.base" (numbered if taken) in the folder of the note open, and open it. */
	private async make(name: string, base: Base): Promise<void> {
		const active = this.app.workspace.getActiveFile();
		const folder = active?.parent && active.parent.path !== '/' ? active.parent.path : '';
		const at = (n: number) => normalizePath(`${folder ? `${folder}/` : ''}${name}${n > 1 ? ` ${n}` : ''}.base`);
		let n = 1;
		while (this.app.vault.getAbstractFileByPath(at(n))) n++;
		const file = await this.app.vault.create(at(n), stringifyYaml(base));
		await this.open(file, 'current');
	}

	async open(file: TFile, where: OpenWhere): Promise<void> {
		const leaf = where === 'current' ? this.app.workspace.getLeaf(false) : this.app.workspace.getLeaf('split', where === 'below' ? 'horizontal' : 'vertical');
		await leaf.openFile(file);
	}
}
