<template>
  <v-btn color="error">Submit</v-btn>
  {{tagData}}
</template>

<script>
  import { gql } from "@apollo/client/core"

  export default {
    name: "vuetifytest",
    apollo: {
        tagData: {
            //TODO get query from file without breaking storyshots tests
            query: gql(
                'query tagData {examiners {id displayName}lectures {id displayName aliases}}'
            ),
            update: (data) => {
                console.log(data)
                return data;
            },
            result(result) {
                this.addData(result.data);
            },
        },
    },
  }
</script>

<style scoped>

</style>