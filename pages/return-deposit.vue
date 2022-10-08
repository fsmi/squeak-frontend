<template>
  <v-container id="container" fluid>
    <v-row>
      <v-col cols="8">
        <v-sheet class="pa-1 ma-1">
          <UploadTable />
        </v-sheet>
      </v-col>

      <v-col cols="4">
        <v-sheet class="pa-1 ma-1">
          <cart />
        </v-sheet>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts"></script>

<style scoped>
#container {
  /* DEBUG because the Navbar is broken */
  margin-top: 70px;
}
</style>
