#!/usr/bin/env python3
"""统一同步入口。

用法:
    python3 Plugins/sync/sync_all.py --check   # 只查漂移，不写入
    python3 Plugins/sync/sync_all.py --apply   # 同步并写入，同步后自动校验

流程(与原 Actions sync.yml 一致):
    sync_external -> localize --update -> rewrite -> sync_qx -> validate
*.shared.js 本地适配版永不被覆盖(各子脚本落位不指向 shared 版，
且本入口在 --apply 前后核对 shared 文件哈希，变化则回滚)。
校验失败时回滚本次改动文件并报告。
"""
import hashlib, os, subprocess, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

def run(args):
    print(f"\n== {' '.join(args)} ==", flush=True)
    return subprocess.run([sys.executable] + args, cwd=ROOT).returncode

def shared_hashes():
    out = {}
    for f in glob.glob(os.path.join(ROOT, "Plugins/scripts/**/*.shared.js"), recursive=True):
        out[os.path.relpath(f, ROOT)] = hashlib.sha256(open(f, "rb").read()).hexdigest()
    return out

def changed_files():
    r = subprocess.run(["git", "status", "--porcelain"], cwd=ROOT, capture_output=True, text=True)
    return [l[3:] for l in r.stdout.splitlines() if l.strip()]

def main():
    mode = "--apply" if "--apply" in sys.argv else "--check"
    before_shared = shared_hashes()
    before_changed = set(changed_files())
    steps = [
        [os.path.join(HERE, "sync_external.py")] + (["--check"] if mode == "--check" else []),
    ]
    if mode == "--apply":
        steps += [[os.path.join(HERE, "localize.py"), "--update"],
                  [os.path.join(HERE, "rewrite.py")],
                  [os.path.join(HERE, "sync_qx.py")]]
    else:
        steps += [[os.path.join(HERE, "sync_qx.py"), "--check"],
                  [os.path.join(HERE, "check_scripts.py")]]
    rc = 0
    for s in steps:
        rc |= run(s)
    # shared 版保护核对
    after_shared = shared_hashes()
    tampered = [p for p, h in before_shared.items() if after_shared.get(p) != h]
    if tampered:
        print("警告: shared 版被改动，回滚:", tampered)
        subprocess.run(["git", "checkout", "--"] + tampered, cwd=ROOT)
        rc = 1
    # 同步后校验，失败回滚本次改动
    print("\n== validate ==", flush=True)
    vrc = subprocess.run([sys.executable, os.path.join(HERE, "validate_plugins.py"), ROOT], cwd=ROOT).returncode
    if vrc != 0 and mode == "--apply":
        new_changed = [f for f in changed_files() if f not in before_changed]
        print("校验失败，回滚本次改动:", new_changed)
        if new_changed:
            subprocess.run(["git", "checkout", "--"] + new_changed, cwd=ROOT)
        rc = 1
    print(f"\n同步{'检查' if mode=='--check' else ''}完成，退出码 {rc}")
    return rc

if __name__ == "__main__":
    sys.exit(main())
