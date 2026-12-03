# 第 6 步 · 下载代码与命令行工具

**谁做**：AI ｜ **耗时**：约 10 分钟（看网速）｜ **前置**：第 5 步完成

## 目标

工作目录里有一份**正式版**代码、一个可用的 `cpt.exe`、装好的 `miniprogram-ci`，以及传上 COS 的系统图片。

## 操作

### AI 做

**1. 取最新正式版版本号**

```bash
curl -sI https://github.com/sysucats/zhongdamaopu/releases/latest | grep -i location
```

从返回的 `location` 里取出 tag（形如 `v1.20.5`）。GitHub 不通就用 Gitee 的发行版页，或直接问用户浏览器能不能打开。

**2. 下载并解压到工作目录**

```bash
curl -L -o mp.zip https://github.com/sysucats/zhongdamaopu/archive/refs/tags/<tag>.zip
unzip -q mp.zip && rm mp.zip
```

Windows 没有 `unzip` 时用 PowerShell 的 `Expand-Archive`。解压出来是一层 `zhongdamaopu-<版本号>`，把里层内容**挪到工作目录根下**，然后删掉空壳目录。

**3. 校验目录形状**

```bash
ls
```

必须能直接看到 `miniprogram/`、`functionsCloud/`、`package.json`、`maintenance/`。看到的是单独一个文件夹就说明没挪平，继续挪。

**4. 放好 cpt**

从支付宝云官方文档站（[opendocs.alipay.com](https://opendocs.alipay.com/) 搜 CloudPiloT）下载 Windows 版命令行工具，解压出 `cpt.exe`，放到工作目录根下。校验：

```bash
./cpt.exe --version
```

**5. 装依赖**

```bash
npm install
```

这条装的是 `miniprogram-ci`，第 8 步构建 npm、第 15 步出预览码都要用。

**6. 上传系统图片到 COS**

用第 5 步的桶名、地域域名、SecretId、SecretKey，把 `maintenance/initStorage/系统` 整个目录传到桶里，**保留「系统」这一层目录名**。

优先用 skill 自带脚本：

```bash
npm i --no-save cos-nodejs-sdk-v5
COS_BUCKET=maopu-1251740905 COS_REGION=ap-guangzhou \
COS_SECRET_ID=AKID... COS_SECRET_KEY=... \
node <skill目录>/scripts/upload-cos.mjs
```

脚本从环境变量读四个参数（`COS_BUCKET`、`COS_REGION`、`COS_SECRET_ID`、`COS_SECRET_KEY`），把 `maintenance/initStorage/系统` 下的文件逐个传到 `系统/` 前缀下。`COS_REGION` 就是地域域名里 `cos.` 和 `.myqcloud.com` 中间那段。

脚本跑不通（比如装依赖失败）就退回手动：让用户在 COS 控制台进桶 → 「文件列表」→ 上传文件夹，选 `maintenance/initStorage/系统`，上传后确认桶里有 `系统/` 目录。

**7. 报告**

告诉用户：版本号是多少、代码位置、cpt 可用、依赖装好、系统图片传了几张。版本号必须是 `v` 开头的正式版。

## 完成标准

- [ ] 代码来自 Releases 最新正式版，版本号 `v` 开头，不是 master
- [ ] 工作目录根下直接能看到 `miniprogram`、`functionsCloud`、`package.json`
- [ ] `cpt.exe` 在工作目录根下，`--version` 有输出
- [ ] `npm install` 成功，没有红色报错
- [ ] COS 桶里有 `系统/` 目录，图片数量对得上

## 卡住了

- GitHub 下载超时 → 换 Gitee 发行版页；仍不行就让用户用浏览器下载好 zip 放进工作目录，AI 负责解压。
- 解压后中文文件名乱码 → 用 PowerShell 的 `Expand-Archive` 或 7-Zip 重新解压，不要在 Git Bash 里用 `unzip` 处理带中文的资源目录。
- `npm install` 报证书错误 → 设置 `npm config set strict-ssl false` 只能临时用，优先换 npmmirror 源。
- cpt 下载页找不到 → 让用户在 opendocs.alipay.com 搜「CloudPiloT」，不要从第三方站点下。
- COS 上传 403 → 密钥和桶不匹配，或密钥没有 COS 权限；确认 SecretId/Key 是同一个账号下生成的。
