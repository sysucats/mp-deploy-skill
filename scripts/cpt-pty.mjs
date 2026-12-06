// 在伪终端里跑 cpt（或包着 cpt 的部署脚本）。
//
// cpt 在非交互环境下碰到「请选择运行环境 / 运行内存 / 函数模版类型 / 函数描述」时会直接失败：
//   获取输入信息失败：Incorrect function.
// 这个脚本用 ConPTY（node-pty）把命令跑在一个假终端里，按固定节奏回车走默认值。
//
// 用法：
//   node scripts/cpt-pty.mjs --root . -- node maintenance/scripts/deploy.mjs          # 首选：整条部署
//   node scripts/cpt-pty.mjs --root . -- cpt cloudbase fn deploy unionOp -e maopu --create
//
// 参数：
//   --root <目录>    项目根（找 cpt、cloudbaserc.json、装 node-pty 的地方），默认当前目录
//   --timeout <秒>   整体超时，默认 1800
//   --press <秒>     判定「卡在提问上」的空闲秒数，默认 1.5；有输出时不打扰
//   --                 之后的参数就是要跑的命令；`cpt` / `node` 会自动换成绝对路径

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const argv = process.argv.slice(2)
const sep = argv.indexOf('--')
let ROOT = process.cwd()
let timeout = 1800
let idleGap = 1.5
const tail = sep === -1 ? argv : argv.slice(0, sep)
const cmdArgs = sep === -1 ? [] : argv.slice(sep + 1)
for (let i = 0; i < tail.length; i++) {
  if (tail[i] === '--root') ROOT = path.resolve(tail[++i])
  else if (tail[i] === '--timeout') timeout = Number(tail[++i])
  else if (tail[i] === '--press') idleGap = Number(tail[++i])
}
ROOT = path.resolve(ROOT)
if (!cmdArgs.length) {
  console.error('用法: node scripts/cpt-pty.mjs --root <项目根> -- <命令 参数...>')
  process.exit(2)
}

function onPath(name) {
  const exts = process.platform === 'win32' ? ['', '.exe', '.cmd', '.bat'] : ['']
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    for (const ext of exts) {
      if (!dir) continue
      const p = path.join(dir, name + ext)
      if (fs.existsSync(p)) return p
    }
  }
  return ''
}

function resolveCmd(name) {
  if (name === 'node') return process.execPath
  if (name === 'cpt') {
    for (const n of ['cpt.exe', 'cpt']) {
      const p = path.join(ROOT, n)
      if (fs.existsSync(p)) return p
    }
    return onPath('cpt')
  }
  return onPath(name) || name
}

const CMD = resolveCmd(cmdArgs[0])
if (!CMD) {
  console.error(`找不到 ${cmdArgs[0]}。cpt 需要先放到项目根目录（Windows 是 cpt.exe）。`)
  process.exit(1)
}
if (cmdArgs[0] === 'cpt' && !path.isAbsolute(CMD)) {
  console.error(`在 ${ROOT} 和 PATH 里都没找到 cpt（Windows 是 cpt.exe）。先把 cpt 放到项目根目录。`)
  process.exit(1)
}

const stripAnsi = (s) => s
  .replace(/\u001b\][^\u0007]*\u0007/g, '')
  .replace(/\u001b\[[0-9;?]*[a-zA-Z]/g, '')

async function loadPty() {
  const resolve = () => createRequire(path.join(ROOT, 'cpt-pty-resolver.cjs')).resolve('node-pty')
  let entry
  try {
    entry = resolve()
  } catch {
    console.log('安装 node-pty（一次性，用来应答 cpt 的交互提问）…')
    const r = spawnSync('npm', ['install', 'node-pty', '--no-save', '--no-audit', '--no-fund'], {
      cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32',
    })
    try {
      entry = resolve()
    } catch {
      console.error(`node-pty 装不上（npm 退出码 ${r.status}）。可以自己在终端里跑一次：`)
      console.error(`  ${cmdArgs.join(' ')}`)
      console.error('遇到提问一路回车：运行环境 NODE JS 18、内存 1 GB、模板 普通函数、描述留空。')
      process.exit(1)
    }
  }
  return await import(pathToFileURL(entry).href)
}

const pty = await loadPty()
const child = pty.spawn(CMD, cmdArgs.slice(1), { cols: 160, rows: 50, cwd: ROOT })
let raw = ''
let lastData = Date.now()
let lastPress = 0
let presses = 0
let done = false

const finish = (code) => {
  if (done) return
  done = true
  clearInterval(ticker)
  clearTimeout(killTimer)
  const text = stripAnsi(raw)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l && !/^[▀▄▖▗▘▝ ]*$/.test(l))
  // cpt 的进度帧会重复刷同一句，去重后只留最后几行
  const seen = new Set()
  const lines = []
  for (const l of text) {
    if (seen.has(l)) continue
    seen.add(l)
    lines.push(l)
  }
  console.log(lines.slice(-16).join('\n'))
  process.exit(code)
}

// cpt 的进度条一直在刷屏；一旦安静下来超过 idleGap，说明它卡在提问上，回车取默认值。
// 默认值依次是：NODE JS 18 / 1 GB / 普通函数 / 空描述。
const ticker = setInterval(() => {
  if (done) return
  const now = Date.now()
  if (now - lastData < idleGap * 1000) return
  if (now - lastPress < idleGap * 1000) return
  if (presses >= 60) return
  presses++
  lastPress = now
  try { child.write('\r') } catch {}
}, 400)

const killTimer = setTimeout(() => {
  console.error(`超时 ${timeout} 秒，结束进程`)
  try { child.kill() } catch {}
  finish(124)
}, timeout * 1000)

child.onData((d) => { raw += d; lastData = Date.now() })
child.onExit(({ exitCode }) => {
  if (process.env.CPT_PTY_DEBUG) fs.writeFileSync(process.env.CPT_PTY_DEBUG, raw)
  finish(exitCode)
})
