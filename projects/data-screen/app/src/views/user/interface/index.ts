export interface TesterConfig {
  name?: string;
  avatar?: string;
  gender?: string;
  gradeName?: string;
  clazzName?: string;
  exerciseCount?: number;
  /** 秒 */
  duration?: number;
  /** 米 */
  runningDistance?: number;
}
export interface Top5BaseType {
  name: string;
  count: number;
}
export interface RunRecordBaseType {
  date: string;
  /** 米 */
  score: number;
  /** 秒 */
  duration: number;
}
export interface TendencyListType {
  date: string;
  score: number;
}
export interface TesterRowsConfig {
  itemId: number;
  itemName: string;
  unit: string;
  score: number;
  startTime: string;
}
export interface TesterDetailConfig {
  score: number;
  /** 秒 */
  duration: number;
  rank: number;
  unit: string;
  tendencyList?: TendencyListType[];
}
