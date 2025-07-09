<template>
  <v-app-bar id="navbar" color="primary">
    <v-img
      class="ml-2 pointer"
      src="/img/logo-no-text.svg"
      max-height="40"
      max-width="40"
      contain
      @click="navigateTo('/')"
    />
    <v-app-bar-title class="pointer" @click="navigateTo('/')">
      {{ $t("navbar.title") }}
    </v-app-bar-title>
    <div class="mr-2 d-none d-lg-inline">
      <v-btn to="/" :prepend-icon="mdiFileDocumentOutline">
        {{ $t("navbar.examSelectionLink") }}
      </v-btn>
      <v-btn
        v-if="$auth.hasPermission(Permission.QueryDeposits)"
        to="/orders"
        :prepend-icon="mdiBookmarkOutline"
      >
        {{ $t("navbar.preorderLink") }}
      </v-btn>
      <v-btn to="/upload" :prepend-icon="mdiUploadOutline">
        {{ $t("navbar.uploadLink") }}
      </v-btn>
      <v-btn
        v-if="$auth.hasPermission(Permission.CreateUploads)"
        to="/deposits"
        :prepend-icon="mdiFileUploadOutline"
      >
        {{ $t("navbar.protocolReturnLink") }}
      </v-btn>
      <v-btn
        v-if="
          $auth.hasAnyPermission(
            Permission.UpdateData,
            Permission.UpdateExamRequests,
            Permission.UpdateUploads,
          )
        "
      >
        {{ $t("navbar.administration") }}
        <v-menu activator="parent">
          <v-list>
            <v-list-item
              v-if="$auth.hasPermission(Permission.UpdateData)"
              to="/settings/examiner"
            >
              {{ $t("settings.examinerPageLink") }}
            </v-list-item>
            <v-list-item
              v-if="$auth.hasPermission(Permission.UpdateData)"
              to="/settings/lectures"
            >
              {{ $t("settings.lecturePageLink") }}
            </v-list-item>
            <v-list-item
              v-if="$auth.hasPermission(Permission.UpdateUploads)"
              to="/settings/protocols"
            >
              {{ $t("settings.protocolPageLink") }}
            </v-list-item>
            <v-list-item
              v-if="$auth.hasPermission(Permission.UpdateData)"
              to="/settings/documents"
            >
              {{ $t("settings.writtenExamsPageLink") }}
            </v-list-item>
            <v-list-item
              v-if="$auth.hasPermission(Permission.UpdateExamRequests)"
              to="/settings/exams"
            >
              {{ $t("settings.examsPageLink") }}
            </v-list-item>
          </v-list>
        </v-menu>
      </v-btn>
      <v-btn
        v-if="!isAuthenticated || !$auth.actor"
        to="/login"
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
        @click="$auth.logout"
      >
        {{ $auth.actor.displayName }} - {{ $t("navbar.logoutBtn") }}
      </v-btn>
      <v-btn
        v-if="$auth.isAuthenticated"
        :aria-label="$t('navbar.preferencesLabel')"
        to="/preferences"
      >
        <v-icon :icon="mdiCog" />
      </v-btn>
    </div>
    <LanguageSelector />
    <v-btn
      class="d-lg-none"
      variant="text"
      :icon="drawer ? mdiClose : mdiMenu"
      @click="drawer = !drawer"
    />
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
          navigateTo('/');
          closeDrawer();
        "
      >
        {{ $t("navbar.examSelectionLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth.hasPermission(Permission.QueryDeposits)"
        :append-icon="mdiBookmarkOutline"
        @click="
          navigateTo('/orders');
          closeDrawer();
        "
      >
        {{ $t("navbar.preorderLink") }}
      </v-list-item>
      <v-list-item
        :append-icon="mdiUploadOutline"
        @click="
          navigateTo('/upload');
          closeDrawer();
        "
      >
        {{ $t("navbar.uploadLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth.hasPermission(Permission.CreateUploads)"
        :append-icon="mdiFileUploadOutline"
        to="/deposits"
        @click="
          navigateTo('/deposits');
          closeDrawer();
        "
      >
        {{ $t("navbar.protocolReturnLink") }}
      </v-list-item>
      <v-list-group
        v-if="
          $auth.hasAnyPermission(
            Permission.UpdateData,
            Permission.UpdateExamRequests,
            Permission.UpdateUploads,
          )
        "
      >
        <template #activator="{ props }">
          <v-list-item v-bind="props">
            {{ $t("navbar.administration") }}
          </v-list-item>
        </template>
        <v-list-item
          v-if="$auth.hasPermission(Permission.UpdateData)"
          @click="
            navigateTo('/settings/examiner');
            closeDrawer();
          "
        >
          {{ $t("settings.examinerPageLink") }}
        </v-list-item>
        <v-list-item
          v-if="$auth.hasPermission(Permission.UpdateData)"
          @click="
            navigateTo('/settings/lectures');
            closeDrawer();
          "
        >
          {{ $t("settings.lecturePageLink") }}
        </v-list-item>
        <v-list-item
          v-if="$auth.hasPermission(Permission.UpdateUploads)"
          @click="
            navigateTo('/settings/protocols');
            closeDrawer();
          "
        >
          {{ $t("settings.protocolPageLink") }}
        </v-list-item>
        <v-list-item
          v-if="$auth.hasPermission(Permission.UpdateData)"
          @click="
            navigateTo('/settings/documents');
            closeDrawer();
          "
        >
          {{ $t("settings.writtenExamsPageLink") }}
        </v-list-item>
        <v-list-item
          v-if="$auth.hasPermission(Permission.UpdateExamRequests)"
          @click="
            navigateTo('/settings/protocols');
            closeDrawer();
          "
        >
          {{ $t("settings.examsPageLink") }}
        </v-list-item>
      </v-list-group>
      <v-btn
        v-if="!$auth.actor"
        variant="tonal"
        color="primary"
        class="px-5"
        :append-icon="mdiLogin"
        @click="
          navigateTo('/login');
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
        @click="$auth.logout"
      >
        {{ $auth.actor.displayName }} - {{ $t("navbar.logoutBtn") }}
      </v-btn>
    </v-list>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import {
  mdiBookmarkOutline,
  mdiClose,
  mdiCog,
  mdiFileDocumentOutline,
  mdiFileUploadOutline,
  mdiLogin,
  mdiLogout,
  mdiMenu,
  mdiUploadOutline,
} from "@mdi/js";
import LanguageSelector from "./LanguageSelector.vue";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/stores/auth";
import { storeToRefs } from "pinia";
import { Permission } from "@/model/generated/graphql";

const $auth = useAuth();
const { isAuthenticated } = storeToRefs($auth);
const navigateTo = useRouter().push;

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
