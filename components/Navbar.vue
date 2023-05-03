<template>
    <v-app-bar id="navbar" color="primary">
        <v-img
                class="ml-2 pointer"
                src="img/logo-no-text.svg"
                max-height="40"
                max-width="40"
                contain
                color="surface"
                @click="navigateTo(localePath('/'))"
        />
        <v-app-bar-title class="pointer" @click="navigateTo(localePath('/'))">
            {{ $t("navbar.title") }}
        </v-app-bar-title>
        <div v-if="!mobile" class="mr-2">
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
            <v-btn :icon="mdiCog" :to="localePath('/settings')"/>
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
                    v-if="!!actor?.user"
                    variant="tonal"
                    :prepend-icon="mdiLogout"
                    rounded
                    @click="logout"
            >
                {{ actor.user.displayName }} - {{ $t("navbar.logoutBtn") }}
            </v-btn>
        </div>
        <v-btn v-if="mobile" variant="text" :icon="drawer? mdiClose : mdiMenu" @click="drawer = !drawer"></v-btn>
    </v-app-bar>
    <v-navigation-drawer class="h-auto" v-if="mobile" v-model="drawer" location="top" temporary>
        <v-list class="text-right" nav>
            <v-list-item  :append-icon="mdiFileDocumentOutline" @click="navigateTo('/')">
                {{ $t("navbar.examSelectionLink") }}
            </v-list-item>
            <v-list-item :append-icon="mdiBookmarkOutline" @click="navigateTo('/orders')">
                    {{ $t("navbar.preorderLink") }}
                </v-list-item>
            <v-list-item
                    :append-icon="mdiFileUploadOutline"
                    @click="navigateTo('/return-deposit')"
            >
                    {{ $t("navbar.protocolReturnLink") }}
                </v-list-item>
            <v-list-item :append-icon="mdiCog" @click="navigateTo('/settings')"/>
            <v-btn
                    v-if="!actor?.user"
                    variant="tonal"
                    color="primary"
                    class="px-5"
                    :append-icon="mdiLogin"
                    @click="navigateTo('/login')"
            >
                    {{ $t("navbar.loginBtn") }}
                </v-btn>
            <v-list-item
                    v-if="!!actor?.user"
                    variant="tonal"
                    :append-icon="mdiLogout"
                    color="primary"
                    class="px-5"
                    @click="logout"
            >
                    {{ actor.user.displayName }} - {{ $t("navbar.logoutBtn") }}
                </v-list-item>
    </v-list>

</v-navigation-drawer>
</template>

<script setup lang="ts">
import {navigateTo, useNuxtApp} from "#app";
import {
mdiBookmarkOutline,
mdiCog,
mdiFileDocumentOutline,
mdiFileUploadOutline,
mdiLogin,
mdiLogout,
mdiClose,
mdiMenu
} from "@mdi/js";
import {useDisplay} from "vuetify";

const {$auth} = useNuxtApp();
const {logout, actor} = $auth;
const localePath = useLocalePath();

const {mobile} = useDisplay();

const drawer = ref(false)

</script>

<style>
.pointer {
cursor: pointer;
}
</style>
