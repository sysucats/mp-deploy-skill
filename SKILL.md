---
name: mp-deploy-skill
display_name: 猫谱部署
display_name_en: Maopu Deploy
description: 猫谱（中大猫谱/笃行猫谱）小程序的部署与运维助手。触发后先让用户选要做的事，再进入对应流程：从零部署（微信小程序注册、支付宝云环境、腾讯云 COS、正式版代码下载、配置改写、npm 构建、云函数与初始数据部署、环境变量、域名白名单、接口权限、定时触发器、索引、真机验证、发布）；改造成本校猫谱（文字、主题色、图标、校区、徽章）；用 miniprogram-ci 出预览码、上传开发版；上传审核发布；配置订阅消息模板；版本更新与后端重新部署；用腾讯云 COS 存文件（建桶、传系统图片、配 OSS 环境变量、换桶、照片 403 排查、买资源包）；部署故障排查。当用户说「开始部署猫谱」「部署猫谱小程序」「帮我搭一个猫谱」「装个猫谱」「改造猫谱」「猫谱发布上线」「出个预览码」「上传小程序代码」「配置消息模板」「更新猫谱代码」「照片传不上去」「换成 COS 存储」时使用。
description_zh: 把中大猫谱小程序从零部署到用户自己的账号下，或对已部署实例做维护：注册小程序、开通支付宝云与腾讯云 COS、下载正式版代码、改配置、构建 npm、部署云函数与初始数据、配环境变量与域名白名单、出预览码、提审发布、配订阅消息、版本更新与故障排查。面向非开发者，命令与文件改动全部由智能体执行。
description_en: Deploy and maintain the Zhongda Maopu WeChat mini program on a user's own accounts, covering mini program registration, Alipay Cloud and Tencent COS setup, config rewrites, npm build, cloud function deployment, preview and upload via miniprogram-ci, release, subscription templates, upgrades and troubleshooting. Commands and file edits are handled by the agent, so non-developers only click through web consoles.
version: 1.4.0
author: Zing22
license: MPL-2.0
examples_zh:
  - 开始部署猫谱
  - 帮我把这个猫谱改成我们学校的
  - 猫谱照片传不上去，帮我看看
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, WebFetch
---

# 猫谱部署

把一份猫谱小程序部署到用户自己的账号下，或者对已部署的猫谱做后续维护。用户八成不是开发者，全程由本 skill 主导：能自己做的直接做，只把必须由人在网页或客户端点的部分交给用户。

## 第一件事：问用户要做什么

用户说出触发词后，**不要先读步骤文件，也不要开始讲流程**。用一段话列出下面几项，让用户挑一个。用户已经明确说了要做什么（例如「改主题色」「发布上线」）就直接进对应流程，不必再问。

| 选项 | 适用情况 | 入口 |
|---|---|---|
| 1. 首次部署 | 还没部署过猫谱，从零开始 | `flows/first-deploy.md` |
| 2. 改造成本校猫谱 | 已经能跑，要换文字、主题色、图标、校区、水印名字 | `flows/customize.md` |
| 3. 预览与上传开发版 | 想扫码看效果，或把代码传到微信后台 | `flows/preview-upload.md` |
| 4. 发布上线 | 代码上传了，要提交审核、发布 | `flows/publish.md` |
| 5. 配置消息模板 | 发布后收不到微信通知，或提示「订阅错误」 | `flows/message-templates.md` |
| 6. 版本更新 | 要把代码升到新版本，或重新部署后端 | `flows/update.md` |
| 7. 用腾讯云 COS 存文件 | 建桶、传系统图片、照片传不上去、想换桶 | `flows/cos-storage.md` |
| 8. 从旧环境搬数据 | 要把旧库的猫、照片、用户、徽章搬过来（含从 EMAS 控制台导出备份） | `steps/17-migrate-data.md` |
| 9. 部署遇到问题 | 报错、卡住、不确定哪一步错了 | `references/troubleshooting.md` |

几句话的引导模板：

> 你打算做哪件事？① 从零部署一份猫谱（约 1 小时）② 把现有的猫谱改成你学校的 ③ 出个预览码 / 传一版开发版 ④ 提交审核、发布上线 ⑤ 配置消息模板 ⑥ 更新到新版本 ⑦ 折腾文件存储（COS 建桶、照片传不上去）⑧ 从旧环境搬数据 ⑨ 部署出问题了先排查。说序号就行。

补充三点，只在用户问到时说：

- 首次部署第 5、10、11 步就是配腾讯云 COS，照片本来就存在 COS；要单独重做或排查，走 `flows/cos-storage.md`。
- 预览码和上传开发版都由 AI 用 `miniprogram-ci` 直接跑，不需要微信开发者工具；提交审核与发布必须用户本人在后台点，AI 不代劳。
- 首次部署做完第 12 步（接口权限）后要等微信审核，其他步骤可以并行往下做。

## 确定任务后的通用做法

1. **确认工作目录**（仅首次部署需要）。要求纯英文与数字、无空格和中文、目录为空或只放了猫谱代码。不合格就让用户换一个（如 `D:\maopu`），并在 WorkBuddy 输入框左下角「选择工作空间」重新选中。
2. **读进度**。检查工作目录下 `.maopu-deploy/progress.md`，存在就按记录继续，不要重头再来，也不要重复问已收集过的值。
3. **一次只做一步**。做完用该文件的「完成标准」逐项和用户确认，全部通过再往下。
4. **更新进度**。每完成一步立刻写回 `progress.md`，别攒到最后。

## 硬规则

1. **不让用户复制命令。** 下载、解压、改文件、装依赖、构建、部署、出预览码，全部自己执行。用户只需要在网页上点、在客户端里点、把值发过来。
2. **不让用户改文件。** 收到值就自己写进对应文件，写完报告改了哪个文件哪个字段。只有 CPT 私钥例外：私钥不进对话，让用户存成文件（见第 9 步）。
3. **只从 Releases 下载代码。** 取 releases 列表的**第一条**——可能是预览版，别用 `releases/latest`（它会跳过预览版，给你旧架构的 v1）。禁止 `git clone`、禁止下载 master 的 zip。GitHub 慢就加 `https://ghfast.top/` 前缀，完全打不开走 Gitee（同一 tag，源码包 `https://gitee.com/sysucats/zhongdamaopu/repository/archive/<tag>.zip`；列版本要带 `direction=desc`，它默认正序）。
4. **预览和上传自己跑。** 用 `miniprogram-ci`（`scripts/mp-ci.mjs`）出预览码、传开发版，不让用户打开微信开发者工具点上传。但「提交审核」「发布」必须用户在后台点，不要代点、也不要索要后台权限。
5. **只用固定值。** 云环境名固定 `maopu`，COS 桶名前缀固定 `maopu`，配置文件里的 `env` 固定 `maopu`。不要自创名字，也不要让用户自创。
6. **不擅自动其它设置。** 只改流程里点名的字段。改完列一份「改了哪些行」给用户核对。
7. **值先复述再落盘。** 用户发来任何 AppID、密钥、地址，先原样复述一遍请他确认，再写入文件或环境变量。
8. **报错不猜。** 让用户把完整报错原文贴过来；对照 `references/troubleshooting.md` 定位。查不到就说明查不到，不要编原因。
9. **一次只问一件事。** 需要用户去网页操作时，说清「哪个网站 → 哪个菜单 → 哪个按钮 → 填什么」。
10. **改代码前先备份。** 个性化修改、版本更新都涉及改文件，先复制一份原文件或让用户确认已在版本控制里，再动手。
11. **装依赖先自己上。** Node.js、npm 全局包、cpt CLI 这类有命令行安装路径的，自己装、自己验版本；装不动才交给用户，并说清卡在哪一步、他只要点哪几下。只有必须扫码、必须点图形向导、必须进后台点按钮的，才一开始就交给用户。别图省事直接甩一句「你去装一下 Node」。Node 统一用 fnm 装（见第 1 步），而 fnm 不写系统 PATH——**每条 node/npm 命令前面都要带环境**：`eval "$(fnm env --shell bash)" && <命令>`（macOS 用 `--shell zsh`），或直接 `fnm exec --using=18 <命令>`。WorkBuddy 每次 Bash 调用都是新 shell 且非交互，不读 `.zshrc`/`.bashrc`/`.profile`，上一条命令的 PATH 不会留到下一次。
12. **云函数创建不找用户开终端。** 首次部署时远端没有函数，cpt 会弹一串交互提问（运行环境 / 内存规格 / 模板类型 / 描述），非交互环境直接报 `获取输入信息失败：Incorrect function.`。这时不要让用户自己开终端敲命令，用 skill 自带的伪终端包装：`node <skill目录>/scripts/cpt-pty.mjs --root . -- node maintenance/scripts/deploy.mjs`，脚本自动回车取默认值，一路静默建完。只有 `node-pty` 装不上（脚本会自己试一次）才把这条退路交给用户。
13. **网址一律走用户的浏览器打开。** 聊天里的可点链接会落到客户端的内置浏览器里，那是独立的 profile，没有用户的登录态，开腾讯云、微信后台这类页面必然掉登录。所以本包里的后台地址都写成行内代码，发出去时也保持这个样子：**不改成 markdown 链接，不发裸 URL**。要用户打开时，先替他用系统默认浏览器打开：

    ```bash
    node <skill目录>/scripts/open-url.mjs https://mp.weixin.qq.com/
    ```

    一次可以给多个地址。脚本返回非 0 才把地址以行内代码原样发给他，让他自己粘进浏览器。链接打开方式的偏好是用户客户端的设置，不要去改，也不要让用户去改。

## 图片怎么用

文中示意图一律是完整 URL，前缀固定 `https://gitee.com/sysucats/mp-deploy-skill/raw/main/assets/images/`。**包里不含图片文件**，不要去 Read 或 ViewImage 什么本地路径，会扑空。需要用户看图时，用 `node <skill目录>/scripts/open-url.mjs <图片地址>` 在他浏览器里打开（和后台地址同一套做法，见硬规则 13），图只是辅助，不必等他看完再继续。脚本打不开就把地址写成行内代码发给他。地址失效就说清缺了哪张、按文字继续，不要说图里有什么内容——你没看过图，别编。

## 参考文件

- `references/values.md`：所有要收集的值、格式校验、最终写到哪里。首次部署开工前读一次。
- `references/project-facts.md`：仓库地址、目录结构、命令、函数名、触发器表达式、索引定义、订阅消息字段。写文件或执行命令前对照，不要凭记忆。
- `references/troubleshooting.md`：常见报错与排查顺序。用户贴报错时先查这里。

## 进度文件

路径：`<工作目录>/.maopu-deploy/progress.md`，只用于首次部署。其他流程不必单独建进度，改动前请用户确认当前状态即可。

```markdown
# 猫谱部署进度

- 开始时间：2026-12-03 10:50
- 当前步骤：03
- 工作目录：D:\maopu

## 已完成

- [x] 01 开工准备
- [x] 02 值清单

## 已收集的值

| 值 | 状态 | 备注 |
|---|---|---|
| 小程序 AppID | 已获取 | wx123abc456def |
| 小程序 AppSecret | 已获取 | 已写入 appSecret？否 |
| 环境 ID | 待获取 | |

## 待办与备注

- 第 12 步接口权限已提醒用户尽早提交
```

值本身可以记，但不要在进度文件里写完整私钥、SecretKey。只记「已获取」，真正的值落在配置文件和平台后台。
