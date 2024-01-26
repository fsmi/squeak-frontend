<template>
  <DefaultLayout>
    <ProtocolUpload />
  </DefaultLayout>
</template>
<script setup lang="ts">
import ProtocolUpload from "@/components/upload/ProtocolUpload.vue";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import { definePage } from "vue-router/auto";

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.CreateUploads];
    },
  },
});
</script>
