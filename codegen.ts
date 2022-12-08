import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: "https://api.squeak-test.fsmi.uni-karlsruhe.de",
  documents: "(plugins|components|pages)/**/*.(vue|ts)",
  generates: {
    "gql/generated/": {
      preset: "client",
      plugins: ["typescript-vue-apollo"],
    },
  },
};

export default config;
