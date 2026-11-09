import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type CreateOrderMutationVariables,
  type DeleteOrderMutationVariables,
  type Order,
} from "@/model/generated/graphql";
import {
  useMutation,
  useQueryVOptions,
  type GraphqlResponseType,
  type GraphqlVariables,
} from "@/utils/Apollo";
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
  query orders($tagString: String, $itemsPerPage: Int!, $cursor: Cursor) {
    orders(
      filters: [{ tag: $tagString }]
      count: $itemsPerPage
      cursor: $cursor
    ) {
      totalAvailable
      cursor
      results {
        id
        customerId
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
          customerId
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

export type OrderQueryResult = GraphqlResponseType<
  UseQueryReturn<typeof gqlQuery, GraphqlVariables<typeof gqlQuery>>
>;

export const initialAmount = ref(20);

const $auth = useAuth();
export const useOrders = defineStore("orders", () => {
  const queryFilter = ref<string>("");
  const data = ref<GraphqlResponseType<typeof gqlQuery>["orders"]["results"]>(
    [],
  );

  const onFetchListener = ref<(result: OrderQueryResult) => void>(() => {});
  const cursor = ref<unknown | undefined>(null);
  const queryEnabled = ref(false);
  const query = useQueryVOptions(
    gqlQuery,
    {
      tagString: queryFilter.value,
      itemsPerPage: initialAmount.value,
      cursor: cursor.value,
    },
    { enabled: queryEnabled },
  );
  useQueryResult(
    query,
    (_data) => {
      info(TAG, "Successfully fetched orders");
      onFetchListener.value(_data);
      data.value = [..._data.orders.results];
      cursor.value = _data.orders.cursor;
    },
    false,
  );

  if ($auth.hasPermission(Permission.QueryOrders)) {
    info(TAG, "initial query for orders as permission granted");
    queryEnabled.value = true;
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

  function refetch(options?: {
    filters?: string;
    next?: boolean;
    count?: number;
  }) {
    if (!$auth.hasPermission(Permission.QueryOrders)) {
      error(TAG, "attempted to refetch orders without permission").then(() =>
        debug(TAG, "refetch parameters", {
          options,
          queryFilter: queryFilter.value,
        }),
      );
      return null;
    }
    info(TAG, "Refetching orders");
    cursor.value = options?.next ? cursor.value : null;
    query.refetch({
      tagString: options?.filters ?? "",
      cursor: cursor.value,
      itemsPerPage: options?.count ?? initialAmount.value,
    });
  }

  return {
    data,
    queryFilter,
    onFetchListener,
    isQuerying: query.loading,
    isCreatingOrder: createOrderMutation.loading,
    refetch,
    createOrder,
    deleteOrder,
  };
});
