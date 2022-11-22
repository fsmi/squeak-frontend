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
        @click="executeLogin"
        :loading="loading"
      >
        Login
      </v-btn>
    </v-form>
  </div>
</template>

<script lang="ts" setup>
import { navigateTo, useNuxtApp } from "#app";
import { useMutation } from "@vue/apollo-composable";
import gql from "graphql-tag";
import { Credentials } from "~/models/User";
import { GeneralError } from "~/models/Error";

const formData = ref({ username: "", password: "", valid: false });
const { $auth, $toast, $nuxtApp, $apolloHelpers } = useNuxtApp();
const formRules = [(v) => !!v || "Der Benutzername wird benötigt"];

if ($auth.user.value) {
  await navigateTo({ path: "/" });
}

type loginQueryReturnType = {
  login:
    | (Credentials & { __typename: string })
    | (GeneralError & { __typename: string });
};

const loginMutation = useMutation<
  loginQueryReturnType,
  { username: string; password: string }
>(gql`
  mutation login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      __typename
      ... on Credentials {
        token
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
`);

loginMutation.onDone($auth.handleLogin);
const loading = loginMutation.loading;

const executeLogin = () => {
  loginMutation.mutate({
    username: formData.value.username,
    password: formData.value.password,
  });
};
</script>
