# 第 7 步 · 改两个配置文件

**谁做**：AI ｜ **耗时**：约 5 分钟 ｜ **前置**：第 6 步完成，AppID / 云环境四项 / COS 四项已收齐

## 目标

把云环境和 COS 的参数写进前端配置。这一步最容易抄错，全部由 AI 完成。

## 操作

### AI 做

**1. 建 `miniprogram/appSecret.js`**

从 `miniprogram/appSecret.demo.js` 复制一份，填四个值：

```js
module.exports = {
  alipay_cloud: {
    endpoint: "https://env-xxxx.api-hz.cloudbasefunction.cn", // 网关地址，带协议头
    appId: "wx...",        // 小程序 AppID
    envId: "env-xxxx",     // 云环境 ID
    secretId: "AK...",     // 访问密钥 AK
    secretKey: "...",      // 访问密钥 SK
  },
};
```

这个文件已在 `.gitignore` 里，不会被提交。

**2. 改 `miniprogram/config.js`**

只改这几处，其它一律不动：

| 字段 | 改成 |
|---|---|
| `app_id` | 小程序 AppID |
| 所有 `maopu-1251740905` | 用户的桶名 |
| 所有 `cos.ap-guangzhou.myqcloud.com` | 用户的地域域名 |
| `map_center` | 用户所在区域的坐标（可选，问用户一句） |

`config.js` 里的桶名和地域域名出现在科普图、赞赏码、问卷图等多条 URL 里，**全部替换**，不要只改第一条。

**3. 自检**

```bash
node -e "console.log(require('./miniprogram/appSecret.js').alipay_cloud)"
grep -c "maopu-1251740905" miniprogram/config.js   # 应为 0
grep -c "cos.ap-guangzhou" miniprogram/config.js   # 应为 0
```

再核对 `config.js` 的设置项数量和改动前一致（只改值，不删项）。

**4. 报告改动**

给用户列一张「改了哪些字段、从什么改成什么」的表，值里的密钥只显示前 4 位。

## 完成标准

- [ ] `miniprogram/appSecret.js` 已创建，四个值都填了，`node -e` 能正常打印
- [ ] `config.js` 的 `app_id` 已换，旧桶名和旧地域域名计数为 0
- [ ] `config.js` 其它设置项一个没少
- [ ] 用户已看到改动清单

## 卡住了

- 页面启动报 `undefined` → `config.js` 被删了设置项，用 git 或重新解压恢复，再只改值。
- `appSecret.js` 里有个 `alipay_cloud` 包一层 → 不要拆掉这层，`config.js` 是按 `require('./appSecret').alipay_cloud` 读的。
- 用户想改小程序名字、图标 → 名字头像在微信后台改，图标在 `maintenance/initDatabase/系统` 里，属于可选，别在这一步动代码。
