import { en } from "vuetify/locale";

export default {
  $vuetify: en,
  _: {
    maybe: "Maybe",
    no: "No",
    yes: "Yes",
  },
  _permissionMissing:
    "The permission {permission} is not granted. This action should not be possible. Please file an error report.",
  accounting: {
    correction: {
      amount: {
        label: "Correction Amount",
        tooltip:
          "A positive amount adds money to the selected accounting position, a negative subtracts from it.",
      },
      comment: {
        label: "Correction Comment",
        tooltip:
          "Describe precisely how it came to the correction being necessary.",
      },
      describtion:
        "Please note: An accounting correction should only be used as a last resort to rectify the cash register after an error. Whenever possible, use other, more automated and informative methods to correct the cash register, such as reverting a transaction or entering donations through the shopping cart, to save unnecessary work for the finance team.",
      isNecessaryLabel:
        "This accounting correction is necessary. There is no other way to make this correction, such as reversing another transaction.",
      submitLabel: "Submit Correction",
      titleLabel: "Accounting Correction",
      transactionAccountingCorrectionToast:
        "Successfully corrected accounting {accountingName} by {amount}€",
    },
    defaultAccountingPositionMismatchWarning:
      "Based on the ip-address, the accounting position {defaultAccountingPosition} is recommended.",
    noAccountingPositionSelectedMessage: "No accounting position is selected.",
    noPaymentMethodSelectedMessage: "No payment method is selected.",
    noPrinterSelectedMessage: "No printer is selected.",
    selection: {
      accountingLabel: "Accounting position",
      paymentMethodLabel: "Payment method",
      printerLabel: "Printer",
    },
  },
  auth: {
    providers: {
      fsmi: {
        text: "Sign in with your FSMI account as a department student council member.",
        title: "Login for Department Student Council Members",
      },
      kit: {
        text: "Use your KIT account to sign in as a student.",
        title: "Login for Students",
      },
    },
    selectProviderHeading: "Please choose how you would like to sign in:",
  },
  bcp47: "en-GB",
  cart: {
    addDepositLabel: "Addditional deposits",
    backToSelection: "Go shopping!",
    billingLabel: "Billing",
    billingStrategies: {
      classic: {
        donationLabel: "Donation:",
        name: "Classic",
      },
      register: {
        cashGivenLabel: "Received Cash:",
        changeGivenLabel: "Change given:",
        changeLabel: "Change:",
        name: "Register",
      },
      total: {
        name: "Total oriented",
        totalWithDonationLabel: "Total with Donation:",
      },
    },
    checkoutProcess: {
      createDeposit: "Create deposit",
      donation: "Record donation",
      mixedReturnDepositDonation: " Payout deposit & record donation",
      payoutReward: "Payout reward",
      returnDeposit: "Payout deposit",
    },
    createdOrderToastMessage: "Created order {tag} ({price})",
    depositCheckbox: "Deposit",
    depositLabel: "Deposit:",
    documentGroupIsBeingPrepared:
      "At least one document in this group is currently being prepared",
    documentGroupIsNotPrepared:
      "At least one document in this group could not be prepared. Expect a longer wait before printing starts.",
    documentGroupIsPrepared:
      "All documents in this group are prepared. Printing should be able to start shortly.",
    documentIsBeingPrepared: "Document is currently being prepared.",
    documentIsNotPrepared:
      "Document could not be prepared. Expect a slightly longer wait before the printer starts.",
    documentIsPrepared:
      "Document is prepared. Printing should be able to start shortly.",
    donationHighWarning: "Attention, the donation is pretty high ({donation}).",
    donationLabel: "Donation:",
    donationNegativeWarning: "Attention, the donation is negative.",
    effectiveBilledDeposits: "Calculated deposits",
    empty: "Your cart is empty.",
    examLabel: "exams",
    historyTooltip: "Restore the previous cart",
    loadingPricesLabel: "loading...",
    noEmptyTagToastMessage: "The order has no Tag",
    payoutReturnDeposits: "Payout deposit",
    print: {
      abortedErrorDialog: {
        actionErrorDescription:
          "The transaction could still not be reversed. Please contact the Finance team and raise a bug report.",
        actionErrorTitle: "Error: {error}",
        closeDialogLabel: "Close dialog",
        confirmLabel: "Correct",
        description: `
          An error occurred during the printing process, after the transaction had been recorded, causing the printing process to be aborted.
          The accounts must therefore be corrected.
        `,
        errorTitle: "Error: {error}",
        invoiceNotRevertedTitle:
          "New cancellation invoice successfully created",
        invoiceRevertedTitle: "Invoice successfully reversed",
        title: "Printing aborted",
        transactionsMadeTitle: "Recorded transactions",
        undoPaymentMethodLabel: "Recommended correction payment method",
        usedPaymentMethodLabel: "Payment method used",
        willCloseInText:
          "Dialog will close automatically in {seconds} seconds...",
      },
      paymentProcessing: {
        confirmLabel: "Close",
        failedText:
          "At least one error occurred during payment processing. Please try again or contact an administrator.",
        successfull: "Payment completed successfully",
        title: "Payment in Progress",
        willCloseInText:
          "Dialog will close automatically in {seconds} seconds...",
      },
    },
    printButton: "Print",
    printLabel: "Print:",
    printLabelWithPages: "Print ({numPages} pages):",
    printedOrderToastMessage: "Printed order {tag} ({price})",
    printingErrorNoPricesToastMessage:
      "The price couldn't be fetched for printing",
    protocolPayoutLabel: "Deposit to pay out",
    protocolRewardPayoutLabel: "Reward to pay out",
    returnDepositBountyTooltip:
      "Payout an additional bounty for first protocols",
    returnDepositTitle: "Payouts",
    saveButton: "Save",
    showCartButtonText: "View cart",
    tagInputLabel: "Tag",
    title: "Cart",
    totalCostsLabel: "Total costs",
    totalLabel: "Total:",
  },
  changeDocumentType: {
    changeBtnLabel: "Change document type",
  },
  checkout: {
    recordDonationSuccessfull: "Donation of {donation} successfully recorded",
  },
  depositReturn: {
    addToCartTooltip: "Add deposit returnal to cart",
    deleteDepositButtonLabel: "Delete deposit",
    depositFilter: {
      createdAfterLabel: "Created after",
      createdBeforeLabel: "Created before",
      label: "Filter deposits",
    },
    depositTitle: "Depsits",
    noDepositLabel: "There exists no deposit matching the selected filters.",
    noUploadLabel: "There exists no upload matching the selected filters.",
    payedOutRewardToastMessage:
      "The reward for the lecture(s) {lectures} was paid out ({value})",
    returnedUploadToastMessage:
      "The deposit for the lecture(s) {lectures} was paid out ({value})",
    selectUploadFirstLabel:
      "Select an upload first or search for a deposit entry explicitly.",
    selectUploadForMatching: "Select upload",
    stateDialog: {
      pending: {
        message:
          "The upload has not been checked yet. Please only return the deposit after you've viewed the upload yourself and it seems alright for you.",
        stillProceed: "The protocol looks alright",
        title: "Protocol is not examined",
        viewFile: "View protocol",
      },
      rejected: {
        message:
          "The upload has been checked and found not to be up to our standards. Please talk to the student about it and ask them to improve it accordingly.",
        stillProceed: "Return deposit nontheless",
        title: "Bad protocol",
        viewFile: "View protocol",
      },
    },
    uploadFilter: {
      label: "Filter uploads",
      uploadedAfterLabel: "Uploaded after",
      uploadedBeforeLabel: "Uploaded before",
    },
    uploadTitle: "Uploaded protocols",
  },
  depositSelector: {
    dateColumnLabel: "Date",
    filterLabel: "Filter by tag",
    lecturesColumnLabel: "Lecture(s)",
    moneyValueColumnLabel: "Amount",
    tagColumnLabel: "Tag",
  },
  documentAdministration: {
    _headings: {
      "#": "#",
      examiners: "Examiners",
      lectures: "Lectures",
      semester: "Semester",
    },
  },
  documentDetail: {
    created: {
      label: "Created on",
      tooltip: "When was this exam request created?",
    },
    documentRating: {
      label: "Exam rating",
      tooltip: "Is this exam a suitable represantive to learn with?",
    },
    downloadable: {
      label: "Downloadable",
      tooltip:
        "If this field is set, the attached exam is downloadable for everyone.",
    },
    examDate: {
      label: "Exam Date",
      tooltip: "When was the exam taken?",
    },
    fileUpload: {
      label: "Upload Exam",
      tooltip: "Upload a file here to modify the attached exam.",
    },
    internalComment: {
      label: "Internal Comment",
      tooltip: "Comments in this field are visible only to registered users.",
    },
    public: {
      disabled:
        "To publish an exam, a file must be uploaded and associated with a validated lecture and a validated examiner.",
      label: "Published",
      tooltip:
        "If this field is set, the exam is public and can be purchased or downloaded.",
    },
    publicComment: {
      label: "Public Comment",
      tooltip: "Comments in this field are visible to all users.",
    },
    requestDocumentDataUpdatedToastMessage:
      "Document data successfully updated.",
    requestUploadedDocumentToastMessage: "Document successfully uploaded",
  },
  documentSelection: {
    documentDetail: {
      dateLabel: "Date of examination",
      internalCommentLabel: "Internal comment",
      metadataTitle: "Metadata",
      publicCommentLabel: "Comment",
      publishedLabel: "Published on",
    },
    documentFilterSettings: {
      documentFilterComboboxPlaceholder: "Search lectures and examiners",
      downloadableDocumentsLabel: "Downloadable only",
      hiddenDocumentsLabel: "Hidden",
      nodata: "No Entry:",
      noquickfilter: "No Filter:",
      ratingExcellentLabel: "Excellent only",
    },
    documentTable: {
      commentBoxTitle: "Notes on the lectures displayed:",
      documentSelectedNotAvailable:
        "Document with id={documentId} is selected but unavailable!",
      editDocumentTooltip: "Edit",
      enumerationColumnLabel: "#",
      examinersColumnLabel: "Examiner(s)",
      excellent: "Excellent",
      itemCountLabel: "Amount of documents",
      lecturesColumnLabel: "Lecture(s)",
      loadingLabel: "Loading... Please wait",
      needsImprovement: "Needs improvement",
      noPermisson:
        "Warning: You have to be connected to the KIT network or be logged in to download documents.",
      pageCountColumnLabel: "Pages",
      rewardsAvailableBoxDesc: "Exam rewards are given for this exam.",
      rewardsAvailableBoxFurtherInfo: {
        cardTitle: "Protocol rewards",
        desc: "The Fachschaft pays a reward of {reward} for first protocols First protocols are:",
        label: "More Information",
        payoutNotice:
          "This reward is payed out in addition to possible deposits.",
        requirements1: "The first five protocols for an exam.",
        requirements2:
          "Protocols uploaded within the 14 days after the first five protocols.",
        requirements3:
          "English and German protocols are distinguished in this.",
      },
      rewardsAvailableBoxTitle: "Protokollbelohnungen",
      selectAllTooltip:
        "Shift + left-click selects all items between the previous click and the current click.",
      semesterColumnLabel: "Semester",
      solutionTypeLabel: "Solution",
    },
    totalAvailable: "Total available:",
  },
  documents: {
    typeLabels: {
      plural: {
        OralExam: "Oral exams",
        OralReexam: "Oral re-exams",
        WrittenExam: "Written exams",
        WrittenMock: "Mock exams",
        WrittenTranscript: "Written transcripts",
      },
      singular: {
        OralExam: "Oral exam",
        OralExamHint: "The exam is taken in orally general.",
        OralReexam: "Oral re-exam",
        OralReexamHint:
          "The exam was taken orally after two previous failed attempts.",
        WrittenExam: "Written exam",
        WrittenMock: "Mock exam",
        WrittenTranscript: "Written transcript",
      },
    },
  },
  error: {
    hint: "Go back to the {link}.",
    homePage: "Home page",
    notFound: "Page not found",
    serverError: "An error occurred",
    unauthorized: "Missing permission for this page.",
  },
  errorReport: {
    description:
      "If you encounter any errors, you can easily report them here. By pressing the button below, you will download a JSON file containing the log entries, and your email client will create a new email with a template. Please describe what you did to produce the error and attach the JSON file.",
    mail: {
      body: "Dear maintainers,\n\nI have encountered the following error:\n\n<Please describe your error here and how to reproduce it. Remember to attach the JSON-file with the log report.>\n\nThanks and with best regards,\n<Your Name>",
      title: "[squeak][error] Error report: <Your Title>",
    },
    reportButton: "Report an error",
    title: "Report",
  },
  examAdministration: {
    _filter: {
      semesterAfter: "from",
      semesterBefore: "until",
    },
    _headings: {
      "#": "#",
      assignedUser: "Assigned User",
      examiners: "Examiners",
      lectures: "Lectures",
      semester: "Semester",
      state: "State",
    },
    createExamRequestButton: "Create request",
    createExamRequestTitle: "Create new exam request",
    created: {
      label: "Created on",
      tooltip: "When was this exam request created?",
    },
    documentRating: {
      label: "Exam rating",
      tooltip: "Is this exam a suitable represantive to learn with?",
    },
    downloadable: {
      label: "Downloadable",
      tooltip:
        "If this field is set, the attached exam is downloadable for everyone.",
    },
    examDate: {
      label: "Exam Date",
      tooltip: "When was the exam taken?",
    },
    fileUpload: {
      invalidMime: "Wrong filetype.",
      label: "Upload Exam",
      tooltip: "Upload a file here to modify the attached exam.",
    },
    internalComment: {
      label: "Internal Comment",
      tooltip: "Comments in this field are visible only to registered users.",
    },
    noExams: {
      body: "There aren't any exams available in the selected semester, change the selected semester on the right side.",
      title: "No exams available",
    },
    public: {
      disabled:
        "To publish an exam, a file must be uploaded and associated with a validated lecture and a validated examiner.",
      label: "Published",
      tooltip:
        "If this field is set, the exam is public and can be purchased or downloaded.",
    },
    publicComment: {
      label: "Public Comment",
      tooltip: "Comments in this field are visible to all users.",
    },
    requestCreatedToastMessage: "Exam request successfully created.",
    requestUpdatedToastMessage: "Exam successfully updated.",
    requestUploadedDocumentToastMessage: "Exam successfully uploaded.",
    revertExamState: {
      abort: "Abort",
      message: "Do you really want to revert the requests state to '{state}'?",
    },
  },
  examRequest: {
    allFacultiesLink: "All faculties",
    kanban: {
      backToOverviewLink: "Back to administration",
      navigation: {
        title: "Semester",
      },
    },
    kanbanBoardLink: "Kanban-Board",
  },
  examinerAdministration: {
    _headings: {
      displayName: "Displayed name",
      institute: "Institute",
      name: "Last name",
      prename: "First name",
      validated: "Validated",
    },
    createExaminerButton: "Create examiner",
    createExaminerTitle: "Create new examiner",
    examinerCreatedToastMessage:
      "Created examiner {examinerName} successfully.",
    examinerUpdatedToastMessage: "Updated examiner {examinerName}.",
    institute: {
      label: "Institute",
      tooltip: "The abbreviation of the institute the lecturer is part of.",
    },
    name: {
      label: "Last name",
      tooltip: "The last name of the lecturer.",
    },
    prename: {
      label: "First name",
      tooltip: "The first name of the lecturer.",
    },
    validated: {
      label: "Verified",
      tooltip:
        "A lecture is verified iff it exists and the given information is checked.",
    },
  },
  faculties: {
    informatik: "Informatics",
    mathematik: "Mathematics",
    other: "Other",
  },
  footer: {
    appVersion: "Version {version}",
    copyrightText: "Fachschaft Mathematik/Informatik at KIT",
    imprintLink: "Imprint",
    licensesLink: "Licenes",
    privacyLink: "Privacy",
  },
  form: {
    assignableUser: "User",
    createUnvalidatedButton: "Create new",
    createUnvalidatedExaminer: {
      create: "Create",
      institute: "Institute",
      name: "Name",
      prename: "Prename",
    },
    createUnvalidatedLecture: {
      create: "Create",
      faculty: "Faculty",
      name: "Name",
    },
    degreeKind: "Academic Degree",
    degreeProgram: "Degree Program",
    documentType: "Exam Type",
    examiners: "Examiners",
    language: "Language",
    lectures: "Lectures",
    noDataAvailable: "No data available",
    semester: "Semester",
    solution: "Solution Kind",
  },
  informationBanner: {
    timeRangeEndKnownFormat: "From {start} until {end}",
    timeRangeEndUnknownFormat: "From {start}",
  },
  informationBannerAdministration: {
    _filter: {
      endsAfter: "Ends after",
      endsBefore: "Ends before",
      startsAfter: "Starts after",
      startsBefore: "Starts before",
    },
    _headings: {
      "#": "#",
      startTime: "Start Time",
      title: "Title",
      type: "Banner Type",
    },
    _table: {
      itemsPerPageLabel: "Entries per page",
    },
    bannerCreatedToastMessage: "Banner created successfully",
    bannerDeletedToastMessage: "Banner deleted",
    bannerUpdatedToastMessage: "Banner updated successfully",
    createInformationBannerButton: "Create",
    createInformationBannerTitle: "Create a new information banner",
    deleteInformationBannerButton: "Delete banner",
    informationBannerEndTimeLabel: "Ends at",
    informationBannerStartTimeLabel: "Starts at",
    informationBannerTextLabel: "Text ({lang})",
    informationBannerTitleLabel: "Title ({lang})",
    informationBannerType: {
      ALERT: "Warning",
      INFO: "Information",
      MAINTENANCE: "Maintenance",
    },
    informationBannerTypeSelectLabel: "Banner Type",
    informationBannerTypeTooltip:
      "Specify what kind of banner this is. The banner type also determines its appearance.",
    informationBannerVisibleAfterLabel: "Visible from",
  },
  lectureAdministration: {
    _headings: {
      aliases: "Aliases",
      comment: "Comment",
      displayName: "Displayed name",
      faculty: "Faculty",
      validated: "Validated",
    },
    aliases: {
      label: "Aliases",
      tooltip: "Any common alternative name used to refer to this lecture.",
    },
    comment: {
      label: "Comment",
      tooltip: "Additional information useful for a user or customer.",
    },
    createLectureButton: "Create lecture",
    createLectureTitle: "Create new lecture",
    displayName: {
      label: "Name",
      tooltip: "The publicly shown name of this lecture.",
    },
    faculty: {
      label: "Faculty",
      tooltip: "The responsible faculty for this lecture.",
    },
    lectureCreatedToastMessage: "Created lecture {lectureName} successfully.",
    lectureUpdatedToastMessage: "Updated lecture {lectureName}.",
    validated: {
      label: "Verified",
      tooltip:
        "A lecture is verified iff it exists and the given information is checked.",
    },
  },
  licenses: {
    acknowledgement:
      "This exam sales system was lovingly created with great care using Vue 3 and Vuetify 3.\nThe following libraries and software were used:",
    heading: "Open Source Software Used",
    license: "License",
    name: "Name",
    url: "Source",
    vendorname: "Developer",
    vendorurl: "Website",
    version: "Version",
  },
  logView: {
    clear: "Clear",
    errorMessage: "Error message",
    filters: {
      debug: "Debug",
      error: "Error",
      info: "Info",
      warning: "Warning",
    },
    level: "Log Level",
    message: "Message",
    noEntries: "No Messages",
    other: "Other",
    report: "Report",
    reportAll: "Report All",
    source: "Source",
    stacktrace: "Stack Trace",
    tag: "Tag",
    time: "Timestamp",
  },
  login: {
    loginPageHeading: "Please enter your FSMI credentials.",
    passwordLabel: "Password",
    submitLabel: "Sign in",
    usernameLabel: "Username",
  },
  metadata: {
    arrangements: {
      description: "Describe any agreements made for the exam, if applicable.",
      label: "Arrangements",
      question:
        "Did any agreements regarding form or content take place before the exam? Were they adhered to?",
    },
    assessor: {
      description: "Specify the name of the assessor if known.",
      label: "Assessor",
      question: "Who was the assessor for your exam?",
    },
    course_list: {
      _fields: {
        attendance: {
          description:
            "Please indicate if you have attended this cours regularly.",
          label: "Attendence",
          question: "Did you attend regularly?",
          values: {
            always: "Always (>75%)",
            never: "Never (<25%)",
            often: "Often (50% - 75%)",
            sometimes: "Sometimes (25% - 49%)",
          },
        },
        courses: {
          description: "Please name the course you attended.",
          label: "Course",
          question: "Which course did you attend?",
        },
        instructors: {
          description: "Please name the instructor of the course.",
          label: "Instructor",
          question: "Who instructed the course?",
        },
        year: {
          description: "Please tell when you have attended this couse.",
          label: "Year",
          question: "When did you attend this course?",
        },
      },
      _notSpecifiedError:
        "You have not given any information on the visited lectures!",
      add: "Add entry",
      description:
        "List the courses (1st field) you attended with which instructors (2nd field) in which year (3rd field). Indicate if you attended them regularly (4th field). You can describe multiple courses this way.",
      label: "Attended Course",
      question:
        "Which courses did you attend with which instructors in which year to prepare for this exam? Did you attend them regularly?",
    },
    degree: {
      description: "Please indicate your current degree program.",
      label: "Degree Program",
      question: "What is your degree program?",
    },
    duration_minutes: {
      description:
        "Please provide the (estimated) duration of the exam in minutes.",
      label: "Exam Duration",
      question: "How long did the exam last in minutes?",
    },
    exam_kind: {
      description:
        "Specify the type of your exam, e.g., Bachelor's exam, Master's exam, State exam.",
      label: "Exam Type",
      question:
        "Was your exam a Bachelor's/Master's/State examination/Other exam?",
      values: {
        bachelor: "Bachelor's examination",
        master: "Master's examination",
        state: "State examination",
      },
    },
    examination_style: {
      description:
        "Describe in detail the format in which the examiner conducted the exam.",
      label: "Examination Style",
      question: "What was the examination style of the examiner?",
    },
    grade: {
      description: "Please state your grade.",
      label: "Grade",
      question: "What is your grade?",
    },
    hints_behavior: {
      description:
        "If you have any tips regarding behavior during the exam, please provide them here.",
      label: "Behavioral Tips",
      question: "Do you have any tips for behavior during the exam?",
    },
    hints_preparation: {
      description:
        "If you have any tips for easing exam preparation, please provide them here.",
      label: "Preparation Tips",
      question: "What tips for preparation can you provide?",
    },
    materials_preparation: {
      description: "List the materials you used for exam preparation.",
      label: "Preparation Materials",
      question:
        "Which materials did you use for preparation? Which ones were most helpful?",
    },
    participation: {
      description:
        "Indicate whether attending the course was beneficial for you.",
      label: "Course Attendance",
      question: "Was attending the course worthwhile for you?",
    },
    passed: {
      description: "Please specify whether you passed the exam.",
      label: "Passed",
      question: "Did you pass the exam?",
    },
    preparation: {
      description: "Please describe how you prepared for the exam.",
      label: "Exam Preparation",
      question:
        "How long and how did you prepare for the exam, alone or with others?",
    },
    recommendation_examiner: {
      description: "Indicate whether you would recommend the examiner.",
      label: "Examiner Recommendation",
      question: "Can you recommend an exam with your examiner to others?",
    },
    recommendation_lecture: {
      description:
        "Indicate whether you would recommend the course you attended.",
      label: "Course Recommendation",
      question: "Can you recommend the course you attended to others?",
    },
    recommendation_reason: {
      description:
        "Please explain why you can or cannot recommend the course or the examiner.",
      label: "Reasoning",
      question: "Why can or can't you recommend the course or the examiner?",
    },
    result_appropriate: {
      description: "Please state whether you find the exam result appropriate.",
      label: "Result Appropriateness",
      question: "Do you consider the result as appropriate?",
    },
    result_appropriate_reason: {
      description:
        "Please explain why you consider the exam result appropriate.",
      label: "Reasoning",
      question: "Why did you consider the exam result to be appropriate?",
    },
  },
  metadataAdministration: {
    submitLabel: "Update metadata",
  },
  metadataFilter: {
    advanced: {
      groupHeaders: {
        courseInformationOralExam: "Courses",
        courseInformationOralReExam: "Courses",
        examInformationOralExam: "Examination",
        examInformationOralReExam: "Examination",
        examType: "Type of Exam",
        landingPage: "Start",
        metadata: "General",
        other: "Other",
        personalOralExam: "Field of study",
        personalOralReExam: "Field of study",
        preparationOralExam: "Preparation",
        preparationOralReExam: "Preparation",
        upload: "Upload",
        validateProtocol: "Validate",
      },
      selectKey: "Select a Filter",
      title: "Advanced Filter",
    },
    common: "Common",
    operator: {
      eq: "equal",
      gt: "greater or equal",
      has: "has",
      lt: "less or equal",
      misses: "misses",
      none: "-",
    },
  },
  navbar: {
    administration: "Administration",
    examSelectionLink: "Exam selection",
    languageSelectorLabel: "Language selector",
    loginBtn: "Sign in",
    logoutBtn: "Sign out",
    preorderLink: "Pre-orders",
    protocolReturnLink: "Return deposit",
    quickSettings: {
      language: "Language",
      preferences: "Preferences",
      theme: "Colors",
    },
    title: "Exam Shop",
    uploadLink: "Upload protocol",
  },
  orders: {
    deleteOrderDialog: {
      abort: "Abort",
      confirm: "Delete",
      message: "Do you want to delete the order '{orderTag}'?",
    },
    deletedOrderToastMessage: "Order '{tag}' deleted",
    filterLabel: "Filter preselection",
    ordersTable: {
      createDateColumnLabel: "Created at",
      lecturesColumnLabel: "Lecture(s)",
      tagColumnLabel: "Tag",
    },
  },
  page: {
    loginFlow: {
      loginSuccessfulMessage: "Signed in",
      logoutSuccessfulMessage: "Signed out",
      serverUnreachableMessage: "The server couldn't be reached",
    },
    title: "Squeak",
    toast: {
      defaultMessage: "",
    },
  },
  paginatedList: {
    entries: "Entries",
    noDataLabel: "No entries found.",
    notReadyLabel: "The preconditions are not met.",
  },
  preferences: {
    _eastereggs: {
      bouncyCart: {
        _description:
          "When the shopping cart stops sticking, it gently bounces back like it's on springs!",
        _title: "Shopping Cart with Shock Absorbers",
      },
      cheeseAsCursor: {
        _description:
          "The mouse needs a break and hides behind it's favorite snack — cheese!",
        _title: "Cheesy Cursor",
      },
      documentRowsFlagsBackground: {
        _description:
          "Because it's hard to see the language of the documents (and because flags are cool!), the rows are displayed with the corresponding flags in the background.",
        _title: "Tilo likes flags",
      },
    },
    _title: "Preferences",
    appearance: {
      _title: "Appearance",
      language: {
        _description:
          "The language to be used per default. This choice can be temporarily changed by using the setting in the navigation bar.",
        _title: "Language",
      },
      theme: {
        _description:
          "The color palette used. \n If 'System' is selected, the interface adapts to the device settings.",
        _entries: {
          dark: "Dark",
          "dark-grayscale": "Dark (Grayscale)",
          "dark-high-contrast": "Dark (High Contrast)",
          "dark-medium-contrast": "Dark (Medium Contrast)",
          light: "Light",
          "light-grayscale": "Light (Grayscale)",
          "light-high-contrast": "Light (High Contrast)",
          "light-medium-contrast": "Light (Medium Contrast)",
          system: "System",
        },
        _title: "Colors",
      },
    },
    auth: {
      _title: "Authentication",
      defaultAuthProvider: {
        _description: `
          If set and the selected authentication provider is available,
          clicking Sign In will automatically start the authentication process
          using the selected authentication provider.
        `,
        _title: "Default Authentication Provider",
        selectLabel: "Selected Authentication Provider",
      },
    },
    cart: {
      _title: "Cart",
      billing: {
        clearAfterFinished: {
          _description:
            "If enabled, the shopping cart will always be completely emptied after a successful payment.",
          _title: "Clear after payment",
        },
        strategy: {
          _title: "Billing Process",
          strategies: {
            classic: {
              description:
                "The classic way of billing. Calculate the change and donation manually and enter the donation amount by hand.",
            },
            register: {
              description:
                "A cash register will do all the calculations for you, including this billing process. Specify the amount of money given and the change you gave back. The donation will be calculated automatically.",
            },
            total: {
              description:
                "The fastest way to settle rounded amounts. Simply enter the final amount with the donation and give back change yourself. The donation will be calculated automatically.",
            },
          },
        },
      },
      forceSelection: {
        _description:
          "Enforce the selection of location, payment option and potentially a printer explicitly.",
        _title: "Enforce accounting selection",
      },
      sticky: {
        _description:
          "Keep the cart fixed at the top while scrolling. This makes managing shorter carts easier, but can make longer carts more difficult to handle.",
        _title: "Sticky Cart",
      },
    },
    depositReturn: {
      _title: "Deposit return",
      linkSearchBoxes: {
        _description:
          "Link the search boxes of deposits and uploads. Enable this preference if you want to search both lists per default. This is useful if most students use the same prefix for the deposit and the uploaded document.",
        _title: "Link search boxes",
      },
    },
    documents: {
      _title: "Documentstable",
      defaultItemsPerPage: {
        _description: "the default amount of documents per page loaded.",
        _title: "Documents per page",
      },
      languageCodeInsteadOfFlags: {
        _description:
          "Displays the country code instead of Unicode flags. In case you find the colors distracting :)",
        _title: "Country codes instead of flags",
      },
      searchAutofocus: {
        _description: "Automatically focuses document filter on page load.",
        _title: "Documentfilters Autofocus",
      },
      separateChips: {
        _description:
          "Separate chips with and without text to improve the readability of the table",
        _title: "Separate Chips",
      },
    },
    examRequest: {
      _title: "Exam Requests",
      defaultFaculty: {
        _description:
          "Determines which faculty is set per default in the exam administration",
        _title: "Default faculty",
      },
    },
    logging: {
      _title: "Logging",
      logLevel: {
        _description:
          "Indicates how detailed the log entries are. Note: The website's response time may be affected by a lower log level.",
        _title: "Log Level",
      },
      numberOfEntries: {
        _description:
          "Determine how many entries should be stored in the log. More entries can help in finding and fixing errors, but may also degrade the website's response time.",
        _title: "Log Size",
      },
      stacktrace: {
        _title: "Stack Trace",
        all: {
          _description:
            "Enables the collection of stack traces for all log entries. Warning: This will collect a large amount of data and may cause the website to become very sluggish.",
          _title: "Stack Traces for all entries",
        },
        collect: {
          _description:
            "Stack traces are immensely helpful for debugging, but significantly increase the log storage size. Stack traces are only stored in the event of errors.",
          _title: "Stack Traces",
        },
      },
    },
    metadataAdministration: {
      _title: "Metadata Administration",
      automaticSubmit: {
        _description:
          "Update the document automatically on changes to the metadata.",
        _title: "Update automatically",
      },
    },
    preorder: {
      _title: "Pre-Orders",
      clickableItem: {
        _description:
          "The entire pre-orders entry is clickable, not just the cart button.",
        _title: "Entire entry clickable",
      },
    },
    quickfilter: {
      _title: "Quick Filters",
      enabled: {
        _description:
          "With the quick filters, you can directly search in the query for other attributes, such as the grade.",
        _title: "Enable Quick Filters",
      },
      shorted: {
        _description: "Shorten the quick filters as much as possible.",
        _title: "Shorten Quick Filters",
      },
    },
    user: {
      _title: "User",
      username: {
        _description:
          "The username displayed in the navigation.\nPlease note: The first name is determined by taking the first part of the full name, i.e. everything up to the first space character.",
        _title: "Displayed Username",
        _values: {
          firstName: "First Name",
          fullName: "Full Name",
          username: "Username",
        },
      },
    },
  },
  preview: "Preview",
  protocolAdministration: {
    protocolOverview: {
      examDateLabel: "Date",
      examTypeLabel: "Exam type",
      examinerLabel: "Examiner(s)",
      internalCommentLabel: "Internal comment",
      lecturesLabel: "Lecture(s)",
      pageCountLabel: "Page count",
      protocolSearchPlaceHolder: "Search institutes, lectures and examiners",
      publicCommentLabel: "Public comment",
      ratingLabel: "Rating",
      semesterLabel: "Semester",
      uploadUpdatedToastMessage: "Upload '{uploadTag}' saved",
    },
    stateChange: {
      acceptAndDontPublish: "Accept but don't publish",
      acceptAndPublish: "Accept and publish",
      declineButtonLabel: "Decline",
      resetState: "Reset state",
    },
  },
  protocolUpload: {
    nextStep: "Next",
    previousStep: "Back",
    steps: {
      courseInformationOralExam: "Courses",
      courseInformationOralReExam: "Courses",
      examInformationOralExam: "Examination",
      examInformationOralReExam: "Examination",
      examType: "Type of Exam",
      landingPage: "Start",
      metadata: "General",
      other: "Other",
      personalOralExam: "Field of study",
      personalOralReExam: "Field of study",
      preparationOralExam: "Preparation",
      preparationOralReExam: "Preparation",
      upload: "Upload",
      validateProtocol: "Validate",
    },
    submit: "Submit",
  },
  rating: {
    typeLabels: {
      Excellent: "Excellent",
      NeedsImprovement: "Needs improvement",
      Neutral: "Neutral",
    },
  },
  requestState: {
    action: "Mark as '{action}'",
    done: "Done",
    new: "New",
    rejected: "Rejected",
    requested: "Requested",
    todo: "Needs Processing",
  },
  settings: {
    examinerPageLink: "Examiners",
    examiners: {
      createExaminerLabel: "Add new examiner",
      deleteExaminerDialog: {
        abort: "Abort",
        confirm: "Delete",
        message: "Do you want to delete the examiner '{examinerName}'?",
      },
      examinerCreatedToastMessage: "Created examiner {examinerName}",
      examinerDeletedToastMessage: "Deleted examiner {examinerName}",
      examinerTable: {
        displayNameColumnLabel: "Displayed name",
        firstNameColumnLabel: "First name",
        instituteColumnLabel: "Institute",
        lastNameColumnLabel: "Last name",
        verifiedColumnLabel: "Verified",
      },
      examinerUpdateToastMessage: "Saved examiner {examinerName}",
      examinerValidatedToastMessage: "Verified examiner {examinerName}",
      filterLabel: "Filter examiners",
      validateExaminerDialog: {
        abort: "Abort",
        confirm: "Validate",
        message: "Do you want to validate the examiner '{examinerName}'?",
      },
    },
    examsPageLink: "Exams",
    informationBannersLink: "Banner",
    lecturePageLink: "Lectures",
    lectures: {
      createLectureLabel: "Add new lecture",
      deleteLectureDialog: {
        abort: "Abort",
        confirm: "Delete",
        message: "Do you want to delete the lecture '{lectureName}'?",
      },
      filterLabel: "Filter lectures",
      lectureCreatedToastMessage: "Created lecture {lectureName}",
      lectureDeletedToastMessage: "Deleted lecture {lectureName}",
      lectureTable: {
        aliasesColumnLabel: "Aliases",
        commentColumnLabel: "Comment",
        displayNameColumnLabel: "Displayed name",
        facultyColumnLabel: "Faculty",
        verifiedColumnLabel: "Verified",
      },
      lectureUpdateToastMessage: "Saved lecture {lectureName}",
      lectureValidatedToastMessage: "Verified lecture {lectureName}",
      noFacultyErrorToast: "Please specify a faculty",
      noNameErrorToast: "Please specify a name",
      validateLectureDialog: {
        abort: "Abort",
        confirm: "Validate",
        message: "Do you want to validate the lecture '{lectureName}'?",
      },
    },
    protocolPageLink: "Protocols",
    protocols: {
      protocolTable: {
        dateColumnLabel: "Date",
        examinersColumnLabel: "Examiner(s)",
        lecturesColumnLabel: "Lecture(s)",
        stateColumnLabel: "State",
        tagColumnLabel: "Tag",
      },
    },
    // TODO: Fix this key
    writtenExamsPageLink: "Documents",
  },
  solutions: {
    typeLabels: {
      none: "No solution",
      official: "Official solution",
      unofficial: "Unofficial solution",
    },
  },
  transactions: {
    chip: {
      lecturesLabel: "Lecture(s)",
      tagLabel: "Tag",
      timestampLabel: "Timestamp",
      undoButtonLabel: "Undo transaction",
      valueLabel: "Amount",
    },
    itemsPerPageLabel: "Amount of transactions",
    label: "Transactions & Accounting",
    noTransactionAvailable: "You haven't made any transaction yet.",
    transactionUndoneToastMessage: "{transactionType} transaction undone",
    typeLabels: {
      AccountingCorrection: "Accounting correction",
      DepositReturned: "Deposit returned",
      DepositTaken: "Deposit taken",
      Donation: "Donation",
      ExamPrinted: "Exam printed",
      Reward: "Reward",
    },
    undoTooltip: "Undo this transaction",
    undoTransactionDialog: {
      actionErrorDescription:
        "The transaction could still not be reversed. Please contact the Finance team and raise a bug report.",
      actionErrorTitle: "Error: {error}",
      closeDialogLabel: "Close dialog",
      errorTitle: "Error: {error}",
      forceUndoLabel: "Reverse transaction",
      invoiceNotRevertedTitle: "New cancellation invoice successfully created",
      invoiceRevertedTitle: "Invoice successfully reversed",
      paymentNegativePriceDesc: `
    The transaction was processed using a payment method that does not support negative amounts (e.g. card payments).
    To reverse this transaction, you must therefore use a payment method that also supports payouts. Please select one now.
  `,
      paymentNegativePriceTitle: "Payouts not supported by this payment method",
      payoutOtherPaymentMethod: "Reverse and pay out",
      revertInvoicePrintJobDesc: `
    This transaction is part of an invoice that can still be reversed.
    Reversing the invoice will cancel the original transaction.
    When using the selected payment method, ensure that the accounts are adjusted accordingly if money is moved manually (e.g. refunding cash).
    Please note that with payment methods such as card payments, the transaction is reversed automatically and the money will be returned to the account once the bank has processed the refund.

    As it cannot be guaranteed that the invoice can be reversed, please select an alternative payout method.
    Alternatively, you can reverse just this transaction using the selected payment method.
  `,
      revertInvoicePrintJobTitle: "Invoice can be reversed",
      revertOrUndoUsingPaymentMethod: "Reverse invoice",
      title: "Failed to reverse transaction",
      willCloseInText:
        "Dialog will close automatically in {seconds} seconds...",
    },
  },
  uploadPage: {
    fileUploadArea: {
      label: "Drag and drop your file here",
    },
    landing: {
      generateIntroduction: "You only need to take two steps:",
      generateTitlePageDesc:
        "Previously, you had to fill out the title page yourself. Now you can do it digitally here by answering a few questions. \n Not all questions are mandatory, but all necessary ones are marked with an (*). \n By providing the exam information digitally, we can enable better filtering of protocols in the future.",
      generateTitlePageTitle: "Generate the Title Page",
      greeting:
        "Thank you for wanting to upload a protocol for your oral exam! \n This allows other students to better and more comfortably prepare for oral exams. \n \n But surely you are asking yourself this question:",
      hi: "Hey there!",
      howToGenerateProtocolTitle: "How do I create my protocol?",
      templateButtonLabel: "Templates",
      useTemplates:
        "So you don't have to write your own template, we have prepared various templates for you.",
      writeProtocol:
        "Please write your exam using these templates. It’s best to follow a question-answer format so that others can learn well from your protocol. Feel free to add images, examples, helpful contexts, notes on lecture scripts, etc. \n Also, please include references on where to obtain the relevant materials, e.g., Ilias course from 2025, a link to the script, etc. The more precise you are and the more you refer to the relevant sections, the better your protocol can help other students in their learning.",
      writeProtocolTitle: "Write down your exam process",
    },

    previewText:
      "Your protocol will now be generated and a preview shown to you. Please inspect the protocol for correctness and readablity. Afterwards you can submit your protocol.",
    tag: {
      label: "Tag",
      tooltip:
        "Please enter the tag you've given us whilst buying the protocols. If you cannot for some reason, please enter a tag you can tell us to get your deposit back.",
    },
  },
  uploads: {
    stateLabels: {
      Approved: "Upload approved",
      Pending: "Approval pending",
      Rejected: "Upload rejected",
    },
  },
};
