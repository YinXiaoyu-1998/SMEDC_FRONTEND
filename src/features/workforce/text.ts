import { formatMessage, toHtmlLang, type Locale } from "@/i18n/text";
import { minuteInDay, minuteText } from "./schedule";

export function durationText(
  minutes: number | null,
  t: (key: string) => string,
) {
  if (minutes === null) return t("workforce.unverified");
  const rounded = Math.floor(minutes);
  return formatMessage(t("workforce.duration"), {
    hours: Math.floor(rounded / 60),
    minutes: rounded % 60,
  });
}

export function formatShanghai(instant: string, locale: Locale) {
  return new Intl.DateTimeFormat(toHtmlLang(locale), {
    timeZone: "Asia/Shanghai",
    dateStyle: "medium",
    timeStyle: "medium",
    hourCycle: "h23",
  }).format(new Date(instant));
}

export function punchTimeText(
  instant: string,
  businessDate: string | null,
  locale: Locale,
  t: (key: string) => string,
) {
  if (businessDate === null) return formatShanghai(instant, locale);
  const minute = Math.floor(minuteInDay(businessDate, instant));
  if (minute < 0 || minute >= 2880) return formatShanghai(instant, locale);
  return minuteText(minute, t("workforce.nextDay"));
}
