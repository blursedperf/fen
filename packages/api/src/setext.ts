/**
 * Setext headings ("Title" over a line of `=` or `-`) only when the underline is at least three characters long.
 * CommonMark lets a single `-` underline a heading, so starting a list under a line of text ("-", before its space)
 * turned that line into a big heading as you typed. Shared by the editor (Lezer) and reading view (markdown-it).
 */
import type { BlockContext, LeafBlock, LeafBlockParser, Line, MarkdownConfig } from '@lezer/markdown';
import type MarkdownIt from 'markdown-it';
import type { StateBlock } from 'markdown-it';
type MarkdownItInstance = ReturnType<typeof MarkdownIt>;

/** The fewest `=` or `-` that underline a heading. */
export const SETEXT_MIN = 3;

/** Where the underline's marks end, or -1 if `text` (from `pos`) is not an underline of at least SETEXT_MIN marks. */
export function setextUnderlineEnd(text: string, pos: number): number {
	const mark = text.charCodeAt(pos);
	if (mark !== 45 && mark !== 61) return -1; // '-' '='
	let end = pos;
	while (end < text.length && text.charCodeAt(end) === mark) end++;
	if (end - pos < SETEXT_MIN) return -1;
	for (let i = end; i < text.length; i++) if (text[i] !== ' ' && text[i] !== '\t') return -1;
	return end;
}

type LeafFactory = (cx: BlockContext, leaf: LeafBlock) => LeafBlockParser | null;
/** The prototype of Lezer's own setext parser (found once), so a paragraph can be rid of it. */
let setextProto: object | null | undefined;
function lezerSetextProto(cx: BlockContext, leaf: LeafBlock): object | null {
	if (setextProto !== undefined) return setextProto;
	// Not in Lezer's types, but there at run time; without them, headings stay as CommonMark has them.
	const p = cx.parser as unknown as { blockNames?: string[]; leafBlockParsers?: (LeafFactory | undefined)[] };
	const i = p.blockNames?.indexOf('SetextHeading') ?? -1;
	const made = i >= 0 ? p.leafBlockParsers?.[i]?.(cx, leaf) : null;
	return (setextProto = made ? Object.getPrototypeOf(made) as object : null);
}

/** Runs just before Lezer's setext parser: on a too-short underline, takes that parser out of this paragraph. */
class ShortUnderline implements LeafBlockParser {
	nextLine(cx: BlockContext, line: Line, leaf: LeafBlock): boolean {
		const mark = line.next;
		if (mark !== 45 && mark !== 61) return false;
		if (!/^(-+|=+)[ \t]*$/.test(line.text.slice(line.pos)) || setextUnderlineEnd(line.text, line.pos) >= 0) return false;
		const proto = lezerSetextProto(cx, leaf);
		// In place: Lezer is part-way through this very list.
		if (proto) for (let i = leaf.parsers.length - 1; i >= 0; i--) if (Object.getPrototypeOf(leaf.parsers[i]) === proto) leaf.parsers.splice(i, 1);
		return false;
	}
	finish(): boolean { return false; }
}

/**
 * For the editor's Markdown. Lezer's own setext parser stays (a horizontal rule gives way to a heading only while it
 * is there, so "Title" over "---" stays a heading); this keeps it from taking a shorter underline.
 */
export const setextMin: MarkdownConfig = {
	parseBlock: [{ name: 'SetextHeadingMin', before: 'SetextHeading', leaf: () => new ShortUnderline() }],
};

/** For markdown-it: its setext rule ("lheading") runs only when the paragraph's underline is long enough. */
export function setextMinPlugin(md: MarkdownItInstance): void {
	const rules = (md.block.ruler as unknown as { __rules__: { name: string; fn: (...a: unknown[]) => boolean }[] }).__rules__;
	const original = rules.find((r) => r.name === 'lheading')?.fn;
	if (!original) return;
	md.block.ruler.at('lheading', (state: StateBlock, startLine: number, endLine: number, silent: boolean) => {
		// The first line after this one that could underline it decides; a blank line ends the paragraph first.
		for (let n = startLine + 1; n < endLine && !state.isEmpty(n); n++) {
			if (state.sCount[n]! - state.blkIndent > 3) continue;
			const from = state.bMarks[n]! + state.tShift[n]!;
			const text = state.src.slice(from, state.eMarks[n]);
			if (!/^(-+|=+)[ \t]*$/.test(text)) continue;
			if (setextUnderlineEnd(text, 0) < 0) return false;
			break;
		}
		return (original as (...a: unknown[]) => boolean)(state, startLine, endLine, silent);
	});
}
