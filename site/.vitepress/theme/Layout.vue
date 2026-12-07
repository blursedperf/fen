<script setup lang="ts">
import DefaultTheme from 'vitepress/theme';
import { useData } from 'vitepress';

const { Layout } = DefaultTheme;
const { frontmatter } = useData();
</script>

<template>
	<Layout>
		<template #home-hero-info>
			<h1 class="heading fen-hero-heading">
				<span v-if="frontmatter.hero?.name" class="name clip fen-hero-name">{{ frontmatter.hero.name }}</span>
			</h1>
			<div class="fen-def" role="note" aria-label="Dictionary definition of fen">
				<div class="fen-def-head">
					<span class="fen-def-phonetic">/fɛn/</span>
					<span class="fen-def-dot" aria-hidden="true">·</span>
					<span class="fen-def-pos">noun</span>
				</div>
				<p class="fen-def-body">
					A quiet marshland of still water and reeds — throughout history, a place where people hid precious things to keep them safe and preserved.
				</p>
			</div>
			<p v-if="frontmatter.hero?.text" class="text fen-hero-text">{{ frontmatter.hero.text }}</p>
			<p v-if="frontmatter.hero?.tagline" class="tagline fen-hero-tagline">{{ frontmatter.hero.tagline }}</p>
		</template>
	</Layout>
</template>
