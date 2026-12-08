import { describe, expect, it } from 'vitest';
import MarkdownIt from 'markdown-it';
import { parser } from '@lezer/markdown';
import { setextMin, setextMinPlugin } from '../src/setext';

const lezer = parser.configure([setextMin]);
/** The block nodes Lezer finds, by name. */
const blocks = (src: string) => {
	const names: string[] = [];
	lezer.parse(src).iterate({ enter: (n) => { if (n.node.parent?.name === 'Document') names.push(n.name); } });
	return names;
};
const md = new MarkdownIt().use(setextMinPlugin);

describe('setext headings need an underline of three', () => {
	it('leaves text over a lone dash (a list being started) as text, in the editor', () => {
		expect(blocks('Some text\n-')).toEqual(['Paragraph']);
		expect(blocks('Some text\n--')).toEqual(['Paragraph']);
		expect(blocks('Some text\n=')).toEqual(['Paragraph']);
	});
	it('still makes headings of three or more, in the editor', () => {
		expect(blocks('Title\n---')).toEqual(['SetextHeading2']);
		expect(blocks('Title\n=====')).toEqual(['SetextHeading1']);
	});
	it('lets the list start once it has text', () => {
		expect(blocks('Some text\n- item')).toEqual(['Paragraph', 'BulletList']);
	});
	it('agrees in reading view', () => {
		expect(md.render('Some text\n-')).not.toContain('<h2');
		expect(md.render('Title\n---')).toContain('<h2>Title</h2>');
		expect(md.render('Title\n===')).toContain('<h1>Title</h1>');
		expect(md.render('Some text\n=')).not.toContain('<h1');
	});
});
