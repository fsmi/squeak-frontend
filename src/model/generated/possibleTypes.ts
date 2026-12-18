
      export interface PossibleTypesResultData {
        possibleTypes: {
          [key: string]: string[]
        }
      }
      const result: PossibleTypesResultData = {
  "possibleTypes": {
    "ArchiveExamRequestResult": [
      "ExamRequest",
      "GeneralError",
      "InvalidIdError"
    ],
    "AssignUserToExamRequestResult": [
      "ExamRequest",
      "GeneralError",
      "InvalidIdError"
    ],
    "AssignUserToUploadResult": [
      "DocumentUpload",
      "GeneralError",
      "InvalidIdError"
    ],
    "CancelPrintJobResult": [
      "GeneralError",
      "InvalidIdError"
    ],
    "CreateBillingPointResult": [
      "BillingPoint",
      "InvalidIdError"
    ],
    "CreateDepositResult": [
      "GeneralError",
      "InvalidIdError",
      "StringTooLargeError",
      "Transaction"
    ],
    "CreateDocumentResult": [
      "FileTooLargeError",
      "GeneralError",
      "InvalidIdError",
      "MetadataError",
      "OralExam",
      "WrittenExam"
    ],
    "CreateExaminerResult": [
      "Examiner",
      "GeneralError",
      "StringTooLargeError"
    ],
    "CreateExamRequestResult": [
      "ExamRequest",
      "FileTooLargeError",
      "GeneralError",
      "InvalidIdError",
      "MetadataError"
    ],
    "CreateInformationBannerResult": [
      "GeneralError",
      "InformationBanner",
      "InvalidIdError"
    ],
    "CreateOrderResult": [
      "GeneralError",
      "InvalidIdError",
      "Order",
      "StringTooLargeError"
    ],
    "CreatePreviewResult": [
      "FileTooLargeError",
      "GeneralError",
      "InvalidIdError",
      "MetadataError",
      "Preview"
    ],
    "DeleteBillingPointResult": [
      "BillingPoint",
      "InvalidIdError"
    ],
    "DeleteDocumentResult": [
      "GeneralError",
      "InvalidIdError",
      "OralExam",
      "WrittenExam"
    ],
    "DeleteExaminerResult": [
      "Examiner",
      "GeneralError",
      "InvalidIdError"
    ],
    "DeleteExamRequestResult": [
      "ExamRequest",
      "GeneralError",
      "InvalidIdError"
    ],
    "DeleteInformationBannerResult": [
      "InformationBanner",
      "InvalidIdError"
    ],
    "DeleteLectureResult": [
      "GeneralError",
      "InvalidIdError",
      "Lecture"
    ],
    "DeleteOrderResult": [
      "InvalidIdError",
      "Order"
    ],
    "DeleteOwnOrderResult": [
      "GeneralError",
      "InvalidIdError",
      "Order"
    ],
    "DeleteUploadResult": [
      "DocumentUpload",
      "GeneralError",
      "InvalidIdError"
    ],
    "Document": [
      "OralExam",
      "WrittenExam"
    ],
    "Error": [
      "FileTooLargeError",
      "GeneralError",
      "InvalidIdError",
      "MetadataError",
      "PaymentMethodNegativePriceError",
      "PriceError",
      "RevertInvoicePrintJobError",
      "StringTooLargeError",
      "TransactionAbortedError"
    ],
    "FinalizePrintJobResult": [
      "GeneralError",
      "InvalidIdError",
      "TransactionAbortedError",
      "TransactionList"
    ],
    "LectureResult": [
      "GeneralError",
      "InvalidIdError",
      "Lecture",
      "StringTooLargeError"
    ],
    "LoginResult": [
      "Credentials",
      "GeneralError"
    ],
    "MarkPrintJobFinishedResult": [
      "GeneralError",
      "InvalidIdError"
    ],
    "MergeExaminersResult": [
      "Examiner",
      "GeneralError",
      "InvalidIdError"
    ],
    "MergeLecturesResult": [
      "GeneralError",
      "InvalidIdError",
      "Lecture"
    ],
    "Metadata": [
      "MetadataBoolean",
      "MetadataDate",
      "MetadataFloat",
      "MetadataInt",
      "MetadataList",
      "MetadataSemester",
      "MetadataString"
    ],
    "PreparePrintResult": [
      "DocumentIdList",
      "GeneralError",
      "InvalidIdError"
    ],
    "PriceResult": [
      "GeneralError",
      "InvalidIdError",
      "Prices"
    ],
    "PrintJobResult": [
      "GeneralError",
      "InvalidIdError",
      "PaymentMethodNegativePriceError",
      "PriceError",
      "PrintJob",
      "StringTooLargeError",
      "TransactionAbortedError"
    ],
    "PrintResult": [
      "GeneralError",
      "InvalidIdError",
      "PaymentMethodNegativePriceError",
      "PriceError",
      "StringTooLargeError",
      "TransactionAbortedError",
      "TransactionList"
    ],
    "ReturnDepositResult": [
      "GeneralError",
      "InvalidIdError",
      "PaymentMethodNegativePriceError",
      "Transaction"
    ],
    "RevertPrintJobTransactionsResult": [
      "FinalizePrintJobTransactions",
      "GeneralError",
      "InvalidIdError",
      "PaymentMethodNegativePriceError"
    ],
    "Task": [
      "DocumentUpload",
      "ExamRequest"
    ],
    "TransactionResult": [
      "GeneralError",
      "Transaction"
    ],
    "UndoTransactionResult": [
      "GeneralError",
      "PaymentMethodNegativePriceError",
      "RevertInvoicePrintJobError",
      "Transaction"
    ],
    "UpdateDepositResult": [
      "Deposit",
      "GeneralError",
      "InvalidIdError",
      "StringTooLargeError"
    ],
    "UpdateDocumentDataResult": [
      "GeneralError",
      "InvalidIdError",
      "MetadataError",
      "OralExam",
      "WrittenExam"
    ],
    "UpdateDocumentFileResult": [
      "FileTooLargeError",
      "GeneralError",
      "InvalidIdError",
      "OralExam",
      "WrittenExam"
    ],
    "UpdateExaminerResult": [
      "Examiner",
      "GeneralError",
      "InvalidIdError",
      "StringTooLargeError"
    ],
    "UpdateInformationBannerResult": [
      "GeneralError",
      "InformationBanner",
      "InvalidIdError"
    ],
    "UpdateOrderResult": [
      "GeneralError",
      "InvalidIdError",
      "Order"
    ],
    "UpdateUploadDepositResult": [
      "DocumentUpload",
      "GeneralError",
      "InvalidIdError"
    ],
    "UpdateUploadStateResult": [
      "DocumentUpload",
      "GeneralError",
      "InvalidIdError"
    ],
    "UpdateUploadTagResult": [
      "DocumentUpload",
      "GeneralError",
      "InvalidIdError",
      "StringTooLargeError"
    ],
    "UpdateUserDataResult": [
      "GeneralError",
      "StringTooLargeError",
      "User"
    ],
    "UploadResult": [
      "DocumentUpload",
      "FileTooLargeError",
      "GeneralError",
      "InvalidIdError",
      "MetadataError"
    ],
    "UploadWithTagResult": [
      "DocumentUpload",
      "FileTooLargeError",
      "GeneralError",
      "InvalidIdError",
      "MetadataError",
      "StringTooLargeError"
    ],
    "ValidateExaminer": [
      "Examiner",
      "InvalidIdError"
    ],
    "ValidateLecture": [
      "InvalidIdError",
      "Lecture"
    ]
  }
};
      export default result;
    