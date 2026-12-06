# 第 9 步 · 登录并部署后端

**谁做**：用户生成密钥，AI 执行 ｜ **耗时**：约 10 分钟 ｜ **前置**：第 8 步完成

## 目标

两个云函数上线，数据库里灌好初始数据。全程命令行，不用去控制台点部署，也不用用户开终端。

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
npm run login -- cpt.key                       # 出现 Login Success 再往下
node <skill目录>/scripts/cpt-pty.mjs --root . -- node maintenance/scripts/deploy.mjs
```

第三条是整条部署：生成初始数据文件 → 部署 `unionOp` 和 `timeTrigger` → 调 `initData` 灌数据。

**为什么套一层 `cpt-pty.mjs`**：远端没有函数时 cpt 会挨个弹交互提问（运行环境、内存规格、模板类型、函数描述），在非交互环境里直接报 `获取输入信息失败：Incorrect function.`。这个脚本把命令放进伪终端里跑，自动回车取默认值——NODE JS 18 / 1 GB / 普通函数 / 描述留空，跟 `cloudbaserc.json` 的配置一致。用户不需要开终端、不需要手选，第一次部署也一路静默到底。

几点行为：

- 登录成功会看到 `Login Success`。登录态存本机，之后不用重登；私钥重新生成过要重登。
- 函数已存在时没有提问，脚本只负责把输出整理干净。
- 首次创建的函数默认 1 GB 内存（提问里的第一个选项）；超时用平台默认值，实测 25 秒的函数能正常跑完，`initData` 这点活不会超。
- `unionOp.initData` 是幂等的：集合非空会跳过，不会重复写，返回 `{ ok: true }` 即成功。
- 万一 `node-pty` 在这台机器上装不上（脚本会自己尝试一次），退路是让用户在项目根目录开个终端跑一次 `npm run deploy`，遇到提问一路回车。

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

| 现象 | 处理 |
|---|---|
| 提示未登录 | 先跑 `npm run login -- cpt.key`，再看 `Login Success` |
| `获取输入信息失败：Incorrect function` | 用了不带伪终端的裸命令。改用 `cpt-pty.mjs` 那条 |
| 部署显示成功，但接口还是旧代码 | `functionsCloud/` 下的目录名必须和函数名一致（cpt 按函数名找目录，不认 `cloudbaserc.json` 里的 `path`） |
| 报找不到 cpt | `cpt.exe`（macOS 为 `cpt`）不在项目根目录，或没加 `./` 前缀，回第 6 步 |
| 登录报 key 格式错误 | `cpt.key` 存成了 `.txt`，或私钥被截断，或 `appId` 填成了小程序 AppID（这里要 CPT 的 APPID，`2021` 开头） |
| 部署成功但接口 500 | 看第 10 步环境变量是否配齐 |
| 想更新代码 | 重跑同一条命令即可，初始数据不会重复写入 |
