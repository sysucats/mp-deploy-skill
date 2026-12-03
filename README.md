# 猫谱部署 skill（mp-deploy-skill）

把一份[中大猫谱](https://github.com/sysucats/zhongdamaopu)小程序从零部署到用户自己的账号下。装进 WorkBuddy 等支持 skill 的智能体后，用户只要说一句 **「开始部署猫谱」**，智能体就会带着他一步一步走完：注册小程序、开支付宝云、开腾讯云 COS、下载正式版代码、改配置、构建 npm、部署云函数与初始数据、配环境变量和域名、申请接口权限、配定时触发器、建索引、真机验证、发布上线。

面向非开发者设计：智能体负责所有命令和文件改动，用户只做必须由人在网页或客户端点的部分。

## 安装

**从平台一键安装**：在 WorkBuddy 的技能/插件入口上传 `dist/mp-deploy-skill.zip`，或从平台上架页直接安装。

**手动安装**：把整个 `mp-deploy-skill` 目录放到 `~/.workbuddy/skills/` 下（Windows 是 `C:\Users\<用户名>\.workbuddy\skills\`），重启客户端。

安装后在任意任务里说：

> 开始部署猫谱

也可以说「部署猫谱小程序」「帮我搭一个猫谱」。

## 它会做什么

| 步骤 | 内容 | 谁做 |
|---|---|---|
| 01 | 开工准备：工作目录、微信开发者工具、Node.js 18 | 用户装，AI 检查 |
| 02 | 建立 13 项值清单 | AI |
| 03 | 注册小程序，拿 AppID / AppSecret | 用户 |
| 04 | 开通支付宝云，环境名固定 `maopu` | 用户 |
| 05 | 开通腾讯云 COS，建桶 `maopu` | 用户 |
| 06 | 下载最新正式版代码、cpt、依赖，上传系统图片 | AI |
| 07 | 改 `appSecret.js` / `config.js` | AI |
| 08 | 构建 npm | AI |
| 09 | 登录并部署后端 | 用户出密钥，AI 执行 |
| 10 | 配六个全局环境变量 | 用户 |
| 11 | 配微信后台域名白名单 | 用户 |
| 12 | 隐私指引与两个接口权限 | 用户 |
| 13 | 配定时触发器 | 用户 |
| 14 | 建索引（可跳过） | 用户 |
| 15 | 部署指引自检 + 预览码 | 用户点，AI 出码 |
| 16 | 发布上线 | 用户 |

进度写在用户工作目录的 `.maopu-deploy/progress.md`，断线重来能接着走，不会重复问已经给过的值。

## 目录结构

```
mp-deploy-skill/
├── SKILL.md              # 入口：触发词、执行规则、步骤索引、进度文件模板
├── steps/                # 16 个步骤，一步一个文件，按需加载
├── references/
│   ├── values.md         # 13 项值：从哪拿、什么格式、落到哪
│   ├── project-facts.md  # 仓库、目录、命令、函数、触发器、索引等事实
│   └── troubleshooting.md# 按阶段定位的排查手册
├── assets/images/        # 9 张示意图，步骤里按相对路径引用
├── scripts/
│   ├── upload-cos.mjs    # 把系统图片传到 COS
│   └── pack.py           # 校验并打包
└── dist/                 # 打包产物，不入库
```

## 修订

- **改某一步的文案或操作**：只改 `steps/NN-*.md`，其余文件不用动。每步都有固定的「谁做 / 操作 / 完成标准 / 卡住了」结构，照着填。
- **加一步或调顺序**：新建或重命名 `steps/` 里的文件，同时改 `SKILL.md` 的步骤索引表——`scripts/pack.py` 会校验两者是否一致，对不上会报错。
- **换示意图**：把图片放进 `assets/images/`，在步骤文件里用 `![说明](../assets/images/文件名.png)` 引用。打包脚本会检查每个引用是否存在。
- **改项目事实**（新增环境变量、改命令、改触发器表达式）：改 `references/project-facts.md`，步骤文件里尽量不重复写这些内容。
- **新增报错案例**：加到 `references/troubleshooting.md` 对应的阶段。

改完跑一次：

```bash
python scripts/pack.py
```

它会校验 frontmatter、图片引用、步骤索引，然后生成 `dist/mp-deploy-skill.zip`。

## 与主仓库的关系

本仓库只放部署知识与示意图，**不含猫谱代码**。部署时智能体会从 [Releases](https://github.com/sysucats/zhongdamaopu/releases/latest) 下载最新正式版，所以这里不需要跟着代码版本更新；只有部署流程本身变了才需要改。

- 主仓库：https://github.com/sysucats/zhongdamaopu
- 图文版教程（给人看的）：https://docs.qq.com/doc/DSHhkTXdrTU5ZVVZD
- 开发者版部署文档：主仓库 `maintenance/DEPLOY-ALIPAY-CLOUD.md`

## 协议

MPL-2.0，与主仓库一致。
