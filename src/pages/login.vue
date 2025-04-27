<template>
  <NativeSqueakAuth v-if="useNativeAuth" />
  <OIDCSqueakAuth v-else />
</template>

<script setup lang="ts">
import NativeSqueakAuth from "@/components/auth/NativeSqueakAuth.vue";
import OIDCSqueakAuth from "@/components/auth/OIDCSqueakAuth.vue";

const selectedProvider = import.meta.env.VITE_AUTH_PROVIDER;
const useNativeAuth = selectedProvider == "native";
</script>
