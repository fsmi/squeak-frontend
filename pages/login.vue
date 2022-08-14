<template>
  <div style="margin-top: 70px">
    <h1>Login Form</h1>
    <v-form v-model="formData.valid">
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

const formData = ref({ username: "", password: "", valid: false });
const { $auth, $toast } = useNuxtApp();
const { loading, mutate } = $auth.login();
const formRules = [(v) => !!v || "Name is required"];

const executeLogin = () => {
  mutate({
    username: formData.value.username,
    password: formData.value.password,
  });
};

if ($auth.user().value) {
  await navigateTo({ path: "/" });
}
</script>
