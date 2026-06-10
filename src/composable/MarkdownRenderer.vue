<template>
  <!-- We only allow a specific sane subset of commonmark and any untrusted html input will therefore not be interpreted as such. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <span v-html="render(markdown)" />
</template>
<script setup lang="ts">
import markdownit from "markdown-it";
import dompurify from "dompurify";
const renderer = markdownit({
  linkify: true,
  html: true,
});
defineProps<{ markdown: string }>();

const render = (text: string) =>
  renderer.render(
    dompurify.sanitize(text, { ALLOWED_TAGS: ["a", "b", "i", "br", "code"] }),
  );
</script>
