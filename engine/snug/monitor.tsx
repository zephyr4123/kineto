// 外接显示器（照 Studio Display：铝框、细黑边、细脚架）和设备的摆放方式：snug-demo 和 snug-sunlogin 都用。
// 位置用「屏幕中心 + 屏幕宽」描述，镜头和版式只管这几个数。

export type Pose = {
  x: number;
  y: number;
  /** 屏幕宽（手机是机身宽），像素 */
  w: number;
  rot?: number;
  /** 绕竖轴、横轴转的角度（度），做一点立体感 */
  ry?: number;
  rx?: number;
  op?: number;
};

export const MON_RATIO = 2160 / 3840;

/** 设备的立体姿态：先绕横轴、竖轴转，再在平面里转 */
export const poseTransform = (p: Pose) =>
  `perspective(2600px) rotateX(${p.rx ?? 0}deg) rotateY(${p.ry ?? 0}deg) rotate(${p.rot ?? 0}deg)`;

/** 落在「地面」上的一团柔影：设备悬在影棚里，底下有影子才有空间感 */
export const FloorShadow: React.FC<{ x: number; y: number; w: number; op?: number }> = ({ x, y, w, op = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - w * 0.07,
      width: w,
      height: w * 0.14,
      borderRadius: "50%",
      background: "radial-gradient(closest-side, rgba(28,36,60,0.26), rgba(28,36,60,0))",
      opacity: op,
    }}
  />
);

/** 外接显示器：children 是屏幕内容，overlay 叠在屏幕上（同一套归一化坐标：宽 100%、高 100%） */
export const Monitor: React.FC<{ pose: Pose; children: React.ReactNode; overlay?: React.ReactNode }> = ({ pose, children, overlay }) => {
  const { x, y, w } = pose;
  const h = w * MON_RATIO;
  const bezel = w * 0.016;
  const frame = w * 0.008;
  const neckW = w * 0.15;
  const neckH = w * 0.15;
  return (
    <>
      <FloorShadow x={x} y={y + h / 2 + bezel + neckH + w * 0.02} w={w * 0.62} op={pose.op ?? 1} />
      <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: poseTransform(pose), opacity: pose.op ?? 1 }}>
        <div
          style={{
            position: "absolute",
            left: (w - neckW) / 2,
            top: h + bezel,
            width: neckW,
            height: neckH,
            background: "linear-gradient(90deg, #b9bfc9 0%, #e8ebf0 45%, #cdd2da 100%)",
            clipPath: "polygon(8% 0, 92% 0, 100% 100%, 0 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: (w - neckW * 2.1) / 2,
            top: h + bezel + neckH - 2,
            width: neckW * 2.1,
            height: w * 0.018,
            borderRadius: w * 0.006,
            background: "linear-gradient(180deg, #eef0f4 0%, #c3c8d1 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: -(bezel + frame),
            borderRadius: w * 0.014,
            background: "linear-gradient(160deg, #f1f3f6 0%, #c9ced6 100%)",
            boxShadow: "0 30px 70px rgba(25,35,70,0.18), 0 8px 20px rgba(25,35,70,0.12)",
          }}
        />
        <div style={{ position: "absolute", inset: -bezel, borderRadius: w * 0.009, background: "#0b0d12" }} />
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
          {children}
          {overlay}
        </div>
      </div>
    </>
  );
};
