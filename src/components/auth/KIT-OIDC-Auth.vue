<template>
  <div />
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";
import { performLogin } from "@/utils/AuthLogin";
import { useAuthData } from "@/stores/authData";

const props = defineProps<{ provider: string }>();

const $authData = useAuthData();
const $route = useRoute();
const redirectUri = `${window.location.origin}${window.location.pathname}`;

if ($route.params != undefined && $route.query.code != undefined) {
  const nonce = $route.query.state as string;
  if (!$authData.isNonceStored(nonce)) {
    // TODO: actually do something useful here
    error("auth", "CSRF detected");
  } else {
    const next = $authData.getNonceData(nonce);
    performLogin(
      redirectUri,
      $route.query.code as string,
      props.provider,
      next,
    );
  }
} else {
  // TODO: adapt
  const params = {
    base: import.meta.env.VITE_AUTH_KIT_OIDC_BASE_URL,
    clientId: import.meta.env.VITE_AUTH_KIT_OIDC_CLIENT_ID,
    responseType: "code",
    scope: "openid profile",
    redirectUri,
  };
  const nonce = $authData.generateNonce();
  $authData.storeNonceData(nonce, $route.query.next as string | undefined);

  const urlParams = new URLSearchParams();
  urlParams.set("client_id", params.clientId);
  urlParams.set("response_type", params.responseType);
  urlParams.set("scope", params.scope);
  urlParams.set("redirect_uri", params.redirectUri);
  urlParams.set("state", nonce);
  window.location.href = `${params.base}/auth?${urlParams.toString()}`;
}
</script>
