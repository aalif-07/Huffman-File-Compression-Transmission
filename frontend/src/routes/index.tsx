import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/Navbar";
import { CompressCard } from "@/components/CompressCard";
import { DecompressCard } from "@/components/DecompressCard";
import { AboutModal } from "@/components/AboutModal";
import { RecentFiles, type RecentEntry } from "@/components/RecentFiles";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Huffman Compressor — Compress & Decompress Files" },
      {
        name: "description",
        content:
          "A modern, in-browser file compression tool using Huffman coding. Drag, drop, compress, and decompress files instantly with live statistics.",
      },
      { property: "og:title", content: "Huffman Compressor" },
      {
        property: "og:description",
        content: "Compress and decompress files in your browser using Huffman coding.",
      },
    ],
  }),
});

function Index() {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [recent, setRecent] = useState<RecentEntry[]>([]);

  return (
    <div className="relative min-h-screen">
      {/* floating glow accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-30 animate-pulse-glow"
             style={{ background: "var(--gradient-primary)", filter: "blur(80px)" }} />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full opacity-30 animate-pulse-glow"
             style={{ background: "linear-gradient(135deg, var(--cyan), var(--purple))", filter: "blur(80px)", animationDelay: "1s" }} />
      </div>

      <Navbar onAbout={() => setAboutOpen(true)} />

      <main className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        {/* Hero */}
        <section className="text-center pt-10 pb-10 sm:pt-16 sm:pb-14">
          <div className="inline-flex items-center gap-2 glass rounded-full px-3 py-1 text-xs mb-5">
            <Sparkles className="h-3 w-3 text-primary" />
            <span className="text-muted-foreground">Powered by Huffman Coding</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
            Compress files,{" "}
            <span className="gradient-text">easily.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            A blazingly fast, fully in-browser compression tool.
            lossless encoding.
          </p>
        </section>

        {/* Cards */}
        <section className="grid md:grid-cols-2 gap-5 lg:gap-6">
          <CompressCard
            onComplete={(e) => setRecent((r) => [e, ...r].slice(0, 5))}
          />
          <DecompressCard />
        </section>

        {/* Recent */}
        <section className="mt-6">
          <RecentFiles items={recent} />
        </section>

        {/* Footer */}
        <footer className="mt-16 text-center text-xs text-muted-foreground">
          <p>Built with TanStack Start · Files never leave your device</p>
        </footer>
      </main>

      <AboutModal open={aboutOpen} onOpenChange={setAboutOpen} />
      <Toaster />
    </div>
  );
}
