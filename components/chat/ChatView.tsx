"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Minimize2 } from "lucide-react";
import StatsWidget from "./StatsWidget";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

function getWelcome(): string {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return "Bonne matinée. Comment tu aborde la journée ?";
  if (h >= 12 && h < 18) return "Bon après-midi. Qu'est-ce qui t'occupe l'esprit ?";
  if (h >= 18 && h < 22) return "Bonne soirée. Comment s'est passée ta journée ?";
  return "Encore debout. Quelque chose t'occupe l'esprit ?";
}

const PROMPTS = [
  "J'ai besoin de réfléchir à quelque chose",
  "Aide-moi à voir une situation autrement",
  "J'ai envie de poser quelque chose",
  "Qu'est-ce qui compte vraiment ici ?",
];

const REACTIONS = [
  {
    image: "/rafraichir.png",
    label: "reformuler",
  },
];


export default function ChatView({
  conversationId,
  onConversationCreated,
  onMessageSent,
}: {
  conversationId: string | null;
  onConversationCreated: (id: string) => void;
  onMessageSent: () => void;
}) {
  const [messages, setMessages]           = useState<Message[]>([]);
  const [input, setInput]                 = useState("");
  const [streaming, setStreaming]         = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [thinking, setThinking]           = useState(false);
  const [statsKey, setStatsKey]           = useState(0);
  const [focusMode, setFocusMode]         = useState(false);
  const [reactions, setReactions]         = useState<Record<string, string>>({});
  const [pinnedIds, setPinnedIds]         = useState<Set<string>>(new Set());
  const scrollRef   = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isFirstMsg  = useRef(true);

  useEffect(() => {
    if (!conversationId) { setMessages([]); isFirstMsg.current = true; return; }
    fetch(`/api/conversations?id=${encodeURIComponent(conversationId)}`)
      .then((r) => r.json())
      .then((data) => {
        const msgs = data.messages ?? [];
        setMessages(msgs);
        isFirstMsg.current = msgs.length === 0;
      });
  }, [conversationId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, streamingText, thinking]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 180) + "px";
  }, [input]);

  async function send(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || streaming) return;

    setInput("");
    setStreaming(true);
    setThinking(true);
    setStreamingText("");

    const isFirst = isFirstMsg.current;
    isFirstMsg.current = false;

    setMessages((prev) => [
      ...prev,
      { id: "u-" + Date.now(), role: "user", content: msg },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, conversationId }),
      });

      if (!res.ok || !res.body) {
        setMessages((p) => [...p, { id: "e-" + Date.now(), role: "assistant", content: "Erreur serveur." }]);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assembled = "";
      let currentConvId = conversationId;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (!json) continue;

          try {
            const parsed = JSON.parse(json);

            if (parsed.type === "conv_id") {
              currentConvId = parsed.id;
              if (!conversationId) onConversationCreated(parsed.id);
            }

            if (parsed.type === "delta" && parsed.text) {
              setThinking(false);
              assembled += parsed.text;
              setStreamingText(assembled);
            }

            if (parsed.type === "done") {
              setMessages((p) => [...p, { id: "a-" + Date.now(), role: "assistant", content: assembled }]);
              setStreamingText("");

              if (isFirst && currentConvId) {
                fetch("/api/title", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ conversationId: currentConvId, firstMessage: msg }),
                }).then(() => onMessageSent());
              }
            }
          } catch { /* skip */ }
        }
      }
    } catch {
      setMessages((p) => [...p, { id: "e-" + Date.now(), role: "assistant", content: "Erreur de connexion." }]);
    } finally {
      setStreaming(false);
      setThinking(false);
      onMessageSent();
      setTimeout(() => setStatsKey((k) => k + 1), 1000);
    }
  }

  function handleReaction(msgId: string, emoji: string, label: string) {
    if (label === "reformuler") {
      send("Peux-tu reformuler ta dernière réponse différemment ?");
      return;
    }
    setReactions((prev) => ({ ...prev, [msgId]: emoji }));
  }

  const isEmpty = messages.length === 0 && !streaming;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden", position: "relative" }}>

     
     
      {/* Bouton quitter focus */}
      {focusMode && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setFocusMode(false)}
          style={{ position: "absolute", top: 12, right: 16, zIndex: 10, padding: "6px 12px", borderRadius: "20px", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)", color: "#A5B4FC", cursor: "pointer", fontSize: "12px", display: "flex", alignItems: "center", gap: "6px" }}
        >
          <Minimize2 size={13} />
          Quitter le focus
        </motion.button>
      )}

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
        <div style={{ maxWidth: "820px", margin: "0 auto", padding: "24px 32px 200px" }}>
          {isEmpty ? (
            <EmptyState onSuggest={send} />
          ) : (
            <>
              {messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  reaction={reactions[m.id]}
                  pinned={pinnedIds.has(m.id)}
                  onReaction={(emoji, label) => handleReaction(m.id, emoji, label)}
                />
              ))}
              {thinking && <ThinkingBubble />}
              {streamingText && (
                <MessageBubble
                  message={{ id: "streaming", role: "assistant", content: streamingText }}
                  streaming
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Input */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0 16px 30px" }}>
        <div style={{ maxWidth: "820px", margin: "0 auto" }}>
          <ChatInput
            value={input}
            onChange={setInput}
            onSend={() => send()}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            disabled={streaming}
            textareaRef={textareaRef}
          />
        </div>
      </div>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────
function EmptyState({ onSuggest }: { onSuggest: (t: string) => void }) {
  const welcome = getWelcome();
  return (
    <div className="flex flex-col items-center justify-center min-h-[55vh] text-center">
      <motion.img
        src="/saha-logo-final.png"
        alt="SAHA"
        animate={{ scale: [1, 1.04, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ width: 64, height: 64, borderRadius: "24px", objectFit: "contain", marginBottom: "16px" }}
      />
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{ color: "#ffffff", fontSize: "15px", margin: "0 0 32px" }}
      >
        {welcome}
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg"
      >
        {PROMPTS.map((p, i) => (
          <motion.button
            key={i}
            onClick={() => onSuggest(p)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
              textAlign: "left",
              padding: "12px 16px",
              borderRadius: "16px",
              background: "rgba(139,148,255,0.05)",
              border: "1px solid rgba(139,148,255,0.12)",
              color: "#ffffff",
              fontSize: "14px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {p}
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
// ─── MessageBubble ────────────────────────────────────────────
function MessageBubble({
  message,
  reaction,
  pinned,
  streaming,
  onReaction,
}: {
  message: Message;
  reaction?: string;
  pinned?: boolean;
  streaming?: boolean;
  onReaction?: (emoji: string, label: string) => void;
}) {
  const isUser = message.role === "user";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: "16px",
      }}
    >
      <div
        style={{
          position: "relative",
          maxWidth: "100%",
          width: "fit-content",
          minWidth: "120px",
          background: isUser
            ? "linear-gradient(135deg, rgba(99,102,241,0.95), rgba(79,70,229,0.95))"
            : "rgba(0, 0, 0, 0.96)",
          color: isUser ? "#fff" : "#E6E6FA",
          padding: "14px 16px",
          borderRadius: "24px",
          borderTopRightRadius: isUser ? 4 : 24,
          borderTopLeftRadius: isUser ? 24 : 4,
          boxShadow: "0 12px 35px rgba(11, 11, 17, 0.19)",
        }}
      >
        <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: "15px", lineHeight: 1.7 }}>
          {message.content}
        </div>
        {reaction && (
          <div style={{ marginTop: "10px", display: "inline-flex", alignItems: "center", gap: "6px", opacity: 0.85, fontSize: "13px" }}>
            <span>{reaction}</span>
          </div>
        )}
        {pinned && (
          <div style={{ position: "absolute", top: -10, right: -10, background: "#6366F1", color: "#fff", borderRadius: "12px", padding: "2px 8px", fontSize: "11px" }}>
            Épinglé
          </div>
        )}
      </div>

      {!isUser && onReaction && !streaming && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            style={{
              marginLeft: "10px",
              display: "flex",
              gap: "4px",
              alignItems: "center",
            }}
          >
            {REACTIONS.map((r) => (
              <button
                key={r.label}
                onClick={() => onReaction("", r.label)}
                title={r.label}
                style={{
                 
                  borderRadius: "12px",
                  cursor: "pointer",
                  padding: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "transform 0.1s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              >
                <img src={r.image} alt={r.label} style={{ width: "18px", height: "18px", objectFit: "contain" }} />
              </button>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

// ─── ThinkingBubble ───────────────────────────────────────────
function ThinkingBubble() {
  return (
    <div className="flex justify-start mb-5" style={{ paddingLeft: "4px" }}>
      <div style={{ display: "flex", gap: "4px", alignItems: "center", padding: "8px 0" }}>
        {[0, 0.15, 0.3].map((delay) => (
          <motion.span
            key={delay}
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#5A5A78",
              display: "block",
            }}
            animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.8, 1, 0.8] }}
            transition={{ duration: 1.2, repeat: Infinity, delay }}
          />
        ))}
      </div>
    </div>
  );
}
// ─── ChatInput ────────────────────────────────────────────────

function ChatInput({
  value,
  onChange,
  onSend,
  onKeyDown,
  disabled,
  textareaRef,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  disabled: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
}) {
  const [focused, setFocused] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const canSend = value.trim().length > 0 && !disabled;

  function toggleVoice() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Utilise Chrome pour la reconnaissance vocale."); return; }

    const r = new SR();
    r.lang = "fr-FR";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e: any) => {
      onChange(Array.from(e.results).map((x: any) => x[0].transcript).join(""));
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    r.start();
    recognitionRef.current = r;
    setListening(true);
  }

  return (
    <div style={{
      borderRadius: "24px",
      border: focused
        ? "1px solid rgba(99,102,241,0.5)"
        : listening
        ? "1px solid rgba(248,113,113,0.4)"
        : "1px solid rgba(139,148,255,0.12)",
      background: "rgba(11,11,17,0.92)",
      backdropFilter: "blur(30px)",
      transition: "all 0.25s ease",
    }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", padding: "10px 12px" }}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={listening ? "Je t'écoute…" : "Écrire un message..."}
          rows={1}
          disabled={disabled}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            resize: "none",
            fontSize: "15px",
            lineHeight: "1.6",
            color: "#F0F0F8",
            padding: "4px 15px",
            maxHeight: "180px",
            fontFamily: "inherit",
          }}
        />

        <motion.button
          onClick={toggleVoice}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          style={{
            width: 36, height: 36, borderRadius: "50%", border: "none",
            cursor: "pointer", display: "flex", alignItems: "center",
            justifyContent: "center", flexShrink: 0,
            background: listening ? "#F87171" : "rgba(139,148,255,0.08)",
            color: listening ? "#fff" : "#5A5A78",
            transition: "all 0.2s",
          }}
        >
          {listening ? (
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1, repeat: Infinity }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            </motion.div>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          )}
        </motion.button>

        <motion.button
          onClick={onSend}
          disabled={!canSend}
          whileHover={canSend ? { scale: 1.08 } : undefined}
          whileTap={canSend ? { scale: 0.92 } : undefined}
          style={{
            width: 36, height: 36, borderRadius: "50%", border: "none",
            cursor: canSend ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            background: canSend ? "#6366F1" : "rgba(139,148,255,0.05)",
            color: canSend ? "#fff" : "#3D3D55",
            transition: "all 0.2s",
          }}
        >
          <ArrowUp size={16} strokeWidth={2.5} />
        </motion.button>
      </div>

      {listening && (
        <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: "8px" }}>
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            style={{ width: 6, height: 6, borderRadius: "50%", background: "#F87171", flexShrink: 0 }}
          />
          <span style={{ color: "#5A5A78", fontSize: "12px" }}>En écoute — parle maintenant</span>
        </div>
      )}
    </div>
  );
}