#!/usr/bin/env python3
"""校验并打包 mp-deploy-skill。

用法: python scripts/pack.py
产物: dist/mp-deploy-skill.zip（顶层目录 mp-deploy-skill/）
"""
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME = ROOT.name
SKIP_DIRS = {".git", "dist", "__pycache__"}
SKIP_FILES = {".DS_Store", ".gitignore", "README.md", "LICENSE"}
IMAGE_BASE = "https://gitee.com/sysucats/mp-deploy-skill/raw/main/assets/images/"
IMAGE_REF = re.compile(r"\((?:\.\./|\./)*assets/images/([^)\s]+)\)")
OPEN_REQUIRED = ("display_name", "display_name_en", "description_zh",
                 "description_en", "version", "author")
OPEN_ONLY = {"name", "display_name", "display_name_en", "description",
             "description_zh", "description_en", "version", "author",
             "examples_zh", "examples_en", "allowed-tools", "license", "metadata"}


def fail(msg):
    print(f"✗ {msg}")
    sys.exit(1)


def check_frontmatter():
    text = (ROOT / "SKILL.md").read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        fail("SKILL.md 缺少 YAML frontmatter")
    fm = m.group(1)
    keys = [l.split(":")[0].strip() for l in fm.splitlines()
            if l and not l.startswith((" ", "-"))]
    unknown = [k for k in keys if k not in OPEN_ONLY]
    if unknown:
        fail(f"frontmatter 含开放平台不认识的字段：{unknown}")
    for key in ("name", "description") + OPEN_REQUIRED:
        if not re.search(rf"^{key}:\s*\S", fm, re.M):
            fail(f"frontmatter 缺少 {key}")
    name = re.search(r"^name:\s*(\S+)", fm, re.M).group(1)
    if name != NAME:
        fail(f"frontmatter name 是 {name}，目录名是 {NAME}，两者必须一致")
    desc = re.search(r"^description:\s*(.+)$", fm, re.M).group(1).strip()
    if len(desc) < 40:
        fail("description 太短，写清用途和触发场景")
    return text


def to_remote_images(text):
    """把 ../assets/images/x.png 换成公网地址：平台禁止打包二进制文件。"""
    return IMAGE_REF.sub(lambda m: f"({IMAGE_BASE}{m.group(1)})", text)


def check_images(skill_text):
    md_files = [ROOT / "SKILL.md"]
    for sub in ("steps", "flows", "references"):
        md_files += sorted((ROOT / sub).glob("*.md"))
    missing = []
    total = 0
    for md in md_files:
        for ref in re.findall(r"!\[[^\]]*\]\(([^)]+)\)", md.read_text(encoding="utf-8")):
            total += 1
            p = (md.parent / ref).resolve()
            if not p.is_file():
                missing.append(f"{md.relative_to(ROOT)} → {ref}")
    if missing:
        fail("图片引用不存在：\n  " + "\n  ".join(missing))
    return total


def check_steps(skill_text):
    steps = sorted((ROOT / "steps").glob("*.md"))
    if len(steps) < 10:
        fail(f"steps 只有 {len(steps)} 个文件，步骤缺失")
    for s in steps:
        body = s.read_text(encoding="utf-8")
        if "## 完成标准" not in body:
            fail(f"{s.name} 缺少「完成标准」小节")
    index = (ROOT / "flows" / "first-deploy.md").read_text(encoding="utf-8")
    refs = set(re.findall(r"steps/(\d{2}-[^`\s]+\.md)", index + skill_text))
    for f in (ROOT / "flows").glob("*.md"):
        refs |= set(re.findall(r"steps/(\d{2}-[^`\s]+\.md)", f.read_text(encoding="utf-8")))
    actual = {s.name for s in steps}
    if refs - actual:
        fail(f"引用了不存在的步骤文件：{sorted(refs - actual)}")
    if actual - refs:
        fail(f"这些步骤没有任何入口引用（SKILL.md / flows 都没挂）：{sorted(actual - refs)}")
    return len(steps)


def check_flows(skill_text):
    flows = sorted(p.name for p in (ROOT / "flows").glob("*.md"))
    if not flows:
        fail("flows/ 为空")
    listed = set(re.findall(r"`flows/([^`]+\.md)`", skill_text))
    missing = sorted(set(flows) - listed)
    if missing:
        fail(f"这些流程没有在 SKILL.md 里挂上入口：{missing}")
    for name in sorted(listed):
        if not (ROOT / "flows" / name).is_file():
            fail(f"SKILL.md 引用了不存在的 flows/{name}")
    return len(flows)


def main():
    skill_text = check_frontmatter()
    n_img = check_images(skill_text)
    n_step = check_steps(skill_text)
    n_flow = check_flows(skill_text)

    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    out = dist / f"{NAME}.zip"
    if out.exists():
        out.unlink()

    count = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(ROOT.rglob("*")):
            if not p.is_file():
                continue
            rel = p.relative_to(ROOT)
            posix = rel.as_posix()
            if any(part in SKIP_DIRS for part in rel.parts) or p.name in SKIP_FILES:
                continue
            if posix.startswith("assets/images/"):
                continue
            if p.suffix == ".md":
                z.writestr(f"{NAME}/{posix}", to_remote_images(p.read_text(encoding="utf-8")))
            else:
                z.write(p, f"{NAME}/{posix}")
            count += 1

    size = out.stat().st_size / 1024
    print(f"✓ frontmatter 正常")
    print(f"✓ {n_flow} 个流程、{n_step} 个步骤，{n_img} 处图片引用全部存在")
    print(f"✓ 图片 {n_img} 处改写为公网链接，assets/images/ 不入包")
    print(f"✓ 打包 {count} 个文件 → {out}（{size:.0f} KB）")


if __name__ == "__main__":
    main()
