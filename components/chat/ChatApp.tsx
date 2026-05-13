"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Brain } from "lucide-react";
import Sidebar from "./Sidebar";
import ChatView from "./ChatView";
import MemoryDrawer from "./MemoryDrawer";

interface User {
  id: string;
  email: string;
  name: string | null;
}

interface Conversation {
  id: string;
  title: string | null;
  updated_at: string;
}

interface ChatAppProps {
  user: User;
  initialConversations: Conversation[];
}

export default function ChatApp({ user, initialConversations }: ChatAppProps) {
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [currentId, setCurrentId]         = useState<string | null>(null);
  const [memoryOpen, setMemoryOpen]       = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [focusMode, setFocusMode]         = useState(false);
  const [menuOpen, setMenuOpen]           = useState(false);

  async function refreshConversations() {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations ?? []);
      }
    } catch { /* ignore */ }
  }

  async function handleDelete(id: string) {
    try {
      await fetch(`/api/conversations?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (currentId === id) setCurrentId(null);
      refreshConversations();
    } catch { /* ignore */ }
  }

  return (
    <div className="h-screen w-screen flex bg-bg-base overflow-hidden">

      {/* Desktop sidebar */}
      <div
        className="hidden md:flex flex-shrink-0 h-full transition-all duration-300 ease-in-out overflow-hidden"
        style={{ width: focusMode ? "64px" : "272px", minWidth: focusMode ? "64px" : "272px" }}
      >
        <Sidebar
          user={user}
          conversations={conversations}
          currentId={currentId}
          onSelect={(id) => setCurrentId(id)}
          onNew={() => setCurrentId(null)}
          onDelete={handleDelete}
          onOpenMemory={() => setMemoryOpen(true)}
          focusMode={focusMode}
          onToggleFocus={() => setFocusMode((f) => !f)}
        />
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileSidebar && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setMobileSidebar(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="md:hidden fixed left-0 top-0 h-full w-72 z-50"
            >
              <Sidebar
                user={user}
                conversations={conversations}
                currentId={currentId}
                onSelect={(id) => { setCurrentId(id); setMobileSidebar(false); }}
                onNew={() => { setCurrentId(null); setMobileSidebar(false); }}
                onDelete={handleDelete}
                onOpenMemory={() => { setMobileSidebar(false); setMemoryOpen(true); }}
                focusMode={false}
                onToggleFocus={() => setFocusMode((f) => !f)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">

        {/* Header desktop */}
        <div className="hidden md:flex items-center px-6 py-2 flex-shrink-0">
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 12px",
                borderRadius: "12px",
                background: "transparent",
                
                color: "#F0F0F8",
                fontWeight: 600,
                fontSize: "20px",
                letterSpacing: "-0.3px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(139,148,255,0.06)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
            >
              <span>SAHA V1</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0 }}
                  style={{
                    position: "absolute",
                    top: "calc(100% + 8px)",
                    left: 0,
                    background: "rgba(13,13,20,0.97)",
                  border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "16px",
                    padding: "7px",
                    minWidth: "180px",
                    zIndex: 50,
                  }}
                >
                  {[
                    {
                      label: "SAHA V1",
                      icon: (
                        <img
                          src="/sahav1.png"
                          alt="SAHA"
                          className="w-8 h-8 rounded-xl object-contain flex-shrink-0"
                        />
                      ),
                      href: "/chat",
                      active: true,
                    },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "15px 30px",
                        borderRadius: "10px",
                        color: item.active ? "#F0F0F8" : "#9898B0",
                        fontSize: "14px",
                        fontWeight: item.active ? 500 : 400,
                        textDecoration: "none",
                        background: item.active ? "rgba(99,102,241,0.1)" : "transparent",
                        transition: "all 0.15s",
                      }}
                      onMouseEnter={(e) => { if (!item.active) e.currentTarget.style.background = "rgba(139,148,255,0.05)"; }}
                      onMouseLeave={(e) => { if (!item.active) e.currentTarget.style.background = "transparent"; }}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </a>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile header */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 glass-strong border-b border-border-subtle flex-shrink-0 pt-safe">
          <button
            onClick={() => setMobileSidebar(true)}
            className="w-9 h-9 rounded-xl hover:bg-bg-hover flex items-center justify-center text-text-secondary transition-colors"
          >
            <Menu size={20} strokeWidth={1.75} />
          </button>
          <span className="text-text-primary font-semibold text-sm">SAHA</span>
          <button
            onClick={() => setMemoryOpen(true)}
            className="w-9 h-9 rounded-xl hover:bg-bg-hover flex items-center justify-center text-text-secondary transition-colors"
          >
            <Brain size={20} strokeWidth={1.75} />
          </button>
        </div>

        <ChatView
          conversationId={currentId}
          onConversationCreated={(id) => {
            setCurrentId(id);
            refreshConversations();
          }}
          onMessageSent={refreshConversations}
        />
      </div>

      {menuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <MemoryDrawer open={memoryOpen} onClose={() => setMemoryOpen(false)} />
    </div>
  );
}