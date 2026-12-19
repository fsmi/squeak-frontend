import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: process.env.BACKEND_URL ?? "https://api.exams.fsmi.org",
  documents: "src/**/*.(vue|ts)",
  generates: {
    "src/model/generated/": {
      preset: "client",
      plugins: [],
      config: {
        strictScalars: true,
        useTypeImports: true,
        scalars: {
          AccountingPositionId: "string",
          AuthProviderId: "string",
          BillingPointId: "string",
          Cursor: "unknown",
          CustomerId: "string",
          Date: "string",
          DateTime: "string",
          DepositId: "string",
          DocumentId: "string",
          ExaminerId: "string",
          FacultyId: "string",
          InformationBannerId: "string",
          Language: "string",
          LectureId: "string",
          Money: "number",
          OrderHistoryId: "string",
          OrderId: "string",
          PaymentMethodId: "string",
          PrinterId: "string",
          PrintJobId: "string",
          RequestId: "string",
          Semester: "string",
          TransactionId: "string",
          UUID: "string",
          Upload: "unknown",
          UploadId: "string",
          Url: "string",
          UserId: "string",
        },
      },
    },
    "src/model/generated/possibleTypes.ts": {
      plugins: ["fragment-matcher"],
      config: {
        apolloClientVersion: 3,
        deterministic: true,
      },
    },
  },
};

export default config;
