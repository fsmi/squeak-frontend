import type { TypedDocumentNode } from "@apollo/client";
import { computed, ref, watch, type Ref } from "vue";
import { useQueryV } from "./Apollo";
import { useQueryResult } from "./ResultWrapper";

export const usePaginatedData = <T, V, D>(
  _query: TypedDocumentNode<
    D,
    { filters: V; itemsPerPage: number; cursor?: unknown }
  >,
  _itemsPerPage: number,
  filters: Ref<V>,
  extractData: (_data: D) => T[],
  extractTotal: (_data: D) => number,
  extractCursor: (_data: D) => unknown,
  TAG: string | undefined = undefined,
) => {
  const itemsPerPage = ref(_itemsPerPage);
  const query = useQueryV(_query, {
    itemsPerPage: itemsPerPage.value,
    filters: filters.value,
    cursor: undefined as unknown,
  });

  const data = ref<T[]>([]);
  const totalAvailable = ref(0);
  const cursor = ref<unknown>();

  const isLoadingNextPage = ref(false);

  useQueryResult(
    query,
    (_data) => {
      const results = extractData(_data);
      const _cursor = extractCursor(_data);
      debug(TAG ?? "PaginatedData", "Successfully fetched data", {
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
        totalAvailable.value = extractTotal(_data);
      }
      cursor.value = _cursor;
    },
    false,
  );

  const page = ref(0);
  const pageOneIndexed = computed({
    get() {
      return page.value + 1;
    },
    set(value) {
      page.value = value - 1;
    },
  });
  const pageItems = ref<T[]>([]);

  watch(
    [page, data, itemsPerPage],
    (newValue, oldValue) => {
      if (isLoadingNextPage.value) {
        return;
      }
      // reset page if itemsPerPage changed
      if (newValue[2] !== oldValue[2]) {
        page.value = 0;
      }
      const maxNumber = Math.min(
        (page.value + 1) * itemsPerPage.value,
        totalAvailable.value,
      );
      if (maxNumber > data.value.length) {
        isLoadingNextPage.value = true;
        query.refetch({
          itemsPerPage: itemsPerPage.value,
          filters: filters.value,
          cursor: cursor.value,
        });
      }
      pageItems.value = data.value.slice(
        page.value * itemsPerPage.value,
        maxNumber,
      );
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

  function updateAtPage(index: number, entry: T) {
    (data.value[actualIndex(index)] as T) = entry;
  }

  watch(filters, () => {
    query.refetch({
      itemsPerPage: itemsPerPage.value,
      filters: filters.value,
      cursor: null,
    });
  });

  return {
    data,
    pageItems,
    itemsPerPage,
    totalAvailable,
    pages,
    page,
    pageOneIndexed,
    loading: query.loading,
    nextPage,
    previousPage,
    firstPage,
    actualIndex,
    updateAtPage,
  };
};

export type PaginatedData<T, V, D> = ReturnType<
  typeof usePaginatedData<T, V, D>
>;
