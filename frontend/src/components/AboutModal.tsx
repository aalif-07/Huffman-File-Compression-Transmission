import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Binary, Zap, FileArchive, TreePine } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function AboutModal({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong max-w-lg border-glass-border">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="gradient-bg rounded-xl p-2.5 shadow-glow">
              <Binary className="h-5 w-5 text-white" />
            </div>
            <DialogTitle className="text-xl">How Huffman Coding Works</DialogTitle>
          </div>
          <DialogDescription className="text-sm leading-relaxed">
            A lossless compression algorithm that assigns shorter binary codes to more frequent
            characters and longer codes to rare ones — minimizing total file size.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 mt-2">
          <Step icon={<Zap className="h-4 w-4" />} title="1. Frequency Analysis">
            Count how often each byte appears in the file.
          </Step>
          <Step icon={<TreePine className="h-4 w-4" />} title="2. Build the Tree">
            Combine the rarest symbols into a binary tree, bottom-up by frequency.
          </Step>
          <Step icon={<Binary className="h-4 w-4" />} title="3. Generate Codes">
            Walk the tree to assign each byte a unique prefix-free binary code.
          </Step>
          <Step icon={<FileArchive className="h-4 w-4" />} title="4. Encode & Pack">
            Replace bytes with their codes, pack bits, and prepend a header for decoding.
          </Step>
        </div>

        <p className="text-xs text-muted-foreground mt-4 pt-4 border-t border-border">
          Compression works best on text and repetitive data. Already-compressed files (JPEG, MP4,
          ZIP) will see minimal or negative gains.
        </p>
      </DialogContent>
    </Dialog>
  );
}

function Step({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-3 rounded-xl glass">
      <div className="text-primary mt-0.5">{icon}</div>
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{children}</p>
      </div>
    </div>
  );
}
