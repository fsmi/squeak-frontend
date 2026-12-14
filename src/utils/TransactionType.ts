import { TransactionType } from "@/model/generated/graphql";
import {
  mdiAccountCash,
  mdiCashPlus,
  mdiCashRefund,
  mdiPiggyBank,
  mdiPrinter,
  mdiPrinterPosWrench,
} from "@mdi/js";

export const TransactionTypeToLocalizationId: {
  [key in TransactionType]: string;
} = {
  [TransactionType.AccountingCorrection]:
    "transactions.typeLabels.AccountingCorrection",
  [TransactionType.DepositReturned]: "transactions.typeLabels.DepositReturned",
  [TransactionType.DepositTaken]: "transactions.typeLabels.DepositTaken",
  [TransactionType.Donation]: "transactions.typeLabels.Donation",
  [TransactionType.ExamPrinted]: "transactions.typeLabels.ExamPrinted",
  [TransactionType.Reward]: "transactions.typeLabels.Reward",
};

export const TransactionToIcon: { [key in TransactionType]: string } = {
  [TransactionType.AccountingCorrection]: mdiPrinterPosWrench,
  [TransactionType.DepositReturned]: mdiCashRefund,
  [TransactionType.DepositTaken]: mdiAccountCash,
  [TransactionType.Donation]: mdiPiggyBank,
  [TransactionType.ExamPrinted]: mdiPrinter,
  [TransactionType.Reward]: mdiCashPlus,
};
