import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

const DAY = "YYYY-MM-DD";
const TIME = "YYYY-MM-DD HH:mm:ss";
const today = () => dayjs().tz("Asia/Shanghai");

const items = [
  { id: 1, name: "跳绳", unit: "次", scores: [96, 104, 101, 118, 126, 122, 139, 148], duration: 3480, rank: 3 },
  { id: 2, name: "开合跳", unit: "次", scores: [38, 42, 45, 41, 50, 54], duration: 1260, rank: 12 },
  { id: 4, name: "平板支撑", unit: "秒", scores: [48, 55, 62, 60, 75, 90], duration: 415, rank: 8 },
  { id: 5, name: "深蹲", unit: "次", scores: [22, 25, 28, 27, 31], duration: 940, rank: 21 },
  { id: 6, name: "仰卧起坐", unit: "次", scores: [26, 24, 30, 33], duration: 240, rank: 17 },
  { id: 7, name: "高抬腿", unit: "次", scores: [60, 72, 70, 84], duration: 360, rank: 9 }
];

export const summary = { testerId: 1, name: "周予安", avatar: "", gender: "F", gradeName: "社区", clazzName: "晨练组", exerciseCount: 86, duration: 15480, runningDistance: 42600 };

export const recentCount = () =>
  [3, 5, 2, 6, 0, 4, 8, 5, 7, 9].map((exerciseCount, i) => ({
    date: today()
      .subtract(9 - i, "day")
      .format(DAY),
    exerciseCount
  }));

export const favious = [
  { name: "跳绳", count: 28 },
  { name: "开合跳", count: 21 },
  { name: "平板支撑", count: 16 },
  { name: "深蹲", count: 12 },
  { name: "高抬腿", count: 9 }
];

export const runList = () =>
  Array.from({ length: 11 }, (_, i) => ({
    date: today()
      .subtract(i * 3, "day")
      .format(DAY),
    duration: 760 + ((i * 97) % 420),
    score: 1600 + ((i * 370) % 1900)
  }));

export const itemList = items.map(({ id, name }) => ({ id, name }));

export const itemDetail = (itemId: number) => {
  const { scores, unit, duration, rank } = items.find(item => item.id === itemId) ?? items[0];
  return {
    score: Math.max(...scores),
    unit,
    duration,
    rank,
    tendencyList: scores.map((score, i) => ({
      score,
      date: today()
        .subtract((scores.length - 1 - i) * 4, "day")
        .format(DAY)
    }))
  };
};

const sports = () =>
  Array.from({ length: 47 }, (_, i) => {
    const item = items[(i * 5 + 2) % items.length];
    return {
      itemId: item.id,
      itemName: item.name,
      unit: item.unit,
      score: item.scores[item.scores.length - 1 - (i % 4)],
      startTime: today()
        .subtract(i * 17 + 1, "hour")
        .format(TIME)
    };
  });

export const sportList = (pageNo: number, pageSize: number) => {
  const rows = sports();
  return { rows: rows.slice((pageNo - 1) * pageSize, pageNo * pageSize), total: rows.length };
};
