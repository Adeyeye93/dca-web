import { useTranslations } from "next-intl";
import { Tag } from "@/components/app/Badge";

/** Matches mobile's "NOT WIRED YET" label: features with no backend yet are shown honestly, not faked. */
export function StubTag() {
  const t = useTranslations("Dashboard.comingSoon");
  return <Tag tone="neutral">{t("notWired")}</Tag>;
}
