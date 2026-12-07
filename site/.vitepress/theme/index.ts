import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import Layout from './Layout.vue';
import DownloadButtons from './DownloadButtons.vue';
import './custom.css';

export default {
	extends: DefaultTheme,
	Layout,
	enhanceApp({ app }) {
		app.component('DownloadButtons', DownloadButtons);
	},
} satisfies Theme;
