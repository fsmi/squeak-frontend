<template>
  Login Form
  <v-form v-model="formData.valid" style="margin-top: 70px">
    <v-text-field v-model="formData.username" label="Username" required />
    <v-text-field
      v-model="formData.password"
      label="Password"
      type="password"
      required
    />
    <v-btn
      :disabled="!formData.valid"
      color="success"
      @click="
        () =>
          mutate({ username: formData.username, password: formData.password })
      "
      :loading="loading"
    >
      Login
    </v-btn>
  </v-form>
</template>

<script lang="ts" setup>
import { useNuxtApp } from "#app";
const formData = ref({ username: "", password: "", valid: false });
const { $auth } = useNuxtApp();
const { loading, mutate } = $auth.login();
</script>
