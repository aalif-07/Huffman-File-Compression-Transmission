import { Moon, Sun, Info, Binary } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";

interface Props {
  onAbout: () => void;
}

export function Navbar({ onAbout }: Props) {
  const { theme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <nav className="glass rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 gradient-bg blur-md opacity-60 rounded-xl" />
              <div className="relative gradient-bg rounded-xl p-2 shadow-glow">
                <Binary className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="hidden sm:block">
              <p className="font-semibold tracking-tight leading-none">Compression Tool</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Huffman Encoder</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onAbout}
              className="rounded-xl gap-2"
            >
              <Info className="h-4 w-4" />
              <span className="hidden sm:inline">About</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              className="rounded-xl relative overflow-hidden"
              aria-label="Toggle theme"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all duration-500 dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all duration-500 dark:rotate-0 dark:scale-100" />
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
