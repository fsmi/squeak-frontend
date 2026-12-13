import {
  type AuthProviderInfo,
  type Faculty,
  Permission,
} from "@/model/generated/graphql";
import type { LogLevel } from "../stores/logging";
import type { PreferenceMetadata, Preferences } from "../stores/preferences";

export const defaultPreferences = {
  _meta: {
    // This version code is used to apply migrations to the preferences
    // e.g. to change a default value and to apply it to already existinge preferences
    version: 1,
  },
  appearance: {
    theme: "system",
    language: "de-DE",
  },
  auth: {
    defaultAuthProvider: undefined as AuthProviderInfo["id"] | undefined,
  },
  documents: {
    searchAutofocus: false,
    separateChips: true,
    languageCodeInsteadOfFlags: false,
    defaultItemsPerPage: 10 as 10 | 25 | 50 | 100,
  },
  cart: {
    billing: {
      strategy: "classic",
      clearAfterFinished: true,
    },
    forceSelection: true,
    sticky: true,
  },
  metadataAdministration: {
    automaticSubmit: false,
  },
  quickfilter: {
    enabled: true,
    shorted: true,
  },
  preorder: {
    clickableItem: true,
  },
  depositReturn: {
    linkSearchBoxes: false,
  },
  logging: {
    numberOfEntries: 200 as 100 | 200 | 500 | 1000,
    logLevel: "info" as LogLevel,
    stacktrace: {
      collect: false,
      all: false,
    },
  },
  examRequest: {
    defaultFaculty: undefined as Faculty["displayName"] | undefined,
  },
  user: {
    username: "username" as "username" | "fullName" | "firstName",
  },
  _eastereggs: {
    cheeseAsCursor: false,
    bouncyCart: false,
    documentRowsFlagsBackground: false,
  },
};
export const preferenceMetadata: PreferenceMetadata = {
  __ordering: [
    "appearance",
    "auth",
    "user",
    "documents",
    "cart",
    "preorder",
    "depositReturn",
    "metadataAdministration",
    "quickfilter",
    "examRequest",
    "logging",
  ],
  user: {
    // TODO: Change permission to also allow arbitrary () => boolean
    permission: Permission.QueryOrders,
  },
  cart: {
    forceSelection: {
      permission: Permission.PrintDocuments,
    },
    billing: {
      permission: Permission.PrintDocuments,
    },
  },
  preorder: {
    permission: Permission.QueryOrders,
  },
  depositReturn: {
    permission: Permission.ReturnDeposits,
  },
  examRequest: {
    permission: Permission.UpdateExamRequests,
  },
  metadataAdministration: {
    permission: Permission.UpdateData,
  },
  logging: {
    __ordering: ["logLevel", "numberOfEntries", "stacktrace"],
    stacktrace: {
      __ordering: ["collect", "all"],
      all: {
        depends: {
          "logging.stacktrace.collect": true,
        },
      },
    },
  },
};
export const preferenceMigrations: {
  [i: number]: (loadedPreferences: unknown, preferences: Preferences) => void;
} = {
  [1]: (loadedPreferences, preferences) => {
    preferences._eastereggs.cheeseAsCursor = false;
  },
};
