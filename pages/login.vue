<template>
  Login Form
  <v-form v-model="formData.valid" style="margin-top: 70px">
    <v-text-field v-model="formData.username" label="Username" required/>
    <v-text-field
      v-model="formData.password"
      label="Password"
      type="password"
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
</template>

<script lang="ts" setup>
import {navigateTo, useNuxtApp} from "#app";

const formData = ref({username: "", password: "", valid: false});
const {$auth, $toast} = useNuxtApp();
const {loading, mutate} = $auth.login();

const executeLogin = () => {
  mutate({username: formData.value.username, password: formData.value.password})
    .then($auth.handleLogin)
    .then(() => {
      $toast.success('Eingeloggt')
      navigateTo({path:'/'})
    })
    .catch(err => {
      $toast.error(err)
    })
}

if($auth.user()){
  await navigateTo({path:'/'})
}
</script>
