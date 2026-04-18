import { useCallback, useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onFile: (file: File) => void;
  accept?: string;
  hint?: string;
  disabled?: boolean;
}

export function DropZone({ onFile, accept, hint, disabled }: Props) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDrag(false);
      if (disabled) return;
      const f = e.dataTransfer.files?.[0];
      if (f) onFile(f);
    },
    [onFile, disabled]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      className={cn(
        "relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300",
        "p-8 text-center overflow-hidden",
        drag
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-border hover:border-primary/60 hover:bg-primary/[0.03]",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <div
        className={cn(
          "absolute inset-0 opacity-0 transition-opacity duration-500 pointer-events-none",
          drag && "opacity-100"
        )}
        style={{ background: "var(--gradient-primary)", filter: "blur(40px)" }}
      />
      <div className="relative flex flex-col items-center gap-3">
        <div
          className={cn(
            "rounded-2xl p-4 gradient-bg shadow-glow transition-transform duration-300",
            drag ? "scale-110" : "group-hover:scale-105"
          )}
        >
          <UploadCloud className="h-7 w-7 text-white" />
        </div>
        <div>
          <p className="font-medium">
            <span className="gradient-text">Drop your file</span> or click to browse
          </p>
          {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
