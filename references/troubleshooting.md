# 排查手册

用户贴报错时，先让他给完整原文（不是描述现象），再按下面顺序查。查不到就直说查不到，不要编原因。

## 按阶段定位

| 阶段 | 典型报错 | 先查 |
|---|---|---|
| 第 6 步下载/解压 | 目录里只有一层文件夹、找不到 `package.json` | 压缩包多套了一层，把里层挪上来 |
| 第 7 步改配置 | 启动报 `undefined`、页面空白 | `config.js` 是不是被删了设置项 |
| 第 8 步 npm | `npm` 不是内部或外部命令 | Node.js 没装或没勾 Add to PATH，重装并重启 |
| 第 8 步构建 | `miniprogram_npm` 没生成 | 先 `cd miniprogram && npm install`，再回根目录 `npm run build:npm` |
| 第 9 步登录 | 提示未登录 / `Login Success` 没出现 | `cpt.key` 格式、APPID 与私钥是否配套 |
| 第 9 步部署 | `获取输入信息失败：Incorrect function.` | 用了裸 `cpt`/`npm run deploy`，没套伪终端。改用 `scripts/cpt-pty.mjs --root . -- node maintenance/scripts/deploy.mjs` |
| 第 9 步部署 | 部署显示成功但代码没生效 | `functionsCloud/` 下目录名和函数名不一致，cpt 按函数名找目录，不认配置里的 `path` |
| 第 9 步部署 | 找不到 `cpt` / `cpt.exe` | cpt 没放在项目根目录，或文件名不对 |
| 第 10 步 | 「缺少环境变量 xxx」 | 六项没配全，或配到了单个函数上而不是「全局环境变量」 |
| 第 11 步 | `url not in domain list` | request / uploadFile / downloadFile 三处没填全 |
| 第 12 步 | 拍照、地图报「用户未授权」 | 隐私指引没提交，或第一部分漏了信息类型 |
| 第 12 步 | `api scope is not declared in the privacy agreement`（errno 112） | 隐私指引还在审核。别在预览上反复试、也别改代码绕过，转做 `flows/customize.md`，过审后再验 |
| 第 13 步 | 照片一直不显示 | 触发器没配，或表达式不对 |
| 第 15 步 | 扫码后白屏 / 接口 500 | 环境变量缺项（第 10 步）或域名没配全（第 11 步） |
| 第 15 步 | 扫码打不开 | 代码上传密钥文件名不对，或没上传过代码 |

## 常见问题细查

**部署时说过还没登录**
先跑 `npm run login -- cpt.key`。登录态存在本机，换电脑或过期要重登。私钥重新生成过也要重登。

**cpt 登录报 key 格式错误**
`cpt.key` 必须是两行，等号两边不留空格：

```
appId=2021000000000000
privateKey=MIIEvQIBADANBgkqhkiG9w0...
```

常见错因：记事本存成了 `cpt.key.txt`；私钥被换行截断；把 APPID 填成了小程序 AppID（这里要的是 CPT 的 APPID，不是 `wx` 开头那个）。

**命令报一堆路径错误 / 找不到文件**
工作目录路径含中文、空格、括号。换成 `D:\maopu` 这种纯英文路径，重新「选择工作空间」。

**npm install 很慢或卡住**
换国内镜像：`npm config set registry https://registry.npmmirror.com`，再重跑。不要用 `--force` 乱试。

**构建 npm 后小程序还报找不到包**
`miniprogram/miniprogram_npm` 没生成，或开发者工具没重新编译。让它「工具 → 清缓存 → 全部清除」再编译。

**微信开发者工具导入报「不是小程序项目」**
导入时目录选错了：要选能看到 `project.config.json` 的那一层（工作目录根），不是 `miniprogram/`。

**照片传不上去**
COS 四项（桶名、地域域名、SecretId、SecretKey）填错，或桶权限不是「私有读写」。也可能是 COS 的 `系统` 文件夹没上传。逐项排查走 `flows/cos-storage.md`。

**图片 403 / 全是裂图**
分两种情况：桶权限设成了公有读、或 `config.js` 里的图片地址还是原作者的桶；以及用子账号密钥时缺 `sts:GetFederationToken`，前端取不到临时凭证。见 `flows/cos-storage.md` 的「卡住了」。

**照片一直「审核中」或不显示**
定时触发器没配。配好后手动触发一次（控制台的「测试」）可以立刻验证。注意 0–8 点不跑，这个时段上传的要等到 8:00。

**地图打不开、定位没反应**
`wx.getFuzzyLocation` 和 `wx.chooseLocation` 没申请或没通过。第 12 步。

**报「xxx 不在以下合法域名列表中」**
控制台红字会写清是哪个列表（request / uploadFile / downloadFile），照着补。

![控制台提示不在合法域名列表](../assets/images/err-domain-console.png)

1. 后台 `https://mp.weixin.qq.com` → 开发管理 → 开发设置 → 服务器域名，把缺的那条加到**对应的**列表里。
2. 回开发者工具：右上角「详情」→「项目配置」→ 域名信息，点右边的刷新按钮，再编译。

![详情-项目配置-刷新域名信息](../assets/images/err-domain-refresh.png)

图里是别的平台的示例域名，只看位置，不要照抄。注意三处列表要分别填：接口请求是 request，上传照片到 COS 需要 uploadFile，显示图片需要 downloadFile。

**上传照片后提示「订阅错误，请联系管理员」**
消息模板没配。见 `flows/message-templates.md`。

**审核被拒说类目不符**
后台「设置 → 基本设置 → 服务类目」换成「工具 → 信息查询」。更多被拒情形见 `flows/publish.md` 的「卡住了」。

**小程序能开但一片空白**
先看部署是不是真的成功（第 9 步的返回 `ok` 是否为 true），再看环境变量是否缺项。

**索引建不出来**
日期字段选 `long`，没有 `date` 选项。三条索引的字段顺序不能换，都不勾唯一、不勾稀疏。

**发布审核被拒，说隐私政策不符**
第 12 步的隐私指引没通过，或实际收集的信息比声明多。先过隐私指引，再提交版本审核。

## 用户说「AI 忘了做到哪一步」

读 `<工作目录>/.maopu-deploy/progress.md`，按「已完成」和「当前步骤」恢复。文件不在就问用户之前做过哪些步骤，重新建一份，不要从第 1 步重跑。

## 不要做的事

- 不要让用户重装系统、重装微信开发者工具来「试试看」。
- 不要重置 AppSecret 来排查问题——旧值立即失效，会把已经配好的环境打坏。
- 不要删除 `appSecret.js`、`cpt.key`、`cloudbaserc.json` 来「清干净」。
- 不要用 master 分支代码覆盖用户已经改好的配置。
