<template>
  <div>
    <h1>Login Form</h1>
    <v-form v-model="formData.valid" @submit.prevent>
      <v-text-field
        v-model="formData.username"
        label="Username"
        :rules="formRules"
        required
      />
      <v-text-field
        v-model="formData.password"
        label="Password"
        type="password"
        :rules="formRules"
        required
      />
      <v-btn
        type="sumbit"
        :disabled="!formData.valid"
        color="success"
        :loading="loading"
        @click="executeLogin"
      >
        Login
      </v-btn>
    </v-form>
  </div>
</template>

<script setup lang="ts">
import { navigateTo, useNuxtApp } from "#app";
import { useMutation } from "@vue/apollo-composable";
import { graphql } from "~/model/generated";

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
            permissions
            username
          }
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `)
);

loginMutation.onDone(
  async (res) =>
    await $auth
      .handleLogin(res)
      .then(async () => {
        if (next) {
          await navigateTo({ path: next });
        } else {
          await navigateTo({ path: "/" });
        }
      })
      .catch()
);
const loading = loginMutation.loading;

const executeLogin = () => {
  loginMutation.mutate({
    username: formData.value.username,
    password: formData.value.password,
  });
};
</script>
