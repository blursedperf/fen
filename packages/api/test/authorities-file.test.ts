import { describe, expect, it } from 'vitest';
import { addToAuthorities, authorityGroup, citationHtml, citationText } from '../src/cite';

const donoghue = '*Donoghue v Stevenson* [1932] AC 562';
const mabo = '*Mabo v Queensland [No 2]* (1992) 175 CLR 1';
const act = '*Native Title Act 1993* (Cth)';
const article = "Jane Smith, 'Title' (2001) 25 *Melbourne University Law Review* 1";

describe('the authorities list', () => {
	it('starts from nothing with the section for the source', () => {
		expect(addToAuthorities('', { kind: 'case-reported', citation: mabo, note: 'Native title' })).toBe(`## Cases\n\n- ${mabo} — [[Native title]]\n`);
	});

	it('keeps each section in alphabetical order, and the sections in their usual order', () => {
		let t = addToAuthorities('', { kind: 'article', citation: article, note: 'Essay' });
		t = addToAuthorities(t, { kind: 'case-reported', citation: mabo, note: 'Native title' });
		t = addToAuthorities(t, { kind: 'legislation', citation: act, note: 'Native title' });
		t = addToAuthorities(t, { kind: 'case-reported', citation: donoghue, note: 'Negligence essay' });
		expect(t).toBe([
			'## Cases', '', `- ${donoghue} — [[Negligence essay]]`, `- ${mabo} — [[Native title]]`, '',
			'## Legislation', '', `- ${act} — [[Native title]]`, '',
			'## Secondary sources', '', `- ${article} — [[Essay]]`, '',
		].join('\n'));
	});

	it('lists a source once, adding each note that cites it', () => {
		let t = addToAuthorities('', { kind: 'case-reported', citation: donoghue, note: 'Negligence essay' });
		t = addToAuthorities(t, { kind: 'case-reported', citation: donoghue, note: 'Duty of care' });
		t = addToAuthorities(t, { kind: 'case-reported', citation: donoghue.replace(/\*/g, ''), note: 'Duty of care' });
		expect(t).toBe(`## Cases\n\n- ${donoghue} — [[Negligence essay]], [[Duty of care]]\n`);
		// Copied with no note: nothing changes.
		expect(addToAuthorities(t, { kind: 'case-reported', citation: donoghue })).toBe(t);
	});

	it('a source copied with no note is listed without links, and gets one when a note cites it', () => {
		let t = addToAuthorities('', { kind: 'legislation', citation: act });
		expect(t).toBe(`## Legislation\n\n- ${act}\n`);
		t = addToAuthorities(t, { kind: 'legislation', citation: act, note: 'Native title' });
		expect(t).toBe(`## Legislation\n\n- ${act} — [[Native title]]\n`);
	});

	it('keeps what was written by hand, and sorts without "The"', () => {
		const mine = 'Notes on sources, kept by hand.\n\n## Cases\n\n- *Smith v Jones* [2020] HCA 5 — my favourite\n\n## Reading\n\n- Something else\n';
		const t = addToAuthorities(mine, { kind: 'case-mnc', citation: '*The Commonwealth v Tasmania* (1983) 158 CLR 1', note: 'Dams' });
		expect(t).toBe('Notes on sources, kept by hand.\n\n## Cases\n\n- *The Commonwealth v Tasmania* (1983) 158 CLR 1 — [[Dams]]\n- *Smith v Jones* [2020] HCA 5 — my favourite\n\n## Reading\n\n- Something else\n');
	});

	it('puts treaties in a section of their own', () => {
		expect(authorityGroup('treaty')).toBe('Treaties');
		expect(authorityGroup('web')).toBe('Secondary sources');
		expect(authorityGroup('case-mnc')).toBe('Cases');
	});
});

describe('a citation for pasting', () => {
	it('is plain words, or HTML with its italics', () => {
		expect(citationText(mabo)).toBe('Mabo v Queensland [No 2] (1992) 175 CLR 1');
		expect(citationHtml(mabo)).toBe('<em>Mabo v Queensland [No 2]</em> (1992) 175 CLR 1');
		expect(citationHtml('*A & B* <x>')).toBe('<em>A &amp; B</em> &lt;x&gt;');
	});
});
