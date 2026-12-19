const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluateOrders } = require("../site/rule.js");

const cases = [
  ["A 两项刚超过", "101", "1301", "1000", "pass"],
  ["B 日单刚好等于门槛", "100", "1301", "1000", "pass"],
  ["C 增长刚好等于目标", "101", "1300", "1000", "pass"],
  ["两项刚好达到下限", "100", "1270", "1000", "pass"],
  ["仅日单差一单", "99", "1300", "1000", "reject"],
  ["仅本期差一单", "100", "1269", "1000", "reject"],
  ["增长略低于目标仍入选", "100", "129999", "100000", "pass"],
  ["本期比目标少两单", "100", "129998", "100000", "pass"],
  ["增长 28% 在容差内", "100", "1280", "1000", "pass"],
  ["日单不适用容差", "99", "1270", "1000", "reject"],
  ["D 前期为零", "101", "1301", "0", "review"],
  ["E 不能把空白当作零", "101", "1301", "", "invalid"],
  ["F 不接受负数", "-1", "1301", "1000", "invalid"],
  ["G 不接受小数", "101", "1301.5", "1000", "invalid"],
  ["H 昨日超过本期合计", "101", "90", "50", "invalid"],
  ["I 增长为负", "101", "700", "1000", "reject"],
  ["J 四舍五入显示为 30% 但实际超过", "101", "130001", "100000", "pass"],
  ["K 不接受科学计数法", "1e3", "1301", "1000", "invalid"],
  ["L 不接受十位数", "101", "1000000000", "1000", "invalid"],
  ["M 两项都不达标", "99", "800", "1000", "reject"],
  ["N 前期有值而本期为零", "0", "0", "500", "reject"]
];
for (const [name, day, recent, prior, expected] of cases) {
  test(name, () => assert.equal(evaluateOrders(day, recent, prior).status, expected));
}

for (const [recent, growth, status] of [
  ["126994", "26.99", "reject"],
  ["126995", "27.00", "pass"],
  ["126999", "27.00", "pass"],
  ["127000", "27.00", "pass"],
  ["127001", "27.00", "pass"],
  ["130001", "30.00", "pass"],
  ["99995", "-0.01", "reject"]
]) {
  test("本期 " + recent + " 按显示值 " + growth + "% 判定", () => {
    const result = evaluateOrders("100", recent, "100000");
    assert.equal(result.growth, growth);
    assert.equal(result.status, status);
  });
}

test("仅有销售件数时提示低置信度潜在机会，不确认订单达标", () => {
  const result = evaluateOrders("150", "4500", "3000", "units");
  assert.equal(result.status, "potential");
  assert.equal(result.growth, "50.00");
  assert.match(result.reason, /件数/);
  assert.match(result.reason, /订单数未知/);
  assert.match(result.reason, /置信度较低/);
});

test("单位未知时按订单数估算并标明假设", () => {
  for (const day of ["150", "99"]) {
    const result = evaluateOrders(day, "4500", "3000", "unknown");
    assert.equal(result.status, day === "150" ? "pass" : "reject");
    assert.match(result.reason, /单位未知，按订单数估算/);
  }
});

test("切换口径仍保留数据校验和前期为零的复核规则", () => {
  for (const unit of ["units", "unknown"]) {
    assert.equal(evaluateOrders("150", "4500", "", unit).status, "invalid");
    assert.equal(evaluateOrders("150", "4500", "0", unit).status, "review");
  }
});
