# 流程 · 预览与上传开发版

**谁做**：编译、出码、上传都由 AI 做，用户只申请密钥、扫码、去后台点「提交审核」 ｜ **耗时**：首次配密钥 10 分钟，之后每次 1 分钟

## 什么时候用

- 想给自己或别人手机扫码看效果 → 走「预览」，不用打开开发者工具。
- 代码改完要送审 → 走「上传」，把开发版传到微信后台。
- 开发者工具打不开、或者电脑上没装 → 也能走这条。

上传和发布是两件事：上传只是把代码放进「开发版本」，真正对外生效要人工去后台「提交审核 → 发布」，那一步见 `flows/publish.md`。

## 1. 申请上传密钥（只需一次）

**用户做**：

1. 登录 [mp.weixin.qq.com](https://mp.weixin.qq.com/)，左侧「**开发管理 → 开发设置**」，往下找到「**小程序代码上传**」。
2. 点「生成」，下载得到的 `.key` 文件（密钥只在这个页面能重新下载，别丢）。
3. 同一区块的「**IP 白名单**」如果是开启状态，点「修改」把它**关掉**，一个 IP 都不要填，保存。

**AI 做**：把下载到的文件改名成 `private.<AppID>.key` 放到工作目录根（`AppID` 换成用户自己的，例如 `private.wx123abc456def.key`）。

**为什么关掉 IP 白名单**：开着它就得把每次上传时的公网 IP 填进去，换个网络、开个热点、路由器重新拨号，IP 一变上传就报 `80082 invalid ip`。关掉之后本机密钥不受 IP 限制，换到哪台机器、哪个网络都能传。

## 2. 装依赖（只需一次）

**AI 做**：确认工作目录根目录的 `node_modules/miniprogram-ci` 存在，不存在就执行 `npm install`（第 8 步构建 npm 时已经装过一次，通常会跳过）。

## 3. 出预览码

**AI 做**：先看项目根 `package.json` 里有没有 `preview` 脚本（1.20.7 起的正式版都有），有就用它，没有就用 skill 自带脚本，两者等价：

```bash
npm run preview                                   # 项目根有这条时优先
node <skill目录>/scripts/mp-ci.mjs preview --root .  # 兜底
```

跑完在项目根生成 `preview-qrcode.png`，把这个文件的绝对路径发给用户，让他用微信扫码。

只预览某一页时加参数：仓库命令 `npm run preview -- pages/genealogy/genealogy`，skill 脚本 `--page pages/genealogy/genealogy`。

## 4. 上传开发版

**AI 做**：

1. 先确认 `miniprogram/config.js` 的 `app_version` 已经是这次要发的版本号，没改就改（规则见 `flows/publish.md` 第 1 节）。
2. 执行（同样先看有没有 `upload` 脚本）：

```bash
npm run upload                                    # 项目根有这条时优先
node <skill目录>/scripts/mp-ci.mjs upload --root .   # 兜底
```

版本号默认读 `config.js` 的 `app_version`，备注默认是 `v<版本号> 更新`。想写更具体的备注：仓库命令 `npm run upload -- 1.20.7 "本次改了什么"`，skill 脚本用 `--desc`。

3. 把输出里的「版本号 / 主包大小 / 总包大小」报给用户。

**用户做**：

1. 回小程序后台，左侧「**管理 → 版本管理**」，最上面的「开发版本」里能看到刚上传的版本。
2. 点那一行右侧的「**提交审核**」。

![版本管理页，开发版本右侧的「提交审核」](../assets/images/version-manage.png)

接着按 `flows/publish.md` 第 5、6 节填隐私协议、类目，等审核通过后点「发布」。

## 完成标准

- [ ] 上传密钥已放在项目根，文件名是 `private.<AppID>.key`
- [ ] 「小程序代码上传」的 IP 白名单是关闭状态
- [ ] 预览码能扫码打开（如果这次需要预览）
- [ ] 后台「版本管理 → 开发版本」里出现新版本，版本号与 `config.js` 一致
- [ ] 用户已在后台点「提交审核」

## 卡住了

| 现象 | 原因 |
|---|---|
| `80082 invalid ip` | IP 白名单又被人打开了，或加了但没加当前 IP。进后台把它关掉 |
| `80013` / `project not found` | `project.config.json` 里的 `appid` 和密钥不是同一个小程序 |
| 提示密钥无效或过期 | 后台重新生成密钥会作废旧文件，要重新下载并改名 |
| `找不到上传密钥` | 文件名不是 `private.<AppID>.key`，或没放在 `--root` 指的目录下 |
| 主包超过 2 MB | 依赖没用 `npm run build:npm` 压缩，或把图片塞进了代码目录 |
| 上传卡在某百分比后报错 | 通常是网络被拦，换网重试；连续失败就把 `--desc` 里的中文去掉再试 |
| 版本号没变 | `config.js` 的 `app_version` 没改，或改的是别处的版本号 |

拿不准就把完整报错原文要过来，对照 `references/troubleshooting.md`；查不到就说查不到，不要猜。
