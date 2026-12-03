# 第 1 步 · 开工准备

**谁做**：用户装客户端，AI 检查环境 ｜ **耗时**：约 15 分钟（含下载）｜ **前置**：无

## 目标

一个干净的工作目录，两个客户端就位，后面所有操作都在这个目录里发生。

## 操作

### 用户做

1. **确认工作目录**。在 WorkBuddy 输入框左下角点「选择工作空间」，选一个专门放猫谱的空文件夹，例如 `D:\maopu`。路径只用英文和数字，不要中文、空格、括号——npm 和 cpt 遇到这种路径都会报错。
2. **装微信开发者工具**：打开 [developers.weixin.qq.com 下载页](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)，下稳定版，装完先别打开。
3. **装 Node.js 18**：打开 [nodejs.org 下载页](https://nodejs.org/zh-cn/download)，选 18 LTS。安装向导里 **Add to PATH** 那一项必须勾上（默认就勾着，别取消），装完重启电脑。

![Node.js 安装向导里 Add to PATH 的位置](../assets/images/node-path.png)

### AI 做

装完后逐项检查，把结果告诉用户：

```bash
node -v          # 应为 v18.x
npm -v
pwd              # 确认在工作目录
ls -A            # 应该是空的，或只有隐藏文件
```

再确认微信开发者工具存在（Windows 常见路径 `C:\Program Files (x86)\Tencent\微信web开发者工具`，macOS 在 `/Applications/wechatwebdevtools.app`）。找不到就提醒用户装，不要自己去找破解版。

目录里如果已经有旧代码，问清楚是不是要覆盖；不要直接删。

## 完成标准

- [ ] 工作目录已选中，路径纯英文、无空格
- [ ] `node -v` 输出 `v18.x`
- [ ] 微信开发者工具已安装
- [ ] 电脑已重启（装完 Node.js 必须重启，否则新 PATH 不生效）
- [ ] `progress.md` 已创建，当前步骤记为 01

## 卡住了

- `node` 命令找不到 → Node.js 没勾 Add to PATH，卸载重装，重装后重启。
- 目录里能看到 `zhongdamaopu-main` 之类的旧文件夹 → 是之前下载的 master 包，让用户确认后清掉，代码在第 6 步重新下正式版。
- 用户坚持用中文路径 → 说明会因为 npm/cpt 报错，建议换 `D:\maopu`；用户仍坚持就先继续，出错时按路径问题排查。
