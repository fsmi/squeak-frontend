<template>
  <v-select
    label="Raum"
    :items="rooms"
    density="compact"
    :hide-details="true"
    variant="outlined"
    style="padding-right: 1em;"
    v-model="r"
    @update:model-value="(e) => {
      selectedRoom.set(e);
    }"
  />
</template>

<script lang="ts" setup>
import { rooms, RoomSelection } from '~/models/RoomSelection';


const selectedRoom = RoomSelection.getInstance();
const r = ref(selectedRoom.get())



</script>
