import { graphql } from "@/model/generated";
import type {
  GeneralError,
  GetPriceQueryVariables,
  Prices,
} from "@/model/generated/graphql";
import { useQueryV } from "@/utils/Apollo";
import type { Result } from "@/utils/Result";
import type { ApolloError } from "@apollo/client";

const getPriceQuery = useQueryV(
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

export const fetchPrices: (
  bill: GetPriceQueryVariables,
) =>
  | Promise<
      Result<Omit<Prices, "__typename">, string | GeneralError | ApolloError>
    >
  | undefined = (bill: GetPriceQueryVariables) => {
  return getPriceQuery.refetch(bill)?.then((result) => {
    if (result.error) {
      return Promise.reject({
        state: "Error",
        result: result.error,
      });
    }
    if (result.data.price.__typename !== "Prices") {
      return Promise.reject({
        state: "Error",
        result: `${result.data.price.errorCode}: ${result.data.price.msg}`,
      });
    }
    const { deposits, donation, exams, total } = result.data.price;
    return Promise.resolve({
      state: "Success",
      result: {
        deposits,
        donation,
        exams,
        total,
      },
    });
  });
};
