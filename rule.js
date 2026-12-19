// 所有入口共用这一份判定规则。传入表单原文，保留空白与零的区别。
function evaluateOrders(dayText, recentText, priorText) {
  const inputs = [dayText, recentText, priorText];
  if (inputs.some(value => typeof value !== "string" || !/^[0-9]{1,9}$/.test(value.trim()))) {
    return { status: "invalid", reason: "请在每一栏填写 0 到 999999999 的整数。" };
  }
  const [day, recent, prior] = inputs.map(Number);
  if (day > recent) {
    return { status: "invalid", reason: "最近 30 天包含昨日，合计不能小于昨日订单。" };
  }
  if (prior === 0) {
    return { status: "review", reason: "前期订单为零，无法计算增长率，请单独复核。" };
  }

  const dayPass = day >= 100;
  // 用整数按 0.01 个百分点四舍五入，避免浮点误差影响末位为 5 的情况。
  const delta = recent - prior;
  const magnitude = Math.floor((Math.abs(delta) * 20000 + prior) / (2 * prior));
  const growthBps = Math.sign(delta) * magnitude;
  const growth = (growthBps / 100).toFixed(2);
  const growthPass = growthBps >= 2700;
  const reasons = [];
  if (!dayPass) reasons.push("昨日订单未达到 100 单");
  if (!growthPass) reasons.push("增长率低于 27% 的入选下限");
  return {
    status: dayPass && growthPass ? "pass" : "reject",
    reason: reasons.join("，") || "两项均符合入选条件。",
    growth, dayPass, growthPass
  };
}

if (typeof module !== "undefined") module.exports = { evaluateOrders };
