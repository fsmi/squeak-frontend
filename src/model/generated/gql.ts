/* eslint-disable */
import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";
import * as types from "./graphql";

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 */
const documents = {
  "\n  query printersAndAccoutingPositions {\n    config {\n      printers {\n        id\n        name\n        accountingPositions {\n          id\n          name\n          billingPoints {\n            id\n            timestamp\n          }\n        }\n      }\n    }\n  }\n":
    types.PrintersAndAccoutingPositionsDocument,
  "\n    query getDeposits($filters: [DepositFilter!]!) {\n      deposits(filters: $filters) {\n        results {\n          id\n          tag\n          created\n          value\n          lectures {\n            displayName\n          }\n        }\n      }\n    }\n  ":
    types.GetDepositsDocument,
  "\n  query tagData {\n    examiners {\n      id\n      displayName\n      validated\n    }\n    lectures {\n      id\n      displayName\n      aliases\n      validated\n    }\n    faculties {\n      id\n      displayName\n    }\n  }\n":
    types.TagDataDocument,
  "\n    query documentData($filters: [DocumentFilter!]!) {\n      documents(cursor: null, filters: $filters) {\n        results {\n          id\n          type\n          lectures {\n            id\n            displayName\n            comment\n          }\n          examiners {\n            displayName\n          }\n          numPages\n          semester\n          rating\n          downloadable\n          file\n          public\n        }\n      }\n    }\n  ":
    types.DocumentDataDocument,
  "\n    query examiners {\n      examiners(validated: null) {\n        displayName\n        id\n        institute\n        name\n        prename\n        validated\n      }\n    }\n  ":
    types.ExaminersDocument,
  "\n    mutation createExaminer($data: ExaminerInput!, $validated: Boolean!) {\n      createExaminer(data: $data, validated: $validated) {\n        __typename\n        ... on Examiner {\n          displayName\n          id\n          institute\n          name\n          prename\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.CreateExaminerDocument,
  "\n    mutation updateExaminer(\n      $examinerId: ExaminerId!\n      $examinerData: ExaminerUpdateInput!\n    ) {\n      updateExaminer(examinerId: $examinerId, data: $examinerData) {\n        __typename\n        ... on Examiner {\n          id\n          displayName\n          name\n          prename\n          institute\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.UpdateExaminerDocument,
  "\n    mutation validateExaminer($examinerId: ExaminerId!) {\n      validateExaminer(examinerId: $examinerId) {\n        __typename\n        ... on Examiner {\n          displayName\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.ValidateExaminerDocument,
  "\n    mutation deleteExaminer($examinerId: ExaminerId!) {\n      deleteExaminer(examinerId: $examinerId) {\n        __typename\n        ... on Examiner {\n          id\n          displayName\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  ":
    types.DeleteExaminerDocument,
  "\n    query lectures {\n      lectures(validated: null) {\n        displayName\n        id\n        aliases\n        comment\n        faculty {\n          displayName\n          id\n        }\n        validated\n      }\n      faculties {\n        displayName\n        id\n      }\n    }\n  ":
    types.LecturesDocument,
  "\n    mutation createLecture($data: LectureInput!, $validated: Boolean!) {\n      createLecture(data: $data, validated: $validated) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            displayName\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.CreateLectureDocument,
  "\n    mutation updateLecture(\n      $lectureId: LectureId!\n      $lectureData: LectureUpdateInput!\n    ) {\n      updateLecture(lectureId: $lectureId, data: $lectureData) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.UpdateLectureDocument,
  "\n    mutation updateAliases(\n      $lectureId: LectureId!\n      $lectureAliases: [String!]!\n    ) {\n      updateLectureAliases(\n        lectureId: $lectureId\n        aliases: $lectureAliases\n        removeExisting: true\n      ) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.UpdateAliasesDocument,
  "\n    mutation validateLecture($lectureId: LectureId!) {\n      validateLecture(lectureId: $lectureId) {\n        __typename\n        ... on Lecture {\n          displayName\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.ValidateLectureDocument,
  "\n    mutation deleteLecture($lectureId: LectureId!) {\n      deleteLecture(lectureId: $lectureId) {\n        __typename\n        ... on Lecture {\n          id\n          displayName\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  ":
    types.DeleteLectureDocument,
  "\n    query orders($tagString: String) {\n      orders(filters: [{ tag: $tagString }]) {\n        results {\n          id\n          tag\n          state\n          created\n          numPages\n          documents {\n            id\n            public\n            rating\n            downloadable\n            file\n            type\n            semester\n            numPages\n            examiners {\n              displayName\n            }\n            lectures {\n              id\n              displayName\n            }\n          }\n          lectures {\n            id\n            displayName\n          }\n        }\n      }\n    }\n  ":
    types.OrdersDocument,
  "\n    mutation deleteOrder($orderId: OrderId!) {\n      deleteOrder(orderId: $orderId) {\n        __typename\n        ... on Order {\n          id\n          tag\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  ":
    types.DeleteOrderDocument,
  "\n    query getUploadDetailBaseData($uploadId: UploadId!) {\n      uploadsById(ids: [$uploadId]) {\n        tag\n        id\n        state\n        created\n        depositAvailable\n        rewardAvailable\n        deposit {\n          id\n        }\n        document {\n          id\n          date\n          numPages\n          type\n          public\n          publicComment\n          rating\n          internalComment\n          semester\n          examiners {\n            displayName\n            id\n          }\n          lectures {\n            displayName\n            id\n          }\n        }\n      }\n    }\n  ":
    types.GetUploadDetailBaseDataDocument,
  "\n    mutation updateDocumentData(\n      $documentId: DocumentId!\n      $documentData: DocumentUpdateInput!\n    ) {\n      updateDocumentData(documentId: $documentId, data: $documentData) {\n        __typename\n        ... on Document {\n          id\n          type\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.UpdateDocumentDataDocument,
  "\n    mutation updateUploadState(\n      $uploadId: UploadId!\n      $public: Boolean!\n      $state: UploadStateInput!\n    ) {\n      updateUploadState(\n        public: $public\n        uploadId: $uploadId\n        uploadInput: $state\n      ) {\n        __typename\n        ... on DocumentUpload {\n          tag\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.UpdateUploadStateDocument,
  "\n    query uploads($tagString: String) {\n      uploads(\n        filters: [\n          { tag: $tagString }\n          { document: { documentType: [ORAL_EXAM, ORAL_REEXAM] } }\n          { rewardAvailable: true, depositAvailable: true }\n        ]\n      ) {\n        results {\n          id\n          tag\n          created\n          state\n          rewardAvailable\n          depositAvailable\n          document {\n            lectures {\n              id\n              displayName\n            }\n            file\n            type\n          }\n          deposit {\n            id\n            tag\n            value\n          }\n        }\n      }\n    }\n  ":
    types.UploadsDocument,
  "\n    mutation returnDeposit(\n      $accountingPositionId: AccountingPositionId!\n      $depositId: DepositId!\n      $force: Boolean!\n      $uploadId: UploadId\n    ) {\n      returnDeposit(\n        accountingPositionId: $accountingPositionId\n        depositId: $depositId\n        force: $force\n        uploadId: $uploadId\n      ) {\n        __typename\n        ... on Transaction {\n          accountingPosition {\n            id\n            name\n            billingPoints {\n              id\n              timestamp\n            }\n          }\n          associatedTag\n          id\n          lectures {\n            displayName\n          }\n          netValue\n          serialId\n          taxes\n          timestamp\n          transactionType\n          value\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.ReturnDepositDocument,
  "\n    mutation payoutReward(\n      $accountingPositionId: AccountingPositionId!\n      $uploadId: UploadId!\n      $force: Boolean!\n    ) {\n      payoutReward(\n        accountingPositionId: $accountingPositionId\n        uploadId: $uploadId\n        force: $force\n      ) {\n        __typename\n        ... on Transaction {\n          accountingPosition {\n            id\n            name\n            billingPoints {\n              id\n              timestamp\n            }\n          }\n          associatedTag\n          id\n          lectures {\n            displayName\n          }\n          netValue\n          serialId\n          taxes\n          timestamp\n          transactionType\n          value\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.PayoutRewardDocument,
  "\n    query getProtocolBasicData {\n      examiners(validated: null) {\n        id\n        displayName\n        validated\n      }\n      lectures(validated: null) {\n        id\n        aliases\n        displayName\n        validated\n      }\n      faculties {\n        id\n        displayName\n      }\n    }\n  ":
    types.GetProtocolBasicDataDocument,
  "\n    query getProtocolsBaseData($filters: [UploadFilter!]!) {\n      uploads(filters: $filters) {\n        results {\n          id\n          created\n          state\n          tag\n          depositAvailable\n          document {\n            type\n            file\n            downloadable\n            lectures {\n              displayName\n              validated\n            }\n            examiners {\n              displayName\n              validated\n            }\n          }\n        }\n      }\n    }\n  ":
    types.GetProtocolsBaseDataDocument,
  "\n    mutation login($username: String!, $password: String!) {\n      login(username: $username, password: $password) {\n        __typename\n        ... on Credentials {\n          token\n          permissions\n          user {\n            displayName\n            username\n          }\n        }\n        ... on GeneralError {\n          errorCode\n          msg\n        }\n      }\n    }\n  ":
    types.LoginDocument,
  "\n  query getCurrentActor {\n    __typename\n    me {\n      user {\n        displayName\n        username\n      }\n      permissions\n    }\n  }\n":
    types.GetCurrentActorDocument,
  "\n      mutation createOrder($documentIds: [DocumentId!]!, $tag: String) {\n        __typename\n        createOrder(documentIds: $documentIds, tag: $tag) {\n          __typename\n          ... on Order {\n            tag\n            price {\n              total\n            }\n          }\n          ... on Error {\n            msg\n            errorCode\n          }\n        }\n      }\n    ":
    types.CreateOrderDocument,
  "\n    query getPrice(\n      $numDeposits: Int!\n      $documentIds: [DocumentId!]!\n      $donation: Money!\n    ) {\n      config {\n        price {\n          perOralExamDeposit\n        }\n      }\n      price(\n        numOralExamDeposits: $numDeposits\n        documentIds: $documentIds\n        donation: $donation\n      ) {\n        __typename\n        ... on Prices {\n          exams\n          deposits\n          donation\n          total\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  ":
    types.GetPriceDocument,
  "\n      mutation printDocuments(\n        $accountingPositionId: AccountingPositionId!\n        $deposits: [[LectureId!]!]!\n        $documentIds: [DocumentId!]!\n        $printerId: PrinterId!\n        $tag: String!\n        $donation: Money!\n        $totalPrice: Money!\n      ) {\n        printDocuments(\n          accountingPositionId: $accountingPositionId\n          deposits: $deposits\n          donation: $donation\n          documentIds: $documentIds\n          printerId: $printerId\n          tag: $tag\n          totalPrice: $totalPrice\n        ) {\n          __typename\n          ... on Error {\n            msg\n            errorCode\n          }\n          ... on TransactionList {\n            transactions {\n              accountingPosition {\n                id\n                name\n                billingPoints {\n                  id\n                  timestamp\n                }\n              }\n              associatedTag\n              id\n              lectures {\n                displayName\n              }\n\n              netValue\n              serialId\n              username\n              taxes\n              timestamp\n              transactionType\n              value\n            }\n          }\n        }\n      }\n    ":
    types.PrintDocumentsDocument,
  "\n      mutation undoTransaction($transactionId: TransactionId!) {\n        undoTransaction(transactionId: $transactionId) {\n          __typename\n          ... on Transaction {\n            id\n            transactionType\n          }\n          ... on Error {\n            errorCode\n            msg\n          }\n        }\n      }\n    ":
    types.UndoTransactionDocument,
  "\n  query getMetadata($documentType: DocumentType!) {\n    config {\n      documents {\n        metadataDefinition(documentType: $documentType) {\n          key\n          optional\n          type\n          supportsComparison\n        }\n      }\n    }\n  }\n":
    types.GetMetadataDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query printersAndAccoutingPositions {\n    config {\n      printers {\n        id\n        name\n        accountingPositions {\n          id\n          name\n          billingPoints {\n            id\n            timestamp\n          }\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query printersAndAccoutingPositions {\n    config {\n      printers {\n        id\n        name\n        accountingPositions {\n          id\n          name\n          billingPoints {\n            id\n            timestamp\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query getDeposits($filters: [DepositFilter!]!) {\n      deposits(filters: $filters) {\n        results {\n          id\n          tag\n          created\n          value\n          lectures {\n            displayName\n          }\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query getDeposits($filters: [DepositFilter!]!) {\n      deposits(filters: $filters) {\n        results {\n          id\n          tag\n          created\n          value\n          lectures {\n            displayName\n          }\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query tagData {\n    examiners {\n      id\n      displayName\n      validated\n    }\n    lectures {\n      id\n      displayName\n      aliases\n      validated\n    }\n    faculties {\n      id\n      displayName\n    }\n  }\n",
): (typeof documents)["\n  query tagData {\n    examiners {\n      id\n      displayName\n      validated\n    }\n    lectures {\n      id\n      displayName\n      aliases\n      validated\n    }\n    faculties {\n      id\n      displayName\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query documentData($filters: [DocumentFilter!]!) {\n      documents(cursor: null, filters: $filters) {\n        results {\n          id\n          type\n          lectures {\n            id\n            displayName\n            comment\n          }\n          examiners {\n            displayName\n          }\n          numPages\n          semester\n          rating\n          downloadable\n          file\n          public\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query documentData($filters: [DocumentFilter!]!) {\n      documents(cursor: null, filters: $filters) {\n        results {\n          id\n          type\n          lectures {\n            id\n            displayName\n            comment\n          }\n          examiners {\n            displayName\n          }\n          numPages\n          semester\n          rating\n          downloadable\n          file\n          public\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query examiners {\n      examiners(validated: null) {\n        displayName\n        id\n        institute\n        name\n        prename\n        validated\n      }\n    }\n  ",
): (typeof documents)["\n    query examiners {\n      examiners(validated: null) {\n        displayName\n        id\n        institute\n        name\n        prename\n        validated\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation createExaminer($data: ExaminerInput!, $validated: Boolean!) {\n      createExaminer(data: $data, validated: $validated) {\n        __typename\n        ... on Examiner {\n          displayName\n          id\n          institute\n          name\n          prename\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation createExaminer($data: ExaminerInput!, $validated: Boolean!) {\n      createExaminer(data: $data, validated: $validated) {\n        __typename\n        ... on Examiner {\n          displayName\n          id\n          institute\n          name\n          prename\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation updateExaminer(\n      $examinerId: ExaminerId!\n      $examinerData: ExaminerUpdateInput!\n    ) {\n      updateExaminer(examinerId: $examinerId, data: $examinerData) {\n        __typename\n        ... on Examiner {\n          id\n          displayName\n          name\n          prename\n          institute\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation updateExaminer(\n      $examinerId: ExaminerId!\n      $examinerData: ExaminerUpdateInput!\n    ) {\n      updateExaminer(examinerId: $examinerId, data: $examinerData) {\n        __typename\n        ... on Examiner {\n          id\n          displayName\n          name\n          prename\n          institute\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation validateExaminer($examinerId: ExaminerId!) {\n      validateExaminer(examinerId: $examinerId) {\n        __typename\n        ... on Examiner {\n          displayName\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation validateExaminer($examinerId: ExaminerId!) {\n      validateExaminer(examinerId: $examinerId) {\n        __typename\n        ... on Examiner {\n          displayName\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation deleteExaminer($examinerId: ExaminerId!) {\n      deleteExaminer(examinerId: $examinerId) {\n        __typename\n        ... on Examiner {\n          id\n          displayName\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation deleteExaminer($examinerId: ExaminerId!) {\n      deleteExaminer(examinerId: $examinerId) {\n        __typename\n        ... on Examiner {\n          id\n          displayName\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query lectures {\n      lectures(validated: null) {\n        displayName\n        id\n        aliases\n        comment\n        faculty {\n          displayName\n          id\n        }\n        validated\n      }\n      faculties {\n        displayName\n        id\n      }\n    }\n  ",
): (typeof documents)["\n    query lectures {\n      lectures(validated: null) {\n        displayName\n        id\n        aliases\n        comment\n        faculty {\n          displayName\n          id\n        }\n        validated\n      }\n      faculties {\n        displayName\n        id\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation createLecture($data: LectureInput!, $validated: Boolean!) {\n      createLecture(data: $data, validated: $validated) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            displayName\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation createLecture($data: LectureInput!, $validated: Boolean!) {\n      createLecture(data: $data, validated: $validated) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            displayName\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation updateLecture(\n      $lectureId: LectureId!\n      $lectureData: LectureUpdateInput!\n    ) {\n      updateLecture(lectureId: $lectureId, data: $lectureData) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation updateLecture(\n      $lectureId: LectureId!\n      $lectureData: LectureUpdateInput!\n    ) {\n      updateLecture(lectureId: $lectureId, data: $lectureData) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation updateAliases(\n      $lectureId: LectureId!\n      $lectureAliases: [String!]!\n    ) {\n      updateLectureAliases(\n        lectureId: $lectureId\n        aliases: $lectureAliases\n        removeExisting: true\n      ) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation updateAliases(\n      $lectureId: LectureId!\n      $lectureAliases: [String!]!\n    ) {\n      updateLectureAliases(\n        lectureId: $lectureId\n        aliases: $lectureAliases\n        removeExisting: true\n      ) {\n        __typename\n        ... on Lecture {\n          displayName\n          id\n          aliases\n          comment\n          faculty {\n            id\n          }\n          validated\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation validateLecture($lectureId: LectureId!) {\n      validateLecture(lectureId: $lectureId) {\n        __typename\n        ... on Lecture {\n          displayName\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation validateLecture($lectureId: LectureId!) {\n      validateLecture(lectureId: $lectureId) {\n        __typename\n        ... on Lecture {\n          displayName\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation deleteLecture($lectureId: LectureId!) {\n      deleteLecture(lectureId: $lectureId) {\n        __typename\n        ... on Lecture {\n          id\n          displayName\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation deleteLecture($lectureId: LectureId!) {\n      deleteLecture(lectureId: $lectureId) {\n        __typename\n        ... on Lecture {\n          id\n          displayName\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query orders($tagString: String) {\n      orders(filters: [{ tag: $tagString }]) {\n        results {\n          id\n          tag\n          state\n          created\n          numPages\n          documents {\n            id\n            public\n            rating\n            downloadable\n            file\n            type\n            semester\n            numPages\n            examiners {\n              displayName\n            }\n            lectures {\n              id\n              displayName\n            }\n          }\n          lectures {\n            id\n            displayName\n          }\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query orders($tagString: String) {\n      orders(filters: [{ tag: $tagString }]) {\n        results {\n          id\n          tag\n          state\n          created\n          numPages\n          documents {\n            id\n            public\n            rating\n            downloadable\n            file\n            type\n            semester\n            numPages\n            examiners {\n              displayName\n            }\n            lectures {\n              id\n              displayName\n            }\n          }\n          lectures {\n            id\n            displayName\n          }\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation deleteOrder($orderId: OrderId!) {\n      deleteOrder(orderId: $orderId) {\n        __typename\n        ... on Order {\n          id\n          tag\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation deleteOrder($orderId: OrderId!) {\n      deleteOrder(orderId: $orderId) {\n        __typename\n        ... on Order {\n          id\n          tag\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query getUploadDetailBaseData($uploadId: UploadId!) {\n      uploadsById(ids: [$uploadId]) {\n        tag\n        id\n        state\n        created\n        depositAvailable\n        rewardAvailable\n        deposit {\n          id\n        }\n        document {\n          id\n          date\n          numPages\n          type\n          public\n          publicComment\n          rating\n          internalComment\n          semester\n          examiners {\n            displayName\n            id\n          }\n          lectures {\n            displayName\n            id\n          }\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query getUploadDetailBaseData($uploadId: UploadId!) {\n      uploadsById(ids: [$uploadId]) {\n        tag\n        id\n        state\n        created\n        depositAvailable\n        rewardAvailable\n        deposit {\n          id\n        }\n        document {\n          id\n          date\n          numPages\n          type\n          public\n          publicComment\n          rating\n          internalComment\n          semester\n          examiners {\n            displayName\n            id\n          }\n          lectures {\n            displayName\n            id\n          }\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation updateDocumentData(\n      $documentId: DocumentId!\n      $documentData: DocumentUpdateInput!\n    ) {\n      updateDocumentData(documentId: $documentId, data: $documentData) {\n        __typename\n        ... on Document {\n          id\n          type\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation updateDocumentData(\n      $documentId: DocumentId!\n      $documentData: DocumentUpdateInput!\n    ) {\n      updateDocumentData(documentId: $documentId, data: $documentData) {\n        __typename\n        ... on Document {\n          id\n          type\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation updateUploadState(\n      $uploadId: UploadId!\n      $public: Boolean!\n      $state: UploadStateInput!\n    ) {\n      updateUploadState(\n        public: $public\n        uploadId: $uploadId\n        uploadInput: $state\n      ) {\n        __typename\n        ... on DocumentUpload {\n          tag\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation updateUploadState(\n      $uploadId: UploadId!\n      $public: Boolean!\n      $state: UploadStateInput!\n    ) {\n      updateUploadState(\n        public: $public\n        uploadId: $uploadId\n        uploadInput: $state\n      ) {\n        __typename\n        ... on DocumentUpload {\n          tag\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query uploads($tagString: String) {\n      uploads(\n        filters: [\n          { tag: $tagString }\n          { document: { documentType: [ORAL_EXAM, ORAL_REEXAM] } }\n          { rewardAvailable: true, depositAvailable: true }\n        ]\n      ) {\n        results {\n          id\n          tag\n          created\n          state\n          rewardAvailable\n          depositAvailable\n          document {\n            lectures {\n              id\n              displayName\n            }\n            file\n            type\n          }\n          deposit {\n            id\n            tag\n            value\n          }\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query uploads($tagString: String) {\n      uploads(\n        filters: [\n          { tag: $tagString }\n          { document: { documentType: [ORAL_EXAM, ORAL_REEXAM] } }\n          { rewardAvailable: true, depositAvailable: true }\n        ]\n      ) {\n        results {\n          id\n          tag\n          created\n          state\n          rewardAvailable\n          depositAvailable\n          document {\n            lectures {\n              id\n              displayName\n            }\n            file\n            type\n          }\n          deposit {\n            id\n            tag\n            value\n          }\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation returnDeposit(\n      $accountingPositionId: AccountingPositionId!\n      $depositId: DepositId!\n      $force: Boolean!\n      $uploadId: UploadId\n    ) {\n      returnDeposit(\n        accountingPositionId: $accountingPositionId\n        depositId: $depositId\n        force: $force\n        uploadId: $uploadId\n      ) {\n        __typename\n        ... on Transaction {\n          accountingPosition {\n            id\n            name\n            billingPoints {\n              id\n              timestamp\n            }\n          }\n          associatedTag\n          id\n          lectures {\n            displayName\n          }\n          netValue\n          serialId\n          taxes\n          timestamp\n          transactionType\n          value\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation returnDeposit(\n      $accountingPositionId: AccountingPositionId!\n      $depositId: DepositId!\n      $force: Boolean!\n      $uploadId: UploadId\n    ) {\n      returnDeposit(\n        accountingPositionId: $accountingPositionId\n        depositId: $depositId\n        force: $force\n        uploadId: $uploadId\n      ) {\n        __typename\n        ... on Transaction {\n          accountingPosition {\n            id\n            name\n            billingPoints {\n              id\n              timestamp\n            }\n          }\n          associatedTag\n          id\n          lectures {\n            displayName\n          }\n          netValue\n          serialId\n          taxes\n          timestamp\n          transactionType\n          value\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation payoutReward(\n      $accountingPositionId: AccountingPositionId!\n      $uploadId: UploadId!\n      $force: Boolean!\n    ) {\n      payoutReward(\n        accountingPositionId: $accountingPositionId\n        uploadId: $uploadId\n        force: $force\n      ) {\n        __typename\n        ... on Transaction {\n          accountingPosition {\n            id\n            name\n            billingPoints {\n              id\n              timestamp\n            }\n          }\n          associatedTag\n          id\n          lectures {\n            displayName\n          }\n          netValue\n          serialId\n          taxes\n          timestamp\n          transactionType\n          value\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation payoutReward(\n      $accountingPositionId: AccountingPositionId!\n      $uploadId: UploadId!\n      $force: Boolean!\n    ) {\n      payoutReward(\n        accountingPositionId: $accountingPositionId\n        uploadId: $uploadId\n        force: $force\n      ) {\n        __typename\n        ... on Transaction {\n          accountingPosition {\n            id\n            name\n            billingPoints {\n              id\n              timestamp\n            }\n          }\n          associatedTag\n          id\n          lectures {\n            displayName\n          }\n          netValue\n          serialId\n          taxes\n          timestamp\n          transactionType\n          value\n        }\n        ... on Error {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query getProtocolBasicData {\n      examiners(validated: null) {\n        id\n        displayName\n        validated\n      }\n      lectures(validated: null) {\n        id\n        aliases\n        displayName\n        validated\n      }\n      faculties {\n        id\n        displayName\n      }\n    }\n  ",
): (typeof documents)["\n    query getProtocolBasicData {\n      examiners(validated: null) {\n        id\n        displayName\n        validated\n      }\n      lectures(validated: null) {\n        id\n        aliases\n        displayName\n        validated\n      }\n      faculties {\n        id\n        displayName\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query getProtocolsBaseData($filters: [UploadFilter!]!) {\n      uploads(filters: $filters) {\n        results {\n          id\n          created\n          state\n          tag\n          depositAvailable\n          document {\n            type\n            file\n            downloadable\n            lectures {\n              displayName\n              validated\n            }\n            examiners {\n              displayName\n              validated\n            }\n          }\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query getProtocolsBaseData($filters: [UploadFilter!]!) {\n      uploads(filters: $filters) {\n        results {\n          id\n          created\n          state\n          tag\n          depositAvailable\n          document {\n            type\n            file\n            downloadable\n            lectures {\n              displayName\n              validated\n            }\n            examiners {\n              displayName\n              validated\n            }\n          }\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation login($username: String!, $password: String!) {\n      login(username: $username, password: $password) {\n        __typename\n        ... on Credentials {\n          token\n          permissions\n          user {\n            displayName\n            username\n          }\n        }\n        ... on GeneralError {\n          errorCode\n          msg\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    mutation login($username: String!, $password: String!) {\n      login(username: $username, password: $password) {\n        __typename\n        ... on Credentials {\n          token\n          permissions\n          user {\n            displayName\n            username\n          }\n        }\n        ... on GeneralError {\n          errorCode\n          msg\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getCurrentActor {\n    __typename\n    me {\n      user {\n        displayName\n        username\n      }\n      permissions\n    }\n  }\n",
): (typeof documents)["\n  query getCurrentActor {\n    __typename\n    me {\n      user {\n        displayName\n        username\n      }\n      permissions\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n      mutation createOrder($documentIds: [DocumentId!]!, $tag: String) {\n        __typename\n        createOrder(documentIds: $documentIds, tag: $tag) {\n          __typename\n          ... on Order {\n            tag\n            price {\n              total\n            }\n          }\n          ... on Error {\n            msg\n            errorCode\n          }\n        }\n      }\n    ",
): (typeof documents)["\n      mutation createOrder($documentIds: [DocumentId!]!, $tag: String) {\n        __typename\n        createOrder(documentIds: $documentIds, tag: $tag) {\n          __typename\n          ... on Order {\n            tag\n            price {\n              total\n            }\n          }\n          ... on Error {\n            msg\n            errorCode\n          }\n        }\n      }\n    "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query getPrice(\n      $numDeposits: Int!\n      $documentIds: [DocumentId!]!\n      $donation: Money!\n    ) {\n      config {\n        price {\n          perOralExamDeposit\n        }\n      }\n      price(\n        numOralExamDeposits: $numDeposits\n        documentIds: $documentIds\n        donation: $donation\n      ) {\n        __typename\n        ... on Prices {\n          exams\n          deposits\n          donation\n          total\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query getPrice(\n      $numDeposits: Int!\n      $documentIds: [DocumentId!]!\n      $donation: Money!\n    ) {\n      config {\n        price {\n          perOralExamDeposit\n        }\n      }\n      price(\n        numOralExamDeposits: $numDeposits\n        documentIds: $documentIds\n        donation: $donation\n      ) {\n        __typename\n        ... on Prices {\n          exams\n          deposits\n          donation\n          total\n        }\n        ... on Error {\n          msg\n          errorCode\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n      mutation printDocuments(\n        $accountingPositionId: AccountingPositionId!\n        $deposits: [[LectureId!]!]!\n        $documentIds: [DocumentId!]!\n        $printerId: PrinterId!\n        $tag: String!\n        $donation: Money!\n        $totalPrice: Money!\n      ) {\n        printDocuments(\n          accountingPositionId: $accountingPositionId\n          deposits: $deposits\n          donation: $donation\n          documentIds: $documentIds\n          printerId: $printerId\n          tag: $tag\n          totalPrice: $totalPrice\n        ) {\n          __typename\n          ... on Error {\n            msg\n            errorCode\n          }\n          ... on TransactionList {\n            transactions {\n              accountingPosition {\n                id\n                name\n                billingPoints {\n                  id\n                  timestamp\n                }\n              }\n              associatedTag\n              id\n              lectures {\n                displayName\n              }\n\n              netValue\n              serialId\n              username\n              taxes\n              timestamp\n              transactionType\n              value\n            }\n          }\n        }\n      }\n    ",
): (typeof documents)["\n      mutation printDocuments(\n        $accountingPositionId: AccountingPositionId!\n        $deposits: [[LectureId!]!]!\n        $documentIds: [DocumentId!]!\n        $printerId: PrinterId!\n        $tag: String!\n        $donation: Money!\n        $totalPrice: Money!\n      ) {\n        printDocuments(\n          accountingPositionId: $accountingPositionId\n          deposits: $deposits\n          donation: $donation\n          documentIds: $documentIds\n          printerId: $printerId\n          tag: $tag\n          totalPrice: $totalPrice\n        ) {\n          __typename\n          ... on Error {\n            msg\n            errorCode\n          }\n          ... on TransactionList {\n            transactions {\n              accountingPosition {\n                id\n                name\n                billingPoints {\n                  id\n                  timestamp\n                }\n              }\n              associatedTag\n              id\n              lectures {\n                displayName\n              }\n\n              netValue\n              serialId\n              username\n              taxes\n              timestamp\n              transactionType\n              value\n            }\n          }\n        }\n      }\n    "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n      mutation undoTransaction($transactionId: TransactionId!) {\n        undoTransaction(transactionId: $transactionId) {\n          __typename\n          ... on Transaction {\n            id\n            transactionType\n          }\n          ... on Error {\n            errorCode\n            msg\n          }\n        }\n      }\n    ",
): (typeof documents)["\n      mutation undoTransaction($transactionId: TransactionId!) {\n        undoTransaction(transactionId: $transactionId) {\n          __typename\n          ... on Transaction {\n            id\n            transactionType\n          }\n          ... on Error {\n            errorCode\n            msg\n          }\n        }\n      }\n    "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getMetadata($documentType: DocumentType!) {\n    config {\n      documents {\n        metadataDefinition(documentType: $documentType) {\n          key\n          optional\n          type\n          supportsComparison\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query getMetadata($documentType: DocumentType!) {\n    config {\n      documents {\n        metadataDefinition(documentType: $documentType) {\n          key\n          optional\n          type\n          supportsComparison\n        }\n      }\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> =
  TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
