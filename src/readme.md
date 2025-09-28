
// 主要差異：

// 輸入數據需求不同

// Stochastic：需要高、低、收盤價
// StochasticRSI：只需要收盤價

// 敏感度

// Stochastic：對價格變動較敏感
// StochasticRSI：因為經過RSI平滑，對雜訊的抵抗力較強

// 使用場景

// Stochastic：適合短期交易，因為反應較快
// StochasticRSI：適合中期交易，因為訊號較穩定

// 計算複雜度

// Stochastic：計算較簡單
// StochasticRSI：需要先計算RSI，再計算隨機值，運算量較大

// 1. 計算 RSV (Raw Stochastic Value)
RSV = (收盤價 - N日內最低價) / (N日內最高價 - N日內最低價) × 100

// 2. 計算K值 (加入平滑因子)
K = 2/3 × 前一日K值 + 1/3 × 當日RSV

// 3. 計算D值 (加入平滑因子)
D = 2/3 × 前一日D值 + 1/3 × 當日K值

// 4. 計算J值
J = 3K - 2D
