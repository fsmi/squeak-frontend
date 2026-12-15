 
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** format: opaque string representation */
  AccountingPositionId: { input: string; output: string; }
  /** format: clear */
  AuthProviderId: { input: string; output: string; }
  /** format: opaque string representation */
  BillingPointId: { input: string; output: string; }
  /** format: opaque */
  Cursor: { input: unknown; output: unknown; }
  /** Date (isoformat) */
  Date: { input: string; output: string; }
  /** Date with time (isoformat) */
  DateTime: { input: string; output: string; }
  /** format: opaque string representation */
  DepositId: { input: string; output: string; }
  /** format: opaque string representation */
  DocumentId: { input: string; output: string; }
  /** format: opaque string representation */
  ExaminerId: { input: string; output: string; }
  /** format: opaque string representation */
  FacultyId: { input: string; output: string; }
  /** format: opaque string representation */
  InformationBannerId: { input: string; output: string; }
  /** format: normalized language tag */
  Language: { input: string; output: string; }
  /** format: opaque string representation */
  LectureId: { input: string; output: string; }
  /**
   * format: Int (signed)
   * unit: Thousandth of a minor currency unit
   */
  Money: { input: number; output: number; }
  /** format: opaque string representation */
  OrderHistoryId: { input: string; output: string; }
  /** format: opaque string representation */
  OrderId: { input: string; output: string; }
  /** format: opaque string representation */
  PaymentMethodId: { input: string; output: string; }
  /** format: opaque string representation */
  PreparedUndoTransactionId: { input: string; output: string; }
  /** format: opaque string representation */
  PrintJobId: { input: string; output: string; }
  /** format: opaque string representation */
  PrinterId: { input: string; output: string; }
  /** format: opaque string representation */
  RequestId: { input: string; output: string; }
  /** format: (WS|SS) ?(\d{2}|\d{4}) */
  Semester: { input: string; output: string; }
  /** format: opaque string representation */
  TransactionId: { input: string; output: string; }
  UUID: { input: string; output: string; }
  /** Represents a file upload. */
  Upload: { input: unknown; output: unknown; }
  /** format: opaque string representation */
  UploadId: { input: string; output: string; }
  /** format: RFC 3986 URL */
  Url: { input: string; output: string; }
  /** format: opaque string representation */
  UserId: { input: string; output: string; }
};

export type AccountingPosition = {
  __typename?: 'AccountingPosition';
  /** All billing points of this accounting position (newest first). */
  billingPoints: Array<BillingPoint>;
  id: Scalars['AccountingPositionId']['output'];
  name: Scalars['String']['output'];
};

export type Actor = {
  __typename?: 'Actor';
  permissions: Array<Permission>;
  provider?: Maybe<Scalars['String']['output']>;
  user?: Maybe<User>;
};

export type ArchiveExamRequestResult = ExamRequest | GeneralError | InvalidIdError;

export type AssignUserToExamRequestResult = ExamRequest | GeneralError | InvalidIdError;

export type AssignUserToUploadResult = DocumentUpload | GeneralError | InvalidIdError;

export enum AuthFlowTypes {
  Oidc = 'OIDC',
  Password = 'PASSWORD'
}

export type AuthProviderInfo = {
  __typename?: 'AuthProviderInfo';
  flowType: AuthFlowTypes;
  id: Scalars['AuthProviderId']['output'];
};

/**
 * Represents a point in time where the accounting of a specific accounting
 * position is done. Each billing point is associated to transactions of this
 * accounting position, starting with the previous billing point.
 */
export type BillingPoint = {
  __typename?: 'BillingPoint';
  id: Scalars['BillingPointId']['output'];
  timestamp: Scalars['DateTime']['output'];
};

export type CancelPrintJobResult = GeneralError | InvalidIdError;

export type Config = {
  __typename?: 'Config';
  currency: CurrencyConfig;
  documents: DocumentsConfig;
  price: PriceConfig;
  printers: Array<Printer>;
  siteName: Scalars['String']['output'];
};

export type CreateBillingPointResult = BillingPoint | InvalidIdError;

export type CreateDepositResult = GeneralError | InvalidIdError | StringTooLargeError | Transaction;

/** Note that it is possible here to use `... on Document`. */
export type CreateDocumentResult = FileTooLargeError | GeneralError | InvalidIdError | MetadataError | OralExam | WrittenExam;

export type CreateExamRequestResult = ExamRequest | FileTooLargeError | GeneralError | InvalidIdError | MetadataError;

export type CreateExaminerResult = Examiner | GeneralError | StringTooLargeError;

export type CreateInformationBannerResult = GeneralError | InformationBanner | InvalidIdError;

export type CreateOrderResult = GeneralError | InvalidIdError | Order | StringTooLargeError;

export type CreatePreviewResult = FileTooLargeError | GeneralError | InvalidIdError | MetadataError | Preview;

export type Credentials = {
  __typename?: 'Credentials';
  permissions: Array<Permission>;
  provider: Scalars['String']['output'];
  token: Scalars['String']['output'];
  user: User;
};

export type CurrencyConfig = {
  __typename?: 'CurrencyConfig';
  code: Scalars['String']['output'];
  minorDigits: Scalars['Int']['output'];
  symbol: Scalars['String']['output'];
};

/** Different kinds of data that can be referenced in the API. */
export enum DataKind {
  AccountingPosition = 'ACCOUNTING_POSITION',
  BillingPoint = 'BILLING_POINT',
  Deposit = 'DEPOSIT',
  Document = 'DOCUMENT',
  Examiner = 'EXAMINER',
  ExamRequest = 'EXAM_REQUEST',
  Faculty = 'FACULTY',
  InformationBanner = 'INFORMATION_BANNER',
  Lecture = 'LECTURE',
  Order = 'ORDER',
  PaymentMethod = 'PAYMENT_METHOD',
  Printer = 'PRINTER',
  PrintJob = 'PRINT_JOB',
  Upload = 'UPLOAD',
  User = 'USER'
}

export type DeleteBillingPointResult = BillingPoint | InvalidIdError;

/** Note that it is possible here to use `... on Document`. */
export type DeleteDocumentResult = GeneralError | InvalidIdError | OralExam | WrittenExam;

export type DeleteExamRequestResult = ExamRequest | GeneralError | InvalidIdError;

export type DeleteExaminerResult = Examiner | GeneralError | InvalidIdError;

export type DeleteInformationBannerResult = InformationBanner | InvalidIdError;

export type DeleteLectureResult = GeneralError | InvalidIdError | Lecture;

export type DeleteOrderResult = InvalidIdError | Order;

export type DeleteOwnOrderResult = GeneralError | InvalidIdError | Order;

export type DeleteUploadResult = DocumentUpload | GeneralError | InvalidIdError;

/** A deposit entry for oral exams. */
export type Deposit = {
  __typename?: 'Deposit';
  comment?: Maybe<Scalars['String']['output']>;
  created: Scalars['DateTime']['output'];
  id: Scalars['DepositId']['output'];
  lectures: Array<Lecture>;
  /** The identifier that is entered by the user. */
  tag: Scalars['String']['output'];
  value: Scalars['Money']['output'];
};

/** The result of a deposit confiscation. */
export type DepositConfiscationResult = {
  __typename?: 'DepositConfiscationResult';
  /** Total net value of the confiscation. */
  netValue: Scalars['Money']['output'];
  /** Total number of confiscated deposits. */
  numberOfDeposits: Scalars['Int']['output'];
  /**
   * Taxes that were applied to this confiscation as tenth percent
   * (e.g. 70 = 7%).
   */
  taxes: Scalars['Int']['output'];
  /** Total (gross/brutto) value of confiscated deposits. */
  value: Scalars['Money']['output'];
};

export type DepositCursor = {
  __typename?: 'DepositCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<Deposit>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for deposits. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 */
export type DepositFilter = {
  createdAfter?: InputMaybe<Scalars['DateTime']['input']>;
  createdBefore?: InputMaybe<Scalars['DateTime']['input']>;
  /** Any deposit where one of its lectures is in this list. */
  lectureIds?: InputMaybe<Array<Scalars['LectureId']['input']>>;
  /** Any deposit where the tag matches the given pattern. */
  tag?: InputMaybe<Scalars['String']['input']>;
};

export type DepositInput = {
  comment?: InputMaybe<Scalars['String']['input']>;
  lectureIds: Array<Scalars['LectureId']['input']>;
  tag: Scalars['String']['input'];
};

export type DepositUpdateInput = {
  comment?: InputMaybe<StringUpdateInput>;
  lectureIds?: InputMaybe<Array<Scalars['LectureId']['input']>>;
  tag?: InputMaybe<Scalars['String']['input']>;
};

/**
 * Documents are the central data type of Squeak.
 *
 * A documents usually corresponds to an exam. An exam has an associated date,
 * semester, faculty, examiner(s) and lecture (in some cases, an exam can
 * even belong to multiple lectures). Apart from that, each document has
 * additional associated data (see the respective field documentation).
 *
 * Documents are associated to a file which must be a valid PDF file.
 * For public documents, it is required that a file is present and that all
 * examiners and lectures are validated.
 */
export type Document = {
  date: Scalars['Date']['output'];
  /** Whether the file is publicly downloadable without permissions. */
  downloadable: Scalars['Boolean']['output'];
  examiners: Array<Examiner>;
  faculty: Faculty;
  /**
   * Link to associated PDF file (might not exist yet).
   *
   * The file is also null if the document is not downloadable and
   * the user doesn't have special permissions to download it.
   *
   * Note that when accessing the link, the client must include the same
   * authentication header as for GQL endpoints in order to gain access to
   * non-downloadable files.
   */
  file?: Maybe<Scalars['Url']['output']>;
  id: Scalars['DocumentId']['output'];
  internalComment?: Maybe<Scalars['String']['output']>;
  languages: Array<Scalars['Language']['output']>;
  /**
   * Timestamp of last change to the associated file
   * (or the creation of the document, if no file exists).
   */
  lastUpdated: Scalars['DateTime']['output'];
  lectures: Array<Lecture>;
  /**
   * Metadata of the document. Corresponds to the metadata definition for
   * this document type in config.documents.
   *
   * Note: It is possible that legacy documents have no metadata at all.
   */
  metadata: Array<MetadataPair>;
  /** Number of pages of associated file. */
  numPages?: Maybe<Scalars['Int']['output']>;
  /**
   * Link to the original PDF file (i.e., before processing).
   *
   * Note that when accessing the link, the client must include the same
   * authentication header as for GQL endpoints.
   */
  originalFile?: Maybe<Scalars['Url']['output']>;
  /**
   * If not public, the object is only accessible by
   * users with the necessary permissions.
   */
  public: Scalars['Boolean']['output'];
  publicComment?: Maybe<Scalars['String']['output']>;
  publishedOn?: Maybe<Scalars['Date']['output']>;
  /** Rating for student-created documents. */
  rating: Rating;
  semester: Scalars['Semester']['output'];
  type: DocumentType;
  /**
   * True if all associated lectures and examiners are validated. A
   * document must be validated before it can be published.
   */
  validated: Scalars['Boolean']['output'];
};

export type DocumentCursor = {
  __typename?: 'DocumentCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<Document>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for documents. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 *
 * Note that time/date ranges are inclusive.
 */
export type DocumentFilter = {
  documentType?: InputMaybe<Array<DocumentType>>;
  /** Whether the file is publicly downloadable without permissions. */
  downloadable?: InputMaybe<Scalars['Boolean']['input']>;
  examAfter?: InputMaybe<Scalars['Date']['input']>;
  examBefore?: InputMaybe<Scalars['Date']['input']>;
  /** Any document where one of its examiners is in this list. */
  examinerIds?: InputMaybe<Array<Scalars['ExaminerId']['input']>>;
  faculty?: InputMaybe<Scalars['FacultyId']['input']>;
  id?: InputMaybe<Scalars['DocumentId']['input']>;
  languages?: InputMaybe<Array<Scalars['Language']['input']>>;
  /** Any document where one of its lectures is in this list. */
  lectureIds?: InputMaybe<Array<Scalars['LectureId']['input']>>;
  /**
   * Compares the metadata for the specified key. Note that an error is
   * raised if the provided value is invalid (invalid key or invalid type).
   *
   * Only applied to document types that support the specified key.
   * Documents with correct type but without the key are excluded.
   */
  metadataEqual?: InputMaybe<MetadataInputPair>;
  /**
   * Only applicable to metadata of type: String, Int, Float or Date
   * (see metadataEqual)
   */
  metadataGreaterEqual?: InputMaybe<MetadataInputPair>;
  /** Any document where this metadata key is present. */
  metadataHasKey?: InputMaybe<Scalars['String']['input']>;
  /**
   * Only applicable to metadata of type: String, Int, Float or Date
   * (see metadataEqual)
   */
  metadataLessEqual?: InputMaybe<MetadataInputPair>;
  /** Any document where this metadata key is not present. */
  metadataMissesKey?: InputMaybe<Scalars['String']['input']>;
  /** Whether the document is publicly visible. */
  public?: InputMaybe<Scalars['Boolean']['input']>;
  publishedAfter?: InputMaybe<Scalars['Date']['input']>;
  publishedBefore?: InputMaybe<Scalars['Date']['input']>;
  rating?: InputMaybe<Array<Rating>>;
  /** Only applied to documents with an associated exam request. */
  requestState?: InputMaybe<Array<RequestState>>;
  semesterAfter?: InputMaybe<Scalars['Semester']['input']>;
  semesterBefore?: InputMaybe<Scalars['Semester']['input']>;
  /**
   * Full text search for documents that contain the provided string. The
   * search includes date, semester, public comments and all metadata.
   */
  textSearch?: InputMaybe<Scalars['String']['input']>;
  /** Only applied to documents with an associated upload. */
  uploadState?: InputMaybe<Array<UploadState>>;
  /** Applied to WrittenExams only. */
  writtenSolutionType?: InputMaybe<Array<SolutionType>>;
};

/**
 * A list of document Ids. Needed for endpoints that return either multiple
 * DocumentIds or an error, as lists can not be used directly in GQL unions.
 */
export type DocumentIdList = {
  __typename?: 'DocumentIdList';
  documentIds: Array<Scalars['DocumentId']['output']>;
};

/**
 * Input for creating documents.
 * The writtenExamData field must be present if and only if the type is a
 * written exam.
 */
export type DocumentInput = {
  date: Scalars['Date']['input'];
  downloadable: Scalars['Boolean']['input'];
  examinerIds: Array<Scalars['ExaminerId']['input']>;
  internalComment?: InputMaybe<Scalars['String']['input']>;
  languages: Array<Scalars['Language']['input']>;
  lectureIds: Array<Scalars['LectureId']['input']>;
  metadata?: InputMaybe<Array<MetadataInputPair>>;
  public: Scalars['Boolean']['input'];
  publicComment?: InputMaybe<Scalars['String']['input']>;
  rating: Rating;
  semester: Scalars['Semester']['input'];
  type: DocumentType;
  writtenExamData?: InputMaybe<WrittenExamData>;
};

/** Union of possible values of WrittenExamType and OralExamType. */
export enum DocumentType {
  OralExam = 'ORAL_EXAM',
  OralReexam = 'ORAL_REEXAM',
  WrittenExam = 'WRITTEN_EXAM',
  WrittenMock = 'WRITTEN_MOCK',
  WrittenTranscript = 'WRITTEN_TRANSCRIPT'
}

/**
 * Input for updating documents.
 * Values that are null are not updated. The writtenExamData field can be
 * used if and only if the type of the document is a written exam.
 */
export type DocumentUpdateInput = {
  date?: InputMaybe<Scalars['Date']['input']>;
  /**
   * If true, any already existing metadata is deleted when applying the
   * update. Otherwise, only specified keys are updated (default: false).
   */
  deleteOldMetadata?: InputMaybe<Scalars['Boolean']['input']>;
  downloadable?: InputMaybe<Scalars['Boolean']['input']>;
  examinerIds?: InputMaybe<Array<Scalars['ExaminerId']['input']>>;
  internalComment?: InputMaybe<StringUpdateInput>;
  languages?: InputMaybe<Array<Scalars['Language']['input']>>;
  lectureIds?: InputMaybe<Array<Scalars['LectureId']['input']>>;
  metadata?: InputMaybe<Array<MetadataInputPair>>;
  public?: InputMaybe<Scalars['Boolean']['input']>;
  publicComment?: InputMaybe<StringUpdateInput>;
  rating?: InputMaybe<Rating>;
  semester?: InputMaybe<Scalars['Semester']['input']>;
  type?: InputMaybe<DocumentType>;
  writtenExamData?: InputMaybe<WrittenExamData>;
};

/**
 * A document that is uploaded by a user (e.g. a transcript of an oral exam).
 * The quality of uploads should be checked before accepting them, which is
 * represented by the "state" field that allows to either accept or reject an
 * upload.
 *
 * Note: It is guaranteed that the associated document of an upload always
 * has a non-null file (assuming the correct permissions).
 */
export type DocumentUpload = Task & {
  __typename?: 'DocumentUpload';
  /** The user this task is assigned to (if any). */
  assignedUser?: Maybe<UserData>;
  created: Scalars['DateTime']['output'];
  /**
   * The associated deposit, or null if none is specified.
   *
   * This is intended to be set by the creator of the upload, and thus can
   * be expected to be the correct deposit for this upload.
   */
  deposit?: Maybe<Deposit>;
  /** True if a deposit might be returned for this upload. */
  depositAvailable: Scalars['Boolean']['output'];
  document: Document;
  id: Scalars['UploadId']['output'];
  /** APPROVED and REJECTED are considered finished. */
  isFinished: Scalars['Boolean']['output'];
  /** True if a reward may be paid out for this upload. */
  rewardAvailable: Scalars['Boolean']['output'];
  rewardValue: Scalars['Money']['output'];
  state: UploadState;
  /**
   * The identifier that is entered by the user,
   * or null if the upload is anonymous.
   */
  tag?: Maybe<Scalars['String']['output']>;
  taskType: TaskType;
};

export type DocumentsConfig = {
  __typename?: 'DocumentsConfig';
  /** Document types that are allowed for exam requests. */
  allowedExamRequestTypes: Array<DocumentType>;
  /** Languages that are allowed for documents. */
  allowedLanguages: Array<Scalars['Language']['output']>;
  /** Document types that are allowed for uploads. */
  allowedUploadTypes: Array<DocumentType>;
  /**
   * The metadata definition for the specified document type (empty list if
   * no metadata is supported).
   *
   * The definition is a list of key-value pairs, where some keys may be
   * optional. For a document of this type, a value must be provided for
   * each of the required keys (except if opt-out is allowed).
   *
   * Note: The types of the keys are only represented as strings and not
   * really intended for dynamic interpretation. Instead, it is expected
   * that clients either configure or hardcode which input is required for
   * which key (based on this endpoint).
   *
   * See also: MetaDefinition, MetadataInput.
   */
  metadataDefinition: Array<MetaDefinition>;
  /**
   * If true, it is allowed to create documents without any metadata
   * although there are required metadata keys for the document type.
   */
  metadataOptOutAllowed: Scalars['Boolean']['output'];
};


export type DocumentsConfigMetadataDefinitionArgs = {
  documentType: DocumentType;
};

/**
 * Common interface for all error types in the GQL API. Usually, mutations
 * return an union of all possible errors for the endpoint, where each error
 * implements this interface. The `errorCode` field is used to specify the
 * exact kind of error that occurred. Additionally, a message is provided
 * that describes the error. Generally, clients should map the error code to
 * a client-defined message they want to display to the user. However,
 * the provided message can be used as a fallback in case the client does not
 * know the error code.
 *
 * Important note for clients:
 * This interface allows to add a catch-all when querying the return value of
 * a mutation, by adding "... on Error { ... }" to the query. Because the set
 * of possible errors might change in the future, it is recommandable to do
 * this for all queries (instead of e.g. querying `GeneralError`).
 */
export type Error = {
  errorCode: Scalars['String']['output'];
  msg: Scalars['String']['output'];
};

/**
 * A request for an exam (e.g. towards the examiner). The state is used to
 * track the progress from the initial request until publication.
 *
 * Contains the requested document. Depending on the state of the request,
 * the file of the document might be null.
 */
export type ExamRequest = Task & {
  __typename?: 'ExamRequest';
  archived: Scalars['Boolean']['output'];
  /** The user this task is assigned to (if any). */
  assignedUser?: Maybe<UserData>;
  created: Scalars['DateTime']['output'];
  document: Document;
  id: Scalars['RequestId']['output'];
  /** DONE and REJECTED are considered finished. */
  isFinished: Scalars['Boolean']['output'];
  state: RequestState;
  taskType: TaskType;
};

export type ExamRequestCursor = {
  __typename?: 'ExamRequestCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<ExamRequest>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for exam requests. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 *
 * It is possible to filter by document data via the according field.
 */
export type ExamRequestFilter = {
  archived?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * Any upload where the assigned user is contained in the provided list.
   * Use a null entry to match unassigned uploads.
   */
  assignedUser?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAfter?: InputMaybe<Scalars['DateTime']['input']>;
  createdBefore?: InputMaybe<Scalars['DateTime']['input']>;
  /** Applies the filter to the associated document of the exam request. */
  document?: InputMaybe<DocumentFilter>;
  state?: InputMaybe<Array<RequestState>>;
};

export type Examiner = {
  __typename?: 'Examiner';
  /** Combines prename, surname and institute (if available). */
  displayName: Scalars['String']['output'];
  id: Scalars['ExaminerId']['output'];
  institute?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  prename?: Maybe<Scalars['String']['output']>;
  validated: Scalars['Boolean']['output'];
};

export type ExaminerInput = {
  institute?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  prename?: InputMaybe<Scalars['String']['input']>;
};

/** Values that are null are not updated. */
export type ExaminerUpdateInput = {
  institute?: InputMaybe<StringUpdateInput>;
  name?: InputMaybe<Scalars['String']['input']>;
  prename?: InputMaybe<StringUpdateInput>;
};

/** Represents the faculty where a lecture is located. */
export type Faculty = {
  __typename?: 'Faculty';
  displayName: Scalars['String']['output'];
  id: Scalars['FacultyId']['output'];
};

/** The uploaded file is too large and thus rejected by the server. */
export type FileTooLargeError = Error & {
  __typename?: 'FileTooLargeError';
  errorCode: Scalars['String']['output'];
  /** Maximum allowed file size in kilobytes. */
  maximumFileSize: Scalars['Int']['output'];
  msg: Scalars['String']['output'];
};

export type FinalizePrintJobResult = GeneralError | InvalidIdError | TransactionAbortedError | TransactionList;

export type FinalizePrintJobTransactions = {
  __typename?: 'FinalizePrintJobTransactions';
  /**
   * Whether the previously created invoice could be reverted or
   * a new one was used to finalize the undo transactions.
   */
  invoiceReverted: Scalars['Boolean']['output'];
  transactions: Array<Transaction>;
};

export type FinalizePrintJobTransactionsResult = FinalizePrintJobTransactions | GeneralError | InvalidIdError | PaymentMethodNegativePriceError;

/** General error without specific fields. */
export type GeneralError = Error & {
  __typename?: 'GeneralError';
  errorCode: Scalars['String']['output'];
  msg: Scalars['String']['output'];
};

export type InformationBanner = {
  __typename?: 'InformationBanner';
  creationTime: Scalars['DateTime']['output'];
  endTime?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['InformationBannerId']['output'];
  startTime: Scalars['DateTime']['output'];
  /** The texts and translations of the information banner. */
  texts: Array<InformationBannerText>;
  type: InformationBannerType;
  visibleAfter?: Maybe<Scalars['DateTime']['output']>;
};

export type InformationBannerCursor = {
  __typename?: 'InformationBannerCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<InformationBanner>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for information banners. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 */
export type InformationBannerFilter = {
  endsAfter?: InputMaybe<Scalars['DateTime']['input']>;
  endsBefore?: InputMaybe<Scalars['DateTime']['input']>;
  startsAfter?: InputMaybe<Scalars['DateTime']['input']>;
  startsBefore?: InputMaybe<Scalars['DateTime']['input']>;
};

export type InformationBannerText = {
  __typename?: 'InformationBannerText';
  languageCode: Scalars['String']['output'];
  text?: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
};

export type InformationBannerTextInput = {
  languageCode: Scalars['String']['input'];
  text?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

/** Describes what kind of information is presented by the information banner and how it should be displayed. */
export enum InformationBannerType {
  /** Information Banner has an important message which should be highly visible. */
  Alert = 'ALERT',
  /** Information Banner has normal a normal message. */
  Info = 'INFO',
  /** Information Banner has a message regarding site maintenance and should be as high visible as possible. */
  Maintenance = 'MAINTENANCE'
}

/** This error occurs if a provided UUID is not known to the server. */
export type InvalidIdError = Error & {
  __typename?: 'InvalidIdError';
  /**
   * Describes the kind of data referenced by the invalid UUID
   * (e.g. a document).
   */
  dataKind: DataKind;
  errorCode: Scalars['String']['output'];
  /** The offending UUID. */
  invalidId: Scalars['UUID']['output'];
  msg: Scalars['String']['output'];
};

export type KeyValueInput = {
  key: Scalars['String']['input'];
  value: Scalars['String']['input'];
};

export type KeyValuePair = {
  __typename?: 'KeyValuePair';
  key: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

/**
 * Lecture to which an exam belongs.
 *
 * A lecture can have multiple aliases (to simplify searching for it)
 * and a comment that is shown publicly for this lecture.
 */
export type Lecture = {
  __typename?: 'Lecture';
  aliases: Array<Scalars['String']['output']>;
  /**
   * Returns all document types for which a reward is currently available
   * for this lecture.
   */
  availableRewards: Array<RewardCategory>;
  comment?: Maybe<Scalars['String']['output']>;
  displayName: Scalars['String']['output'];
  faculty: Faculty;
  id: Scalars['LectureId']['output'];
  validated: Scalars['Boolean']['output'];
};

export type LectureInput = {
  comment?: InputMaybe<Scalars['String']['input']>;
  facultyId: Scalars['FacultyId']['input'];
  name: Scalars['String']['input'];
};

export type LectureResult = GeneralError | InvalidIdError | Lecture | StringTooLargeError;

/** Values that are null are not updated. */
export type LectureUpdateInput = {
  comment?: InputMaybe<StringUpdateInput>;
  facultyId?: InputMaybe<Scalars['FacultyId']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
};

export type LoginResult = Credentials | GeneralError;

export type MarkPrintJobFinishedResult = GeneralError | InvalidIdError;

export type MergeExaminersResult = Examiner | GeneralError | InvalidIdError;

export type MergeLecturesResult = GeneralError | InvalidIdError | Lecture;

/** Metadata is defined as pairs of keys and associated metadata values. */
export type MetaDefinition = {
  __typename?: 'MetaDefinition';
  /**
   * Description of the meaning of this metadatum. Can be used as
   * placeholder in the UI if the client has no own description text.
   */
  description: Scalars['String']['output'];
  key: Scalars['String']['output'];
  /** If true, no value needs to be provided for this key. */
  optional: Scalars['Boolean']['output'];
  /**
   * Whether comparisons on this metadatum are supported.
   *
   * More precisely, if true, the fields `metadataLessEqual` and
   * `metadataGreaterEqual` of `DocumentFilter` can be used with this key.
   */
  supportsComparison: Scalars['Boolean']['output'];
  /**
   * The type of values associated to this key. Represented as string with a
   * similar syntax as the GraphQL type system uses.
   *
   * However, types never allow null, and lists and strings may not be empty
   * (an empty list/string is considered as if the value is not present).
   * Also, tuples are supported, e.g. (String, Int).
   */
  type: Scalars['String']['output'];
};

/** A metadata value. */
export type Metadata = {
  /** Returns a JSON representation of the metadata. */
  json: Scalars['String']['output'];
};

export type MetadataBoolean = Metadata & {
  __typename?: 'MetadataBoolean';
  boolean: Scalars['Boolean']['output'];
  /** Returns a JSON representation of the metadata. */
  json: Scalars['String']['output'];
};

export type MetadataDate = Metadata & {
  __typename?: 'MetadataDate';
  date: Scalars['Date']['output'];
  /** Returns a JSON representation of the metadata. */
  json: Scalars['String']['output'];
};

/** Error that indicates invalid metadata input. */
export type MetadataError = Error & {
  __typename?: 'MetadataError';
  errorCode: Scalars['String']['output'];
  /** Only present if it makes sense for the specific error. */
  expectedType?: Maybe<Scalars['String']['output']>;
  /** The erroneous key. */
  key: Scalars['String']['output'];
  msg: Scalars['String']['output'];
};

export type MetadataFloat = Metadata & {
  __typename?: 'MetadataFloat';
  float: Scalars['Float']['output'];
  /** Returns a JSON representation of the metadata. */
  json: Scalars['String']['output'];
};

/**
 * Metadata input value. Exactly one field must be non-null.
 *
 * A metadata input value must always correspond to type that is defined for
 * this key (see config.documents). The list field is used to represent both
 * lists and tuples.
 *
 * Note that empty strings/empty lists are considered as if no value was
 * provided (i.e. they can be used instead of null for optional values, but
 * empty strings/lists within another list cause a type error).
 */
export type MetadataInput = {
  boolean?: InputMaybe<Scalars['Boolean']['input']>;
  date?: InputMaybe<Scalars['Date']['input']>;
  float?: InputMaybe<Scalars['Float']['input']>;
  int?: InputMaybe<Scalars['Int']['input']>;
  list?: InputMaybe<Array<MetadataInput>>;
  semester?: InputMaybe<Scalars['Semester']['input']>;
  string?: InputMaybe<Scalars['String']['input']>;
};

export type MetadataInputPair = {
  key: Scalars['String']['input'];
  value: MetadataInput;
};

export type MetadataInt = Metadata & {
  __typename?: 'MetadataInt';
  int: Scalars['Int']['output'];
  /** Returns a JSON representation of the metadata. */
  json: Scalars['String']['output'];
};

export type MetadataList = Metadata & {
  __typename?: 'MetadataList';
  /** Returns a JSON representation of the metadata. */
  json: Scalars['String']['output'];
  values: Array<Metadata>;
};

export type MetadataPair = {
  __typename?: 'MetadataPair';
  key: Scalars['String']['output'];
  type: Scalars['String']['output'];
  value: Metadata;
};

export type MetadataSemester = Metadata & {
  __typename?: 'MetadataSemester';
  /** Returns a JSON representation of the metadata. */
  json: Scalars['String']['output'];
  semester: Scalars['Semester']['output'];
};

export type MetadataString = Metadata & {
  __typename?: 'MetadataString';
  /** Returns a JSON representation of the metadata. */
  json: Scalars['String']['output'];
  string: Scalars['String']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  /**
   * Updates the archived status of the specified exam requests.
   *
   * Returns the archived exam request or an according error.
   *
   * Possible errors:
   *   INVALID_ID
   */
  archiveExamRequest: ArchiveExamRequestResult;
  /**
   * Assigns the specified user to the exam request or unassigns the current
   * user (if `identifier` is null). Note that the identifier must match a
   * registered user or an error is raised.
   *
   * Returns the updated exam request or an according error.
   *
   * Possible errors:
   *   INVALID_ID, INVALID_CREDENTIALS
   */
  assignUserToExamRequest: AssignUserToExamRequestResult;
  /**
   * Assigns the specified user to the upload or unassigns the current user
   * (if `identifier` is null). Note that the identifier must match a registered
   * user or an error is raised.
   *
   * Returns the updated upload or an according error.
   *
   * Possible errors:
   *   INVALID_ID, INVALID_CREDENTIALS
   */
  assignUserToUpload: AssignUserToUploadResult;
  /**
   * Attempt to cancel a print job currently present.
   * The return will indicate whether the job was successfully cancelled or not.
   *
   * Note: As in general with print jobs, the client is required to query the result of the print job successfully.
   * Otherwise the user may be prohipited from creating another print job.
   *
   * Possible errors:
   *   EMPTY_TAG, NO_LECTURE_PROVIDED, INVALID_ID, DUPLICATE_ID, REWARD_INVALID,
   *   DEPOSIT_RETURN_INVALID, UPLOAD_DEPOSIT_MISMATCH, INVALID_MONETARY_VALUE,
   *   STRING_TOO_LARGE, ACCOUNTING_POSITION_NOT_AVAILABLE,
   *   PAYMENT_METHOD_NOT_AVAILABLE, PAYMENT_METHOD_NEGATIVE_PRICE, INCORRECT_PRICE,
   *   FILE_DOES_NOT_EXIST, PRINTER_UNAVAILABLE, CASH_REGISTER_UNAVAILABLE,
   *   CASH_REGISTER_FAIL, CRITICAL_PRINTING_ERROR, PRINT_JOB_FORBIDDEN
   */
  cancelPrintDocumentsJob?: Maybe<CancelPrintJobResult>;
  /**
   * Performs a deposit confiscation, i.e., deletes all deposits that are
   * older than the given threshold (the value transfers into equity). If no
   * threshold is specified, the configured default is used.
   *
   * As long as `commit` is set to false, nothing is deleted and only the
   * result is calculated.
   *
   * Note that the endpoint requires `MODIFY_FINANCE_DATA` permissions to
   * actually perform the deletion.
   *
   * Returns a summary of the confiscation.
   */
  confiscateDeposits: DepositConfiscationResult;
  /**
   * Creates a new billing point for the specified accounting position.
   * Optionally, a timestamp can be specified instead of using the current
   * time (this should not be necessary in most cases).
   *
   * Returns the new billing point or an according error.
   *
   * Possible errors:
   *   INVALID_ID
   */
  createBillingPoint: CreateBillingPointResult;
  /**
   * Creates a new deposit. At least one associated lecture must be
   * provided. Optionally, the associated order and a comment can be
   * specified. Also, an according monetary transaction is recorded.
   *
   * Note that this endpoint is not intended to be used in regular
   * operation. The intention is to allow creating a deposit that was
   * missing from the original print request.
   *
   * Returns the new transaction or an according error.
   *
   * Possible errors:
   *   EMPTY_TAG, NO_LECTURE_PROVIDED, INVALID_ID, DUPLICATE_ID, STRING_TOO_LARGE,
   *   PAYMENT_METHOD_NOT_AVAILABLE, CASH_REGISTER_UNAVAILABLE, CASH_REGISTER_FAIL
   */
  createDeposit: CreateDepositResult;
  /**
   * Creates a new document with the provided data and file (or no file).
   * In the data, at least one lecture and at least one examiner must be
   * provided. For public documents, the lectures and examiners must be
   * validated and a file must be present. The file must be a valid PDF.
   * Metadata must be provided as specified for the document type.
   *
   * Returns the created document or an according error.
   *
   * Possible errors:
   *   NO_LECTURE_PROVIDED, NO_EXAMINER_PROVIDED, INVALID_ID, LECTURE_NOT_VALIDATED,
   *   EXAMINER_NOT_VALIDATED, DUPLICATE_ID, FILE_TOO_LARGE, PDF_PROCESSING,
   *   INVALID_DOCUMENT_DATA, INVALID_LANGUAGE, NO_FILE_AVAILABLE,
   *   METADATA_MISSING_KEY, METADATA_INVALID_KEY, METADATA_TYPE_ERROR,
   *   METADATA_TOO_LARGE
   */
  createDocument: CreateDocumentResult;
  /**
   * Creates a new exam request with the provided data and file (or no
   * file). In the data, at least one lecture and at least one examiner must
   * be provided. For public documents, the lectures and examiners must be
   * validated and a file must be present. The file must be a valid PDF.
   * Further, the server might restrict which document types are allowed for
   * exam requests (see config.documents).
   *
   * Returns the created exam request or an according error.
   *
   * Possible errors:
   *   NO_LECTURE_PROVIDED, NO_EXAMINER_PROVIDED, INVALID_ID, LECTURE_NOT_VALIDATED,
   *   EXAMINER_NOT_VALIDATED, DUPLICATE_ID, FILE_TOO_LARGE, PDF_PROCESSING,
   *   INVALID_DOCUMENT_DATA, NO_FILE_AVAILABLE, INVALID_TYPE_FOR_EXAM_REQUEST,
   *   INVALID_LANGUAGE, METADATA_MISSING_KEY, METADATA_INVALID_KEY,
   *   METADATA_TYPE_ERROR, METADATA_TOO_LARGE
   */
  createExamRequest: CreateExamRequestResult;
  /**
   * Creates a new examiner. The name may not be empty and the combination
   * of prename, name and institute must be unique.
   *
   * Returns the created examiner or an according error.
   *
   * Possible errors:
   *   EMPTY_NAME, STRING_TOO_LARGE, DUPLICATE_NAME
   */
  createExaminer: CreateExaminerResult;
  /**
   * Creates an information banner starting and optionally ending at the specified timestamps with the provided text.
   *
   * Returns the newly created information banner or an accoding error.
   */
  createInformationBanner: CreateInformationBannerResult;
  /**
   * Creates a new lecture. A valid faculty id must be provided. The name
   * may not be empty and must be different to already existing lectures.
   *
   * Returns the created lecture or an according error.
   *
   * Possible errors:
   *   EMPTY_NAME, STRING_TOO_LARGE, DUPLICATE_NAME, INVALID_ID
   */
  createLecture: LectureResult;
  /**
   * Creates a new order with the specified tag containing the documents
   * with the provided ids. The order must not be empty, i.e. at least one
   * document must be provided.
   *
   * Returns the created order or an according error.
   *
   * Possible errors:
   *   EMPTY_TAG, STRING_TOO_LARGE, NO_DOCUMENT_PROVIDED, INVALID_ID, DUPLICATE_ID
   */
  createOrder: CreateOrderResult;
  /**
   * Generates a preview PDf as if a new document was created with the
   * specified input data and file. This is intended so that clients can
   * provide a preview in cases where part of the PDF is generated by the
   * server (from the metadata). In case of invalid data, the same errors
   * as for a new document are returned.
   *
   * Returns the preview or an according error.
   *
   * Possible errors:
   *   NO_LECTURE_PROVIDED, NO_EXAMINER_PROVIDED, INVALID_ID, DUPLICATE_ID,
   *   FILE_TOO_LARGE, PDF_PROCESSING, INVALID_LANGUAGE, METADATA_MISSING_KEY,
   *   METADATA_INVALID_KEY, METADATA_TYPE_ERROR
   */
  createPreview: CreatePreviewResult;
  /**
   * Creates a new examiner that is not yet validated. The name may not
   * be empty and the combination of prename, name and institute must be
   * unique.
   *
   * Returns the created examiner or an according error.
   *
   * Note: This endpoint is more restricted, but can be used with less
   * permissions than "createExaminer".
   *
   * Possible errors:
   *   EMPTY_NAME, STRING_TOO_LARGE, DUPLICATE_NAME
   */
  createUnvalidatedExaminer: CreateExaminerResult;
  /**
   * Creates a new lecture that is not yet validated. A valid faculty id
   * must be provided. The name may not be empty and must be different
   * to already existing lectures.
   *
   * Returns the created lecture or an according error.
   *
   * Note: This endpoint is more restricted, but can be used with less
   * permissions than "createLecture".
   *
   * Possible errors:
   *   EMPTY_NAME, STRING_TOO_LARGE, DUPLICATE_NAME, INVALID_ID
   */
  createUnvalidatedLecture: LectureResult;
  /**
   * Creates a new document upload that is assigned to the specified
   * deposit. The document is initialized with the provided data and file.
   * In the data, at least one lecture and at least one examiner must be
   * provided. The file must be a valid PDF. Further, the server might
   * restrict which document types are allowed for uploads (see
   * config.documents).
   * Metadata must be provided as specified for the document type.
   *
   * Returns the created upload or an according error.
   *
   * This endpoint only allows to specify a restricted subset of the
   * available attributes of a document, while the remainder is set by
   * the server as fitting for a newly created upload.
   *
   * Possible errors:
   *   NO_LECTURE_PROVIDED, NO_EXAMINER_PROVIDED, INVALID_ID, DUPLICATE_ID,
   *   FILE_TOO_LARGE, PDF_PROCESSING, INVALID_TYPE_FOR_UPLOAD,
   *   INVALID_DOCUMENT_DATA, INVALID_LANGUAGE, DEPOSIT_ALREADY_REFERENCED,
   *   METADATA_MISSING_KEY, METADATA_INVALID_KEY, METADATA_TYPE_ERROR,
   *   METADATA_TOO_LARGE
   */
  createUploadForDeposit: UploadResult;
  /**
   * Creates a new document upload that uses the specified tag for
   * assigning the upload to a deposit. If no tag is provided, an anonymous
   * upload is created. The document is initialized with the provided data
   * and file. In the data, at least one lecture and at least one examiner
   * must be provided. The file must be a valid PDF. Further, the server
   * might restrict which document types are allowed for uploads (see
   * config.documents).
   * Metadata must be provided as specified for the document type.
   *
   * Returns the created upload or an according error.
   *
   * This endpoint only allows to specify a restricted subset of the
   * available attributes of a document, while the remainder is set by
   * the server as fitting for a newly created upload.
   *
   * Possible errors:
   *   EMPTY_TAG, NO_LECTURE_PROVIDED, NO_EXAMINER_PROVIDED, INVALID_ID,
   *   DUPLICATE_ID, STRING_TOO_LARGE, FILE_TOO_LARGE, PDF_PROCESSING,
   *   INVALID_TYPE_FOR_UPLOAD, INVALID_DOCUMENT_DATA, INVALID_LANGUAGE,
   *   METADATA_MISSING_KEY, METADATA_INVALID_KEY, METADATA_TYPE_ERROR,
   *   METADATA_TOO_LARGE
   */
  createUploadForTag: UploadWithTagResult;
  /**
   * Deletes the specified billing point.
   *
   * Note: It is allowed to delete a billing point which is not the newest
   * of its accounting position. Its transactions are then contained in the
   * next billing point.
   *
   * Returns the deleted billing point or an according error.
   *
   * Possible errors:
   *   INVALID_ID
   */
  deleteBillingPoint: DeleteBillingPointResult;
  /**
   * Deletes the existing document with the specified id. If the document
   * is contained in one or multiple orders and `deleteFromOrders` is false,
   * the document is not deleted and an error is returned.
   *
   * If `deleteFromOrders` is true, the document is deleted and removed from
   * all orders. Orders that contain no other document are deleted.
   *
   * Returns the deleted document or an according error.
   *
   * Possible errors:
   *   INVALID_ID, DOCUMENT_STILL_REFERENCED
   */
  deleteDocument: DeleteDocumentResult;
  /**
   * Deletes the specified exam request. Note that this also deletes any
   * documents associated with this request will also be deleted.
   *
   * Returns the deleted exam request or an according error.
   *
   * Possible errors:
   *   INVALID_ID
   */
  deleteExamRequest: DeleteExamRequestResult;
  /**
   * Deletes the existing examiner with the specified id. If any document
   * references this examiner, the examiner is not deleted and an error is
   * returned.
   *
   * Returns the deleted examiner or an according error.
   *
   * Possible errors:
   *   INVALID_ID, EXAMINER_STILL_REFERENCED
   */
  deleteExaminer: DeleteExaminerResult;
  /**
   * Deletes the information banner corresponding to the provided id.
   *
   * Returns the deleted information banner or an accoding error.
   */
  deleteInformationBanner: DeleteInformationBannerResult;
  /**
   * Deletes the existing lecture with the specified id (including aliases).
   * If any document references this lecture, the lecture is not deleted
   * and an error is returned.
   *
   * Returns the deleted lecture or an according error.
   *
   * Possible errors:
   *   INVALID_ID, LECTURE_STILL_REFERENCED
   */
  deleteLecture: DeleteLectureResult;
  /**
   * Deletes the existing order with the specified id.
   *
   * Returns the deleted order or an according error.
   *
   * Possible errors:
   *   INVALID_ID
   */
  deleteOrder: DeleteOrderResult;
  /**
   * Deletes the existing order with the specified id.
   *
   * Returns the deleted order or an according error.
   *
   * Possible errors:
   *   INVALID_ID
   */
  deleteOwnOrder: DeleteOwnOrderResult;
  /**
   * Deletes the existing upload with the specified id. If the upload
   * is contained in one or multiple orders it is not deleted and an error
   * is returned. Also, the upload is not deleted if the associated document
   * is already published.
   *
   * Note: The endpoint is intended for users to delete uploads created by
   * themselves. For other cases, "deleteDocument" should be used instead.
   *
   * Returns the deleted upload or an according error.
   *
   * Possible errors:
   *   INVALID_ID, DOCUMENT_STILL_REFERENCED, UPLOAD_ALREADY_PUBLISHED
   */
  deleteUpload: DeleteUploadResult;
  /**
   * Attempts to finalize prepared undo transactions, that is actually undo the transactions.
   * If a print_job_id is supplied, there is also an attempt to revert the actual invoice created during prior printing.
   * This may however fail. In this case (or if no print job was specified), a new invoice will be created to correct the transactions.
   *
   * Possible errors:
   *   INVALID_ID, PRINT_JOB_ALREADY_FINISHED, DOUBLE_UNDO, UNDO_TRANSACTION_FAILED,
   *   PAYMENT_METHOD_NEGATIVE_PRICE
   */
  finalizePreparedUndoTransactions: FinalizePrintJobTransactionsResult;
  /**
   * Retrieve the result of the print job.
   * For every print job submitted, this endpoint must be called sometime in the future.
   *
   * Note: As in general with print jobs, the client is required to query the result of the print job successfully.
   * Otherwise the user may be prohipited from creating another print job.
   *
   * Possible errors:
   *   INVALID_ID, PRINT_JOB_NOT_FINISHED
   */
  finalizePrintDocumentsJob: FinalizePrintJobResult;
  /**
   * Tries to authenticate the user by using the configured authentication
   * provider. If successful, a JSON Web Token (JWT) containing username,
   * display name and permissions is generated.
   *
   * Returns the credentials (JWT and user info) or an according error.
   *
   * Possible errors:
   *   INTERNAL_AUTHENTICATION, INVALID_CREDENTIALS, INVALID_AUTHPROVIDER
   */
  login: LoginResult;
  /**
   * Marks the given print job as finished.
   * The return will indicate whether the job was successfully marked as finished.
   * This is intended to finish a print job only iff for some reason the server is incapable of getting the correct state by itself.
   *
   * Note: As in general with print jobs, the client is required to query the result of the print job successfully.
   * Otherwise the user may be prohipited from creating another print job.
   *
   * Possible errors:
   *   INVALID_ID, PRINT_JOB_ALREADY_FINISHED
   */
  markPrintDocumentsJobAsFinished?: Maybe<MarkPrintJobFinishedResult>;
  /**
   * Merges two existing examiners with the specified ids. This deletes the
   * secondary examiner and adds all related documents to the primary
   * examiner.
   *
   * Returns REVERSED_MERGE_PREFERABLE if merging in reverse direction
   * seems clearly preferable (if only the primary examiner is validated,
   * or if the primary examiner has additional data such as a prename).
   * The `force` option  can be used to ignore this.
   *
   * Returns the merged examiner or an according error.
   *
   * Possible errors:
   *   INVALID_ID, REVERSED_MERGE_PREFERABLE, EXAMINER_NOT_VALIDATED
   */
  mergeExaminers: MergeExaminersResult;
  /**
   * Merges two existing lectures with the specified ids (including
   * aliases). This deletes the secondary lecture and adds all related
   * aliases, documents and deposits to the primary lecture.
   *
   * Returns REVERSED_MERGE_PREFERABLE if merging in reverse direction
   * seems clearly preferable, as only the primary lecture is validated.
   * The `force` option  can be used to ignore this.
   *
   * Returns the merged lecture or an according error.
   *
   * Possible errors:
   *   INVALID_ID, REVERSED_MERGE_PREFERABLE, LECTURE_NOT_VALIDATED
   */
  mergeLectures: MergeLecturesResult;
  /**
   * Payout of a reward. A reward is always tied to an upload and available
   * only once for each upload (and only if permitted by the reward policy
   * of the server). Also creates an according transaction.
   *
   * If the state of the upload is REJECTED, the server will per default
   * return an error. This can be ignored by setting "force" to true.
   * Note that clients should only use this option after displaying an
   * explicit warning to the user.
   *
   * Returns the created transaction or an according error.
   *
   * Possible errors:
   *   INVALID_ID, REWARD_INVALID, PAYMENT_METHOD_NOT_AVAILABLE,
   *   CASH_REGISTER_UNAVAILABLE, CASH_REGISTER_FAIL, PAYMENT_METHOD_NEGATIVE_PRICE
   */
  payoutReward: ReturnDepositResult;
  /**
   * Prepares each given document for printing.
   * This aims to speed up printing after the documents have been sent to the print mutation.
   *
   * Possible errors:
   *   INVALID_ID
   */
  prepareDocumentsForPrinting: PreparePrintResult;
  /**
   * Prints the given list of documents. In addition, the endpoint allows to
   * specify deposits that are created (via the lectures of each deposit),
   * deposits that are returned, rewards that are paid, and a (positive)
   * donation. To ensure that the price displayed by the client is correct,
   * the total price must be specified (i.e., printing + deposits + donation
   * - returned deposits - rewards) and an error is returned if the price is
   * incorrect. Clients can either calculate the price themselves with the
   * values in config.price or use the "price" endpoint. Note that even when
   * using the "price" endpoint, returned deposits and rewards need to be
   * subtracted manually.
   *
   * Depending on the configuration, the server per default prints a
   * frontpage before the documents are printed. The client can explicitly
   * request that no frontpage is printed using the according flag.
   *
   * The tag is used for the created deposits and possibly printed on the
   * frontpage. Further, a valid combination of a printer and an accounting
   * position must be specified (see config.printers).
   *
   * Note that it is not possible to print a document multiple times. At
   * least one document must be provided and a file must be available for
   * each of the documents.
   *
   * One transaction is created for the printing, one for each of the
   * deposits/rewards and one for the donation (if not zero). Returns a
   * list of the created transactions or an according error.
   *
   * Possible errors:
   *   EMPTY_TAG, NO_LECTURE_PROVIDED, INVALID_ID, DUPLICATE_ID, REWARD_INVALID,
   *   DEPOSIT_RETURN_INVALID, UPLOAD_DEPOSIT_MISMATCH, INVALID_MONETARY_VALUE,
   *   STRING_TOO_LARGE, ACCOUNTING_POSITION_NOT_AVAILABLE,
   *   PAYMENT_METHOD_NOT_AVAILABLE, PAYMENT_METHOD_NEGATIVE_PRICE, INCORRECT_PRICE,
   *   FILE_DOES_NOT_EXIST, PRINTER_UNAVAILABLE, CASH_REGISTER_UNAVAILABLE,
   *   CASH_REGISTER_FAIL, CRITICAL_PRINTING_ERROR, PRINT_JOB_FORBIDDEN
   */
  printDocuments: PrintResult;
  /**
   * Records an accounting correction, i.e. a correction of a previous
   * incorrect transaction. Accounting corrections only relate to printing
   * (not deposits or exams). Note that it should generally be preferred to
   * undo a transaction; accounting corrections should only be used if this
   * is not possible.
   *
   * Returns the new transaction or an according error.
   *
   * Possible errors:
   *   INVALID_MONETARY_VALUE, PAYMENT_METHOD_NOT_AVAILABLE,
   *   CASH_REGISTER_UNAVAILABLE, CASH_REGISTER_FAIL
   */
  recordAccountingCorrection: TransactionResult;
  /**
   * Records a donation. Both positive amount (revenue) and negative amount
   * (expenditure) are supported.
   *
   * Returns the new transaction or an according error.
   *
   * Possible errors:
   *   INVALID_MONETARY_VALUE, PAYMENT_METHOD_NOT_AVAILABLE,
   *   CASH_REGISTER_UNAVAILABLE, CASH_REGISTER_FAIL
   */
  recordDonation: TransactionResult;
  /**
   * Payout of a deposit. That includes deleting the deposit as well as
   * recording an appropriate transaction for the specified accounting
   * position. If an upload is specified, it is updated to indicate that
   * the deposit was returned.
   *
   * This endpoint performs a number of sanity checks and returns an error
   * if any check fails:
   *  - If a deposit is directly referenced by an upload, it can only be
   *    returned in combination with the referencing upload and vice versa.
   *  - For each upload, a deposit can be returned only once.
   *  - Per default, an upload must be specified and the state of the
   *    upload may not be REJECTED.
   *
   * The last check can be ignored by setting "force" to true. However,
   * in order to avoid errors clients should only use this option after
   * displaying an explicit warning to the user.
   *
   * Returns the created transaction or an according error.
   *
   * Possible errors:
   *   INVALID_ID, DEPOSIT_RETURN_INVALID, UPLOAD_DEPOSIT_MISMATCH,
   *   PAYMENT_METHOD_NOT_AVAILABLE, CASH_REGISTER_UNAVAILABLE, CASH_REGISTER_FAIL,
   *   PAYMENT_METHOD_NEGATIVE_PRICE
   */
  returnDeposit: ReturnDepositResult;
  /**
   * Attempts to revert a previously made print_job.
   * This may however fail. In this case, a new invoice will be created to correct the transactions.
   *
   * Possible errors:
   *   INVALID_ID, PRINT_JOB_ALREADY_FINISHED, DOUBLE_UNDO, UNDO_TRANSACTION_FAILED,
   *   PAYMENT_METHOD_NEGATIVE_PRICE
   */
  revertPrintJob: FinalizePrintJobTransactionsResult;
  /**
   * See the documentation of the (synchronous) print_documents mutation.
   *
   * Possible errors:
   *   EMPTY_TAG, NO_LECTURE_PROVIDED, INVALID_ID, DUPLICATE_ID, REWARD_INVALID,
   *   DEPOSIT_RETURN_INVALID, UPLOAD_DEPOSIT_MISMATCH, INVALID_MONETARY_VALUE,
   *   STRING_TOO_LARGE, ACCOUNTING_POSITION_NOT_AVAILABLE,
   *   PAYMENT_METHOD_NOT_AVAILABLE, PAYMENT_METHOD_NEGATIVE_PRICE, INCORRECT_PRICE,
   *   FILE_DOES_NOT_EXIST, PRINTER_UNAVAILABLE, CASH_REGISTER_UNAVAILABLE,
   *   CASH_REGISTER_FAIL, CRITICAL_PRINTING_ERROR, PRINT_JOB_FORBIDDEN
   */
  submitPrintDocumentsJob: PrintJobResult;
  /**
   * Undo the transaction with the specified id and an optionally provided payment method.
   * If the payment method is not specified, the payment method of the transaction to be undone is used.
   *
   * This has two effects:
   * First, a new transaction with the inversed monetary value is created,
   * such that the balance of the cashbox is restored.
   * Second, any state changes related to the transaction are undone (e.g.
   * a deposit that was returned by the transaction is restored).
   *
   * The new transaction is also undoable using this endpoint (and so on).
   * However, each transaction can be undone only once. It is possible that
   * undoing fails because the data to restore the previous state is no
   * longer available (e.g. the associated upload was deleted).
   *
   * If there is a failed print job associated with the transaction to be undone and the current user,
   * of which the invoice is still available for the api and if `force` is not true, then this
   * mutation will return an error as most likely the whole invoice should be reverted (as the print process failed).
   * Setting `force` to true will override this behavior and will prevent a revert of the associated invoice if applicable.
   *
   * Returns the new transaction or an according error.
   *
   * Possible errors:
   *   DOUBLE_UNDO, UNDO_TRANSACTION_FAILED, CASH_REGISTER_UNAVAILABLE,
   *   CASH_REGISTER_FAIL, PAYMENT_METHOD_NEGATIVE_PRICE, REVERT_INVOICE_PREFERRED
   */
  undoTransaction: UndoTransactionResult;
  /**
   * Updates the data of the specified, already existing, deposit. The
   * data is subject to the same restrictions as if creating a new deposit.
   *
   * The lectures of the deposit are not preserved but fully replaced.
   *
   * Returns the updated deposit or an according error.
   *
   * Possible errors:
   *   EMPTY_TAG, NO_LECTURE_PROVIDED, INVALID_ID, DUPLICATE_ID, STRING_TOO_LARGE
   */
  updateDeposit: UpdateDepositResult;
  /**
   * Updates the data of the specified, already existing, document.
   * The data is subject to the same restrictions as if creating a new
   * document.
   *
   * Note: If the endpoint is used to change the document type, this will
   * fail if the type specific data does not match. E.g., if the new type
   * is WRITTEN_EXAM, it is necessary to provide writtenExamData with a
   * solution type.
   *
   * Returns the updated document or an according error.
   *
   * Possible errors:
   *   NO_LECTURE_PROVIDED, NO_EXAMINER_PROVIDED, INVALID_ID, DUPLICATE_ID,
   *   INVALID_DOCUMENT_DATA, INVALID_LANGUAGE, NO_FILE_AVAILABLE,
   *   LECTURE_NOT_VALIDATED, EXAMINER_NOT_VALIDATED, METADATA_MISSING_KEY,
   *   METADATA_INVALID_KEY, METADATA_TYPE_ERROR, METADATA_TOO_LARGE
   */
  updateDocumentData: UpdateDocumentDataResult;
  /**
   * Updates or deletes (if the parameter is null) the file of the
   * specified, already existing, document. Files of public documents can
   * not be deleted.
   *
   * Returns the updated document or an according error.
   *
   * Possible errors:
   *   INVALID_ID, FILE_TOO_LARGE, PDF_PROCESSING, NO_FILE_AVAILABLE
   */
  updateDocumentFile: UpdateDocumentFileResult;
  /**
   * Updates the state of the specified, already existing, exam request.
   *
   * Returns the updated exam request or an according error.
   *
   * Possible errors:
   *   INVALID_ID
   */
  updateExamRequestState: CreateExamRequestResult;
  /**
   * Updates the data of the specified, already existing, examiner. The
   * data is subject to the same restrictions as if creating a new
   * examiner.
   *
   * Returns the updated examiner or an according error.
   *
   * Possible errors:
   *   EMPTY_NAME, STRING_TOO_LARGE, DUPLICATE_NAME, INVALID_ID
   */
  updateExaminer: UpdateExaminerResult;
  /**
   * Updates an information banner by adjusting the start or end timestamps.
   * The provided texts will replace any existing corresponding text and will leave other texts unchanged.
   *
   * Returns the updated information banner or an accoding error.
   */
  updateInformationBanner: UpdateInformationBannerResult;
  /**
   * Updates the data of the specified, already existing, lecture. The
   * data is subject to the same restrictions as if creating a new lecture.
   *
   * Returns the updated lecture or an according error.
   *
   * Possible errors:
   *   EMPTY_NAME, STRING_TOO_LARGE, DUPLICATE_NAME, INVALID_ID
   */
  updateLecture: LectureResult;
  /**
   * Updates the aliases of the specified, already existing, lecture. Per
   * default, the new aliases are added to the existing aliases.
   * Alternatively, the existing aliases can be removed. Aliases must
   * be different from each other and from already existing lectures.
   *
   * Returns the updated lecture or an according error.
   *
   * Possible errors:
   *   EMPTY_NAME, STRING_TOO_LARGE, DUPLICATE_NAME, INVALID_ID
   */
  updateLectureAliases: LectureResult;
  /**
   * Updates the documents of the specified, already existing, order. The
   * current documents are replaced with the provided list, which must
   * contain at least one document id.
   *
   * Returns the updated order or an according error.
   *
   * Possible errors:
   *   NO_DOCUMENT_PROVIDED, INVALID_ID, DUPLICATE_ID
   */
  updateOrderDocuments: UpdateOrderResult;
  /**
   * Updates the data and/or file of the specified, already existing,
   * upload. Both data and file may be null (and are not changed in this
   * case). Accordingly, clients should not upload a file if they only want
   * to change the data of the upload. Both the data and the file are
   * subject to same restrictions as if creating a new upload.
   *
   * This will always reset the state of the upload to PENDING. Further, the
   * update is rejected if the associated document is already published.
   *
   * Note: The endpoint is intended for users to update uploads created by
   * themselves. For general purpose document editing, "updateDocumentData"
   * should be used instead.
   *
   * Returns the updated upload or an according error.
   *
   * Possible errors:
   *   NO_LECTURE_PROVIDED, NO_EXAMINER_PROVIDED, INVALID_ID, DUPLICATE_ID,
   *   FILE_TOO_LARGE, PDF_PROCESSING, INVALID_TYPE_FOR_UPLOAD,
   *   INVALID_DOCUMENT_DATA, INVALID_LANGUAGE, UPLOAD_ALREADY_PUBLISHED,
   *   METADATA_MISSING_KEY, METADATA_INVALID_KEY, METADATA_TYPE_ERROR,
   *   METADATA_TOO_LARGE
   */
  updateUploadData: UploadResult;
  /**
   * Reassigns the specified, already existing, upload by providing a new
   * associated deposit. Note that this is intended to be used only by the
   * creator of the upload, such that the associated deposit can (mostly)
   * be guaranteed to be correct.
   *
   * Returns the updated upload or an according error.
   *
   * Possible errors:
   *   INVALID_ID, DEPOSIT_ALREADY_REFERENCED
   */
  updateUploadDeposit: UpdateUploadDepositResult;
  /**
   * Updates data related to the state of the specified, already existing,
   * upload. Additionally, the endpoint allows to publish or unpublish the
   * associated document.
   *
   * Returns the updated upload or an according error.
   *
   * Possible errors:
   *   INVALID_ID, LECTURE_NOT_VALIDATED, EXAMINER_NOT_VALIDATED
   */
  updateUploadState: UpdateUploadStateResult;
  /**
   * Reassigns the specified, already existing, upload by providing a new
   * tag. If the tag is null, the upload is set to anonymous.
   *
   * Returns the updated upload or an according error.
   *
   * Possible errors:
   *   EMPTY_TAG, INVALID_ID, STRING_TOO_LARGE
   */
  updateUploadTag: UpdateUploadTagResult;
  /**
   * Allows clients to store arbitrary user specific data as a key-value
   * map. The stored data is accessible only by the user that is currently
   * authenticated (thus the endpoint requires authentication, but no
   * specific permission). The endpoint enforces a limit on the total size
   * of the data that is stored for one user, returning an error if the
   * limit is exceeded.
   *
   * Already existing keys with the same name are overwritten by this. If
   * `delete_old_data` is set to true, all previous data is deleted.
   *
   * Returns the currently authenticated user or an according error.
   *
   * Possible errors:
   *   AUTHENTICATION_REQUIRED, STRING_TOO_LARGE
   */
  updateUserSpecificData: UpdateUserDataResult;
  /**
   * Validates the specified, already existing, examiner. This is a no-op
   * if the examiner is already validated.
   *
   * Returns the examiner or an error if the examiner does not exist.
   *
   * Note: Validation can not be undone.
   *
   * Possible errors:
   *   INVALID_ID
   */
  validateExaminer: ValidateExaminer;
  /**
   * Validates the specified, already existing, lecture. This is a no-op
   * if the lecture is already validated.
   *
   * Returns the lecture or an error if the lecture does not exist.
   *
   * Note: Validation can not be undone.
   *
   * Possible errors:
   *   INVALID_ID
   */
  validateLecture: ValidateLecture;
};


export type MutationArchiveExamRequestArgs = {
  archived: Scalars['Boolean']['input'];
  requestId: Scalars['RequestId']['input'];
};


export type MutationAssignUserToExamRequestArgs = {
  identifier?: InputMaybe<Scalars['String']['input']>;
  requestId: Scalars['RequestId']['input'];
};


export type MutationAssignUserToUploadArgs = {
  identifier?: InputMaybe<Scalars['String']['input']>;
  uploadId: Scalars['UploadId']['input'];
};


export type MutationCancelPrintDocumentsJobArgs = {
  printJobId: Scalars['PrintJobId']['input'];
};


export type MutationConfiscateDepositsArgs = {
  commit?: Scalars['Boolean']['input'];
  thresholdDays?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationCreateBillingPointArgs = {
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  timestamp?: InputMaybe<Scalars['DateTime']['input']>;
};


export type MutationCreateDepositArgs = {
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  data: DepositInput;
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationCreateDocumentArgs = {
  data: DocumentInput;
  file?: InputMaybe<Scalars['Upload']['input']>;
};


export type MutationCreateExamRequestArgs = {
  data: DocumentInput;
  file?: InputMaybe<Scalars['Upload']['input']>;
  state: RequestState;
};


export type MutationCreateExaminerArgs = {
  data: ExaminerInput;
  validated?: Scalars['Boolean']['input'];
};


export type MutationCreateInformationBannerArgs = {
  endTime?: InputMaybe<Scalars['DateTime']['input']>;
  startTime: Scalars['DateTime']['input'];
  texts: Array<InformationBannerTextInput>;
  type: InformationBannerType;
  visibleAfter?: InputMaybe<Scalars['DateTime']['input']>;
};


export type MutationCreateLectureArgs = {
  data: LectureInput;
  validated?: Scalars['Boolean']['input'];
};


export type MutationCreateOrderArgs = {
  documentIds: Array<Scalars['DocumentId']['input']>;
  tag?: InputMaybe<Scalars['String']['input']>;
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationCreatePreviewArgs = {
  data: RestrictedDocumentInput;
  file: Scalars['Upload']['input'];
};


export type MutationCreateUnvalidatedExaminerArgs = {
  institute?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  prename?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateUnvalidatedLectureArgs = {
  facultyId: Scalars['FacultyId']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateUploadForDepositArgs = {
  data: RestrictedDocumentInput;
  depositId: Scalars['DepositId']['input'];
  file: Scalars['Upload']['input'];
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationCreateUploadForTagArgs = {
  data: RestrictedDocumentInput;
  file: Scalars['Upload']['input'];
  tag?: InputMaybe<Scalars['String']['input']>;
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationDeleteBillingPointArgs = {
  billingPointId: Scalars['BillingPointId']['input'];
};


export type MutationDeleteDocumentArgs = {
  deleteFromOrders?: Scalars['Boolean']['input'];
  documentId: Scalars['DocumentId']['input'];
};


export type MutationDeleteExamRequestArgs = {
  requestId: Scalars['RequestId']['input'];
};


export type MutationDeleteExaminerArgs = {
  examinerId: Scalars['ExaminerId']['input'];
};


export type MutationDeleteInformationBannerArgs = {
  id: Scalars['InformationBannerId']['input'];
};


export type MutationDeleteLectureArgs = {
  lectureId: Scalars['LectureId']['input'];
};


export type MutationDeleteOrderArgs = {
  orderId: Scalars['OrderId']['input'];
};


export type MutationDeleteOwnOrderArgs = {
  orderId: Scalars['OrderId']['input'];
};


export type MutationDeleteUploadArgs = {
  uploadId: Scalars['UploadId']['input'];
};


export type MutationFinalizePreparedUndoTransactionsArgs = {
  paymentMethodId?: InputMaybe<Scalars['PaymentMethodId']['input']>;
  printJobId?: InputMaybe<Scalars['PrintJobId']['input']>;
  transactionIds: Array<Scalars['PreparedUndoTransactionId']['input']>;
};


export type MutationFinalizePrintDocumentsJobArgs = {
  printJobId: Scalars['PrintJobId']['input'];
};


export type MutationLoginArgs = {
  password: Scalars['String']['input'];
  provider: Scalars['AuthProviderId']['input'];
  username: Scalars['String']['input'];
};


export type MutationMarkPrintDocumentsJobAsFinishedArgs = {
  printJobId: Scalars['PrintJobId']['input'];
};


export type MutationMergeExaminersArgs = {
  force?: Scalars['Boolean']['input'];
  primaryExaminerId: Scalars['ExaminerId']['input'];
  secondaryExaminerId: Scalars['ExaminerId']['input'];
};


export type MutationMergeLecturesArgs = {
  force?: Scalars['Boolean']['input'];
  primaryLectureId: Scalars['LectureId']['input'];
  secondaryLectureId: Scalars['LectureId']['input'];
};


export type MutationPayoutRewardArgs = {
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  force?: Scalars['Boolean']['input'];
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  uploadId: Scalars['UploadId']['input'];
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationPrepareDocumentsForPrintingArgs = {
  documentIds: Array<Scalars['DocumentId']['input']>;
};


export type MutationPrintDocumentsArgs = {
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  deposits: Array<Array<Scalars['LectureId']['input']>>;
  documentIds: Array<Scalars['DocumentId']['input']>;
  donation?: Scalars['Money']['input'];
  forceDepositsAndRewards?: Scalars['Boolean']['input'];
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  printFrontpage?: Scalars['Boolean']['input'];
  printerId: Scalars['PrinterId']['input'];
  returnedDeposits?: Array<ReturnDepositInput>;
  rewards?: Array<Scalars['UploadId']['input']>;
  tag: Scalars['String']['input'];
  totalPrice: Scalars['Money']['input'];
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationRecordAccountingCorrectionArgs = {
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  amount: Scalars['Money']['input'];
  comment?: InputMaybe<Scalars['String']['input']>;
  paymentMethodId: Scalars['PaymentMethodId']['input'];
};


export type MutationRecordDonationArgs = {
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  amount: Scalars['Money']['input'];
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationReturnDepositArgs = {
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  depositId: Scalars['DepositId']['input'];
  force?: Scalars['Boolean']['input'];
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  uploadId?: InputMaybe<Scalars['UploadId']['input']>;
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationRevertPrintJobArgs = {
  paymentMethodId?: InputMaybe<Scalars['PaymentMethodId']['input']>;
  printJobId: Scalars['PrintJobId']['input'];
};


export type MutationSubmitPrintDocumentsJobArgs = {
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  deposits: Array<Array<Scalars['LectureId']['input']>>;
  documentIds: Array<Scalars['DocumentId']['input']>;
  donation?: Scalars['Money']['input'];
  forceDepositsAndRewards?: Scalars['Boolean']['input'];
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  printFrontpage?: Scalars['Boolean']['input'];
  printerId: Scalars['PrinterId']['input'];
  returnedDeposits?: Array<ReturnDepositInput>;
  rewards?: Array<Scalars['UploadId']['input']>;
  tag: Scalars['String']['input'];
  totalPrice: Scalars['Money']['input'];
  userId?: InputMaybe<Scalars['UserId']['input']>;
};


export type MutationUndoTransactionArgs = {
  force?: Scalars['Boolean']['input'];
  paymentMethodId?: InputMaybe<Scalars['PaymentMethodId']['input']>;
  transactionId: Scalars['TransactionId']['input'];
};


export type MutationUpdateDepositArgs = {
  data: DepositUpdateInput;
  depositId: Scalars['DepositId']['input'];
};


export type MutationUpdateDocumentDataArgs = {
  data: DocumentUpdateInput;
  documentId: Scalars['DocumentId']['input'];
};


export type MutationUpdateDocumentFileArgs = {
  documentId: Scalars['DocumentId']['input'];
  file?: InputMaybe<Scalars['Upload']['input']>;
};


export type MutationUpdateExamRequestStateArgs = {
  requestId: Scalars['RequestId']['input'];
  state: RequestState;
};


export type MutationUpdateExaminerArgs = {
  data: ExaminerUpdateInput;
  examinerId: Scalars['ExaminerId']['input'];
};


export type MutationUpdateInformationBannerArgs = {
  endTime?: InputMaybe<Scalars['DateTime']['input']>;
  id: Scalars['InformationBannerId']['input'];
  startTime?: InputMaybe<Scalars['DateTime']['input']>;
  texts?: Array<InformationBannerTextInput>;
  type?: InputMaybe<InformationBannerType>;
  visibleAfter?: InputMaybe<Scalars['DateTime']['input']>;
};


export type MutationUpdateLectureArgs = {
  data: LectureUpdateInput;
  lectureId: Scalars['LectureId']['input'];
};


export type MutationUpdateLectureAliasesArgs = {
  aliases: Array<Scalars['String']['input']>;
  lectureId: Scalars['LectureId']['input'];
  removeExisting?: Scalars['Boolean']['input'];
};


export type MutationUpdateOrderDocumentsArgs = {
  documentIds: Array<Scalars['DocumentId']['input']>;
  orderId: Scalars['OrderId']['input'];
};


export type MutationUpdateUploadDataArgs = {
  data?: InputMaybe<RestrictedDocumentUpdateInput>;
  file?: InputMaybe<Scalars['Upload']['input']>;
  uploadId: Scalars['UploadId']['input'];
};


export type MutationUpdateUploadDepositArgs = {
  depositId: Scalars['DepositId']['input'];
  uploadId: Scalars['UploadId']['input'];
};


export type MutationUpdateUploadStateArgs = {
  public?: InputMaybe<Scalars['Boolean']['input']>;
  uploadId: Scalars['UploadId']['input'];
  uploadInput: UploadStateInput;
};


export type MutationUpdateUploadTagArgs = {
  tag?: InputMaybe<Scalars['String']['input']>;
  uploadId: Scalars['UploadId']['input'];
};


export type MutationUpdateUserSpecificDataArgs = {
  deleteOldData?: Scalars['Boolean']['input'];
  newData: Array<KeyValueInput>;
};


export type MutationValidateExaminerArgs = {
  examinerId: Scalars['ExaminerId']['input'];
};


export type MutationValidateLectureArgs = {
  lectureId: Scalars['LectureId']['input'];
};

/**
 * An oral exam.
 *
 * Usually, this is a transcript written from memory by a student.
 */
export type OralExam = Document & {
  __typename?: 'OralExam';
  date: Scalars['Date']['output'];
  /** Whether the file is publicly downloadable without permissions. */
  downloadable: Scalars['Boolean']['output'];
  examiners: Array<Examiner>;
  faculty: Faculty;
  /**
   * Link to associated PDF file (might not exist yet).
   *
   * The file is also null if the document is not downloadable and
   * the user doesn't have special permissions to download it.
   *
   * Note that when accessing the link, the client must include the same
   * authentication header as for GQL endpoints in order to gain access to
   * non-downloadable files.
   */
  file?: Maybe<Scalars['Url']['output']>;
  id: Scalars['DocumentId']['output'];
  internalComment?: Maybe<Scalars['String']['output']>;
  languages: Array<Scalars['Language']['output']>;
  /**
   * Timestamp of last change to the associated file
   * (or the creation of the document, if no file exists).
   */
  lastUpdated: Scalars['DateTime']['output'];
  lectures: Array<Lecture>;
  /**
   * Metadata of the document. Corresponds to the metadata definition for
   * this document type in config.documents.
   *
   * Note: It is possible that legacy documents have no metadata at all.
   */
  metadata: Array<MetadataPair>;
  /** Number of pages of associated file. */
  numPages?: Maybe<Scalars['Int']['output']>;
  oralType: OralExamType;
  /**
   * Link to the original PDF file (i.e., before processing).
   *
   * Note that when accessing the link, the client must include the same
   * authentication header as for GQL endpoints.
   */
  originalFile?: Maybe<Scalars['Url']['output']>;
  /**
   * If not public, the object is only accessible by
   * users with the necessary permissions.
   */
  public: Scalars['Boolean']['output'];
  publicComment?: Maybe<Scalars['String']['output']>;
  publishedOn?: Maybe<Scalars['Date']['output']>;
  /** Rating for student-created documents. */
  rating: Rating;
  semester: Scalars['Semester']['output'];
  type: DocumentType;
  /**
   * True if all associated lectures and examiners are validated. A
   * document must be validated before it can be published.
   */
  validated: Scalars['Boolean']['output'];
};

export enum OralExamType {
  Exam = 'EXAM',
  /**
   * An oral exam that provides a last chance for passing an exam
   * that is otherwise written.
   */
  Reexam = 'REEXAM'
}

/**
 * An order consists of a set of documents selected by the user.
 *
 * The user enters a tag (identifier) for the order. Afterwards, an order
 * is paid by the user and then printed. This is represented by the state
 * of the order.
 */
export type Order = {
  __typename?: 'Order';
  created: Scalars['DateTime']['output'];
  documents: Array<Document>;
  examiners: Array<Examiner>;
  id: Scalars['OrderId']['output'];
  /** Timestamp of last change of the selected documents or the state. */
  lastUpdated: Scalars['DateTime']['output'];
  lectures: Array<Lecture>;
  numPages: Scalars['Int']['output'];
  /** The current price for the order. */
  price: Prices;
  state: OrderState;
  /** The identifier that is entered by the user. */
  tag?: Maybe<Scalars['String']['output']>;
  userId?: Maybe<Scalars['UserId']['output']>;
};


/**
 * An order consists of a set of documents selected by the user.
 *
 * The user enters a tag (identifier) for the order. Afterwards, an order
 * is paid by the user and then printed. This is represented by the state
 * of the order.
 */
export type OrderPriceArgs = {
  donation?: Scalars['Money']['input'];
  numOralExamDeposits?: Scalars['Int']['input'];
};

export type OrderCursor = {
  __typename?: 'OrderCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<Order>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for orders. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 */
export type OrderFilter = {
  createdAfter?: InputMaybe<Scalars['DateTime']['input']>;
  createdBefore?: InputMaybe<Scalars['DateTime']['input']>;
  /** Any order where one of its examiners is in this list. */
  examinerIds?: InputMaybe<Array<Scalars['ExaminerId']['input']>>;
  /** Any order where one of its lectures is in this list. */
  lectureIds?: InputMaybe<Array<Scalars['LectureId']['input']>>;
  state?: InputMaybe<Array<OrderState>>;
  /** Any order where the tag matches the given pattern. */
  tag?: InputMaybe<Scalars['String']['input']>;
  /** Whether the tag is null. */
  tagIsPresent?: InputMaybe<Scalars['Boolean']['input']>;
  updatedAfter?: InputMaybe<Scalars['DateTime']['input']>;
  updatedBefore?: InputMaybe<Scalars['DateTime']['input']>;
};

/**
 * An order history entry consists of all relevant information identifying a document as a customer.
 * The document_id is optional as it can be deleted in the future, the history order however stays permanent.
 */
export type OrderHistory = {
  __typename?: 'OrderHistory';
  boughtOn: Scalars['DateTime']['output'];
  documentId?: Maybe<Scalars['DocumentId']['output']>;
  examiners: Array<Scalars['String']['output']>;
  id: Scalars['OrderHistoryId']['output'];
  lectures: Array<Scalars['String']['output']>;
  pages: Scalars['Int']['output'];
  semester: Scalars['String']['output'];
  tag: Scalars['String']['output'];
};

export type OrderHistoryCursor = {
  __typename?: 'OrderHistoryCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<OrderHistory>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for order history entries. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 */
export type OrderHistoryFilter = {
  boughtAfter?: InputMaybe<Scalars['DateTime']['input']>;
  boughtBefore?: InputMaybe<Scalars['DateTime']['input']>;
  tag?: InputMaybe<Scalars['String']['input']>;
};

export enum OrderState {
  Paid = 'PAID',
  Pending = 'PENDING',
  Printed = 'PRINTED'
}

/** Represents the payment method which is used in a transaction. */
export type PaymentMethod = {
  __typename?: 'PaymentMethod';
  canPayout: Scalars['Boolean']['output'];
  failureProne: Scalars['Boolean']['output'];
  id: Scalars['PaymentMethodId']['output'];
  name: Scalars['String']['output'];
};

/** Returned by print endpoints if the used payment method cannot handle negative prices and the price is negative. */
export type PaymentMethodNegativePriceError = Error & {
  __typename?: 'PaymentMethodNegativePriceError';
  errorCode: Scalars['String']['output'];
  msg: Scalars['String']['output'];
};

/** Set of available permissions for users. */
export enum Permission {
  AccessDocumentMetadata = 'ACCESS_DOCUMENT_METADATA',
  AccessInternalDocumentData = 'ACCESS_INTERNAL_DOCUMENT_DATA',
  AccessUserData = 'ACCESS_USER_DATA',
  AssignUsers = 'ASSIGN_USERS',
  CreateData = 'CREATE_DATA',
  CreateDeposits = 'CREATE_DEPOSITS',
  CreateExamRequests = 'CREATE_EXAM_REQUESTS',
  CreateInformationBanners = 'CREATE_INFORMATION_BANNERS',
  CreateOrders = 'CREATE_ORDERS',
  CreateUnvalidatedData = 'CREATE_UNVALIDATED_DATA',
  CreateUploads = 'CREATE_UPLOADS',
  DeleteData = 'DELETE_DATA',
  DeleteExamRequests = 'DELETE_EXAM_REQUESTS',
  DeleteInformationBanners = 'DELETE_INFORMATION_BANNERS',
  DeleteOrders = 'DELETE_ORDERS',
  DeleteOwnOrders = 'DELETE_OWN_ORDERS',
  DeleteUploads = 'DELETE_UPLOADS',
  ModifyFinanceData = 'MODIFY_FINANCE_DATA',
  PayoutRewards = 'PAYOUT_REWARDS',
  PrintDocuments = 'PRINT_DOCUMENTS',
  QueryDeposits = 'QUERY_DEPOSITS',
  QueryDepositsById = 'QUERY_DEPOSITS_BY_ID',
  QueryDocuments = 'QUERY_DOCUMENTS',
  QueryDocumentsById = 'QUERY_DOCUMENTS_BY_ID',
  QueryFinanceData = 'QUERY_FINANCE_DATA',
  QueryFinanceDataById = 'QUERY_FINANCE_DATA_BY_ID',
  QueryInformationBanners = 'QUERY_INFORMATION_BANNERS',
  QueryNonPublicDocuments = 'QUERY_NON_PUBLIC_DOCUMENTS',
  QueryOrders = 'QUERY_ORDERS',
  QueryOrdersById = 'QUERY_ORDERS_BY_ID',
  QueryOwnDeposits = 'QUERY_OWN_DEPOSITS',
  QueryOwnOrders = 'QUERY_OWN_ORDERS',
  QueryOwnOrderHistory = 'QUERY_OWN_ORDER_HISTORY',
  QueryOwnUploads = 'QUERY_OWN_UPLOADS',
  QueryPrice = 'QUERY_PRICE',
  QueryRequests = 'QUERY_REQUESTS',
  QueryRequestsById = 'QUERY_REQUESTS_BY_ID',
  QuerySalesStats = 'QUERY_SALES_STATS',
  QueryTasks = 'QUERY_TASKS',
  QueryUploads = 'QUERY_UPLOADS',
  QueryUploadsById = 'QUERY_UPLOADS_BY_ID',
  RecordTransactions = 'RECORD_TRANSACTIONS',
  ReturnDeposits = 'RETURN_DEPOSITS',
  UndoTransactions = 'UNDO_TRANSACTIONS',
  UpdateData = 'UPDATE_DATA',
  UpdateDeposits = 'UPDATE_DEPOSITS',
  UpdateExamRequests = 'UPDATE_EXAM_REQUESTS',
  UpdateInformationBanners = 'UPDATE_INFORMATION_BANNERS',
  UpdateOrders = 'UPDATE_ORDERS',
  UpdateUploads = 'UPDATE_UPLOADS',
  ValidateData = 'VALIDATE_DATA',
  ValidateUploads = 'VALIDATE_UPLOADS'
}

export type PreparePrintResult = DocumentIdList | GeneralError | InvalidIdError;

/** A prepared undo transaction recorded for accounting to undo already made transactions. */
export type PreparedUndoTransaction = {
  __typename?: 'PreparedUndoTransaction';
  accountingPosition: AccountingPosition;
  accountingPositionId: Scalars['AccountingPositionId']['output'];
  id: Scalars['PreparedUndoTransactionId']['output'];
  paymentMethod: PaymentMethod;
  paymentMethodId: Scalars['PaymentMethodId']['output'];
  /** Taxes for this transaction as tenth percent (e.g. 70 = 7%). */
  taxes: Scalars['Int']['output'];
  /** Each transaction has a serial id in ascending order. */
  transactionSerialId: Scalars['Int']['output'];
  transactionType: TransactionType;
  /** User who performed the transaction (null if user was not logged in). */
  user?: Maybe<UserData>;
  /**
   * Username of user who performed the transaction (null if user was not
   * logged in).
   */
  username?: Maybe<Scalars['String']['output']>;
  /**
   * The pre-tax (brutto) value of the transaction. A positive sign
   * represents revenue, a negative sign represents expenditure.
   */
  value: Scalars['Money']['output'];
};

export type Preview = {
  __typename?: 'Preview';
  file: Scalars['Url']['output'];
};

export type PriceConfig = {
  __typename?: 'PriceConfig';
  perDocument: Scalars['Money']['output'];
  /** Price of deposit that is taken for transcripts of oral exams. */
  perOralExamDeposit: Scalars['Money']['output'];
  perOrder: Scalars['Money']['output'];
  perPage: Scalars['Money']['output'];
  roundingMode: RoundingMode;
  /** We round to a multiple of this value. */
  roundingTarget: Scalars['Money']['output'];
};

/** Returned by print endpoints if the provided price is wrong. */
export type PriceError = Error & {
  __typename?: 'PriceError';
  correctPrice: Scalars['Money']['output'];
  errorCode: Scalars['String']['output'];
  msg: Scalars['String']['output'];
};

export type PriceResult = GeneralError | InvalidIdError | Prices;

export type Prices = {
  __typename?: 'Prices';
  deposits: Scalars['Money']['output'];
  donation: Scalars['Money']['output'];
  exams: Scalars['Money']['output'];
  total: Scalars['Money']['output'];
};

/**
 * A print job consists of an id, its state, a starting timestamp and the associated user which created the job.
 * Such a print job can be created or cancelled but also fail.
 * Creating a print job requires that the user retrieves its result, otherwise any new jobs will be declined
 *
 * The job is used to asynchronously create and manage print jobs,
 * mitigating any timeout or lost connection issues.
 * If for some reason the printing fails (e.g. lost connection thus killed request or some printing error),
 * the transactions made will be undone. But if the used payment method is not suited to be used for undoing the transactions,
 * one may need to use another payment method, possibly requiring user-interaction with the customer.
 * Thus it is required to inform the user of any such changes which is not possible in a synchronously way as once the connection is lost,
 * the user will never be informed.
 */
export type PrintJob = {
  __typename?: 'PrintJob';
  /** Timestamp of creation */
  created: Scalars['DateTime']['output'];
  documents: Array<Document>;
  id: Scalars['PrintJobId']['output'];
  numPages: Scalars['Int']['output'];
  state: PrintJobState;
  transactions: Array<Transaction>;
  /** User who performed the transaction (null if user was not logged in). */
  user?: Maybe<UserData>;
  /**
   * Username of user who performed the transaction (null if user was not
   * logged in).
   */
  username?: Maybe<Scalars['String']['output']>;
};

export type PrintJobResult = GeneralError | InvalidIdError | PaymentMethodNegativePriceError | PriceError | PrintJob | StringTooLargeError | TransactionAbortedError;

export enum PrintJobState {
  Aborted = 'ABORTED',
  Cancelled = 'CANCELLED',
  Finished = 'FINISHED',
  Held = 'HELD',
  Pending = 'PENDING',
  Processing = 'PROCESSING',
  Stopped = 'STOPPED',
  Unknown = 'UNKNOWN',
  Waiting = 'WAITING'
}

export type PrintJobStateDescription = {
  __typename?: 'PrintJobStateDescription';
  message?: Maybe<Scalars['String']['output']>;
  pagesPrinted?: Maybe<Scalars['Int']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  state: PrintJobState;
};

export type PrintResult = GeneralError | InvalidIdError | PaymentMethodNegativePriceError | PriceError | StringTooLargeError | TransactionAbortedError | TransactionList;

export type Printer = {
  __typename?: 'Printer';
  /** Accounting positions that can be used with this printer. */
  accountingPositions: Array<AccountingPosition>;
  id: Scalars['PrinterId']['output'];
  name: Scalars['String']['output'];
};

export type Query = {
  __typename?: 'Query';
  /** Returns a list of all available accounting positions. */
  accountingPositions: Array<AccountingPosition>;
  /** Returns all currently active information banner, which should be shown. */
  activeInformationBanners: Array<InformationBanner>;
  /**
   * Returns all information banner.
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  allInformationBanners: InformationBannerCursor;
  /** Returns all configured auth providers. */
  authProviders: Array<AuthProviderInfo>;
  config: Config;
  /** Returns none or the default payment method the client should use. */
  defaultAccountingPosition?: Maybe<AccountingPosition>;
  /** Return none or the default payment method. */
  defaultPaymentMethod?: Maybe<PaymentMethod>;
  /**
   * Returns all deposits that satisfy every specified filter in the given
   * list. The returned deposits are sorted by time of creation
   * (newest first).
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  deposits: DepositCursor;
  /**
   * Returns the deposits with the specified ids. If no deposit
   * with that id exists, the corresponding entry in the list is null.
   */
  depositsById: Array<Maybe<Deposit>>;
  /**
   * Returns all documents that satisfy every specified filter in the given
   * list. The returned documents are sorted by exam date (recent first).
   *
   * Filters that are specific to the type of the document (e.g.
   * writtenSolutionType) don't affect documents of another type.
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   *
   * Note that without special permissions, only public documents are
   * returned.
   */
  documents: DocumentCursor;
  /**
   * Returns the documents with the specified ids. If no document
   * with that id exists, the corresponding entry in the list is null.
   */
  documentsById: Array<Maybe<Document>>;
  /**
   * Returns all exam requests that satisfy every specified filter in the
   * given list. The returned exam requests are sorted by time of creation
   * (newest first).
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  examRequests: ExamRequestCursor;
  /**
   * Returns the exam requests with the specified ids. If no request
   * with that id exists, the corresponding entry in the list is null.
   */
  examRequestsById: Array<Maybe<ExamRequest>>;
  /**
   * Returns a list of all available examiners. It is possible to filter
   * for examiners that are (not) validated. With null, no filter is
   * applied.
   */
  examiners: Array<Examiner>;
  /** Returns a list of all available faculties. */
  faculties: Array<Faculty>;
  /**
   * Returns a list of all available lectures. It is possible to filter for
   * lectures that are (not) validated. With null, no filter is applied.
   */
  lectures: Array<Lecture>;
  me: Actor;
  /**
   * Returns all orders that satisfy every specified filter in the given
   * list. The returned orders are sorted by time of the last update
   * (newest first).
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  orders: OrderCursor;
  /**
   * Returns the orders with the specified ids. If no order
   * with that id exists, the corresponding entry in the list is null.
   */
  ordersById: Array<Maybe<Order>>;
  /** Returns all uploads which are associated with the user performing this request. */
  ownDeposits: Array<Deposit>;
  /** Returns all currently open print jobs of the user. */
  ownOpenPrintJobs: Array<PrintJob>;
  /**
   * Returns all order history entries that satisfy every specified filter in the given
   * list. The returned entries are sorted by time of the last update
   * (newest first).
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  ownOrderHistory: OrderHistoryCursor;
  /**
   * Returns all uploads which are associated with the user performing this request.
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  ownOrders: OrderCursor;
  /**
   * Equivalent to `transactions`, except that only transactions recorded
   * by the currently authenticated user are returned.
   *
   * Returns the transactions that satisfy every specified filter in the
   * given list. The returned transactions are sorted by time of creation
   * (newest first).
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  ownTransactions: TransactionCursor;
  /** Returns all uploads which are associated with the user performing this request. */
  ownUploads: Array<DocumentUpload>;
  /** Returns a list of all available payment methods. */
  paymentMethods: Array<PaymentMethod>;
  preparedUndoTransactionsOfPrintJob: Array<PreparedUndoTransaction>;
  /**
   * Calculates the price for printing the specified list of documents.
   * Also, a number of deposits can be added to the price.
   *
   * Returns the prices or an error, if one of the ids is invalid.
   *
   * Possible errors:
   *   INVALID_ID, DUPLICATE_ID
   */
  price: PriceResult;
  printJobState?: Maybe<PrintJobStateDescription>;
  /**
   * Returns the sales stats corresonding to the specified input.
   * May return nothing if no sales matching the  are recorded
   */
  salesStats?: Maybe<SalesStats>;
  /**
   * Returns all tasks that satisfy every specified filter in the given
   * list. The returned tasks are sorted by time of creation (newest first).
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  tasks: TaskCursor;
  /**
   * Returns all transactions that satisfy every specified filter in the
   * given list. The returned transactions are sorted by time of creation
   * (newest first).
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  transactions: TransactionCursor;
  /**
   * Returns the transactions with the specified ids. If no transaction
   * with that id exists, the corresponding entry in the list is null.
   */
  transactionsById: Array<Maybe<Transaction>>;
  /**
   * Returns a financial summary of the transactions that satisfy every
   * specified filter. The summary includes gross (brutto) as well as net
   * (netto) values for each transaction type, as well as all applied taxes.
   */
  transactionsSummary: TransactionSummary;
  /**
   * Returns all uploads that satisfy every specified filter in the given
   * list. The returned uploads are sorted by time of creation
   * (newest first).
   *
   * The endpoint is paginated, i.e. it returns at most 100 results at once.
   * If there are more values available, the result contains a cursor object
   * that can be used to query subsequent values. The client can
   * additionally provide a number to further limit the number of returned
   * results.
   */
  uploads: UploadCursor;
  /**
   * Returns the uploads with the specified ids. If no upload
   * with that id exists, the corresponding entry in the list is null.
   */
  uploadsById: Array<Maybe<DocumentUpload>>;
  /**
   * Returns all registered users that satisfy every specified filter in the
   * given list. The returned users are sorted by last login (recent first).
   *
   * Note: A user is registered after the first login.
   *
   * This endpoint is *not* paginated and returns all results if null is
   * provided as count, but limits to 100 per default.
   */
  users: Array<UserData>;
};


export type QueryAllInformationBannersArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<InformationBannerFilter>;
};


export type QueryDepositsArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<DepositFilter>;
};


export type QueryDepositsByIdArgs = {
  ids: Array<Scalars['DepositId']['input']>;
};


export type QueryDocumentsArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<DocumentFilter>;
};


export type QueryDocumentsByIdArgs = {
  ids: Array<Scalars['DocumentId']['input']>;
};


export type QueryExamRequestsArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<ExamRequestFilter>;
};


export type QueryExamRequestsByIdArgs = {
  ids: Array<Scalars['RequestId']['input']>;
};


export type QueryExaminersArgs = {
  validated?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryLecturesArgs = {
  validated?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryOrdersArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<OrderFilter>;
};


export type QueryOrdersByIdArgs = {
  ids: Array<Scalars['OrderId']['input']>;
};


export type QueryOwnOrderHistoryArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<OrderHistoryFilter>;
};


export type QueryOwnOrdersArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters?: Array<OrderFilter>;
};


export type QueryOwnTransactionsArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<TransactionFilter>;
};


export type QueryPreparedUndoTransactionsOfPrintJobArgs = {
  printJobId: Scalars['PrintJobId']['input'];
};


export type QueryPriceArgs = {
  documentIds: Array<Scalars['DocumentId']['input']>;
  donation?: Scalars['Money']['input'];
  numOralExamDeposits?: Scalars['Int']['input'];
};


export type QueryPrintJobStateArgs = {
  printJobId: Scalars['PrintJobId']['input'];
};


export type QuerySalesStatsArgs = {
  input: SalesStatsInput;
};


export type QueryTasksArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<TaskFilter>;
};


export type QueryTransactionsArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<TransactionFilter>;
};


export type QueryTransactionsByIdArgs = {
  ids: Array<Scalars['TransactionId']['input']>;
};


export type QueryTransactionsSummaryArgs = {
  filters: Array<TransactionFilter>;
};


export type QueryUploadsArgs = {
  count?: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<UploadFilter>;
};


export type QueryUploadsByIdArgs = {
  ids: Array<Scalars['UploadId']['input']>;
};


export type QueryUsersArgs = {
  count?: InputMaybe<Scalars['Int']['input']>;
  filters: Array<UserFilter>;
};

/**
 * A rating of a student-created document
 * (e.g. for a transcript of an oral exam).
 */
export enum Rating {
  /** Transcripts of oral exams with particularly high quality. */
  Excellent = 'EXCELLENT',
  /**
   * Unofficial solutions for written exams that could be improved,
   * or transcripts of oral exams with low quality.
   */
  NeedsImprovement = 'NEEDS_IMPROVEMENT',
  /** Default rating. */
  Neutral = 'NEUTRAL'
}

/** States from requesting to publishing a written exam. */
export enum RequestState {
  /** Exam is layouted and publicly available. */
  Done = 'DONE',
  /** Exam will or has taken place. */
  New = 'NEW',
  /** The examiner doesn't want to provide the exam. */
  Rejected = 'REJECTED',
  /** Document was requested from the examiner. */
  Requested = 'REQUESTED',
  /**
   * The exam was received, but it is not layouted yet.
   * The original might still be public anyway.
   */
  Todo = 'TODO'
}

/**
 * Input for creating documents with restricted permissions.
 * The writtenExamData field must be present if and only if the type is a
 * written exam.
 */
export type RestrictedDocumentInput = {
  date: Scalars['Date']['input'];
  examinerIds: Array<Scalars['ExaminerId']['input']>;
  languages: Array<Scalars['Language']['input']>;
  lectureIds: Array<Scalars['LectureId']['input']>;
  metadata?: InputMaybe<Array<MetadataInputPair>>;
  semester: Scalars['Semester']['input'];
  type: DocumentType;
  writtenExamData?: InputMaybe<WrittenExamData>;
};

/**
 * Input for updating documents with restricted permissions.
 * Values that are null are not updated. The writtenExamData field can be
 * used if and only if the type of the document is a written exam.
 */
export type RestrictedDocumentUpdateInput = {
  date?: InputMaybe<Scalars['Date']['input']>;
  /**
   * If true, any already existing metadata is deleted when applying the
   * update. Otherwise, only specified keys are updated (default: false).
   */
  deleteOldMetadata?: InputMaybe<Scalars['Boolean']['input']>;
  examinerIds?: InputMaybe<Array<Scalars['ExaminerId']['input']>>;
  languages?: InputMaybe<Array<Scalars['Language']['input']>>;
  lectureIds?: InputMaybe<Array<Scalars['LectureId']['input']>>;
  metadata?: InputMaybe<Array<MetadataInputPair>>;
  semester?: InputMaybe<Scalars['Semester']['input']>;
  type?: InputMaybe<DocumentType>;
  writtenExamData?: InputMaybe<WrittenExamData>;
};

export type ReturnDepositInput = {
  depositId: Scalars['DepositId']['input'];
  uploadId?: InputMaybe<Scalars['UploadId']['input']>;
};

export type ReturnDepositResult = GeneralError | InvalidIdError | PaymentMethodNegativePriceError | Transaction;

export type RevertInvoicePrintJobError = Error & {
  __typename?: 'RevertInvoicePrintJobError';
  errorCode: Scalars['String']['output'];
  msg: Scalars['String']['output'];
  /** The id of the print job. */
  printJobId: Scalars['UUID']['output'];
};

/**
 * Specifies a category of exams (for a specific lecture)
 * where rewards for uploads are available.
 */
export type RewardCategory = {
  __typename?: 'RewardCategory';
  documentType?: Maybe<DocumentType>;
  language?: Maybe<Scalars['Language']['output']>;
};

/**
 * Available Rounding Modes.
 * New modes might be added, so a client must handle the case, that it doesn't
 * know about a rounding mode.
 */
export enum RoundingMode {
  AwayFromZero = 'AWAY_FROM_ZERO',
  HalfAwayFromZero = 'HALF_AWAY_FROM_ZERO',
  TowardsZero = 'TOWARDS_ZERO'
}

export type SalesStats = {
  __typename?: 'SalesStats';
  totalSales: Scalars['Money']['output'];
  username: Scalars['String']['output'];
};

export type SalesStatsInput = {
  timePeriod: SalesStatsTimePeriod;
};

/** Describes the time period used to calculate the sales stats for. */
export enum SalesStatsTimePeriod {
  Daily = 'DAILY',
  Monthly = 'MONTHLY',
  Weekly = 'WEEKLY',
  Yearly = 'YEARLY'
}

export enum SolutionType {
  None = 'NONE',
  Official = 'OFFICIAL',
  Unofficial = 'UNOFFICIAL'
}

/** This error occurs if a provided (list of) string(s) is longer than allowed. */
export type StringTooLargeError = Error & {
  __typename?: 'StringTooLargeError';
  errorCode: Scalars['String']['output'];
  /** Maximum allowed number of chars for this input. */
  maximumNumChars: Scalars['Int']['output'];
  msg: Scalars['String']['output'];
};

/**
 * Input for either replacing or deleting an optional string. If `value` is
 * null, the string is deleted.
 */
export type StringUpdateInput = {
  value?: InputMaybe<Scalars['String']['input']>;
};

export type Subscription = {
  __typename?: 'Subscription';
  printJobState?: Maybe<PrintJobStateDescription>;
};


export type SubscriptionPrintJobStateArgs = {
  printJobId: Scalars['PrintJobId']['input'];
};

export type Task = {
  /** The user this task is assigned to (if any). */
  assignedUser?: Maybe<UserData>;
  created: Scalars['DateTime']['output'];
  /** Whether the task is in a finished state. */
  isFinished: Scalars['Boolean']['output'];
  taskType: TaskType;
};

export type TaskCursor = {
  __typename?: 'TaskCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<Task>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for tasks. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 */
export type TaskFilter = {
  /**
   * Any task where the assigned user is contained in the provided list.
   * Use a null entry to match unassigned uploads.
   */
  assignedUser?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAfter?: InputMaybe<Scalars['DateTime']['input']>;
  createdBefore?: InputMaybe<Scalars['DateTime']['input']>;
  isFinished?: InputMaybe<Scalars['Boolean']['input']>;
  taskType?: InputMaybe<Array<TaskType>>;
};

/** Possible types of tasks. */
export enum TaskType {
  ExamRequest = 'EXAM_REQUEST',
  Upload = 'UPLOAD'
}

/**
 * A monetary transaction recorded for accounting. Once recorded, a
 * transaction can not be modified. If a transaction needs to be undone,
 * this can be achieved via a new (cancellation) transaction.
 */
export type Transaction = {
  __typename?: 'Transaction';
  accountingPosition: AccountingPosition;
  /** Tag of the order or deposit that is associated to the transaction. */
  associatedTag?: Maybe<Scalars['String']['output']>;
  comment?: Maybe<Scalars['String']['output']>;
  id: Scalars['TransactionId']['output'];
  /**
   * True if this is a storno transaction, i.e. a transaction that undoes
   * another transaction.
   */
  isStorno: Scalars['Boolean']['output'];
  /**
   * True if this transaction is undone (specifically, this means it is not
   * possible to undo the transaction again).
   */
  isUndone: Scalars['Boolean']['output'];
  /**
   * If the transaction is deposit taken/returned, contains the lectures
   * associated to the deposit. This might be useful to distinguish
   * between multiple deposits associated to the same order.
   *
   * Note: For transactions that are read from the database instead of being
   * created by the current mutation, this field is always null.
   */
  lectures?: Maybe<Array<Lecture>>;
  /**
   * The net (netto) value of the transaction. A positive sign
   * represents revenue, a negative sign represents expenditure.
   */
  netValue: Scalars['Money']['output'];
  /** Each transaction has a serial id in ascending order. */
  serialId: Scalars['Int']['output'];
  /** Taxes for this transaction as tenth percent (e.g. 70 = 7%). */
  taxes: Scalars['Int']['output'];
  timestamp: Scalars['DateTime']['output'];
  transactionType: TransactionType;
  /** User who performed the transaction (null if user was not logged in). */
  user?: Maybe<UserData>;
  /**
   * Username of user who performed the transaction (null if user was not
   * logged in).
   */
  username?: Maybe<Scalars['String']['output']>;
  /**
   * The pre-tax (brutto) value of the transaction. A positive sign
   * represents revenue, a negative sign represents expenditure.
   */
  value: Scalars['Money']['output'];
};

/**
 * A general error happened after a transaction was already committed, e.g. after printing some documents during the print process,
 * causing transactions to be undone immediately, possibly with a different payment method.
 */
export type TransactionAbortedError = Error & {
  __typename?: 'TransactionAbortedError';
  /** The already created, but undone transactions */
  abortedTransactions: Array<Transaction>;
  errorCode: Scalars['String']['output'];
  /** The error message if no further reason is specified */
  errorMessage?: Maybe<Scalars['String']['output']>;
  msg: Scalars['String']['output'];
  /** The payment method used to pay the original transactions. */
  paymentMethodId: Scalars['PaymentMethodId']['output'];
  /** The associated print job id usable to revert the invoice instead of undoing it. */
  printJobId: Scalars['PrintJobId']['output'];
  /** The underlying error */
  reason?: Maybe<Error>;
  /** The payment method used to undo the transactions. May differ from the original one and the user should be made aware of this. */
  undoPaymentMethodId: Scalars['PaymentMethodId']['output'];
  /** The transactions created to undo the previously created ones */
  undoTransactions: Array<PreparedUndoTransaction>;
};

export type TransactionCursor = {
  __typename?: 'TransactionCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<Transaction>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for transactions. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 */
export type TransactionFilter = {
  /** Any transaction where the accounting position is this list. */
  accountingPositions?: InputMaybe<Array<Scalars['AccountingPositionId']['input']>>;
  /** Transactions belonging to this billing point. */
  billingPoint?: InputMaybe<Scalars['BillingPointId']['input']>;
  createdAfter?: InputMaybe<Scalars['DateTime']['input']>;
  createdBefore?: InputMaybe<Scalars['DateTime']['input']>;
  isStorno?: InputMaybe<Scalars['Boolean']['input']>;
  isUndone?: InputMaybe<Scalars['Boolean']['input']>;
  /** Any transaction where the tag matches the given pattern. */
  tag?: InputMaybe<Scalars['String']['input']>;
  /** Any transaction where the taxes are in this list. */
  taxes?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** Any transaction whose type is in this list. */
  types?: InputMaybe<Array<TransactionType>>;
  /** Any transaction where the username matches the given pattern. */
  username?: InputMaybe<Scalars['String']['input']>;
  valueGreaterEqual?: InputMaybe<Scalars['Money']['input']>;
  valueLessEqual?: InputMaybe<Scalars['Money']['input']>;
  /** Transactions without billing point. */
  withoutBillingPoint?: InputMaybe<Scalars['Boolean']['input']>;
};

/**
 * A list of transactions. Needed for endpoints that return either multiple
 * transaction or an error, as lists can not be used directly in GQL unions.
 */
export type TransactionList = {
  __typename?: 'TransactionList';
  transactions: Array<Transaction>;
};

export type TransactionResult = GeneralError | Transaction;

export type TransactionSummary = {
  __typename?: 'TransactionSummary';
  /** Summed tax values for included transactions, per tax. */
  perTax: Array<ValueForTaxes>;
  /** Summed values per type of transaction. */
  perType: Array<ValueForType>;
  /** Total (gross/brutto) value of included transactions. */
  totalValue: Scalars['Money']['output'];
};

/**
 * Different categories a transaction can belong to. Determines e.g.
 * whether taxes are applied.
 */
export enum TransactionType {
  AccountingCorrection = 'ACCOUNTING_CORRECTION',
  DepositReturned = 'DEPOSIT_RETURNED',
  DepositTaken = 'DEPOSIT_TAKEN',
  Donation = 'DONATION',
  ExamPrinted = 'EXAM_PRINTED',
  Reward = 'REWARD'
}

export type UndoTransactionResult = GeneralError | PaymentMethodNegativePriceError | RevertInvoicePrintJobError | Transaction;

export type UpdateDepositResult = Deposit | GeneralError | InvalidIdError | StringTooLargeError;

/** Note that it is possible here to use `... on Document`. */
export type UpdateDocumentDataResult = GeneralError | InvalidIdError | MetadataError | OralExam | WrittenExam;

/** Note that it is possible here to use `... on Document`. */
export type UpdateDocumentFileResult = FileTooLargeError | GeneralError | InvalidIdError | OralExam | WrittenExam;

export type UpdateExaminerResult = Examiner | GeneralError | InvalidIdError | StringTooLargeError;

export type UpdateInformationBannerResult = GeneralError | InformationBanner | InvalidIdError;

export type UpdateOrderResult = GeneralError | InvalidIdError | Order;

export type UpdateUploadDepositResult = DocumentUpload | GeneralError | InvalidIdError;

export type UpdateUploadStateResult = DocumentUpload | GeneralError | InvalidIdError;

export type UpdateUploadTagResult = DocumentUpload | GeneralError | InvalidIdError | StringTooLargeError;

export type UpdateUserDataResult = GeneralError | StringTooLargeError | User;

export type UploadCursor = {
  __typename?: 'UploadCursor';
  cursor?: Maybe<Scalars['Cursor']['output']>;
  results: Array<DocumentUpload>;
  /** Number of available results (starting with the first result). */
  totalAvailable: Scalars['Int']['output'];
};

/**
 * Defines a filter for uploads. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 *
 * It is possible to filter by document data via the according field.
 */
export type UploadFilter = {
  /**
   * Any upload where the assigned user is contained in the provided list.
   * Use a null entry to match unassigned uploads.
   */
  assignedUser?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAfter?: InputMaybe<Scalars['DateTime']['input']>;
  createdBefore?: InputMaybe<Scalars['DateTime']['input']>;
  depositAvailable?: InputMaybe<Scalars['Boolean']['input']>;
  /** Applies the filter to the associated document of the upload. */
  document?: InputMaybe<DocumentFilter>;
  rewardAvailable?: InputMaybe<Scalars['Boolean']['input']>;
  state?: InputMaybe<Array<UploadState>>;
  /** Any upload where the tag matches the given pattern. */
  tag?: InputMaybe<Scalars['String']['input']>;
  /** Whether the tag is null. */
  tagIsPresent?: InputMaybe<Scalars['Boolean']['input']>;
};

export type UploadResult = DocumentUpload | FileTooLargeError | GeneralError | InvalidIdError | MetadataError;

/**
 * Used to purport whether deposit and/or reward can be paid out. Note that
 * this is orthogonal to whether an upload is published, i.e. an upload might
 * not be published even if approved.
 */
export enum UploadState {
  /** Upload was checked and the deposit (or reward) can be returned. */
  Approved = 'APPROVED',
  /** Document was uploaded by a student, but it is not checked yet. */
  Pending = 'PENDING',
  /** Upload was checked and the deposit should _not_ be returned. */
  Rejected = 'REJECTED'
}

/**
 * Input for updating data related to the state of an upload.
 * Values that are null are not updated.
 */
export type UploadStateInput = {
  depositAvailable?: InputMaybe<Scalars['Boolean']['input']>;
  rewardAvailable?: InputMaybe<Scalars['Boolean']['input']>;
  state?: InputMaybe<UploadState>;
};

export type UploadWithTagResult = DocumentUpload | FileTooLargeError | GeneralError | InvalidIdError | MetadataError | StringTooLargeError;

export type User = {
  __typename?: 'User';
  displayName?: Maybe<Scalars['String']['output']>;
  id: Scalars['UUID']['output'];
  identifier: Scalars['String']['output'];
  role: UserRoles;
  /** Key-value pairs of user specific data (e.g. preferences). */
  userSpecificData: Array<KeyValuePair>;
};

/**
 * Data of a user that may be visible to other users
 * (e.g. when assigned to a task.)
 */
export type UserData = {
  __typename?: 'UserData';
  displayName?: Maybe<Scalars['String']['output']>;
  identifier: Scalars['String']['output'];
};

/**
 * Defines a filter for users. The fields have OR semantic, i.e. all
 * elements that satisfy any of the specified fields are returned.
 * At least one field must be present.
 */
export type UserFilter = {
  /** Any user where the display name matches the given pattern. */
  displayName?: InputMaybe<Scalars['String']['input']>;
  hasAnAssignedTask?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * Returns only users that have an assigned task which type is contained
   * in the provided list.
   */
  hasAnAssignedTaskOfType?: InputMaybe<Array<TaskType>>;
  /** Any user where the identifier matches the given pattern. */
  identifier?: InputMaybe<Scalars['String']['input']>;
};

/** Currently only used to differentiate between assignable users (=clerk) or plain users (=customers). */
export enum UserRoles {
  Clerk = 'CLERK',
  Customer = 'CUSTOMER'
}

export type ValidateExaminer = Examiner | InvalidIdError;

export type ValidateLecture = InvalidIdError | Lecture;

export type ValueForTaxes = {
  __typename?: 'ValueForTaxes';
  taxes: Scalars['Int']['output'];
  value: Scalars['Money']['output'];
};

export type ValueForType = {
  __typename?: 'ValueForType';
  netValue: Scalars['Money']['output'];
  transactionType: TransactionType;
  value: Scalars['Money']['output'];
};

/**
 * An exam that is written by the students.
 *
 * There is not always an official solution of the exam available, which is
 * represented by the "solution" field.
 */
export type WrittenExam = Document & {
  __typename?: 'WrittenExam';
  date: Scalars['Date']['output'];
  /** Whether the file is publicly downloadable without permissions. */
  downloadable: Scalars['Boolean']['output'];
  examiners: Array<Examiner>;
  faculty: Faculty;
  /**
   * Link to associated PDF file (might not exist yet).
   *
   * The file is also null if the document is not downloadable and
   * the user doesn't have special permissions to download it.
   *
   * Note that when accessing the link, the client must include the same
   * authentication header as for GQL endpoints in order to gain access to
   * non-downloadable files.
   */
  file?: Maybe<Scalars['Url']['output']>;
  id: Scalars['DocumentId']['output'];
  internalComment?: Maybe<Scalars['String']['output']>;
  languages: Array<Scalars['Language']['output']>;
  /**
   * Timestamp of last change to the associated file
   * (or the creation of the document, if no file exists).
   */
  lastUpdated: Scalars['DateTime']['output'];
  lectures: Array<Lecture>;
  /**
   * Metadata of the document. Corresponds to the metadata definition for
   * this document type in config.documents.
   *
   * Note: It is possible that legacy documents have no metadata at all.
   */
  metadata: Array<MetadataPair>;
  /** Number of pages of associated file. */
  numPages?: Maybe<Scalars['Int']['output']>;
  /**
   * Link to the original PDF file (i.e., before processing).
   *
   * Note that when accessing the link, the client must include the same
   * authentication header as for GQL endpoints.
   */
  originalFile?: Maybe<Scalars['Url']['output']>;
  /**
   * If not public, the object is only accessible by
   * users with the necessary permissions.
   */
  public: Scalars['Boolean']['output'];
  publicComment?: Maybe<Scalars['String']['output']>;
  publishedOn?: Maybe<Scalars['Date']['output']>;
  /** Rating for student-created documents. */
  rating: Rating;
  semester: Scalars['Semester']['output'];
  solution: SolutionType;
  type: DocumentType;
  /**
   * True if all associated lectures and examiners are validated. A
   * document must be validated before it can be published.
   */
  validated: Scalars['Boolean']['output'];
  writtenType: WrittenExamType;
};

/**
 * Provides input data that is specific to written exams
 * (in addition to general document data).
 */
export type WrittenExamData = {
  solutionType: SolutionType;
};

export enum WrittenExamType {
  Exam = 'EXAM',
  Mock = 'MOCK',
  Transcript = 'TRANSCRIPT'
}

export type AccountingCorrectionMutationVariables = Exact<{
  amount: Scalars['Money']['input'];
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  canQueryFinanceData: Scalars['Boolean']['input'];
}>;


export type AccountingCorrectionMutation = { __typename?: 'Mutation', recordAccountingCorrection: { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'Transaction', id: string, serialId?: number, value: number, netValue: number, isUndone: boolean, isStorno: boolean, taxes: number, associatedTag?: string | null, transactionType: TransactionType, timestamp: string, username?: string | null, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string } } };

export type GetDepositsQueryVariables = Exact<{
  filters: Array<DepositFilter> | DepositFilter;
}>;


export type GetDepositsQuery = { __typename?: 'Query', deposits: { __typename?: 'DepositCursor', results: Array<{ __typename?: 'Deposit', id: string, tag: string, created: string, value: number, lectures: Array<{ __typename?: 'Lecture', displayName: string }> }> } };

export type TagDataQueryVariables = Exact<{
  validatedFilter?: InputMaybe<Scalars['Boolean']['input']>;
}>;


export type TagDataQuery = { __typename?: 'Query', examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string, validated: boolean }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string, aliases: Array<string>, validated: boolean }>, faculties: Array<{ __typename?: 'Faculty', id: string, displayName: string }> };

export type FetchDocumentDetailDataQueryVariables = Exact<{
  documentId: Scalars['DocumentId']['input'];
  hasMetadataPermission: Scalars['Boolean']['input'];
  hasInternalDataPermission: Scalars['Boolean']['input'];
}>;


export type FetchDocumentDetailDataQuery = { __typename?: 'Query', documentsById: Array<{ __typename?: 'OralExam', id: string, date: string, semester: string, publicComment?: string | null, internalComment?: string | null, publishedOn?: string | null, downloadable: boolean, type: DocumentType, file?: string | null, public: boolean, languages: Array<string>, rating: Rating, faculty: { __typename?: 'Faculty', displayName: string, id: string }, lectures: Array<{ __typename?: 'Lecture', displayName: string, id: string }>, examiners: Array<{ __typename?: 'Examiner', displayName: string, id: string }>, metadata?: Array<{ __typename?: 'MetadataPair', key: string, value: { __typename?: 'MetadataBoolean', json: string } | { __typename?: 'MetadataDate', json: string } | { __typename?: 'MetadataFloat', json: string } | { __typename?: 'MetadataInt', json: string } | { __typename?: 'MetadataList', json: string } | { __typename?: 'MetadataSemester', json: string } | { __typename?: 'MetadataString', json: string } }> } | { __typename?: 'WrittenExam', solution: SolutionType, id: string, date: string, semester: string, publicComment?: string | null, internalComment?: string | null, publishedOn?: string | null, downloadable: boolean, type: DocumentType, file?: string | null, public: boolean, languages: Array<string>, rating: Rating, faculty: { __typename?: 'Faculty', displayName: string, id: string }, lectures: Array<{ __typename?: 'Lecture', displayName: string, id: string }>, examiners: Array<{ __typename?: 'Examiner', displayName: string, id: string }>, metadata?: Array<{ __typename?: 'MetadataPair', key: string, value: { __typename?: 'MetadataBoolean', json: string } | { __typename?: 'MetadataDate', json: string } | { __typename?: 'MetadataFloat', json: string } | { __typename?: 'MetadataInt', json: string } | { __typename?: 'MetadataList', json: string } | { __typename?: 'MetadataSemester', json: string } | { __typename?: 'MetadataString', json: string } }> } | null> };

export type FetchDocumentDataMobileQueryVariables = Exact<{
  filters: Array<DocumentFilter> | DocumentFilter;
  itemsPerPage: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  hasInternalDataPermission: Scalars['Boolean']['input'];
}>;


export type FetchDocumentDataMobileQuery = { __typename?: 'Query', documents: { __typename?: 'DocumentCursor', totalAvailable: number, cursor?: unknown | null, results: Array<{ __typename?: 'OralExam', id: string, type: DocumentType, internalComment?: string | null, publicComment?: string | null, languages: Array<string>, numPages?: number | null, semester: string, rating: Rating, downloadable: boolean, file?: string | null, public: boolean, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string, comment?: string | null, availableRewards: Array<{ __typename?: 'RewardCategory', documentType?: DocumentType | null, language?: string | null }> }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> } | { __typename?: 'WrittenExam', solution: SolutionType, id: string, type: DocumentType, internalComment?: string | null, publicComment?: string | null, languages: Array<string>, numPages?: number | null, semester: string, rating: Rating, downloadable: boolean, file?: string | null, public: boolean, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string, comment?: string | null, availableRewards: Array<{ __typename?: 'RewardCategory', documentType?: DocumentType | null, language?: string | null }> }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> }> } };

export type FetchDocumentDataQueryVariables = Exact<{
  filters: Array<DocumentFilter> | DocumentFilter;
  itemsPerPage: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  hasInternalDataPermission: Scalars['Boolean']['input'];
}>;


export type FetchDocumentDataQuery = { __typename?: 'Query', documents: { __typename?: 'DocumentCursor', totalAvailable: number, cursor?: unknown | null, results: Array<{ __typename?: 'OralExam', id: string, type: DocumentType, internalComment?: string | null, publicComment?: string | null, languages: Array<string>, numPages?: number | null, semester: string, rating: Rating, downloadable: boolean, file?: string | null, public: boolean, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string, comment?: string | null, availableRewards: Array<{ __typename?: 'RewardCategory', documentType?: DocumentType | null, language?: string | null }> }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> } | { __typename?: 'WrittenExam', solution: SolutionType, id: string, type: DocumentType, internalComment?: string | null, publicComment?: string | null, languages: Array<string>, numPages?: number | null, semester: string, rating: Rating, downloadable: boolean, file?: string | null, public: boolean, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string, comment?: string | null, availableRewards: Array<{ __typename?: 'RewardCategory', documentType?: DocumentType | null, language?: string | null }> }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> }> } };

export type GetMetadataForExamRequestDetailQueryVariables = Exact<{
  documentId: Scalars['DocumentId']['input'];
}>;


export type GetMetadataForExamRequestDetailQuery = { __typename?: 'Query', documentsById: Array<{ __typename?: 'OralExam', metadata: Array<{ __typename?: 'MetadataPair', key: string, type: string, value: { __typename?: 'MetadataBoolean', json: string } | { __typename?: 'MetadataDate', json: string } | { __typename?: 'MetadataFloat', json: string } | { __typename?: 'MetadataInt', json: string } | { __typename?: 'MetadataList', json: string } | { __typename?: 'MetadataSemester', json: string } | { __typename?: 'MetadataString', json: string } }> } | { __typename?: 'WrittenExam', metadata: Array<{ __typename?: 'MetadataPair', key: string, type: string, value: { __typename?: 'MetadataBoolean', json: string } | { __typename?: 'MetadataDate', json: string } | { __typename?: 'MetadataFloat', json: string } | { __typename?: 'MetadataInt', json: string } | { __typename?: 'MetadataList', json: string } | { __typename?: 'MetadataSemester', json: string } | { __typename?: 'MetadataString', json: string } }> } | null> };

export type GetExamRequestsForKanbanQueryVariables = Exact<{
  filters: Array<ExamRequestFilter> | ExamRequestFilter;
  count: Scalars['Int']['input'];
}>;


export type GetExamRequestsForKanbanQuery = { __typename?: 'Query', examRequests: { __typename?: 'ExamRequestCursor', results: Array<{ __typename?: 'ExamRequest', id: string, created: string, state: RequestState, assignedUser?: { __typename?: 'UserData', identifier: string, displayName?: string | null } | null, document: { __typename?: 'OralExam', semester: string, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> } | { __typename?: 'WrittenExam', semester: string, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> } }> } };

export type GetAssignableUserQueryVariables = Exact<{
  filters: Array<UserFilter> | UserFilter;
}>;


export type GetAssignableUserQuery = { __typename?: 'Query', users: Array<{ __typename?: 'UserData', identifier: string, displayName?: string | null }> };

export type CreateInformationBannerMutationVariables = Exact<{
  startTime: Scalars['DateTime']['input'];
  endTime?: InputMaybe<Scalars['DateTime']['input']>;
  texts: Array<InformationBannerTextInput> | InformationBannerTextInput;
  visibleAfter?: InputMaybe<Scalars['DateTime']['input']>;
  type: InformationBannerType;
}>;


export type CreateInformationBannerMutation = { __typename?: 'Mutation', createInformationBanner: { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InformationBanner', creationTime: string, endTime?: string | null, id: string, startTime: string, type: InformationBannerType, visibleAfter?: string | null, texts: Array<{ __typename?: 'InformationBannerText', languageCode: string, title: string, text?: string | null }> } | { __typename?: 'InvalidIdError', dataKind: DataKind, errorCode: string, invalidId: string, msg: string } };

export type ActiveInformationBannersQueryVariables = Exact<{ [key: string]: never; }>;


export type ActiveInformationBannersQuery = { __typename?: 'Query', activeInformationBanners: Array<{ __typename?: 'InformationBanner', id: string, type: InformationBannerType, startTime: string, endTime?: string | null, texts: Array<{ __typename?: 'InformationBannerText', languageCode: string, title: string, text?: string | null }> }> };

export type AllInformationBannersQueryQueryVariables = Exact<{
  filters: Array<InformationBannerFilter> | InformationBannerFilter;
  itemsPerPage: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
}>;


export type AllInformationBannersQueryQuery = { __typename?: 'Query', allInformationBanners: { __typename?: 'InformationBannerCursor', totalAvailable: number, cursor?: unknown | null, results: Array<{ __typename?: 'InformationBanner', creationTime: string, endTime?: string | null, id: string, type: InformationBannerType, startTime: string, visibleAfter?: string | null, texts: Array<{ __typename?: 'InformationBannerText', languageCode: string, text?: string | null, title: string }> }> } };

export type DeleteInformationBannerMutationVariables = Exact<{
  deleteInformationBannerId: Scalars['InformationBannerId']['input'];
}>;


export type DeleteInformationBannerMutation = { __typename?: 'Mutation', deleteInformationBanner: { __typename?: 'InformationBanner', id: string } | { __typename?: 'InvalidIdError', invalidId: string, msg: string, errorCode: string, dataKind: DataKind } };

export type UpdateInformationBannerMutationVariables = Exact<{
  updateInformationBannerId: Scalars['InformationBannerId']['input'];
  type?: InputMaybe<InformationBannerType>;
  texts: Array<InformationBannerTextInput> | InformationBannerTextInput;
  startTime?: InputMaybe<Scalars['DateTime']['input']>;
  endTime?: InputMaybe<Scalars['DateTime']['input']>;
  visibleAfter?: InputMaybe<Scalars['DateTime']['input']>;
}>;


export type UpdateInformationBannerMutation = { __typename?: 'Mutation', updateInformationBanner: { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InformationBanner', id: string, creationTime: string, startTime: string, endTime?: string | null, visibleAfter?: string | null, type: InformationBannerType, texts: Array<{ __typename?: 'InformationBannerText', languageCode: string, text?: string | null, title: string }> } | { __typename?: 'InvalidIdError', errorCode: string, msg: string, dataKind: DataKind, invalidId: string } };

export type GetMetadataForUploadQueryVariables = Exact<{
  documentId: Scalars['DocumentId']['input'];
}>;


export type GetMetadataForUploadQuery = { __typename?: 'Query', documentsById: Array<{ __typename?: 'OralExam', metadata: Array<{ __typename?: 'MetadataPair', key: string, type: string, value: { __typename?: 'MetadataBoolean', json: string } | { __typename?: 'MetadataDate', json: string } | { __typename?: 'MetadataFloat', json: string } | { __typename?: 'MetadataInt', json: string } | { __typename?: 'MetadataList', json: string } | { __typename?: 'MetadataSemester', json: string } | { __typename?: 'MetadataString', json: string } }> } | { __typename?: 'WrittenExam', metadata: Array<{ __typename?: 'MetadataPair', key: string, type: string, value: { __typename?: 'MetadataBoolean', json: string } | { __typename?: 'MetadataDate', json: string } | { __typename?: 'MetadataFloat', json: string } | { __typename?: 'MetadataInt', json: string } | { __typename?: 'MetadataList', json: string } | { __typename?: 'MetadataSemester', json: string } | { __typename?: 'MetadataString', json: string } }> } | null> };

export type RevertPrintJobMutationVariables = Exact<{
  printJobId: Scalars['PrintJobId']['input'];
}>;


export type RevertPrintJobMutation = { __typename?: 'Mutation', revertPrintJob: { __typename?: 'FinalizePrintJobTransactions', invoiceReverted: boolean, transactions: Array<{ __typename?: 'Transaction', id: string, value: number, netValue: number, taxes: number, associatedTag?: string | null, transactionType: TransactionType, timestamp: string, username?: string | null, isUndone: boolean, isStorno: boolean, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string } }> } | { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InvalidIdError', errorCode: string, msg: string, dataKind: DataKind, invalidId: string } | { __typename?: 'PaymentMethodNegativePriceError', errorCode: string, msg: string } };

export type PreparedUndoTransactionsOfPrintJobQueryVariables = Exact<{
  printJobId: Scalars['PrintJobId']['input'];
}>;


export type PreparedUndoTransactionsOfPrintJobQuery = { __typename?: 'Query', preparedUndoTransactionsOfPrintJob: Array<{ __typename?: 'PreparedUndoTransaction', id: string, value: number, transactionType: TransactionType, paymentMethodId: string, accountingPositionId: string }> };

export type UploadProtocolMutationVariables = Exact<{
  tag: Scalars['String']['input'];
  data: RestrictedDocumentInput;
  file: Scalars['Upload']['input'];
}>;


export type UploadProtocolMutation = { __typename?: 'Mutation', createUploadForTag: { __typename: 'DocumentUpload', id: string, rewardAvailable: boolean, tag?: string | null } | { __typename: 'FileTooLargeError', errorCode: string, msg: string } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', msg: string, errorCode: string } | { __typename: 'MetadataError', errorCode: string, msg: string } | { __typename: 'StringTooLargeError', errorCode: string, msg: string } };

export type CreatePreviewMutationVariables = Exact<{
  data: RestrictedDocumentInput;
  file: Scalars['Upload']['input'];
}>;


export type CreatePreviewMutation = { __typename?: 'Mutation', createPreview: { __typename: 'FileTooLargeError', errorCode: string, msg: string } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', msg: string, errorCode: string } | { __typename: 'MetadataError', errorCode: string, msg: string } | { __typename: 'Preview', file: string } };

export type UploadsQueryVariables = Exact<{
  itemsPerPage: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<UploadFilter> | UploadFilter;
}>;


export type UploadsQuery = { __typename?: 'Query', uploads: { __typename?: 'UploadCursor', totalAvailable: number, cursor?: unknown | null, results: Array<{ __typename?: 'DocumentUpload', id: string, tag?: string | null, created: string, state: UploadState, rewardAvailable: boolean, depositAvailable: boolean, document: { __typename?: 'OralExam', file?: string | null, type: DocumentType, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> } | { __typename?: 'WrittenExam', file?: string | null, type: DocumentType, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> }, deposit?: { __typename?: 'Deposit', id: string, tag: string, value: number } | null }> } };

export type GetDepositsToReturnQueryVariables = Exact<{
  itemsPerPage: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  filters: Array<DepositFilter> | DepositFilter;
}>;


export type GetDepositsToReturnQuery = { __typename?: 'Query', deposits: { __typename?: 'DepositCursor', cursor?: unknown | null, totalAvailable: number, results: Array<{ __typename?: 'Deposit', id: string, tag: string, created: string, value: number, lectures: Array<{ __typename?: 'Lecture', displayName: string }> }> } };

export type FetchDocumentForAdministrationQueryVariables = Exact<{
  filters: Array<DocumentFilter> | DocumentFilter;
  itemsPerPage: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
}>;


export type FetchDocumentForAdministrationQuery = { __typename?: 'Query', documents: { __typename?: 'DocumentCursor', totalAvailable: number, cursor?: unknown | null, results: Array<{ __typename?: 'OralExam', id: string, type: DocumentType, semester: string, languages: Array<string>, rating: Rating, lectures: Array<{ __typename?: 'Lecture', displayName: string }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> } | { __typename?: 'WrittenExam', solution: SolutionType, id: string, type: DocumentType, semester: string, languages: Array<string>, rating: Rating, lectures: Array<{ __typename?: 'Lecture', displayName: string }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> }> } };

export type SingleExamRequestQueryVariables = Exact<{
  request: Scalars['RequestId']['input'];
  hasInternalDocumentPermission: Scalars['Boolean']['input'];
  hasAccessUserData: Scalars['Boolean']['input'];
}>;


export type SingleExamRequestQuery = { __typename?: 'Query', examRequestsById: Array<{ __typename?: 'ExamRequest', id: string, state: RequestState, created: string, assignedUser?: { __typename?: 'UserData', identifier: string, displayName?: string | null } | null, document: { __typename?: 'OralExam', id: string, semester: string, downloadable: boolean, date: string, type: DocumentType, file?: string | null, originalFile?: string | null, public: boolean, languages: Array<string>, rating: Rating, publicComment?: string | null, internalComment?: string | null, faculty: { __typename?: 'Faculty', id: string, displayName: string }, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }> } | { __typename?: 'WrittenExam', solution: SolutionType, id: string, semester: string, downloadable: boolean, date: string, type: DocumentType, file?: string | null, originalFile?: string | null, public: boolean, languages: Array<string>, rating: Rating, publicComment?: string | null, internalComment?: string | null, faculty: { __typename?: 'Faculty', id: string, displayName: string }, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }> } } | null> };

export type LoginMutationVariables = Exact<{
  username: Scalars['String']['input'];
  password: Scalars['String']['input'];
  provider: Scalars['AuthProviderId']['input'];
}>;


export type LoginMutation = { __typename?: 'Mutation', login: { __typename: 'Credentials', token: string, permissions: Array<Permission>, user: { __typename: 'User', id: string, identifier: string, role: UserRoles, displayName?: string | null, userSpecificData: Array<{ __typename?: 'KeyValuePair', key: string, value: string }> } } | { __typename: 'GeneralError', errorCode: string, msg: string } };

export type GetCurrentActorQueryVariables = Exact<{ [key: string]: never; }>;


export type GetCurrentActorQuery = { __typename: 'Query', me: { __typename?: 'Actor', permissions: Array<Permission>, user?: { __typename?: 'User', id: string, identifier: string, role: UserRoles, displayName?: string | null, userSpecificData: Array<{ __typename?: 'KeyValuePair', key: string, value: string }> } | null } };

export type AccountingPositionsQueryVariables = Exact<{ [key: string]: never; }>;


export type AccountingPositionsQuery = { __typename?: 'Query', accountingPositions: Array<{ __typename?: 'AccountingPosition', id: string, name: string }> };

export type PrintersAndAccoutingPositionsQueryVariables = Exact<{ [key: string]: never; }>;


export type PrintersAndAccoutingPositionsQuery = { __typename?: 'Query', config: { __typename?: 'Config', printers: Array<{ __typename?: 'Printer', id: string, name: string, accountingPositions: Array<{ __typename?: 'AccountingPosition', id: string }> }> } };

export type PaymentMethodQueryVariables = Exact<{ [key: string]: never; }>;


export type PaymentMethodQuery = { __typename?: 'Query', paymentMethods: Array<{ __typename?: 'PaymentMethod', id: string, name: string, canPayout: boolean, failureProne: boolean }> };

export type DefaultPaymentMethodQueryVariables = Exact<{ [key: string]: never; }>;


export type DefaultPaymentMethodQuery = { __typename?: 'Query', defaultPaymentMethod?: { __typename?: 'PaymentMethod', id: string, name: string, canPayout: boolean, failureProne: boolean } | null };

export type DefaultAccountingPositionQueryVariables = Exact<{ [key: string]: never; }>;


export type DefaultAccountingPositionQuery = { __typename?: 'Query', defaultAccountingPosition?: { __typename?: 'AccountingPosition', id: string, name: string } | null };

export type AllAuthProvidersQueryVariables = Exact<{ [key: string]: never; }>;


export type AllAuthProvidersQuery = { __typename?: 'Query', authProviders: Array<{ __typename?: 'AuthProviderInfo', flowType: AuthFlowTypes, id: string }> };

export type CreateDepositMutationVariables = Exact<{
  data: DepositInput;
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  canQueryFinanceData: Scalars['Boolean']['input'];
}>;


export type CreateDepositMutation = { __typename?: 'Mutation', createDeposit: { __typename: 'GeneralError', msg: string, errorCode: string } | { __typename: 'InvalidIdError', msg: string, errorCode: string } | { __typename: 'StringTooLargeError', msg: string, errorCode: string } | { __typename: 'Transaction', associatedTag?: string | null, id: string, isUndone: boolean, isStorno: boolean, netValue: number, serialId?: number, username?: string | null, taxes: number, timestamp: string, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string, billingPoints: Array<{ __typename?: 'BillingPoint', id: string, timestamp: string }> }, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null } };

export type GetPriceQueryVariables = Exact<{
  numDeposits: Scalars['Int']['input'];
  documentIds: Array<Scalars['DocumentId']['input']> | Scalars['DocumentId']['input'];
  donation: Scalars['Money']['input'];
}>;


export type GetPriceQuery = { __typename?: 'Query', config: { __typename?: 'Config', price: { __typename?: 'PriceConfig', perOralExamDeposit: number } }, price: { __typename: 'GeneralError', msg: string, errorCode: string } | { __typename: 'InvalidIdError', invalidId: string, msg: string, errorCode: string } | { __typename: 'Prices', exams: number, deposits: number, donation: number, total: number } };

export type PrepareDocumentsForPrintingMutationVariables = Exact<{
  documentIds: Array<Scalars['DocumentId']['input']> | Scalars['DocumentId']['input'];
}>;


export type PrepareDocumentsForPrintingMutation = { __typename?: 'Mutation', prepareDocumentsForPrinting: { __typename?: 'DocumentIdList', documentIds: Array<string> } | { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InvalidIdError', errorCode: string, msg: string, dataKind: DataKind, invalidId: string } };

export type PrintDocumentsMutationVariables = Exact<{
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  deposits: Array<Array<Scalars['LectureId']['input']> | Scalars['LectureId']['input']> | Array<Scalars['LectureId']['input']> | Scalars['LectureId']['input'];
  documentIds: Array<Scalars['DocumentId']['input']> | Scalars['DocumentId']['input'];
  printerId: Scalars['PrinterId']['input'];
  tag: Scalars['String']['input'];
  donation: Scalars['Money']['input'];
  totalPrice: Scalars['Money']['input'];
  forceDepositsAndRewards: Scalars['Boolean']['input'];
  returnedDeposits: Array<ReturnDepositInput> | ReturnDepositInput;
  canQueryFinanceData: Scalars['Boolean']['input'];
}>;


export type PrintDocumentsMutation = { __typename?: 'Mutation', printDocuments: { __typename: 'GeneralError', msg: string, errorCode: string } | { __typename: 'InvalidIdError', msg: string, errorCode: string } | { __typename: 'PaymentMethodNegativePriceError', msg: string, errorCode: string } | { __typename: 'PriceError', msg: string, errorCode: string, correctPrice: number } | { __typename: 'StringTooLargeError', msg: string, errorCode: string } | { __typename: 'TransactionAbortedError', msg: string, errorCode: string, paymentMethodId: string, printJobId: string, undoPaymentMethodId: string, reason?: { __typename?: 'FileTooLargeError', errorCode: string, msg: string } | { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InvalidIdError', errorCode: string, msg: string } | { __typename?: 'MetadataError', errorCode: string, msg: string } | { __typename?: 'PaymentMethodNegativePriceError', errorCode: string, msg: string } | { __typename?: 'PriceError', errorCode: string, msg: string } | { __typename?: 'RevertInvoicePrintJobError', errorCode: string, msg: string } | { __typename?: 'StringTooLargeError', errorCode: string, msg: string } | { __typename?: 'TransactionAbortedError', errorCode: string, msg: string } | null, abortedTransactions: Array<{ __typename?: 'Transaction', associatedTag?: string | null, id: string, isUndone: boolean, isStorno: boolean, netValue: number, serialId?: number, username?: string | null, taxes: number, timestamp: string, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string, billingPoints: Array<{ __typename?: 'BillingPoint', id: string, timestamp: string }> }, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null }>, undoTransactions: Array<{ __typename?: 'PreparedUndoTransaction', id: string, username?: string | null, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string, billingPoints: Array<{ __typename?: 'BillingPoint', id: string, timestamp: string }> } }> } | { __typename: 'TransactionList', transactions: Array<{ __typename?: 'Transaction', associatedTag?: string | null, id: string, isUndone: boolean, isStorno: boolean, netValue: number, serialId?: number, username?: string | null, taxes: number, timestamp: string, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string, billingPoints: Array<{ __typename?: 'BillingPoint', id: string, timestamp: string }> }, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null }> } };

export type SubmitDocumentsPrintJobMutationVariables = Exact<{
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  deposits: Array<Array<Scalars['LectureId']['input']> | Scalars['LectureId']['input']> | Array<Scalars['LectureId']['input']> | Scalars['LectureId']['input'];
  documentIds: Array<Scalars['DocumentId']['input']> | Scalars['DocumentId']['input'];
  printerId: Scalars['PrinterId']['input'];
  tag: Scalars['String']['input'];
  donation: Scalars['Money']['input'];
  totalPrice: Scalars['Money']['input'];
  forceDepositsAndRewards: Scalars['Boolean']['input'];
  returnedDeposits: Array<ReturnDepositInput> | ReturnDepositInput;
  canQueryFinanceData: Scalars['Boolean']['input'];
}>;


export type SubmitDocumentsPrintJobMutation = { __typename?: 'Mutation', submitPrintDocumentsJob: { __typename: 'GeneralError', msg: string, errorCode: string } | { __typename: 'InvalidIdError', msg: string, errorCode: string } | { __typename: 'PaymentMethodNegativePriceError', msg: string, errorCode: string } | { __typename: 'PriceError', msg: string, errorCode: string, correctPrice: number } | { __typename: 'PrintJob', id: string, state: PrintJobState, created: string, username?: string | null, numPages: number, documents: Array<{ __typename?: 'OralExam', lectures: Array<{ __typename?: 'Lecture', displayName: string }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> } | { __typename?: 'WrittenExam', lectures: Array<{ __typename?: 'Lecture', displayName: string }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> }>, transactions: Array<{ __typename?: 'Transaction', value: number, associatedTag?: string | null, transactionType: TransactionType, timestamp: string, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string } }> } | { __typename: 'StringTooLargeError', msg: string, errorCode: string } | { __typename: 'TransactionAbortedError', msg: string, errorCode: string, paymentMethodId: string, printJobId: string, undoPaymentMethodId: string, reason?: { __typename?: 'FileTooLargeError', errorCode: string, msg: string } | { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InvalidIdError', errorCode: string, msg: string } | { __typename?: 'MetadataError', errorCode: string, msg: string } | { __typename?: 'PaymentMethodNegativePriceError', errorCode: string, msg: string } | { __typename?: 'PriceError', errorCode: string, msg: string } | { __typename?: 'RevertInvoicePrintJobError', errorCode: string, msg: string } | { __typename?: 'StringTooLargeError', errorCode: string, msg: string } | { __typename?: 'TransactionAbortedError', errorCode: string, msg: string } | null, abortedTransactions: Array<{ __typename?: 'Transaction', associatedTag?: string | null, id: string, isUndone: boolean, isStorno: boolean, netValue: number, serialId?: number, username?: string | null, taxes: number, timestamp: string, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string, billingPoints: Array<{ __typename?: 'BillingPoint', id: string, timestamp: string }> }, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null }>, undoTransactions: Array<{ __typename?: 'PreparedUndoTransaction', id: string, username?: string | null, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string, billingPoints: Array<{ __typename?: 'BillingPoint', id: string, timestamp: string }> } }> } };

export type RecordDonationMutationVariables = Exact<{
  donation: Scalars['Money']['input'];
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  canQueryFinanceData: Scalars['Boolean']['input'];
}>;


export type RecordDonationMutation = { __typename?: 'Mutation', recordDonation: { __typename: 'GeneralError', msg: string, errorCode: string } | { __typename: 'Transaction', associatedTag?: string | null, id: string, isUndone: boolean, isStorno: boolean, netValue: number, serialId?: number, username?: string | null, taxes: number, timestamp: string, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string, billingPoints: Array<{ __typename?: 'BillingPoint', id: string, timestamp: string }> }, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null } };

export type ReturnDepositMutationVariables = Exact<{
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  depositId: Scalars['DepositId']['input'];
  force: Scalars['Boolean']['input'];
  uploadId?: InputMaybe<Scalars['UploadId']['input']>;
}>;


export type ReturnDepositMutation = { __typename?: 'Mutation', returnDeposit: { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'PaymentMethodNegativePriceError', errorCode: string, msg: string } | { __typename: 'Transaction', associatedTag?: string | null, id: string, isUndone: boolean, isStorno: boolean, netValue: number, taxes: number, timestamp: string, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string }, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null } };

export type PayoutRewardMutationVariables = Exact<{
  paymentMethodId: Scalars['PaymentMethodId']['input'];
  accountingPositionId: Scalars['AccountingPositionId']['input'];
  uploadId: Scalars['UploadId']['input'];
  force: Scalars['Boolean']['input'];
}>;


export type PayoutRewardMutation = { __typename?: 'Mutation', payoutReward: { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'PaymentMethodNegativePriceError', errorCode: string, msg: string } | { __typename: 'Transaction', associatedTag?: string | null, id: string, isUndone: boolean, isStorno: boolean, netValue: number, taxes: number, timestamp: string, transactionType: TransactionType, value: number, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string }, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null } };

export type GetExamRequestsQueryVariables = Exact<{
  filters: Array<ExamRequestFilter> | ExamRequestFilter;
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  count?: InputMaybe<Scalars['Int']['input']>;
  canAssignUsers: Scalars['Boolean']['input'];
  hasInternalDataPermission: Scalars['Boolean']['input'];
}>;


export type GetExamRequestsQuery = { __typename?: 'Query', examRequests: { __typename?: 'ExamRequestCursor', cursor?: unknown | null, totalAvailable: number, results: Array<{ __typename?: 'ExamRequest', id: string, state: RequestState, created: string, assignedUser?: { __typename?: 'UserData', identifier: string, displayName?: string | null } | null, document: { __typename?: 'OralExam', id: string, semester: string, downloadable: boolean, date: string, type: DocumentType, file?: string | null, originalFile?: string | null, public: boolean, publicComment?: string | null, rating: Rating, languages: Array<string>, internalComment?: string | null, faculty: { __typename?: 'Faculty', id: string, displayName: string }, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }> } | { __typename?: 'WrittenExam', solution: SolutionType, id: string, semester: string, downloadable: boolean, date: string, type: DocumentType, file?: string | null, originalFile?: string | null, public: boolean, publicComment?: string | null, rating: Rating, languages: Array<string>, internalComment?: string | null, faculty: { __typename?: 'Faculty', id: string, displayName: string }, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }> } }> } };

export type CreateExamRequestMutationVariables = Exact<{
  state: RequestState;
  data: DocumentInput;
  hasInternalDataPermission: Scalars['Boolean']['input'];
}>;


export type CreateExamRequestMutation = { __typename?: 'Mutation', createExamRequest: { __typename: 'ExamRequest', id: string, state: RequestState, created: string, document: { __typename?: 'OralExam', id: string, semester: string, downloadable: boolean, date: string, type: DocumentType, file?: string | null, originalFile?: string | null, public: boolean, publicComment?: string | null, rating: Rating, languages: Array<string>, internalComment?: string | null, faculty: { __typename?: 'Faculty', id: string, displayName: string }, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }> } | { __typename?: 'WrittenExam', solution: SolutionType, id: string, semester: string, downloadable: boolean, date: string, type: DocumentType, file?: string | null, originalFile?: string | null, public: boolean, publicComment?: string | null, rating: Rating, languages: Array<string>, internalComment?: string | null, faculty: { __typename?: 'Faculty', id: string, displayName: string }, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }> } } | { __typename: 'FileTooLargeError', errorCode: string, msg: string, maximumFileSize: number } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'MetadataError', errorCode: string, msg: string } };

export type UpdateExamRequestStateMutationVariables = Exact<{
  requestId: Scalars['RequestId']['input'];
  state: RequestState;
  hasInternalDataPermission: Scalars['Boolean']['input'];
}>;


export type UpdateExamRequestStateMutation = { __typename?: 'Mutation', updateExamRequestState: { __typename: 'ExamRequest', id: string, state: RequestState, created: string, document: { __typename?: 'OralExam', id: string, semester: string, downloadable: boolean, date: string, type: DocumentType, file?: string | null, originalFile?: string | null, public: boolean, publicComment?: string | null, rating: Rating, languages: Array<string>, internalComment?: string | null, faculty: { __typename?: 'Faculty', id: string, displayName: string }, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }> } | { __typename?: 'WrittenExam', id: string, semester: string, downloadable: boolean, date: string, type: DocumentType, file?: string | null, originalFile?: string | null, public: boolean, publicComment?: string | null, rating: Rating, languages: Array<string>, internalComment?: string | null, faculty: { __typename?: 'Faculty', id: string, displayName: string }, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, examiners: Array<{ __typename?: 'Examiner', id: string, displayName: string }> } } | { __typename: 'FileTooLargeError', errorCode: string, msg: string, maximumFileSize: number } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'MetadataError', errorCode: string, msg: string } };

export type AssignUserMutationVariables = Exact<{
  requestId: Scalars['RequestId']['input'];
  username?: InputMaybe<Scalars['String']['input']>;
  hasAccessUserData: Scalars['Boolean']['input'];
}>;


export type AssignUserMutation = { __typename?: 'Mutation', assignUserToExamRequest: { __typename: 'ExamRequest', assignedUser?: { __typename?: 'UserData', identifier: string, displayName?: string | null } | null } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } };

export type ExaminersQueryVariables = Exact<{ [key: string]: never; }>;


export type ExaminersQuery = { __typename?: 'Query', examiners: Array<{ __typename?: 'Examiner', displayName: string, id: string, institute?: string | null, name: string, prename?: string | null, validated: boolean }> };

export type CreateExaminerMutationVariables = Exact<{
  data: ExaminerInput;
  validated: Scalars['Boolean']['input'];
}>;


export type CreateExaminerMutation = { __typename?: 'Mutation', createExaminer: { __typename: 'Examiner', displayName: string, id: string, institute?: string | null, name: string, prename?: string | null, validated: boolean } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'StringTooLargeError', errorCode: string, msg: string } };

export type UpdateExaminerMutationVariables = Exact<{
  examinerId: Scalars['ExaminerId']['input'];
  examinerData: ExaminerUpdateInput;
}>;


export type UpdateExaminerMutation = { __typename?: 'Mutation', updateExaminer: { __typename: 'Examiner', id: string, displayName: string, name: string, prename?: string | null, institute?: string | null, validated: boolean } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'StringTooLargeError', errorCode: string, msg: string } };

export type ValidateExaminerMutationVariables = Exact<{
  examinerId: Scalars['ExaminerId']['input'];
}>;


export type ValidateExaminerMutation = { __typename?: 'Mutation', validateExaminer: { __typename: 'Examiner', displayName: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } };

export type DeleteExaminerMutationVariables = Exact<{
  examinerId: Scalars['ExaminerId']['input'];
}>;


export type DeleteExaminerMutation = { __typename?: 'Mutation', deleteExaminer: { __typename: 'Examiner', id: string, displayName: string } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string, dataKind: DataKind, invalidId: string } };

export type FacultiesQueryVariables = Exact<{ [key: string]: never; }>;


export type FacultiesQuery = { __typename?: 'Query', faculties: Array<{ __typename?: 'Faculty', displayName: string, id: string }> };

export type LecturesQueryVariables = Exact<{ [key: string]: never; }>;


export type LecturesQuery = { __typename?: 'Query', lectures: Array<{ __typename?: 'Lecture', displayName: string, id: string, aliases: Array<string>, comment?: string | null, validated: boolean, faculty: { __typename?: 'Faculty', displayName: string, id: string } }> };

export type CreateLectureMutationVariables = Exact<{
  data: LectureInput;
  validated: Scalars['Boolean']['input'];
}>;


export type CreateLectureMutation = { __typename?: 'Mutation', createLecture: { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'Lecture', displayName: string, id: string, aliases: Array<string>, comment?: string | null, validated: boolean, faculty: { __typename?: 'Faculty', displayName: string, id: string } } | { __typename: 'StringTooLargeError', errorCode: string, msg: string } };

export type DeleteLectureMutationVariables = Exact<{
  lectureId: Scalars['LectureId']['input'];
}>;


export type DeleteLectureMutation = { __typename?: 'Mutation', deleteLecture: { __typename: 'GeneralError', msg: string, errorCode: string } | { __typename: 'InvalidIdError', msg: string, errorCode: string } | { __typename: 'Lecture', displayName: string } };

export type ValidateLectureMutationVariables = Exact<{
  lectureId: Scalars['LectureId']['input'];
}>;


export type ValidateLectureMutation = { __typename?: 'Mutation', validateLecture: { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'Lecture', displayName: string } };

export type UpdateLectureMutationVariables = Exact<{
  lectureId: Scalars['LectureId']['input'];
  lectureData: LectureUpdateInput;
}>;


export type UpdateLectureMutation = { __typename?: 'Mutation', updateLecture: { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'Lecture', displayName: string, id: string, aliases: Array<string>, comment?: string | null, validated: boolean, faculty: { __typename?: 'Faculty', displayName: string, id: string } } | { __typename: 'StringTooLargeError', errorCode: string, msg: string } };

export type UpdateAliasesMutationVariables = Exact<{
  lectureId: Scalars['LectureId']['input'];
  lectureAliases: Array<Scalars['String']['input']> | Scalars['String']['input'];
}>;


export type UpdateAliasesMutation = { __typename?: 'Mutation', updateLectureAliases: { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'Lecture', displayName: string, id: string, aliases: Array<string>, comment?: string | null, validated: boolean, faculty: { __typename?: 'Faculty', id: string } } | { __typename: 'StringTooLargeError', errorCode: string, msg: string } };

export type OrdersQueryVariables = Exact<{
  tagString?: InputMaybe<Scalars['String']['input']>;
  itemsPerPage: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
}>;


export type OrdersQuery = { __typename?: 'Query', orders: { __typename?: 'OrderCursor', totalAvailable: number, cursor?: unknown | null, results: Array<{ __typename?: 'Order', id: string, tag?: string | null, state: OrderState, created: string, numPages: number, documents: Array<{ __typename?: 'OralExam', id: string, public: boolean, rating: Rating, downloadable: boolean, file?: string | null, type: DocumentType, semester: string, numPages?: number | null, examiners: Array<{ __typename?: 'Examiner', displayName: string }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> } | { __typename?: 'WrittenExam', id: string, public: boolean, rating: Rating, downloadable: boolean, file?: string | null, type: DocumentType, semester: string, numPages?: number | null, examiners: Array<{ __typename?: 'Examiner', displayName: string }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> }> } };

export type CreateOrderMutationVariables = Exact<{
  documentIds: Array<Scalars['DocumentId']['input']> | Scalars['DocumentId']['input'];
  tag?: InputMaybe<Scalars['String']['input']>;
}>;


export type CreateOrderMutation = { __typename: 'Mutation', createOrder: { __typename: 'GeneralError', msg: string, errorCode: string } | { __typename: 'InvalidIdError', msg: string, errorCode: string } | { __typename: 'Order', id: string, tag?: string | null, state: OrderState, created: string, numPages: number, documents: Array<{ __typename?: 'OralExam', id: string, public: boolean, rating: Rating, downloadable: boolean, file?: string | null, type: DocumentType, semester: string, numPages?: number | null, examiners: Array<{ __typename?: 'Examiner', displayName: string }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> } | { __typename?: 'WrittenExam', id: string, public: boolean, rating: Rating, downloadable: boolean, file?: string | null, type: DocumentType, semester: string, numPages?: number | null, examiners: Array<{ __typename?: 'Examiner', displayName: string }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }> }>, lectures: Array<{ __typename?: 'Lecture', id: string, displayName: string }>, price: { __typename?: 'Prices', total: number } } | { __typename: 'StringTooLargeError', msg: string, errorCode: string } };

export type DeleteOrderMutationVariables = Exact<{
  orderId: Scalars['OrderId']['input'];
}>;


export type DeleteOrderMutation = { __typename?: 'Mutation', deleteOrder: { __typename: 'InvalidIdError', msg: string, errorCode: string } | { __typename: 'Order', id: string, tag?: string | null } };

export type OwnTransactionsFilteredQueryVariables = Exact<{
  filters: Array<TransactionFilter> | TransactionFilter;
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  count: Scalars['Int']['input'];
}>;


export type OwnTransactionsFilteredQuery = { __typename?: 'Query', ownTransactions: { __typename?: 'TransactionCursor', cursor?: unknown | null, totalAvailable: number, results: Array<{ __typename?: 'Transaction', id: string, value: number, netValue: number, taxes: number, associatedTag?: string | null, transactionType: TransactionType, timestamp: string, username?: string | null, isUndone: boolean, isStorno: boolean, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string } }> } };

export type UndoTransactionMutationVariables = Exact<{
  transactionId: Scalars['TransactionId']['input'];
  paymentMethodId?: InputMaybe<Scalars['PaymentMethodId']['input']>;
  force?: InputMaybe<Scalars['Boolean']['input']>;
}>;


export type UndoTransactionMutation = { __typename?: 'Mutation', undoTransaction: { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'PaymentMethodNegativePriceError', errorCode: string, msg: string } | { __typename: 'RevertInvoicePrintJobError', errorCode: string, msg: string, printJobId: string } | { __typename: 'Transaction', id: string, value: number, netValue: number, taxes: number, associatedTag?: string | null, transactionType: TransactionType, timestamp: string, username?: string | null, isUndone: boolean, isStorno: boolean, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string } } };

export type OwnOpenPrintJobsQueryVariables = Exact<{ [key: string]: never; }>;


export type OwnOpenPrintJobsQuery = { __typename?: 'Query', ownOpenPrintJobs: Array<{ __typename?: 'PrintJob', id: string, state: PrintJobState, created: string, username?: string | null, numPages: number, documents: Array<{ __typename?: 'OralExam', lectures: Array<{ __typename?: 'Lecture', displayName: string }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> } | { __typename?: 'WrittenExam', lectures: Array<{ __typename?: 'Lecture', displayName: string }>, examiners: Array<{ __typename?: 'Examiner', displayName: string }> }>, transactions: Array<{ __typename?: 'Transaction', value: number, associatedTag?: string | null, transactionType: TransactionType, timestamp: string, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string } }> }> };

export type CancelPrintDocumentsJobMutationVariables = Exact<{
  printJobId: Scalars['PrintJobId']['input'];
}>;


export type CancelPrintDocumentsJobMutation = { __typename?: 'Mutation', cancelPrintDocumentsJob?: { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InvalidIdError', errorCode: string, msg: string, dataKind: DataKind, invalidId: string } | null };

export type MarkPrintDocumentsJobAsFinishedMutationVariables = Exact<{
  printJobId: Scalars['PrintJobId']['input'];
}>;


export type MarkPrintDocumentsJobAsFinishedMutation = { __typename?: 'Mutation', markPrintDocumentsJobAsFinished?: { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InvalidIdError', errorCode: string, msg: string, dataKind: DataKind, invalidId: string } | null };

export type FinalizePrintDocumentsJobMutationVariables = Exact<{
  printJobId: Scalars['PrintJobId']['input'];
}>;


export type FinalizePrintDocumentsJobMutation = { __typename?: 'Mutation', finalizePrintDocumentsJob: { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InvalidIdError', errorCode: string, msg: string, dataKind: DataKind, invalidId: string } | { __typename?: 'TransactionAbortedError', errorCode: string, msg: string, errorMessage?: string | null, paymentMethodId: string, undoPaymentMethodId: string, printJobId: string, reason?: { __typename?: 'FileTooLargeError', errorCode: string, msg: string } | { __typename?: 'GeneralError', errorCode: string, msg: string } | { __typename?: 'InvalidIdError', errorCode: string, msg: string } | { __typename?: 'MetadataError', errorCode: string, msg: string } | { __typename?: 'PaymentMethodNegativePriceError', errorCode: string, msg: string } | { __typename?: 'PriceError', errorCode: string, msg: string } | { __typename?: 'RevertInvoicePrintJobError', errorCode: string, msg: string } | { __typename?: 'StringTooLargeError', errorCode: string, msg: string } | { __typename?: 'TransactionAbortedError', errorCode: string, msg: string } | null, abortedTransactions: Array<{ __typename?: 'Transaction', id: string, value: number, netValue: number, taxes: number, associatedTag?: string | null, transactionType: TransactionType, timestamp: string, username?: string | null, isUndone: boolean, isStorno: boolean, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string } }>, undoTransactions: Array<{ __typename?: 'PreparedUndoTransaction', id: string, value: number, transactionType: TransactionType, username?: string | null, paymentMethodId: string, accountingPositionId: string, transactionSerialId: number, paymentMethod: { __typename?: 'PaymentMethod', id: string, name: string } }> } | { __typename?: 'TransactionList', transactions: Array<{ __typename?: 'Transaction', id: string, value: number, netValue: number, taxes: number, associatedTag?: string | null, transactionType: TransactionType, timestamp: string, username?: string | null, isUndone: boolean, isStorno: boolean, lectures?: Array<{ __typename?: 'Lecture', displayName: string }> | null, accountingPosition: { __typename?: 'AccountingPosition', id: string, name: string } }> } };

export type PrintJobStateSubscriptionVariables = Exact<{
  printJobId: Scalars['PrintJobId']['input'];
}>;


export type PrintJobStateSubscription = { __typename?: 'Subscription', printJobState?: { __typename?: 'PrintJobStateDescription', state: PrintJobState, reason?: string | null, message?: string | null, pagesPrinted?: number | null } | null };

export type FetchProtocolDataForAdministrationQueryVariables = Exact<{
  filters: Array<UploadFilter> | UploadFilter;
  count: Scalars['Int']['input'];
  cursor?: InputMaybe<Scalars['Cursor']['input']>;
  hasAccessUserData: Scalars['Boolean']['input'];
}>;


export type FetchProtocolDataForAdministrationQuery = { __typename?: 'Query', uploads: { __typename?: 'UploadCursor', totalAvailable: number, cursor?: unknown | null, results: Array<{ __typename?: 'DocumentUpload', id: string, created: string, state: UploadState, tag?: string | null, depositAvailable: boolean, assignedUser?: { __typename?: 'UserData', identifier: string, displayName?: string | null } | null, document: { __typename?: 'OralExam', type: DocumentType, file?: string | null, downloadable: boolean, semester: string, rating: Rating, languages: Array<string>, lectures: Array<{ __typename?: 'Lecture', displayName: string, validated: boolean }>, examiners: Array<{ __typename?: 'Examiner', displayName: string, validated: boolean }> } | { __typename?: 'WrittenExam', type: DocumentType, file?: string | null, downloadable: boolean, semester: string, rating: Rating, languages: Array<string>, lectures: Array<{ __typename?: 'Lecture', displayName: string, validated: boolean }>, examiners: Array<{ __typename?: 'Examiner', displayName: string, validated: boolean }> } }> } };

export type GetUploadDetailQueryVariables = Exact<{
  uploadId: Scalars['UploadId']['input'];
  hasInternalDataPermission: Scalars['Boolean']['input'];
  hasAccessUserData: Scalars['Boolean']['input'];
}>;


export type GetUploadDetailQuery = { __typename?: 'Query', uploadsById: Array<{ __typename?: 'DocumentUpload', tag?: string | null, id: string, state: UploadState, created: string, depositAvailable: boolean, rewardAvailable: boolean, assignedUser?: { __typename?: 'UserData', identifier: string, displayName?: string | null } | null, deposit?: { __typename?: 'Deposit', id: string } | null, document: { __typename?: 'OralExam', id: string, date: string, numPages?: number | null, type: DocumentType, public: boolean, publicComment?: string | null, rating: Rating, internalComment?: string | null, semester: string, file?: string | null, originalFile?: string | null, languages: Array<string>, downloadable: boolean, examiners: Array<{ __typename?: 'Examiner', displayName: string, id: string }>, lectures: Array<{ __typename?: 'Lecture', displayName: string, id: string }> } | { __typename?: 'WrittenExam', id: string, date: string, numPages?: number | null, type: DocumentType, public: boolean, publicComment?: string | null, rating: Rating, internalComment?: string | null, semester: string, file?: string | null, originalFile?: string | null, languages: Array<string>, downloadable: boolean, examiners: Array<{ __typename?: 'Examiner', displayName: string, id: string }>, lectures: Array<{ __typename?: 'Lecture', displayName: string, id: string }> } } | null> };

export type UpdateUploadStateMutationVariables = Exact<{
  uploadId: Scalars['UploadId']['input'];
  state: UploadStateInput;
}>;


export type UpdateUploadStateMutation = { __typename?: 'Mutation', updateUploadState: { __typename: 'DocumentUpload', id: string, state: UploadState } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } };

export type AssignUserToUploadMutationVariables = Exact<{
  uploadId: Scalars['UploadId']['input'];
  username?: InputMaybe<Scalars['String']['input']>;
  hasAccessUserData: Scalars['Boolean']['input'];
}>;


export type AssignUserToUploadMutation = { __typename?: 'Mutation', assignUserToUpload: { __typename: 'DocumentUpload', assignedUser?: { __typename?: 'UserData', identifier: string, displayName?: string | null } | null } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } };

export type UpdateDocumentDataMutationVariables = Exact<{
  documentId: Scalars['DocumentId']['input'];
  documentData: DocumentUpdateInput;
}>;


export type UpdateDocumentDataMutation = { __typename?: 'Mutation', updateDocumentData: { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'MetadataError', errorCode: string, msg: string } | { __typename: 'OralExam', id: string, type: DocumentType } | { __typename: 'WrittenExam', id: string, type: DocumentType } };

export type UpdateDocumentFileMutationVariables = Exact<{
  documentId: Scalars['DocumentId']['input'];
  file?: InputMaybe<Scalars['Upload']['input']>;
}>;


export type UpdateDocumentFileMutation = { __typename?: 'Mutation', updateDocumentFile: { __typename: 'FileTooLargeError', errorCode: string, msg: string } | { __typename: 'GeneralError', errorCode: string, msg: string } | { __typename: 'InvalidIdError', errorCode: string, msg: string } | { __typename: 'OralExam', id: string, originalFile?: string | null, file?: string | null } | { __typename: 'WrittenExam', id: string, originalFile?: string | null, file?: string | null } };

export type GetMetadataQueryVariables = Exact<{
  documentType: DocumentType;
}>;


export type GetMetadataQuery = { __typename?: 'Query', config: { __typename?: 'Config', documents: { __typename?: 'DocumentsConfig', metadataDefinition: Array<{ __typename?: 'MetaDefinition', key: string, optional: boolean, type: string, supportsComparison: boolean }> } } };


export const AccountingCorrectionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"accountingCorrection"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"amount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Money"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AccountingPositionId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"recordAccountingCorrection"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"amount"}}},{"kind":"Argument","name":{"kind":"Name","value":"accountingPositionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}}},{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Transaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"serialId"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<AccountingCorrectionMutation, AccountingCorrectionMutationVariables>;
export const GetDepositsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getDeposits"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DepositFilter"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deposits"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetDepositsQuery, GetDepositsQueryVariables>;
export const TagDataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"tagData"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"validatedFilter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"examiners"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"validated"},"value":{"kind":"Variable","name":{"kind":"Name","value":"validatedFilter"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"validated"},"value":{"kind":"Variable","name":{"kind":"Name","value":"validatedFilter"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"aliases"}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}},{"kind":"Field","name":{"kind":"Name","value":"faculties"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}}]} as unknown as DocumentNode<TagDataQuery, TagDataQueryVariables>;
export const FetchDocumentDetailDataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"fetchDocumentDetailData"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasMetadataPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documentsById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"ids"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"documentId"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"publicComment"}},{"kind":"Field","name":{"kind":"Name","value":"internalComment"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"publishedOn"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"metadata"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasMetadataPermission"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"json"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WrittenExam"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"solution"}}]}}]}}]}}]} as unknown as DocumentNode<FetchDocumentDetailDataQuery, FetchDocumentDetailDataQueryVariables>;
export const FetchDocumentDataMobileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"fetchDocumentDataMobile"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentFilter"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}},{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"comment"}},{"kind":"Field","name":{"kind":"Name","value":"availableRewards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documentType"}},{"kind":"Field","name":{"kind":"Name","value":"language"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"internalComment"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"publicComment"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WrittenExam"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"solution"}}]}}]}}]}}]}}]} as unknown as DocumentNode<FetchDocumentDataMobileQuery, FetchDocumentDataMobileQueryVariables>;
export const FetchDocumentDataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"fetchDocumentData"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentFilter"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}},{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"comment"}},{"kind":"Field","name":{"kind":"Name","value":"availableRewards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documentType"}},{"kind":"Field","name":{"kind":"Name","value":"language"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"internalComment"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"publicComment"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WrittenExam"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"solution"}}]}}]}}]}}]}}]} as unknown as DocumentNode<FetchDocumentDataQuery, FetchDocumentDataQueryVariables>;
export const GetMetadataForExamRequestDetailDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getMetadataForExamRequestDetail"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documentsById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"ids"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"documentId"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"json"}}]}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}}]}}]}}]} as unknown as DocumentNode<GetMetadataForExamRequestDetailQuery, GetMetadataForExamRequestDetailQueryVariables>;
export const GetExamRequestsForKanbanDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getExamRequestsForKanban"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ExamRequestFilter"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"count"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"examRequests"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}},{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"count"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"assignedUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"document"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetExamRequestsForKanbanQuery, GetExamRequestsForKanbanQueryVariables>;
export const GetAssignableUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getAssignableUser"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserFilter"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}}]} as unknown as DocumentNode<GetAssignableUserQuery, GetAssignableUserQueryVariables>;
export const CreateInformationBannerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateInformationBanner"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"startTime"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DateTime"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"endTime"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"DateTime"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"texts"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBannerTextInput"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"visibleAfter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"DateTime"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBannerType"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createInformationBanner"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"startTime"},"value":{"kind":"Variable","name":{"kind":"Name","value":"startTime"}}},{"kind":"Argument","name":{"kind":"Name","value":"endTime"},"value":{"kind":"Variable","name":{"kind":"Name","value":"endTime"}}},{"kind":"Argument","name":{"kind":"Name","value":"texts"},"value":{"kind":"Variable","name":{"kind":"Name","value":"texts"}}},{"kind":"Argument","name":{"kind":"Name","value":"visibleAfter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"visibleAfter"}}},{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBanner"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"creationTime"}},{"kind":"Field","name":{"kind":"Name","value":"endTime"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"startTime"}},{"kind":"Field","name":{"kind":"Name","value":"texts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageCode"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"text"}}]}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"visibleAfter"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dataKind"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"invalidId"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<CreateInformationBannerMutation, CreateInformationBannerMutationVariables>;
export const ActiveInformationBannersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ActiveInformationBanners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeInformationBanners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"startTime"}},{"kind":"Field","name":{"kind":"Name","value":"endTime"}},{"kind":"Field","name":{"kind":"Name","value":"texts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageCode"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"text"}}]}}]}}]}}]} as unknown as DocumentNode<ActiveInformationBannersQuery, ActiveInformationBannersQueryVariables>;
export const AllInformationBannersQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"allInformationBannersQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBannerFilter"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"allInformationBanners"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}},{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"texts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageCode"}},{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"creationTime"}},{"kind":"Field","name":{"kind":"Name","value":"endTime"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"startTime"}},{"kind":"Field","name":{"kind":"Name","value":"visibleAfter"}}]}}]}}]}}]} as unknown as DocumentNode<AllInformationBannersQueryQuery, AllInformationBannersQueryQueryVariables>;
export const DeleteInformationBannerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteInformationBanner"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deleteInformationBannerId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBannerId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteInformationBanner"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deleteInformationBannerId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBanner"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"invalidId"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"dataKind"}}]}}]}}]}}]} as unknown as DocumentNode<DeleteInformationBannerMutation, DeleteInformationBannerMutationVariables>;
export const UpdateInformationBannerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateInformationBanner"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updateInformationBannerId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBannerId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBannerType"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"texts"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBannerTextInput"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"startTime"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"DateTime"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"endTime"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"DateTime"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"visibleAfter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"DateTime"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateInformationBanner"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updateInformationBannerId"}}},{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}},{"kind":"Argument","name":{"kind":"Name","value":"texts"},"value":{"kind":"Variable","name":{"kind":"Name","value":"texts"}}},{"kind":"Argument","name":{"kind":"Name","value":"startTime"},"value":{"kind":"Variable","name":{"kind":"Name","value":"startTime"}}},{"kind":"Argument","name":{"kind":"Name","value":"endTime"},"value":{"kind":"Variable","name":{"kind":"Name","value":"endTime"}}},{"kind":"Argument","name":{"kind":"Name","value":"visibleAfter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"visibleAfter"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InformationBanner"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"creationTime"}},{"kind":"Field","name":{"kind":"Name","value":"startTime"}},{"kind":"Field","name":{"kind":"Name","value":"endTime"}},{"kind":"Field","name":{"kind":"Name","value":"visibleAfter"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"texts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageCode"}},{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"dataKind"}},{"kind":"Field","name":{"kind":"Name","value":"invalidId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateInformationBannerMutation, UpdateInformationBannerMutationVariables>;
export const GetMetadataForUploadDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getMetadataForUpload"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documentsById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"ids"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"documentId"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"json"}}]}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}}]}}]}}]} as unknown as DocumentNode<GetMetadataForUploadQuery, GetMetadataForUploadQueryVariables>;
export const RevertPrintJobDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RevertPrintJob"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrintJobId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"revertPrintJob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"printJobId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"FinalizePrintJobTransactions"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"invoiceReverted"}},{"kind":"Field","name":{"kind":"Name","value":"transactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"dataKind"}},{"kind":"Field","name":{"kind":"Name","value":"invalidId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodNegativePriceError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<RevertPrintJobMutation, RevertPrintJobMutationVariables>;
export const PreparedUndoTransactionsOfPrintJobDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PreparedUndoTransactionsOfPrintJob"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrintJobId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"preparedUndoTransactionsOfPrintJob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"printJobId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethodId"}},{"kind":"Field","name":{"kind":"Name","value":"accountingPositionId"}}]}}]}}]} as unknown as DocumentNode<PreparedUndoTransactionsOfPrintJobQuery, PreparedUndoTransactionsOfPrintJobQueryVariables>;
export const UploadProtocolDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"uploadProtocol"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tag"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"data"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RestrictedDocumentInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"file"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Upload"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createUploadForTag"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tag"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tag"}}},{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"data"}}},{"kind":"Argument","name":{"kind":"Name","value":"file"},"value":{"kind":"Variable","name":{"kind":"Name","value":"file"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentUpload"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"rewardAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"FileTooLargeError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"StringTooLargeError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UploadProtocolMutation, UploadProtocolMutationVariables>;
export const CreatePreviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPreview"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"data"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RestrictedDocumentInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"file"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Upload"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPreview"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"data"}}},{"kind":"Argument","name":{"kind":"Name","value":"file"},"value":{"kind":"Variable","name":{"kind":"Name","value":"file"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Preview"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"file"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"FileTooLargeError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<CreatePreviewMutation, CreatePreviewMutationVariables>;
export const UploadsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"uploads"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UploadFilter"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"uploads"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}},{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"rewardAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"depositAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"document"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}},{"kind":"Field","name":{"kind":"Name","value":"deposit"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}}]}}]} as unknown as DocumentNode<UploadsQuery, UploadsQueryVariables>;
export const GetDepositsToReturnDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getDepositsToReturn"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DepositFilter"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deposits"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}}},{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetDepositsToReturnQuery, GetDepositsToReturnQueryVariables>;
export const FetchDocumentForAdministrationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"fetchDocumentForAdministration"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentFilter"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}},{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WrittenExam"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"solution"}}]}}]}}]}}]}}]} as unknown as DocumentNode<FetchDocumentForAdministrationQuery, FetchDocumentForAdministrationQueryVariables>;
export const SingleExamRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"singleExamRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"request"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RequestId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDocumentPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"examRequestsById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"ids"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"request"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignedUser"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"document"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"originalFile"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"publicComment"}},{"kind":"Field","name":{"kind":"Name","value":"internalComment"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDocumentPermission"}}}]}]},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WrittenExam"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"solution"}}]}}]}}]}}]}}]} as unknown as DocumentNode<SingleExamRequestQuery, SingleExamRequestQueryVariables>;
export const LoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"login"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"username"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"password"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"provider"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AuthProviderId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"username"},"value":{"kind":"Variable","name":{"kind":"Name","value":"username"}}},{"kind":"Argument","name":{"kind":"Name","value":"password"},"value":{"kind":"Variable","name":{"kind":"Name","value":"password"}}},{"kind":"Argument","name":{"kind":"Name","value":"provider"},"value":{"kind":"Variable","name":{"kind":"Name","value":"provider"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Credentials"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"token"}},{"kind":"Field","name":{"kind":"Name","value":"permissions"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"userSpecificData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<LoginMutation, LoginMutationVariables>;
export const GetCurrentActorDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getCurrentActor"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"userSpecificData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"permissions"}}]}}]}}]} as unknown as DocumentNode<GetCurrentActorQuery, GetCurrentActorQueryVariables>;
export const AccountingPositionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"accountingPositions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPositions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<AccountingPositionsQuery, AccountingPositionsQueryVariables>;
export const PrintersAndAccoutingPositionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"printersAndAccoutingPositions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"config"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"printers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"accountingPositions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PrintersAndAccoutingPositionsQuery, PrintersAndAccoutingPositionsQueryVariables>;
export const PaymentMethodDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"paymentMethod"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"paymentMethods"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"canPayout"}},{"kind":"Field","name":{"kind":"Name","value":"failureProne"}}]}}]}}]} as unknown as DocumentNode<PaymentMethodQuery, PaymentMethodQueryVariables>;
export const DefaultPaymentMethodDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"defaultPaymentMethod"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"defaultPaymentMethod"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"canPayout"}},{"kind":"Field","name":{"kind":"Name","value":"failureProne"}}]}}]}}]} as unknown as DocumentNode<DefaultPaymentMethodQuery, DefaultPaymentMethodQueryVariables>;
export const DefaultAccountingPositionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"defaultAccountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"defaultAccountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<DefaultAccountingPositionQuery, DefaultAccountingPositionQueryVariables>;
export const AllAuthProvidersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"allAuthProviders"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"authProviders"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"flowType"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<AllAuthProvidersQuery, AllAuthProvidersQueryVariables>;
export const CreateDepositDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createDeposit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"data"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DepositInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AccountingPositionId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createDeposit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"data"}}},{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}},{"kind":"Argument","name":{"kind":"Name","value":"accountingPositionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Transaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"billingPoints"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"serialId"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}}]} as unknown as DocumentNode<CreateDepositMutation, CreateDepositMutationVariables>;
export const GetPriceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPrice"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"numDeposits"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"donation"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Money"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"config"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"price"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"perOralExamDeposit"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"price"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"numOralExamDeposits"},"value":{"kind":"Variable","name":{"kind":"Name","value":"numDeposits"}}},{"kind":"Argument","name":{"kind":"Name","value":"documentIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}}},{"kind":"Argument","name":{"kind":"Name","value":"donation"},"value":{"kind":"Variable","name":{"kind":"Name","value":"donation"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Prices"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"exams"}},{"kind":"Field","name":{"kind":"Name","value":"deposits"}},{"kind":"Field","name":{"kind":"Name","value":"donation"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"invalidId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}}]}}]}}]} as unknown as DocumentNode<GetPriceQuery, GetPriceQueryVariables>;
export const PrepareDocumentsForPrintingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PrepareDocumentsForPrinting"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"prepareDocumentsForPrinting"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"documentIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"dataKind"}},{"kind":"Field","name":{"kind":"Name","value":"invalidId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentIdList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documentIds"}}]}}]}}]}}]} as unknown as DocumentNode<PrepareDocumentsForPrintingMutation, PrepareDocumentsForPrintingMutationVariables>;
export const PrintDocumentsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"printDocuments"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AccountingPositionId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deposits"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LectureId"}}}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"printerId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrinterId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tag"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"donation"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Money"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"totalPrice"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Money"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"forceDepositsAndRewards"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"returnedDeposits"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ReturnDepositInput"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"printDocuments"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}},{"kind":"Argument","name":{"kind":"Name","value":"accountingPositionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}}},{"kind":"Argument","name":{"kind":"Name","value":"deposits"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deposits"}}},{"kind":"Argument","name":{"kind":"Name","value":"donation"},"value":{"kind":"Variable","name":{"kind":"Name","value":"donation"}}},{"kind":"Argument","name":{"kind":"Name","value":"documentIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}}},{"kind":"Argument","name":{"kind":"Name","value":"printerId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"printerId"}}},{"kind":"Argument","name":{"kind":"Name","value":"tag"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tag"}}},{"kind":"Argument","name":{"kind":"Name","value":"totalPrice"},"value":{"kind":"Variable","name":{"kind":"Name","value":"totalPrice"}}},{"kind":"Argument","name":{"kind":"Name","value":"forceDepositsAndRewards"},"value":{"kind":"Variable","name":{"kind":"Name","value":"forceDepositsAndRewards"}}},{"kind":"Argument","name":{"kind":"Name","value":"returnedDeposits"},"value":{"kind":"Variable","name":{"kind":"Name","value":"returnedDeposits"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PriceError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"correctPrice"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"billingPoints"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"serialId"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionAbortedError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reason"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethodId"}},{"kind":"Field","name":{"kind":"Name","value":"printJobId"}},{"kind":"Field","name":{"kind":"Name","value":"undoPaymentMethodId"}},{"kind":"Field","name":{"kind":"Name","value":"abortedTransactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"billingPoints"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"serialId"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"undoTransactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"billingPoints"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PrintDocumentsMutation, PrintDocumentsMutationVariables>;
export const SubmitDocumentsPrintJobDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"submitDocumentsPrintJob"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AccountingPositionId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deposits"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LectureId"}}}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"printerId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrinterId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tag"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"donation"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Money"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"totalPrice"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Money"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"forceDepositsAndRewards"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"returnedDeposits"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ReturnDepositInput"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"submitPrintDocumentsJob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}},{"kind":"Argument","name":{"kind":"Name","value":"accountingPositionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}}},{"kind":"Argument","name":{"kind":"Name","value":"deposits"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deposits"}}},{"kind":"Argument","name":{"kind":"Name","value":"donation"},"value":{"kind":"Variable","name":{"kind":"Name","value":"donation"}}},{"kind":"Argument","name":{"kind":"Name","value":"documentIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}}},{"kind":"Argument","name":{"kind":"Name","value":"printerId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"printerId"}}},{"kind":"Argument","name":{"kind":"Name","value":"tag"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tag"}}},{"kind":"Argument","name":{"kind":"Name","value":"totalPrice"},"value":{"kind":"Variable","name":{"kind":"Name","value":"totalPrice"}}},{"kind":"Argument","name":{"kind":"Name","value":"forceDepositsAndRewards"},"value":{"kind":"Variable","name":{"kind":"Name","value":"forceDepositsAndRewards"}}},{"kind":"Argument","name":{"kind":"Name","value":"returnedDeposits"},"value":{"kind":"Variable","name":{"kind":"Name","value":"returnedDeposits"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PriceError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"correctPrice"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PrintJob"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"documents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"transactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionAbortedError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reason"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethodId"}},{"kind":"Field","name":{"kind":"Name","value":"printJobId"}},{"kind":"Field","name":{"kind":"Name","value":"undoPaymentMethodId"}},{"kind":"Field","name":{"kind":"Name","value":"abortedTransactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"billingPoints"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"serialId"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"undoTransactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"billingPoints"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}}]}}]} as unknown as DocumentNode<SubmitDocumentsPrintJobMutation, SubmitDocumentsPrintJobMutationVariables>;
export const RecordDonationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"recordDonation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"donation"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Money"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AccountingPositionId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"recordDonation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"donation"}}},{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}},{"kind":"Argument","name":{"kind":"Name","value":"accountingPositionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Transaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"billingPoints"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"serialId"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canQueryFinanceData"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}}]} as unknown as DocumentNode<RecordDonationMutation, RecordDonationMutationVariables>;
export const ReturnDepositDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"returnDeposit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AccountingPositionId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"depositId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DepositId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"force"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"UploadId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"returnDeposit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}},{"kind":"Argument","name":{"kind":"Name","value":"accountingPositionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}}},{"kind":"Argument","name":{"kind":"Name","value":"depositId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"depositId"}}},{"kind":"Argument","name":{"kind":"Name","value":"force"},"value":{"kind":"Variable","name":{"kind":"Name","value":"force"}}},{"kind":"Argument","name":{"kind":"Name","value":"uploadId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Transaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<ReturnDepositMutation, ReturnDepositMutationVariables>;
export const PayoutRewardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"payoutReward"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AccountingPositionId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UploadId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"force"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"payoutReward"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}},{"kind":"Argument","name":{"kind":"Name","value":"accountingPositionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountingPositionId"}}},{"kind":"Argument","name":{"kind":"Name","value":"uploadId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}}},{"kind":"Argument","name":{"kind":"Name","value":"force"},"value":{"kind":"Variable","name":{"kind":"Name","value":"force"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Transaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<PayoutRewardMutation, PayoutRewardMutationVariables>;
export const GetExamRequestsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getExamRequests"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ExamRequestFilter"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"count"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canAssignUsers"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"examRequests"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}},{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"count"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignedUser"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canAssignUsers"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"document"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"originalFile"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"Field","name":{"kind":"Name","value":"publicComment"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"internalComment"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}}}]}]},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WrittenExam"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"solution"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetExamRequestsQuery, GetExamRequestsQueryVariables>;
export const CreateExamRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createExamRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"state"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RequestState"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"data"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createExamRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"state"},"value":{"kind":"Variable","name":{"kind":"Name","value":"state"}}},{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"data"}}},{"kind":"Argument","name":{"kind":"Name","value":"file"},"value":{"kind":"NullValue"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ExamRequest"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"document"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"originalFile"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"Field","name":{"kind":"Name","value":"publicComment"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"internalComment"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}}}]}]},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WrittenExam"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"solution"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"FileTooLargeError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"maximumFileSize"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<CreateExamRequestMutation, CreateExamRequestMutationVariables>;
export const UpdateExamRequestStateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateExamRequestState"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RequestId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"state"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RequestState"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateExamRequestState"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"requestId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}}},{"kind":"Argument","name":{"kind":"Name","value":"state"},"value":{"kind":"Variable","name":{"kind":"Name","value":"state"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ExamRequest"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"document"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"originalFile"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"Field","name":{"kind":"Name","value":"publicComment"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"internalComment"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}}}]}]}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"FileTooLargeError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"maximumFileSize"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateExamRequestStateMutation, UpdateExamRequestStateMutationVariables>;
export const AssignUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"assignUser"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RequestId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"username"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignUserToExamRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"requestId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}}},{"kind":"Argument","name":{"kind":"Name","value":"identifier"},"value":{"kind":"Variable","name":{"kind":"Name","value":"username"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ExamRequest"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignedUser"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<AssignUserMutation, AssignUserMutationVariables>;
export const ExaminersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"examiners"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"validated"},"value":{"kind":"NullValue"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"institute"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"prename"}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}}]}}]} as unknown as DocumentNode<ExaminersQuery, ExaminersQueryVariables>;
export const CreateExaminerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createExaminer"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"data"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ExaminerInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"validated"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createExaminer"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"data"}}},{"kind":"Argument","name":{"kind":"Name","value":"validated"},"value":{"kind":"Variable","name":{"kind":"Name","value":"validated"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Examiner"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"institute"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"prename"}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<CreateExaminerMutation, CreateExaminerMutationVariables>;
export const UpdateExaminerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateExaminer"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"examinerId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ExaminerId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"examinerData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ExaminerUpdateInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateExaminer"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"examinerId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"examinerId"}}},{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"examinerData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Examiner"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"prename"}},{"kind":"Field","name":{"kind":"Name","value":"institute"}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateExaminerMutation, UpdateExaminerMutationVariables>;
export const ValidateExaminerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"validateExaminer"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"examinerId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ExaminerId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"validateExaminer"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"examinerId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"examinerId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Examiner"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<ValidateExaminerMutation, ValidateExaminerMutationVariables>;
export const DeleteExaminerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deleteExaminer"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"examinerId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ExaminerId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteExaminer"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"examinerId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"examinerId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Examiner"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"dataKind"}},{"kind":"Field","name":{"kind":"Name","value":"invalidId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}}]}}]}}]} as unknown as DocumentNode<DeleteExaminerMutation, DeleteExaminerMutationVariables>;
export const FacultiesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"faculties"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"faculties"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<FacultiesQuery, FacultiesQueryVariables>;
export const LecturesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lectures"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"validated"},"value":{"kind":"NullValue"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"aliases"}},{"kind":"Field","name":{"kind":"Name","value":"comment"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}}]}}]} as unknown as DocumentNode<LecturesQuery, LecturesQueryVariables>;
export const CreateLectureDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createLecture"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"data"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LectureInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"validated"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createLecture"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"data"}}},{"kind":"Argument","name":{"kind":"Name","value":"validated"},"value":{"kind":"Variable","name":{"kind":"Name","value":"validated"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Lecture"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"aliases"}},{"kind":"Field","name":{"kind":"Name","value":"comment"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<CreateLectureMutation, CreateLectureMutationVariables>;
export const DeleteLectureDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deleteLecture"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"lectureId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LectureId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteLecture"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"lectureId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"lectureId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Lecture"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}}]}}]}}]} as unknown as DocumentNode<DeleteLectureMutation, DeleteLectureMutationVariables>;
export const ValidateLectureDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"validateLecture"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"lectureId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LectureId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"validateLecture"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"lectureId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"lectureId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Lecture"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<ValidateLectureMutation, ValidateLectureMutationVariables>;
export const UpdateLectureDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateLecture"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"lectureId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LectureId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"lectureData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LectureUpdateInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateLecture"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"lectureId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"lectureId"}}},{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"lectureData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Lecture"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"aliases"}},{"kind":"Field","name":{"kind":"Name","value":"comment"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateLectureMutation, UpdateLectureMutationVariables>;
export const UpdateAliasesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateAliases"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"lectureId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LectureId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"lectureAliases"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateLectureAliases"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"lectureId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"lectureId"}}},{"kind":"Argument","name":{"kind":"Name","value":"aliases"},"value":{"kind":"Variable","name":{"kind":"Name","value":"lectureAliases"}}},{"kind":"Argument","name":{"kind":"Name","value":"removeExisting"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Lecture"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"aliases"}},{"kind":"Field","name":{"kind":"Name","value":"comment"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateAliasesMutation, UpdateAliasesMutationVariables>;
export const OrdersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"orders"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tagString"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"orders"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"ListValue","values":[{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"tag"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tagString"}}}]}]}},{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemsPerPage"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"documents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}}]}}]}}]} as unknown as DocumentNode<OrdersQuery, OrdersQueryVariables>;
export const CreateOrderDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createOrder"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tag"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"createOrder"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"documentIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentIds"}}},{"kind":"Argument","name":{"kind":"Name","value":"tag"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tag"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Order"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"documents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"price"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}}]}}]}}]} as unknown as DocumentNode<CreateOrderMutation, CreateOrderMutationVariables>;
export const DeleteOrderDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deleteOrder"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"orderId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrderId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteOrder"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"orderId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"orderId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Order"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}}]}}]}}]}}]} as unknown as DocumentNode<DeleteOrderMutation, DeleteOrderMutationVariables>;
export const OwnTransactionsFilteredDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ownTransactionsFiltered"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionFilter"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"count"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ownTransactions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}},{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"count"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}}]}}]}}]} as unknown as DocumentNode<OwnTransactionsFilteredQuery, OwnTransactionsFilteredQueryVariables>;
export const UndoTransactionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"undoTransaction"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodId"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"force"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"undoTransaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"transactionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}}},{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}},{"kind":"Argument","name":{"kind":"Name","value":"force"},"value":{"kind":"Variable","name":{"kind":"Name","value":"force"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Transaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RevertInvoicePrintJobError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"printJobId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethodNegativePriceError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UndoTransactionMutation, UndoTransactionMutationVariables>;
export const OwnOpenPrintJobsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OwnOpenPrintJobs"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ownOpenPrintJobs"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"documents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"transactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}}]} as unknown as DocumentNode<OwnOpenPrintJobsQuery, OwnOpenPrintJobsQueryVariables>;
export const CancelPrintDocumentsJobDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CancelPrintDocumentsJob"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrintJobId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cancelPrintDocumentsJob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"printJobId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"dataKind"}},{"kind":"Field","name":{"kind":"Name","value":"invalidId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<CancelPrintDocumentsJobMutation, CancelPrintDocumentsJobMutationVariables>;
export const MarkPrintDocumentsJobAsFinishedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"MarkPrintDocumentsJobAsFinished"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrintJobId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"markPrintDocumentsJobAsFinished"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"printJobId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"dataKind"}},{"kind":"Field","name":{"kind":"Name","value":"invalidId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<MarkPrintDocumentsJobAsFinishedMutation, MarkPrintDocumentsJobAsFinishedMutationVariables>;
export const FinalizePrintDocumentsJobDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"FinalizePrintDocumentsJob"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrintJobId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"finalizePrintDocumentsJob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"printJobId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"dataKind"}},{"kind":"Field","name":{"kind":"Name","value":"invalidId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionAbortedError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}},{"kind":"Field","name":{"kind":"Name","value":"reason"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"Field","name":{"kind":"Name","value":"errorMessage"}},{"kind":"Field","name":{"kind":"Name","value":"abortedTransactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"netValue"}},{"kind":"Field","name":{"kind":"Name","value":"taxes"}},{"kind":"Field","name":{"kind":"Name","value":"associatedTag"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"isUndone"}},{"kind":"Field","name":{"kind":"Name","value":"isStorno"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"accountingPosition"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"undoTransactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"transactionType"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethodId"}},{"kind":"Field","name":{"kind":"Name","value":"accountingPositionId"}},{"kind":"Field","name":{"kind":"Name","value":"transactionSerialId"}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethod"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethodId"}},{"kind":"Field","name":{"kind":"Name","value":"undoPaymentMethodId"}},{"kind":"Field","name":{"kind":"Name","value":"printJobId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<FinalizePrintDocumentsJobMutation, FinalizePrintDocumentsJobMutationVariables>;
export const PrintJobStateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"PrintJobState"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrintJobId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"printJobState"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"printJobId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"printJobId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"reason"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"pagesPrinted"}}]}}]}}]} as unknown as DocumentNode<PrintJobStateSubscription, PrintJobStateSubscriptionVariables>;
export const FetchProtocolDataForAdministrationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"fetchProtocolDataForAdministration"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filters"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UploadFilter"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"count"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Cursor"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"uploads"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"count"},"value":{"kind":"Variable","name":{"kind":"Name","value":"count"}}},{"kind":"Argument","name":{"kind":"Name","value":"cursor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cursor"}}},{"kind":"Argument","name":{"kind":"Name","value":"filters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filters"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"tag"}},{"kind":"Field","name":{"kind":"Name","value":"depositAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"assignedUser"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"document"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"validated"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<FetchProtocolDataForAdministrationQuery, FetchProtocolDataForAdministrationQueryVariables>;
export const GetUploadDetailDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getUploadDetail"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UploadId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"uploadsById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"ids"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tag"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"created"}},{"kind":"Field","name":{"kind":"Name","value":"depositAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"rewardAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"assignedUser"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"deposit"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"document"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"numPages"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"public"}},{"kind":"Field","name":{"kind":"Name","value":"publicComment"}},{"kind":"Field","name":{"kind":"Name","value":"rating"}},{"kind":"Field","name":{"kind":"Name","value":"internalComment"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasInternalDataPermission"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"file"}},{"kind":"Field","name":{"kind":"Name","value":"originalFile"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"downloadable"}},{"kind":"Field","name":{"kind":"Name","value":"examiners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lectures"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetUploadDetailQuery, GetUploadDetailQueryVariables>;
export const UpdateUploadStateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateUploadState"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UploadId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"state"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UploadStateInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateUploadState"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"uploadId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}}},{"kind":"Argument","name":{"kind":"Name","value":"uploadInput"},"value":{"kind":"Variable","name":{"kind":"Name","value":"state"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentUpload"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"state"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateUploadStateMutation, UpdateUploadStateMutationVariables>;
export const AssignUserToUploadDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"assignUserToUpload"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UploadId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"username"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignUserToUpload"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"uploadId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"uploadId"}}},{"kind":"Argument","name":{"kind":"Name","value":"identifier"},"value":{"kind":"Variable","name":{"kind":"Name","value":"username"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentUpload"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignedUser"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hasAccessUserData"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<AssignUserToUploadMutation, AssignUserToUploadMutationVariables>;
export const UpdateDocumentDataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateDocumentData"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentUpdateInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateDocumentData"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"documentId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentId"}}},{"kind":"Argument","name":{"kind":"Name","value":"data"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Document"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateDocumentDataMutation, UpdateDocumentDataMutationVariables>;
export const UpdateDocumentFileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateDocumentFile"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"file"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Upload"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateDocumentFile"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"documentId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentId"}}},{"kind":"Argument","name":{"kind":"Name","value":"file"},"value":{"kind":"Variable","name":{"kind":"Name","value":"file"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Document"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"originalFile"}},{"kind":"Field","name":{"kind":"Name","value":"file"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InvalidIdError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"FileTooLargeError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GeneralError"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"msg"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateDocumentFileMutation, UpdateDocumentFileMutationVariables>;
export const GetMetadataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getMetadata"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"documentType"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DocumentType"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"config"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"documents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"metadataDefinition"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"documentType"},"value":{"kind":"Variable","name":{"kind":"Name","value":"documentType"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"optional"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"supportsComparison"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetMetadataQuery, GetMetadataQueryVariables>;