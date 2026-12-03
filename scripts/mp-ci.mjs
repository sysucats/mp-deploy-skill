// 用 miniprogram-ci 命令行预览 / 上传猫谱小程序，等价开发者工具的「预览」「上传」。
//
// 用法（在项目根目录）:
//   node <skill目录>/scripts/mp-ci.mjs preview [--page pages/genealogy/genealogy] [--query a=1]
//   node <skill目录>/scripts/mp-ci.mjs upload  [--version 1.20.6] [--desc "本次改动"]
//
// 公共参数:
//   --root <目录>          项目根目录，默认当前目录（要有 project.config.json）
// 环境变量:
//   MP_PRIVATE_KEY_PATH   上传密钥路径，默认 <项目根>/private.<appid>.key
//   MP_ROBOT              上传机器人号，默认 1
//
// 依赖：项目根目录已 npm install（miniprogram-ci 在根 node_modules 里）。
// 上传密钥：小程序后台 → 开发管理 → 开发设置 → 小程序代码上传 → 生成并下载密钥，
//   并把本机公网 IP 加进同一页的 IP 白名单，否则报 80082 invalid ip。

import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const argv = process.argv.slice(2)
const action = argv[0]
const flags = {}
for (let i = 1; i < argv.length; i++) {
  const a = argv[i]
  if (a.startsWith('--')) flags[a.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true
}

if (!['preview', 'upload'].includes(action)) {
  console.error('用法: node mp-ci.mjs <preview|upload> [--root <项目根>] [--version x.y.z] [--desc 备注] [--page 路径] [--query a=1]')
  process.exit(1)
}

const ROOT = path.resolve(flags.root || process.cwd())

function die(msg, hint) {
  console.error(`[error] ${msg}`)
  if (hint) console.error(hint)
  process.exit(1)
}

const cfgPath = path.join(ROOT, 'project.config.json')
if (!fs.existsSync(cfgPath)) {
  die(`在 ${ROOT} 找不到 project.config.json`, '  --root 要指向工作目录根（能看到 project.config.json 的那一层，不是里面的 miniprogram/）')
}

const require = createRequire(path.join(ROOT, 'package.json'))
let ci
try {
  ci = require('miniprogram-ci')
} catch {
  die('项目根目录没有装 miniprogram-ci', '  先在项目根目录执行：npm install')
}

const { appid } = JSON.parse(fs.readFileSync(cfgPath, 'utf8'))
const keyPath = process.env.MP_PRIVATE_KEY_PATH || path.join(ROOT, `private.${appid}.key`)
if (!fs.existsSync(keyPath)) {
  die(`找不到上传密钥：${keyPath}`,
    '  小程序后台 → 开发管理 → 开发设置 → 小程序代码上传 → 生成并下载密钥\n' +
    `  下载后放到项目根目录并改名 private.${appid}.key`)
}

const project = new ci.Project({
  appid,
  type: 'miniProgram',
  projectPath: ROOT,
  privateKeyPath: keyPath,
  // 只把小程序本体传上去：云函数、脚本、维护文档、密钥都不进包
  ignores: [
    'node_modules/**/*',
    'functionsCloud/**/*',
    'functionsEMAS/**/*',
    'wb_code/**/*',
    'data-migration/**/*',
    'readme/**/*',
    'maintenance/**/*',
    'badgeAssets/**/*',
    '.git/**/*',
    'preview-qrcode.png',
    'cpt.exe',
    'cloudbaserc*.json',
    'release-notes-*.md',
    'private.*',
    '*.key',
  ],
})

const progress = (t) => {
  process.stdout.write(`\r[${t._msg || ''}] ${t._status === 'done' ? 100 : t._progress || 0}%    `)
}

// miniprogram-ci 会在项目根目录建一个 32 位 hex 的空临时目录且不清理，跑完顺手删掉
function cleanTempDirs() {
  for (const name of fs.readdirSync(ROOT)) {
    if (!/^[0-9a-f]{32}$/.test(name)) continue
    const dir = path.join(ROOT, name)
    try {
      if (fs.statSync(dir).isDirectory() && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir)
    } catch { /* 被占用就算了 */ }
  }
}

// subPackageInfo 会把每个分包页都列一遍，只报主包/总包两个关键数字
function reportPack(res) {
  for (const p of res?.subPackageInfo || []) {
    if (!/^__(APP|FULL)__$/.test(p.name || '')) continue
    const label = p.name === '__FULL__' ? '总包' : '主包'
    console.log(`${label}: ${(p.size / 1024 / 1024).toFixed(2)} MB`)
  }
}

const start = Date.now()

if (action === 'preview') {
  const dest = path.join(ROOT, 'preview-qrcode.png')
  const res = await ci.preview({
    project,
    desc: `CI 预览 ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    // 用 project.config.json 里的编译设置（含 minified:true）；手动 minify:false 会因源码超 2MB 被拒
    setting: { useProjectConfig: true },
    qrcodeFormat: 'image',
    qrcodeOutputDest: dest,
    ...(flags.page ? { pagePath: flags.page } : {}),
    ...(flags.query ? { searchQuery: flags.query } : {}),
    onProgressUpdate: progress,
  })
  cleanTempDirs()
  console.log(`\n编译通过，耗时 ${((Date.now() - start) / 1000).toFixed(1)}s`)
  console.log(`二维码：${dest}`)
  reportPack(res)
} else {
  const cfg = fs.readFileSync(path.join(ROOT, 'miniprogram/config.js'), 'utf8')
  const fromConfig = (cfg.match(/app_version:\s*"v?([\d.]+)"/) || [])[1]
  const version = flags.version || fromConfig
  if (!version) die('没能从 miniprogram/config.js 读到 app_version，用 --version 显式传一个，如 --version 1.20.7')
  const desc = flags.desc || `v${version} 更新`
  const res = await ci.upload({
    project,
    version,
    desc,
    setting: { useProjectConfig: true },
    robot: Number(process.env.MP_ROBOT || 1),
    onProgressUpdate: progress,
  })
  cleanTempDirs()
  console.log(`\n上传完成 v${version}，耗时 ${((Date.now() - start) / 1000).toFixed(1)}s`)
  reportPack(res)
  console.log('下一步：小程序后台 → 管理 → 版本管理 → 开发版本 → 提交审核')
}
