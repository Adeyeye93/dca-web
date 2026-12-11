import { StubTag } from "./StubTag";

/** No backend exists for this yet — surfaced honestly (same convention as mobile), not hidden or faked. */
export function LifeSolidarityCard() {
  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: "#14333A" }}>
      <p className="text-xs font-bold tracking-wide" style={{ color: "#C89A4E" }}>
        LIFE SOLIDARITY PROGRAM
      </p>
      <p className="mt-1 text-sm font-semibold" style={{ color: "#FFFFFF" }}>
        You&apos;re not enrolled yet
      </p>
      <p className="mt-1 text-xs leading-relaxed" style={{ color: "#B7BDCC" }}>
        Mutual support for members facing hardship abroad. Enrollment status will sync
        automatically once connected.
      </p>
      <div className="mt-2">
        <StubTag />
      </div>
    </div>
  );
}
