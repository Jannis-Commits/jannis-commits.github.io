# PyQuest

PyQuest is a boot.dev-style platform for learning Python by doing. Every lesson has a short text, a task, a code editor and a
**Run** / **Submit** button. You earn XP, level up, keep a daily streak and fight a "boss" project at the end of each chapter.

There are two ways to use it. Both use the same files and the same lessons.

| Mode | Where | Code runs in | Good for |
|---|---|---|---|
| **Online** | <https://jannis-commits.github.io/learning/> | your browser (Pyodide, Python in WebAssembly) | iPad or any PC, nothing to install |
| **PC** | a small server on your own PC | real CPython on the PC | everything, including Pygame/Ursina windows, web servers and local files |

PyQuest detects the mode on its own: if the page was opened from the PC server, code runs on the PC. Otherwise it runs in the browser.

## Online use

Open <https://jannis-commits.github.io/learning/>. On the iPad you can tap **Share, Add to Home Screen** to get an app icon.

Online mode runs almost everything (Python basics, NumPy, pandas, matplotlib, ...). Lessons marked **PC** can be read but need the PC server to run.

The repo root contains an empty `.nojekyll` file. Keep it: without it GitHub Pages runs Jekyll, which turns the lesson `.md` files into HTML and every lesson shows "This path leads nowhere".

## PC mode

The PC server is one Python file (standard library only). A launcher creates a private virtual environment in `server/.venv`, installs the packages from
`server/requirements-pc.txt` (pygame-ce, ursina, numpy, pandas, matplotlib, fastapi, uvicorn, httpx, requests), and starts the server.
Nothing is installed system-wide. You need **Python 3.11 or newer**.

### Windows

1. Install Python 3.11+ from <https://www.python.org/downloads/>. In the installer, tick **Add python.exe to PATH**.
2. Get this repository onto the PC (download the ZIP from GitHub and unpack it, or `git clone`).
3. Open the `learning\server` folder and double-click **`start.bat`**.
4. The first start takes a few minutes while the packages download. Later starts are instant (packages are only re-installed when `requirements-pc.txt` changes).
5. When the console says the server is running, open <http://127.0.0.1:8765/> in your browser. Add `--open` (or start it from a terminal: `start.bat --open`) to open it automatically.
6. Windows may ask whether to allow Python through the firewall. For use on this PC only you can click **Cancel**. For the iPad you must allow it, see below.
7. Press **Ctrl+C** in the console window (or close it) to stop. Any programs still running are stopped too.

### Linux

```bash
cd learning/server
./start.sh            # first run creates .venv and installs packages
```

If it prints that `venv` is missing: `sudo apt install python3-venv` (Debian/Ubuntu/Raspberry Pi OS). Then open <http://127.0.0.1:8765/>.

Options (work with `start.sh`, `start.bat` and `python launcher.py`):

| Option | Meaning |
|---|---|
| `--lan` | listen on the home network so the iPad can connect (see below) |
| `--port N` | use another port (default 8765) |
| `--open` | open the browser when the server is ready |
| `--no-install` | skip creating/updating the virtual environment packages |

You can also run `python server/pyquest_server.py` directly (stdlib only, no packages), but then Pygame, NumPy and friends are only available if they are installed in that Python.

## iPad over WLAN

At home the iPad can use the PC as its Python engine, so Pygame/Ursina courses show their windows on the PC while you type on the iPad.

1. On the PC start LAN mode: double-click **`start-lan.bat`** (Windows) or run `./start.sh --lan` (Linux).
2. The console prints the addresses to use, for example `http://192.168.1.23:8765/`. On Windows, click **Allow access** in the firewall prompt (private networks).
3. On the iPad (same WLAN) open that address in Safari.
4. Optional: tap **Share, Add to Home Screen** for an app icon.

**Important**

- The online site (`https://...github.io`) cannot talk to the PC server: browsers block an HTTPS page from calling a plain-HTTP address. At home, always open the **PC address** (`http://<pc-ip>:8765/`) on the iPad.
- LAN mode has **no password**. Anyone on the same network can open the site and run Python code on your PC. Use it only on a home network you trust, and never on public Wi-Fi. Plain `start.bat` / `./start.sh` only listens on this PC.
- Progress is stored per browser and per address. The iPad's progress at `http://<pc-ip>:8765` is separate from the online site's. Use export/import (below) to move it.

## Which courses need the PC

Each lesson and course is marked with its platform:

- **any**: runs online and on the PC (Python basics, NumPy, pandas, matplotlib, ...).
- **pc**: needs the PC server. Examples: Pygame and Ursina (they open real windows on the PC), web servers (FastAPI/uvicorn), and anything that reads or writes local files.
- **mixed**: some lessons are PC-only.

Online, PC-only lessons are still readable; the Run button explains that you need to open PyQuest from the PC server.

## Moving progress between devices

Progress lives in the browser's `localStorage`, so each browser or address has its own copy.

1. Open **Profile** on the device that has your progress, and click **Export**. Copy the code (it starts with `PYQ1:`).
2. Open **Profile** on the other device, click **Import**, and paste the code. This replaces the progress on that device.

Export before clearing browser data, and now and then as a backup.

## Troubleshooting

**Windows asks about the firewall.** That is Python opening a port. Allow **private networks** for LAN mode. For PC-only use you can cancel. If the iPad cannot connect even though you allowed it, check that the network is set to **Private** in Windows network settings, then restart `start-lan.bat`.

**"Port 8765 is in use" / "Address already in use".** PyQuest may already be running (check other console windows), or another program uses the port. Start on another port: `start.bat --port 8766` (the iPad address then uses 8766 too).

**Python was not found / too old.** Install Python 3.11+ (Windows: tick "Add python.exe to PATH"). On Windows `start.bat` tries `py -3` first, then `python`.

**Virtual environment problems.** Delete the `server/.venv` folder and start again; it is recreated. This also helps after upgrading Python or copying the folder from another computer. On Linux, if creation fails, install `python3-venv`.

**Package install fails.** The server still starts, but lessons that need the missing package will not run. The install is retried on every start (use `--no-install` to skip). Very new Python versions sometimes lack wheels for `pygame-ce` or `ursina` yet; Python 3.11 to 3.13 is the safe range. To retry by hand:
`server/.venv/bin/python -m pip install -r server/requirements-pc.txt` (Windows: `server\.venv\Scripts\python.exe ...`).

**Linux: Pygame or Ursina will not start** (errors about SDL, libGL, X11 or Wayland). Install the usual system libraries, for Debian/Ubuntu:
`sudo apt install libsdl2-2.0-0 libsdl2-image-2.0-0 libsdl2-mixer-2.0-0 libsdl2-ttf-2.0-0 libgl1 libglu1-mesa libx11-6 libxext6`
and make sure you run PyQuest inside a graphical desktop session (windows open on the PC's own screen). Ursina also needs working OpenGL drivers.

**The iPad sees the page but Run fails.** Open the PC address (`http://<pc-ip>:8765/`), not the online site. Check `http://<pc-ip>:8765/api/health` in Safari; it should show JSON.

**A program is stuck.** Normal runs stop automatically after 15 seconds. Window programs (Pygame/Ursina "Run") and servers run until you press **Stop**.

## Writing lessons

Lessons are Markdown files under `courses/<courseId>/<chapterId>/<slug>.md`, listed in the course's `course.json`.
The file format, the front-matter fields, the grader (`js/runtime/harness.py`) and the PC server API are described in
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

Check your content before committing: `python tools/validate_content.py` lints the front matter and runs every lesson's solution
(it must pass) and starter code (it must fail).
