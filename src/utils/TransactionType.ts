import { TransactionType } from "@/model/generated/graphql";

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
