/**
 * 計算股票的 KDJ 指標
 * @param highPrices - 歷史最高價陣列
 * @param lowPrices - 歷史最低價陣列
 * @param closePrices - 歷史收盤價陣列
 * @param periodDays - 計算 RSV 的週期,預設為9天
 * @param kPeriod - 計算K值的週期,預設為3天
 * @param dPeriod - 計算D值的週期,預設為3天
 * @returns 包含K值、D值和J值陣列的物件
 */
export interface CalculateKDJInput {
  highPrices: number[];
  lowPrices: number[];
  closePrices: number[];
  periodDays: number;
  kPeriod: number;
  dPeriod: number;
}

export function calculateKDJ(input: CalculateKDJInput) {
  // 原始隨機值 (Raw Stochastic Value)
  const rawStochasticValues: number[] = [];
  // K值序列
  const kValues: number[] = [];
  // D值序列
  const dValues: number[] = [];
  // J值序列
  const jValues: number[] = [];

  // 計算 RSV (Raw Stochastic Value)
  // RSV = (當日收盤價 - N日內最低價) / (N日內最高價 - N日內最低價) × 100
  for (let i = input.periodDays - 1; i < input.closePrices.length; i++) {
    // 取得週期內最高價
    const periodHighest = Math.max(
      ...input.highPrices.slice(i - input.periodDays + 1, i + 1)
    );
    // 取得週期內最低價
    const periodLowest = Math.min(
      ...input.lowPrices.slice(i - input.periodDays + 1, i + 1)
    );
    // 計算RSV值
    const currentRSV =
      ((input.closePrices[i] - periodLowest) / (periodHighest - periodLowest)) *
      100;
    rawStochasticValues.push(currentRSV);
  }

  // 計算K值
  // K = 2/3 × 前一日K值 + 1/3 × 當日RSV
  kValues[0] = rawStochasticValues[0];
  for (let i = 1; i < rawStochasticValues.length; i++) {
    kValues[i] = (2 / 3) * kValues[i - 1] + (1 / 3) * rawStochasticValues[i];
  }

  // 計算D值
  // D = 2/3 × 前一日D值 + 1/3 × 當日K值
  dValues[0] = kValues[0];
  for (let i = 1; i < kValues.length; i++) {
    dValues[i] = (2 / 3) * dValues[i - 1] + (1 / 3) * kValues[i];
  }

  // 計算J值
  // J = 3 × K值 - 2 × D值
  for (let i = 0; i < kValues.length; i++) {
    jValues[i] = 3 * kValues[i] - 2 * dValues[i];
  }

  // 回傳結果
  return {
    kValues,
    dValues,
    jValues,
  };
}
