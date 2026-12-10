/**
 * What plugins draw in place of Markdown: fenced code blocks in a language of theirs (```base, as Obsidian's
 * `registerMarkdownCodeBlockProcessor`), and `![[file]]` embeds of a file type of theirs. Both views use these:
 * the reading view as it renders, live preview as block widgets (the block's text shows while the cursor is in it).
 */
import { syntaxTree } from '@codemirror/language';
import { type EditorState, type Extension, Facet, RangeSetBuilder, StateField } from '@codemirror/state';
import { Decoration, type DecorationSet, EditorView, WidgetType } from '@codemirror/view';
import { Component } from './component';
import { editorInfoField } from './editor';
import type { TFile } from './files';
import { setIcon } from './icons';
import type { MarkdownPostProcessorContext } from './markdown-render';
import { parseFrontMatter } from './metadata';

/** Draws a code block's text into `el` (a fresh element where the block was). */
export type CodeBlockProcessor = (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => Promise<unknown> | void;

const codeBlocks = new Map<string, CodeBlockProcessor>();

export function addCodeBlockProcessor(language: string, p: CodeBlockProcessor): () => void {
	const lang = language.toLowerCase();
	codeBlocks.set(lang, p);
	return () => { if (codeBlocks.get(lang) === p) codeBlocks.delete(lang); };
}

export function codeBlockProcessor(language: string): CodeBlockProcessor | undefined {
	return codeBlocks.get(language.trim().split(/\s+/)[0]?.toLowerCase() ?? '');
}

/** An embed of a file a plugin draws: the file, what follows `#` in the link, the note it is in, a width if given. */
export interface EmbedContext {
	file: TFile;
	subpath: string;
	sourcePath: string;
	width: number | null;
}

/** Makes what an embed shows, with what to do when it goes away. */
export type EmbedCreator = (ctx: EmbedContext) => { el: HTMLElement; dispose(): void };

const embedCreators = new Map<string, EmbedCreator>();

export function addEmbedCreator(extensions: string[], c: EmbedCreator): () => void {
	const exts = extensions.map((e) => e.toLowerCase().replace(/^\./, ''));
	for (const e of exts) embedCreators.set(e, c);
	return () => { for (const e of exts) if (embedCreators.get(e) === c) embedCreators.delete(e); };
}

export function embedCreator(extension: string): EmbedCreator | undefined {
	return embedCreators.get(extension.toLowerCase());
}

// -------------------------------------------------------------------------------------------------
// Live preview

/** On in an editor showing live preview (source mode shows every block as written). */
export const livePreviewActive = Facet.define<boolean, boolean>({ combine: (v) => v.some(Boolean) });

/** A plugin's code block drawn in the editor; its own Component, unloaded with the widget. */
class CodeBlockWidget extends WidgetType {
	constructor(readonly language: string, readonly source: string, readonly from: number) { super(); }
	override eq(other: WidgetType): boolean {
		return other instanceof CodeBlockWidget && other.language === this.language && other.source === this.source;
	}
	toDOM(view: EditorView): HTMLElement {
		const wrap = document.createElement('div');
		wrap.className = `cm-code-block-widget block-language-${this.language}`;
		const edit = wrap.createEl('button', { cls: 'cm-embed-edit clickable-icon', attr: { type: 'button', 'aria-label': 'Show the block\'s text', title: 'Show the block\'s text' } });
		setIcon(edit, 'code');
		edit.addEventListener('mousedown', (e) => e.preventDefault());
		edit.addEventListener('click', (e) => {
			e.preventDefault();
			let pos: number;
			try { pos = view.posAtDOM(wrap); } catch { return; }
			// Into the block's first line of text: the block shows as written while the cursor is in it.
			const line = view.state.doc.lineAt(Math.min(pos, view.state.doc.length));
			const next = line.number < view.state.doc.lines ? view.state.doc.line(line.number + 1).from : line.to;
			view.dispatch({ selection: { anchor: next }, scrollIntoView: true });
			view.focus();
		});
		const body = wrap.createDiv({ cls: 'cm-code-block-body' });
		const component = new Component();
		component.load();
		components.set(wrap, component);
		const info = view.state.field(editorInfoField, false);
		const ctx: MarkdownPostProcessorContext = {
			sourcePath: info?.file?.path ?? '',
			frontmatter: parseFrontMatter(view.state.doc.sliceString(0, Math.min(view.state.doc.length, 20000))),
			docId: String(Math.random()),
			addChild: (c) => component.addChild(c),
			keepDrawn: (next) => { ownWrites.set(wrap, next.trimEnd()); },
		};
		const p = codeBlockProcessor(this.language);
		if (p) {
			try {
				const r = p(this.source, body, ctx);
				if (r instanceof Promise) r.catch((e) => console.error('Code block processor failed', e));
			} catch (e) { console.error('Code block processor failed', e); }
		}
		return wrap;
	}
	/** The block rewritten by its own processor (ctx.keepDrawn): what is drawn stays. */
	override updateDOM(dom: HTMLElement): boolean {
		if (!(dom instanceof HTMLElement) || ownWrites.get(dom) !== this.source.trimEnd() || !dom.classList.contains(`block-language-${this.language}`)) return false;
		ownWrites.delete(dom);
		return true;
	}
	override destroy(dom: HTMLElement): void {
		components.get(dom)?.unload();
		components.delete(dom);
		ownWrites.delete(dom);
	}
	override get estimatedHeight(): number { return 200; }
	/** What the plugin draws handles its own clicks and keys. */
	override ignoreEvent(): boolean { return true; }
}

const components = new WeakMap<HTMLElement, Component>();
/** The text a processor said it is rewriting its block to (ctx.keepDrawn), by the block's element. */
const ownWrites = new WeakMap<HTMLElement, string>();

function build(state: EditorState, language: string): DecorationSet {
	if (!state.facet(livePreviewActive) || !codeBlockProcessor(language)) return Decoration.none;
	const builder = new RangeSetBuilder<Decoration>();
	const doc = state.doc;
	const sel = state.selection.ranges;
	syntaxTree(state).iterate({
		enter: (node) => {
			if (node.name !== 'FencedCode') return;
			const info = node.node.getChild('CodeInfo');
			const lang = info ? doc.sliceString(info.from, info.to).trim().split(/\s+/)[0]!.toLowerCase() : '';
			if (lang !== language) return false;
			const from = doc.lineAt(node.from).from;
			const to = doc.lineAt(node.to).to;
			// While the cursor is in the block (or the selection touches it), its text shows as written.
			if (sel.some((r) => r.from <= to && r.to >= from)) return false;
			// A block not closed yet is still being written.
			const last = doc.lineAt(node.to).text.trim();
			if (doc.lineAt(node.to).number === doc.lineAt(node.from).number || !/^(`{3,}|~{3,})$/.test(last)) return false;
			const text = node.node.getChild('CodeText');
			const source = text ? doc.sliceString(text.from, text.to) : '';
			builder.add(from, to, Decoration.replace({ widget: new CodeBlockWidget(lang, source, from), block: true }));
			return false;
		},
	});
	return builder.finish();
}

/** A plugin's code blocks in `language` drawn in the editor (live preview). */
export function codeBlockWidgets(language: string): Extension {
	const lang = language.toLowerCase();
	return StateField.define<DecorationSet>({
		create: (state) => build(state, lang),
		update(deco, tr) {
			if (tr.docChanged || tr.selection || tr.reconfigured || syntaxTree(tr.state) !== syntaxTree(tr.startState)) return build(tr.state, lang);
			return deco;
		},
		provide: (f) => EditorView.decorations.from(f),
	});
}
