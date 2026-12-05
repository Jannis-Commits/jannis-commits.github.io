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

Open <https://jannis-commits.github.io/learning/>. On the iPad you can tap **Share, Add to Home Screen** to get an app icon (see [Install as an app / offline](#install-as-an-app--offline)).

Online mode runs almost everything (Python basics, NumPy, pandas, matplotlib, ...). Lessons marked **PC** can be read but need the PC server to run.

The repo root contains an empty `.nojekyll` file. Keep it: without it GitHub Pages runs Jekyll, which turns the lesson `.md` files into HTML and every lesson shows "This path leads nowhere".

## Install as an app / offline

PyQuest is a PWA: it can be installed like an app and keeps working without internet, once it has been opened online.

**iPad / iPhone (Safari)**: open <https://jannis-commits.github.io/learning/>, tap **Share**, then **Add to Home Screen**, then **Add**. It opens full screen with its own icon. (In Safari 17 and later, also choose "Open as Web App" if asked.)

**Android / Chrome (and Edge, Chrome on a PC)**: open the site, then use the browser's **Install app** prompt (a button in the address bar, or the menu: **Install app** / **Add to Home screen**). The home-screen icon also offers shortcuts: Continue, Daily practice, Playground.

**What works offline** (after the first visit with internet):
- the app itself, the quest map and every lesson you have opened before (lessons are saved when you open them; the course list and course outlines are saved at once)
- the Playground and all your snippets
- running Python, including NumPy and matplotlib, **but only for packages you have already used once**: the first run that needs a package downloads it, and the browser keeps it. Offline and not downloaded yet, a run says: "Python needs internet once to download numpy. Connect and run again."
- your progress (it is stored on the device)

**What needs internet**: the first download of Python and of each package, lessons you have never opened, and the Oracle ("The Oracle needs internet"). A small **Offline** badge in the top bar shows when the device has no connection.

**Updates**: when a new version has been published, a message "A new version of PyQuest is available — Reload" appears. Tap **Reload** to switch. Nothing changes under you before that.

Good to know:
- iOS keeps website data of an installed app separately from Safari: install it, then open lessons once inside the app so they are saved for offline use. iOS may clear the data of apps that are not used for a long time (Safari's seven-day rule does not apply to apps on the Home Screen, but storage can still be cleared when the device is nearly full). Your progress is only on the device, so use the **save code** in your Hero profile now and then.
- The offline cache works on the online site and on `http://localhost:8765` (PC mode). The PC server's network address (`http://192.168.x.x:8765`, used from the iPad with `--lan`) is plain http, where browsers do not allow offline apps, so it simply runs online-only.
- Developers: after changing any app file run `node tools/gen-sw-manifest.mjs` (it rewrites `js/sw-assets.js`, the list of files the service worker saves); `node tools/gen-sw-manifest.mjs --check` tells you if it is out of date. While editing on the PC server add `?sw=off` to the address to switch the service worker off (`?sw=on` switches it back on). Details: `docs/ARCHITECTURE.md`, "Service worker".

## Playground

**Play** in the top bar opens a free editor: write any Python, press **Run** (or Ctrl/Cmd+Enter), type program input into the "Program input" box, and ask the Oracle for ideas or error explanations. It keeps up to 20 named snippets on this device (new, rename, duplicate, delete; autosaved). **Share** copies a link that opens your code as a new snippet for whoever opens it. Snippets are not part of your progress save code.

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

## Oracle (AI tutor)

The Oracle is a patient AI tutor inside every lesson. **Give me a hint** nudges you to the next small step, **Explain my error** explains a crash or a failing test in plain words, and you can ask follow-up questions in the chat. It never writes the solution for you. It uses your own [OpenRouter](https://openrouter.ai) account and works everywhere: online, on the iPad and with the PC server.

1. **Get a key.** Create a free account at <https://openrouter.ai> and make a key at <https://openrouter.ai/keys>.
2. **Set it up.** Open **Hero**, find the **Oracle** panel, paste the key, choose a model and press **Test**, then **Save**. "Load models" lists every model with a search box and a "Free only" switch; you can also type any model id.
3. **Pick a model.** Models whose id ends in `:free` cost nothing but are **rate limited** (a few requests per minute, and sometimes busy). If you see "rate limited", wait a minute or pick another model. Paid models are billed by OpenRouter to your account; the Oracle only sends short prompts (a few thousand characters) and asks for short answers (at most 600 tokens). Set a spending limit on your key at OpenRouter if you want a hard cap.
4. **Your key stays in the browser.** It is stored only in this browser on this device (`localStorage`, entry `pyquest-oracle`). It is not part of your progress, not in the export code, not in the repository. Enter it once per device or browser. "Forget key" removes it again.

What the Oracle sees when you ask: the lesson text and task, your current code, and the result of your last Run or Submit. The lesson's reference solution is given to it as confidential background so it can judge your progress, with strict instructions never to reveal it (AI models follow instructions well but not perfectly). Everything goes straight from your browser to OpenRouter and the model provider you chose.

## Daily practice

Once you have finished at least 3 lessons, the home page and your profile offer **Daily practice**. A session replays 5 random finished lessons from their starter code (older lessons and bosses come up more often), and your saved work is never touched. Every item you solve without revealing the solution gives **+3 XP**. XP is paid for up to **3 sessions per day**; after that you can still practise, just without XP. Finishing a session counts for your daily streak. If you reveal the solution, tap **Next item** to move on: that item counts as missed and earns no XP.

## Interactive input

In **PC mode** a program that calls `input()` can be answered right in the console: while it runs, type into the line under the output and press Enter (or tap **Send** on the iPad). This works for **Run** only. **Online** (in the browser) there is no live input line: put the answers into the **Program input** box under the editor, one line per `input()` call.

When your code crashes, the line that caused the error is highlighted in the editor, and "line N" in the error card jumps to it.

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
