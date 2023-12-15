<template>
  <v-container fluid class="h-100 ma-0 pa-2 fluid">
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
              :loading="loading"
              @click="executeLogin"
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
import { navigateTo, useNuxtApp } from "#app";
import { mdiAccount, mdiLock, mdiLogin } from "@mdi/js";
import { useMutation } from "@vue/apollo-composable";
import { graphql } from "@/model/generated";

const formData = ref({ username: "", password: "", valid: false });
const { $auth } = useNuxtApp();
const formRules = [(v: string) => !!v || "Der Benutzername wird benötigt"];
const next = useRoute().query.next as string;

if ($auth.actor.value?.user) {
  if (next) {
    await navigateTo({ path: next });
  } else {
    await navigateTo({ path: "/" });
  }
}

const localePath = useLocalePath();

const loginMutation = useMutation(
  graphql(`
    mutation login($username: String!, $password: String!) {
      login(username: $username, password: $password) {
        __typename
        ... on Credentials {
          token
          permissions
          user {
            displayName
            username
          }
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);
loginMutation.onDone(
  async (res) =>
    await $auth
      .handleLogin(res)
      .then(async () => {
        if (next) {
          await navigateTo({ path: next });
        } else {
          await navigateTo(localePath("/"));
        }
      })
      .catch(),
);

const loading = loginMutation.loading;

const executeLogin = () => {
  loginMutation.mutate({
    username: formData.value.username,
    password: formData.value.password,
  });
};
</script>
