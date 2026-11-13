<template>
  <FilePreviewLayout>
    <DocumentDetail v-if="id" :document-id="id" edit />
  </FilePreviewLayout>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import FilePreviewLayout from "@/layouts/FilePreviewLayout.vue";
import { computed } from "vue";
import { useRoute } from "vue-router";
import DocumentDetail from "@/components/documentTable/DocumentDetail.vue";
import type { Document } from "@/model/generated/graphql";

const $route = useRoute();
const id = computed(() => ($route.params as { id: Document["id"] }).id);

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.UpdateExamRequests, permissions.QueryRequestsById];
    },
  },
});
</script>
