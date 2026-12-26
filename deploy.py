#!/usr/bin/env python3
"""Publish to GitLab Pages.

First time:  python3 deploy.py git@gitlab.com:YOUR_NAME/spin-to-win.git
Updates:     python3 deploy.py
"""
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def git(*args, check=True):
    return subprocess.run(["git", *args], cwd=ROOT, check=check)


def quiet(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)


def main():
    if not shutil.which("git"):
        sys.exit("Please install git first: https://git-scm.com/downloads")
    subprocess.run([sys.executable, str(ROOT / "check.py")], check=True)

    if not (ROOT / ".git").exists():
        git("init")
        git("symbolic-ref", "HEAD", "refs/heads/main")

    has_remote = quiet("remote", "get-url", "origin").returncode == 0
    if len(sys.argv) > 1:
        git("remote", "set-url" if has_remote else "add", "origin", sys.argv[1])
    elif not has_remote:
        sys.exit(__doc__)

    git("add", "-A")
    if quiet("diff", "--cached", "--quiet").returncode != 0:
        git("commit", "-m", "Update Spin to Win")
    git("push", "-u", "origin", "HEAD")
    print("\nPushed! Watch Build > Pipelines in GitLab, then find your link under Deploy > Pages.")


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as err:
        sys.exit(f"\nStopped: a step failed (exit code {err.returncode}). See the message above.")
