// 所有入口共用这一份判定规则。传入表单原文，保留空白与零的区别。
function evaluateOrders(dayText, recentText, priorText, unit = "orders") {
  const inputs = [dayText, recentText, priorText];
  if (inputs.some(value => typeof value !== "string" || !/^[0-9]{1,9}$/.test(value.trim()))) {
    return { status: "invalid", reason: "请在每一栏填写 0 到 999999999 的整数。" };
  }
  const [day, recent, prior] = inputs.map(Number);
  if (day > recent) {
    return { status: "invalid", reason: "最近 30 天包含昨日，合计不能小于昨日数量。" };
  }
  if (prior === 0) {
    return { status: "review", reason: "前期为零，无法计算增长率，请单独复核。" };
  }

  const dayPass = day >= 100;
  // 用整数按 0.01 个百分点四舍五入，避免浮点误差影响末位为 5 的情况。
  const delta = recent - prior;
  const magnitude = Math.floor((Math.abs(delta) * 20000 + prior) / (2 * prior));
  const growthBps = Math.sign(delta) * magnitude;
  const growth = (growthBps / 100).toFixed(2);
  const growthPass = growthBps >= 2700;
  if (unit === "units") {
    const potential = dayPass && growthPass;
    return {
      status: potential ? "potential" : "reject",
      reason: "仅有销售件数，订单数未知，置信度较低。" +
        (potential ? "件数达到初筛门槛，需核实订单数。" : "件数未达到初筛门槛。"),
      growth, dayPass, growthPass
    };
  }
  const assumption = unit === "unknown" ? "单位未知，按订单数估算。" : "";
  const reasons = [];
  if (!dayPass) reasons.push("昨日订单未达到 100 单");
  if (!growthPass) reasons.push("增长率低于 27% 的入选下限");
  return {
    status: dayPass && growthPass ? "pass" : "reject",
    reason: assumption + (reasons.join("，") || "两项均符合入选条件。"),
    growth, dayPass, growthPass
  };
}

if (typeof module !== "undefined") module.exports = { evaluateOrders };
