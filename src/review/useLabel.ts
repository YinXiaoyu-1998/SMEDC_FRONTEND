import { useText } from "@/i18n/useText";
export function useLabel() {
  const { locale } = useText();
  return (zh: string, en: string) => (locale === "zh" ? zh : en);
}
