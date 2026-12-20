import React from "react";

/** macOS 指针。press 0–1：按下时整体缩一点，并在落点处留一圈 */
export const Cursor: React.FC<{ x: number; y: number; press?: number; ring?: number; opacity?: number; size?: number; ringColor?: string }> = ({ x, y, press = 0, ring = 0, opacity = 1, size = 1.7, ringColor = "#002FA7" }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity }}>
    {ring > 0 && ring < 1 ? (
      <div style={{ position: "absolute", width: 120, height: 120, left: -60, top: -60, borderRadius: 60, border: `4px solid ${ringColor}`, opacity: 1 - ring, transform: `scale(${0.25 + ring * 0.9})` }} />
    ) : null}
    <svg width={28 * size} height={36 * size} viewBox="0 0 28 36" style={{ position: "absolute", left: -3 * size, top: -2 * size, transform: `scale(${1 - press * 0.16})`, transformOrigin: "3px 2px", filter: "drop-shadow(0 3px 5px rgba(0,0,0,.35))" }}>
      <path d="M3 2 L3 27 L9.2 21.4 L13.1 30.6 L17.4 28.8 L13.5 19.8 L21.8 19.6 Z" fill="#111" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  </div>
);
