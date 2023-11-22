<template>
  <div>
    <v-card
      v-for="[documentType, groups] in Object.entries($useCart.groupedDocumentsByExamType.value)"
      :key="documentType"
      class="ma-2 mr-0 rounded-lg"
      elevation="0"
    >
      <v-card-title class="text-wrap font-weight-bold d-flex justify-space-between">
        <span class="d-flex" style="align-self: end;">
          {{ $t(DocumentTypeToLocalizationId[documentType as DocumentType]) }}
        </span>
        <v-btn
          @click="
            () => {
              $useCart.removeDocument(...getCombinedIds(groups.flatMap(g => g.documents)));
              groups.forEach(g => {
                if (g.deposit) {
                  $useCart.removeDeposit(g.deposit);
                }
              })
            }
          "
        >
          ∀
          <v-icon :icon="mdiCartRemove" />
        </v-btn>
      </v-card-title>
      <v-expansion-panels
        class="rounded-lg"
        elevation="0"
        multiple
        :model-value="groups.length == 1 ? [0] : [-1]"
      >
        <v-expansion-panel
          v-for="group, i in groups"
          :key="group.name"
          :value="i"
        >
          <v-expansion-panel-title style="height: 4em">
            <template #actions="{ expanded }">
              <v-btn
                :icon="mdiDelete"
                variant="text"
                @click="
                  () => {
                    $useCart.removeDocument(...getCombinedIds(group.documents));
                    groups.forEach(g => {
                      if (g.deposit) {
                        $useCart.removeDeposit(g.deposit);
                      }
                    })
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
                <span class="d-flex" style="align-self: end;">
                  {{ group.name }}
                </span>
              </h4>
              <p class="text-subtitle-2 font-weight-thin">
                {{ 
                  `${sumPages(group.documents)} ${$t("documentSelection.documentTable.pageCountColumnLabel")}
                    &centerdot; ${group.documents.length} ${$t("cart.examLabel")}
                  `  
                }}
              </p>
            </span>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-list class="bg-transparent ma-0">
              <v-list-item v-for="(document, index) in group.documents" :key="index">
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
                    `${document.semester} &centerdot; ${document.numPages} ${$t("documentSelection.documentTable.pageCountColumnLabel")}`
                  }}
                </v-list-item-subtitle>
                <template #append>
                  <v-btn
                    :icon="mdiCartRemove"
                    variant="plain"
                    class="text-error"
                    @click="$useCart.removeDocument(document.id)"
                  />
                </template>
              </v-list-item>
            </v-list>
            <v-autocomplete
              v-if="
                !isWrittenExam(group) && $hasPermission(Permission.PrintDocuments)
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
      <v-card-title class="text-wrap">
        {{ $t("cart.addDepositLabel") }}
      </v-card-title>
      <v-card-subtitle>
        {{ $t(DocumentTypeToLocalizationId[DocumentType.OralExam]) }}
      </v-card-subtitle>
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
    <v-table
      v-if="$useCart.prices.value !== null"
      style="border-collapse: collapse"
      class="my-4 ml-2"
    >
      <tbody>
        <tr>
          <td class="pr-2">{{ $t("cart.printLabel") }}</td>
          <td class="text-right">
            {{
              $useCart.prices.value === undefined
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
            $useCart.prices.value === undefined
              ? $t("cart.loadingPricesLabel")
              : moneyValueToString($useCart.prices.value.deposits)
          }}
        </td>
      </tr>
      <tr style="border-top: 1px solid">
        <td class="pr-2">{{ $t("cart.totalLabel") }}</td>
        <td class="text-right">
          {{
            $useCart.prices.value === undefined
              ? $t("cart.loadingPricesLabel")
              : moneyValueToString(amountTotal)
          }}
        </td>
      </tr>
      <tr v-if="$hasPermission(Permission.PrintDocuments)">
        <td>{{ $t("cart.totalWithDonationLabel") }}</td>
        <td>
          <v-row
            v-if="amountTotal"
            class="h-full"
          >
            <v-btn-toggle
              v-model="amountPaid"
              divided
              variant="outlined"
              @update:model-value="setCartDonation($event); amountPaid = $event"
              class="h-full"
            >
              <v-btn
                v-for="value in moneyValueCeil(amountTotal, [1,2,5])"
                :key="value"
                :value="value"
              >
                {{ 
                  moneyValueToString(value)
                }}
              </v-btn>
            </v-btn-toggle>
            <v-text-field
              v-model="customPaidAmount"
              type="number"
              step="0.1"
              hide-spin-buttons
              density="comfortable"
              suffix="€"
              hide-details
              @update:model-value="customPaidAmount = $event"
              @update:focused="(focused) => {
                if (focused) {
                    amountPaid = undefined
                  } else {
                    setCartDonation(Number(customPaidAmount) * 100000)
                  }
                }
              "
              class="h-full"
            />
          </v-row>
        </td>
      </tr>
      </tbody>
    </v-table>

    <v-item-group>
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
  </div>
</template>

<script setup lang="ts">
import { useState } from "#app";
import { mdiCartRemove, mdiChevronDown, mdiDelete, mdiFloppy, mdiPrinter, mdiTrashCan } from "@mdi/js";
import Accounting from "~/components/accounting/Accounting.vue";
import { DocumentType, Permission } from "~/model/generated/graphql";
import { DocumentGroup, PartialDocument } from "~/plugins/cart";
import { getCombinedIds, moneyValueToString } from "~/utils/DataParsingService";
const { $useCart } = useNuxtApp()

type DepositItemList = { title: string; value: string }[];
const tagString = useState<string>(() => "");
const addDepositValue = useState<DepositItemList>(() => []);

const amountPaid: Ref<number | undefined> = ref(undefined)
const customPaidAmount: Ref<string | undefined> = ref(undefined)
const amountTotal = computed(() => {
  if ($useCart.prices.value) {
    return $useCart.prices.value.deposits + $useCart.prices.value.exams
  } else {
    return undefined
  }
})
watch($useCart.prices, (value) => {
  if (value && amountPaid.value != value.total) {
    amountPaid.value = value.total
    if (customPaidAmount.value) {
      customPaidAmount.value = (amountTotal.value!! / 100000).toFixed(2)
    }
  }
})
watch(amountPaid, (value) => customPaidAmount.value = value ? (value / 100000).toFixed(2) : undefined)
const setCartDonation = (value: number) => {
  $useCart.setDonation(((value - amountTotal.value!!)/ 100000).toFixed(2))
}
// const amountPaid = computed({
//   get: () => $useCart.prices.value?.total,
//   set: (value) => {
//     if ($useCart.prices.value && value) {
//       $useCart.setDonation((value - $useCart.prices.value.total).toFixed(2))
//       console.log("donation", $useCart.prices.value.donation)
//     }
//   }
// })


const isWrittenExam = (group: DocumentGroup): boolean => {
  return group.type === DocumentType.WrittenExam;
};

const sumPages = (docs: PartialDocument[]) => {
  return docs.map((d) => d.numPages ?? 0).reduce((acc, val) => acc + val, 0)
}
</script>
