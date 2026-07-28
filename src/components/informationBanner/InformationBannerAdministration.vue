<template>
  <v-container class="ma-0 v-row align-center justify-center" fluid>
    <v-row>
      <v-col>
        <PaginatedTable
          id="information-banner-table"
          v-model="data"
          :headers="headers"
        >
          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #header.data-table-expand="{}">
            <div class="d-flex">
              <CreateInformationBannerDialog
                v-if="$auth[Permission.CreateInformationBanners]"
              >
                <template #activator="{ props: _props }">
                  <v-btn v-bind="_props" variant="flat" :icon="mdiPlus" />
                </template>
              </CreateInformationBannerDialog>
              <v-menu :close-on-content-click="false">
                <template #activator="{ props: _props }">
                  <v-btn v-bind="_props" :icon="mdiFilter" variant="flat" />
                </template>
                <v-card min-width="300">
                  <v-list>
                    <v-list-item>
                      <DateForm
                        v-model="startsBefore"
                        :label="
                          $t(
                            'informationBannerAdministration._filter.startsBefore',
                          )
                        "
                        clearable
                        hide-details="auto"
                      />
                    </v-list-item>
                    <v-list-item>
                      <DateForm
                        v-model="startsAfter"
                        :label="
                          $t(
                            'informationBannerAdministration._filter.startsAfter',
                          )
                        "
                        clearable
                        hide-details="auto"
                      />
                    </v-list-item>
                    <v-list-item>
                      <DateForm
                        v-model="endsBefore"
                        :label="
                          $t(
                            'informationBannerAdministration._filter.endsBefore',
                          )
                        "
                        clearable
                        hide-details="auto"
                      />
                    </v-list-item>
                    <v-list-item>
                      <DateForm
                        v-model="endsAfter"
                        :label="
                          $t(
                            'informationBannerAdministration._filter.endsAfter',
                          )
                        "
                        clearable
                        hide-details="auto"
                      />
                    </v-list-item>
                  </v-list>
                </v-card>
              </v-menu>
            </div>
          </template>
          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.data-table-expand="colProps">
            <CreateInformationBannerDialog
              v-if="$auth[Permission.CreateInformationBanners]"
              :start-time="colProps.item.startTime"
              :end-time="colProps.item.endTime"
              :visible-after="colProps.item.visibleAfter"
              :texts="colProps.item.texts"
              :type="colProps.item.type"
              @created="data.push($event)"
            >
              <template #activator="{ props: _props }">
                <v-btn v-bind="_props" :icon="mdiPlus" variant="flat" />
              </template>
            </CreateInformationBannerDialog>
            <v-btn
              class="animate"
              variant="flat"
              :icon="mdiChevronDown"
              :class="{ rotate: colProps.isExpanded(colProps.internalItem) }"
              @click="colProps.toggleExpand(colProps.internalItem)"
            />
          </template>

          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.type="{ item }">
            {{
              $t(
                `informationBannerAdministration.informationBannerType.${item.type}`,
              )
            }}
          </template>
          <template #expanded-row="{ item, columns, index }">
            <tr>
              <td :colspan="columns.length">
                <InformationBannerAdministrationDetail
                  :banner="item"
                  @on-delete="data.deleteAtPageIndex(index)"
                  @on-update="data.updateAtPage(index, $event)"
                />
              </td>
            </tr>
          </template>
        </PaginatedTable>
      </v-col>
    </v-row>
  </v-container>
</template>
<script lang="ts">
export type Banner = {
  texts: {
    [lang in LanguageCodes]: {
      title: string;
      text?: string;
    };
  };
} & Omit<InformationBanner, "texts">;
</script>
<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Permission,
  type InformationBanner,
  type InformationBannerFilter,
} from "@/model/generated/graphql";
import { mdiChevronDown, mdiFilter, mdiPlus } from "@mdi/js";
import { useI18n } from "vue-i18n";
import { useAuth } from "@/stores/auth";
import { usePaginatedData } from "@/utils/PaginatedData.js";
import PaginatedTable from "@/composable/PaginatedTable.vue";
import { graphql } from "@/model/generated";
import type { DateTime } from "luxon";
import {
  toAPILanguageCode,
  toCustomLocaleDateTimeString,
  type LanguageCodes,
  type LanguageKeys,
} from "@/utils/Locale";
import DateForm from "../form/DateForm.vue";
import CreateInformationBannerDialog from "./CreateInformationBannerDialog.vue";
import { abbreviate } from "@/utils/Abbreviation";
import InformationBannerAdministrationDetail from "./InformationBannerAdministrationDetail.vue";

const $auth = useAuth();

const startsBefore = ref<DateTime>();
const startsAfter = ref<DateTime>();
const endsBefore = ref<DateTime>();
const endsAfter = ref<DateTime>();

const filters = computed(() => {
  const filters: InformationBannerFilter[] = [];
  if (startsBefore.value) {
    filters.push({ startsBefore: startsBefore.value.toISO() });
  }
  if (startsAfter.value) {
    filters.push({ startsAfter: startsAfter.value.toISO() });
  }
  if (endsBefore.value) {
    filters.push({ endsBefore: endsBefore.value.toISO() });
  }
  if (endsAfter.value) {
    filters.push({ endsAfter: endsAfter.value.toISO() });
  }
  return filters;
});

const data = usePaginatedData(
  {
    query: graphql(`
      query allInformationBannersQuery(
        $filters: [InformationBannerFilter!]!
        $itemsPerPage: Int!
        $cursor: Cursor
      ) {
        allInformationBanners(
          filters: $filters
          cursor: $cursor
          count: $itemsPerPage
        ) {
          totalAvailable
          cursor
          results {
            texts {
              languageCode
              text
              title
            }
            creationTime
            endTime
            id
            type
            startTime
            visibleAfter
          }
        }
      }
    `),
    additionalFetchData: () => ({}),
    extractCursor: (data) => data.allInformationBanners.cursor,
    extractData: (data) => {
      const results = data.allInformationBanners.results;
      return results.map((banner) => {
        const texts = banner.texts.reduce(
          (acc, cur) => ({
            ...acc,
            [cur.languageCode]: { title: cur.title, text: cur.text },
          }),
          {} as Banner["texts"],
        );
        return { ...banner, texts };
      });
    },
    extractTotal: (data) => data.allInformationBanners.totalAvailable,
  },
  10,
  filters,
  { TAG: "DocumentTable" },
);
type BannerEntry = (typeof data)["data"]["value"][0];

const { t: $t, locale } = useI18n();
const headers = computed(() => {
  const fields = [
    {
      title: $t("informationBannerAdministration._headings.#"),
      key: "index",
      sortable: false,
    },
    {
      title: $t("informationBannerAdministration._headings.startTime"),
      key: "startTime",
      sortable: false,
      value: (item: BannerEntry) =>
        toCustomLocaleDateTimeString(new Date(item.startTime)),
    },
    {
      title: $t("informationBannerAdministration._headings.title"),
      key: "title",
      sortable: false,
      value: (item: BannerEntry) =>
        abbreviate(
          item.texts[toAPILanguageCode(locale.value as LanguageKeys)].title,
          100,
        ),
    },
    {
      title: $t("informationBannerAdministration._headings.type"),
      key: "type",
      sortable: true,
      value: "type",
    },
  ];
  return fields;
});
</script>
