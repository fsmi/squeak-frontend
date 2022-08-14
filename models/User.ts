export interface User {
  displayName: string;
  permissions: Permission[];
  username: string;
}

export interface Credentials {
  token: string;
  user: User;
}

export enum Permission {
  ACCESS_INTERNAL_DOCUMENT_DATA = "access-internal-document-data",
  QUERY_DOCUMENTS = "query-documents",
  QUERY_NON_PUBLIC_DOCUMENTS = "query-non-public-documents",
  QUERY_ORDERS = "query-orders",
  QUERY_ORDERS_BY_ID = "query-orders-by-id",
  CREATE_ORDERS = "create-orders",
  UPDATE_ORDERS = "update-orders",
  QUERY_DEPOSITS = "query-deposits",
  QUERY_DEPOSITS_BY_ID = "query-deposits-by-id",
  QUERY_UPLOADS = "query-uploads",
  QUERY_UPLOADS_BY_ID = "query-uploads-by-id",
  QUERY_PRICE = "query-price",
  CREATE_UNVALIDATED_DATA = "create-unvalidated-data",
  CREATE_DATA = "create-data",
  UPDATE_DATA = "update-data",
  VALIDATE_DATA = "validate-data",
  CREATE_UPLOADS = "create-uploads",
  UPDATE_UPLOADS = "update-uploads",
  QUERY_REQUESTS = "query-requests",
  QUERY_REQUESTS_BY_ID = "query-requests-by-id",
}
