<template>
  <div>
    <div v-if="useCart().hasNoDocuments" class="mb-16">
      <div class="d-flex justify-center mt-12 ma-2">
        <div class="rounded-circle bg-grey-lighten-3">
          <v-icon :icon="mdiBee" size="2.5em"></v-icon>
        </div>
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
        v-model="groupExpansionPanels[documentType as DocumentType]"
        class="rounded-lg pa-0"
        elevation="0"
        multiple
        variant="accordion"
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
                <v-icon
                  v-if="
                    group.documents.filter(
                      ({ id }) => !(id in $cart.preparedDocuments),
                    ) !== undefined
                  "
                  v-tooltip="$t('cart.documentGroupIsPrepared')"
                  color="success"
                  :icon="mdiCheckboxMarkedCircle"
                />
                <v-progress-circular
                  v-else-if="$cart.isPreparingDocuments"
                  v-tooltip="$t('cart.documentGroupIsBeingPrepared')"
                  indeterminate
                  size="15"
                />
                <v-icon
                  v-else
                  v-tooltip="$t('cart.documentGroupNotPrepared')"
                  color="error"
                  :icon="mdiCloseCircle"
                />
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
                :readonly="!$auth[Permission.QueryDocumentsById]"
                :ripple="$auth[Permission.QueryDocumentsById]"
                :class="{
                  'not-clickable': !$auth[Permission.QueryDocumentsById],
                }"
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
                      <v-icon
                        v-if="document.id in $cart.preparedDocuments"
                        v-tooltip="$t('cart.documentIsPrepared')"
                        color="success"
                        :icon="mdiCheckboxMarkedCircle"
                      />
                      <v-progress-circular
                        v-else-if="$cart.isPreparingDocuments"
                        v-tooltip="$t('cart.documentIsBeingPrepared')"
                        size="15"
                        indeterminate
                      />
                      <v-icon
                        v-else
                        v-tooltip="$t('cart.documentNotPrepared')"
                        color="error"
                        :icon="mdiCloseCircle"
                      />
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
                        }
                      "
                    />
                    <v-btn
                      v-if="$auth[Permission.QueryDocumentsById]"
                      class="animate"
                      :icon="mdiChevronDown"
                      :class="expanded ? 'rotate' : ''"
                      variant="text"
                    />
                  </template>
                </v-expansion-panel-title>
                <v-expansion-panel-text>
                  <DocumentDetail
                    v-if="$auth[Permission.AccessDocumentMetadata]"
                    :document-id="document.id"
                  />
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
            <v-autocomplete
              v-if="!isWrittenExam(group) && $auth[Permission.PrintDocuments]"
              :label="$t('cart.depositCheckbox')"
              :model-value="
                uniq(
                  group.documents
                    .map((doc) => ({
                      lectures: doc.lectures,
                      deposits: $cart.depositsByDocument[doc.id] ?? [],
                    }))
                    .flatMap(({ lectures, deposits }) =>
                      lectures.filter((lec) => deposits.includes(lec.id)),
                    )
                    .map((lec) => {
                      return { title: lec.displayName, value: lec.id };
                    }),
                )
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
                  $event.map(({ value }) => value),
                  group.documents,
                )
              "
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-card>
    <v-card
      v-if="$auth[Permission.PrintDocuments]"
      class="ma-2 mr-0 rounded-lg"
      elevation="0"
    >
      <v-card-title
        class="text-wrap font-weight-bold d-flex justify-space-between"
      >
        {{ $t("cart.addDepositLabel") }}
      </v-card-title>
      <LectureSelection
        :model-value="$cart.cart.extraDeposits"
        class="ml-5 mr-2"
        variant="outlined"
        :label="$t('cart.depositCheckbox')"
        :prepend-inner-icon="undefined"
        hide-details
        @update:lectures="$cart.replaceDeposit($event!.map(({ id }) => id))"
      />
    </v-card>
    <v-card
      v-if="
        $auth[Permission.PrintDocuments] && $cart.effectiveDeposits.length > 0
      "
      class="ma-2 mr-0 rounded-lg"
      elevation="0"
    >
      <v-card-title
        class="text-wrap font-weight-bold d-flex justify-space-between"
      >
        <span style="align-self: end">
          {{ $t("cart.effectiveBilledDeposits") }}
        </span>
      </v-card-title>
      <v-list>
        <v-list-item
          v-for="(item, index) in $cart.effectiveDeposits"
          :key="index"
        >
          <template #prepend>
            <span class="mr-4">
              {{ 1 + index }}
            </span>
          </template>
          <v-list-item-title class="text-wrap">
            <v-skeleton-loader
              type="heading"
              :loading="!item.lectures.every((id) => $lectures.byId[id])"
            >
              <v-autocomplete
                :label="$t('cart.depositCheckbox')"
                :model-value="
                  item.lectures
                    .map((id) => $lectures.byId[id])
                    .map((lec) => ({ title: lec.displayName, value: lec.id }))
                "
                :items="
                  uniq(
                    item.documents
                      .flatMap(
                        (id) =>
                          $cart.cart.documents[id]?.lectures ??
                          $lectures.byId[id],
                      )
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
                    $event.map(({ value }) => value),
                    item.documents.map((id) => ({
                      ...$cart.cart.documents[id],
                      lectures: item.lectures
                        .filter(
                          (id) => !$event.find(({ value }) => value === id),
                        )
                        .map((id) => ({ id })),
                    })),
                  )
                "
              />
            </v-skeleton-loader>
          </v-list-item-title>
        </v-list-item>
      </v-list>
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
                    $cart.togglePayoutReward(item.deposit.id, item.upload.id)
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
  </div>
</template>

<script setup lang="ts">
import {
  mdiArrowRight,
  mdiBee,
  mdiCartRemove,
  mdiCash,
  mdiCashPlus,
  mdiCheckboxMarkedCircle,
  mdiChevronDown,
  mdiCloseCircle,
  mdiDelete,
  mdiFileHidden,
  mdiFileOutline,
} from "@mdi/js";
import { DocumentType, Permission } from "@/model/generated/graphql";
import {
  useCart,
  type DocumentGroup,
  type PartialDocument,
} from "@/stores/cart";
import {
  getCombinedIds,
  getCombinedNameString,
  uniq,
} from "@/utils/DataParsingService";
import {
  defaultPerDocument,
  DocumentTypeToLocalizationIdPlural,
  type PerDocument,
} from "@/utils/DocumentType";
import { computed, ref, watch, type Ref } from "vue";
import { useAuth } from "@/stores/auth";
import LectureSelection from "../form/LectureSelection.vue";
import { storeToRefs } from "pinia";
import { useLectures } from "@/stores/lectures";
import DocumentDetail from "../documentTable/DocumentDetail.vue";
import { useI18n } from "vue-i18n";

const $cart = useCart();
const $cartRef = storeToRefs($cart);
const $lectures = useLectures();
const $auth = useAuth();
const { t: $t } = useI18n();

const groupExpansionPanels: Ref<PerDocument<number[]>> = ref(
  defaultPerDocument([]),
);

const groupedDocuments = computed(() => $cart.groupedDocumentsByExamType);
watch(groupedDocuments, (cur, old) => {
  for (const type of Object.values(DocumentType)) {
    if (cur[type]?.length === 1) {
      groupExpansionPanels.value[type] = [0];
    } else if (old[type]?.length === 1) {
      groupExpansionPanels.value[type] = [-1];
    }
  }
});
const isWrittenExam = (group: DocumentGroup): boolean => {
  return group.type === DocumentType.WrittenExam;
};

const sumPages = (docs: PartialDocument[]) => {
  return docs.map((d) => d.numPages ?? 0).reduce((acc, val) => acc + val, 0);
};
</script>
<style lang="scss">
.not-clickable {
  cursor: default !important;
  & .v-expansion-panel-title {
    cursor: default !important;
  }
  & .v-expansion-panel-title__overlay {
    opacity: 0 !important;
  }
}
</style>
