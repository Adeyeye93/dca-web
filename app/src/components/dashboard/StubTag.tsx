/** Matches mobile's exact "NOT WIRED YET" pill — same honest-placeholder convention for features with no backend yet. */
export function StubTag() {
  return (
    <span
      className="inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[10px] font-bold"
      style={{ backgroundColor: "#F1ECDD", color: "#B8722E" }}
    >
      NOT WIRED YET
    </span>
  );
}
