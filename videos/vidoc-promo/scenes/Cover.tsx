// 封面静态稿：横版 1920×1080（B 站 / X）与竖版 1080×1920（抖音 / 小红书 / 视频号）
// 严格遵循 C4 象牙影册 + B2 叠印斜切色板 + T3 温润人文风，嵌入真实《战地 1》vidoc 产物图。
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { Backdrop } from "../components/Backdrop";
import { AgentGlyph, VidocLockup } from "../components/Brand";
import { C4, FONT, FRAUNCES_SOFT, WENKAI_STYLE, softShadow } from "../theme";

export const CoverLandscape: React.FC = () => (
  <AbsoluteFill>
    <Backdrop tone="light" angle={-14} blueTint={1.15} crimsonTint={0.7} phase={120} />

    <AbsoluteFill style={{ padding: "84px 104px", justifyContent: "space-between" }}>
      {/* 顶栏 */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <VidocLockup size={64} tone="light" gap={20} />
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <AgentGlyph id="claude" size={38} />
          <AgentGlyph id="codex" size={36} />
          <AgentGlyph id="antigravity" size={38} />
          <AgentGlyph id="pi" size={34} />
        </div>
      </div>

      {/* 中部左右构成：左侧巨幅排版，右侧真实产物双叠画板 */}
      <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 64, alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: FONT.mono, fontSize: 24, fontWeight: 650, letterSpacing: "0.12em", color: C4.blue }}>
            OPEN SOURCE · MIT · NO VIDEO LLM
          </div>
          <div style={{ ...WENKAI_STYLE, fontSize: 94, color: C4.ink, lineHeight: 1.12, marginTop: 22 }}>
            Agent 视频理解
            <br />
            基础设施
          </div>
          <div
            style={{
              ...FRAUNCES_SOFT,
              fontSize: 38,
              fontWeight: 560,
              color: C4.blue,
              marginTop: 26,
              lineHeight: 1.25,
            }}
          >
            Make Video the Agents&apos; Domain, Once Again.
          </div>
        </div>

        {/* 右侧真实产物叠加：4K 无畏舰帧 + 真实七轨声画图 */}
        <div style={{ position: "relative", height: 590 }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 720,
              height: 405,
              borderRadius: 14,
              overflow: "hidden",
              boxShadow: softShadow("lg"),
            }}
          >
            <Img src={staticFile(assets.bf1Dreadnought)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: 680,
              height: 290,
              borderRadius: 14,
              overflow: "hidden",
              background: "#FFFFFF",
              boxShadow: softShadow("lg"),
              padding: 8,
            }}
          >
            <Img src={staticFile(assets.bf1Audio)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
        </div>
      </div>

      {/* 底栏 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `1.5px solid ${C4.hairlineStrong}`,
          paddingTop: 24,
        }}
      >
        <span style={{ ...WENKAI_STYLE, fontSize: 34, color: C4.inkSub }}>
          画面 / 声音 / 转写 · 一条时间轴 · 四幕真实左右对照
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 26, fontWeight: 650, color: C4.blue }}>
          github.com/zephyr4123/vidoc
        </span>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const CoverPortrait: React.FC = () => (
  <AbsoluteFill>
    <Backdrop tone="light" angle={-16} blueTint={1.15} crimsonTint={0.7} phase={240} />

    <AbsoluteFill style={{ padding: "110px 76px", justifyContent: "space-between" }}>
      {/* 顶栏品牌 */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <VidocLockup size={62} tone="light" gap={18} />
        <span style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 650, color: C4.blue }}>MIT 开源</span>
      </div>

      {/* 主标题区 */}
      <div>
        <div style={{ fontFamily: FONT.mono, fontSize: 24, fontWeight: 650, letterSpacing: "0.1em", color: C4.crimson }}>
          无需视频模型 · CLI + AGENT SKILL
        </div>
        <div style={{ ...WENKAI_STYLE, fontSize: 102, color: C4.ink, lineHeight: 1.12, marginTop: 24 }}>
          Agent 视频理解
          <br />
          基础设施
        </div>
        <div
          style={{
            ...FRAUNCES_SOFT,
            fontSize: 40,
            fontWeight: 560,
            color: C4.blue,
            marginTop: 28,
            lineHeight: 1.24,
          }}
        >
          Make Video the Agents&apos; Domain, Once Again.
        </div>
      </div>

      {/* 中部真实产物双图 */}
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ width: "100%", height: 480, borderRadius: 16, overflow: "hidden", boxShadow: softShadow("lg") }}>
          <Img src={staticFile(assets.bf1Dreadnought)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div
          style={{
            width: "100%",
            height: 360,
            borderRadius: 16,
            overflow: "hidden",
            background: "#FFFFFF",
            boxShadow: softShadow("lg"),
            padding: 10,
          }}
        >
          <Img src={staticFile(assets.bf1Audio)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>
      </div>

      {/* 底部四家 Agent + 仓库地址 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `1.5px solid ${C4.hairlineStrong}`,
          paddingTop: 28,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <AgentGlyph id="claude" size={40} />
          <AgentGlyph id="codex" size={38} />
          <AgentGlyph id="antigravity" size={40} />
          <AgentGlyph id="pi" size={36} />
        </div>
        <span style={{ fontFamily: FONT.mono, fontSize: 24, fontWeight: 650, color: C4.blue }}>
          zephyr4123/vidoc
        </span>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
