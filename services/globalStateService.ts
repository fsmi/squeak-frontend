import { useState } from "#app";

export const useDocumentSelection = () =>
  useState<string[]>("documentSelection", () => []);
