<template>
  <v-footer color="background">
    <v-row justify="center" no-gutters>
      <v-btn
        href="https://www.fsmi.uni-karlsruhe.de/Datenschutz.html"
        color="black"
        variant="plain"
        class="mx-2"
        rounded="xl"
      >
        Datenschutz
      </v-btn>
      <v-btn
        href="https://www.fsmi.uni-karlsruhe.de/Impressum.html"
        color="black"
        variant="plain"
        class="mx-2"
        rounded="xl"
      >
        Impressum
      </v-btn>
      <v-col class="text-center mt-4" color="accent" cols="12">
        &copy; {{ new Date().getFullYear() }} Fachschaft Mathematik/Informatik
        am KIT
      </v-col>
    </v-row>
  </v-footer>
</template>
