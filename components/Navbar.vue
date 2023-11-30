<template>
  <v-app-bar id="navbar" color="primary">
    <v-img
      class="ml-2 pointer"
      src="/img/logo-no-text.svg"
      max-height="40"
      max-width="40"
      contain
      color="surface"
      @click="navigateTo(localePath('/'))"
    />
    <v-app-bar-title class="pointer" @click="navigateTo(localePath('/'))">
      {{ $t("navbar.title") }}
    </v-app-bar-title>
    <div class="mr-2 d-none d-lg-inline">
      <v-btn :to="localePath('/')" :prepend-icon="mdiFileDocumentOutline">
        {{ $t("navbar.examSelectionLink") }}
      </v-btn>
      <v-btn :to="localePath('/orders')" :prepend-icon="mdiBookmarkOutline">
        {{ $t("navbar.preorderLink") }}
      </v-btn>
      <v-btn
        :to="localePath('/return-deposit')"
        :prepend-icon="mdiFileUploadOutline"
      >
        {{ $t("navbar.protocolReturnLink") }}
      </v-btn>
      <v-btn>
        {{ $t("navbar.administration") }}
        <v-menu activator="parent">
          <v-list>
            <v-list-item :to="localePath('/settings/examiner')">
              {{ $t("settings.examinerPageLink") }}
            </v-list-item>
            <v-list-item :to="localePath('/settings/lectures')">
              {{ $t("settings.lecturePageLink") }}
            </v-list-item>
            <v-list-item :to="localePath('/settings/protocols')">
              {{ $t("settings.protocolAdministrationLink") }}
            </v-list-item>
          </v-list>
        </v-menu>
      </v-btn>
      <v-btn
        v-if="!actor?.user"
        :to="localePath('/login')"
        variant="tonal"
        :prepend-icon="mdiLogin"
        rounded
      >
        {{ $t("navbar.loginBtn") }}
      </v-btn>
      <v-btn
        v-else
        variant="tonal"
        :prepend-icon="mdiLogout"
        rounded
        @click="logout"
      >
        {{ actor.user.displayName }} - {{ $t("navbar.logoutBtn") }}
      </v-btn>
      <v-btn :to="switchLocalePath(otherLanguage.code)">
        {{ otherLanguage.label }}
      </v-btn>
    </div>
    <v-btn
      class="d-lg-none"
      variant="text"
      :icon="drawer ? mdiClose : mdiMenu"
      @click="drawer = !drawer"
    ></v-btn>
  </v-app-bar>
  <v-navigation-drawer
    v-model="drawer"
    class="h-auto d-lg-none"
    location="top"
    temporary
  >
    <v-list class="text-right" nav>
      <v-list-item
        :append-icon="mdiFileDocumentOutline"
        @click="
          navigateTo(localePath('/'));
          closeDrawer();
        "
      >
        {{ $t("navbar.examSelectionLink") }}
      </v-list-item>
      <v-list-item
        :append-icon="mdiBookmarkOutline"
        @click="
          navigateTo(localePath('/orders'));
          closeDrawer();
        "
      >
        {{ $t("navbar.preorderLink") }}
      </v-list-item>
      <v-list-item
        :append-icon="mdiFileUploadOutline"
        :to="localePath('/return-deposit')"
        @click="
          navigateTo(localePath('/return-deposit'));
          closeDrawer();
        "
      >
        {{ $t("navbar.protocolReturnLink") }}
      </v-list-item>
      <v-list-group>
        <template #activator="{ props }">
          <v-list-item
            v-bind="props"
          >
            {{ $t("navbar.administration") }}
          </v-list-item>
        </template>
        <v-list-item 
          @click="
            navigateTo(localePath('/settings/examiner'));
            closeDrawer();
          ">
          {{ $t("settings.examinerPageLink") }}
        </v-list-item>
        <v-list-item 
        @click="
            navigateTo(localePath('/settings/lectures'));
            closeDrawer();
          ">
          {{ $t("settings.lecturePageLink") }}
        </v-list-item>
        <v-list-item 
        @click="
            navigateTo(localePath('/settings/protocols'));
            closeDrawer();
          ">
          {{ $t("settings.protocolAdministrationLink") }}
        </v-list-item>
      </v-list-group>
      <v-btn
        v-if="!actor?.user"
        variant="tonal"
        color="primary"
        class="px-5"
        :append-icon="mdiLogin"
        @click="
          navigateTo(localePath('/login'));
          closeDrawer();
        "
      >
        {{ $t("navbar.loginBtn") }}
      </v-btn>
      <v-btn
        v-else
        variant="tonal"
        :append-icon="mdiLogout"
        color="primary"
        class="px-5"
        @click="logout"
      >
        {{ actor.user.displayName }} - {{ $t("navbar.logoutBtn") }}
      </v-btn>
    </v-list>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { navigateTo, useNuxtApp } from "#app";
import {
  mdiBookmarkOutline,
  mdiClose,
  mdiFileDocumentOutline,
  mdiFileUploadOutline,
  mdiLogin,
  mdiLogout,
  mdiMenu,
} from "@mdi/js";
import { Permission } from "~/model/generated/graphql";

const { $auth } = useNuxtApp();
const { logout, actor } = $auth;
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();
const { locale } = useI18n();

const otherLanguage = computed(() => {
  if (locale.value === "de") {
    return {
      code: "en",
      label: "🇬🇧",
    };
  } else {
    return {
      code: "de",
      label: "🇩🇪",
    };
  }
});

const drawer = ref(false);

function closeDrawer() {
  drawer.value = false;
}
</script>

<style>
.pointer {
  cursor: pointer;
}
</style>
