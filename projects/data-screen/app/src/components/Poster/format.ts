import { fomatScoreUnit } from "@/utils/formatTime";

import { ceil, round } from "lodash-es";

export const groupDigits = (value?: number | string | null) => {
  if (value === undefined || value === null || value === "") return "--";
  const [integer, decimal] = String(value).split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimal ? `${grouped}.${decimal}` : grouped;
};

/** 副指标到十万改用“万”、上千不留小数，保证远处能看清的字号，不靠缩小数字硬塞 */
export const compact = (value: number | undefined, unit: string) => {
  if (value === undefined || value === null) return { value: "--", unit };
  if (value >= 100000) return { value: groupDigits(round(value / 10000, 1)), unit: `万${unit}` };
  return { value: groupDigits(value >= 1000 ? Math.round(value) : value), unit };
};

/** 接口时长单位为秒，大屏统一显示分钟 */
export const toMinutes = (seconds?: number) => (seconds ? Math.round(seconds / 60) : undefined);

export const runMinutes = (seconds: number) => ceil(seconds / 60, 1);

/** “1分钟20秒”“87次” 这类成绩拆成数字和单位，分别排版 */
export const splitScore = (text: string) => {
  const parts = [...text.matchAll(/([\d.]+)([^\d.]*)/g)].map(([, value, unit]) => ({ value, unit }));
  return parts.length ? parts : [{ value: text || "--", unit: "" }];
};

export const scoreParts = (score: number, unit: string, itemId: number | string = 0) => splitScore(String(fomatScoreUnit(itemId, round(score, 2), unit, "zh")));

export const runDistance = (meters: number | string, digits = 1) => {
  const value = Number(meters);
  return value < 1000 ? { value: String(value), unit: "米" } : { value: String(round(value / 1000, digits)), unit: "千米" };
};

/** 接口日期已是北京时间字符串，直接截取，避免被设备时区二次换算 */
export const zhDate = (date: string) => {
  const [, month, day] = date.slice(0, 10).split("-");
  return `${Number(month)}月${Number(day)}日`;
};

export const zhDateTime = (datetime: string) => `${zhDate(datetime)} ${datetime.slice(11, 16)}`;

/** 跑圈日期可能只有月日，没有年份时原样显示 */
export const zhDateLoose = (date: string) => (/^\d{4}-\d{2}-\d{2}/.test(date) ? zhDate(date) : date);
