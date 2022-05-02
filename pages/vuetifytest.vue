<template>
  <v-btn color="error">Submit</v-btn>
  {{this.tagData}}
  {{$apollo.queries.tagData.loading}}
</template>

<script>
    import gql from 'graphql-tag';
    /*  import { gql } from "@apollo/client/core"
    import { useQuery, useResult } from '@vue/apollo-composable'

      export const GET_POSTS = gql`
            query tagData {examiners {id displayName}lectures {id displayName aliases}}
            `

           const { loading, result } = useQuery(GET_POSTS)
       */
    export default {
    name: "vuetifytest",
        apollo: {
            tagData: {
                //TODO get query from file without breaking storyshots tests
                query: gql(
                    'query tagData {examiners {id displayName}lectures {id displayName aliases}}'
                ),
                update: (data) => {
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