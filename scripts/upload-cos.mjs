// 把 maintenance/initStorage/系统 上传到 COS。
// 用法：node upload-cos.mjs [项目根目录]
// 需要环境变量：COS_BUCKET、COS_REGION、COS_SECRET_ID、COS_SECRET_KEY
// 依赖：npm i --no-save cos-nodejs-sdk-v5

import { createReadStream } from 'node:fs'
import { readdir, stat } from 'node:fs/promises'
import { join, relative, extname, resolve } from 'node:path'
import { createRequire } from 'node:module'

const ROOT = resolve(process.argv[2] || process.cwd())
const SRC = join(ROOT, 'maintenance', 'initStorage', '系统')
const PREFIX = '系统/'
// 依赖装在项目根目录，所以从项目根解析，而不是从本脚本位置
const require = createRequire(join(ROOT, 'package.json'))

const { COS_BUCKET, COS_REGION, COS_SECRET_ID, COS_SECRET_KEY } = process.env
const missing = Object.entries({ COS_BUCKET, COS_REGION, COS_SECRET_ID, COS_SECRET_KEY })
  .filter(([, v]) => !v)
  .map(([k]) => k)

if (missing.length) {
  console.error(`缺少环境变量：${missing.join('、')}`)
  console.error('示例：COS_BUCKET=maopu-1251740905 COS_REGION=ap-guangzhou COS_SECRET_ID=AKID... COS_SECRET_KEY=... node upload-cos.mjs')
  process.exit(1)
}

const TYPES = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml',
}

async function walk(dir) {
  const out = []
  for (const name of await readdir(dir)) {
    const full = join(dir, name)
    if ((await stat(full)).isDirectory()) out.push(...await walk(full))
    else out.push(full)
  }
  return out
}

async function main() {
  try {
    await stat(SRC)
  } catch {
    console.error(`找不到目录：${SRC}`)
    console.error('在项目根目录执行，或把项目根目录作为第一个参数传入。')
    process.exit(1)
  }

  let COS
  try {
    COS = require('cos-nodejs-sdk-v5')
  } catch {
    console.error('缺少依赖，先执行：npm i --no-save cos-nodejs-sdk-v5')
    process.exit(1)
  }

  const cos = new COS({ SecretId: COS_SECRET_ID, SecretKey: COS_SECRET_KEY })
  const files = await walk(SRC)
  console.log(`待上传 ${files.length} 个文件 → cos://${COS_BUCKET}/${PREFIX}`)

  let ok = 0
  const failed = []
  const queue = [...files]

  async function worker() {
    while (queue.length) {
      const file = queue.shift()
      const key = PREFIX + relative(SRC, file).split('\\').join('/')
      try {
        await new Promise((res, rej) => {
          cos.putObject({
            Bucket: COS_BUCKET,
            Region: COS_REGION,
            Key: key,
            Body: createReadStream(file),
            ContentType: TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
          }, (err, data) => (err ? rej(err) : res(data)))
        })
        ok++
        console.log(`  ✓ ${key}`)
      } catch (e) {
        failed.push([key, e.message || String(e)])
        console.error(`  ✗ ${key} — ${e.message || e}`)
      }
    }
  }

  await Promise.all(Array.from({ length: 4 }, worker))
  console.log(`\n完成：成功 ${ok}，失败 ${failed.length}`)
  if (failed.length) process.exit(2)
}

main()
