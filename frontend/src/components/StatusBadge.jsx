const COLOR_MAP = {
  // Green (Positive / Active / Done)
  Active: {
    color: "#22c55e",
    bg: "rgba(34, 197, 94, 0.12)",
    border: "rgba(34, 197, 94, 0.3)",
  },
  Resolved: {
    color: "#22c55e",
    bg: "rgba(34, 197, 94, 0.12)",
    border: "rgba(34, 197, 94, 0.3)",
  },
  Published: {
    color: "#22c55e",
    bg: "rgba(34, 197, 94, 0.12)",
    border: "rgba(34, 197, 94, 0.3)",
  },
  Low: {
    color: "#22c55e",
    bg: "rgba(34, 197, 94, 0.12)",
    border: "rgba(34, 197, 94, 0.3)",
  },

  // Blue (Info / In Progress / Approved)
  Open: {
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.12)",
    border: "rgba(56, 189, 248, 0.3)",
  },
  Approved: {
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.12)",
    border: "rgba(56, 189, 248, 0.3)",
  },
  Standard: {
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.12)",
    border: "rgba(56, 189, 248, 0.3)",
  },
  Account: {
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.12)",
    border: "rgba(56, 189, 248, 0.3)",
  },
  Technical: {
    color: "#818cf8",
    bg: "rgba(129, 140, 248, 0.12)",
    border: "rgba(129, 140, 248, 0.3)",
  },

  // Amber / Gold (Warning / Review / Medium)
  "In Progress": {
    color: "#a16207",
    bg: "rgba(202, 138, 4, 0.12)",
    border: "rgba(202, 138, 4, 0.35)",
  },
  "Needs agent review": {
    color: "#a16207",
    bg: "rgba(202, 138, 4, 0.12)",
    border: "rgba(202, 138, 4, 0.35)",
  },
  Medium: {
    color: "#a16207",
    bg: "rgba(202, 138, 4, 0.12)",
    border: "rgba(202, 138, 4, 0.35)",
  },
  Premium: {
    color: "#a16207",
    bg: "rgba(202, 138, 4, 0.12)",
    border: "rgba(202, 138, 4, 0.35)",
  },
  Billing: {
    color: "#b45309",
    bg: "rgba(217, 119, 6, 0.12)",
    border: "rgba(217, 119, 6, 0.35)",
  },

  // Red (Danger / High / Critical / Fraud)
  High: {
    color: "#f97316",
    bg: "rgba(249, 115, 22, 0.12)",
    border: "rgba(249, 115, 22, 0.35)",
  },
  Critical: {
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.12)",
    border: "rgba(239, 68, 68, 0.35)",
  },
  Fraud: {
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.12)",
    border: "rgba(239, 68, 68, 0.35)",
  },
  Inactive: {
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.12)",
    border: "rgba(239, 68, 68, 0.35)",
  },
  Retired: {
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.12)",
    border: "rgba(239, 68, 68, 0.35)",
  },
};

const DEFAULT_STYLE = {
  color: "var(--text-secondary)",
  bg: "rgba(161, 161, 170, 0.1)",
  border: "var(--border-color)",
};

export default function StatusBadge({ label }) {
  const style = COLOR_MAP[label] || DEFAULT_STYLE;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "3px 10px",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 600,
        color: style.color,
        backgroundColor: style.bg,
        border: `1px solid ${style.border}`,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          backgroundColor: style.color,
        }}
      />
      {label || "Unknown"}
    </span>
  );
}
