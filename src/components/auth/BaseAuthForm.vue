<template>
  <v-container v-if="showMask" fluid class="h-100 ma-0 mt-10 pa-2 fluid">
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
      <v-col cols="12" class="d-flex justify-center">
        <v-card
          elevation="5"
          class="v-col-12 rounded-lg pa-6"
          max-width="500px"
        >
          <v-card-title class="text-wrap text-center mb-4">
            {{ $t("login.loginPageHeading") }}
          </v-card-title>
          <v-form v-model="formData.valid" @submit.prevent>
            <v-text-field
              v-model="formData.username"
              variant="outlined"
              :prepend-inner-icon="mdiAccount"
              :label="$t('login.usernameLabel')"
              :rules="formRules"
              required
            />
            <v-text-field
              v-model="formData.password"
              variant="outlined"
              :prepend-inner-icon="mdiLock"
              :label="$t('login.passwordLabel')"
              type="password"
              :rules="formRules"
              required
            />
            <v-btn
              type="submit"
              height="50px"
              block
              :disabled="!formData.valid"
              :prepend-icon="mdiLogin"
              color="primary"
              class="mt-6"
              @click="
                emit('on:login', {
                  username: formData.username,
                  password: formData.password,
                  next,
                })
              "
            >
              {{ $t("login.submitLabel") }}
            </v-btn>
          </v-form>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { mdiAccount, mdiLock, mdiLogin } from "@mdi/js";
import { useRoute } from "vue-router";
import { ref } from "vue";
import { useAuth } from "@/stores/auth";
import router from "@/router";

const formData = ref({ username: "", password: "", valid: false });
const $auth = useAuth();
const formRules = [(v: string) => !!v || "Der Benutzername wird benötigt"];
const next = useRoute().query.next as string;

withDefaults(
  defineProps<{
    showMask?: boolean;
    img?: string;
  }>(),
  { showMask: true, img: undefined },
);
const emit = defineEmits<{
  (
    e: "on:login",
    v: { username: string; password: string; next?: string },
  ): void;
}>();

if ($auth.actor) {
  if (next) {
    router.replace({ path: next });
  } else {
    router.replace({ path: "/" });
  }
}
</script>

<script lang="ts">
export type LoginAction = (username: string, password: string) => void;
</script>
