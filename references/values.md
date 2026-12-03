# 要收集的值

一共 13 项，散在四个平台后台。它们只有用户能拿到，AI 负责提醒、复述、落盘。

每次收到一个值，做三件事：复述确认 → 写进对应位置 → 更新 `progress.md` 的「已收集的值」。收过的不要再问。

| # | 值 | 从哪拿 | 长什么样 | 落到哪 |
|---|---|---|---|---|
| 1 | 小程序 AppID | 第 3 步，微信后台「开发管理 → 开发设置」 | `wx` 开头，18 位左右，如 `wx123abc456def` | `miniprogram/appSecret.js` 的 `appId`、`miniprogram/config.js` 的 `app_id`、环境变量 `MP_APPID` |
| 2 | 小程序 AppSecret | 第 3 步，同页点「重置」生成，只显示一次 | 32 位字母数字 | 环境变量 `MP_SECRET`（**不写进前端代码**） |
| 3 | 云环境 ID | 第 4 步，「环境管理 → 环境概览」 | `env-` 加一串字符 | `appSecret.js` 的 `envId` |
| 4 | 网关地址 | 第 4 步，同页 | `https://env-xxxx.api-hz.cloudbasefunction.cn` | `appSecret.js` 的 `endpoint`；第 11 步填进微信后台 |
| 5 | 访问密钥 AK | 第 4 步，同页 | 一长串字母数字 | `appSecret.js` 的 `secretId` |
| 6 | 访问密钥 SK | 第 4 步，同页，点眼睛显示 | 一长串字母数字 | `appSecret.js` 的 `secretKey` |
| 7 | COS 桶名 | 第 5 步，形如 `maopu-1251740905` | `maopu-` 加腾讯云 APPID | `config.js` 里所有桶名；环境变量 `OSS_BUCKET` |
| 8 | COS 地域域名 | 第 5 步，桶详情页 | `cos.ap-guangzhou.myqcloud.com` 这种 | `config.js` 里所有图片地址；环境变量 `OSS_ENDPOINT` |
| 9 | 腾讯云 SecretId | 第 5 步，「API 密钥管理」新建密钥 | `AKID` 开头 | 环境变量 `OSS_SECRET_ID` |
| 10 | 腾讯云 SecretKey | 第 5 步，同上 | 32 位左右字母数字 | 环境变量 `OSS_SECRET_KEY` |
| 11 | CPT 的 APPID | 第 9 步，「全局设置 → 全局管理 → CPT 密钥 → 生成密钥」 | `2021` 开头的长数字 | `cpt.key` 第一行 `appId=` |
| 12 | CPT 私钥 | 第 9 步，同页生成 | 一大段以 `MII` 开头的字符 | `cpt.key` 第二行 `privateKey=`。**不进对话** |
| 13 | 代码上传密钥 | 第 15 步，微信后台「开发管理 → 开发设置 → 小程序代码上传」下载 | 一个 `.key` 文件 | 项目根目录，改名 `private.<AppID>.key` |

## 校验

收到值先看形状，形状不对就不要写，直接让用户重发：

- AppID 不是 `wx` 开头 → 多半复制成了公众号或别的小程序的。
- AppSecret 是 32 位；带空格或换行 → 去掉再写。
- 环境 ID/网关地址带 `https://` 和不带都能用，但 `appSecret.js` 的 `endpoint` 要带协议头。
- 桶名必须带 `-` 和数字后缀；只有 `maopu` 说明控制台没补全，让用户复制完整桶名。
- 地域域名不带 `https://`（`config.js` 里自己拼协议）。
- CPT 私钥是多行文本，必须完整，被截断会登录失败。

## 敏感度

AppSecret、腾讯云 SecretKey、CPT 私钥、代码上传密钥等同于账号密码：

- CPT 私钥和代码上传密钥只走文件，不要让用户贴在对话里。
- 这些文件都在项目 `.gitignore` 里（`cpt.key`、`private.*.key`、`miniprogram/appSecret.js`、`cloudbaserc.json`），正常提交带不出去。
- 不要把这些值写进 `progress.md`、README、示例配置或任何会被提交的文件。
