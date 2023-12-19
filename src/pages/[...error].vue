<template>
    <v-app>
      <Navbar />
      <v-main>
        <v-container>
          <v-row justify="center">
            <v-col cols="4">
              <h1>
                {{ $t("error.notFound") }}
              </h1>
              <i18n-t keypath="error.hint" tag="p">
                <template #link>
                  <RouterLink to="/">{{ $t("error.homePage") }}</RouterLink>
                </template>
              </i18n-t>
            </v-col>
          </v-row>
        </v-container>
      </v-main>
    </v-app>
  </template>
  
  <script setup lang="ts">
  </script>
  