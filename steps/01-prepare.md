# 第 1 步 · 开工准备

**谁做**：AI 装依赖并验收，装不动才转用户 ｜ **耗时**：约 15 分钟（含下载）｜ **前置**：无

## 目标

一个干净的工作目录，两个客户端就位，后面所有操作都在这个目录里发生。

## 操作

### 1. 确认工作目录（用户做，一次）

在 WorkBuddy 输入框左下角点「选择工作空间」，选一个专门放猫谱的空文件夹，例如 `D:\maopu`。路径只用英文和数字，不要中文、空格、括号——npm 和 cpt 遇到这种路径都会报错。

用户不说，就按 `D:\maopu`（macOS 用 `~/maopu`）建议，别自己挑路径。

### 2. 装 Node.js 18（自己先装）

先看现有版本，已经是 `v18.x` 就直接跳过，别重复装：

```bash
node -v
```

不是 18 就自己装，别先问用户：

```bash
# Windows：winget 是 Win10 1809 以后自带
winget install --id OpenJS.NodeJS.18 -e --silent --accept-package-agreements --accept-source-agreements

# macOS：有 Homebrew 就走 brew
brew install node@18 && brew link --force node@18
```

装完在**新开的终端**里验收 `node -v`，应为 `v18.x`，再跑 `npm -v`。当前会话的 PATH 可能还是旧的，识别不到就重开终端或重启 WorkBuddy，一般不用重启电脑。

**什么时候转人工**（命中任一条就停手，别再硬试）：

- 没有 winget / brew，或者报源连接、权限错误
- 装完 `node -v` 还不是 18.x（机器上有 nvm、其他版本抢 PATH）
- 弹出 UAC 授权、用户不在旁边

转人工要说清三件事，不要只说「你去装一下 Node」：去 https://nodejs.org/zh-cn/download 选 **18 LTS**；安装向导里 **Add to PATH** 必须勾上；装完回来告诉我。装完用户可能仍需重启电脑才能让 PATH 生效。

![Node.js 安装向导里 Add to PATH 的位置](../assets/images/node-path.png)

### 3. 装微信开发者工具（自己下载，用户点几下）

这个没有可靠的静默安装参数，别去试 `/S` 之类参数，装出半残状态更麻烦。改成半自动：

1. 从 [下载页](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) 取 Windows 稳定版安装包地址，下载到工作目录以外的临时目录（别丢进猫谱目录）。
2. 用 `start <安装包路径>` 打开安装向导，让用户点「下一步」到底，中途不用改任何选项。
3. 装完先别打开，也先别登录——第 15 步真正要看编译结果时再扫码。

### 4. 验收（AI 做）

```bash
node -v                            # v18.x
npm -v
pwd                                # 在工作目录
ls -A                              # 空的，或只有隐藏文件
```

再确认微信开发者工具装上了：Windows 常见路径 `C:\Program Files (x86)\Tencent\微信web开发者工具`，macOS 在 `/Applications/wechatwebdevtools.app`。找不到说明上一步没装完，回到第 3 小节，不要自己去找破解版或绿色版。

目录里如果已经有旧代码，问清楚是不是要覆盖；不要直接删。

## 完成标准

- [ ] 工作目录已选中，路径纯英文、无空格
- [ ] `node -v` 输出 `v18.x`
- [ ] 微信开发者工具已安装
- [ ] `progress.md` 已创建，当前步骤记为 01，并记下 Node 是「已有 / winget 装 / 用户手动装」

记录安装方式，是因为后面 `node` 找不到时，要先分清楚是 PATH 没生效还是压根没装。

## 卡住了

- AI 装完 `node -v` 仍找不到 → 先重开终端；还不行查 `C:\Program Files\nodejs\node.exe` 是否存在，存在就是 PATH 没刷，让用户重启电脑。
- 机器上装了 nvm/nvm4w → 别和它抢，`nvm use 18` 或 `nvm install 18`，比装官方包干净。
- 用户坚持已经装过但版本不对 → 让他在终端跑 `node -v` 并把原样输出发来，不要替他猜。
- 目录里能看到 `zhongdamaopu-main` 之类的旧文件夹 → 是之前下载的 master 包，让用户确认后清掉，代码在第 6 步重新下正式版。
- 用户坚持用中文路径 → 说明会因为 npm/cpt 报错，建议换 `D:\maopu`；用户仍坚持就先继续，出错时按路径问题排查。
