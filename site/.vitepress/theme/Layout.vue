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
			<p v-if="frontmatter.hero?.text" class="text fen-hero-text">{{ frontmatter.hero.text }}</p>
			<p v-if="frontmatter.hero?.tagline" class="tagline fen-hero-tagline">{{ frontmatter.hero.tagline }}</p>
		</template>
	</Layout>
</template>
