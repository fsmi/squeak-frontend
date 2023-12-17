import { provideApolloClient, useQuery } from "@vue/apollo-composable";
import { graphql } from "@/model/generated";
import type { GeneralError, GetPriceQueryVariables, Prices } from "@/model/generated/graphql";
import { apolloClient } from "@/apollo";
import type { Result } from "@/utils/Result";
import type { ApolloError } from "@apollo/client";

const getPriceQuery = provideApolloClient(apolloClient)(() => 
useQuery(
  graphql(`
    query getPrice(
      $numDeposits: Int!
      $documentIds: [DocumentId!]!
      $donation: Money!
    ) {
      config {
        price {
          perOralExamDeposit
        }
      }
      price(
        numOralExamDeposits: $numDeposits
        documentIds: $documentIds
        donation: $donation
      ) {
        __typename
        ... on Prices {
          exams
          deposits
          donation
          total
        }
        ... on Error {
          msg
          errorCode
        }
      }
    }
  `),
  <GetPriceQueryVariables>{
    numDeposits: 0,
    documentIds: [],
    donation: 0,
  },
))

export const fetchPrices: (bill: GetPriceQueryVariables) => Promise<Result<Omit<Prices, "__typename">, string | GeneralError | ApolloError>> | undefined = (bill: GetPriceQueryVariables) => {
  return getPriceQuery.refetch(bill)?.then((result) => {
    if (result.error) {
      return Promise.reject({
        state: 'Error',
        result: result.error
      })
    }
    if (result.data.price.__typename !== 'Prices') {
      return Promise.reject({
        state: 'Error',
        result: `${result.data.price.errorCode}: ${result.data.price.msg}`
      })
    }
    return Promise.resolve({
      state: 'Success',
      result: [result.data.price].map(({__typename, ...rest}) => rest)[0]
    })
  })
};
// export const priceModule = () => {

//   const refetchPrices = (
//     numDeposits: number,
//     documentIds: GetPriceQueryVariables["documentIds"],
//     donation: number,
//   ) =>
//     getPriceQuery
//       .refetch({
//         numDeposits,
//         documentIds,
//         donation,
//       })
//       ?.then((result) =>
//         useCatchError(result, (data) => {
//           if (data.price.__typename === "Prices") return;
//           // useNuxtApp().$toast.error(
//           //   `${data.price.errorCode}: ${data.price.msg}`,
//           // );
//         }),
//       );

//   /**
//    * Returns the prices, which were calculated by the server.
//    * Returns undefined, when the calculation is pending.
//    * Returns null if the prices couldn't be fetched.
//    */
//   const prices = computed<Omit<Prices, "__typename"> | null | undefined>(() =>
//     getPriceQuery.loading.value
//       ? undefined
//       : getPriceQuery.result.value?.price.__typename === "Prices"
//         ? getPriceQuery.result.value.price
//         : null,
//   );
//   return { prices, refetchPrices };
// };
