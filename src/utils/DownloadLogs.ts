import { $t } from "@/i18n";
import { logger, type LogEntry } from "@/stores/logging";
import { DateTime } from "luxon";

export const downloadReport = (log?: LogEntry) => {
  const blob = new Blob([JSON.stringify(log ?? logger.logs.value, null, 2)], {
    type: "text/json",
  });

  const a = window.document.createElement("a");
  a.style.setProperty("display", "none");
  window.document.body.appendChild(a);
  a.href = URL.createObjectURL(blob);
  a.download = `squeak-log-${DateTime.now().toISO()}.json`;
  a.click();
  window.URL.revokeObjectURL(URL.createObjectURL(blob));
  a.remove();

  window.location.href = `mailto:squeak@fsmi.org?cc=webmaster@fsmi.org&subject=${encodeURIComponent(
    $t("errorReport.mail.title"),
  )}&body=${encodeURIComponent($t("errorReport.mail.body"))}`;
};
