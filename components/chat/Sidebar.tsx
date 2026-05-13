"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Brain, Trash2, LogOut, MessageSquare, Minimize2, Maximize2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import StatsWidget from "./StatsWidget";
interface Conversation {
  id: string;
  title: string | null;
  updated_at: string;
}

interface SidebarProps {
  user: { id: string; email: string; name: string | null };
  conversations: Conversation[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onOpenMemory: () => void;
  focusMode?: boolean;
  onToggleFocus?: () => void;
}

function groupConversations(conversations: Conversation[]) {
  const now = Date.now();
  const day = 86400000;
  const groups: { label: string; items: Conversation[] }[] = [];
  const today: Conversation[]     = [];
  const yesterday: Conversation[] = [];
  const week: Conversation[]      = [];
  const older: Conversation[]     = [];

  for (const c of conversations) {
    const ts   = new Date(c.updated_at).getTime();
    const diff = now - ts;
    const d    = new Date(ts);
    const n    = new Date();
    if (d.toDateString() === n.toDateString()) today.push(c);
    else if (diff < 2 * day)  yesterday.push(c);
    else if (diff < 7 * day)  week.push(c);
    else                      older.push(c);
  }

  if (today.length)     groups.push({ label: "Aujourd'hui",   items: today });
  if (yesterday.length) groups.push({ label: "Hier",          items: yesterday });
  if (week.length)      groups.push({ label: "Cette semaine", items: week });
  if (older.length)     groups.push({ label: "Plus ancien",   items: older });
  return groups;
}

export default function Sidebar({
  user,
  conversations,
  currentId,
  onSelect,
  onNew,
  onDelete,
  onOpenMemory,
  focusMode = false,
  onToggleFocus,
}: SidebarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const supabase = createClient();
  const groups   = groupConversations(conversations);

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/auth/login";
  }

  const displayName = user.name ?? user.email.split("@")[0];
  const initials    = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="h-full w-full flex flex-col glass border-r border-border-subtle overflow-hidden" style={{ minWidth: 0 }}>

      {/* ── Logo + toggle ── */}
      <div className={cn("pt-5 pb-3 flex items-center", focusMode ? "justify-center px-2" : "justify-between px-4")}>
        <img
          src="/saha-logo-final.png"
          alt="SAHA"
          className="w-8 h-8 rounded-xl object-contain flex-shrink-0"
        />
        {!focusMode && (
          <>
            <span className="text-text-primary font-semibold tracking-tight ml-2.5 flex-1"></span>
            <button
              onClick={onToggleFocus}
              title="Mode focus"
              className="p-1.5 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors"
            >
              <Minimize2 size={13} />
            </button>
          </>
        )}
      </div>

      {/* ── New chat ── */}
  <div className="px-2 pb-3">
  {focusMode ? (
    <button
      onClick={onNew}
      title="Nouvelle conversation"
      className="w-full flex items-center justify-center p-2.5 rounded-xl bg-bg-elevated border border-border-subtle transition-all"
    >
      <Plus size={16} strokeWidth={2} style={{ color: "#ffffff" }} />
    </button>
  ) : (
    <motion.button
      onClick={onNew}
      whileHover={{ backgroundColor: "rgba(99,102,241,0.1)" }}
      whileTap={{ backgroundColor: "rgba(0, 0, 0, 0.15)" }}
      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-bg-elevated border border-border-subtle transition-all"
    >
      <div
        className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{
          background: "rgba(0, 0, 0, 0.15)",
        }}
      >
        <Plus size={16} strokeWidth={2} style={{ color: "#ffffff" }} />
      </div>

      <span className="text-text-primary text-sm font-medium">
        Nouvelle conversation
      </span>
    </motion.button>
  )}
</div>
      {/* ── Conversations ── */}
  <div className="flex-1 overflow-hidden px-2 pb-2 no-scrollbar">
  {focusMode ? (
    <div className="space-y-0.5">
      {conversations.length === 0 ? (
        <div className="flex justify-center py-4">
          <MessageSquare size={16} className="text-text-muted" strokeWidth={1.5} />
        </div>
      ) : (
        conversations.slice(0, 20).map((c) => {
          const isActive = c.id === currentId;

          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              title={c.title ?? "Conversation"}
              className={cn(
                "w-full flex items-center justify-center p-2.5 rounded-xl transition-all duration-150 overflow-hidden",
                isActive ? "bg-bg-elevated ring-1 ring-border" : "hover:bg-white/5"
              )}
            >
              <MessageSquare
                size={15}
                strokeWidth={1.75}
                style={{ color: isActive ? "#6366F1" : undefined }}
                className={isActive ? "" : "text-text-tertiary"}
              />
            </button>
          );
        })
      )}
    </div>
  ) : (
    conversations.length === 0 ? (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <MessageSquare size={18} className="text-text-muted mb-2" strokeWidth={1.5} />
        <p className="text-text-muted text-xs">Aucune conversation</p>
      </div>
    ) : (
      groups.map((group) => (
        <div key={group.label} className="mb-3">
          <p className="px-3 pb-1 pt-2 text-[10px] font-semibold text-text-muted uppercase tracking-widest">
            {group.label}
          </p>

          <div className="space-y-0.5">
            {group.items.map((c) => {
              const isActive = c.id === currentId;

              return (
                <motion.div
                  key={c.id}
                  layout
                  onMouseEnter={() => setHoveredId(c.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelect(c.id)}
                  className={cn(
                    "relative px-3 py-2 rounded-xl cursor-pointer transition-all duration-150 flex items-center gap-2 overflow-hidden",
                    isActive
                      ? "bg-bg-elevated ring-1 ring-border"
                      : "hover:bg-white/5 hover:scale-[1.01]"
                  )}
                >
                  {/* Active background animation */}
                  {isActive && (
                    <motion.div
                      layoutId="active-conv"
                      className="absolute inset-0 bg-bg-elevated rounded-xl"
                      transition={{ type: "spring", stiffness: 500, damping: 32 }}
                    />
                  )}

                  {/* Content */}
                  <div className="relative flex items-center justify-between gap-2 w-full min-w-0">
                    <span
                      className={cn(
                        "text-sm truncate flex-1 min-w-0",
                        isActive ? "text-text-primary" : "text-text-secondary"
                      )}
                    >
                      {c.title ?? "Conversation"}
                    </span>

                    {/* Delete button */}
                    <AnimatePresence>
                      {hoveredId === c.id && (
                        <motion.button
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm("Supprimer ?")) onDelete(c.id);
                          }}
                          className="text-text-muted hover:text-red-400 p-1 rounded transition-colors flex-shrink-0"
                        >
                          <Trash2 size={12} />
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      ))
    )
  )}
</div>
      {/* ── Stats ── */}
      <div style={{ padding: focusMode ? "5px 0" : "0 5px 5px" }}>
        <StatsWidget refreshKey={0} focusMode={focusMode} />
      </div>

      {/* ── Footer ── */}
      <div className="px-2 py-3 border-t border-border-subtle space-y-1">
        {focusMode ? (
          <>
            <button onClick={onOpenMemory} title="Mémoire"
              className="w-full flex items-center justify-center p-2.5 rounded-xl hover:bg-bg-elevated/50 transition-colors group">
              <Brain size={15} strokeWidth={1.75} className="text-text-tertiary group-hover:text-text-secondary transition-colors" />
            </button>
            <a href="/settings" title="Paramètres"
              className="w-full flex items-center justify-center p-2.5 rounded-xl hover:bg-bg-elevated/50 transition-colors group">
              <div className="w-6 h-6 rounded-lg bg-bg-elevated border border-border flex items-center justify-center">
                <span className="text-text-secondary text-[10px] font-semibold">{initials}</span>
              </div>
            </a>
            <button onClick={onToggleFocus} title="Agrandir"
              className="w-full flex items-center justify-center p-2.5 rounded-xl hover:bg-bg-elevated/50 transition-colors group">
              <Maximize2 size={15} strokeWidth={1.75} className="text-text-tertiary group-hover:text-text-primary transition-colors" />
            </button>
            <button onClick={handleLogout} title="Déconnexion"
              className="w-full flex items-center justify-center p-2.5 rounded-xl hover:bg-bg-elevated/50 transition-colors group">
              <LogOut size={15} strokeWidth={1.75} className="text-text-tertiary group-hover:text-red-400 transition-colors" />
            </button>
          </>
        ) : (
          <>
            <button onClick={onOpenMemory}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-bg-elevated/50 transition-colors group">
              <Brain size={15} strokeWidth={1.75} className="text-text-tertiary group-hover:text-text-secondary transition-colors" />
              <span className="text-sm text-text-tertiary group-hover:text-text-secondary transition-colors">Mémoire</span>
            </button>
            <a href="/settings"
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-bg-elevated/50 transition-colors"
              style={{ textDecoration: "none" }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-bg-elevated border border-border flex items-center justify-center flex-shrink-0">
                  <span className="text-text-secondary text-xs font-semibold">{initials}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-text-primary text-xs font-medium truncate">{displayName}</p>
                  <p className="text-text-muted text-[10px] truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleLogout(); }}
                title="Déconnexion"
                className="text-text-muted hover:text-red-400 p-1.5 rounded-lg transition-colors flex-shrink-0"
              >
                <LogOut size={14} strokeWidth={2} />
              </button>
            </a>
          </>
        )}
      </div>
    </div>
  );
}