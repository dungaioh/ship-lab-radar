const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
const files = ["index.html", "style.css", "rule.js", "app.js"];
const sha = process.env.GITHUB_SHA;
const version = /^[0-9a-f]{40}$/.test(sha || "") ? sha.slice(0, 8) : "本地构建";
const contents = {};
for (const name of files) {
  const body = fs.readFileSync(path.join(root, "site", name), "utf8");
  if (name.endsWith(".js")) new vm.Script(body, { filename: name });
  if (name !== "index.html" && !contents["index.html"].includes("./" + name)) {
    throw new Error("页面缺少引用 " + name);
  }
  contents[name] = body;
}
if (!contents["index.html"].includes("本地练习版")) throw new Error("缺少版本标记");
contents["index.html"] = contents["index.html"].replace("本地练习版", version);
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output);
for (const name of files) fs.writeFileSync(path.join(output, name), contents[name]);
console.log("已生成 dist 目录，版本 " + version);
