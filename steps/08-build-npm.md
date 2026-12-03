# 第 8 步 · 构建 npm

**谁做**：AI ｜ **耗时**：约 5 分钟 ｜ **前置**：第 7 步完成

## 目标

生成 `miniprogram/miniprogram_npm`，让小程序能引用 npm 包。

## 操作

### AI 做

在项目根目录依次执行：

```bash
npm install
cd miniprogram && npm install && cd ..
npm run build:npm
```

三件事分别是：装 `miniprogram-ci`、装小程序自己的依赖、把依赖打成小程序能用的形式。

成功标志：最后一行输出形如「小程序包: 3，其他: 2」，并且 `miniprogram/miniprogram_npm` 目录存在。

```bash
ls miniprogram/miniprogram_npm
```

## 完成标准

- [ ] 两次 `npm install` 都没有红色报错
- [ ] `npm run build:npm` 输出「小程序包: 数字，其他: 数字」
- [ ] `miniprogram/miniprogram_npm` 已生成且非空

## 卡住了

- `npm run build:npm` 报找不到模块 → 先确认根目录 `npm install` 成功，`node_modules/miniprogram-ci` 存在。
- 构建完目录是空的 → 检查 `miniprogram/package.json` 里是否有 `dependencies`，依赖没装上就重跑 `cd miniprogram && npm install`。
- 报「没有找到 project.config.json」→ 命令跑错目录了，必须在项目根目录（能看到 `package.json` 的那层）执行。
- 网络慢 → `npm config set registry https://registry.npmmirror.com` 后重试。
