#!/usr/bin/env node
// 用系统默认浏览器打开网址。
// 聊天里的可点链接会被客户端丢进内置浏览器（独立 profile，没有用户的登录态），
// 所以控制台、后台这类要登录的页面一律走这里打开。
//
// 用法: node open-url.mjs <url> [url ...]
// 退出码: 0 全部打开成功, 1 有失败, 2 参数不对
import { spawnSync } from "node:child_process";

const urls = process.argv.slice(2).filter(Boolean);
if (!urls.length) {
  console.error("用法: node open-url.mjs <url> [url ...]");
  process.exit(2);
}

// Windows 下 cmd 会把未加引号的 & 当成命令分隔符，所以整条命令交给 verbatim 模式原样拼，
// 自己带好引号（start 的第一个引号参数是窗口标题，留空）。
const opener = (url) => {
  if (process.platform === "win32") {
    return {
      cmd: "cmd.exe",
      args: ["/d", "/s", "/c", `start "" "${url}"`],
      opts: { windowsVerbatimArguments: true },
    };
  }
  if (process.platform === "darwin") return { cmd: "open", args: [url], opts: {} };
  return { cmd: "xdg-open", args: [url], opts: {} };
};

let failed = 0;
for (const url of urls) {
  if (!/^https?:\/\//i.test(url)) {
    console.error(`跳过: ${url} 不是 http/https 地址`);
    failed++;
    continue;
  }
  const { cmd, args, opts } = opener(url);
  const r = spawnSync(cmd, args, { stdio: "ignore", windowsHide: true, timeout: 15000, ...opts });
  if (r.error || r.status !== 0) {
    console.error(`打开失败: ${url}${r.error ? ` → ${r.error.message}` : ""}`);
    failed++;
    continue;
  }
  console.log(`已在默认浏览器打开: ${url}`);
}
process.exit(failed ? 1 : 0);
