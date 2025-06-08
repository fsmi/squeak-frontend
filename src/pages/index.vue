<template>
  <WithCart>
    <DocumentSelectionCard />
  </WithCart>
</template>

<script setup lang="ts">
import DocumentSelectionCard from "@/components/documentTable/DocumentSelectionCard.vue";
import WithCart from "@/layouts/WithCart.vue";
import { useToasts } from "@/stores/toasts";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router/auto";

const $route = useRoute();
const $router = useRouter();
const $toast = useToasts();
const $t = useI18n().t;

if ($route.query.error) {
  $toast.error($t("error.unauthorized"));
  delete $route.query.error;
  $router.push({ query: $route.query, replace: true, force: true });
}
</script>
