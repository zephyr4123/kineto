import type { Asset } from "../components/core";

/** 十六支影片，次序与 vAll 里的格子一致；时长取自成片 */
export const FILMS = [
  { title: "Kineto 宣传片", time: "0:56", covers: ["coverKineto"] },
  { title: "Snug 宣传片", time: "1:34", covers: ["coverPromo"] },
  { title: "三屏实录", time: "1:42", covers: ["coverDemo"] },
  { title: "向日葵版", time: "0:53", covers: ["coverSunlogin"] },
  { title: "连连控版", time: "1:14", covers: ["coverAsk"] },
  { title: "ToDesk 版", time: "1:29", covers: ["coverTodesk"] },
  { title: "2000 Star", time: "2:01", covers: ["cover2k"] },
  { title: "Speakmore 宣传片 · 一", time: "1:28", covers: ["coverSpeak1"] },
  { title: "Speakmore 宣传片 · 二", time: "1:43", covers: ["coverSpeak2"] },
  { title: "Speakmore 宣传片 · 三", time: "1:56", covers: ["coverSpeak3"] },
  { title: "Speakmore 宣传片 · 四", time: "1:54", covers: ["coverSpeak4"] },
  { title: "Vidoc 宣传片", time: "2:04", covers: ["coverVidoc"] },
  { title: "紫禁城", time: "0:45", covers: ["coverZjcA", "coverZjcB"] },
  { title: "战地 1", time: "0:55", covers: ["coverZhandiA", "coverZhandiB"] },
  { title: "大远征", time: "0:11", covers: ["coverDyzA", "coverDyzB"] },
  { title: "冰与熔", time: "0:21", covers: ["coverByrA", "coverByrB"] },
] as const satisfies readonly { title: string; time: string; covers: readonly Asset[] }[];
