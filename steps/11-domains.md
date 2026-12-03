# 第 11 步 · 配微信后台域名白名单

**谁做**：用户 ｜ **耗时**：约 5 分钟 ｜ **前置**：第 4 步的网关地址已有

## 目标

把云函数网关加进微信的合法域名，否则真机上所有请求都会被拦。

## 操作

### AI 做

先把要填的地址算好发给用户（直接从已收集的网关地址取）：

```
https://env-xxxxxxxxxxxx.api-hz.cloudbasefunction.cn
```

三个框填同一个地址。

### 用户做

1. 登录 [mp.weixin.qq.com](https://mp.weixin.qq.com/)，进「开发管理 → 开发设置 → 服务器域名」，点「修改」。
2. `request 合法域名`、`uploadFile 合法域名`、`downloadFile 合法域名` 三个框都填同一个网关地址。
3. `socket`、`udp`、`tcp` 留空。
4. 保存，回来告诉 AI。

![配置服务器域名弹窗，三个框都要填](../assets/images/server-domains.png)

图里的域名是别的平台的示例，不要照抄，用 AI 给你的那串。

## 完成标准

- [ ] request / uploadFile / downloadFile 三处都填了网关地址并保存
- [ ] 已告诉 AI

## 卡住了

- 提示「域名不合法」→ 必须是 https，且不能带路径和端口。
- 保存按钮灰着 → 一个月只能改五次域名，本月额度用完了，等下月或先用开发者工具的「不校验合法域名」调试。
- 开发者工具里正常、真机报 `url not in domain list` → 就是这里没配全，开发者工具勾了「不校验」会掩盖问题。发布前务必真机验一次。
