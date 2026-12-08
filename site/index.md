---
layout: home
title: Fen
titleTemplate: Quiet, offline Markdown notes

hero:
  name: Fen
  text: Quiet, offline Markdown notes that stay on your computer
  tagline: Plain Markdown files in a folder you own, tiling panes, local encryption, and the Docket — a keyboard-first tray and dockable sidebar that reaches everything without leaving your work. Optional built-in plugins add tasks, flashcards, outline search and legal citations. Nothing goes online. Currently in beta.
  image:
    src: /logo.png
    alt: The Fen icon
  actions:
    - theme: brand
      text: Download
      link: /download
    - theme: alt
      text: Get started
      link: /guide/getting-started

features:
  - icon: ⌨️
    title: Keyboard first
    details: "Press ⌘D (Ctrl+P on Windows, Super+D on Linux) and the Docket drops down: find a note, run a command, switch panes, open a panel. Your hands stay on the keys."
  - icon: 🗂️
    title: Your files, your folder
    details: Notes are ordinary Markdown files in a folder you choose. Open them in any editor, sync them however you like, keep them forever.
  - icon: 🔒
    title: Offline, absolutely
    details: Fen cannot reach the internet. Every request is refused by the app itself, whatever a plugin tries. No account, no tracking, no cloud.
  - icon: 🧩
    title: Clean by default, extensible when you want
    details: Start with plain Markdown and Generic panels, or turn on built-in plugins for tasks, spaced-repetition flashcards, whole-tree outline search, and optional legal citations.
---

<script setup>
import { withBase } from 'vitepress';
const shot = (name) => withBase(`/screenshots/${name}.png`);
</script>

<div class="showcase">

::: warning Using iCloud Drive for your homebase?
If you save your homebase in **iCloud Drive**, set the homebase folder to **Keep Downloaded** on **every device**
(Finder on macOS: right-click → **Keep Downloaded**; Files on iPhone/iPad: long-press → **Keep Downloaded**). That
prevents iCloud from offloading notes or settings to the cloud so your entire homebase stays fast, searchable, and ready
offline. See [iCloud Drive setup](/guide/homebases#your-notes-on-your-mac-and-iphone-icloud-drive).
:::

<div class="showcase-row">
<div class="showcase-text">

## Everything is one keystroke away

The Docket drops from the top of the window — or docks cleanly as a collapsible left or right sidebar — and individual panels can be dragged to either window edge. Type to search every note, heading and command at
once; type `>` for commands, `/` for headings, `~` to search inside structured outlines. Enter opens a result, ⌘Enter opens
it beside the note you are in, Shift+Enter links to it, and ⌘⇧/ shows the shortcuts available right where you are.

</div>
<img :src="shot('23-docket-search')" alt="The Docket open over a note, searching across notes and headings">
</div>

<div class="showcase-row">
<div class="showcase-text">

## Make it yours

Eighteen colour palettes, light and dark — led by Crisp Light (vivid teal with a deep slate-teal sidebar beside a pure white page) and Crisp Dark — plus your own fonts, three densities, two icon sets, tiling panes, custom Docket panels and saved
layouts. Plugins can add their own commands, panels and searches.

</div>
<img :src="shot('02-palette-tokyo-night')" alt="Fen in the Tokyo Night palette">
</div>

<div class="showcase-row">
<div class="showcase-text">

## Study from your own notes

Turn on the built-in **Pomodoro Flashcards** plugin and write `Question :: Answer`, clozes or `Q:`/`A:` blocks anywhere in your Markdown notes. Review them with spaced repetition beside a focus timer, and see what is due from the **Study** panel.

</div>
<img :src="shot('48-study-view')" alt="The study view: a focus timer above a flashcard">
</div>

<div class="showcase-row">
<div class="showcase-text">

## Search your outlines as outlines

With the **Whole-Tree Search** plugin, type `~` and a few words to search structured notes and outlines: each match is shown with the heading above it, its parent
points and everything nested under it — the whole branch, not a line out of context.

</div>
<img :src="shot('46-docket-whole-tree')" alt="Whole-tree search showing a match with its parent headings and nested points in context">
</div>

<div class="showcase-row">
<div class="showcase-text">

## Optional legal citation tools

If you write legal essays or briefs, opt-in built-in plugins add **AGLC4** and **Bluebook** citation checking, footnote suggestions, an **Authorities** panel, and Word or PDF export with footnotes and a bibliography — all tucked neatly out of the way unless you turn them on.

</div>
<img :src="shot('26-docket-authorities')" alt="The optional Authorities panel listing cited cases and statutes">
</div>

<div class="showcase-cta">

## Free for macOS, Windows and Linux

<DownloadButtons />

Fen is free and open source. If it helps you, you can [support it](/support).

</div>

</div>
