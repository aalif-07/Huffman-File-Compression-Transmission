import { useState } from "react";
import { FileText, Loader2, Sparkles, Download, X, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DropZone } from "./DropZone";
import { StatsBars } from "./StatsBars";
import { formatBytes } from "@/lib/huffman";
import { toast } from "sonner";

interface Props {
  onComplete?: (entry: { name: string; original: number; compressed: number; date: number }) => void;
}

export function CompressCard({ onComplete }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setFile(null);
    setProgress(0);
  };

  const handleFile = (f: File) => {
    if (f.size > 25 * 1024 * 1024) {
      toast.error("File too large", { description: "Max 25 MB allowed." });
      return;
    }
    setFile(f);
    setProgress(0);
  };

  const run = async () => {
    if (!file) return;

    setBusy(true);
    setProgress(10);

    try {
      const formData = new FormData();
      formData.append("file", file);

      // fake progress animation
      const tick = setInterval(() => {
        setProgress((p) => Math.min(p + 10, 90));
      }, 100);

      const response = await fetch("http://localhost:5000/compress", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Compression failed");

      const blob = await response.blob();
      clearInterval(tick);

      setProgress(100);

      // download file
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name + ".huff";
      a.click();
      URL.revokeObjectURL(url);

      toast.success("Compression complete");

      onComplete?.({
        name: file.name,
        original: file.size,
        compressed: blob.size,
        date: Date.now(),
      });

    } catch (e) {
      console.error(e);
      toast.error("Compression failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass-strong rounded-3xl p-6 sm:p-7 h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="gradient-bg rounded-xl p-2 shadow-glow">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Compress</h2>
            <p className="text-xs text-muted-foreground">
              Reduce file size with Huffman encoding
            </p>
          </div>
        </div>
      </div>

      {!file && (
        <DropZone
          onFile={handleFile}
          hint="Any file up to 25 MB"
        />
      )}

      {file && (
        <div className="space-y-4 flex-1 flex flex-col">
          <div className="glass rounded-xl p-4 flex items-center gap-3">
            <div className="rounded-lg p-2 bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatBytes(file.size)}
              </p>
            </div>
            {!busy && (
              <Button variant="ghost" size="icon" onClick={reset}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {(busy || progress > 0) && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Compressing…</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          <div className="flex gap-2 mt-auto pt-2">
            <Button
              onClick={run}
              disabled={busy}
              className="flex-1 gradient-bg text-white rounded-xl h-11"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Compress File
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}