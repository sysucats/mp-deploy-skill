# 第 15 步 · 跑起来

**谁做**：AI 出预览码，用户扫码 ｜ **耗时**：约 10 分钟 ｜ **前置**：第 8、9、10、11 步完成

## 目标

手机上能打开小程序并且主要功能正常，确认前后端接通了。

> 第 12 步的隐私指引还在审核时，扫码后一调拍照、相册、定位就报 `xxx:fail api scope is not declared in the privacy agreement`（errno 112）。这是等审核的正常状态，不是代码问题：别停在这一步反复试，让用户用微信开发者工具打开项目，先做 `flows/customize.md` 的个性化调整，过审后再回来验主要功能。

## 操作

### AI 做

1. 确认项目根有上传密钥 `private.<AppID>.key`。没有就按 `flows/preview-upload.md` 第 1 节让用户去后台生成一次（顺手把 IP 白名单关掉）。
2. 出预览码：

```bash
npm run preview                                    # 项目根有这条脚本时优先
node <skill目录>/scripts/mp-ci.mjs preview --root .   # 兜底
```

3. 跑完生成 `preview-qrcode.png`，把绝对路径发给用户扫。

（正式版仓库有 `npm run preview`，老版本没有时用 skill 自带脚本，两者等价。完整说明见 `flows/preview-upload.md`。）

### 用户做

1. 用微信扫 `preview-qrcode.png`，打开小程序。
2. 依次看：首页能显示猫咪列表、地图页能定位、关于页能打开。
3. 传一张照片，5 分钟内能显示即说明照片处理通了（8:00–23:55 之外要等第二天 8:00）。
4. 哪一步不对，把屏幕或报错原文发给 AI。

## 完成标准

- [ ] 手机扫码能打开小程序
- [ ] 首页能正常显示猫咪列表
- [ ] 上传一张照片，5 分钟内能显示（时段内）
- [ ] `progress.md` 记下验证结果

## 卡住了

| 现象 | 先查哪里 |
|---|---|
| 报 `api scope is not declared in the privacy agreement`（errno 112） | 第 12 步隐私指引还没过审。转去做 `flows/customize.md`，过审后再回来；已过审仍报同一个错，重启开发者工具或清一次微信缓存 |
| 扫码后白屏 | 第 9 步函数是否部署成功、第 10 步环境变量是否齐 |
| 提示接口错误 / 500 | 同上；日志在支付宝云控制台的函数日志里 |
| 图片显示不出来 | 第 5 步 COS 配置、第 10 步 OSS 环境变量、第 11 步域名白名单 |
| 照片一直不压缩 | 第 13 步定时触发器没配，或当前不在 8:00–23:55 |
| `preview` 报找不到密钥 | 文件名必须是 `private.<AppID>.key`，放在根目录 |
| `80082 invalid ip` | 后台「小程序代码上传」的 IP 白名单又被打开了，关掉再传 |

拿不准就把完整报错原文要过来，对照 `references/troubleshooting.md`；查不到就说查不到，不要猜。
