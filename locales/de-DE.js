import { de } from "vuetify/locale";

export default {
  $vuetify: de,
  _: {
    maybe: "Vielleicht",
    no: "Nein",
    yes: "Ja",
  },
  _permissionMissing:
    "Die Berechtigung {permission} fehlt. Diese Aktion sollte gar nicht möglich sein. Bitte melde diesen Fehler.",
  accounting: {
    correction: {
      amount: {
        label: "Korrekturbetrag",
        tooltip:
          "Ein positiver Betrag bedeutet dass Geld der ausgewählten Kasse hinzugefügt wird, ein negativer dass Geld entnommen wird.",
      },
      comment: {
        label: "Korrekturkommentar",
        tooltip:
          "Beschreibe möglichst genau was passiert ist, weshalb die Korrektur vorgenommen wird.",
      },
      describtion:
        "Bitte beachte: Eine Abrechnungskorrektur dient nur als letzter Ausweg um die Kasse nach einem Fehler zu korrigieren. Nutze bitte falls möglich andere, mehr automatisierte und aussagekräftigere Möglichkeiten um die Kasse richtigzustellen, wie z.B. eine Transaktion rückgängig machen oder Spenden über den Warenkorb einzupflegen, um Finanzen unnötige Arbeit zu sparen.",
      isNecessaryLabel:
        "Diese Abrechnungskorrektur ist notwendig. Es gibt keine andere Möglichkeit diese Korrektur durcnzuführen, wie z.B. das Rückgängigmachen einer anderen Transaktion.",
      submitLabel: "Korrektur vornehmen",
      titleLabel: "Abrechnungskorrektur",
      transactionAccountingCorrectionToast:
        "Kasse {accountingName} erfogreich um {amount}€ korrigiert.",
    },
    defaultAccountingPositionMismatchWarning:
      "Basierend auf der aktuellen IP-Adresse wird der Abrechnungsposten {defaultAccountingPosition} empfohlen.",
    noAccountingPositionSelectedMessage:
      "Es ist kein Abrechnungsposten ausgewählt.",
    noPaymentMethodSelectedMessage: "Es ist keine Zahlungsmethode ausgewählt.",
    noPrinterSelectedMessage: "Es ist kein Drucker ausgewählt.",
    selection: {
      accountingLabel: "Abrechnungsposten",
      paymentMethodLabel: "Bezahlmethode",
      printerLabel: "Drucker",
    },
  },
  auth: {
    providers: {
      fsmi: {
        text: "Melde dich mit deinem FSMI-Account als Fachschafter an.",
        title: "Login für Fachschafter",
      },
      kit: {
        text: "Nutze deinen KIT-Account und melde dich als Student*in an.",
        title: "Login für Studierende",
      },
    },
    selectProviderHeading: "Wähle bitte aus, wie du dich anmelden möchtest:",
  },
  bcp47: "de-DE",
  cart: {
    addDepositLabel: "Zusätzliches Pfand",
    backToSelection: "Einkaufen!",
    billingLabel: "Abrechnung",
    billingStrategies: {
      classic: {
        donationLabel: "Spende:",
        name: "Klassisch",
      },
      register: {
        cashGivenLabel: "Geld gegeben:",
        changeGivenLabel: "Rückgeld gegeben:",
        changeLabel: "Rückgeld:",
        name: "Registierkasse",
      },
      total: {
        name: "Gesamtorientiert",
        totalWithDonationLabel: "Gesamt mit Spende:",
      },
    },
    checkoutProcess: {
      createDeposit: "Pfandeintrag erstellen",
      donation: "Spende einzahlen",
      mixedReturnDepositDonation: " Pfand auszahlen & Spende einzahlen",
      payoutReward: "Erstprokotollbelohnung auszahlen",
      returnDeposit: "Pfand auszahlen",
    },
    createdOrderToastMessage: "Bestellung {tag} gespeichert ({price}) ",
    depositCheckbox: "Pfand",
    depositLabel: "Pfand:",
    documentGroupIsBeingPrepared:
      "Mindestens ein Dokument dieser Gruppe wird gerade vorbereitet",
    documentGroupIsNotPrepared:
      "Mindestens ein Dokument dieser Gruppe konnte nicht vorbereitet werden. Rechne mit einer längeren Wartezeit bis der Druck startet.",
    documentGroupIsPrepared:
      "Alle Dokumente dieser Gruppe sind vorbereitet. Der Druck sollte schnell starten können.",
    documentIsBeingPrepared: "Dokument wird gerade vorbereitet.",
    documentIsNotPrepared:
      "Dokument konnte nicht vorbereitet werden. Rechne mit einer etwas längeren Zeit bis der Drucker startet.",
    documentIsPrepared:
      "Dokument ist vorbereitet. Der Druck sollte schnell starten können.",
    donationHighWarning:
      "Achtung, du hast eine hohe Spende ({donation}) angegeben.",
    donationLabel: "Spende:",
    donationNegativeWarning: "Achtung, du hast eine negative Spende angegeben.",
    effectiveBilledDeposits: "Resultierende Pfandeinträge",
    empty: "Dein Einkaufswagen ist leer.",
    examLabel: "Prüfungen",
    historyTooltip: "Stelle den vorherigen Warenkorb wiederher",
    loadingPricesLabel: "lade...",
    noEmptyTagToastMessage: "Die Bestellung hat keinen Bezeichner",
    payoutReturnDeposits: "Pfand auszahlen",
    print: {
      abortedErrorDialog: {
        actionErrorDescription:
          "Die Transaktion konnte trotzdem nicht rückgängig gemacht werden. Bitte wende dich an Finanzen und mache eine Fehlermeldung.",
        actionErrorTitle: "Fehler: {error}",
        closeDialogLabel: "Dialog schließen",
        confirmLabel: "Korrigieren",
        description: `
          Während dem Druckvorgang, aber nach der Buchung, ist ein Fehler aufgetreten, weshalb der Druck abgebrochen wurde.
          Entsprechend muss die Buchhaltung nun korrigiert werden.
        `,
        errorTitle: "Fehler: {error}",
        invoiceNotRevertedTitle:
          "Neue Storno-Rechnung wurde erfolgreich erstellt",
        invoiceRevertedTitle: "Rechnung erfolgreich rückgängig gemacht",
        title: "Druck abgebrochen",
        transactionsMadeTitle: "Gebuchte Transaktionen",
        undoPaymentMethodLabel: "Empfohle Korrekturzahlungsmethode",
        usedPaymentMethodLabel: "Verwendete Zahlungsmethode",
        willCloseInText: "Dialog schließt automatisch in {seconds} Sekunden...",
      },
      paymentProcessing: {
        confirmLabel: "Schließen",
        failedText:
          "Bei der Zahlungsverarbeitung ist mindestens ein Fehler aufgetreten. Versuche es erneut oder wende dich an einen Administrator.",
        successfull: "Zahlungsvorang erfolgreich abgeschlossen",
        title: "Zahlungsvorgang in Bearbeitung",
        willCloseInText: "Dialog schließt automatisch in {seconds} Sekunden...",
      },
    },
    printButton: "Drucken",
    printLabel: "Druck:",
    printLabelWithPages: "Druck ({numPages} Seiten):",
    printedOrderToastMessage: "Bestellung {tag} gedruckt ({price})",
    printingErrorNoPricesToastMessage:
      "Die Kosten konnten für das Drucken nicht ermittelt werden",
    protocolPayoutLabel: "Auszuzahlendes Pfand",
    protocolRewardPayoutLabel: "Auszuzahlende Belohnung",
    returnDepositBountyTooltip:
      "Zahle zusätzlich eine Erstprotokollentlohnung aus",
    returnDepositTitle: "Auszahlungen",
    saveButton: "Speichern",
    showCartButtonText: "Warenkorb öffnen",
    tagInputLabel: "Bezeichner",
    title: "Warenkorb",
    totalCostsLabel: "Gesamtkosten",
    totalLabel: "Gesamt:",
  },
  changeDocumentType: {
    changeBtnLabel: "Dokumentenart ändern",
  },
  checkout: {
    recordDonationSuccessfull:
      "Spende in Höhe von {donation} erfolgreich vermerkt",
  },
  depositReturn: {
    addToCartTooltip: "Auszahlung zum Warenkorb hinzufügen",
    deleteDepositButtonLabel: "Pfandeintrag löschen",
    depositFilter: {
      createdAfterLabel: "Erstellt nach dem",
      createdBeforeLabel: "Erstellt vor dem",
      label: "Pfandeinträge filtern",
    },
    depositTitle: "Pfandeinträge",
    noDepositLabel:
      "Es exisitiert kein Pfandeintrag zu den eingestellten Filtern.",
    noUploadLabel: "Es exisitiert kein Proktoll zu den eingestellten Filtern.",
    payedOutRewardToastMessage:
      "Die Erstprotokollentlohnung für die Vorlesungen {lectures} wurde ausgezahlt ({value})",
    returnedUploadToastMessage:
      "Das Pfand für die Vorlesungen {lectures} wurde ausgezahlt ({value})",
    selectUploadFirstLabel:
      "Wähle zuerst ein Protokoll aus oder suche explizit nach einem Pfandeintrag",
    selectUploadForMatching: "Protokoll auswählen",
    stateDialog: {
      pending: {
        message:
          "Das hochgeladene Protokoll wurde bisher noch nicht überprüft. \n Bitte zahle das Pfand nur aus, nachdem du das Protokoll selber angeschaut und für gut befunden hast.",
        stillProceed: "Das Protokoll ist so in Ordnung",
        title: "Protokoll wurde noch nicht überprüft",
        viewFile: "Protokoll anschauen",
      },
      rejected: {
        message:
          "Das hochgeladene Protokoll wurde bereits überprüft und als mangelhaft erachtet. \n Bitte sprich den Studi darauf an und bitte ihn darum, das Protokoll entsprechend zu verbessern.",
        stillProceed: "Pfand trotzdem auszahlen",
        title: "Schlechtes Protokoll",
        viewFile: "Protokoll anschauen",
      },
    },
    uploadFilter: {
      label: "Protokolle filtern",
      uploadedAfterLabel: "Hochgeladen nach dem",
      uploadedBeforeLabel: "Hochgeladen vor dem",
    },
    uploadTitle: "Hochgeladene Protokolle",
  },
  depositSelector: {
    dateColumnLabel: "Datum",
    filterLabel: "Bezeichner Filter",
    lecturesColumnLabel: "Vorlesung(en)",
    moneyValueColumnLabel: "Betrag",
    tagColumnLabel: "Bezeichner",
  },
  documentAdministration: {
    _headings: {
      "#": "#",
      examiners: "Prüfende",
      lectures: "Vorlesungen",
      semester: "Semester",
    },
  },
  documentDetail: {
    created: {
      label: "Erstellt am",
      tooltip: "Wann wurde diese Klausuranfrage erstellt?",
    },
    documentRating: {
      label: "Klausurbewertung",
      tooltip: "Wie gut und repräsentativ ist die Klausur zum Lernen?",
    },
    downloadable: {
      label: "Downloadbar",
      tooltip:
        "Wenn das Feld gesetzt ist, ist die hinterlegte Klausur für alle herunterladbar.",
    },
    examDate: {
      label: "Tag der Klausur",
      tooltip: "Wann wurde die Klausur geschrieben?",
    },
    fileUpload: {
      label: "Klausur hochladen",
      tooltip:
        "Lade hier eine Datei hoch, um die hinterlegte Klausur zu verändern.",
    },
    internalComment: {
      label: "Interner Kommentar",
      tooltip:
        "Kommentare in diesem Feld werden nur angemeldeten Benutzern angezeigt.",
    },
    public: {
      disabled:
        "Um eine Klausur zu veröffentlichen, muss eine Datei hochgeladen sein und einer validierten Vorlesung und einer validierten Prüfendenen Person zugeordnet sein.",
      label: "Veröffentlicht",
      tooltip:
        "Wenn das Feld gesetzt ist, ist die Klausur öffentlich und kann gekauft oder gedownloaded werden.",
    },
    publicComment: {
      label: "Öffentlicher Kommentar",
      tooltip: "Kommentare in diesem Feld werden allen Benutzern angezeigt.",
    },
    requestDocumentDataUpdatedToastMessage:
      "Dokumentdaten erfolgreich aktualisiert.",
    requestUploadedDocumentToastMessage: "Dokument erfolgreich hochgeladen",
  },
  documentSelection: {
    documentDetail: {
      dateLabel: "Prüfungsdatum",
      internalCommentLabel: "Interne Anmerkung",
      metadataTitle: "Metadaten",
      publicCommentLabel: "Anmerkung",
      publishedLabel: "Veröffentlicht am",
    },
    documentFilterSettings: {
      documentFilterComboboxPlaceholder: "Prüfungen oder Prüfer suchen",
      downloadableDocumentsLabel: "Nur Herunterladbare",
      hiddenDocumentsLabel: "Versteckte",
      nodata: "Kein Eintrag:",
      noquickfilter: "Kein Filter:",
      ratingExcellentLabel: "Nur Gute",
    },
    documentTable: {
      commentBoxTitle: "Hinweise zu den angezeigten Vorlesungen:",
      documentSelectedNotAvailable:
        "Dokument mit id={documentId} ist ausgewählt aber nicht verfügbar!",
      editDocumentTooltip: "Bearbeiten",
      enumerationColumnLabel: "#",
      examinersColumnLabel: "Prüfer",
      excellent: "Sehr gut",
      itemCountLabel: "Anzahl der Dokumente",
      lecturesColumnLabel: "Vorlesung(en)",
      loadingLabel: "Laden... Bitte warten",
      needsImprovement: "Weniger gut",
      noPermisson:
        "Achtung: Du musst dich im KIT Netz befinden, oder angemeldet sein um Dokumente herunterzuladen.",
      pageCountColumnLabel: "Seiten",
      rewardsAvailableBoxDesc:
        "Für diese Prüfung gibt es Protokollbelohnungen.",
      rewardsAvailableBoxFurtherInfo: {
        cardTitle: "Protokollbelohnungen",
        desc: "Die Fachschaft zahlt für Erstprotokolle eine Belohnung in Höhe von {reward} aus. Erstprotokolle sind:",
        label: "Weitere Informationen",
        payoutNotice:
          "Diese Belohnung wird zustätzlich zu eventuellen Pfandeinträgen ausgezahlt.",
        requirements1: "Die ersten fünf Protokolle zu einer Prüfung.",
        requirements2:
          "Protokolle, die bis 14 Tage nach den ersten fünf Protokollen hochgeladen werden.",
        requirements3:
          "Dabei wird zwischen Englisch und Deutsch unterschieden.",
      },
      rewardsAvailableBoxTitle: "Protokollbelohnungen",
      selectAllTooltip:
        "Umschalt + Links-Klick wählt alle Elemente aus, die zwischen dem vorherigen Klick und dem aktuellen Klick liegen.",
      semesterColumnLabel: "Semester",
      solutionTypeLabel: "Lösung",
    },
    totalAvailable: "Insgesamt:",
  },
  documents: {
    typeLabels: {
      plural: {
        OralExam: "Mündliche Prüfungen",
        OralReexam: "Nachprüfungen",
        WrittenExam: "Schriftliche Prüfungen",
        WrittenMock: "Probeklausuren",
        WrittenTranscript: "Gedächtnisprotokolle",
      },
      singular: {
        OralExam: "Mündliche Prüfung",
        OralExamHint:
          "Die Prüfung findet nach Studienordnung grundsätzlich mündlich statt.",
        OralReexam: "Nachprüfung",
        OralReexamHint:
          "Nach zwei Fehlversuchen fand eine mündliche Nachprüfung statt.",
        WrittenExam: "Klausur",
        WrittenMock: "Probeklausur",
        WrittenTranscript: "Gedächtnisprotokoll",
      },
    },
  },
  error: {
    hint: "Gehe zurück zur {link}.",
    homePage: "Startseite",
    notFound: "Seite nicht gefunden",
    serverError: "Ein Fehler ist aufgetreten",
    unauthorized: "Unzureichende Berechtigungen für diese Seite.",
  },
  errorReport: {
    description:
      "Wenn du auf einen Fehler stößt, kannst du ihn hier ganz einfach melden. Wenn du den Button unten drückst, lädst du eine JSON-Datei mit den Protokolleinträgen herunter, und dein E-Mail-Client erstellt eine neue E-Mail mit einer Vorlage. Bitte beschreibe, was du getan hast, um den Fehler zu verursachen, und füge die JSON-Datei bei.",
    mail: {
      body: "Liebes Team,\n\nich bin auf den folgenden Fehler gestoßen:\n\n<Bitte beschreibe hier deinen Fehler und wie man ihn reproduzieren kann. Vergiss nicht, die JSON-Datei mit dem Protokollbericht anzuhängen.>\n\nDanke und beste Grüße,\n<Dein Name>",
      title: "[squeak][error] Fehlerbericht: <Dein Titel>",
    },
    reportButton: "Einen Fehler melden",
    title: "Melden",
  },
  examAdministration: {
    _filter: {
      semesterAfter: "von",
      semesterBefore: "bis",
    },
    _headings: {
      "#": "#",
      assignedUser: "Bearbeitet durch",
      examiners: "Prüfende",
      lectures: "Vorlesungen",
      semester: "Semester",
      state: "Status",
    },
    createExamRequestButton: "Erstelle Anfrage",
    createExamRequestTitle: "Erstelle neue Klausuranfrage",
    created: {
      label: "Erstellt am",
      tooltip: "Wann wurde diese Klausuranfrage erstellt?",
    },
    documentRating: {
      label: "Klausurbewertung",
      tooltip: "Wie gut und repräsentativ ist die Klausur zum Lernen?",
    },
    downloadable: {
      label: "Downloadbar",
      tooltip:
        "Wenn das Feld gesetzt ist, ist die hinterlegte Klausur für alle herunterladbar.",
    },
    examDate: {
      label: "Tag der Klausur",
      tooltip: "Wann wurde die Klausur geschrieben?",
    },
    fileUpload: {
      invalidMime: "Falscher Dateityp.",
      label: "Klausur hochladen",
      tooltip:
        "Lade hier eine Datei hoch, um die hinterlegte Klausur zu verändern.",
    },
    internalComment: {
      label: "Interner Kommentar",
      tooltip:
        "Kommentare in diesem Feld werden nur angemeldeten Benutzern angezeigt.",
    },
    noExams: {
      body: "Im aktuell ausgewählten Semester sind keine Klausuren verfügbar, ändere das ausgewählte Semester rechts an der Seite.",
      title: "Keine Klausuren verfügbar",
    },
    public: {
      disabled:
        "Um eine Klausur zu veröffentlichen, muss eine Datei hochgeladen sein und einer validierten Vorlesung und einer validierten Prüfendenen Person zugeordnet sein.",
      label: "Veröffentlicht",
      tooltip:
        "Wenn das Feld gesetzt ist, ist die Klausur öffentlich und kann gekauft oder gedownloaded werden.",
    },
    publicComment: {
      label: "Öffentlicher Kommentar",
      tooltip: "Kommentare in diesem Feld werden allen Benutzern angezeigt.",
    },
    requestCreatedToastMessage: "Klausuranfrage erfolgreich erstellt",
    requestUpdatedToastMessage: "Klausur erfolgreich geändert.",
    requestUploadedDocumentToastMessage: "Dokument erfolgreich hochgeladen.",
    revertExamState: {
      abort: "Abbrechen",
      message: `Willst du wirklich den Status der Anfrage auf '{state}' zurücksetzten?`,
    },
  },
  examRequest: {
    allFacultiesLink: "Alle Fakultäten",
    kanban: {
      backToOverviewLink: "Zurück zur Administration",
      navigation: {
        title: "Semester",
      },
    },
    kanbanBoardLink: "Kanban-Board",
  },
  examinerAdministration: {
    _headings: {
      displayName: "Angezeigter Name",
      institute: "Institut",
      name: "Nachname",
      prename: "Vorname",
      validated: "Verifiziert",
    },
    createExaminerButton: "Erstelle Prüfer",
    createExaminerTitle: "Erstelle neuen Prüfer",
    examinerCreatedToastMessage: "Prüfer {examinerName} erfolgreich erstellt.",
    examinerUpdatedToastMessage: "Prüfer {examinerName} aktualisiert.",
    institute: {
      label: "Institut",
      tooltip: "Die Abkürzung des Instituts in dem der Prüfer arbeitet",
    },
    name: {
      label: "Nachname",
      tooltip: "Der Nachname des Prüfers",
    },
    prename: {
      label: "Vorname",
      tooltip: "Der Vorname des Prüfers",
    },
    validated: {
      label: "Verifiziert",
      tooltip:
        "Eine Vorlesung ist nur dann verifiziert, wenn sie existiert und die zugehörigen Informationen korrekt sind.",
    },
  },
  faculties: {
    informatik: "Informatik",
    mathematik: "Mathematik",
    other: "Andere",
  },
  footer: {
    appVersion: "Version {version}",
    copyrightText: "Fachschaft Mathematik/Informatik am KIT",
    imprintLink: "Impressum",
    licensesLink: "Lizenzen",
    privacyLink: "Datenschutz",
  },
  form: {
    assignableUser: "Benutzer",
    createUnvalidatedButton: "Neu erstellen",
    createUnvalidatedExaminer: {
      create: "Erstellen",
      institute: "Institut",
      name: "Nachname",
      prename: "Vorname",
    },
    createUnvalidatedLecture: {
      create: "Erstellen",
      faculty: "Fakultät",
      name: "Name",
    },
    degreeKind: "Akademischer Grad",
    degreeProgram: "Studiengang",
    documentType: "Prüfungsart",
    examiners: "Prüfende",
    language: "Sprache",
    lectures: "Vorlesungen",
    noDataAvailable: "Kein Eintrag gefunden",
    semester: "Semester",
    solution: "Lösungsart",
  },
  informationBanner: {
    timeRangeEndKnownFormat: "Von {start} Uhr bis {end} Uhr",
    timeRangeEndUnknownFormat: "Ab {start}",
  },
  informationBannerAdministration: {
    _filter: {
      endsAfter: "Endet nach",
      endsBefore: "Endet vor",
      startsAfter: "Beginnt nach",
      startsBefore: "Beginnt vor",
    },
    _headings: {
      "#": "#",
      startTime: "Startzeit",
      title: "Titel",
      type: "Bannerart",
    },
    _table: {
      itemsPerPageLabel: "Einträge pro Seite",
    },
    bannerCreatedToastMessage: "Banner erfolgreich erstellt",
    bannerDeletedToastMessage: "Banner gelöscht",
    bannerUpdatedToastMessage: "Banner erfolgreich aktualisiert",
    createInformationBannerButton: "Erstellen",
    createInformationBannerTitle: "Erstelle einen neuen Informationsbanner",
    deleteInformationBannerButton: "Banner löschen",
    informationBannerEndTimeLabel: "Geht bis",
    informationBannerStartTimeLabel: "Beginnt am",
    informationBannerTextLabel: "Text ({lang})",
    informationBannerTitleLabel: "Titel ({lang})",
    informationBannerType: {
      ALERT: "Warnung",
      INFO: "Information",
      MAINTENANCE: "Wartung",
    },
    informationBannerTypeSelectLabel: "Bannertyp",
    informationBannerTypeTooltip:
      "Gebe an, um was für einen Banner es sich handelt. Der Typ des Banners bestimmt auch das Aussehen.",
    informationBannerVisibleAfterLabel: "Sichtbar ab",
  },
  lectureAdministration: {
    _headings: {
      aliases: "Aliase",
      comment: "Kommentar",
      displayName: "Angezeigter Name",
      faculty: "Fakultät",
      validated: "Verifiziert",
    },
    aliases: {
      label: "Aliase",
      tooltip: "Häufige Abkürzungen für diese Vorlesung.",
    },
    comment: {
      label: "Comment",
      tooltip: "Nützliche Informationen für den Benutzer oder Kunden.",
    },
    createLectureButton: "Vorlesung erstellen",
    createLectureTitle: "Erstelle neue Vorlesung",
    displayName: {
      label: "Name",
      tooltip: "Der öffentlich angezeigte Name.",
    },
    faculty: {
      label: "Fakultät",
      tooltip: "Die Fakultät, die für diese Vorlesung verantwortlich ist.",
    },
    lectureCreatedToastMessage: "Vorlesung {lectureName} erfolgreich erstellt.",
    lectureUpdatedToastMessage: "Vorlesung {lectureName} aktualisiert.",
    validated: {
      label: "Verifiziert",
      tooltip:
        "Eine Vorlesung ist nur dann verifiziert, wenn sie existiert und die zugehörigen Informationen korrekt sind.",
    },
  },
  licenses: {
    acknowledgement:
      "Dieses Klausurenverkaufssystem wurde liebevoll mit viel Mühe mit Hilfe von Vue 3 und Vuetify 3 erstellt. \n Dabei wurden die folgenden Bibliotheken und Programme verwendet:",
    heading: "Verwendete Open-Source-Software",
    license: "License",
    name: "Name",
    url: "Quelle",
    vendorname: "Entwickler",
    vendorurl: "Webseite",
    version: "Version",
  },
  logView: {
    clear: "Leeren",
    errorMessage: "Fehlermeldung",
    filters: {
      debug: "Debug",
      error: "Fehler",
      info: "Info",
      warning: "Warnung",
    },
    level: "Log-Level",
    message: "Nachricht",
    noEntries: "Keine Nachrichten",
    other: "Sonstiges",
    report: "Melden",
    reportAll: "Alles melden",
    source: "Ursprung",
    stacktrace: "Stacktrace",
    tag: "Tag",
    time: "Zeitpunkt",
  },
  login: {
    loginPageHeading: "Bitte gib deine FSMI Anmeldedaten ein.",
    passwordLabel: "Passwort",
    submitLabel: "Anmelden",
    usernameLabel: "Benutzername",
  },
  metadata: {
    arrangements: {
      description:
        "Beschreibe, welche Absprachen für die Prüfung getroffen wurden.",
      label: "Vereinbarungen",
      question:
        "Fanden vor der Prüfung Absprachen zu Form oder Inhalt statt? Wurden sie eingehalten?",
    },
    assessor: {
      description: "Nenne deine beisitzende Person, falls du den Namen kennst.",
      label: "Beisitzer",
      question: "Wer war die beisitzende Person?",
    },
    course_list: {
      _fields: {
        attendance: {
          description:
            "Gib bitte an, ob du die Veranstaltung regelmäßig besucht hast.",
          label: "Anwesenheit",
          question: "Hast du die Veranstaltung regelmäßig besucht?",
          values: {
            always: "Immer (>75%)",
            never: "Nie (<25%)",
            often: "Häufig (50% - 75%)",
            sometimes: "Manchmal (25% - 49%)",
          },
        },
        courses: {
          description: "Gib bitte den Namen der Veranstaltung an.",
          label: "Veranstaltung",
          question: "Welche Veranstaltung hast du besucht?",
        },
        instructors: {
          description: "Gib bitte den Dozenten der Veranstaltung an.",
          label: "Dozent",
          question: "Wer hat die Veranstaltung gelesen?",
        },
        year: {
          description: "Gib bitte an, wann du die Veranstaltung besucht hast.",
          label: "Jahr",
          question: "Wann hast du die Veranstaltung besucht?",
        },
      },
      _notSpecifiedError:
        "Es wurden keine Informationen zu besuchten Veranstaltungen angegeben!",
      add: "Eintrag hinzufügen",
      description:
        "Gib bitte an, welche Veranstaltungen (1. Feld) du bei welchen Dozierenden (2. Feld) in welchem Jahr (3. Feld) besucht hast und ob du diese regelmäßig besucht hast (4. Feld). Du kannst mehrere Veranstaltungen so beschreiben.",
      label: "Besuchte Veranstaltung",
      question:
        "Welche Veranstaltungen hast du bei welchen Dozierenden im welchen Jahr besucht, um dich auf diese Prüfung vorzubereiten? Hast du sie regelmäßig besucht?",
    },
    degree: {
      description: "Gib bitte deinen aktuellen Studiengang an.",
      label: "Studiengang",
      question: "Was ist dein Studiengang?",
    },
    duration_minutes: {
      description: "Gib bitte die (geschätzte) Prüfungsdauer in Minuten an.",
      label: "Prüfungsdauer",
      question: "Wie lange hat die Prüfung in Minuten gedauert?",
    },
    exam_kind: {
      description:
        "Nenne die Umstände deiner Prüfung, also z.B.: Bachelorprüfung, Masterprüfung, Staatsexamensprüfung.",
      label: "Prüfungsart",
      question:
        "War deine Prüfung eine Bachelorprüfung/Masterprüfung/Staatsexamenprüfung/Sonstige Prüfung?",
      values: {
        bachelor: "Bachelorprüfung",
        master: "Masterprüfung",
        state: "Staatsexamen",
      },
    },
    examination_style: {
      description:
        "Beschreibe möglichst genau die Art, wie die prüfenden Person die Prüfung abgehalten hat.",
      label: "Prüfungsstil",
      question: "Wie war der Prüfungstil der prüfenden Person?",
    },
    grade: {
      description: "Gib bitte deine Note an.",
      label: "Note",
      question: "Was ist deine Note?",
    },
    hints_behavior: {
      description:
        "Falls du irgendwelche Tipps für das Verhalten in der Prüfung geben kannst, dann gib diese bitte hier an.",
      label: "Hinweis Prüfungsverhalten",
      question: "Hast du Tipps für das Verhalten in der Prüfung?",
    },
    hints_preparation: {
      description:
        "Falls du irgendwelche Tipps für die erleichterung der Prüfungsvorbereitung geben kannst, dann gib diese bitte hier an.",
      label: "Hinweis Prüfungsvorbereitung",
      question: "Welche Tipps zur Vorbereitung kannst du geben?",
    },
    materials_preparation: {
      description:
        "Gib bitte die Materialien die du zur Prüfungsvorbereitung genutzt hast an.",
      label: "Vorbereitungsmaterialien",
      question:
        "Welche Materialien hast du zur Vorbereitung genutzt? Welche davon waren am hilfreichsten?",
    },
    participation: {
      description:
        "Gib bitte an, ob die Teilnahme an der Veranstaltung für dich nützlich war.",
      label: "Veranstaltungsbesuch",
      question: "Hat sich der Besuch der Veranstaltung für dich gelohnt?",
    },
    passed: {
      description: "Gib bitte an, ob du bestanden hast.",
      label: "Bestanden",
      question: "Hast du bestanden?",
    },
    preparation: {
      description:
        "Gib bitte an, wie du dich auf die Prüfung vorbereitet hast.",
      label: "Prüfungsvorbereitung",
      question:
        "Wie lange und wie hast du dich alleine oder mit anderen auf die Prüfung vorbereitet?",
    },
    recommendation_examiner: {
      description:
        "Gib bitte an, ob du die prüfende Person weiterempfehlen kannst.",
      label: "Prüfungsempfehlung",
      question:
        "Kannst du eine Prüfung bei deiner prüfenden Person anderen empfehlen?",
    },
    recommendation_lecture: {
      description:
        "Gib bitte an, ob du die besuchte Vorlesung weiterempfehlen kannst.",
      label: "Veranstaltungsempfehlung",
      question:
        "Kannst du die von dir besuchte, zugehörige Veranstaltung anderen empfehlen?",
    },
    recommendation_reason: {
      description:
        "Gib bitte an, warum du die Vorlesung oder die prüfende Person empfehlen bzw. nicht empfehlen kannst.",
      label: "Begründung",
      question:
        "Wieso kannst du die Vorlesung oder die prüfende Person empfehlen bzw. nicht empfehlen?",
    },
    result_appropriate: {
      description:
        "Gib bitte an, ob du das Ergebnis der Prüfung angemessen findest.",
      label: "Ergebnis angemessen",
      question: "Empfindest du das Ergebnis als angemessen?",
    },
    result_appropriate_reason: {
      description:
        "Gib bitte an, warum du das Ergebnis der Prüfung angemessen/nicht angemessen findest.",
      label: "Begründung",
      question:
        "Wieso empfandes du das Ergebnis der Prüfung als angemessen/nicht angemessen?",
    },
  },
  metadataAdministration: {
    submitLabel: "Metadaten aktualisieren",
  },
  metadataFilter: {
    advanced: {
      groupHeaders: {
        courseInformationOralExam: "Kurse",
        courseInformationOralReExam: "Kurse",
        examInformationOralExam: "Prüfungsablauf",
        examInformationOralReExam: "Prüfungsablauf",
        examType: "Art der Prüfung",
        landingPage: "Start",
        metadata: "Allgemein",
        other: "Sonstiges",
        personalOralExam: "Studiengang",
        personalOralReExam: "Studiengang",
        preparationOralExam: "Vorbereitung",
        preparationOralReExam: "Vorbereitung",
        upload: "Hochladen",
        validateProtocol: "Überprüfen",
      },
      selectKey: "Wähle einen Filter",
      title: "Erweiterte Filter",
    },
    common: "Allgemein",
    operator: {
      eq: "Gleich",
      gt: "Größer gleich",
      has: "Hat",
      lt: "Kleiner gleich",
      misses: "Hat nicht",
      none: "-",
    },
  },
  navbar: {
    administration: "Administration",
    examSelectionLink: "Prüfungsauswahl",
    languageSelectorLabel: "Sprachauswahl",
    loginBtn: "Anmelden",
    logoutBtn: "Abmelden",
    preorderLink: "Vorauswahl",
    protocolReturnLink: "Pfandrückgabe",
    quickSettings: {
      language: "Sprache",
      preferences: "Einstellungen",
      theme: "Farben",
    },
    title: "Klausurenverkauf",
    uploadLink: "Protokoll hochladen",
  },
  orders: {
    deleteOrderDialog: {
      abort: "Abbrchen",
      confirm: "Löschen",
      message: "Soll die Vorbestellung '{orderTag}' gelöscht werden?",
    },
    deletedOrderToastMessage: "Bestellung '{tag}' gelöscht",
    filterLabel: "Vorauswahlfilter",
    ordersTable: {
      createDateColumnLabel: "Erstellt",
      lecturesColumnLabel: "Vorlesung(en)",
      tagColumnLabel: "Bezeicher",
    },
  },
  page: {
    loginFlow: {
      loginSuccessfulMessage: "Angemeldet",
      logoutSuccessfulMessage: "Abgemeldet",
      serverUnreachableMessage: "Der Server konnte nicht erreicht werden",
    },
    title: "Squeak",
    toast: {
      defaultMessage: "",
    },
  },
  paginatedList: {
    entries: "Einträge",
    noDataLabel: "Keine Einträge gefunden.",
    notReadyLabel: "Die Bedingungen sind nicht erfüllt.",
  },
  preferences: {
    _eastereggs: {
      bouncyCart: {
        _description:
          "Wenn der Warenkorb nicht mehr klebt, dann springt er gemächlich wie eine Feder zurück!",
        _title: "Warenkorb mit Stoßdämpfer",
      },
      cheeseAsCursor: {
        _description:
          "Die Maus braucht eine Pause und versteckt sich hinter einem Käse!",
        _title: "Cursor à la Käse",
      },
      documentRowsFlagsBackground: {
        _description:
          "Weil man die Sprache der Dokumente so schlecht sehen kann (und weil Flaggen cool sind!), werden die Zeilen mit den Flaggen im Hintergrund dargestellt.",
        _title: "Tilo mag Flaggen",
      },
    },
    _title: "Einstellungen",
    appearance: {
      _title: "Erscheinungsbild",
      language: {
        _description:
          "Die standardmäßig genutzte Sprache. Diese Wahl kann temporär durch das Auswahlmenü in der Navigationsleiste überschrieben werden.",
        _title: "Sprache",
      },
      theme: {
        _description:
          "Die benutzte Farbpalette. \n Bei 'System' passt sich die Oberfläche an die Vorschriften des Gerätes an.",
        _entries: {
          dark: "Dunkel",
          "dark-grayscale": "Dunkel (Graustufen)",
          "dark-high-contrast": "Dunkel (Hoher Kontrast)",
          "dark-medium-contrast": "Dunkel (Mittlerer Kontrast)",
          light: "Hell",
          "light-grayscale": "Hell (Graustufen)",
          "light-high-contrast": "Hell (Hoher Kontrast)",
          "light-medium-contrast": "Hell (Mittlerer Kontrast)",
          system: "System",
        },
        _title: "Farben",
      },
    },
    auth: {
      _title: "Anmeldung",
      defaultAuthProvider: {
        _description: `
          Wenn gesetzt und der ausgewählte Anmeldedienst zur Verfügung steht, 
          dann führt ein Klick auf Anmelden automatisch den Anmeldeprozess des ausgewählten Anmeldedienst aus.
        `,
        _title: "Standard-Anmeldedienst",
        selectLabel: "Ausgewählter Anmeldedienst",
      },
    },
    cart: {
      _title: "Warenkorb",
      billing: {
        clearAfterFinished: {
          _description:
            "Falls aktiviert, dann wird der Warenkorb immer nach erfolgreicher Zahlung vollständig geleert.",
          _title: "Nach Zahlung leeren",
        },
        strategy: {
          _title: "Abrechnungsprozess",
          strategies: {
            classic: {
              description:
                "Die klassische Art abzurechnen. Berechne selbst das Rückgeld und die Spende aus und gib den Spendebetrag händisch ein.",
            },
            register: {
              description:
                "Eine Registrierkasse berechnet dir alles, so auch dieser Abrechnungsprozess. Gib an wie viel Geld gegeben wurde und wie viel Rückgeld du herausgegeben hast. Die Spende wird automatisch berechnet.",
            },
            total: {
              description:
                "Der schnellste Weg um aufgerundete Beträge abzurechnen. Gib einfach den entgültigen Betrag mit Spende an und gib selber Rückgeld heraus. Die Spende wird autmatisch berechnet.",
            },
          },
        },
      },
      forceSelection: {
        _description:
          "Erzwinge eine explizite Auswahl des Ortes, dem Zahlungsmittel und ggfs. dem Drucker.",
        _title: "Erzwinge Finanzauswahl",
      },
      sticky: {
        _description:
          "Der Warenkorb bleibt am oberen Ende beim Scrollen der Seite kleben. Erleichtert damit die Administration eines kurzen Warenkorbs, aber erschwert selbiges für längere Warenkörbe.",
        _title: "Sticky Warenkorb",
      },
    },
    depositReturn: {
      _title: "Pfandrückgabe",
      linkSearchBoxes: {
        _description:
          "Verknüpfe die Suche für Protokolle und Pfandeinträge. Aktiviere diese Einstellung, wenn du standardmäßig beide Listen gleichzeitig durchsuchen möchtest. Das ist zum Beispiel nützlich, wenn die meisten Studis den selben Präfix für Pfandeintrag und Protokoll angeben.",
        _title: "Suchverknüpfung",
      },
    },
    documents: {
      _title: "Dokumententabelle",
      defaultItemsPerPage: {
        _description:
          "Gibt an, wie viele Dokumente standarmäßig geladen werden sollen.",
        _title: "Dokumente pro Seite",
      },
      languageCodeInsteadOfFlags: {
        _description:
          "Zeigt anstelle der Unicode-Flaggen nur das Länderkürzel an. Falls die Farben stören :)",
        _title: "Länderkürzel statt Flaggen.",
      },
      searchAutofocus: {
        _description:
          "Fokusiert automatisch die Suchfunktion der Dokumententabelle.",
        _title: "Dokumentensuche-Autofokus",
      },
      separateChips: {
        _description:
          "Trenne die Chips mit Text und die ohne voneinander, um eine bessere Übersicht zu bekommen.",
        _title: "Getrennte Chips",
      },
    },
    examRequest: {
      _title: "Klausuranfragen",
      defaultFaculty: {
        _description:
          "Die standardmäßig ausgewählte Fakultät für die Administration von Klausuranfragen.",
        _title: "Standard-Fakultät",
      },
    },
    logging: {
      _title: "Logging",
      logLevel: {
        _description:
          "Gibt an, wie detailreich die Logeinträge sind. Achtung: Die Reaktionszeit der Webseite kann durch ein geringeres Log-Level beeinflusst werden.",
        _title: "Log-Level",
      },
      numberOfEntries: {
        _description:
          "Bestimme wie viele Einträge im Log gespeichert werden sollen. Mehr Einträge können beim Finden und Beheben von Fehlern helfen, aber auch die Reaktionszeit der Webseite verschlechtern.",
        _title: "Loggröße",
      },
      stacktrace: {
        _title: "Stacktrace",
        all: {
          _description:
            "Aktiviert das Sammeln von Stacktraces für alle Einträge. Warnung: Dadurch werden sehr viele Daten gesammelt und die Webseite kann sehr träge werden.",
          _title: "Stacktraces für alle Logeinträge",
        },
        collect: {
          _description:
            "Stacktraces helfen bei der Fehlersuche immens, vergrößern aber die Log-Speichergröße immens. Stacktraces werden nur bei Fehlern gespeichert.",
          _title: "Stacktraces",
        },
      },
    },
    metadataAdministration: {
      _title: "Metadaten-Administration",
      automaticSubmit: {
        _description:
          "Update bei Änderungen an den Metadaten automatisch und selbstständig das Dokument.",
        _title: "Automatisches Update",
      },
    },
    preorder: {
      _title: "Vorauswahl",
      clickableItem: {
        _description:
          "Der ganze Vorauswahleintrag ist klickbar und nicht nur der Warenkorb-Knopf.",
        _title: "Ganzer Eintrag klickbar",
      },
    },
    quickfilter: {
      _title: "Schnellfilter",
      enabled: {
        _description:
          "Mit den Schnellfilter kannst du direkt in der Suche nach anderen Attributen wie z.B. die Note suchen.",
        _title: "Aktiviere Schnellfilter",
      },
      shorted: {
        _description: "Verkürze die Schnellfilter so weit wie möglich",
        _title: "Kürzere Schnellfilter",
      },
    },
    user: {
      _title: "Benutzer",
      username: {
        _description:
          "Der Nutzername der in der Navigation angezeigt wird. \n Bitte beachte: Der Vorname wird bestimmt, indem vom vollen Namen das erste Teilwort genommen wird, also bis ein Leerzeichen gefunden wird.",
        _title: "Angezeigter Benutzername",
        _values: {
          firstName: "Vorname",
          fullName: "Voller Name",
          username: "Benutzername",
        },
      },
    },
  },
  preview: "Vorschau",
  protocolAdministration: {
    protocolOverview: {
      examDateLabel: "Datum",
      examTypeLabel: "Art der Prüfung",
      examinerLabel: "Prüfer",
      internalCommentLabel: "Interner Kommentar",
      lecturesLabel: "Vorlesung(en)",
      pageCountLabel: "Seiten",
      protocolSearchPlaceHolder: "Fakultäten, Vorlesungen und Prüfende suchen",
      publicCommentLabel: "Öffentlicher Kommentar",
      ratingLabel: "Bewertung",
      semesterLabel: "Semester",
      uploadUpdatedToastMessage: "Upload {uploadTag} gespeichert",
    },
    stateChange: {
      acceptAndDontPublish: "Akzeptieren und nicht veröffentlichen",
      acceptAndPublish: "Akzeptieren und veröffentlichen",
      declineButtonLabel: "Ablehnen",
      resetState: "Zurücksetzen",
    },
  },
  protocolUpload: {
    nextStep: "Weiter",
    previousStep: "Zurück",
    steps: {
      courseInformationOralExam: "Kurse",
      courseInformationOralReExam: "Kurse",
      examInformationOralExam: "Prüfungsablauf",
      examInformationOralReExam: "Prüfungsablauf",
      examType: "Art der Prüfung",
      landingPage: "Start",
      metadata: "Allgemein",
      other: "Sonstiges",
      personalOralExam: "Studiengang",
      personalOralReExam: "Studiengang",
      preparationOralExam: "Vorbereitung",
      preparationOralReExam: "Vorbereitung",
      upload: "Hochladen",
      validateProtocol: "Überprüfen",
    },
    submit: "Einreichen",
  },
  rating: {
    typeLabels: {
      Excellent: "Ausgezeichnet",
      NeedsImprovement: "Verbesserungswürdig",
      Neutral: "Neutral",
    },
  },
  requestState: {
    action: "Als '{action}' markieren",
    done: "Erledigt",
    new: "Neu",
    rejected: "Abgelehnt",
    requested: "Angefragt",
    todo: "Umzubrechen",
  },
  settings: {
    examinerPageLink: "Prüfer",
    examiners: {
      createExaminerLabel: "Neuer Prüfer hinzufügen",
      deleteExaminerDialog: {
        abort: "Abbrechen",
        confirm: "Löschen",
        message: "Soll der Prüfer '{examinerName}' gelöscht werden",
      },
      examinerCreatedToastMessage: "Prüfer {examinerName} erstellt",
      examinerDeletedToastMessage: "Prüfer {examinerName} gelöscht",
      examinerTable: {
        displayNameColumnLabel: "Angezeigter Name",
        firstNameColumnLabel: "Vorname",
        instituteColumnLabel: "Institut",
        lastNameColumnLabel: "Nachname",
        verifiedColumnLabel: "Verifiziert",
      },
      examinerUpdateToastMessage: "Prüfer {examinerName} gespeichert",
      examinerValidatedToastMessage: "Prüfer {examinerName} verifiziert",
      filterLabel: "Prüfer filtern",
      validateExaminerDialog: {
        abort: "Abbrechen",
        confirm: "Validieren",
        message: "Soll der Prüfer '{examinerName}' validiert werden",
      },
    },
    examsPageLink: "Klausuren",
    informationBannersLink: "Banner",
    lecturePageLink: "Vorlesungen",
    lectures: {
      createLectureLabel: "Neue Vorlesung hinzufügen",
      deleteLectureDialog: {
        abort: "Abbrechen",
        confirm: "Löschen",
        message: "Soll die Vorlesung '{lectureName}' gelöscht werden",
      },
      filterLabel: "Vorlesungen filtern",
      lectureCreatedToastMessage: "Vorlesung {lectureName} erstellt",
      lectureDeletedToastMessage: "Vorlesung {lectureName} gelöscht",
      lectureTable: {
        aliasesColumnLabel: "Aliase",
        commentColumnLabel: "Kommentar",
        displayNameColumnLabel: "Angezeigter Name",
        facultyColumnLabel: "Fakultät",
        verifiedColumnLabel: "Verifiziert",
      },
      lectureUpdateToastMessage: "Vorlesung {lectureName} gespeichert",
      lectureValidatedToastMessage: "Vorlesung {lectureName} verifiziert",
      noFacultyErrorToast: "Gib eine Fakultät an",
      noNameErrorToast: "Gib einen Namen an",
      validateLectureDialog: {
        abort: "Abbrechen",
        confirm: "Validieren",
        message: "Soll die Vorlesung '{lectureName}' validiert werden'",
      },
    },
    protocolPageLink: "Protokolle",
    protocols: {
      protocolTable: {
        dateColumnLabel: "Datum",
        examinersColumnLabel: "Prüfer",
        lecturesColumnLabel: "Vorlesung(en)",
        stateColumnLabel: "Status",
        tagColumnLabel: "Bezeichner",
      },
    },
    writtenExamsPageLink: "Dokumente",
  },
  solutions: {
    typeLabels: {
      none: "Keine Lösung",
      official: "Offizielle Lösung",
      unofficial: "Inoffizielle Lösung",
    },
  },
  transactions: {
    chip: {
      lecturesLabel: "Vorlesugnen",
      tagLabel: "Bezeichner",
      timestampLabel: "Zeitpunkt",
      undoButtonLabel: "Rückgängig machen",
      valueLabel: "Betrag",
    },
    itemsPerPageLabel: "Anzahl Transaktionen",
    label: "Transaktionen & Abrechnung",
    noTransactionAvailable: "Du hast bisher keine Transaktion getätigt.",
    transactionUndoneToastMessage:
      "{transactionType} Transaktion rückgängig gemacht",
    typeLabels: {
      AccountingCorrection: "Abrechnungskorrektur",
      DepositReturned: "Pfandrückgabe",
      DepositTaken: "Pfandeinnahme",
      Donation: "Spende",
      ExamPrinted: "Druck",
      Reward: "Erstprotokollentlohnung",
    },
    undoTooltip: "Mach diese Transaktion rückgängig",
    undoTransactionDialog: {
      actionErrorDescription:
        "Die Transaktion konnte trotzdem nicht rückgängig gemacht werden. Bitte wende dich an Finanzen und mache eine Fehlermeldung.",
      actionErrorTitle: "Fehler: {error}",
      closeDialogLabel: "Dialog schließen",
      errorTitle: "Fehler: {error}",
      forceUndoLabel: "Transaktion rückgängig machen",
      invoiceNotRevertedTitle:
        "Neue Storno-Rechnung wurde erfolgreich erstellt",
      invoiceRevertedTitle: "Rechnung erfolgreich rückgängig gemacht",
      paymentNegativePriceDesc: `
        Die Transaktion wurde mit einem Zahlungsmittel durchgeführt, das keine negative Beträge buchen kann (z.B. Kartenzahlung).
        Um diese Transaktion also rückgängig zu machen, muss entsprechend ein Zahlungsmittel genutzt werden, welches auch Beträge auszahlen kann. Wähle das nun bitte aus.
        `,
      paymentNegativePriceTitle: "Keine Auszahlung mit diesem Zahlungsmittel",
      payoutOtherPaymentMethod: "Rückgängig machen & auszahlen",
      revertInvoicePrintJobDesc: `
        Die Transaktion ist Teil einer Rechnung, die noch rückgängig gemacht werden kann.
        Wird die Rechnung rückgängig gemacht, dann wird die ursprüngliche Buchung storniert.
        Achte beim genutzten Zahlungsmittel auf die entsprechende Korrektur der Finanzen, falls händisch Geld bewegt wird (also z.B. Bargeld rückgeben).
        Beachte dass bei Zahlungsmitteln wie z.B. Kartenzahlung die Transaktion automatisch rückabgewickelt wird und (nach Bearbeitungszeit der Bank) das Geld zurück auf dem Konto landet.

        Da es nicht garantiert ist, dass eine Rechnung rückgängig gemacht werden kann, wähle bitte ein alternatives Auzahlungsmittel aus.
        Alternativ kannst du auch nur diese Transaktion mit dem gewählten Zahlungsmittel rückgängig machen.
        `,
      revertInvoicePrintJobTitle: "Rechnung kann rückgängig gemacht werden",
      revertOrUndoUsingPaymentMethod: "Rechnung rückgängig machen",
      title: "Transaktion rückgängig machen fehlgeschlagen",
      willCloseInText: "Dialog schließt automatisch in {seconds} Sekunden...",
    },
  },
  uploadPage: {
    fileUploadArea: {
      label: "Ziehe deine Datei hierher",
    },
    landing: {
      generateIntroduction: "Dafür musst du nur zwei Schritte machen:",
      generateTitlePageDesc:
        "Früher musstest du das Titelblatt selbstständig ausfüllen. Das machst du nun hier digital, indem du ein paar Fragen beantwortest. \n Nicht alle Fragen sind verpflichtend, aber alle notwendigen sind mit einem (*) markiert. \n Durch die digitale Angabe der Prüfungsinformationen können wir zukünftig eine bessere Filterung von Protokollen ermöglichen. ",
      generateTitlePageTitle: "Generiere das Titelblatt",
      greeting:
        "Vielen Dank dafür, dass du ein Protokoll zu deiner mündlichen Prüfung hochladen möchtest! \n Damit ermöglichst du anderen Studierenden eine bessere und angenehmere Vorbereitung auf mündliche Prüfungen. \n \n Aber sicherlich stellst du dir diese Frage: ",
      hi: "Hey du!",
      howToGenerateProtocolTitle: "Wie erstelle ich mein Protokoll?",
      templateButtonLabel: "Vorlagen",
      useTemplates:
        "Damit du keine eigene Vorlage schreiben musst, haben wir verschiedene Vorlagen für dich vorbereitet.",
      writeProtocol:
        "Bitte schreibe mit diesen Vorlagen deine Prüfung. Halte dich am Besten an ein Frage-Antwort Schema, damit Andere möglichst gut mit deinem Protokoll lernen können. Füge gerne Bilder, Beispiele, hilfreiche Kontexte, Vermerke auf Vorlesungsskripte, ... usw ein. \n Füge auch gerne Verweise an, wo man die entsprechenden Materialien bekommen kann, z.B. Ilias-Kurs aus 2025, einen Link zum Skript, .... \n Je genauer du bist und desto mehr du auf die entsprechenden Stellen verweist, umso besser kann dein Protokoll anderen Studierenden beim Lernen helfen.",
      writeProtocolTitle: "Schreibe deinen Prüfungsablauf nieder",
    },
    previewText:
      "Dein Protokoll wird nun generiert und anschließend eine Vorschau gezeigt. Bitte überprüfe dein Protokoll auf gute Lesbarkeit und auf Korrektheit. Anschließend kannst du dein Protokoll einreichen.",
    tag: {
      label: "Bezeichner",
      tooltip:
        "Gib hier bitte deinen Bezeichner an, denn du zum Drucken der Protokolle angegeben hast. Solltest du diesen nicht angeben können, dann gib nun bitte einen Bezeichner an, denn du vor Ort nenen kannst.",
    },
  },
  uploads: {
    stateLabels: {
      Approved: "Upload akzeptiert",
      Pending: "Überprüfung steht aus",
      Rejected: "Upload nicht akzeptiert",
    },
  },
};
