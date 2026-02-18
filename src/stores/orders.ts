import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type CreateOrderMutationVariables,
  type DeleteOrderMutationVariables,
  type Order,
} from "@/model/generated/graphql";
import { useMutation, useQueryV } from "@/utils/Apollo";
import { moneyValueToString } from "@/utils/DataParsingService";
import { toastError, useQueryResult } from "@/utils/ResultWrapper";
import type { UseQueryReturn } from "@vue/apollo-composable";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useAuth } from "./auth";
import { useToasts } from "./toasts";

// TODO take from OrderList.vue, stores/cart/createOrderMutation.ts. modify stores/cart/index.ts.
// Get inspiration from stores/examiners.ts

const TAG = "OrderStore";

// This query is on its own (without global useQuery) to support filtering at runtime
const gqlQuery = graphql(`
  query orders($tagString: String) {
    orders(filters: [{ tag: $tagString }]) {
      results {
        id
        tag
        state
        created
        numPages
        documents {
          id
          public
          rating
          downloadable
          file
          type
          semester
          numPages
          examiners {
            displayName
          }
          lectures {
            id
            displayName
          }
        }
        lectures {
          id
          displayName
        }
      }
    }
  }
`);

const createOrderMutation = useMutation(
  graphql(`
    mutation createOrder($documentIds: [DocumentId!]!, $tag: String) {
      __typename
      createOrder(documentIds: $documentIds, tag: $tag) {
        __typename
        ... on Order {
          id
          tag
          state
          created
          numPages
          documents {
            id
            public
            rating
            downloadable
            file
            type
            semester
            numPages
            examiners {
              displayName
            }
            lectures {
              id
              displayName
            }
          }
          lectures {
            id
            displayName
          }
          price {
            total
          }
        }
        ... on Error {
          msg
          errorCode
        }
      }
    }
  `),
);

const mutateDeleteOrder = useMutation(
  graphql(`
    mutation deleteOrder($orderId: OrderId!) {
      deleteOrder(orderId: $orderId) {
        __typename
        ... on Order {
          id
          tag
        }
        ... on Error {
          msg
          errorCode
        }
      }
    }
  `),
);

const $auth = useAuth();
export const useOrders = defineStore("orders", () => {
  const queryFilter = ref<string>("");
  const data = ref<
    typeof query extends UseQueryReturn<infer T, infer _U>
      ? // @ts-ignore
        T["orders"]["results"]
      : never[]
  >([]);

  const query = useQueryV(gqlQuery, {
    tagString: queryFilter.value,
  });
  useQueryResult(
    query,
    (_data) => {
      info(TAG, "Successfully fetched orders");
      data.value = [..._data.orders.results];
    },
    false,
  );
  if ($auth.hasPermission(Permission.QueryDeposits)) {
    info(TAG, "initial query for orders as permission granted");
    query.start();
    $auth.$subscribe(() => query.refetch());
  }

  const createOrder = async (
    documentIds: CreateOrderMutationVariables["documentIds"],
    tag: string,
  ) => {
    const $toast = useToasts();

    const result = await createOrderMutation.mutate({
      documentIds,
      tag,
    });
    const createData = toastError(result);
    if (!createData) return false;

    if (createData.createOrder.__typename !== "Order") {
      $toast.error(
        `${createData.createOrder.errorCode} - ${createData.createOrder.msg}`,
      );
      return false;
    }
    $toast.success(
      $t("cart.createdOrderToastMessage", {
        tag: createData.createOrder.tag,
        price: moneyValueToString(createData.createOrder.price.total),
      }),
    );
    data.value = [createData.createOrder, ...data.value];
    return true;
  };

  const deleteOrder = async (
    orderId: DeleteOrderMutationVariables["orderId"],
  ) => {
    const $toast = useToasts();

    if (!$auth.hasPermission(Permission.DeleteOrders)) {
      error(TAG, `Failed deleting order due to insufficient permissions`);
      $toast.error(
        $t("_permissionMissing", { permission: Permission.DeleteOrders }),
      );
      return false;
    }

    const result = await mutateDeleteOrder.mutate({
      orderId,
    });
    const deleteData = toastError(result);
    if (!deleteData) return false;

    if (deleteData.deleteOrder.__typename !== "Order") {
      error(TAG, `Failed deleting order`, deleteData);
      $toast.error(
        `${deleteData.deleteOrder.errorCode} - ${deleteData.deleteOrder.msg}`,
      );
      return false;
    }
    // due to the if condition above, deleteData.deleteOrder is an Order.
    // somehow typescript is not able to infer that
    data.value = data.value.filter(
      (order) => order.id !== (deleteData.deleteOrder as Pick<Order, "id">).id,
    );
    info(
      TAG,
      `Sucessfully deleted order ${deleteData.deleteOrder.tag ?? deleteData.deleteOrder.id}`,
    );
    $toast.success(
      $t("orders.deletedOrderToastMessage", {
        tag: deleteData.deleteOrder.tag,
      }),
    );
    return true;
  };

  function refetch(filters?: string) {
    if (!$auth.hasPermission(Permission.QueryDeposits)) {
      error(TAG, "attempted to refetch orders without permission").then(() =>
        debug(TAG, "refetch parameters", {
          filters,
          queryFilter: queryFilter.value,
        }),
      );
      return null;
    }
    info(TAG, "Refetching orders");
    if (filters !== undefined) {
      queryFilter.value = filters;
    }
    query.refetch({
      tagString: queryFilter.value,
    });
  }

  return {
    data,
    queryFilter,
    refetch,
    createOrder,
    deleteOrder,
  };
});
