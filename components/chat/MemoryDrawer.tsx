"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Brain, Trash2 } from "lucide-react";

interface Memory {
  id: string;
  content: string;
  created_at: string;
}

export default function MemoryDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [memories, setMemories]     = useState<Memory[]>([]);
  const [loading, setLoading]       = useState(false);
  const [forgetInput, setForgetInput] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/memory");
      const data = await res.json();
      setMemories(data.memories ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (open) load(); }, [open]);

  async function del(id: string) {
    await fetch(`/api/memory?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setMemories((m) => m.filter((x) => x.id !== id));
  }

  async function forget(pattern: string) {
    if (!pattern.trim()) return;
    await fetch(`/api/memory?pattern=${encodeURIComponent(pattern.trim())}`, { method: "DELETE" });
    setForgetInput("");
    load();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 h-full w-full max-w-sm glass-strong border-l border-border-subtle z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border-subtle">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg,rgba(10,132,255,0.25),rgba(124,58,237,0.25))",
                    border: "1px solid rgba(10,132,255,0.3)",
                  }}
                >
                  <Brain size={15} className="text-accent-blue" strokeWidth={2} />
                </div>
                <div>
                  <h2 className="text-text-primary font-semibold text-sm">Mémoire</h2>
                  <p className="text-text-muted text-xs">{memories.length} souvenirs</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-xl hover:bg-bg-hover flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors"
              >
                <X size={16} strokeWidth={2} />
              </button>
            </div>

            {/* Forget input */}
            <div className="px-6 py-4 border-b border-border-subtle">
              <label className="block text-text-muted text-[10px] font-semibold uppercase tracking-wider mb-2">
                Faire oublier
              </label>
              <div className="flex gap-2">
                <input
                  value={forgetInput}
                  onChange={(e) => setForgetInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") forget(forgetInput); }}
                  placeholder="Mot-clé à effacer…"
                  className="flex-1 px-3 py-2 bg-bg-input border border-border rounded-xl text-text-primary text-sm placeholder:text-text-muted outline-none focus:border-accent-blue/40 transition-colors"
                />
                <button
                  onClick={() => forget(forgetInput)}
                  className="px-3 py-2 bg-bg-elevated border border-border text-text-secondary hover:text-text-primary text-sm rounded-xl transition-colors"
                >
                  Oublier
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto px-6 py-4 no-scrollbar">
              {loading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-3 bg-bg-elevated border border-border-subtle rounded-2xl">
                      <div className="shimmer h-3.5 rounded w-full mb-2" />
                      <div className="shimmer h-3 rounded w-2/3" />
                    </div>
                  ))}
                </div>
              ) : memories.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-bg-elevated border border-border-subtle flex items-center justify-center mb-3">
                    <Brain size={18} className="text-text-muted" strokeWidth={1.5} />
                  </div>
                  <p className="text-text-secondary text-sm font-medium">Aucun souvenir</p>
                  <p className="text-text-muted text-xs mt-1 max-w-xs">
                    SAHA mémorise automatiquement les informations importantes.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {memories.map((m, i) => (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="group p-3.5 bg-bg-elevated border border-border-subtle rounded-2xl hover:border-border transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-text-primary text-sm leading-relaxed">{m.content}</p>
                          <p className="text-text-muted text-xs mt-1.5">
                            {new Date(m.created_at).toLocaleDateString("fr-FR", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <button
                          onClick={() => del(m.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-400 p-1 rounded-lg"
                        >
                          <Trash2 size={13} strokeWidth={1.75} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
