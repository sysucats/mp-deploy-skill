# 项目事实

写文件、跑命令、回答用户「这是什么」之前，对照这里，不要凭记忆。

## 仓库与版本

- 主仓库：`https://github.com/sysucats/zhongdamaopu`
- Gitee 镜像：`https://gitee.com/sysucats/zhongdamaopu`
- 发布版下载页：`https://github.com/sysucats/zhongdamaopu/releases`
- 只用 Releases 列表**第一条**的 Source code(zip)——最新那条经常是**预览版**（当前 v2.0.1 即 `prerelease`）。`releases/latest` 会跳过预览版，拿到的是 v1 旧架构，别用。master 是开发中的代码，随时可能跑不起来。
- Gitee 发行版与 GitHub 同步到同一个 tag（含 v2.0.1 预览版），可作下载兜底：源码包 `https://gitee.com/sysucats/zhongdamaopu/repository/archive/<tag>.zip`。**列版本必须带 `direction=desc`**，该接口默认正序，不加会返回 2022 年的 v1.8.x。
- v2 是支付宝云架构（`functionsCloud/`、`cloudbaserc.example.json`），v1 是旧 EMAS 架构（`functionsEMAS/`、根目录 `initStorage/`）。本技能的步骤全部按 v2 写。
- 压缩包解压后套一层 `zhongdamaopu-<版本号>`，把里层内容挪到工作目录根下，直到直接看到 `miniprogram/`、`functionsCloud/`、`package.json`。
- 版本号不写死在任何地方。需要核对时读 `functionsCloud/unionOp/index.js` 和 `functionsCloud/timeTrigger/index.js` 里的 `FUNCTION_VERSION`。

## 目录

| 路径 | 作用 |
|---|---|
| `miniprogram/` | 小程序前端，开发者工具导入的是它 |
| `functionsCloud/unionOp/` | 主云函数，所有业务接口 |
| `functionsCloud/timeTrigger/` | 定时任务：照片压缩 + 水印（纯 JS 管线，`imageOps.js` / `wmRender.js`）、更新榜单 |
| `maintenance/initDatabase/系统/` | 初始数据里的图片素材 |
| `maintenance/initStorage/系统/` | 要上传到 COS 的系统图片 |
| `maintenance/scripts/` | 部署脚本：`login.mjs`、`deploy.mjs`、`buildNpm.mjs`、`preview.mjs`、`typecheck.mjs` |
| `maintenance/migrate/` | 数据导入：mongodump → ndjson → 云端，含 `extract.mjs` / `run.mjs` / `schema.mjs`，用法见该目录 README |
| `functionsCloud/migrate/` | 导入专用云函数，迁移期间临时部署，导完删除（`secret.js` 决定开关，不进仓库） |
| `cloudbaserc.example.json` | 部署配置模板，复制成 `cloudbaserc.json` 使用 |

## 命令行

在项目根目录执行：

| 命令 | 作用 |
|---|---|
| `npm install` | 装 `miniprogram-ci`（构建 npm、出预览码要用） |
| `npm run build:npm` | 构建小程序 npm，等价于开发者工具「工具 → 构建 npm」 |
| `npm run login -- cpt.key` | 登录支付宝云。`cpt.key` 里有两行 `appId=` / `privateKey=` 时可以省略 APPID |
| `npm run deploy` | 复制部署配置 → 部署两个云函数 → 调 `unionOp.initData` 灌初始数据 |
| `npm run preview` | 出预览二维码 `preview-qrcode.png`，需要 `private.<AppID>.key` |
| `npm run upload` | 上传开发版，版本号取 `config.js` 的 `app_version`，需要上传密钥（后台的 IP 白名单要关掉，见 `flows/preview-upload.md`）（1.20.7 起才有） |
| `node maintenance/migrate/run.mjs --plan` | 看数据导入计划（哪些集合导入/跳过/清空），完整流程见 `maintenance/migrate/README.md` |
| `node maintenance/scripts/typecheck.mjs` | 字段类型体检：日期被写成字符串这类混类型会让范围查询静默返回 0 条 |

skill 自带的脚本（不依赖仓库版本，老版本也跑得通；仓库里有对应 npm 脚本时优先用 npm 那条）：

| 命令 | 作用 |
|---|---|
| `node <skill>/scripts/mp-ci.mjs preview --root .` | 等价 `npm run preview` |
| `node <skill>/scripts/mp-ci.mjs upload --root .` | 上传开发版，版本号默认取 `config.js` 的 `app_version`，备注用 `--desc` |
| `node <skill>/scripts/cpt-pty.mjs --root . -- node maintenance/scripts/deploy.mjs` | 在伪终端里跑整条部署，自动应答首次创建云函数的提问；也可以把 `node ...` 换成 `cpt ...` 跑单条命令 |

前两条要求：项目根 `npm install` 过（`node_modules/miniprogram-ci` 在）、根目录有 `private.<AppID>.key`、后台「小程序代码上传」的 **IP 白名单是关闭状态**。上传只进「开发版本」，**提交审核与发布不能自动化**。

部署脚本的行为：

- `deploy.mjs` 会先生成 `functionsCloud/unionOp/seedData.js`（初始数据必须以 JS 形式打包，cpt 只上传 `.js`）。
- 远端没有函数时自动 `--create`。cpt 创建函数必须应答四个交互提问（运行环境 / 运行内存 / 函数模版类型 / 函数描述），非交互环境会直接失败并报 `获取输入信息失败：Incorrect function.`；用 `cpt-pty.mjs` 套一层即可静默走完，默认值就是 NODE JS 18 / 1 GB / 普通函数 / 空描述。
- 新建函数默认就是 1 GB 内存（提问里的第一个选项）；超时取平台默认，实测 25 秒的函数能跑完，`initData` 不会超时，不用去控制台改。
- **cpt 打包的是 `functionsCloud/<函数名>` 这个目录，不认 `cloudbaserc.json` 里的 `path`**。目录名和函数名不一致时，部署会显示成功但代码根本没上传（旧代码继续跑），排查这种「部署成功但没生效」先看目录名。
- `unionOp.initData` 是幂等的：集合非空就跳过，不会重复写。返回 `{ ok: true }` 即成功。

## 要改的两个文件

**`miniprogram/appSecret.js`**（由 `appSecret.demo.js` 复制，已在 .gitignore）：

```js
module.exports = {
  alipay_cloud: {
    endpoint: "https://env-xxxx.api-hz.cloudbasefunction.cn",
    appId: "wx...",
    envId: "env-xxxx",
    secretId: "AK...",
    secretKey: "SK...",
  },
};
```

**`miniprogram/config.js`**：

- `app_id` 改成小程序 AppID
- 所有 `cos.ap-guangzhou.myqcloud.com` 改成用户的地域域名
- 所有 `maopu-1251740905` 改成用户的桶名
- `map_center` 建议改成用户所在区域的坐标
- 只改引号/反引号里的内容，不要删设置项，不要动其它字段

## 云函数与环境变量

- 函数：`unionOp`、`timeTrigger`，运行环境 NODE JS 18（平台实测锁在 `18.18.2`，`cloudbaserc.json` 的 `runtime` 字段会被忽略，**升不了 20+**），内存 1024MB。
- 依赖不能选 `engines` 要求 ≥19 的版本：本地 Node 22 装得上，云端跑不起来。
- 环境变量在控制台「环境管理 → 环境概览」页底的「全局环境变量」区块添加，两个函数共用：

| 变量 | 值 |
|---|---|
| `MP_APPID` | 小程序 AppID |
| `MP_SECRET` | 小程序 AppSecret |
| `OSS_ENDPOINT` | COS 地域域名 |
| `OSS_BUCKET` | COS 桶名 |
| `OSS_SECRET_ID` | 腾讯云 SecretId |
| `OSS_SECRET_KEY` | 腾讯云 SecretKey |

- 少一项会直接报「缺少环境变量」，不会静默降级。
- 环境名固定 `maopu`，`cloudbaserc.json` 的 `env` 与它一致。

## 照片水印

照片右下角水印是 `<小程序名>@<上传者昵称>`，两条链路各取各的名字：

| 链路 | 位置 | 名字来源 |
|---|---|---|
| 小程序「照片处理」手动处理 | `miniprogram/pages/manage/imProcess/imProcess.js` 的 `watermark()` | `miniprogram/config.js` 的 `text.app_name` |
| 后端定时任务自动处理 | `functionsCloud/timeTrigger/photoProcess.js` 的 `renderWatermark()` / `loadAppName()` | 数据库 `setting/pages` 的 `app_name`；取不到就兜底写死 `'笃行猫谱'` |

- 初始数据（`maintenance/initDatabase/setting.json`）的 `setting/pages` **没有** `app_name` 字段，小程序「页面配置」也没有这一项，所以后端水印实际永远走兜底。
- 改校名必须同时改 `loadAppName()` 里两处 `'笃行猫谱'` 并重新部署 `timeTrigger`；只改前端会出现「手动处理的照片是新名、自动处理的还是旧名」。
- 只影响之后处理的照片，已有照片的水印不变。

## 定时触发器

- 挂在 `timeTrigger` 函数上。
- 表达式：`0 */5 8-23 * * ?`（6 段 Quartz，按北京时间解释），参数 `{}`。
- 含义：每天 8:00–23:55 每 5 分钟一次。0–8 点不跑，所以这段时间上传的照片要等到 8:00 才压缩显示。

## 索引

`photo` 集合三条，字段顺序不能换，都不勾唯一、不勾稀疏：

1. `photo_mdate`：`mdate`（long，升序）
2. `photo_cat_verified_mdate`：`cat_id`（varchar，升序）→ `verified`（bool，降序）→ `mdate`（long，升序）
3. `photo_verified_checktime`：`verified`（bool，升序）→ `check_time`（long，降序）

日期字段的下拉里只有 `long`，没有 `date`，选 `long`。

> 实测库里 `photo.mdate` / `badge.givenTime` / `cat.mphoto` / `photo.create_date` 都是 **date** 类型（`$type: 'date'`），不是 long。索引按 long 建不会报错，但对 date 字段用不上。

## 日期范围查询（极易踩）

库里的日期字段是 `date` 类型，查询条件直接传 `new Date()` 或 ISO 字符串时，服务端按 **string** 比较，类型不匹配 → **静默返回 0 条，不抛错**。表现是榜单空白、关注流永远没内容、统计页本月新增为 0。

必须用 MongoDB Extended JSON：

```js
// 对
{ mdate: { $gte: { $date: d.toISOString() } } }
// 错（返回 0 条，不报错）
{ mdate: { $gte: d } }
{ mdate: { $gte: d.toISOString() } }
```

现成工具：云函数用同目录的 `dateQuery.js`（`gt/gte/lt/lte`），前端用 `miniprogram/utils/dateQuery.js`。聚合管道 `$match` 里同样适用。

## 写入日期：必须用 Date 对象

范围查询的写法对了，写入端也不能写错类型：**写库的日期统一用 `new Date()` 对象，不要写 `new Date().toISOString()`**。后者落库是 string，会和历史数据（date）混在同一个字段里，范围查询只能命中一部分，排序也会按 BSON 类型分组而不是按时间。

`toISOString()` 只在两个地方用：日志、查询条件里的 `{$date: ...}`。

改完用 `node maintenance/scripts/typecheck.mjs` 体检（扫全字段的 `$type` 分布，退出码 1 表示存在混类型）。已知还没统一的只有 `cat.nickname` / `cat.characteristics`（string 与 array 混写，业务字段，前端有兼容）。

### 时区

云端容器 **TZ = UTC**（不是北京时间）。凡是"今天 / 本月 / 本周"以及把时间戳格式化成日期的代码，都要显式按北京时间处理：

```js
// 北京月初（getPhotoRank.js 的写法）
const bj = new Date(Date.now() + 8 * 3600 * 1000)
const firstDay = new Date(Date.UTC(bj.getUTCFullYear(), bj.getUTCMonth(), 1) - 8 * 3600 * 1000)

// 北京日期串
new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10)

// 按北京日期取分量（显示用）
const d = new Date(ts + 8 * 3600 * 1000); d.getUTCMonth(); d.getUTCDate()
```

`new Date(y, m, d)` 这种本地构造在云端等于 UTC，不要用。

## 自检页（改造中，别依赖）

- 页面路径：`pages/debug/deployTip/deployTip`，编译模式叫「部署指引」。
- 这一页正在退役，部署验证改为「出预览码 + 真机走主要功能」（`steps/15-run.md`）。不要再用它当验收标准，也不要在文档里指引用户打开开发者工具切这个编译模式。

## 改造成本校时会碰到的地方

| 要改什么 | 在哪 | 备注 |
|---|---|---|
| 版本号 | `miniprogram/config.js` 的 `app_version` | 关于页显示它，发版时与上传填的一致 |
| 小程序名与文案 | `miniprogram/config.js` 的 `text` 段 | 改双引号内文字，不要删设置项 |
| 主题色 | `app.wxss` 的 `--color-primary*` 五个变量、`app.json` 的 `navigationBarBackgroundColor`、`pages/map/map.js` 里三处 `#ffd101` | 漏改 map.js 会出现按钮与地图色不一致 |
| 图标 | `pages/public/images/`、`pages/packageA/pages/images/` | 按文件名替换，不要改名 |
| COS 系统图 | `maintenance/initStorage/系统/` 上传后的对象 | 同名覆盖即时生效，不用发版 |
| 校区与区域 | 小程序「关于页 → 校区/区域/花色」 | 数据存在数据库，不在代码里 |
| 徽章 | 小程序「关于页 → 徽章管理」 | 可不配全等级 |
| 页面功能开关 | 小程序「关于页 → 页面设置」 | 送审前关掉跑不通的功能 |
| 照片水印名字 | 见上节「照片水印」：`config.js` 的 `text.app_name` + `photoProcess.js` 两处兜底 | 后端那处不动，自动处理的照片水印不会变；改完要重新部署 `timeTrigger` |

## 订阅消息模板

代码里的配置项在 `miniprogram/pages/manage/pageSettings/desc.js` 的 `subscribe` 段，用户在小程序「关于页 → 页面配置 → 订阅消息模板」里填。四组，每组一个 ID 加若干字段名：

| 配置项 | 用途 | 字段 |
|---|---|---|
| `verify#*` | 审核结果通知 | ID / title / content / note |
| `notifyVerify#*` | 提醒管理审核 | ID / title / number / time |
| `notifyChkFeedback#*` | 提醒管理查看反馈 | ID / title / number / time |
| `feedback#*` | 反馈结果通知 | ID / title / content / time |

字段名要跟后台模板的 `{{thing7.DATA}}` 对上，只填 `thing7`。模板里出现 `phrase` 类型就不能用。

## 发布

- 服务类目：工具 → 信息查询。
- 首次送审的隐私协议文案可参考 `miniprogram/pages/info/agreement/agreement.js`。
- 改 `miniprogram/` 下任何文件都要重新审核发布；改后端只需 `npm run deploy`。
