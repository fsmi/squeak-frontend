import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  PrintJobState,
  type GeneralError,
} from "@/model/generated/graphql";
import {
  useMutation,
  useQueryVOptions,
  useSubscriptionV,
  type GraphqlResponseType,
} from "@/utils/Apollo";
import {
  useMutationResult,
  useQueryResult,
  useSubscriptionResult,
} from "@/utils/ResultWrapper";
import type { ErrorLike } from "@apollo/client";
import type { UseMutationReturn } from "@vue/apollo-composable/compat";
import type { GraphQLError } from "graphql";
import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { useAuth } from "./auth";
import type { StoredTransaction } from "./ownTransactions";
import { useToasts } from "./toasts";

const TAG = "PrintJobStore";

const openPrintJobQuery = graphql(`
  query OwnOpenPrintJobs {
    ownOpenPrintJobs {
      id
      state
      created
      username
      numPages
      documents {
        lectures {
          displayName
        }
        examiners {
          displayName
        }
      }
      transactions {
        value
        associatedTag
        transactionType
        timestamp
        accountingPosition {
          id
          name
        }
      }
    }
  }
`);

const mutateCancelPrintJob = useMutation(
  graphql(`
    mutation CancelPrintDocumentsJob($printJobId: PrintJobId!) {
      cancelPrintDocumentsJob(printJobId: $printJobId) {
        ... on InvalidIdError {
          errorCode
          msg
          dataKind
          invalidId
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

const mutateMarkPrintJobFinished = useMutation(
  graphql(`
    mutation MarkPrintDocumentsJobAsFinished($printJobId: PrintJobId!) {
      markPrintDocumentsJobAsFinished(printJobId: $printJobId) {
        ... on InvalidIdError {
          errorCode
          msg
          dataKind
          invalidId
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

const mutateFinalizePrintJobFinished = useMutation(
  graphql(`
    mutation FinalizePrintDocumentsJob($printJobId: PrintJobId!) {
      finalizePrintDocumentsJob(printJobId: $printJobId) {
        ... on TransactionList {
          transactions {
            id
            value
            netValue
            taxes
            associatedTag
            transactionType
            timestamp
            username
            isUndone
            isStorno
            lectures {
              displayName
            }
            accountingPosition {
              id
              name
            }
          }
        }
        ... on InvalidIdError {
          errorCode
          msg
          dataKind
          invalidId
        }
        ... on TransactionAbortedError {
          errorCode
          msg
          reason {
            errorCode
            msg
          }
          errorMessage
          abortedTransactions {
            id
            value
            netValue
            taxes
            associatedTag
            transactionType
            timestamp
            username
            isUndone
            isStorno
            lectures {
              displayName
            }
            accountingPosition {
              id
              name
            }
          }
          undoTransactions {
            id
            value
            transactionType
            username
            paymentMethodId
            accountingPositionId
            transactionSerialId
            paymentMethod {
              id
              name
            }
          }
          paymentMethodId
          undoPaymentMethodId
          printJobId
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

const subscribeJobState = graphql(`
  subscription PrintJobState($printJobId: PrintJobId!) {
    printJobState(printJobId: $printJobId) {
      state
      reason
      message
      pagesPrinted
    }
  }
`);

const revertMutation = useMutation(
  graphql(`
    mutation RevertPrintJob($printJobId: PrintJobId!) {
      revertPrintJob(printJobId: $printJobId) {
        ... on FinalizePrintJobTransactions {
          invoiceReverted
          transactions {
            id
            value
            netValue
            taxes
            associatedTag
            transactionType
            timestamp
            username
            isUndone
            isStorno
            lectures {
              displayName
            }
            accountingPosition {
              id
              name
            }
          }
        }
        ... on InvalidIdError {
          errorCode
          msg
          dataKind
          invalidId
        }
        ... on PaymentMethodNegativePriceError {
          errorCode
          msg
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

export type PrintJob = GraphqlResponseType<
  typeof openPrintJobQuery
>["ownOpenPrintJobs"][0];

export type PrintJobProgressData = {
  pagesPrinted?: number;
  state: PrintJobState;
  finished: boolean;
  reason?: string;
  message?: string;
};

export type FinalizePrintJobErrors =
  | ErrorLike
  | GraphQLError
  | Extract<
      GraphqlResponseType<
        typeof mutateFinalizePrintJobFinished
      >["finalizePrintDocumentsJob"],
      { __typename?: `${string}Error` }
    >;

export const finalPrintJobStates = [
  PrintJobState.Aborted,
  PrintJobState.Cancelled,
  PrintJobState.Finished,
];

export type RevertPrintJobCallbackData = {
  inoviceReverted: boolean;
  transactions: StoredTransaction[];
};

const $auth = useAuth();
export const usePrintJobs = defineStore("printJobs", () => {
  // ------------ state -----------------
  const data = ref<PrintJob[]>([]);
  const progressData = ref<{ [id: PrintJob["id"]]: PrintJobProgressData }>({});
  const queryEnabled = ref(false);

  // query setup
  const query = useQueryVOptions(
    openPrintJobQuery,
    {},
    { enabled: queryEnabled },
  );
  useQueryResult(
    query,
    (result) => {
      debug(TAG, `retreived own open print jobs`, {
        jobs: result.ownOpenPrintJobs,
      });
      data.value = [...result.ownOpenPrintJobs];
    },
    false,
  );
  if ($auth.hasPermission(Permission.PrintDocuments)) {
    info(TAG, "initial own open print jobs query as permission granted");
    queryEnabled.value = true;
    query.start();
    $auth.$subscribe(() => query.refetch());
  }

  // --------------- mutation setup --------------------
  // cancel mutation
  const cancelPrintJob =
    ref<
      typeof mutateCancelPrintJob extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(cancelPrintJob, async () => {
    if (cancelPrintJob.value !== undefined) {
      await debug(
        TAG,
        `Attempting to cancel print job  ${cancelPrintJob.value.printJobId}`,
      );
      await mutateCancelPrintJob.mutate(cancelPrintJob.value);
      cancelPrintJob.value = undefined;
    }
  });
  useMutationResult(mutateCancelPrintJob, (result) => {
    const resultData = result.cancelPrintDocumentsJob;
    const { printJobId } = cancelPrintJob.value!;

    if (resultData === undefined || resultData === null) {
      const index = data.value.findIndex((job) => job.id === printJobId);
      if (index >= 0) {
        debug(TAG, `print job data`, { job: data.value[index] });
        data.value.splice(index, 1);
      }

      info(TAG, `print job ${printJobId} cancelled`);
      useToasts().success($t("printJobs.printJobCancelledToastMessage"));
    } else {
      error(TAG, `could not cancel print job ${printJobId}`, resultData!);
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // markFinished mutation
  const markFinishedPrintJob =
    ref<
      typeof mutateMarkPrintJobFinished extends UseMutationReturn<
        infer _T,
        infer V
      >
        ? V
        : never
    >();
  watch(markFinishedPrintJob, async () => {
    if (markFinishedPrintJob.value !== undefined) {
      await debug(
        TAG,
        `Attempting to mark print job  ${markFinishedPrintJob.value.printJobId} as finished`,
      );
      await mutateMarkPrintJobFinished.mutate(markFinishedPrintJob.value);
      markFinishedPrintJob.value = undefined;
    }
  });
  useMutationResult(mutateMarkPrintJobFinished, (result) => {
    const resultData = result.markPrintDocumentsJobAsFinished;
    const { printJobId } = markFinishedPrintJob.value!;

    if (resultData === undefined || resultData === null) {
      const index = data.value.findIndex((job) => job.id === printJobId);
      if (index >= 0) {
        debug(TAG, `print job data`, { job: data.value[index] });
        data.value.splice(index, 1);
      }

      info(TAG, `print job ${printJobId} markFinishedled`);
      useToasts().success($t("printJobs.printJobMarkFinishedledToastMessage"));
    } else {
      error(TAG, `could not markFinished print job ${printJobId}`, resultData!);
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // finalize mutation
  const finalizePrintJob = ref<
    (typeof mutateFinalizePrintJobFinished extends UseMutationReturn<
      infer _T,
      infer V
    >
      ? V
      : never) & {
      onResult: (request: StoredTransaction[]) => void;
      onError: (error: FinalizePrintJobErrors) => void;
    }
  >();
  watch(finalizePrintJob, async () => {
    if (finalizePrintJob.value !== undefined) {
      await debug(
        TAG,
        `Attempting to finalize print job`,
        finalizePrintJob.value,
      );
      await mutateFinalizePrintJobFinished.mutate(finalizePrintJob.value);
      finalizePrintJob.value = undefined;
    }
  });
  useMutationResult(mutateFinalizePrintJobFinished, (result) => {
    const resultData = result.finalizePrintDocumentsJob;
    const { printJobId, onResult, onError } = finalizePrintJob.value!;

    if (resultData.__typename === "TransactionList") {
      const index = data.value.findIndex((job) => job.id === printJobId);
      if (index >= 0) {
        debug(TAG, `print job data successfully finished`, {
          job: data.value[index],
        });
        data.value.splice(index, 1);
      }
      onResult(resultData.transactions);
      useToasts().success($t("printJobs.printJobFinalizedToastMessage"));
      return Promise.resolve(resultData);
    } else {
      error(TAG, `Print job could not be finalized`, {
        printJobId,
        resultData,
      });
      onError(resultData as FinalizePrintJobErrors);
      return Promise.reject(resultData);
    }
  });

  // revert mutation
  const revertPrintJob = ref<
    (typeof revertMutation extends UseMutationReturn<infer _T, infer V>
      ? V
      : never) & {
      onResult: (data: RevertPrintJobCallbackData) => void;
      onError: (error: GeneralError | ErrorLike) => void;
    }
  >();
  watch(revertPrintJob, async () => {
    if (revertPrintJob.value !== undefined) {
      await debug(TAG, `Attempting to revert print job`, revertPrintJob.value);
      await revertMutation.mutate(revertPrintJob.value);
      revertPrintJob.value = undefined;
    }
  });
  useMutationResult(revertMutation, (result) => {
    const resultData = result.revertPrintJob;
    const { printJobId, onResult, onError } = revertPrintJob.value!;

    if (resultData.__typename === "FinalizePrintJobTransactions") {
      info("RevertTransaction", `reverted print job ${printJobId}`);
      useToasts().success($t("transactions.invoiceRevertedToastMessage"));
      onResult({
        inoviceReverted: resultData.invoiceReverted,
        transactions: resultData.transactions,
      });
    } else {
      const err = resultData as GeneralError;
      error("RevertTransaction", `could not revert print job ${printJobId}`);
      debug("RevertTransaction", `result`, { result });
      useToasts().error(err.errorCode + " - " + err.msg);
      onError(err);
    }
  });

  // ------- actions -----------
  function cancel(id: string) {
    if (!$auth.hasPermission(Permission.PrintDocuments)) {
      error(TAG, "tried to cancel print job without permission");
      return undefined;
    }
    cancelPrintJob.value = {
      printJobId: id,
    };
    return mutateCancelPrintJob.loading;
  }

  function markFinished(id: string) {
    if (!$auth.hasPermission(Permission.PrintDocuments)) {
      error(TAG, "tried to mark print job as finished without permission");
      return undefined;
    }
    markFinishedPrintJob.value = {
      printJobId: id,
    };
    return mutateMarkPrintJobFinished.loading;
  }

  async function finalize(id: string) {
    const result = new Promise<StoredTransaction[]>((resolve, reject) => {
      if (!$auth.hasPermission(Permission.PrintDocuments)) {
        error(TAG, "tried to finalize print job without permission");
        return reject();
      }
      finalizePrintJob.value = {
        printJobId: id,
        onResult: (transactions) => resolve(transactions),
        onError: (error) => reject(error),
      };
    });
    return { loading: mutateFinalizePrintJobFinished.loading, result: result };
  }

  function revert(id: PrintJob["id"]) {
    const result = new Promise<RevertPrintJobCallbackData>(
      (resolve, reject) => {
        if (!$auth.hasPermission(Permission.PrintDocuments)) {
          error(TAG, "tried to revert print job without permission");
          return reject();
        }
        revertPrintJob.value = {
          printJobId: id,
          onResult: (transactions) => resolve(transactions),
          onError: (error) => reject(error),
        };
      },
    );
    return { loading: revertMutation.loading, result: result };
  }

  function add(printJob: PrintJob) {
    data.value.push(printJob);

    const subscription = useSubscriptionV(subscribeJobState, {
      printJobId: printJob.id,
    });
    useSubscriptionResult(subscription, (data) => {
      if (data.printJobState) {
        const { state, message, pagesPrinted, reason } = data.printJobState;
        progressData.value[printJob.id].state = state;
        progressData.value[printJob.id].finished =
          finalPrintJobStates.findIndex((s) => s === state) > 0;
        progressData.value[printJob.id].reason =
          reason ?? progressData.value[printJob.id].reason;
        progressData.value[printJob.id].message =
          message ?? progressData.value[printJob.id].message;
        progressData.value[printJob.id].pagesPrinted =
          pagesPrinted ?? progressData.value[printJob.id].pagesPrinted;
      } else {
        debug(TAG, "print job subscription finished", {
          printJobId: printJob.id,
        });
      }
    });
    return subscription;
  }

  const actions = { cancel, markFinished, finalize, add, revert };

  return { ...actions, data, progressData };
});
