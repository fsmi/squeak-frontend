<template>
  <v-container id="container" class="ma-0 pa-0" fluid>
    <v-row justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0" :class="{ 'pt-0': mobile }" sm="12" md="8">
        <v-card
          :elevation="mobile ? '0' : '5'"
          class="pa-5 mx-0 mx-md-2 rounded-lg"
        >
          <v-container class="ma-0 pa-0" fluid>
            <v-row
              v-if="mobile && $auth[Permission.RecordTransactions]"
              class="ma-0 pa-0"
            >
              <v-col class="mb-4 pa-0">
                <TransactionOverview />
              </v-col>
            </v-row>
            <v-row class="ma-0 pa-0">
              <v-col class="ma-0 pa-0">
                <slot />
              </v-col>
            </v-row>
          </v-container>
        </v-card>
      </v-col>

      <v-col class="px-0 mx-0" :class="{ 'pt-0': mobile }" sm="12" md="8">
        <v-card
          :elevation="mobile ? '0' : '5'"
          class="pa-5 mx-0 mx-md-2 rounded-lg"
        >
          <v-container class="ma-0 pa-0" fluid>
            <v-row
              v-if="mobile && $auth[Permission.PrintDocuments]"
              class="ma-0 pa-0"
            >
              <v-col class="mb-4 pa-0">
                <PrintJobOverview />
              </v-col>
            </v-row>
            <v-row class="ma-0 pa-0">
              <v-col class="ma-0 pa-0">
                <slot />
              </v-col>
            </v-row>
          </v-container>
        </v-card>
      </v-col>

      <ShowCartButton />

      <v-col v-if="!mobile" class="d-none d-md-inline" sm="12" md="4">
        <div class="w-100" :class="{ sticky }">
          <v-container class="ma-0 pa-0" fluid>
            <v-row class="ma-0 pa-0">
              <v-col
                v-if="$auth[Permission.RecordTransactions]"
                class="mb-4 pa-0"
              >
                <TransactionOverview />
              </v-col>
            </v-row>
            <v-row class="ma-0 pa-0">
              <v-col
                v-if="$auth[Permission.RecordTransactions]"
                class="mb-4 pa-0"
              >
                <PrintJobOverview />
              </v-col>
            </v-row>
            <v-row class="ma-0 pa-0">
              <v-col class="ma-0 pa-0">
                <CartCard />
              </v-col>
            </v-row>
          </v-container>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import CartCard from "@/components/cart/CartCard.vue";
import ShowCartButton from "@/components/cart/ShowCartButton.vue";
import { Permission } from "@/model/generated/graphql";
import TransactionOverview from "@/components/transaction/transactionOverview.vue";
import { usePreferences } from "@/stores/preferences";
import { storeToRefs } from "pinia";
import { useAuth } from "@/stores/auth";
import PrintJobOverview from "@/components/printJob/printJobOverview.vue";

const $auth = useAuth();
const sticky = storeToRefs(usePreferences())["cart.sticky.value"];
const { mobile } = useDisplay();
</script>
<style lang="css" scoped>
.sticky {
  position: sticky;
  top: -1em;
}
</style>
