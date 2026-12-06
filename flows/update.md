# 流程 · 版本更新

**谁做**：AI 下载、比对、部署，用户确认备份与发版 ｜ **耗时**：30 分钟

**前置**：手上有一份跑得正常的猫谱，工作目录里有完整的 `miniprogram/`、`functionsCloud/`、`package.json`。

## 几条不能省的规矩

1. **只从 Releases 下发布版**，不要 `git clone`，也不要下 master 的 zip。master 是开发分支，随时可能跑不起来。
2. **先备份，再动手**。备份没做完不要覆盖任何文件。
3. **配置文件不覆盖**。新包里带的是模板值，直接盖会把用户的桶名、AppSecret、文案全冲掉。

## 1. 备份

**AI 做**：把当前工作目录整个打成一个压缩包，放在上一级目录，命名带日期，例如 `maopu-backup-2026-12-03.zip`。打包时排除 `node_modules`、`miniprogram_npm`、`dist`，能小很多，恢复时重新装依赖即可。

如果用户的目录在 git 里，`git tag` 打一个标记也行，二选一。

## 2. 取新版本

**AI 做**：

1. 打开 <https://github.com/sysucats/zhongdamaopu/releases>，**从上往下看第一条**，记下 tag。别用 `releases/latest`，它跳过预览版，而这个仓库的最新版常常就是预览版。
2. 下载该版本的 Source code(zip)，解压到临时目录，不要直接解压到工作目录。
3. 读 Release 说明，看有没有「新增环境变量」「新增索引」「需要重新部署」这类提示，逐条记下来待会儿照做。

下载慢就加 `https://ghfast.top/` 前缀；GitHub 完全打不开就走 Gitee 的发行版（<https://gitee.com/sysucats/zhongdamaopu/releases>，同步到同一个 tag），源码包地址是 `https://gitee.com/sysucats/zhongdamaopu/repository/archive/<tag>.zip`。

如果这次要跨大版本（v1 → v2，`functionsEMAS/` 换成 `functionsCloud/`），别按「补丁更新」走，那等于换架构，回到 `flows/first-deploy.md` 重装一遍更稳。

## 3. 保留用户自己的东西

新包解压后，**不要整目录覆盖**。先把这几样从旧目录拷到新目录：

| 文件 | 为什么要保 |
|---|---|
| `miniprogram/config.js` | 桶名、地域、地图中心、全部文案 |
| `miniprogram/appSecret.js` | 小程序 AppSecret 与云环境参数（这个文件在 .gitignore 里，新包里没有） |
| `cloudbaserc.json` | 部署环境名 |
| `cpt.key`、`private.*.key` | 部署与上传凭据 |
| `miniprogram/pages/public/images` 与 `packageA/pages/images` | 用户换过的图标 |

只保配置不保代码：新版本里 `config.js` 可能新增了设置项（例如新增开关、新增图片路径）。所以拷完旧 `config.js` 后，要拿新包的 `config.js` 逐段比对，把**旧包没有的新字段补上**，否则新功能会读到 undefined。

**AI 做**：做这份差异清单，告诉用户新增了哪些项、默认值是什么、要不要改。

## 4. 换上新代码

1. 把新目录里除上表之外的内容，覆盖到工作目录。
2. 装依赖并构建：根目录 `npm install` → `miniprogram/` 里 `npm install` → 回根目录 `npm run build:npm`。
3. 部署后端：`node <skill目录>/scripts/cpt-pty.mjs --root . -- node maintenance/scripts/deploy.mjs`。它会重新部署 `unionOp` 和 `timeTrigger`，并跑一次初始数据（已有的集合会跳过，不会覆盖用户数据）。
4. 如果第 2 步记下了新增环境变量，去控制台「环境管理 → 环境概览 → 全局环境变量」补上。
5. 如果记下了新增索引，去数据库给对应集合建索引。

## 5. 验证

**AI 做**：出预览码 `node <skill目录>/scripts/mp-ci.mjs preview --root .`，把 `preview-qrcode.png` 的路径给用户扫。

**用户做**：手机扫码，走一遍主要功能：首页能刷出猫、地图能定位、上传一张照片。

## 6. 发版

前端有改动（`miniprogram/` 下任何文件）就要重新上传审核：AI 先 `node <skill目录>/scripts/mp-ci.mjs upload --root .` 传开发版，用户在后台点「提交审核」，完整步骤见 `flows/publish.md`。

只改了后端则不用发版，重新部署即生效，用户端清一下小程序缓存就能看到新数据。

## 完成标准

- [ ] 备份文件已生成，位置告诉过用户
- [ ] 新版本号已记录，来源是 Releases 最新发布版（预览版要在报告里标明）
- [ ] 配置文件与图片已保留，新增配置项已补
- [ ] 依赖已装、npm 已构建
- [ ] 后端已重新部署，初始数据返回 `ok: true`
- [ ] 真机扫码主要功能正常
- [ ] 需要发版的已提交审核

## 卡住了

- 覆盖后编译报错说某个变量 undefined → `config.js` 缺新版本新增的设置项，回第 3 步比对补上。
- 部署报环境不存在 → `cloudbaserc.json` 的 `env` 被新包覆盖了，改成 `maopu`。
- 部署后接口 500 → 看云函数日志，多半是新增环境变量没配。
- 页面白屏 → 忘了 `npm run build:npm`，`miniprogram_npm` 是旧的。
