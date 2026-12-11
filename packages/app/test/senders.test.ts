import { describe, expect, it } from 'vitest';
import { acceptsTestReport, fromMainWindow } from '../src/main/senders';

describe('who may ask the main process', () => {
	const contents = { id: 1 };
	const main = { webContents: contents };
	it("takes requests from Fen's main window only", () => {
		expect(fromMainWindow(contents, main)).toBe(true);
		expect(fromMainWindow({ id: 2 }, main)).toBe(false);
		expect(fromMainWindow(contents, null)).toBe(false);
		expect(fromMainWindow(undefined, { webContents: undefined })).toBe(false);
	});
	it("takes a test run's report (which quits Fen) only in a test run, and only from the main window", () => {
		expect(acceptsTestReport(true, contents, main)).toBe(true);
		expect(acceptsTestReport(false, contents, main)).toBe(false);
		expect(acceptsTestReport(true, { id: 2 }, main)).toBe(false);
		expect(acceptsTestReport(true, contents, null)).toBe(false);
	});
});
