import { useState } from "react";
import { FileArchive, Loader2, Download, X, CheckCircle2, ShieldAlert, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DropZone } from "./DropZone";
import { formatBytes } from "@/lib/huffman";
import { toast } from "sonner";

export function DecompressCard() {
  const [file, setFile] = useState<File | null>(null);
  const [valid, setValid] = useState<boolean | null>(null);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setFile(null);
    setValid(null);
    setProgress(0);
  };

  const handleFile = (f: File) => {
    setFile(f);
    setValid(f.name.toLowerCase().endsWith(".huff"));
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

      const response = await fetch("http://localhost:5000/decompress", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Decompression failed");

      const blob = await response.blob();
      clearInterval(tick);

      setProgress(100);

      // download file
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;

      // remove .huff extension
      a.download = file.name.replace(/\.huff$/i, "") || "decompressed.txt";

      a.click();
      URL.revokeObjectURL(url);

      toast.success("Decompression complete");

    } catch (e) {
      console.error(e);
      toast.error("Decompression failed");
      setProgress(0);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass-strong rounded-3xl p-6 sm:p-7 h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl p-2 shadow-glow" style={{ background: "linear-gradient(135deg, var(--cyan), var(--accent))" }}>
            <FileDown className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Decompress</h2>
            <p className="text-xs text-muted-foreground">Restore .huff archives to original</p>
          </div>
        </div>
      </div>

      {!file && (
        <DropZone onFile={handleFile} accept=".huff" hint="Only .huff files created by this tool" />
      )}

      {file && (
        <div className="space-y-4 flex-1 flex flex-col">
          <div className="glass rounded-xl p-4 flex items-center gap-3">
            <div className={`rounded-lg p-2 ${valid ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
              {valid ? <FileArchive className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatBytes(file.size)} · {valid ? "Valid archive" : "Unsupported format"}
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
                <span className="text-muted-foreground">Decompressing…</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          <div className="flex gap-2 mt-auto pt-2">
            <Button
              onClick={run}
              disabled={busy || !valid}
              className="flex-1 text-white border-0 hover:opacity-90 shadow-glow rounded-xl h-11"
              style={{ background: "linear-gradient(135deg, var(--cyan), var(--accent), var(--primary))" }}
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4 mr-2" />
                  Decompress File
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}