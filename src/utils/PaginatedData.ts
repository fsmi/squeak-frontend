import type { TypedDocumentNode } from "@apollo/client";
import { computed, ref, watch, type Ref } from "vue";
import { useQueryV } from "./Apollo";
import { useQueryResult } from "./ResultWrapper";

type QueryHandlerOrQuery<T, V, D, A> = (
  | {
      query: TypedDocumentNode<
        D,
        { filters: V; itemsPerPage: number; cursor?: unknown } & A
      >;
      additionalFetchData: () => A;
      extractCursor: (_data: D) => unknown;
    }
  | {
      refetch: (filters: V, itemsPerPage: number, cursor?: unknown) => void;
      onFetchListener: (listener: (_data: D, cursor?: unknown) => void) => void;
      isLoading: Ref<boolean>;
    }
) & {
  extractData: (_data: D) => T[];
  extractTotal: (_data: D) => number;
};

type PaginateDataOptions<T> = {
  TAG?: string;
  sortby?: (all: T[], oldSorted: T[], _new: T[]) => T[];
};

export const usePaginatedData = <T, V, D, A = void>(
  handler: QueryHandlerOrQuery<T, V, D, A>,
  _itemsPerPage: number,
  filters: Ref<V>,
  options?: PaginateDataOptions<T>,
) => {
  const itemsPerPage = ref(_itemsPerPage);
  const data: Ref<T[]> = ref([]);
  const sorted = ref<T[] | undefined>(undefined);
  const totalAvailable = ref(0);
  const cursor = ref<unknown>();
  const isLoadingNextPage = ref(false);

  let refetch: (filters: V, cursor: unknown) => void = () => {};
  let loading: Ref<boolean>;

  if ("query" in handler) {
    const query = useQueryV(handler.query, {
      itemsPerPage: itemsPerPage.value,
      filters: filters.value,
      cursor: undefined as unknown,
      ...handler.additionalFetchData(),
    });

    useQueryResult(
      query,
      (_data) => {
        const results = handler.extractData(_data);
        const _cursor = handler.extractCursor(_data);
        debug(options?.TAG ?? "PaginatedData", "Successfully fetched data", {
          fetchedEntries: results.length,
        });
        // Skip this result as it is loaded from cache
        if (_cursor === cursor.value) {
          return;
        }

        if (isLoadingNextPage.value) {
          data.value = [...(data.value as T[]), ...results];
          isLoadingNextPage.value = false;
          if (options?.sortby !== undefined) {
            sorted.value = options?.sortby(
              data.value as T[],
              sorted.value as T[],
              results,
            );
          }
        } else {
          data.value = [...results];
          page.value = 0;
          totalAvailable.value = handler.extractTotal(_data);
          if (options?.sortby !== undefined) {
            sorted.value = options?.sortby(data.value as T[], [], results);
          }
        }
        cursor.value = _cursor;
      },
      false,
    );
    refetch = (filters, cursor) => {
      query.refetch({
        itemsPerPage: itemsPerPage.value,
        filters: filters,
        cursor: cursor,
        ...handler?.additionalFetchData(),
      });
    };
    loading = query.loading;
  } else {
    handler.onFetchListener((_data, _cursor) => {
      const results = handler.extractData(_data);
      debug(options?.TAG ?? "PaginatedData", "Successfully fetched data", {
        fetchedEntries: results.length,
      });
      // Skip this result as it is loaded from cache
      if (_cursor === cursor.value) {
        return;
      }

      if (isLoadingNextPage.value) {
        data.value = [...(data.value as T[]), ...results];
        isLoadingNextPage.value = false;
      } else {
        data.value = [...results];
        page.value = 0;
        totalAvailable.value = handler.extractTotal(_data);
      }
      cursor.value = _cursor;
    });
    refetch = (filters, cursor) => {
      handler.refetch(filters, itemsPerPage.value, cursor);
    };
    loading = handler.isLoading;
    refetch(filters.value, cursor.value);
  }

  const page = ref(0);
  const pageOneIndexed = computed({
    get() {
      return page.value + 1;
    },
    set(value) {
      page.value = value - 1;
    },
  });
  const pageItems: Ref<T[]> = ref([]);
  const sortedPageItems = ref<T[] | undefined>([]);

  watch(
    [page, data, itemsPerPage],
    (newValue, oldValue) => {
      if (isLoadingNextPage.value) {
        return;
      }
      // reset page if itemsPerPage changed
      if (newValue[2] !== oldValue[2]) {
        page.value = 0;
        cursor.value = undefined;
      }
      const maxNumber = Math.min(
        (page.value + 1) * itemsPerPage.value,
        totalAvailable.value,
      );
      if (maxNumber > data.value.length) {
        // if itemsPerPage changed and not enough data is present to fill a new page,
        // clear the data as the whole new page is queried.
        if (newValue[2] !== oldValue[2]) {
          data.value = [];
        }
        isLoadingNextPage.value = true;
        refetch(filters.value, cursor.value);
      }
      pageItems.value = data.value.slice(
        page.value * itemsPerPage.value,
        maxNumber,
      );
      if (sorted.value !== undefined) {
        sortedPageItems.value = sorted.value.slice(
          page.value * itemsPerPage.value,
          maxNumber,
        );
      }
    },
    { deep: true },
  );

  const pages = computed(() =>
    Math.ceil(totalAvailable.value / itemsPerPage.value),
  );
  function nextPage() {
    page.value = Math.min(page.value + 1, pages.value);
  }
  function previousPage() {
    page.value = Math.max(page.value - 1, 0);
  }
  function firstPage() {
    page.value = 0;
  }

  function actualIndex(index: number) {
    return page.value * itemsPerPage.value + index;
  }

  function updateAtIndex(index: number, item: T) {
    data.value[index] = item;
  }

  function updateAtPage(index: number, entry: T) {
    (data.value[actualIndex(index)] as T) = entry;
  }

  function push(item: T) {
    if ((page.value + 1) * itemsPerPage.value >= data.value.length) {
      pageItems.value.push(item);
    }
    data.value.push(item);
  }

  function deleteAtPageIndex(index: number, onPage: number = page.value) {
    data.value.splice(onPage * itemsPerPage.value + index, 1);
  }

  function reloadData() {
    page.value = 0;
    refetch(filters.value, undefined);
  }

  watch(filters, () => {
    cursor.value = undefined;
    refetch(filters.value, cursor.value);
  });

  return {
    data,
    sorted,
    pageItems,
    sortedPageItems,
    itemsPerPage,
    totalAvailable,
    pages,
    page,
    pageOneIndexed,
    loading: loading,
    filters,
    nextPage,
    previousPage,
    firstPage,
    actualIndex,
    updateAtIndex,
    updateAtPage,
    push,
    deleteAtPageIndex,
    reloadData,
  };
};

export type PaginatedData<T, V, D, A = void> = ReturnType<
  typeof usePaginatedData<T, V, D, A>
>;
