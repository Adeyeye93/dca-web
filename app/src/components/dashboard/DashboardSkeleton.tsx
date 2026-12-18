import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { useTranslations } from "next-intl";

/** The dashboard's layout in grey blocks while it loads. */
export function DashboardSkeleton() {
  const t = useTranslations("Dashboard");
  const block = "animate-pulse rounded-[4px] border border-line bg-canvas";
  return (
    <>
      <PageHeader title={t("title")} />
      <PageBody>
        <div aria-hidden="true" className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className={`${block} h-[143px]`} />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[264px_minmax(0,1fr)]">
            <div className={`${block} h-[420px]`} />
            <div className={`${block} h-[420px]`} />
          </div>
        </div>
        <p className="sr-only" role="status">
          {t("loading")}
        </p>
      </PageBody>
    </>
  );
}
