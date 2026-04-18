import { Clock, FileText, TrendingDown } from "lucide-react";
import { formatBytes } from "@/lib/huffman";

export interface RecentEntry {
  name: string;
  original: number;
  compressed: number;
  date: number;
}

interface Props {
  items: RecentEntry[];
}

export function RecentFiles({ items }: Props) {
  if (items.length === 0) return null;
  return (
    <div className="glass-strong rounded-3xl p-6 sm:p-7">
      <div className="flex items-center gap-3 mb-4">
        <div className="rounded-xl p-2 bg-primary/10 text-primary">
          <Clock className="h-4 w-4" />
        </div>
        <div>
          <h3 className="font-semibold tracking-tight">Recent Activity</h3>
          <p className="text-xs text-muted-foreground">Your last compression jobs</p>
        </div>
      </div>
      <div className="space-y-2">
        {items.map((it, i) => {
          const saved = ((1 - it.compressed / it.original) * 100).toFixed(1);
          return (
            <div
              key={i}
              className="glass rounded-xl p-3 flex items-center gap-3 hover:scale-[1.01] transition-transform"
            >
              <div className="rounded-lg p-2 bg-muted text-muted-foreground">
                <FileText className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{it.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(it.original)} → {formatBytes(it.compressed)}
                </p>
              </div>
              <div className="flex items-center gap-1 text-success text-sm font-medium">
                <TrendingDown className="h-3.5 w-3.5" />
                {saved}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
