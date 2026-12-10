import { describe, expect, it } from 'vitest';
import { withFootnotes } from '../src/markdown-render';

describe('withFootnotes', () => {
	const whole = '## A\n\nOne.[^1] Two.[^n]\n\n## B\n\nThree.\n\n[^1]: First note.\n[^n]: Second,\n    over two lines.\n[^x]: Unused.\n';
	it('adds the definitions a part refers to', () => {
		const part = '## A\n\nOne.[^1] Two.[^n]\n\n';
		expect(withFootnotes(part, whole)).toBe('## A\n\nOne.[^1] Two.[^n]\n\n[^1]: First note.\n[^n]: Second,\n    over two lines.\n');
	});
	it('leaves a part without footnotes, or the whole note, alone', () => {
		expect(withFootnotes('## B\n\nThree.\n', whole)).toBe('## B\n\nThree.\n');
		expect(withFootnotes(whole, whole)).toBe(whole);
	});
});
