import { Tag } from "@/components/app/Badge";

/** Matches mobile's "NOT WIRED YET" label: features with no backend yet are shown honestly, not faked. */
export function StubTag() {
  return <Tag tone="neutral">Not wired yet</Tag>;
}
