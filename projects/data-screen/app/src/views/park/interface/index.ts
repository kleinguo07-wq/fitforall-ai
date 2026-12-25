export interface BaseType {
  name: string;
  count: number;
}
export interface exerciseTimeTopBaseType {
  name: string;
  duration: number;
}
export interface exerciseRecordBaseType {
  itemName: string;
  score: number;
  startTime: string;
  testerName: string;
  unit: string;
}
export interface exerciseRunRecordBaseType {
  testerName: string;
  score: string | number;
  startTime: string;
  duration: number;
}
export interface ExerciseTendencyBaseType {
  date: string;
  exerciseCount: number;
}
export interface dataOverviewBaseType {
  duration?: number;
  exerciseCount?: number;
  runningDistance?: number;
  sportsAttendance?: number;
  testerCount?: number;
}
export interface weatherBaseType {
  text?: string;
  temperature?: string;
  code?: string;
}
export interface ChartsData {
  exerciseTop: BaseType[];
  exerciseTimeTop: exerciseTimeTopBaseType[];
  exerciseRecord: exerciseRecordBaseType[];
  exerciseRunRecord: exerciseRunRecordBaseType[];
  dataOverview: dataOverviewBaseType;
  ExerciseTendency: ExerciseTendencyBaseType[];
  weather: weatherBaseType;
}
// export interface ChartsData {
//   bestScore: number;
//   bestEvalScore: number;
//   rank: number;
//   clazzRank: number;
//   gradeRank: number;
//   evalRates: BaseType[];
//   sportRecords: BaseType[];
// }
