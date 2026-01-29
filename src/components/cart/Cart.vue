<template>
  <div>
    <div v-if="useCart().hasNoDocuments" class="mb-16">
      <div class="d-flex justify-center mt-12 ma-2">
        <div><v-icon :icon="mdiBee" size="2.5em"></v-icon></div>
      </div>
      <div class="d-flex justify-center text-h5 ma-2">
        {{ $t("cart.empty") }}
      </div>
    </div>
    <v-card
      v-for="[documentType, groups] in Object.entries(groupedDocuments)"
      v-else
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
        class="rounded-lg pa-0"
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
                    $cart.removeDocument(...getCombinedIds(group.documents));
                    if (group.deposit) {
                      $cart.removeDeposit(group.deposit);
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
          <v-expansion-panel-text class="ma-0 pa-0">
            <v-expansion-panels
              class="bg-transparent rounded-lg ma-0 pa-0"
              elevation="0"
              variant="accordion"
            >
              <v-expansion-panel
                v-for="(document, index) in group.documents"
                :key="index"
              >
                <v-expansion-panel-title class="text-wrap pe-0">
                  <v-list-item class="ma-0 pa-0">
                    <template #prepend>
                      <span class="mr-4">
                        {{ 1 + index }}
                      </span>
                    </template>
                    <v-list-item-title>
                      {{ getCombinedNameString(document.examiners) }}
                    </v-list-item-title>
                    <v-list-item-subtitle class="mb-0 pb-0">
                      {{
                        `${document.semester} &centerdot; ${
                          document.numPages
                        } ${$t(
                          "documentSelection.documentTable.pageCountColumnLabel",
                        )}`
                      }}
                    </v-list-item-subtitle>
                  </v-list-item>
                  <template #actions="{ expanded }">
                    <v-btn
                      :icon="mdiCartRemove"
                      variant="plain"
                      class="text-error"
                      color="black"
                      @click="
                        () => {
                          $cart.removeDocument(document.id);
                          if (group.documents.length === 1 && group.deposit) {
                            $cart.removeDeposit(group.deposit);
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
                </v-expansion-panel-title>
                <v-expansion-panel-text>
                  <DocumentDetail
                    v-if="$hasPermission(Permission.AccessDocumentMetadata)"
                    :document-id="document.id"
                  />
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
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
              class="mt-2"
              variant="outlined"
              hide-details
              chips
              closable-chips
              clearable
              multiple
              return-object
              @update:model-value="
                $cart.replaceDeposit(
                  Object.assign(
                    {},
                    ...($event as DepositItemList).map((entry) => ({
                      [entry.value]: entry.title,
                    })),
                  ),
                  group.deposit,
                )
              "
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-card>
    <v-card
      v-if="$cartRef.cart.value.returnDeposits.length > 0"
      class="ma-2 mr-0 rounded-lg"
      elevation="0"
    >
      <v-card-title
        class="text-wrap font-weight-bold d-flex justify-space-between"
      >
        <span style="align-self: end">
          {{ $t("cart.returnDepositTitle") }}
        </span>
      </v-card-title>
      <v-list>
        <v-list-item
          v-for="(item, index) in $cart.cart.returnDeposits"
          :key="`${item.deposit.id}`"
        >
          <template #prepend>
            <span class="mr-4">
              {{ 1 + index }}
            </span>
          </template>
          <v-list-item-title class="text-wrap">
            <template v-if="item.upload">
              <v-icon :icon="mdiFileOutline" /> {{ item.upload?.tag }}
            </template>
            <template v-else>
              <v-icon :icon="mdiFileHidden" />
            </template>
            <v-icon :icon="mdiArrowRight" /> {{ item.deposit.tag }}
            <v-icon :icon="mdiCash" />
          </v-list-item-title>
          <v-list-item-subtitle
            v-if="$lectures.data && $lectures.data.length > 0"
            class="mb-0 pb-0"
          >
            {{
              getCombinedNameString(
                item.upload?.lectureIds
                  .map((id) => $lectures.data.find((l) => l.id === id))
                  .filter((l) => l !== undefined),
              )
            }}
          </v-list-item-subtitle>
          <template #append>
            <v-tooltip :text="$t('cart.returnDepositBountyTooltip')">
              <template #activator="{ props: _props }">
                <v-btn
                  v-if="item.upload?.rewardAvailable"
                  :active="item.upload.payoutReward"
                  :icon="mdiCashPlus"
                  variant="text"
                  v-bind="_props"
                  @click="
                    $cart.togglePayoutReward(item.upload.id, item.deposit.id)
                  "
                />
              </template>
            </v-tooltip>
            <v-btn
              :icon="mdiDelete"
              variant="text"
              @click="$cart.removeReturnDeposit(item.deposit.id)"
            />
          </template>
        </v-list-item>
      </v-list>
    </v-card>
    <v-card
      v-if="$hasPermission(Permission.PrintDocuments)"
      class="ma-2 rounded-lg"
      elevation="0"
    >
      <v-card-title
        class="text-wrap font-weight-bold d-flex justify-space-between"
      >
        {{ $t("cart.addDepositLabel") }}
      </v-card-title>
      <LectureSelection
        v-model="extraDeposits"
        class="mx-2"
        variant="outlined"
        :label="$t('cart.depositCheckbox')"
        :prepend-inner-icon="undefined"
        hide-details
        @update:lectures="
          $cart.replaceDeposit(selectionToDeposits($event!), oldExtraDeposits);
          oldExtraDeposits = extraDeposits;
        "
      />
    </v-card>

    <v-card class="pa-2" elevation="0">
      <v-card-title class="d-flex justify-space-between">
        <span class="text-wrap font-weight-bold" style="align-self: end">
          {{ $t("cart.billingLabel") }}
        </span>
      </v-card-title>

      <BillingStrategy
        v-if="prices"
        :donation="donation"
        :total="
          // TODO: Handle total correctly with deposits depending on new mutation on backend.
          prices.total
        "
        :exams="prices?.exams ?? 0"
        :deposits="prices?.deposits ?? 0"
        :protocol-payouts="protocolPayouts"
        @update:donation="
          donation = $event;
          $cart.setDonation($event);
        "
      />
      <v-alert
        v-if="donation && prices && donation > highDonationLimit"
        variant="tonal"
        type="warning"
        :text="
          $t('cart.donationHighWarning', {
            donation: moneyValueToString(donation),
          })
        "
      />

      <v-item-group class="mt-2">
        <v-container>
          <v-row v-if="$hasPermission(Permission.PrintDocuments)">
            <v-col>
              <accounting
                v-if="$preferences.get('cart.forceSelection', true)"
                sync
                select-payment-method
                select-printer
                force-selection
              />
              <accounting v-else sync select-payment-method select-printer />
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <v-text-field
                v-model="tagString"
                :label="$t('cart.tagInputLabel')"
                variant="outlined"
                density="compact"
                hide-details
                class="mr-2"
              />
            </v-col>
            <v-col
              v-if="$hasPermission(Permission.PrintDocuments)"
              class="v-col-auto"
            >
              <v-btn-group density="comfortable">
                <v-btn
                  :prepend-icon="mdiPrinter"
                  color="primary"
                  @click="$cart.printCart(tagString)"
                >
                  {{ $t("cart.printButton") }}
                </v-btn>
                <v-btn
                  :prepend-icon="mdiFloppy"
                  variant="tonal"
                  color="primary"
                  @click="$cart.saveCart(tagString)"
                >
                  {{ $t("cart.saveButton") }}
                </v-btn>
              </v-btn-group>
            </v-col>
            <v-col
              v-else
              class="d-flex justify-center align-center float-end"
              cols="12"
              :sm="4"
              :md="3"
            >
              <v-btn
                :prepend-icon="mdiFloppy"
                color="primary"
                density="default"
                @click="$cart.saveCart(tagString)"
              >
                {{ $t("cart.saveButton") }}
              </v-btn>
            </v-col>
          </v-row>
          <v-row v-if="$hasPermission(Permission.ReturnDeposits)">
            <v-col class="align-center d-flex">
              {{ $t("cart.protocolPayoutLabel") }}:
              {{ moneyValueToString(protocolPayouts) }}
            </v-col>
            <v-col>
              <v-btn
                :prepend-icon="mdiCashRefund"
                color="primary"
                @click="$cart.payoutReturnDeposits()"
              >
                {{ $t("cart.payoutReturnDeposits") }}
              </v-btn>
            </v-col>
          </v-row>
        </v-container>
      </v-item-group>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import {
  mdiArrowRight,
  mdiBee,
  mdiCartRemove,
  mdiCash,
  mdiCashPlus,
  mdiCashRefund,
  mdiChevronDown,
  mdiDelete,
  mdiFileHidden,
  mdiFileOutline,
  mdiFloppy,
  mdiPrinter,
} from "@mdi/js";
import Accounting from "@/components/accounting/Accounting.vue";
import { highDonationLimit } from "@/config/constants";
import {
  DocumentType,
  Permission,
  type Lecture,
} from "@/model/generated/graphql";
import {
  useCart,
  type DocumentGroup,
  type PartialDocument,
} from "@/stores/cart";
import {
  getCombinedIds,
  getCombinedNameString,
  moneyValueToString,
  uniq,
} from "@/utils/DataParsingService";
import BillingStrategy from "./BillingStrategy.vue";
import { DocumentTypeToLocalizationIdPlural } from "@/utils/DocumentType";
import { computed } from "vue";
import type { Ref } from "vue";
import { ref } from "vue";
import { computedAsync } from "@vueuse/core";
import { useAuth } from "@/stores/auth";
import LectureSelection from "../form/LectureSelection.vue";
import { storeToRefs } from "pinia";
import { useLectures } from "@/stores/lectures";
import DocumentDetail from "../documentTable/DocumentDetail.vue";
import { usePreferences } from "@/stores/preferences";

const $cart = useCart();
const $cartRef = storeToRefs($cart);
const $lectures = useLectures();
const { hasPermission: $hasPermission } = useAuth();
const $preferences = usePreferences();

const groupedDocuments = computed(() => $cart.groupedDocumentsByExamType);

type DepositItemList = { title: string; value: string }[];
const tagString = ref<string>("");
const donation: Ref<number> = ref(0);

const prices = computedAsync(async () => {
  const prices = await $cart.prices;
  if (prices) {
    return {
      total: prices.deposits + prices.exams,
      deposits: prices.deposits,
      exams: prices.exams,
    };
  } else {
    return undefined;
  }
});

const protocolPayouts = computed(() =>
  $cartRef.cart.value.returnDeposits.reduce(
    (prev, { deposit: { value }, upload }) => {
      if (upload?.payoutReward) {
        // TODO: Add correct reward and not twice the deposit paid.
        return prev - 2 * value;
      } else {
        return prev - value;
      }
    },
    0,
  ),
);

const isWrittenExam = (group: DocumentGroup): boolean => {
  return group.type === DocumentType.WrittenExam;
};

const sumPages = (docs: PartialDocument[]) => {
  return docs.map((d) => d.numPages ?? 0).reduce((acc, val) => acc + val, 0);
};

const extraDeposits = ref<Lecture["id"][]>([]);
const oldExtraDeposits = ref<Lecture["id"][]>([]);

const selectionToDeposits = (
  selection: Pick<Lecture, "id" | "displayName">[],
) =>
  selection
    .map(({ id, displayName }) => ({ [id]: displayName }))
    .reduce((acc, item) => ({ ...item, ...acc }), {});
</script>
