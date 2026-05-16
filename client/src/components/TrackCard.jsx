import { Heart, ThumbsDown, ExternalLink, Music2 } from "lucide-react";
import { useState } from "react";

export default function TrackCard({ track, reaction, onReact }) {
  const liked    = reaction === "like";
  const disliked = reaction === "dislike";
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 14px",
        background: hovered ? "var(--raised)" : "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 7,
        transition: "background 0.12s",
      }}
    >
      {/* Cover art */}
      <div style={{
        width: 42, height: 42,
        borderRadius: 5,
        overflow: "hidden",
        flexShrink: 0,
        background: "var(--raised)",
        border: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {track.imageUrl ? (
          <img
            src={track.imageUrl}
            alt={track.trackName}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Music2 size={16} color="var(--text-3)" />
        )}
      </div>

      {/* Track info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 600,
          color: "var(--text)",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          letterSpacing: "-0.01em",
        }}>
          {track.trackName}
        </div>
        <div style={{
          fontSize: 12, color: "var(--text-2)",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          marginTop: 1,
        }}>
          {track.artist}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
        <ActionBtn
          active={liked}
          activeColor="var(--green)"
          activeBg="var(--green-dim)"
          onClick={() => onReact("like")}
          title="Подобається"
        >
          <Heart size={13} fill={liked ? "currentColor" : "none"} />
        </ActionBtn>

        <ActionBtn
          active={disliked}
          activeColor="var(--red)"
          activeBg="var(--red-dim)"
          onClick={() => onReact("dislike")}
          title="Не подобається"
        >
          <ThumbsDown size={13} fill={disliked ? "currentColor" : "none"} />
        </ActionBtn>

        {track.url && (
          <a
            href={track.url}
            target="_blank"
            rel="noreferrer"
            title="Відкрити на Last.fm"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: 28, height: 28,
              borderRadius: 5,
              color: "var(--text-3)",
              textDecoration: "none",
              transition: "color 0.12s, background 0.12s",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.color = "var(--text)";
              e.currentTarget.style.background = "var(--overlay)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = "var(--text-3)";
              e.currentTarget.style.background = "transparent";
            }}
          >
            <ExternalLink size={13} />
          </a>
        )}
      </div>
    </div>
  );
}

function ActionBtn({ children, active, activeColor, activeBg, onClick, title }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        width: 28, height: 28,
        borderRadius: 5,
        border: "none",
        cursor: "pointer",
        transition: "background 0.12s, color 0.12s",
        color: active ? activeColor : hov ? "var(--text)" : "var(--text-3)",
        background: active ? activeBg : hov ? "var(--overlay)" : "transparent",
      }}
    >
      {children}
    </button>
  );
}
