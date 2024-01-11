import { useAuth } from "@/stores/auth";

export const useViewDocument = async (document: string) => {
  const token = (await useAuth().user()).token;
  if (token === undefined) {
    return Promise.reject();
  }
  const response = await fetch(document, {
    headers: {
      "Content-Type": "application/pdf",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    return Promise.reject();
  }

  const blob = await response.blob();
  const uri = URL.createObjectURL(blob);
  window.open(uri, "_blank");
};

export const getDocumentData = async (document: string) => {
  const token = (await useAuth().user()).token;
  if (token === undefined) {
    return Promise.reject();
  }
  const response = await fetch(document, {
    headers: {
      "Content-Type": "application/pdf",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    return Promise.reject();
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
  // window.open(uri, "_blank");
};