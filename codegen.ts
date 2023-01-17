import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: "https://api.squeak-test.fsmi.uni-karlsruhe.de",
  documents: "(plugins|components|pages)/**/*.(vue|ts)",
  generates: {
    "model/generated/": {
      preset: "client",
      plugins: [],
    },
  },
};

export default config;
