"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Trash2, AlertTriangle, Check, Loader2 } from "lucide-react";

interface Settings {
  tone: string;
  length: string;
  address: string;
}

interface SettingsAppProps {
  user: { id: string; email: string };
}

const TONE_OPTIONS = [
  { value: "doux",          label: "Doux",          desc: "Bienveillant, à l'écoute" },
  { value: "direct",        label: "Direct",        desc: "Franc, sans détours" },
  { value: "philosophique", label: "Philosophique", desc: "Réflexif, profond" },
];

const LENGTH_OPTIONS = [
  { value: "court",     label: "Court",     desc: "Réponses brèves (1-2 phrases)" },
  { value: "normal",    label: "Normal",    desc: "Équilibré" },
  { value: "detaille",  label: "Détaillé",  desc: "Plus développé" },
];

const ADDRESS_OPTIONS = [
  { value: "tu",   label: "Tutoiement", desc: "Plus proche" },
  { value: "vous", label: "Vouvoiement", desc: "Plus formel" },
];

export default function SettingsApp({ user }: SettingsAppProps) {
  const [settings, setSettings] = useState<Settings>({ tone: "doux", length: "normal", address: "tu" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [confirmAction, setConfirmAction] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
        setLoading(false);
      });
  }, []);

  async function updateSetting(key: keyof Settings, value: string) {
    const next = { ...settings, [key]: value };
    setSettings(next);
    setSaving(true);
    setSaved(false);
    try {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  async function handleAction(action: string) {
    if (confirmAction !== action) {
      setConfirmAction(action);
      setTimeout(() => setConfirmAction(null), 4000);
      return;
    }
    try {
      const res = await fetch(`/api/settings?action=${action}`, { method: "DELETE" });
      if (res.ok) {
        if (action === "account") {
          window.location.href = "/auth/login";
        } else {
          alert("Effacé avec succès");
          setConfirmAction(null);
        }
      }
    } catch {
      alert("Erreur lors de l'opération");
    }
  }

  if (loading) {
    return (
      <div style={{ height: "100vh", background: "#000000", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Loader2 size={20} className="animate-spin" style={{ color: "#6366F1" }} />
      </div>
    );
  }

  return (
    <div style={{ height: "100vh", background: "#000000", overflow: "auto" }}>
      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "32px 24px" }}>

        {/* Header */}
        <div style={{ marginBottom: "32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <a href="/chat" style={{
            display: "flex", alignItems: "center", gap: "6px", padding: "6px 12px",
            borderRadius: "12px", background: "transparent", border: "1px solid rgba(139,148,255,0.12)",
            color: "#F0F0F8", fontWeight: 600, fontSize: "14px", textDecoration: "none", transition: "all 0.2s",
          }}>
            <span>revenir</span>
           
          </a>
          {saving && <Loader2 size={14} className="animate-spin" style={{ color: "#6366F1" }} />}
          {saved && <span style={{ color: "#34D399", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}><Check size={13} /> Sauvegardé</span>}
        </div>

        <h1 style={{ color: "#F0F0F8", fontSize: "28px", fontWeight: 600, marginBottom: "8px", letterSpacing: "-0.5px" }}>Paramètres</h1>
        <p style={{ color: "#9898B0", fontSize: "14px", marginBottom: "40px" }}>Personnalise ton expérience SAHA</p>

        {/* Profile */}
        <Section title="Profil">
          <div style={{ padding: "12px 16px", borderRadius: "12px", background: "rgba(139,148,255,0.04)", border: "1px solid rgba(139,148,255,0.08)" }}>
            <p style={{ color: "#9898B0", fontSize: "12px", marginBottom: "2px" }}>Email</p>
            <p style={{ color: "#F0F0F8", fontSize: "14px" }}>{user.email}</p>
          </div>
        </Section>

        {/* Tone */}
        <Section title="Ton de SAHA" desc="Comment SAHA s'adresse à toi">
          <OptionGrid options={TONE_OPTIONS} value={settings.tone} onChange={(v) => updateSetting("tone", v)} />
        </Section>

        {/* Length */}
        <Section title="Longueur des réponses">
          <OptionGrid options={LENGTH_OPTIONS} value={settings.length} onChange={(v) => updateSetting("length", v)} />
        </Section>

        {/* Address */}
        <Section title="Adresse">
          <OptionGrid options={ADDRESS_OPTIONS} value={settings.address} onChange={(v) => updateSetting("address", v)} columns={2} />
        </Section>

        {/* Privacy */}
        <Section title="Confidentialité" desc="Actions définitives — sois sûr">
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <DangerButton
              label="Effacer toute la mémoire"
              desc="SAHA oubliera tout ce qu'il sait sur toi"
              confirming={confirmAction === "memory"}
              onClick={() => handleAction("memory")}
            />
            <DangerButton
              label="Effacer toutes les conversations"
              desc="Tout l'historique du chat sera supprimé"
              confirming={confirmAction === "conversations"}
              onClick={() => handleAction("conversations")}
            />
        
            <DangerButton
              label="Supprimer le compte"
              desc="Action irréversible — toutes tes données seront effacées"
              confirming={confirmAction === "account"}
              onClick={() => handleAction("account")}
              extreme
            />
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "32px" }}>
      <h2 style={{ color: "#F0F0F8", fontSize: "15px", fontWeight: 600, marginBottom: desc ? "4px" : "12px" }}>{title}</h2>
      {desc && <p style={{ color: "#5A5A78", fontSize: "12px", marginBottom: "12px" }}>{desc}</p>}
      {children}
    </div>
  );
}

function OptionGrid({ options, value, onChange, columns = 3 }: {
  options: { value: string; label: string; desc: string }[];
  value: string;
  onChange: (v: string) => void;
  columns?: number;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: "8px" }}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <motion.button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            style={{
              padding: "12px 14px",
              borderRadius: "12px",
              background: active ? "rgba(99,102,241,0.1)" : "rgba(139,148,255,0.03)",
              border: active ? "1px solid rgba(99,102,241,0.35)" : "1px solid rgba(139,148,255,0.08)",
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.2s",
            }}
          >
            <p style={{ color: active ? "#F0F0F8" : "#9898B0", fontSize: "13px", fontWeight: 600, marginBottom: "2px" }}>{opt.label}</p>
            <p style={{ color: "#5A5A78", fontSize: "11px", lineHeight: 1.4 }}>{opt.desc}</p>
          </motion.button>
        );
      })}
    </div>
  );
}

function DangerButton({ label, desc, confirming, onClick, extreme }: {
  label: string; desc: string; confirming: boolean; onClick: () => void; extreme?: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.005 }}
      whileTap={{ scale: 0.995 }}
      style={{
        padding: "12px 16px",
        borderRadius: "12px",
        background: confirming
          ? (extreme ? "rgba(248,113,113,0.15)" : "rgba(251,146,60,0.1)")
          : "rgba(139,148,255,0.03)",
        border: confirming
          ? (extreme ? "1px solid rgba(248,113,113,0.4)" : "1px solid rgba(251,146,60,0.3)")
          : "1px solid rgba(139,148,255,0.08)",
        cursor: "pointer",
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        transition: "all 0.2s",
      }}
    >
      <div style={{ flex: 1 }}>
        <p style={{
          color: confirming ? (extreme ? "#F87171" : "#FB923C") : "#F0F0F8",
          fontSize: "13px",
          fontWeight: 600,
          marginBottom: "2px",
        }}>{confirming ? "Confirmer ?" : label}</p>
        <p style={{ color: "#5A5A78", fontSize: "11px" }}>{confirming ? "Clique à nouveau pour confirmer" : desc}</p>
      </div>
      {confirming ? <AlertTriangle size={16} style={{ color: extreme ? "#F87171" : "#FB923C" }} /> : <Trash2 size={14} style={{ color: "#5A5A78" }} />}
    </motion.button>
  );
}