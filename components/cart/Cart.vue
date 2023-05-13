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

      <v-checkbox
        v-if="
          !isWrittenExam(group) && $hasPermission(Permission.PrintDocuments)
        "
        v-model="deposits"
        class="float-right mr-8"
        :label="$t('cart.depositCheckbox')"
        :value="group.lectureIds"
      />
    </v-card>

    <table style="border-collapse: collapse" class="my-4 ml-2">
      <tr>
        <td class="pr-2">{{ $t("cart.printLabel") }}</td>
        <td class="text-right">
          {{ moneyValueToString(prices.exams) }}
          <!-- todo: print price w/o deposit when implemented in backend -->
        </td>
      </tr>
      <tr>
        <td class="pr-2">{{ $t("cart.depositLabel") }}</td>
        <td class="text-right">
          {{ deposits.length }} ×
          {{ moneyValueToString(result?.config.price.perOralExamDeposit) }}
        </td>
      </tr>
      <tr v-if="$hasPermission(Permission.PrintDocuments)">
        <td>{{ $t("cart.donationLabel") }}</td>
        <td>
          <!--TODO validation when the getPrice function supports donations-->
          <v-text-field
            v-model="donation"
            type="number"
            step="0.1"
            density="compact"
            suffix="€"
            hide-details
          />
        </td>
      </tr>
      <tr style="border-top: 1px solid">
        <td class="pr-2">{{ $t("cart.totalLabel") }}</td>
        <td class="text-right">
          {{ moneyValueToString(prices.total) }}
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
import { ComputedRef } from "vue";
import Accounting from "~/components/accounting/Accounting.vue";
import { graphql } from "~/model/generated";
import { DocumentType, Permission, Prices } from "~/model/generated/graphql";
import { PartialDocument } from "~/plugins/cart.client";

const { $useCart, $useAccounting, $toast, $transactions } = useNuxtApp();
const { t } = useI18n();

const deposits = useState<string[][]>(() => []);

const tagString = useState<string>(() => "");
const donation = useState<string>(() => "0");

interface DocumentGroup {
  name: string;
  lectureIds: string[];
  type: DocumentType;
  documents: PartialDocument[];
}

const { result, refetch } = useQuery(
  graphql(`
    query getPrice(
      $numDeposits: Int!
      $documentIds: [DocumentId!]!
      $donation: Money!
    ) {
      config {
        price {
          perOralExamDeposit
        }
      }
      price(
        numOralExamDeposits: $numDeposits
        documentIds: $documentIds
        donation: $donation
      ) {
        __typename
        ... on Prices {
          exams
          deposits
          donation
          total
        }
        ... on Error {
          msg
          errorCode
        }
      }
    }
  `),
  {
    numDeposits: deposits.value.length,
    documentIds: [...$useCart.get().value.documents.keys()],
    donation: Number(donation.value) * 100000,
  }
);
const prices = computed<Omit<Prices, "__typename">>(() =>
  result.value?.price.__typename == "Prices"
    ? result.value?.price
    : { deposits: 0, exams: 0, donation: 0, total: 0 }
);

watch([donation, deposits], () =>
  refetch({
    numDeposits: deposits.value.length,
    documentIds: [...$useCart.get().value.documents.keys()],
    donation: Number(donation.value) * 100000,
  })
);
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
  const result = await mutatePrintCart({
    accountingPositionId: $useAccounting.getAccountingPosition(),
    printerId: $useAccounting.getPrinter(),
    deposits: deposits.value,
    tag: tagString.value,
    donation: Number(donation.value) * 100000,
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

const countOccurrences = (arr: string[]) => {
  let occurrences = new Map<string, number>();

  arr.forEach((elem) =>
    occurrences.set(elem, 1 + (occurrences.get(elem) ?? 0))
  );

  // Sort in descending order
  return new Map([...occurrences.entries()].sort((a, b) => b[1] - a[1]));
};

function isWrittenExam(group: DocumentGroup): boolean {
  return group.type === DocumentType.WrittenExam;
}

const groupedDocuments: ComputedRef<DocumentGroup[]> = computed(() => {
  const cartDocuments = Array.from<PartialDocument>(
    $useCart.get().value.documents.values()
  ).reduce<{
    written: PartialDocument[];
    oral: PartialDocument[];
  }>(
    (value, doc) => {
      if (
        [DocumentType.WrittenExam, DocumentType.WrittenMock].includes(doc.type)
      ) {
        value.written.push(doc);
        return value;
      }
      value.oral.push(doc);
      return value;
    },
    { written: [], oral: [] }
  );
  const writtenGroup: DocumentGroup | undefined =
    cartDocuments.written.length !== 0
      ? {
          documents: cartDocuments.written.map<PartialDocument>((doc) => doc),
          lectureIds: cartDocuments.written.flatMap((doc) =>
            getCombinedIds(doc.lectures)
          ),
          name: getCombinedNameString(
            cartDocuments.written.flatMap((doc) => doc.lectures)
          ),
          type: DocumentType.WrittenExam,
        }
      : undefined;

  let oralGroups: DocumentGroup[] = [];

  let oralDocumentCounts = countOccurrences(
    cartDocuments.oral
      .flatMap((doc) => doc.lectures)
      .map((lec) => lec.displayName)
  );

  for (const lecture of oralDocumentCounts.keys()) {
    // Split the list of oral documents in two parts based on whether they belong to 'lecture' or not
    const [hasLecture, rest] = cartDocuments.oral.reduce<
      [PartialDocument[], PartialDocument[]]
    >(
      (result, document: PartialDocument) => {
        result[
          document.lectures.map((lec) => lec.displayName).includes(lecture)
            ? 0
            : 1
        ].push(document);
        return result;
      },
      [[], []]
    );

    if (hasLecture.length == 0) continue;

    oralGroups.push({
      name: lecture,
      lectureIds: [
        ...new Set(hasLecture.flatMap((doc) => getCombinedIds(doc.lectures))),
      ],
      type: DocumentType.OralExam,
      documents: hasLecture,
    });

    cartDocuments.oral = rest;
  }
  oralGroups.sort((group1, group2) => {
    return group1.name <= group2.name ? -1 : 1;
  });
  if (writtenGroup) return [writtenGroup, ...oralGroups];
  return oralGroups;
});

watch(groupedDocuments, (newGroups, oldGroups) => {
  const newGroupIds = newGroups
    .filter(
      (group) =>
        group.type === DocumentType.OralExam ||
        group.type === DocumentType.OralReexam
    )
    .map((group) => group.lectureIds);
  if (newGroups.length <= oldGroups.length) {
    // a group was removed from the cart, therefore remove this no longer existing
    // group from 'deposits'
    deposits.value = deposits.value.filter((ids) =>
      newGroupIds
        .map((newIds) => JSON.stringify(newIds))
        .includes(JSON.stringify(ids))
    );
  }
  if (newGroups.length >= oldGroups.length) {
    // a new group was added, find out which group exactly so that the deposit can
    // be added by default
    const oldGroupIds = oldGroups
      .filter(
        (group) =>
          group.type === DocumentType.OralExam ||
          group.type === DocumentType.OralReexam
      )
      .map((group) => JSON.stringify(group.lectureIds));

    deposits.value = [
      ...new Set(
        deposits.value.concat(
          newGroupIds.filter(
            (ids) => !oldGroupIds.includes(JSON.stringify(ids))
          )
        )
      ),
    ];
  }

  refetch({
    numDeposits: deposits.value.length,
    documentIds: [...$useCart.get().value.documents.keys()],
    donation: Number(donation.value) * 100000,
  });
});
</script>
