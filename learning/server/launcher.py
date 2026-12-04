#!/usr/bin/env python3
"""PyQuest launcher.

Creates ``server/.venv`` (once), installs ``requirements-pc.txt`` into it (only when the
file changed), then starts ``pyquest_server.py`` with the venv's Python.

Usage:  python launcher.py [--lan] [--port N] [--open] [--no-install] [other server args]
Works on Windows and Linux.  Needs Python 3.11 or newer.
"""

from __future__ import annotations

import argparse
import hashlib
import os
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
VENV = HERE / ".venv"
REQUIREMENTS = HERE / "requirements-pc.txt"
SERVER = HERE / "pyquest_server.py"
STAMP = VENV / ".pyquest-requirements.sha256"
IS_WINDOWS = os.name == "nt"
VENV_PYTHON = VENV / ("Scripts/python.exe" if IS_WINDOWS else "bin/python")


def say(msg: str = "") -> None:
    print(msg, flush=True)


def check_python() -> None:
    if sys.version_info < (3, 11):
        v = ".".join(map(str, sys.version_info[:3]))
        say(f"PyQuest needs Python 3.11 or newer, but this is Python {v}.")
        if IS_WINDOWS:
            say("Install a current Python from https://www.python.org/downloads/ "
                "(tick 'Add python.exe to PATH'), then run this again.")
        else:
            say("Install a newer Python (e.g. 'sudo apt install python3.12 python3.12-venv') "
                "and run:  python3.12 launcher.py")
        sys.exit(1)


def venv_works() -> bool:
    if not VENV_PYTHON.exists():
        return False
    try:
        r = subprocess.run([str(VENV_PYTHON), "-c", "import sys, pip; print(sys.version_info[:2])"],
                           capture_output=True, timeout=60)
        return r.returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def venv_hint() -> None:
    say()
    say("Could not create the virtual environment.")
    if IS_WINDOWS:
        say("Reinstall Python from python.org and keep 'pip' and 'venv' ticked in the installer.")
    else:
        say("On Debian/Ubuntu/Raspberry Pi OS the venv module is a separate package:")
        say("    sudo apt install python3-venv")
        say("(on other distributions install the package that provides 'ensurepip'/'venv'),")
        say("then run this again.")


def ensure_venv() -> None:
    if venv_works():
        return
    if VENV.exists():
        say("The existing .venv is broken or from another system - recreating it ...")
        shutil.rmtree(VENV, ignore_errors=True)
    say("Creating virtual environment in server/.venv (first start only) ...")
    try:
        r = subprocess.run([sys.executable, "-m", "venv", str(VENV)])
        ok = r.returncode == 0
    except OSError:
        ok = False
    if not ok or not venv_works():
        shutil.rmtree(VENV, ignore_errors=True)  # don't leave a half-made venv behind
        venv_hint()
        sys.exit(1)


def requirements_hash() -> str:
    h = hashlib.sha256()
    h.update(REQUIREMENTS.read_bytes())
    # a venv rebuilt for another Python needs a fresh install
    h.update(subprocess.run([str(VENV_PYTHON), "-c", "import sys;print(sys.version)"],
                            capture_output=True, text=True).stdout.encode())
    return h.hexdigest()


def requirement_lines() -> list[str]:
    out = []
    for line in REQUIREMENTS.read_text(encoding="utf-8").splitlines():
        line = line.split("#", 1)[0].strip()
        if line:
            out.append(line)
    return out


def pip_install(args: list[str]) -> bool:
    cmd = [str(VENV_PYTHON), "-m", "pip", "install", "--disable-pip-version-check", *args]
    try:
        return subprocess.run(cmd).returncode == 0
    except OSError:
        return False


def install_requirements() -> None:
    if not REQUIREMENTS.exists():
        say("requirements-pc.txt not found - skipping package install.")
        return
    digest = requirements_hash()
    if STAMP.exists() and STAMP.read_text().strip() == digest:
        return
    say("Installing/updating packages from requirements-pc.txt (this can take a few minutes) ...")
    if pip_install(["--upgrade", "-r", str(REQUIREMENTS)]):
        STAMP.write_text(digest)
        say("Packages are ready.")
        return
    say()
    say("Some packages failed to install together - trying them one by one ...")
    failed = [req for req in requirement_lines() if not pip_install(["--upgrade", req])]
    if not failed:
        STAMP.write_text(digest)
        say("Packages are ready.")
        return
    say()
    say("WARNING: these packages could not be installed: " + ", ".join(failed))
    say("Courses that need them will not run. The server starts anyway; the install is")
    say("retried on the next start (use --no-install to skip it).")
    if not IS_WINDOWS:
        say("On Linux, pygame/ursina may need system libraries - see README.md, 'Troubleshooting'.")
    say()


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(errors="replace")
        except Exception:
            pass
    check_python()

    ap = argparse.ArgumentParser(
        description="Start the PyQuest PC server (creates server/.venv on first run).",
        epilog="Any other option (--host, --harness, ...) is passed to pyquest_server.py.")
    ap.add_argument("--no-install", action="store_true",
                    help="don't create/update the virtual environment packages")
    ap.add_argument("--lan", action="store_true", help="listen on the home network (iPad)")
    ap.add_argument("--port", type=int, default=None, help="port (default 8765)")
    ap.add_argument("--open", action="store_true", help="open the browser")
    args, extra = ap.parse_known_args()

    if args.no_install and venv_works():
        pass
    else:
        ensure_venv()
        if not args.no_install:
            install_requirements()

    cmd = [str(VENV_PYTHON), str(SERVER)]
    if args.lan:
        cmd.append("--lan")
    if args.port is not None:
        cmd += ["--port", str(args.port)]
    if args.open:
        cmd.append("--open")
    cmd += extra

    say("Starting PyQuest ...")
    if IS_WINDOWS:
        # os.execv on Windows detaches from the console; run as a child instead.
        try:
            return subprocess.call(cmd)
        except KeyboardInterrupt:
            return 0
    os.execv(cmd[0], cmd)
    return 0  # not reached


if __name__ == "__main__":
    sys.exit(main())
