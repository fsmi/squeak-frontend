<template>
  <v-container fluid class="h-100 ma-0 mt-10 pa-2 fluid">
    <v-row>
      <v-col cols="12" class="d-flex justify-center">
        <v-badge color="error" max="34" :icon="mdiLock">
          <div
            class="pa-2 overflow-hidden rounded-lg bg-primary d-flex"
            style="width: 100px; height: 100px"
          >
            <v-img :width="100" src="/img/logo-no-text.svg" cover />
          </div>
        </v-badge>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" :sm="10" :md="8" class="d-flex justify-center ma-auto">
        <v-card elevation="5" class="v-col-12 rounded-lg pa-6">
          <v-card-title class="text-wrap text-center mb-4">
            {{ $t("auth.selectProviderHeading") }}
          </v-card-title>
          <v-row class="justify-center ma-md-10 align-self-center">
            <v-col
              v-for="provider in $providers"
              :key="provider.id"
              cols="10"
              md="10"
              lg="5"
              xl="4"
            >
              <v-card
                :color="config[provider.id]?.color"
                rounded
                elevation="5"
                :to="`/login/${provider.id.toLowerCase()}/${provider.flowType.toLowerCase()}`"
              >
                <template #prepend>
                  <v-avatar
                    :image="config[provider.id]?.img"
                    rounded="lg"
                    class="pa-2 d-none d-md-inline-block"
                    size="100"
                    color="surface"
                  />
                </template>
                <template #item>
                  <div class="d-flex d-md-inline-block flex-column">
                    <v-avatar
                      :image="config[provider.id]?.img"
                      rounded="lg"
                      class="pa-2 d-block d-md-none ma-auto"
                      size="100"
                      color="surface"
                    />
                    <v-list-item
                      class="ma-auto"
                      :title="$t(`auth.providers.${provider.id}.title`)"
                      :subtitle="$t(`auth.providers.${provider.id}.text`)"
                    />
                  </div>
                </template>
              </v-card>
            </v-col>
          </v-row>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { authProviderConfig } from "@/config/constants";
import { useAuth } from "@/stores/auth";
import { usePreferences } from "@/stores/preferences";
import { mdiLock } from "@mdi/js";
import { storeToRefs } from "pinia";
import { computed, watchEffect } from "vue";
import { useRouter } from "vue-router/auto";
import { useTheme } from "vuetify/lib/composables/theme";

const $providers = storeToRefs(useAuth()).providers;
const $theme = useTheme();
const $defaultAuthProvider =
  storeToRefs(usePreferences())["auth.defaultAuthProvider.value"];

const $router = useRouter();

watchEffect(() => {
  if ($providers.value.length == 1) {
    const provider = $providers.value[0];
    $router.push({
      replace: true,
      force: true,
      path: `/login/${provider.id.toLowerCase()}/${provider.flowType.toLowerCase()}`,
    });
  } else if ($defaultAuthProvider.value !== undefined) {
    const provider = $providers.value.find(
      ({ id }) => $defaultAuthProvider.value === id,
    );
    if (provider !== undefined) {
      $router.push({
        replace: true,
        force: true,
        path: `/login/${provider.id.toLowerCase()}/${provider.flowType.toLowerCase()}`,
      });
    }
  }
});

const config = computed(() => {
  return Object.fromEntries(
    $providers.value
      .filter((provider) => provider.id in authProviderConfig)
      .map((provider) => [
        provider.id,
        authProviderConfig[provider.id]($theme.current.value),
      ]),
  );
});
</script>
