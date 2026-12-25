import type { ChartsData } from "@/views/park/interface";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

const items = ["跳绳", "开合跳", "仰卧起坐", "高抬腿", "深蹲", "波比跳", "平板支撑", "开合蹲", "登山跑", "拉伸"];
const names = ["林晓", "周予安", "陈可", "赵一诺", "孙琪"];

export const demoParkData = (): ChartsData => {
  const now = dayjs().tz("Asia/Shanghai");
  const hoursAgo = (n: number) => now.subtract(n, "hour").format("YYYY-MM-DD HH:mm:ss");
  return {
    weather: { code: "0", temperature: "25", text: "晴转多云" },
    dataOverview: { testerCount: 1286, exerciseCount: 9420, sportsAttendance: 18650, duration: 428400, runningDistance: 3126 },
    exerciseTop: items.map((name, i) => ({ name, count: 860 - i * 62 })),
    exerciseTimeTop: items.map((name, i) => ({ name, duration: 18600 - i * 1280 })),
    exerciseRecord: names.map((testerName, i) => ({ testerName, itemName: items[i], score: 80 + i * 7, unit: "次", startTime: hoursAgo(i) })),
    exerciseRunRecord: names.map((testerName, i) => ({ testerName, startTime: hoursAgo(i + 1), duration: 720 + i * 45, score: 1800 + i * 220 })),
    ExerciseTendency: Array.from({ length: 14 }, (_, i) => ({ date: now.subtract(13 - i, "day").format("YYYY-MM-DD"), exerciseCount: 420 + ((i * 37) % 180) }))
  };
};
