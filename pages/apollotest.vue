<script setup lang="ts">
import gql from "graphql-tag";
import * as VueApolloComposable from "@vue/apollo-composable";

const HelloDocument = gql`
  query Hello {
    lectures {
      id
      displayName
    }
  }
`;

function useHelloQuery() {
  return VueApolloComposable.useQuery<any, any>(
    HelloDocument,
    {},
    {
      // prefetch: false, // prefetch: false will fetch on client
    }
  );
}
// default client
const { result, loading } = useHelloQuery();
// result: { "world": "Hello world!" }
</script>

<template>
  {{ result }}
</template>
