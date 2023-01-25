<template>
  <v-container fluid>
    <v-row>
      <v-col cols="8">
        <v-sheet class="pa-1 ma-1">
            <UploadTable
              :disable-filter="disableFilter"
              :disable-update="disableUpdate"
            />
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

<script setup lang="ts">
  import { Permission } from '~/model/generated/graphql';
  import type { AuthGuardPageMeta, ACL } from '~/utils/AuthGuard';

  let disableUpdate = true;
  let disableFilter = true;

  const acl: ACL = [
    [[Permission.UpdateDeposits], (permitted) => disableUpdate = !permitted],
    [[Permission.QueryDepositsById], (permitted) => disableFilter = !permitted]
  ];

  useAuthFeatureGuard()(acl);

  definePageMeta({
    access: [Permission.QueryDeposits],
  } as AuthGuardPageMeta)
</script>