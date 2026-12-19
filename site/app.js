const form = document.querySelector("form");
const field = id => document.getElementById(id);
const titles = { pass: "入选", reject: "未入选", review: "待复核", invalid: "数据有误" };

function showResult(title, reason, day = "—", growth = "—") {
  field("status").textContent = title;
  field("reason").textContent = reason;
  field("dayResult").textContent = day;
  field("growthResult").textContent = growth;
}

form.addEventListener("input", () => {
  showResult("等待核对", "数据已修改，请重新核对。");
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const day = field("day").value;
  const result = evaluateOrders(day, field("recent").value, field("prior").value);
  if (result.growth === undefined) {
    showResult(titles[result.status], result.reason);
    return;
  }
  const dayLabel = Number(day) + " 单 · " + (result.dayPass ? "通过" : "未通过");
  const growthLabel = result.growth + "% · " + (result.growthPass ? "通过" : "未通过");
  showResult(titles[result.status], result.reason, dayLabel, growthLabel);
});
