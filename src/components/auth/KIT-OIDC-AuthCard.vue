<template>
  <div />
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";
import { performLogin } from "@/utils/AuthLogin";

const $route = useRoute();
const redirectUri = `${window.location.origin}${window.location.pathname}`;

if ($route.params != undefined && $route.query.code != undefined) {
  performLogin(
    redirectUri,
    $route.query.code as string,
    $route.query.state as string,
  );
} else {
  const params = {
    base: import.meta.env.VITE_AUTH_OIDC_BASE_URL,
    clientId: import.meta.env.VITE_AUTH_OIDC_CLIENT_ID,
    responseType: "code",
    scope: "openid profile",
    redirectUri,
  };
  const urlParams = new URLSearchParams();
  urlParams.set("client_id", params.clientId);
  urlParams.set("response_type", params.responseType);
  urlParams.set("scope", params.scope);
  urlParams.set("redirect_uri", params.redirectUri);
  if ($route.query.next != undefined) {
    urlParams.set("state", $route.query.next as string);
  }
  window.location.href = `${params.base}/auth?${urlParams.toString()}`;
}
</script>
