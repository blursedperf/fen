/**
 * Who may ask the main process for things. Every request comes from a page; only Fen's own window may make them,
 * and the test-run channels answer only in a test run (--smoke, --shots or --bench).
 */

/** Whether a request came from Fen's main window. */
export function fromMainWindow(sender: unknown, main: { webContents: unknown } | null | undefined): boolean {
	return !!main && sender != null && sender === main.webContents;
}

/**
 * Whether to take a test run's report, which ends the run: it saves a screenshot of the window, prints the report and
 * quits at once. Outside a test run it is ignored, so nothing in the page can use it to quit Fen without saving or to
 * save a picture of the notes.
 */
export function acceptsTestReport(testRun: boolean, sender: unknown, main: { webContents: unknown } | null | undefined): boolean {
	return testRun && fromMainWindow(sender, main);
}
