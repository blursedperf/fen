import { describe, expect, it } from 'vitest';
import { fillExampleDates, hasExampleDates } from '../src/example-dates';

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
});
