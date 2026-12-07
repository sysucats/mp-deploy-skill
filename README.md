# 猫谱部署 skill（mp-deploy-skill）

把一份[中大猫谱](https://github.com/sysucats/zhongdamaopu)小程序部署到用户自己的账号下，或者对已经部署好的猫谱做后续维护。装进 WorkBuddy 等支持 skill 的智能体后，用户说一句 **「开始部署猫谱」**，智能体会先问要做哪件事，再带着他一步一步走。

面向非开发者设计：智能体负责所有命令和文件改动，用户只做必须由人在网页或客户端点的部分。

## 能做的八件事

| 用户想干什么 | 入口 | 内容 |
|---|---|---|
| 从零部署一份 | `flows/first-deploy.md` | 16 步：注册小程序、支付宝云、COS、下载正式版代码、改配置、构建 npm、部署云函数与初始数据、环境变量、域名白名单、接口权限、定时触发器、索引、真机验证、发布 |
| 改成本校的猫谱 | `flows/customize.md` | 换名字文案、主题色、图标、校区、第一只猫、徽章，以及照片水印上的名字（含后端云函数兜底） |
| 出预览码 / 上传开发版 | `flows/preview-upload.md` | 上传密钥（IP 白名单要关掉）、`miniprogram-ci` 出码与上传、去后台提审 |
| 发布上线 | `flows/publish.md` | 版本号、关功能、上传、隐私协议、服务类目、提交审核、被拒对策 |
| 配置消息模板 | `flows/message-templates.md` | 四个订阅消息模板的选用、字段核对、小程序端填写 |
| 版本更新 | `flows/update.md` | 备份、取正式版、保留配置、补新增项、重新部署、验证发版 |
| 腾讯云 COS 存文件 | `flows/cos-storage.md` | 密钥与建桶、传系统图片、OSS 环境变量、改图片地址、域名白名单、换桶、照片 403 排查、资源包 |
| 部署出问题 | `references/troubleshooting.md` | 按阶段定位的报错手册 |

## 安装

**从平台一键安装**：在 WorkBuddy 的技能/插件入口上传 `dist/mp-deploy-skill.zip`，或从平台上架页直接安装。

**手动安装**：把整个 `mp-deploy-skill` 目录放到 `~/.workbuddy/skills/` 下（Windows 是 `C:\Users\<用户名>\.workbuddy\skills\`），重启客户端。

安装后在任意任务里说：

> 开始部署猫谱

也可以直接说「改造猫谱」「出个预览码」「上传小程序代码」「猫谱发布上线」「配置消息模板」「更新猫谱代码」，会跳到对应流程。

## 首次部署的 16 步

| 步骤 | 内容 | 谁做 |
|---|---|---|
| 01 | 开工准备：工作目录、Node.js 18（微信开发者工具可选） | 用户装，AI 检查 |
| 02 | 建立 13 项值清单 | AI |
| 03 | 注册小程序，拿 AppID / AppSecret | 用户 |
| 04 | 开通支付宝云，环境名固定 `maopu` | 用户 |
| 05 | 开通腾讯云 COS，建桶 `maopu` | 用户 |
| 06 | 下载最新发布版代码（可能是预览版）、cpt、依赖，上传系统图片 | AI |
| 07 | 改 `appSecret.js` / `config.js` | AI |
| 08 | 构建 npm | AI |
| 09 | 登录并部署后端 | 用户出密钥，AI 执行 |
| 10 | 配六个全局环境变量 | 用户 |
| 11 | 配微信后台域名白名单 | 用户 |
| 12 | 隐私指引与两个接口权限 | 用户 |
| 13 | 配定时触发器 | 用户 |
| 14 | 建索引（可跳过） | 用户 |
| 15 | 预览码扫码验证 | AI 出码，用户扫码 |
| 16 | 发布上线 | 用户 |

进度写在用户工作目录的 `.maopu-deploy/progress.md`，断线重来能接着走，不会重复问已经给过的值。

## 目录结构

```
mp-deploy-skill/
├── SKILL.md              # 入口：触发词、任务菜单、执行规则、进度文件模板
├── flows/                # 任务型流程，一个场景一个文件
│   ├── first-deploy.md   # 首次部署（含 16 步索引）
│   ├── customize.md      # 改造成本校猫谱
│   ├── preview-upload.md # 预览码与上传开发版（miniprogram-ci）
│   ├── publish.md        # 发布上线
│   ├── message-templates.md # 订阅消息模板
│   ├── cos-storage.md    # 腾讯云 COS：建桶、传图、环境变量、换桶排查
│   └── update.md         # 版本更新
├── steps/                # 首次部署的 16 步（01–16）+ 从旧环境搬数据的 17，一步一个文件
├── references/
│   ├── values.md         # 13 项值：从哪拿、什么格式、落到哪
│   ├── project-facts.md  # 仓库、目录、命令、函数、触发器、索引、订阅消息字段
│   └── troubleshooting.md# 按阶段定位的排查手册
├── assets/images/        # 24 张示意图，文中按相对路径引用（不入包，见下）
├── scripts/
│   ├── upload-cos.mjs    # 把系统图片传到 COS
│   ├── mp-ci.mjs         # 出预览码、上传开发版（miniprogram-ci）
│   ├── cpt-pty.mjs       # 伪终端里跑 cpt，自动应答首次创建云函数的提问
│   ├── open-url.mjs      # 用系统默认浏览器打开后台地址
│   └── pack.py           # 校验并打包
└── dist/                 # 打包产物，不入库
```

## 修订

- **改某一步的操作**：只改 `steps/NN-*.md`，其余文件不用动。每步都有固定的「谁做 / 操作 / 完成标准 / 卡住了」结构。
- **改某个场景**：改 `flows/*.md`。首次部署的步骤索引写在 `flows/first-deploy.md`，加步骤要同时改那里。
- **加减任务入口**：改 `SKILL.md` 顶部的任务菜单表；`scripts/pack.py` 会校验 `flows/` 下每个文件都被 SKILL.md 引用，漏挂会报错。
- **换示意图**：把图片放进 `assets/images/`，在文件里用 `![说明](../assets/images/文件名.png)` 引用。打包脚本会检查引用是否存在。
- **写后台地址**：`steps/` 与 `flows/` 里的控制台、后台地址一律写成行内代码（如 `` `https://mp.weixin.qq.com/` ``），不要写成 markdown 链接。智能体据此用 `scripts/open-url.mjs` 在用户自己的浏览器里打开，避免页面落进客户端内置浏览器丢登录态。**新增步骤时不要破坏这个约定。**
- **改项目事实**（新增环境变量、改命令、改触发器表达式、订阅消息字段）：改 `references/project-facts.md`，步骤与流程文件里尽量不重复写。
- **新增报错案例**：加到 `references/troubleshooting.md` 对应的阶段。

改完跑一次：

```bash
python scripts/pack.py
```

它会校验 frontmatter（含开放平台必填字段与未知字段）、图片引用、流程入口、步骤索引，然后生成 `dist/mp-deploy-skill.zip`。打包只收 `SKILL.md` + `flows/` + `steps/` + `references/` + `scripts/` 里的文本文件，`README.md`、`LICENSE`、`.gitignore`、`assets/images/` 一律不入包；协议通过 frontmatter 的 `license: MPL-2.0` 与本仓库地址声明。

**图片不进包**：开放平台禁止上传二进制文件（`.png` 会被跳过），所以 `assets/images/` 不打包；包内所有图片引用在打包时改写成 `https://gitee.com/sysucats/mp-deploy-skill/raw/main/assets/images/<文件名>`，由智能体用系统默认浏览器打开给用户看。仓库里仍用相对路径，本地预览和 GitHub/Gitee 页面照常显示。**换图必须同步推送到远端仓库，否则包里的链接会 404。**

## 远端仓库与发布

两个远端，一个源一个镜像：

| 远端 | 地址 | 角色 |
|---|---|---|
| `origin` | `git@github.com:sysucats/mp-deploy-skill.git` | 源仓库，一切改动以这里为准 |
| `gitee` | `git@gitee.com:sysucats/mp-deploy-skill.git` | 纯镜像，只为国内访问和 `assets/images/` 的 raw 地址 |

Gitee 侧不维护独立历史，两边 commit 号保持一致；Gitee 被人改过或历史分叉，直接强推覆盖，不要在上面做合并。

```bash
git remote add gitee git@gitee.com:sysucats/mp-deploy-skill.git   # 只需配一次
git push origin main
git push gitee main --force
```

`assets/images/` 里的新图**必须两边都推到**：包里用的是 `https://gitee.com/sysucats/mp-deploy-skill/raw/main/assets/images/<文件名>`，只推 GitHub 的话这张图在包里就是 404。

## 与主仓库的关系

本仓库只放部署知识与示意图，**不含猫谱代码**。部署时智能体会从 [Releases](https://github.com/sysucats/zhongdamaopu/releases) 下载最新发布版，所以这里不必跟着代码版本更新；只有流程本身变了才需要改。

- 主仓库：https://github.com/sysucats/zhongdamaopu
- 图文版教程（给人看的）：https://docs.qq.com/doc/DSHhkTXdrTU5ZVVZD
- 主仓库只留一个部署入口页（`maintenance/DEPLOY-ALIPAY-CLOUD.md`）和一份架构说明（`maintenance/ARCHITECTURE.md`），部署步骤都收在本仓库，避免两处各写一遍。

## 协议

MPL-2.0，与主仓库一致。
