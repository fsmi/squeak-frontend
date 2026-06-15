<template>
  <DefaultLayout>
    <InformationBannerAdministration />
  </DefaultLayout>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import InformationBannerAdministration from "@/components/informationBanner/InformationBannerAdministration.vue";
import DefaultLayout from "@/layouts/DefaultLayout.vue";

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.CreateInformationBanners];
    },
  },
});
</script>
