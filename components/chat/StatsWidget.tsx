"use client";

import { useEffect, useState, useCallback } from "react";
import { Flame, MessageSquare, Heart } from "lucide-react";

interface Stats {
  streak: number;
  longest_streak: number;
  total_messages: number;
  mood_scores: { score: number; date: string }[];
}

interface StatsWidgetProps {
  refreshKey?: number;
  focusMode?: boolean;
}

export default function StatsWidget({ refreshKey, focusMode = false }: StatsWidgetProps) {
  const [stats, setStats] = useState<Stats | null>(null);

  const load = useCallback(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => setStats(data.stats));
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  if (!stats) return null;

  const avgMood =
    stats.mood_scores.length > 0
      ? Math.round(
          (stats.mood_scores.reduce((a, b) => a + b.score, 0) /
            stats.mood_scores.length) *
            10
        ) / 10
      : null;

  const items = [
    {
      icon: <Flame size={13} />,
      value: stats.streak,
      label: "jours",
      color: "#FB923C",
    },
    {
      icon: <MessageSquare size={13} />,
      value: stats.total_messages,
      label: "messages",
      color: "#6366F1",
    },
    {
      icon: <Heart size={13} />,
      value: avgMood !== null ? `${avgMood.toFixed(1)}/10` : "—",
      label: "mood",
      color: "#F472B6",
    },
  ];

  // Mode focus
  if (focusMode) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "10px",
          padding: "5px 0",
          width: "100%",
        }}
      >
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "5px",
              width: "100%",
            }}
          >
            <span
              style={{
                color: item.color,
                display: "flex",
                justifyContent: "center",
              }}
            >
              {item.icon}
            </span>

            <span
              style={{
                color: item.color,
                fontSize: "13px",
                fontWeight: 700,
                lineHeight: 1,
                textAlign: "center",
              }}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    );
  }

  // Mode normal
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px", padding: "4px 0" }}>
      {items.map((item, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "6px 12px",
            borderRadius: "10px",
            background: "rgba(139,148,255,0.04)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ color: item.color, display: "flex" }}>{item.icon}</span>
            <span style={{ color: "#9898B0", fontSize: "12px" }}>{item.label}</span>
          </div>

          <span style={{ color: item.color, fontSize: "13px", fontWeight: 600 }}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}