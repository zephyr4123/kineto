import { staticFile } from "remotion";
import { assets } from "../assets.gen";
import { C, SANS } from "../theme";

// 六个平台：系统标志（Simple Icons，CC0）+ 它常见的设备外形。标志用 CSS mask 染色，素材里是单色 path。
export type Os = { key: string; name: string; logo: string; device: "monitor" | "laptop" | "phone" | "tablet" };
export const OS: readonly Os[] = [
  { key: "win", name: "Windows", logo: assets.osWindows, device: "monitor" },
  { key: "mac", name: "macOS", logo: assets.osApple, device: "laptop" },
  { key: "linux", name: "Linux", logo: assets.osLinux, device: "monitor" },
  { key: "android", name: "Android", logo: assets.osAndroid, device: "phone" },
  { key: "ios", name: "iOS", logo: assets.osApple, device: "phone" },
  { key: "harmony", name: "鸿蒙", logo: assets.osHarmony, device: "tablet" },
];

export const Logo: React.FC<{ src: string; size: number; color: string }> = ({ src, size, color }) => (
  <div
    style={{
      width: size,
      height: size,
      background: color,
      WebkitMaskImage: `url(${staticFile(src)})`,
      maskImage: `url(${staticFile(src)})`,
      WebkitMaskSize: "contain",
      maskSize: "contain",
      WebkitMaskRepeat: "no-repeat",
      maskRepeat: "no-repeat",
      WebkitMaskPosition: "center",
      maskPosition: "center",
    }}
  />
);

/** 设备外形（白色平涂、屏幕里放系统标志），中心对齐在 (0,0)，返回宽高便于连线 */
export const DEVICE_SIZE: Record<Os["device"], { w: number; h: number }> = {
  monitor: { w: 196, h: 162 },
  laptop: { w: 212, h: 140 },
  phone: { w: 96, h: 176 },
  tablet: { w: 150, h: 186 },
};

export const Device: React.FC<{ os: Os; screen?: string; body?: string; logoColor?: string }> = ({ os, screen = "#FFFFFF", body = "#FFFFFF", logoColor = C.ink }) => {
  const { w, h } = DEVICE_SIZE[os.device];
  const logo = os.key === "harmony" ? 64 : 58;
  const inner = (sw: number, sh: number, r: number, top = 0) => (
    <div style={{ position: "absolute", left: (w - sw) / 2, top, width: sw, height: sh, borderRadius: r, background: screen, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Logo src={os.logo} size={logo} color={logoColor} />
    </div>
  );
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {os.device === "monitor" ? (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: w, height: 128, borderRadius: 14, background: body }} />
          {inner(w - 20, 108, 8, 10)}
          <div style={{ position: "absolute", left: w / 2 - 12, top: 128, width: 24, height: 22, background: body }} />
          <div style={{ position: "absolute", left: w / 2 - 46, top: 148, width: 92, height: 12, borderRadius: 6, background: body }} />
        </>
      ) : os.device === "laptop" ? (
        <>
          <div style={{ position: "absolute", left: 22, top: 0, width: w - 44, height: 118, borderRadius: "12px 12px 4px 4px", background: body }} />
          {inner(w - 64, 100, 6, 9)}
          <div style={{ position: "absolute", left: 0, top: 120, width: w, height: 14, borderRadius: "3px 3px 10px 10px", background: body }} />
        </>
      ) : os.device === "phone" ? (
        <>
          <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: body }} />
          {inner(w - 14, h - 14, 16, 7)}
        </>
      ) : (
        <>
          <div style={{ position: "absolute", inset: 0, borderRadius: 20, background: body }} />
          {inner(w - 18, h - 18, 12, 9)}
        </>
      )}
    </div>
  );
};

export const OsLabel: React.FC<{ name: string; color: string }> = ({ name, color }) => (
  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color, textAlign: "center", whiteSpace: "nowrap" }}>{name}</div>
);
