import { HandHeart, ShieldCheck } from "lucide-react";
import { Card } from "@/components/app/Card";
import { StubTag } from "./StubTag";

/**
 * DC Verify and the Life Solidarity Program have no backend yet. They're
 * listed honestly (the same convention as mobile), not hidden or faked.
 */
export function ComingSoonCard() {
  const items = [
    {
      icon: ShieldCheck,
      title: "Verify your identity with DC Verify",
      text: "Required before requests can be processed.",
    },
    {
      icon: HandHeart,
      title: "Life Solidarity Program",
      text: "Mutual support for members facing hardship abroad. Your enrollment will sync here once connected.",
    },
  ];
  return (
    <Card title="Coming soon" titleId="coming-soon-heading">
      <ul className="flex flex-col gap-4">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center bg-wash text-ink">
              <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="flex flex-col items-start gap-1">
              <p className="text-sm font-medium leading-[1.45] text-ink">{title}</p>
              <p className="text-xs leading-[1.45] text-muted">{text}</p>
              <StubTag />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
