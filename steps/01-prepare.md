# 第 1 步 · 开工准备

**谁做**：AI 装依赖并验收，装不动才转用户 ｜ **耗时**：约 15 分钟（含下载）｜ **前置**：无

## 目标

一个干净的工作目录，两个客户端就位，后面所有操作都在这个目录里发生。

## 操作

### 1. 确认工作目录（用户做，一次）

在 WorkBuddy 输入框左下角点「选择工作空间」，选一个专门放猫谱的空文件夹，例如 `D:\maopu`。路径只用英文和数字，不要中文、空格、括号——npm 和 cpt 遇到这种路径都会报错。

用户不说，就按 `D:\maopu`（macOS 用 `~/maopu`）建议，别自己挑路径。

### 2. 装 Node.js 18（用 fnm，自己先装）

先看现有版本，已经是 `v18.x` 就直接跳过，别重复装：

```bash
node -v
```

不是 18 就用 **fnm** 装。fnm 是 Node 官方的版本管理器，不往系统 PATH 里塞 node、不要管理员权限，也不会跟机器上已有的 Node/nvm 抢版本——后面每条命令都能明确指到 18。

**① 装 fnm 本体（分平台）**

```bash
# Windows：winget 是 Win10 1809 以后自带
winget install --id Schniz.fnm -e --accept-package-agreements --accept-source-agreements

# macOS：官方安装脚本，检测到 Homebrew 会自动走 brew install fnm
curl -o- https://fnm.vercel.app/install | bash
```

macOS 这个脚本会**顺手改 shell 配置**：往 `~/.zshrc`（bash 用户是 `~/.profile`）追加 `eval "$(fnm env --shell zsh)"`，末尾提示 `source` 一下。所以 macOS 装完刷新配置就认得 `fnm`；Windows 那边 winget 只写用户 PATH，已运行的进程读不到，当前 shell 可能要重开终端。

**② 装 Node 18 并设默认（两平台一样）**

```bash
fnm install 18
fnm default 18                     # install 只下载不激活，这句不能省
eval "$(fnm env --shell bash)"     # macOS zsh 用 --shell zsh

node -v    # v18.x（写作时是 v18.20.8）
npm -v     # 10.x
```

**fnm 有个必须知道的性质**：它不往系统 PATH 里写 node，只在你 `eval "$(fnm env …)"` 之后把版本临时注入当前 shell。所以：

- 新终端里 `node -v` 报 `command not found`，**不代表没装成**，缺的是那行 eval。
- WorkBuddy 每次 Bash 调用都是**全新 shell**，而且是**非交互**的，不读 `.zshrc` / `.profile` / `.bashrc`——所以即使 macOS 安装脚本已经帮你配好，AI 这边照样得自己带环境，别指望那份配置。

```bash
eval "$(fnm env --shell bash)" && npm install    # 每次带
fnm exec --using=18 npm install                  # 或交给 fnm 自己带
```

- `fnm` 这个命令本身找不到时（Windows 刚装完常见）用全路径绕：

```bash
"$LOCALAPPDATA/Microsoft/WinGet/Links/fnm.exe" install 18
```

- PowerShell 用 `fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression`。

**建议顺手固定版本**：工作目录放一个 `.node-version`，内容就是 `18`。注意只有 `--use-on-cd` 才有一进目录自动切换的效果，而 macOS 安装脚本默认写的是 `fnm env --shell zsh`（没带 `--use-on-cd`），想要自动切换就自己把那行补上。

```bash
echo 18 > .node-version
```

**什么时候转人工**（命中任一条就停手，别再硬试）：

- 没有 winget / brew，或安装脚本报网络、权限错误
- `fnm install 18` 下载中断、解压校验失败
- 装完 `fnm exec --using=18 node -v` 还不是 18.x

国内网络两条兜底：

```bash
# 安装脚本拉不下来（fnm.vercel.app 在国内经常被拦）→ 有 Homebrew 就直接装
brew install fnm        # 注意：这条路不会自动写 shell 配置，仍要自己 eval

# Node 包下载慢/断 → 换镜像
FNM_NODE_DIST_MIRROR=https://npmmirror.com/mirrors/node/ fnm install 18
```

真要放弃 fnm 让用户手动装，说清三件事，别只说「你去装一下 Node」：18 已不在 nodejs.org 首页推荐位，Windows 去 https://nodejs.org/dist/latest-v18.x/ 拿安装包，macOS 拿 `.pkg`；Windows 安装向导里 **Add to PATH 必须勾上**；装完回来告诉我。

![Node.js 安装向导里 Add to PATH 的位置](../assets/images/node-path.png)

### 3. 装微信开发者工具（可选，用来自己调试）

预览、上传都由 CI 跑，装不装不影响部署；只有用户想自己在电脑上看界面、断点调试时才需要。要装就按下面来，这个没有可靠的静默安装参数，别去试 `/S` 之类参数，装出半残状态更麻烦。改成半自动：

1. 从 [下载页](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) 取 Windows 稳定版安装包地址，下载到工作目录以外的临时目录（别丢进猫谱目录）。
2. 用 `start <安装包路径>` 打开安装向导，让用户点「下一步」到底，中途不用改任何选项。
3. 装完先别打开，也先别登录——用到的时候再扫码登录。

### 4. 验收（AI 做）

```bash
eval "$(fnm env --shell bash)"     # 或每条前面加 fnm exec --using=18
node -v                            # v18.x
npm -v                             # 10.x
pwd                                # 在工作目录
ls -A                              # 空的，或只有隐藏文件、.node-version
```

再确认微信开发者工具装上了：Windows 常见路径 `C:\Program Files (x86)\Tencent\微信web开发者工具`，macOS 在 `/Applications/wechatwebdevtools.app`。找不到说明上一步没装完，回到第 3 小节，不要自己去找破解版或绿色版。

目录里如果已经有旧代码，问清楚是不是要覆盖；不要直接删。

## 完成标准

- [ ] 工作目录已选中，路径纯英文、无空格
- [ ] `node -v` 输出 `v18.x`（装的是 fnm 那份，用 `fnm exec --using=18 node -v` 复核得到同样结果）
- [ ] （可选）微信开发者工具已安装，不需要就跳过
- [ ] `progress.md` 已创建，当前步骤记为 01，并记下 Node 是「已有 / fnm 装 / 用户手动装」

记录安装方式，是因为后面 `node` 找不到时，要先分清楚是 fnm 的 eval 没带上、PATH 没生效，还是压根没装。

## 卡住了

- `node -v` 找不到 → 九成是没带 fnm 的环境，不是没装。先 `fnm exec --using=18 node -v` 复核；通了就把 `eval "$(fnm env --shell bash)"` 补到命令前面，别急着让用户重装。
- `fnm` 本身找不到 → Windows 用全路径 `"$LOCALAPPDATA/Microsoft/WinGet/Links/fnm.exe"` 或重开终端；macOS 先 `source ~/.zshrc`（bash 是 `~/.profile`），配置里没那段就手动补 `eval "$(fnm env --shell zsh)"`。
- `fnm install 18` 卡住或超时 → Node 官方包在境外，换镜像重试：`FNM_NODE_DIST_MIRROR=https://npmmirror.com/mirrors/node/ fnm install 18`。
- `curl -o- https://fnm.vercel.app/install | bash` 报连接失败/502 → 国内常被拦。macOS 有 Homebrew 就 `brew install fnm`，然后自己往 `~/.zshrc` 加 `eval "$(fnm env --shell zsh)"`；没有 brew 就转人工装官方 `.pkg`，别反复重试。
- 机器上装了 nvm/nvm4w 或另一个 Node → 别去动它，也不用卸。fnm 自带版本隔离，`fnm exec --using=18` 就是 18；`progress.md` 里写清楚实际用的是哪份。
- 用户嫌每次要 eval 麻烦 → 把 `eval "$(fnm env --use-on-cd --shell bash)"` 写进 `~/.bashrc`（macOS zsh 写进 `~/.zshrc`，PowerShell 写 `$PROFILE`），或干脆装官方安装包把 PATH 写死；两条路都行，别为此重装一整天。
- 用户坚持已经装过但版本不对 → 让他在终端跑 `node -v` 并把原样输出发来，不要替他猜。
- 目录里能看到 `zhongdamaopu-main` 之类的旧文件夹 → 是之前下载的 master 包，让用户确认后清掉，代码在第 6 步重新下正式版。
- 用户坚持用中文路径 → 说明会因为 npm/cpt 报错，建议换 `D:\maopu`；用户仍坚持就先继续，出错时按路径问题排查。
