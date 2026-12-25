import dayjs from "dayjs";
type FormatType = "month" | "week" | "day";
/**
 * 获取最近的日期范围
 * @param {number} time
 * @param {string} type
 */
export const getRecentTime = (time: number, type: FormatType) => {
  const now = dayjs();
  const start = now.startOf("day").subtract(time, type).format("YYYY-MM-DD HH:mm:ss");
  const end = now.format("YYYY-MM-DD HH:mm:ss");
  return { start, end };
};

export const fomatScoreUnit = (itemId: number | string, score: number, unit: string, locale: string = "zh") => {
  if (itemId == 3) {
    return score + (unit ? unit : "秒");
  }
  if (unit === "秒" && itemId != 3) {
    return formatTimeToDMS(score, locale);
  } else {
    return score / 1 + (unit ? unit : "个");
  }
};
/**
 * 格式化时间
 * @param {number} time seconds
 */
export const formatTimeToDMS = (time: number, locale: string = "zh", isObj = false) => {
  if (!time) return "";
  const lang: any = {
    zh: {
      h: "小时",
      m: "分钟",
      s: "秒"
    },
    en: {
      h: ":",
      m: "'",
      s: "''"
    }
  };
  let hours = Math.floor(time / 3600);
  let minutes = Math.floor((time % 3600) / 60);
  let seconds = Math.floor(time % 60);

  // 补零
  let fixHours = String(hours) + lang[locale].h;
  let fixMinutes = String(minutes) + lang[locale].m;
  let fixSeconds = String(seconds) + lang[locale].s;
  if (time > 3600) {
    if (isObj) {
      return {
        hours,
        minutes,
        seconds
      };
    } else {
      return fixHours + fixMinutes + fixSeconds;
    }
  }
  if (time < 3600 && time >= 60) {
    if (isObj) {
      return {
        minutes,
        seconds
      };
    } else {
      return fixMinutes + fixSeconds;
    }
  }
  if (time < 60) {
    if (isObj) {
      return {
        seconds
      };
    } else {
      return fixSeconds;
    }
  }
  return "";
};
