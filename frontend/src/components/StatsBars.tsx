import { formatBytes } from "@/lib/huffman";

interface Props {
  original: number;
  compressed: number;
}

export function StatsBars({ original, compressed }: Props) {
  const max = Math.max(original, compressed, 1);
  const origPct = (original / max) * 100;
  const compPct = (compressed / max) * 100;
  const savings = original > 0 ? ((1 - compressed / original) * 100) : 0;
  const ratio = compressed > 0 ? (original / compressed).toFixed(2) : "0";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Saved" value={`${savings.toFixed(1)}%`} accent />
        <Stat label="Ratio" value={`${ratio}×`} />
        <Stat label="Output" value={formatBytes(compressed)} />
      </div>

      <div className="space-y-3">
        <Bar label="Original" bytes={original} pct={origPct} tone="muted" />
        <Bar label="Compressed" bytes={compressed} pct={compPct} tone="primary" />
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="glass rounded-xl p-3 text-center">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`text-lg font-semibold mt-1 ${accent ? "gradient-text" : ""}`}>{value}</p>
    </div>
  );
}

function Bar({
  label,
  bytes,
  pct,
  tone,
}: {
  label: string;
  bytes: number;
  pct: number;
  tone: "muted" | "primary";
}) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{formatBytes(bytes)}</span>
      </div>
      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${
            tone === "primary" ? "gradient-bg" : "bg-muted-foreground/30"
          }`}
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
    </div>
  );
}
