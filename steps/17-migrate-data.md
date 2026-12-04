# 17 导入历史数据（可选）

只在**从旧环境搬数据**时需要。全新部署可以跳过：`npm run deploy` 已经灌好
`science` / `setting` 的初始数据，其他集合等用户产生。

完整流程在仓库的 `maintenance/migrate/README.md`，这里只列会踩到的点和顺序。

## 从 EMAS 导出备份

旧库在支付宝云 EMAS 上的，不用自己 mongodump，控制台能直接下载：

1. 进 [支付宝云 EMAS 控制台](https://open.alipay.com/develop/manage)，选中旧空间 → 左侧 **云数据库**。
2. 切到 **备份** 标签页。
3. 点右上角 **下载备份**，选可下载备份时间点（列表里选最近的、数据齐的那个）。
4. 弹窗右侧「待下载集合」里勾选集合。**这个列表有滚动条，滚到底把集合全部勾上**——只勾看得见的那几个，用户、照片、徽章就全丢了。
5. 点 **下载备份**，得到一个 `xxxxxxxx.tar.gz`。

把那个 tar.gz 交给 AI，后面第 1 步起由 AI 解包、导入、校验。

![云数据库 → 备份 → 下载备份：右侧勾选集合时注意滚动条，要全选](../assets/images/emas-backup.png)

## 前提

用户手里得有一份备份，两种来源都行：上面导出的 `tar.gz`，或者一批现成的 `*.bson.gz` + `*.metadata.json.gz`。

拿不到备份就没法搬历史照片、用户和徽章——这些不是配置，是从零积不出来的。

## 顺序

1. **解包到 `data-migration/`**（该目录已被 `.gitignore` 忽略，别提交）

   ```bash
   mkdir -p data-migration && tar -xzf dump.tar.gz -C data-migration/
   cd maintenance/migrate && npm install && cd -
   node maintenance/migrate/extract.mjs
   ```

2. **看计划**，确认哪些集合要导、哪些跳过

   ```bash
   node maintenance/migrate/run.mjs --plan
   ```

   默认规则（`maintenance/migrate/schema.mjs`）：
   - `app_secret` 不导，且清空云端残留——里面有明文 `MP_SECRET` / `OSS_SECRET_KEY`，
     现在这些改由环境变量提供
   - `badge_rank` / `photo_rank` 不导，由 `timeTrigger` 重算

3. **部署导入函数**（一次性，导完要删）

   ```bash
   cpt cloudbase fn deploy migrate -e <环境名> --create
   ```

   首次创建问运行环境时选 **NODE JS 18**（和业务函数一致），其余回车。
   `secret.js` 由 `run.mjs` 首次运行时生成，已被 `.gitignore` 忽略；
   文件不存在时该函数整体禁用，所以**部署完不代表能调**，这是刻意的。

4. **清库 + 导入 + 校验**

   ```bash
   node maintenance/migrate/run.mjs --all --yes
   ```

   - 分批上限 1000 条（平台 `add()` 单次上限），串行、失败重试 3 次
   - 跑完必须看到「全部一致」和「日期字段已还原为 Date」

5. **重算榜单**

   控制台试运行 `timeTrigger`，参数 `{"force_rank": true}`。

6. **关掉写入口**

   ```bash
   cpt cloudbase fn remove migrate -e <环境名>
   node maintenance/scripts/typecheck.mjs
   ```

## 完成标准

- [ ] `--plan` 的输出给用户看过，要清哪些集合双方确认过
- [ ] 导入跑完，终端出现「全部一致」与「日期字段已还原为 Date」
- [ ] `timeTrigger` 带 `{"force_rank": true}` 试运行过，榜单有数
- [ ] `migrate` 函数已 `fn remove` 删掉，写入口关闭
- [ ] `git status` 里看不到 `data-migration/`
- [ ] `progress.md` 记下导入结果和遗留问题

## 别做的事

- 不要把 `data-migration/` 提交进仓库：里面有真实用户 openid、昵称、头像地址和照片链接。
- 不要跳过 `--plan` 直接 `--all`：清库是不可逆的，先看清楚要清哪些集合。
- 不要在导入后立刻 `npm run deploy`：`initData` 只在集合为空时写入，顺序反了不影响，
  但会把刚导进去的 `setting` 当成「已有数据」跳过初始配置合并。

## 常见报错

见 `maintenance/migrate/README.md` 的「排错」表。最容易遇到的是
`参数 data 最大长度 1000`——改 `MAX_DOCS` 时要同时改
`maintenance/migrate/run.mjs` 和 `functionsCloud/migrate/index.js`，两边必须一致。
