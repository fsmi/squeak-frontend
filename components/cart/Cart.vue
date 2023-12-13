<template>
  <div>
    <v-card
      v-for="[documentType, groups] in Object.entries(groupedDocuments)"
      :key="documentType"
      class="ma-2 mr-0 rounded-lg"
      elevation="0"
    >
      <v-card-title
        class="text-wrap font-weight-bold d-flex justify-space-between"
      >
        <span style="align-self: end">
          {{
            $t(DocumentTypeToLocalizationIdPlural[documentType as DocumentType])
          }}
        </span>
      </v-card-title>
      <v-expansion-panels
        class="rounded-lg"
        elevation="0"
        multiple
        variant="accordion"
        :model-value="groups.length == 1 ? [0] : [-1]"
      >
        <v-expansion-panel
          v-for="(group, i) in groups"
          :key="group.name"
          :value="i"
        >
          <v-expansion-panel-title md:style="height: 4em">
            <template #actions="{ expanded }">
              <v-btn
                :icon="mdiDelete"
                variant="text"
                @click="
                  () => {
                    $useCart.removeDocument(...getCombinedIds(group.documents));
                    if (group.deposit) {
                      $useCart.removeDeposit(group.deposit);
                    }
                  }
                "
              />
              <v-btn
                class="animate"
                :icon="mdiChevronDown"
                :class="expanded ? 'rotate' : ''"
                variant="text"
              />
            </template>
            <span class="d-flex flex-column">
              <h4 class="d-flex justify-space-between pa-0">
                <span class="d-flex" style="align-self: end">
                  {{ group.name }}
                </span>
              </h4>
              <p class="text-subtitle-2 font-weight-thin">
                {{
                  `${sumPages(group.documents)} ${$t(
                    "documentSelection.documentTable.pageCountColumnLabel",
                  )}
                    &centerdot; ${group.documents.length} ${$t(
                      "cart.examLabel",
                    )}
                  `
                }}
              </p>
            </span>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-list class="bg-transparent ma-0">
              <v-list-item
                v-for="(document, index) in group.documents"
                :key="index"
              >
                <template #prepend>
                  <span class="mr-4">
                    {{ 1 + index }}
                  </span>
                </template>
                <v-list-item-title class="text-wrap">
                  {{ getCombinedNameString(document.examiners) }}
                </v-list-item-title>
                <v-list-item-subtitle class="mb-0 pb-0">
                  {{
                    `${document.semester} &centerdot; ${document.numPages} ${$t(
                      "documentSelection.documentTable.pageCountColumnLabel",
                    )}`
                  }}
                </v-list-item-subtitle>
                <template #append>
                  <v-btn
                    :icon="mdiCartRemove"
                    variant="plain"
                    class="text-error"
                    color="black"
                    @click="$useCart.removeDocument(document.id)"
                  />
                </template>
              </v-list-item>
            </v-list>
            <v-autocomplete
              v-if="
                !isWrittenExam(group) &&
                $hasPermission(Permission.PrintDocuments)
              "
              :label="$t('cart.depositCheckbox')"
              :model-value="
                Object.entries(group.deposit ?? {}).map((entry) => {
                  return { title: entry[1], value: entry[0] };
                })
              "
              :items="
                uniq(
                  group.documents
                    .flatMap((doc) => doc.lectures)
                    .map((lec) => {
                      return { title: lec.displayName, value: lec.id };
                    }),
                )
              "
              chips
              closable-chips
              clearable
              multiple
              return-object
              @update:model-value="
                (value) => {
                  $useCart.replaceDeposit(
                    Object.assign(
                      {},
                      ...(value as DepositItemList).map((entry) => ({
                        [entry.value]: entry.title,
                      })),
                    ),
                    group.deposit,
                  );
                }
              "
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-card>

    <v-card
      v-if="
        $useCart.groupedDocuments.value.length !== 0 &&
        $hasPermission(Permission.PrintDocuments)
      "
      class="ma-2 rounded-lg"
      elevation="0"
    >
      <v-card-title
        class="text-wrap font-weight-bold d-flex justify-space-between"
      >
        {{ $t("cart.addDepositLabel") }}
      </v-card-title>
      <v-autocomplete
        v-model="addDepositValue"
        :label="$t('cart.depositCheckbox')"
        :items="
          uniq(
            $useCart.groupedDocuments.value
              .flatMap((group) => group.documents)
              .flatMap((doc) => doc.lectures)
              .map((lec) => {
                return { title: lec.displayName, value: lec.id };
              }),
          )
        "
        chips
        closable-chips
        multiple
        return-object
        @update:focused="
          (value) => {
            if (value === false) {
              $useCart.addDeposit(
                Object.assign(
                  {},
                  ...addDepositValue.map((entry) => ({
                    [entry.value]: entry.title,
                  })),
                ),
              );
              addDepositValue = [];
            }
          }
        "
      />
    </v-card>

    <v-card class="pa-2" elevation="0">
      <v-card-title class="d-flex justify-space-between">
        <span class="text-wrap font-weight-bold" style="align-self: end">
          {{ $t("cart.billingLabel") }}
        </span>
        <span v-if="$hasPermission(Permission.PrintDocuments)">
          <v-btn
            id="menu"
            class="animate float-right"
            :icon="mdiCog"
            variant="text"
            size="2em"
          />
          <v-menu activator="#menu">
            <v-list>
              <v-list-item
                v-for="(item, index) in strategies"
                :key="index"
                :active="item.title === strategy"
                @click="strategy = item.title"
              >
                <v-list-item-title>{{
                  $t(`cart.billingStrategies.${item.title}.name`)
                }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </span>
      </v-card-title>
      <v-expansion-panels class="w-100">
        <v-expansion-panel elevation="0">
          <v-expansion-panel-title>
            <div class="w-100">
              <span>{{ $t("cart.totalCostsLabel") }}</span>
              <span class="float-right">
                {{
                  amountTotal === undefined
                    ? $t("cart.loadingPricesLabel")
                    : moneyValueToString(amountTotal)
                }}
              </span>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-table>
              <tbody>
                <tr>
                  <td class="pr-2">{{ $t("cart.printLabel") }}</td>
                  <td class="text-right">
                    {{
                      !$useCart.prices.value
                        ? $t("cart.loadingPricesLabel")
                        : moneyValueToString($useCart.prices.value.exams)
                    }}
                    <!-- todo: print price w/o deposit when implemented in backend -->
                  </td>
                </tr>
                <tr>
                  <td class="pr-2">{{ $t("cart.depositLabel") }}</td>
                  <td class="text-right">
                    {{
                      !$useCart.prices.value
                        ? $t("cart.loadingPricesLabel")
                        : moneyValueToString($useCart.prices.value.deposits)
                    }}
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>

      <component
        :is="strategies.find((s) => s.title === strategy)!!.value"
        v-if="amountTotal && $hasPermission(Permission.PrintDocuments)"
        :total="amountTotal"
        :donation="donation"
        @update:donation="donation = $event"
      />
      <v-alert
        v-if="donation && amountTotal && donation > highDonationLimit"
        variant="tonal"
        type="warning"
        :text="
          $t('cart.donationHighWarning', {
            donation: moneyValueToString(donation),
          })
        "
      />
      <v-alert
        v-else-if="donation && donation < 0"
        variant="tonal"
        type="warning"
        :text="$t('cart.donationNegativeWarning')"
      />

      <v-item-group class="mt-2">
        <v-container>
          <v-row v-if="$hasPermission(Permission.PrintDocuments)">
            <accounting />
          </v-row>
          <v-row>
            <v-text-field
              v-model="tagString"
              :label="$t('cart.tagInputLabel')"
              variant="outlined"
              density="compact"
              class="mr-2"
            />
            <v-btn-group v-if="$hasPermission(Permission.PrintDocuments)">
              <v-btn
                :prepend-icon="mdiPrinter"
                color="primary"
                @click="$useCart.printCart(tagString)"
              >
                {{ $t("cart.printButton") }}
              </v-btn>
              <v-btn
                :icon="mdiFloppy"
                variant="tonal"
                color="primary"
                @click="$useCart.saveCart(tagString)"
              >
              </v-btn>
            </v-btn-group>
            <v-btn
              v-else
              :prepend-icon="mdiFloppy"
              variant="tonal"
              color="primary"
              @click="$useCart.saveCart(tagString)"
            >
              {{ $t("cart.saveButton") }}
            </v-btn>
          </v-row>
        </v-container>
      </v-item-group>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { useState } from "#app";
import {
  mdiCartRemove,
  mdiChevronDown,
  mdiCog,
  mdiDelete,
  mdiFloppy,
  mdiPrinter,
} from "@mdi/js";
import Accounting from "~/components/accounting/Accounting.vue";
import { highDonationLimit } from "~/config/constants";
import { DocumentType, Permission } from "~/model/generated/graphql";
import type { DocumentGroup, PartialDocument } from "~/plugins/cart";
import { getCombinedIds } from "~/utils/DataParsingService";
import BillingStrategyClassic from "./BillingStrategyClassic.vue";
import BillingStrategyRegister from "./BillingStrategyRegister.vue";
import BillingStrategyTotal from "./BillingStrategyTotal.vue";

const { $useCart } = useNuxtApp();
const addDepositValue = useState<DepositItemList>(() => []);

const groupedDocuments = computed(
  () => $useCart.groupedDocumentsByExamType.value,
);

type DepositItemList = { title: string; value: string }[];
const tagString = useState<string>(() => "");
const donation: Ref<number | undefined> = ref(undefined);

// TODO: Store the preference and reload
const strategy = ref("total");
const strategies = [
  { title: "classic", value: BillingStrategyClassic },
  { title: "register", value: BillingStrategyRegister },
  { title: "total", value: BillingStrategyTotal },
];

const amountTotal = computed(() => {
  if ($useCart.prices.value) {
    return $useCart.prices.value.deposits + $useCart.prices.value.exams;
  } else {
    return undefined;
  }
});

const isWrittenExam = (group: DocumentGroup): boolean => {
  return group.type === DocumentType.WrittenExam;
};

const sumPages = (docs: PartialDocument[]) => {
  return docs.map((d) => d.numPages ?? 0).reduce((acc, val) => acc + val, 0);
};
</script>
