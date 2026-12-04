# 第 9 步 · 登录并部署后端

**谁做**：用户生成密钥，AI 执行 ｜ **耗时**：约 10 分钟 ｜ **前置**：第 8 步完成

## 目标

两个云函数上线，数据库里灌好初始数据。全程命令行，不用去控制台点部署。

## 操作

### 用户做

1. 打开 [cloud.alipay.com](https://cloud.alipay.com/)，进小程序云开发控制台。
2. 找「全局设置 → 全局管理 → CPT 密钥」，点「生成密钥」，得到一对 **APPID** 和 **私钥**。
3. 私钥是一大段字符，关掉页面就看不到了，先把两样都复制下来。
4. 在**项目根目录**新建一个文本文件，把私钥粘进去，在最上面加一行 `appId=你的CPT的APPID`，变成两行、等号两边不留空格：

```
appId=2021000000000000
privateKey=MIIEvQIBADANBgkqhkiG9w0...
```

5. 保存时文件名写 `cpt.key`，**「保存类型」选「所有文件」**——否则记事本会存成 `cpt.key.txt`，脚本找不到。
6. 告诉 AI：「cpt.key 已经放在项目根目录了」。

### AI 做

先确认文件在、格式对（不要打印私钥内容）：

```bash
ls -l cpt.key
head -c 8 cpt.key      # 应看到 appId=20
```

依次执行：

```bash
cp cloudbaserc.example.json cloudbaserc.json   # 已存在就跳过；env 已是 maopu
npm run login -- cpt.key
npm run deploy
```

- 登录成功会看到 `Login Success`。登录态存本机，之后不用重登；私钥重新生成过要重登。
- `deploy` 会先生成初始数据文件，再部署 `unionOp` 和 `timeTrigger`，最后调 `initData` 灌数据。
- 首次部署远端没有函数时会自动创建。如果它停下来问运行环境，选 **NODE JS 18**；非交互环境报 `Incorrect function` 就说明卡在这个询问上，检查 `cloudbaserc.json` 里的函数配置是否完整。

验证：

```bash
./cpt.exe cloudbase fn list -e maopu
```

两个函数都在，且最后一段 JSON 里 `ok` 是 `true`，就算成功。`inserted` 是写入条数，`skipped` 是库里已有、跳过不重复写，两种都正常。

## 完成标准

- [ ] `cpt.key` 在项目根目录，两行格式正确
- [ ] 登录出现 `Login Success`
- [ ] 两个函数各有一行「SUCCESS 部署函数 xxx 成功」
- [ ] 部署末尾返回 `ok: true`
- [ ] `progress.md` 记下 CPT 密钥已用、部署时间

## 卡住了

- 提示未登录 → 先跑 `npm run login -- cpt.key`，再看 `Login Success`。
- `获取输入信息失败：Incorrect function` → 非交互环境触发了交互式询问。确认 `cloudbaserc.json` 里两个函数的 `runtime` 是 `nodejs18`，或手动加 `--create` 在本地终端跑一次。
- 报找不到 cpt → `cpt.exe`（macOS 为 `cpt`）不在项目根目录，或没加 `./` 前缀，回第 6 步。
- 登录报 key 格式错误 → `cpt.key` 存成了 `.txt`，或私钥被截断，或 `appId` 填成了小程序 AppID（这里要 CPT 的 APPID，`2021` 开头）。
- 部署成功但接口 500 → 看第 10 步环境变量是否配齐。
- 想更新代码 → 重跑 `npm run deploy` 即可，初始数据不会重复写入。
