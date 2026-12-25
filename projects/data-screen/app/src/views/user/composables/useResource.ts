import { reactive } from "vue";

export type Status = "loading" | "ready" | "failed";

/** 一个接口对应一份独立状态，某个接口失败不影响其他内容 */
export const useResource = <T, A extends unknown[] = []>(request: (...args: A) => Promise<unknown>, initial: T) => {
  const resource = reactive({ status: "loading" as Status, data: initial }) as { status: Status; data: T };
  let latest = 0;

  const load = async (...args: A) => {
    const current = ++latest;
    resource.status = "loading";
    try {
      const result = await request(...args);
      // 连续切换项目时，只采用最后一次请求的结果
      if (current !== latest) return;
      resource.data = (result ?? initial) as T;
      resource.status = "ready";
    } catch (error) {
      if (current !== latest) return;
      resource.status = "failed";
      console.warn("个人报告数据获取失败", error);
    }
  };

  return { resource, load };
};
