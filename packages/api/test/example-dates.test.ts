import { describe, expect, it } from 'vitest';
import { fillExampleDates, fillExamplePath, hasExampleDates, hasExamplePathDates } from '../src/example-dates';

describe('example dates', () => {
	const today = new Date(2026, 11, 30);
	it('fills dates counted from today, across a month and a year', () => {
		expect(fillExampleDates('due {{example-date:0}}, then {{example-date:+3}} and {{example-date:-30}}', today))
			.toBe('due 2026-12-30, then 2027-01-02 and 2026-11-30');
	});
	it('leaves other braces alone', () => {
		const text = '{{date}} {{title}} {{example-date:soon}} {{c1::cloze}}';
		expect(hasExampleDates(text)).toBe(false);
		expect(fillExampleDates(text, today)).toBe(text);
	});
	it("fills dates in a file's name, written without the colon Windows refuses", () => {
		expect(fillExamplePath('Daily/{{example-date+0}}.md', today)).toBe('Daily/2026-12-30.md');
		expect(fillExamplePath('Daily/{{example-date+2}}.md', today)).toBe('Daily/2027-01-01.md');
		expect(fillExamplePath('Daily/{{example-date-1}}.md', today)).toBe('Daily/2026-12-29.md');
		expect(hasExamplePathDates('Daily/{{example-date-1}}.md')).toBe(true);
		for (const p of ['Daily/2026-12-29.md', 'Notes/{{example-date:0}}.md', 'Notes/{{example-date}}.md']) {
			expect(hasExamplePathDates(p), p).toBe(false);
			expect(fillExamplePath(p, today)).toBe(p);
		}
	});
});
