/**
 * A database written in a note, as a ```base block: finding the block whose settings are shown, to save a change
 * to them back into the note.
 */

/** Where a ```base block holding `source` is in `text`: the range of its inside (between the fences), or null. */
export function findBlock(text: string, source: string, language = 'base'): { from: number; to: number } | null {
	const fence = new RegExp(`^([ \\t]{0,3})(\`{3,}|~{3,})[ \\t]*${language}[ \\t]*$`, 'gim');
	const want = source.replace(/\s+$/, '');
	for (let m = fence.exec(text); m; m = fence.exec(text)) {
		const start = m.index + m[0].length + 1;
		if (start > text.length) break;
		const marker = m[2]!;
		const close = new RegExp(`^[ \\t]{0,3}${marker[0] === '`' ? '`' : '~'}{${marker.length},}[ \\t]*$`, 'gm');
		close.lastIndex = start;
		const c = close.exec(text);
		const end = c ? c.index : text.length;
		const inside = text.slice(start, end);
		if (inside.replace(/\s+$/, '') === want) return { from: start, to: end };
		fence.lastIndex = c ? c.index + c[0].length : text.length;
	}
	return null;
}

/** `text` with the block holding `source` now holding `next` (ending in a line break), or null if it is not there. */
export function replaceBlock(text: string, source: string, next: string, language = 'base'): string | null {
	const at = findBlock(text, source, language);
	if (!at) return null;
	return text.slice(0, at.from) + (next.endsWith('\n') ? next : `${next}\n`) + text.slice(at.to);
}
