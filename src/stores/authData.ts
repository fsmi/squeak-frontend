import { useLocalStorage } from "@vueuse/core";
import { DateTime, Duration } from "luxon";
import { defineStore } from "pinia";

type AuthData = {
  [nonce: string]: {
    expiresOn: string;
    data?: string;
  };
};
const NONCE_EXPIRY = Duration.fromISOTime("00:05").toObject();

export const useAuthData = defineStore("authData", () => {
  const nonceData = useLocalStorage<AuthData>(
    "authData",
    {},
    {
      mergeDefaults(storageValue) {
        const now = DateTime.now();
        for (const key in storageValue) {
          if (DateTime.fromISO(storageValue[key].expiresOn) < now) {
            delete storageValue[key];
          }
        }
        return storageValue;
      },
    },
  );

  function generateNonce(length: number = 16) {
    const bytes = crypto.getRandomValues(new Uint8Array(length));
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");
  }

  function isNonceStored(nonce: string): boolean {
    const entry = nonceData.value[nonce];
    return !!entry && DateTime.fromISO(entry.expiresOn) >= DateTime.now();
  }

  function storeNonceData(nonce: string, data?: string) {
    nonceData.value[nonce] = {
      expiresOn: DateTime.now().plus(NONCE_EXPIRY).toISO(),
      data,
    };
  }

  function getNonceData(nonce: string): string | undefined {
    const entry = nonceData.value[nonce];
    if (
      entry === undefined ||
      DateTime.fromISO(entry.expiresOn) < DateTime.now()
    ) {
      return undefined;
    }
    return entry.data;
  }

  const actions = {
    generateNonce,
    storeNonceData,
    getNonceData,
    isNonceStored,
  };

  return { ...actions };
});
