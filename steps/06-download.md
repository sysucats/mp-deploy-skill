# 第 6 步 · 下载代码与命令行工具

**谁做**：AI ｜ **耗时**：约 10 分钟（看网速）｜ **前置**：第 5 步完成

## 目标

工作目录里有一份**正式版**代码、一个可用的 `cpt.exe`、装好的 `miniprogram-ci`，以及传上 COS 的系统图片。

## 操作

### AI 做

**1. 取最新发布版的 tag**

**不要用 `releases/latest`**——GitHub 这个接口会**跳过预览版**，而这个仓库最新的经常就是预览版（当前 `v2.0.1` 就是 `prerelease`）。用它你会拿到上一个正式版 `v1.20.6`，那是 `functionsEMAS/` 的旧架构，跟本技能的步骤对不上。

直接取列表第一条：

```bash
curl -sS "https://api.github.com/repos/sysucats/zhongdamaopu/releases?per_page=3" \
  | grep -E '"tag_name"|"prerelease"'
```

第一条就是最新的，`"prerelease": true` 表示预览版。也可以直接看页面：<https://github.com/sysucats/zhongdamaopu/releases>

GitHub 连不上就换 Gitee，同一份发行版，tag 一致：

```bash
# 注意必须带 direction=desc：Gitee 这个接口默认正序，不加会返回 2022 年的 v1.8.x
curl -sS "https://gitee.com/api/v5/repos/sysucats/zhongdamaopu/releases?direction=desc&per_page=3" \
  | grep -E '"tag_name"|"prerelease"'
```

**为什么必须用最新那条**：v2 是支付宝云架构（`functionsCloud/`、`cloudbaserc.example.json`、`maintenance/initStorage/系统`），v1 是旧的 EMAS 架构（`functionsEMAS/`、根目录 `initStorage/`）。本技能全部按 v2 写，下到 v1 第 3 步校验就过不了。

**下到预览版要在报告里说明**：写清「代码是预览版 vX.X.X」，并记下上一个正式版 tag 备用。用户问「为什么不用稳定版」就直接答：稳定版还是 v1 旧架构，装不出这套流程。

**2. 下载并解压到工作目录**

```bash
curl -L -o mp.zip https://github.com/sysucats/zhongdamaopu/archive/refs/tags/<tag>.zip
unzip -q mp.zip && rm mp.zip
```

GitHub 慢或断时，两条路任选：

```bash
# 加速前缀（实测可用）
curl -L -o mp.zip https://ghfast.top/https://github.com/sysucats/zhongdamaopu/archive/refs/tags/<tag>.zip

# 或直接走 Gitee 的源码包，tag 与 GitHub 相同
curl -L -o mp.zip https://gitee.com/sysucats/zhongdamaopu/repository/archive/<tag>.zip
```

Windows 没有 `unzip` 时用 PowerShell 的 `Expand-Archive`。解压出来是一层 `zhongdamaopu-<版本号>`，把里层内容**挪到工作目录根下**，然后删掉空壳目录。

**3. 校验目录形状**

```bash
ls
```

必须能直接看到 `miniprogram/`、`functionsCloud/`、`package.json`、`maintenance/`。看到的是单独一个文件夹就说明没挪平，继续挪。

**看到 `functionsEMAS/`、没有 `functionsCloud/`** → 拿到的是 v1 旧架构，回第 1 步换最新那条，不要在这份代码上继续往下走。

**4. 下 cpt**

官方地址直接下，不要去文档站里翻附件。文档：[opendocs.alipay.com/cloud/089gvu](https://opendocs.alipay.com/cloud/089gvu?pathHash=8a71507d)

```bash
# Windows
curl -L -o cpt.exe https://public-hz.oss.cloudrun.cloudbaseapp.cn/cpt/windows_amd64/cpt.exe

# macOS（Apple 芯片用 darwin_arm64，Intel 用 darwin_amd64）
curl -L -o cpt https://public-hz.oss.cloudrun.cloudbaseapp.cn/cpt/darwin_arm64/cpt
chmod +x cpt
```

放到工作目录根下，校验：

```bash
./cpt.exe --version    # Windows
./cpt --version        # macOS
```

Windows 版约 28 MB，下下来的文件明显偏小（几百 KB）就是被网关拦了、拿回了错误页，重下并核对大小。

**cpt 是单个可执行文件，不是安装包**：不需要运行安装程序，也没有 PATH 概念，放根目录跑 `./cpt.exe` 即可。第 9 步登录、第 17 步部署导入函数都靠它。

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

告诉用户：版本号是多少、代码位置、cpt 可用、依赖装好、系统图片传了几张。版本号是 `v` 开头的发布 tag；选中的是预览版就明写「预览版」，别含糊成「最新正式版」。

## 完成标准

- [ ] 代码来自 Releases 的最新一条（预览版也行，但报告里要标明），`v` 开头，不是 master
- [ ] 根下有 `functionsCloud/`，不是 `functionsEMAS/`
- [ ] 工作目录根下直接能看到 `miniprogram`、`functionsCloud`、`package.json`
- [ ] `cpt.exe`（macOS 为 `cpt`）在工作目录根下，`--version` 有输出
- [ ] `npm install` 成功，没有红色报错
- [ ] COS 桶里有 `系统/` 目录，图片数量对得上

## 卡住了

- GitHub 下载超时 → 先加 `https://ghfast.top/` 或 `https://gh-proxy.com/` 前缀；整个 GitHub 都打不开就走 Gitee 源码包 `https://gitee.com/sysucats/zhongdamaopu/repository/archive/<tag>.zip`（v2.0.1 实测 11.4 MB、806 个文件，结构与 GitHub 完全一致）。都不行才让用户用浏览器下载好 zip 放进工作目录，AI 负责解压。
- 拿到的代码是 v1.8.x/v1.19 之类 → 查版本的接口取反了：Gitee 的 releases 接口**默认正序**，必须带 `direction=desc`；GitHub 用 `releases/latest` 会跳过预览版。两种错都会让你下到旧架构，回第 1 步重取。
- GitHub API 报 `rate limit`/403 → 匿名调用每小时 60 次，等一会儿或直接打开 releases 页面看第一条 tag，一样能拿到版本号。
- 解压后中文文件名乱码 → 用 PowerShell 的 `Expand-Archive` 或 7-Zip 重新解压，不要在 Git Bash 里用 `unzip` 处理带中文的资源目录。
- `npm install` 报证书错误 → 设置 `npm config set strict-ssl false` 只能临时用，优先换 npmmirror 源。
- cpt 下不下来 → 先用文档页 https://opendocs.alipay.com/cloud/089gvu 核对最新地址（路径规律是 `<主机>/cpt/<windows_amd64|darwin_arm64|darwin_amd64|linux_amd64>/cpt`）；仍不行让用户用浏览器下好放进工作目录。不要从第三方站点下。
- COS 上传 403 → 密钥和桶不匹配，或密钥没有 COS 权限；确认 SecretId/Key 是同一个账号下生成的。
