# 流程 · 用腾讯云 COS 存文件

**谁做**：用户在腾讯云和微信后台点，AI 改配置、传素材 ｜ **耗时**：约 25 分钟（不含购买资源包）

## 什么时候需要做

三种情况走这里：

1. 首次部署走到第 5、10、11 步，想先弄明白 COS 这一套是怎么回事。
2. 已经部署好了，但照片传不上去、图片显示成裂图或 403。
3. 想换一个桶，或把文件从别的地方挪到 COS。

先把一件事说清楚：**猫谱就是靠 COS 存照片的**。代码里 `config.js` 的 `use_private_tencent_cos` 默认是 `true`，所有图片地址都是 COS 链接、读图时由云函数签临时链接。所以这里不是「可选的增强功能」，而是照片功能能不能用的前提。首次部署的 05 / 10 / 11 三步就是这件事，本流程是把那三步摊开讲，并补上排查与换桶。

桶建议配成**私有读写**：照片不该被任何人拿到链接就能看。代码会自动签名，不用为私有权限做额外处理。

## 1. 拿一对腾讯云密钥

**用户做**：

1. 打开 [API 密钥管理](https://console.cloud.tencent.com/cam/capi)，用微信或 QQ 登录腾讯云（没账号会先让你注册并实名认证，个人认证即可）。
2. 点「新建密钥」，页面上会多出一行，记下 **SecretId**（`AKID` 开头）和 **SecretKey**。

![API 密钥管理页，红框里是 SecretId 与 SecretKey](../assets/images/cos-keys.png)

SecretKey 只在创建时能完整看到，关了页面就只能重建。拿到后先发给 AI 存档，它写进支付宝云环境变量，不需要你保存到文件。

用**主账号**的密钥最省事。子账号也能用，但要额外给它 `sts:GetFederationToken` 权限，否则小程序取临时凭证时会报 `AuthFailure.UnauthorizedOperation`，这个坑很难自己看出来。

## 2. 建桶

**用户做**：

1. 打开 [新建存储桶](https://console.cloud.tencent.com/cos/bucket?action=create)。
2. 名称填 **`maopu`**，控制台会自动补上你的 APPID，最终是 `maopu-1251740905` 这种形状。
3. 地域选离你近的，比如广州。
4. 访问权限选 **私有读写**。
5. 其余高级配置都不用动，直接创建。

![桶列表里看桶名和访问地域](../assets/images/cos-bucket.png)

建好后在桶列表能看到两样东西，都要记：

- **桶名**：`maopu-1311797021` 这一列
- **访问地域**：`ap-guangzhou` 这一列，拼成 `cos.ap-guangzhou.myqcloud.com` 就是后面要填的 `OSS_ENDPOINT`

## 3. 把系统图片传进桶

小程序的科普页、赞赏码、菊花码、徽章榜 logo 都是桶里的固定图片，放在 `系统/` 目录下，缺了这些页面会显示裂图。

**AI 做**（代码已经下载到工作目录时）：

```bash
COS_BUCKET=maopu-1311797021 COS_REGION=ap-guangzhou \
COS_SECRET_ID=AKID... COS_SECRET_KEY=... \
node <skill目录>/scripts/upload-cos.mjs
```

脚本会把 `maintenance/initStorage/系统` 整个目录传到桶里的 `系统/` 前缀下，**保留「系统」这一层目录名**，不能传成根目录。

**用户做**（脚本跑不通时的退路）：进桶 →「文件列表」→「上传文件」→ 选「**上传文件夹**」，选中 `maintenance/initStorage/系统`，上传完确认桶里有一层 `系统/`。

![上传时选「上传文件夹」，不要一个个选文件](../assets/images/cos-upload.png)

## 4. 配环境变量

**用户做**：这是从 EMAS 版迁过来最容易踩错的一处。EMAS 版是改云数据库里的 `app_secret` 记录，**支付宝云版没有这一步，全部走环境变量**。

1. 登录 [cloud.alipay.com](https://cloud.alipay.com/)，进小程序云开发控制台，左侧「**环境管理 → 环境概览**」。
2. 拉到页面最底部，在「**全局环境变量**」区块点「+ 添加」（不是「函数服务」里某个函数自己的环境变量）。
3. 补上这四项，变量名一个字母都不能错：

| 变量 | 填什么 |
|---|---|
| `OSS_ENDPOINT` | `cos.ap-guangzhou.myqcloud.com`，不带 `https://`，结尾不带 `/` |
| `OSS_BUCKET` | 桶名，形如 `maopu-1311797021` |
| `OSS_SECRET_ID` | `AKID` 开头那串 |
| `OSS_SECRET_KEY` | 与它配对的那串 |

![环境概览页底的全局环境变量](../assets/images/env-vars.png)

`OSS_PORT` 不用配，代码默认 443。原来配过的 `MP_APPID` / `MP_SECRET` 保持不动。

## 5. 改代码里的图片地址

**AI 做**：

1. 打开 `miniprogram/config.js`，把 `science_imgs`（5 条）、`reward_img`、`feedback_wj_img`、`mpcode_img`、`badge_rank_count_img`、`badge_rank_score_img` 里的 `cos.ap-guangzhou.myqcloud.com/maopu-1251740905` 换成用户自己的地域域名和桶名，一共 10 处。
2. 确认 `use_private_tencent_cos: true`；`sign_expires_tencent_cos` 保持默认。
3. 把「改了哪几行、原来是什么、现在是什么」列给用户核对，不要只说「改好了」。

**不要**去改 `appSecret.js` 里的云环境参数，也不要动 `app_id`。

## 6. 把 COS 域名加进微信白名单

**用户做**：登录 [mp.weixin.qq.com](https://mp.weixin.qq.com/) →「开发管理 → 开发设置 → 服务器域名」→ 修改，在 **uploadFile 合法域名** 和 **downloadFile 合法域名** 两个框里，各追加两条：

```
https://maopu-1311797021.cos.ap-guangzhou.myqcloud.com
https://cos.ap-guangzhou.myqcloud.com
```

用英文分号 `;` 和已有域名隔开，**原有的支付宝云网关地址不能删**，删了整站请求全挂。

![域名弹窗里 uploadFile 与 downloadFile 都要带 COS 域名](../assets/images/server-domains.png)

图里是别的项目的域名，只看位置：两条 COS 域名要分别出现在 uploadFile 和 downloadFile 里。

## 7. 验证

按顺序做，任一项不对就停在这一步查：

1. 小程序里随便传一张照片 → 提示「上传成功」。
2. 进桶的「文件列表」，能看到刚传的那张。
3. 回到小程序看这张图能正常显示（说明签名链路通了）。
4. 打开科普页、关于页，系统图片不是裂图（说明 `系统/` 目录传对了）。
5. 等定时触发器跑一轮（或手动触发一次），照片状态从「审核中」变过来。

## 8. 买资源包（可选，但建议）

不买也能用，按量计费会贵不少。买资源包每月 5 元以内。

**用户做**：打开 [COS 资源包购买](https://buy.cloud.tencent.com/cos?packageType=std)，分三次买，计费项分别是 **存储容量**、**流量**、**读写请求**。刚开始部署就买 10GB / 1 个月，最便宜的档。

![计费项分类：存储容量、流量、读写请求](../assets/images/cos-package.png)

结算页面上「加购数据处理资源包」「加购内容分发网络 CDN」两个勾**取消掉**，用不上。

## 卡住了

| 现象 | 原因 |
|---|---|
| 传照片报「缺少环境变量 OSS_xxx」 | 第 4 步没配或配到了单个函数上，也可能是变量名拼错、值里带了空格换行 |
| 传照片失败，状态码 403 | 桶权限被改成公有读/公有读写，或 STS 临时凭证取不到（子账号缺 `sts:GetFederationToken`） |
| 图片全是裂图 / 403 | `config.js` 里的桶名或地域域名还是原作者的；或 `系统/` 目录没上传 |
| 只有系统图片裂，用户照片正常 | 就是 `系统/` 那层目录没传对，桶根目录下必须有 `系统/` |
| `url not in domain list` 且提到 myqcloud | 第 6 步 uploadFile / downloadFile 少了 COS 那两条 |
| 提示「域名不合法」 | 带了路径、端口，或写成了 `http://` |
| 换了新桶后老照片打不开 | 老照片的地址在数据库里存的是绝对 URL，指向旧桶。要么把旧桶文件迁过来，要么接受老照片失效 |

拿不准就把完整报错原文贴给用户前先对照 `references/troubleshooting.md`，查不到就说查不到。
