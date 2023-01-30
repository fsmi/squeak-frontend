<template>
  <div>
    <v-btn :to="localePath('/settings/examiner')">
      {{ $t("settings.examinerPageLink") }}
    </v-btn>
    <v-btn :to="localePath('/settings/lectures')">
      {{ $t("settings.lecturePageLink") }}
    </v-btn>
    <v-btn :to="localePath('/settings/protocols')">
      {{ $t("settings.protocolAdministrationLink") }}
    </v-btn>
  </div>
</template>

<script setup>
const localePath = useLocalePath();
</script>
