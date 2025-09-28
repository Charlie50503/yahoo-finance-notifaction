/**
 * 取得今天日期的 ISO 字符串
 */
export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}
