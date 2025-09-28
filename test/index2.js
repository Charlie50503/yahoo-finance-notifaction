// import syntax (recommended)
// require syntax (if your code base does not support imports)
const yahooFinance = require('yahoo-finance2').default; // NOTE the .default

const results = yahooFinance.search('SPY', {
    period1: "2023-01-01",
    interval: "1wk",
}).then((res)=>{
    console.log(res);
});
// const results = await yahooFinance.search('AAPL', { someOption: true, etc });