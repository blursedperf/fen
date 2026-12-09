import { describe, expect, it } from 'vitest';
import { resumeTime, trimPositions } from '../src/positions';

describe('resumeTime', () => {
	it('starts from the beginning near the start or the end', () => {
		expect(resumeTime(undefined, 100)).toBe(0);
		expect(resumeTime(3, 100)).toBe(0);
		expect(resumeTime(95, 100)).toBe(0);
	});
	it('resumes where it was left', () => {
		expect(resumeTime(42, 100)).toBe(42);
		expect(resumeTime(42, NaN)).toBe(42);
	});
});

describe('trimPositions', () => {
	it('keeps the newest', () => {
		const data = { a: { page: 1, at: 1 }, b: { page: 2, at: 3 }, c: { page: 3, at: 2 } };
		expect(Object.keys(trimPositions(data, 2)).sort()).toEqual(['b', 'c']);
		expect(trimPositions(data, 5)).toBe(data);
	});
});
