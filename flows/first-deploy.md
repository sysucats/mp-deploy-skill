# 流程 · 首次部署

**谁做**：用户操作网页，AI 执行命令 ｜ **耗时**：约 1 小时（含等待审核的并行时间）

## 开工前

1. 读 `references/values.md`，知道这一路要收集哪 13 个值、每个从哪拿。
2. 检查工作目录下 `.maopu-deploy/progress.md`。存在就按记录的当前步骤继续。
3. 不存在就创建 `.maopu-deploy/progress.md`（模板见 `SKILL.md` 末尾）。
4. 用两三句话说明整体要做什么、要准备什么：一个微信号、一个支付宝账号、一个腾讯云账号，大概 1 小时。
5. 读 `steps/01-prepare.md`，开始第 1 步。

## 推进方式

- 一次只做一步。做完用该步末尾的「完成标准」逐项和用户确认，全部通过再进下一步。
- 用户说「继续」「好了」「下一步」时，读下一个 `steps/NN-*.md`。
- 用户中途问别的问题，答完回到原来的步骤，不要跳步。
- 每完成一步立刻更新 `progress.md` 的「当前步骤」和「已完成」。

## 步骤索引

| 步骤 | 文件 | 谁做 |
|---|---|---|
| 01 开工准备 | `steps/01-prepare.md` | 用户装客户端，AI 检查 |
| 02 值清单 | `steps/02-values.md` | AI 建账，用户逐项补 |
| 03 注册小程序 | `steps/03-register-mp.md` | 用户 |
| 04 开通支付宝云 | `steps/04-alipay-cloud.md` | 用户 |
| 05 开通腾讯云 COS | `steps/05-cos.md` | 用户 |
| 06 下载代码与工具 | `steps/06-download.md` | AI |
| 07 改两个配置文件 | `steps/07-config-files.md` | AI |
| 08 构建 npm | `steps/08-build-npm.md` | AI |
| 09 登录并部署后端 | `steps/09-deploy.md` | 用户生成密钥，AI 执行 |
| 10 配环境变量 | `steps/10-env-vars.md` | 用户 |
| 11 配域名白名单 | `steps/11-domains.md` | 用户 |
| 12 申请接口权限 | `steps/12-permissions.md` | 用户 |
| 13 配定时触发器 | `steps/13-trigger.md` | 用户 |
| 14 建索引 | `steps/14-index.md` | 用户（可跳过） |
| 15 跑起来 | `steps/15-run.md` | AI 出预览码，用户扫码 |
| 16 发布上线 | `steps/16-publish.md` | 用户 |

第 12 步审核要几小时到一天，进第 4 步后就提醒用户尽早提交，不要卡在这里等。

## 全部做完之后

问用户要不要继续做下面两件事，都属于可选：

- 改成自己学校的样子 → `flows/customize.md`
- 配置订阅消息模板（不配的话，照片审核通过后用户收不到通知）→ `flows/message-templates.md`
