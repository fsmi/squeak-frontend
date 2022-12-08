import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: "https://api.squeak-test.fsmi.uni-karlsruhe.de",
  documents: "components/**/*.vue",
  generates: {
    "gql/generated/": {
      preset: "client",
      plugins: [],
    },
  },
};

export default config;
