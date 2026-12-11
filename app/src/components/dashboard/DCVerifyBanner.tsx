import { ShieldCheck, ChevronRight } from "lucide-react";
import { StubTag } from "./StubTag";

/** No backend exists for this yet — surfaced honestly (same convention as mobile), not hidden or faked. */
export function DCVerifyBanner() {
  return (
    <div
      className="flex items-center gap-3 rounded-xl border p-3.5"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E4E0D6" }}
    >
      <div
        className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: "#F1ECDD" }}
      >
        <ShieldCheck size={18} color="#B8722E" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium" style={{ color: "#1E2A2C" }}>
          Verify your identity with DC Verify
        </p>
        <p className="mt-0.5 text-xs" style={{ color: "#6B6F76" }}>
          Required before requests can be processed.
        </p>
        <div className="mt-1.5">
          <StubTag />
        </div>
      </div>
      <ChevronRight size={16} color="#6B6F76" className="shrink-0" />
    </div>
  );
}
