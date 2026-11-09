import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: process.env.BACKEND_URL ?? "https://api.test.squeak.fsmi.org",
  documents: "src/**/*.(vue|ts)",
  generates: {
    "src/model/generated/": {
      preset: "client",
      plugins: [],
      config: {
        strictScalars: true,
        useTypeImports: true,
        scalars: {
          AuthProviderId: "string",
          AccountingPositionId: "string",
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
          OrderId: "string",
          OrderHistoryId: "string",
          PaymentMethodId: "string",
          PrinterId: "string",
          RequestId: "string",
          Semester: "string",
          TransactionId: "string",
          UUID: "string",
          Upload: "unknown",
          UploadId: "string",
          Url: "string",
        },
      },
    },
  },
};

export default config;
