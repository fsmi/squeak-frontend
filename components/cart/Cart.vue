<template>
  <div>
    <v-card
      v-for="group in groupedDocuments"
      :key="group.name"
      class="ma-2 rounded-lg"
      elevation="0"
    >
      <v-card-title class="text-wrap">
        {{ group.name }}
        <v-btn
          @click="
            () => {
              $useCart.removeDocument(...getCombinedIds(group.documents));
              if (group.deposit) {
                $useCart.removeDeposit(group.deposit);
              }
            }
          "
        >
          ∀
          <v-icon :icon="mdiCartRemove" />
        </v-btn>
      </v-card-title>
      <v-card-subtitle>
        {{ $t(DocumentTypeToLocalizationId[group.type]) }}
      </v-card-subtitle>
      <v-list class="bg-transparent ma-0">
        <v-list-item v-for="(document, index) in group.documents" :key="index">
          <template #prepend>
            <span class="mr-4">
              {{ 1 + index }}
            </span>
          </template>
          <v-list-item-title class="text-wrap">
            {{
              isWrittenExam(group)
                ? getCombinedNameString(document.lectures) + " &centerdot;"
                : ""
            }}
            {{ getCombinedNameString(document.examiners) }}
          </v-list-item-title>
          <v-list-item-subtitle class="mb-0 pb-0">
            {{
              document.numPages +
              " " +
              $t("documentSelection.documentTable.pageCountColumnLabel")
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
              })
          )
        "
        chips
        closable-chips
        clearable
        multiple
        return-object
        @update:model-value="
          (value) =>
            $useCart.replaceDeposit(
              Object.assign(
                {},
                ...value.map((entry) => ({ [entry.value]: entry.title }))
              ),
              group.deposit
            )
        "
      />
    </v-card>
    <v-card
      v-if="
        groupedDocuments.length !== 0 &&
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
            groupedDocuments
              .flatMap((group) => group.documents)
              .flatMap((doc) => doc.lectures)
              .map((lec) => {
                return { title: lec.displayName, value: lec.id };
              })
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
                  }))
                )
              );
              addDepositValue = [];
            }
          }
        "
      />
    </v-card>
    <table
      v-if="prices !== null"
      style="border-collapse: collapse"
      class="my-4 ml-2"
    >
      <tr>
        <td class="pr-2">{{ $t("cart.printLabel") }}</td>
        <td class="text-right">
          {{
            prices === undefined
              ? $t("cart.loadingPricesLabel")
              : moneyValueToString(prices.exams)
          }}
          <!-- todo: print price w/o deposit when implemented in backend -->
        </td>
      </tr>
      <tr>
        <td class="pr-2">{{ $t("cart.depositLabel") }}</td>
        <td class="text-right">
          {{
            prices === undefined
              ? $t("cart.loadingPricesLabel")
              : moneyValueToString(prices.deposits)
          }}
        </td>
      </tr>
      <tr v-if="$hasPermission(Permission.PrintDocuments)">
        <td>{{ $t("cart.donationLabel") }}</td>
        <td>
          <v-text-field
            :model-value="$useCart.get().value.donation / 100000"
            type="number"
            step="0.1"
            density="compact"
            suffix="€"
            hide-details
            @update:model-value="(e) => $useCart.setDonation(e)"
          />
        </td>
      </tr>
      <tr style="border-top: 1px solid">
        <td class="pr-2">{{ $t("cart.totalLabel") }}</td>
        <td class="text-right">
          {{
            prices === undefined
              ? $t("cart.loadingPricesLabel")
              : moneyValueToString(prices.total)
          }}
        </td>
      </tr>
    </table>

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
          <v-btn
            v-if="$hasPermission(Permission.PrintDocuments)"
            :prepend-icon="mdiPrinter"
            variant="tonal"
            color="primary"
            @click="printCart"
          >
            {{ $t("cart.printButton") }}
          </v-btn>
          <v-btn
            v-else
            :prepend-icon="mdiFloppy"
            variant="tonal"
            color="primary"
            @click="saveCart"
          >
            {{ $t("cart.saveButton") }}
          </v-btn>
        </v-row>
      </v-container>
    </v-item-group>
  </div>
</template>

<script setup lang="ts">
import { mdiCartRemove, mdiFloppy, mdiPrinter } from "@mdi/js";
import Accounting from "~/components/accounting/Accounting.vue";
import { graphql } from "~/model/generated";
import { DocumentType, Permission } from "~/model/generated/graphql";
import { PartialDocument } from "~/plugins/cart.client";

const { $useCart, $useAccounting, $toast, $transactions } = useNuxtApp();
const { t } = useI18n();

const tagString = useState<string>(() => "");
const addDepositValue = useState<{ title: string; value: string }[]>(() => []);

interface DocumentGroup {
  name: string;
  type: DocumentType;
  documents: PartialDocument[];
}

const { mutate: mutatePrintCart } = useMutation(
  graphql(`
    mutation printDocuments(
      $accountingPositionId: AccountingPositionId!
      $deposits: [[LectureId!]!]!
      $documentIds: [DocumentId!]!
      $printerId: PrinterId!
      $tag: String!
      $donation: Money!
      $totalPrice: Money!
    ) {
      printDocuments(
        accountingPositionId: $accountingPositionId
        deposits: $deposits
        donation: $donation
        documentIds: $documentIds
        printerId: $printerId
        tag: $tag
        totalPrice: $totalPrice
      ) {
        __typename
        ... on Error {
          msg
          errorCode
        }
        ... on TransactionList {
          transactions {
            associatedTag
            id
            lectures {
              displayName
            }
            timestamp
            transactionType
            value
          }
        }
      }
    }
  `)
);
const printCart = async () => {
  if (!prices.value) return;
  const result = await mutatePrintCart({
    accountingPositionId: $useAccounting.getAccountingPosition(),
    printerId: $useAccounting.getPrinter(),
    deposits: $useCart.get().value.deposits.map((dep) => Object.keys(dep)),
    tag: tagString.value,
    donation: $useCart.get().value.donation,
    documentIds: getCombinedIds(
      groupedDocuments.value.flatMap((group) => group.documents)
    ),
    totalPrice: prices.value.total,
  });
  useCatchError(result, (data) => {
    if (data.printDocuments.__typename === "TransactionList") {
      $transactions.addTransactionBatch(data.printDocuments.transactions);
      $toast.success(
        t("cart.printedOrderToastMessage", {
          tag: tagString.value,
          price: moneyValueToString(
            data.printDocuments.transactions.reduce<number>((sum, current) => {
              return sum + current.value;
            }, 0)
          ),
        })
      );
      return;
    }
    $toast.error(
      `${data.printDocuments.errorCode} - ${data.printDocuments.msg}`
    );
  });
};

const { mutate: mutateCreateOrder } = useMutation(
  graphql(`
    mutation createOrder($documentIds: [DocumentId!]!, $tag: String) {
      __typename
      createOrder(documentIds: $documentIds, tag: $tag) {
        __typename
        ... on Order {
          tag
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
  `)
);
const saveCart = async () => {
  const result = await mutateCreateOrder({
    documentIds: getCombinedIds(
      groupedDocuments.value.flatMap((group) => group.documents)
    ),
    tag: tagString.value,
  });
  useCatchError(result, (data) => {
    if (data.createOrder.__typename === "Order") {
      $toast.success(
        t("cart.createdOrderToastMessage", {
          tag: data.createOrder.tag,
          price: moneyValueToString(data.createOrder.price.total),
        })
      );
      return;
    }
    $toast.error(`${data.createOrder.errorCode} - ${data.createOrder.msg}`);
  });
};

function isWrittenExam(group: DocumentGroup): boolean {
  return group.type === DocumentType.WrittenExam;
}

const groupedDocuments = $useCart.groupedDocuments;
const prices = $useCart.prices;
</script>
