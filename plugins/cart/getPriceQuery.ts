import { useNuxtApp } from "#app";
import { useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
import { useCatchError } from "~/composables/ResultWrapper";
import { graphql } from "~/model/generated";
import type { GetPriceQueryVariables, Prices } from "~/model/generated/graphql";
export const priceModule = () => {
  const getPriceQuery = useQuery(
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
  );

  const refetchPrices = (
    numDeposits: number,
    documentIds: GetPriceQueryVariables["documentIds"],
    donation: number,
  ) =>
    getPriceQuery
      .refetch({
        numDeposits,
        documentIds,
        donation,
      })
      ?.then((result) =>
        useCatchError(result, (data) => {
          if (data.price.__typename === "Prices") return;
          useNuxtApp().$toast.error(
            `${data.price.errorCode}: ${data.price.msg}`,
          );
        }),
      );

  /**
   * Returns the prices, which were calculated by the server.
   * Returns undefined, when the calculation is pending.
   * Returns null if the prices couldn't be fetched.
   */
  const prices = computed<Omit<Prices, "__typename"> | null | undefined>(() =>
    getPriceQuery.loading.value
      ? undefined
      : getPriceQuery.result.value?.price.__typename === "Prices"
        ? getPriceQuery.result.value.price
        : null,
  );
  return { prices, refetchPrices };
};
