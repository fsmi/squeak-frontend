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
    <div class="flex-row ga-2 justify-end mr-2 d-none d-lg-flex">
      <v-btn to="/" :prepend-icon="mdiFileDocumentOutline">
        {{ $t("navbar.examSelectionLink") }}
      </v-btn>
      <v-btn
        v-if="$auth[Permission.QueryOrders]"
        to="/orders"
        :prepend-icon="mdiBookmarkOutline"
      >
        {{ $t("navbar.preorderLink") }}
      </v-btn>
      <v-btn
        v-if="$auth[Permission.CreateUploads]"
        to="/upload"
        :prepend-icon="mdiUploadOutline"
      >
        {{ $t("navbar.uploadLink") }}
      </v-btn>
      <v-btn
        v-if="$auth[Permission.QueryDeposits]"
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
              v-if="$auth[Permission.UpdateData]"
              to="/settings/examiner"
            >
              {{ $t("settings.examinerPageLink") }}
            </v-list-item>
            <v-list-item
              v-if="$auth[Permission.UpdateData]"
              to="/settings/lectures"
            >
              {{ $t("settings.lecturePageLink") }}
            </v-list-item>
            <v-list-item
              v-if="$auth[Permission.UpdateUploads]"
              to="/settings/protocols"
            >
              {{ $t("settings.protocolPageLink") }}
            </v-list-item>
            <v-list-item
              v-if="$auth[Permission.UpdateData]"
              to="/settings/documents"
            >
              {{ $t("settings.writtenExamsPageLink") }}
            </v-list-item>
            <v-list-item
              v-if="$auth[Permission.UpdateExamRequests]"
              to="/settings/exams"
            >
              {{ $t("settings.examsPageLink") }}
            </v-list-item>
            <v-list-item
              v-if="
                $auth.hasAnyPermission(
                  Permission.CreateInformationBanners,
                  Permission.UpdateInformationBanners,
                  Permission.DeleteInformationBanners,
                )
              "
              @click="
                navigateTo('/settings/banners/');
                closeDrawer();
              "
            >
              {{ $t("settings.informationBannersLink") }}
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
        {{ $auth.displayName }} - {{ $t("navbar.logoutBtn") }}
      </v-btn>
    </div>
    <QuickAccessSettings />
    <v-btn
      variant="text"
      :icon="mdiBug"
      :active="logger.open.value"
      @click="logger.open.value = !logger.open.value"
    />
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
    location="right"
    temporary
    :scrim="!subDrawer"
    :rail="subDrawer"
  >
    <v-list class="text-right" nav>
      <v-list-item
        :prepend-icon="mdiFileDocumentOutline"
        @click="
          navigateTo('/');
          closeDrawer();
        "
      >
        {{ $t("navbar.examSelectionLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth[Permission.QueryOrders]"
        :prepend-icon="mdiBookmarkOutline"
        @click="
          navigateTo('/orders');
          closeDrawer();
        "
      >
        {{ $t("navbar.preorderLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth[Permission.CreateUploads]"
        :prepend-icon="mdiUploadOutline"
        @click="
          navigateTo('/upload');
          closeDrawer();
        "
      >
        {{ $t("navbar.uploadLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth[Permission.QueryDeposits]"
        :prepend-icon="mdiFileUploadOutline"
        to="/deposits"
        @click="
          navigateTo('/deposits');
          closeDrawer();
        "
      >
        {{ $t("navbar.protocolReturnLink") }}
      </v-list-item>
      <v-list-item
        v-if="
          $auth.hasAnyPermission(
            Permission.UpdateData,
            Permission.UpdateExamRequests,
            Permission.UpdateUploads,
          )
        "
        :prepend-icon="mdiTools"
        @click="subDrawer = !subDrawer"
      >
        {{ $t("navbar.administration") }}
      </v-list-item>
      <v-list-item
        :prepend-icon="mdiBug"
        :active="logger.open.value"
        @click="logger.open.value = !logger.open.value"
      >
        Logs
      </v-list-item>
      <v-list-item
        v-if="!$auth.actor"
        :title="$t('navbar.loginBtn')"
        variant="flat"
        :prepend-icon="mdiLogin"
        color="primary"
        active
        @click="
          navigateTo('/login');
          closeDrawer();
        "
      />
      <v-list-item
        v-else
        :subtitle="$auth.displayName"
        :title="$t('navbar.logoutBtn')"
        variant="flat"
        :prepend-icon="mdiLogout"
        color="primary"
        active
        @click="$auth.logout"
      />
    </v-list>
  </v-navigation-drawer>
  <v-navigation-drawer
    v-if="
      $auth.hasAnyPermission(
        Permission.UpdateData,
        Permission.UpdateExamRequests,
        Permission.UpdateUploads,
      )
    "
    v-model="subDrawer"
    class="h-auto d-lg-none"
    location="right"
    temporary
  >
    <v-list nav>
      <v-list-item
        v-if="$auth[Permission.UpdateData]"
        :prepend-icon="getIconForTag({ type: SearchOptionType.Examiner })"
        @click="
          navigateTo('/settings/examiner');
          closeDrawer();
        "
      >
        {{ $t("settings.examinerPageLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth[Permission.UpdateData]"
        :prepend-icon="getIconForTag({ type: SearchOptionType.Lecture })"
        @click="
          navigateTo('/settings/lectures');
          closeDrawer();
        "
      >
        {{ $t("settings.lecturePageLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth[Permission.UpdateUploads]"
        :prepend-icon="DocumentTypeToIcon.ORAL_EXAM"
        @click="
          navigateTo('/settings/protocols');
          closeDrawer();
        "
      >
        {{ $t("settings.protocolPageLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth[Permission.UpdateData]"
        :prepend-icon="DocumentTypeToIcon.WRITTEN_EXAM"
        @click="
          navigateTo('/settings/documents');
          closeDrawer();
        "
      >
        {{ $t("settings.writtenExamsPageLink") }}
      </v-list-item>
      <v-list-item
        v-if="$auth[Permission.UpdateExamRequests]"
        :prepend-icon="DocumentTypeToIcon.WRITTEN_MOCK"
        @click="
          navigateTo('/settings/exams/');
          closeDrawer();
        "
      >
        {{ $t("settings.examsPageLink") }}
      </v-list-item>
      <v-list-item
        v-if="
          $auth.hasAnyPermission(
            Permission.CreateInformationBanners,
            Permission.UpdateInformationBanners,
            Permission.DeleteInformationBanners,
          )
        "
        :prepend-icon="mdiAlertCircleOutline"
        @click="
          navigateTo('/settings/banners/');
          closeDrawer();
        "
      >
        {{ $t("settings.informationBannersLink") }}
      </v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import {
  mdiAlertCircleOutline,
  mdiBookmarkOutline,
  mdiBug,
  mdiClose,
  mdiFileDocumentOutline,
  mdiFileUploadOutline,
  mdiLogin,
  mdiLogout,
  mdiMenu,
  mdiTools,
  mdiUploadOutline,
} from "@mdi/js";
import { ref, watchEffect } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/stores/auth";
import { storeToRefs } from "pinia";
import { Permission } from "@/model/generated/graphql";
import { getIconForTag, SearchOptionType } from "@/services/tagService";
import { DocumentTypeToIcon } from "@/utils/DocumentType";
import QuickAccessSettings from "./QuickAccessSettings.vue";
import { logger } from "@/stores/logging.js";

const $auth = useAuth();
const { isAuthenticated } = storeToRefs($auth);
const navigateTo = useRouter().push;

const drawer = ref(false);
const subDrawer = ref(false);

watchEffect(() => {
  if (drawer.value === false) {
    subDrawer.value = false;
  }
});

function closeDrawer() {
  drawer.value = false;
  subDrawer.value = false;
}
</script>

<style>
.pointer {
  cursor: pointer;
}
</style>
