# 项目事实

写文件、跑命令、回答用户「这是什么」之前，对照这里，不要凭记忆。

## 仓库与版本

- 主仓库：https://github.com/sysucats/zhongdamaopu
- Gitee 镜像：https://gitee.com/sysucats/zhongdamaopu
- 正式版下载页：https://github.com/sysucats/zhongdamaopu/releases/latest ｜ https://gitee.com/sysucats/zhongdamaopu/releases
- 只用 Releases 里的最新正式版 Source code(zip)。master 是开发中的代码，随时可能跑不起来。
- 压缩包解压后套一层 `zhongdamaopu-<版本号>`，把里层内容挪到工作目录根下，直到直接看到 `miniprogram/`、`functionsCloud/`、`package.json`。
- 版本号不写死在任何地方。需要核对时读 `functionsCloud/unionOp/index.js` 和 `functionsCloud/timeTrigger/index.js` 里的 `FUNCTION_VERSION`。

## 目录

| 路径 | 作用 |
|---|---|
| `miniprogram/` | 小程序前端，开发者工具导入的是它 |
| `functionsCloud/unionOp/` | 主云函数，所有业务接口 |
| `functionsCloud/timeTrigger/` | 定时任务，压缩照片、更新榜单 |
| `maintenance/initDatabase/系统/` | 初始数据里的图片素材 |
| `maintenance/initStorage/系统/` | 要上传到 COS 的系统图片 |
| `maintenance/scripts/` | 部署脚本：`login.mjs`、`deploy.mjs`、`buildNpm.mjs`、`preview.mjs` |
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

部署脚本的行为：

- `deploy.mjs` 会先生成 `functionsCloud/unionOp/seedData.js`（初始数据必须以 JS 形式打包，cpt 只上传 `.js`）。
- 远端没有函数时自动 `--create`；非交互环境下创建参数取自 `cloudbaserc.json` 的 `functions` 段。
- 首次创建时若询问运行环境，选 **NODE JS 18**。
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

- 函数：`unionOp`、`timeTrigger`，运行环境 NODE JS 18，内存 1024MB。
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

## 自检页

- 页面路径：`pages/debug/deployTip/deployTip`
- 编译模式已配在 `project.config.json`，名为「部署指引」。
- 这一页会逐项检查环境变量、网关连通性等，全绿说明前后端通了。
