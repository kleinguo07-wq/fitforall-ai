import { onMounted, reactive, ref } from "vue";

import * as demo from "@/preview/testerDemo";
import type { RunRecordBaseType, TesterConfig, TesterDetailConfig, TesterRowsConfig, Top5BaseType } from "../interface";
import { type Status, useResource } from "./useResource";
const PAGE_SIZE = 20;
const sample = async <T>(value: T) => {
  await new Promise(resolve => setTimeout(resolve, 250));
  return value;
};

export const useTesterReport = () => {
  const { resource: summary, load: loadSummary } = useResource<TesterConfig>(() => sample(demo.summary), {});
  const { resource: recent, load: loadRecent } = useResource<ReturnType<typeof demo.recentCount>>(() => sample(demo.recentCount()), []);
  const { resource: favourites, load: loadFavourites } = useResource<Top5BaseType[]>(() => sample(demo.favious), []);
  const { resource: runs, load: loadRuns } = useResource<RunRecordBaseType[]>(() => sample(demo.runList()), []);

  const itemId = ref<number>();
  const { resource: detail, load: loadDetail } = useResource<TesterDetailConfig | undefined, [number]>(id => sample(demo.itemDetail(id)), undefined);
  const selectItem = (id: number) => {
    itemId.value = id;
    loadDetail(id);
  };
  const { resource: items, load: requestItems } = useResource<typeof demo.itemList>(() => sample(demo.itemList), []);
  const loadItems = async () => {
    await requestItems();
    if (items.data.length) selectItem(items.data[0].id);
  };

  const sports = reactive({ status: "loading" as Status, rows: [] as TesterRowsConfig[], total: 0 });
  let pageNo = 1;
  let requesting = false;
  const loadMoreSports = async () => {
    if (requesting || (pageNo > 1 && sports.rows.length >= sports.total)) return;
    requesting = true;
    sports.status = "loading";
    try {
      const res = await sample(demo.sportList(pageNo, PAGE_SIZE));
      const rows: TesterRowsConfig[] = res?.rows ?? [];
      sports.rows.push(...rows);
      // 接口返回空页时以已有条数为准，避免反复请求
      sports.total = rows.length ? res.total : sports.rows.length;
      pageNo += 1;
      sports.status = "ready";
    } catch (error) {
      sports.status = "failed";
      console.warn("运动记录获取失败", error);
    } finally {
      requesting = false;
    }
  };

  onMounted(() => {
    loadSummary();
    loadRecent();
    loadFavourites();
    loadRuns();
    loadItems();
    loadMoreSports();
  });

  return { summary, loadSummary, recent, loadRecent, favourites, loadFavourites, runs, loadRuns, items, loadItems, itemId, selectItem, detail, sports, loadMoreSports };
};

export type TesterReport = ReturnType<typeof useTesterReport>;
