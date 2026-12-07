import { describe, expect, it } from 'vitest';
import { layoutFiles } from '../src/workspace';

describe('the pane layout, per kind of device', () => {
	it('desktop keeps workspace.json, as before', () => {
		expect(layoutFiles('.fen')).toEqual({ save: '.fen/workspace.json', read: ['.fen/workspace.json'] });
		expect(layoutFiles('.fen', 'desktop')).toEqual({ save: '.fen/workspace.json', read: ['.fen/workspace.json'] });
	});
	it('an iPad and an iPhone keep their own, and start from the desktop one', () => {
		expect(layoutFiles('.fen', 'tablet')).toEqual({ save: '.fen/workspace.ipad.json', read: ['.fen/workspace.ipad.json', '.fen/workspace.json'] });
		expect(layoutFiles('.fen', 'phone')).toEqual({ save: '.fen/workspace.iphone.json', read: ['.fen/workspace.iphone.json', '.fen/workspace.json'] });
	});
});
