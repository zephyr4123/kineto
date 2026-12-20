import React from "react";
import { Img, staticFile } from "remotion";

/** 拼图里的一格，按给定宽高居中裁切 */
export const Cell: React.FC<{ src: string; cols: number; rows: number; cell: number; w: number; h: number; style?: React.CSSProperties }> = ({ src, cols, rows, cell, w, h, style }) => {
  const cw = Math.max(w, (h * 16) / 9), ch = (cw * 9) / 16;
  return (
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden", ...style }}>
      <Img src={staticFile(src)} style={{ position: "absolute", width: cw * cols, height: ch * rows, maxWidth: "none", left: (w - cw) / 2 - (cell % cols) * cw, top: (h - ch) / 2 - Math.floor(cell / cols) * ch }} />
    </div>
  );
};
