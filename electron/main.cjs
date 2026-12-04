/**
 * Electron main process for the SEAblings Only desktop app.
 *
 * The web app is a Next.js application with server-side API routes and a local
 * SQLite database, so the desktop build ships a self-contained Next standalone
 * server and starts it as a child process on a random loopback port. The
 * BrowserWindow then loads http://127.0.0.1:<port> — the exact same UI and APIs
 * as the website, with the database stored in a writable per-user folder.
 *
 * Offline behavior: local server + local DB mean reading, posting, voting and
 * commenting keep working with no internet. Firebase sign-in persists its
 * session locally, so an already-signed-in user stays signed in; a first-time
 * sign-in and YouTube/Vimeo playback still need a connection (no passwords are
 * cached locally). External links open in the system browser.
 */
const { app, BrowserWindow, ipcMain, shell } = require("electron");
const { spawn } = require("child_process");
const http = require("http");
const net = require("net");
const fs = require("fs");
const path = require("path");

// app.isPackaged is false for `electron .` (dev) and true for built installers.
const isDev = !app.isPackaged;
let serverProcess = null;
let mainWindow = null;
let serverPort = 0;

// The packaged app keeps the standalone server in <resources>/app; in dev we
// run from the project folder where `npm run build` produced .next/standalone.
function packageRoot() {
  return isDev
    ? path.join(__dirname, "..")
    : path.join(process.resourcesPath || "", "app");
}

function serverScript() {
  const root = packageRoot();
  const devScript = path.join(root, ".next", "standalone", "server.js");
  const packagedScript = path.join(root, "server.js");
  return fs.existsSync(packagedScript) ? packagedScript : devScript;
}

function iconPath() {
  return isDev
    ? path.join(__dirname, "..", "build", "icon.png")
    : path.join(process.resourcesPath || "", "icon.png");
}

// First launch copies the seeded DB into userData so the app never writes into
// its installation directory (which may be read-only, e.g. /opt or /Applications).
function prepareUserData() {
  const dataDir = path.join(app.getPath("userData"), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const target = path.join(dataDir, "sea_blings.db");
  if (!fs.existsSync(target)) {
    const seeds = isDev
      ? path.join(__dirname, "..", "data", "sea_blings.db")
      : path.join(process.resourcesPath || "", "seed-data", "sea_blings.db");
    if (fs.existsSync(seeds)) fs.copyFileSync(seeds, target);
  }
  return dataDir;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const port = probe.address().port;
      probe.close(() => resolve(port));
    });
  });
}

// Poll until the bundled server answers; its first request compiles/loads the
// route modules, which can take a few seconds on a cold start.
function waitForServer(port, deadline = Date.now() + 30000) {
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(
        { host: "127.0.0.1", port, path: "/", timeout: 2000 },
        (res) => {
          res.resume();
          if (res.statusCode && res.statusCode < 500) resolve();
          else retry();
        },
      );
      req.on("error", retry);
      req.on("timeout", () => req.destroy());
    };
    const retry = () => {
      if (Date.now() > deadline) reject(new Error("Bundled server did not start"));
      else setTimeout(attempt, 250);
    };
    attempt();
  });
}

// Next's standalone server serves static assets from its own .next/static,
// which `next build` does not copy there. Packaged builds provide it via
// extraResources; dev launches need the same copy before the server starts.
function prepareStatic(script) {
  const root = path.dirname(script);
  // `next build` also leaves the public/ folder out of the standalone output.
  const publicSource = path.join(__dirname, "..", "public");
  const publicDestination = path.join(root, "public");
  if (!fs.existsSync(publicDestination) && fs.existsSync(publicSource)) {
    fs.cpSync(publicSource, publicDestination, { recursive: true });
  }
  const destination = path.join(root, ".next", "static");
  if (fs.existsSync(destination)) return;
  const source = path.join(__dirname, "..", ".next", "static");
  if (fs.existsSync(source)) {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.cpSync(source, destination, { recursive: true });
  }
}

async function startBundledServer() {
  const script = serverScript();
  if (!fs.existsSync(script)) {
    throw new Error(`Next standalone server not found: ${script}. Run npm run build first.`);
  }
  prepareStatic(script);
  serverPort = await freePort();
  const dataDir = prepareUserData();
  // ELECTRON_RUN_AS_NODE makes the Electron binary act as Node, so the native
  // better-sqlite3 module (rebuilt for Electron) uses the matching ABI.
  serverProcess = spawn(process.execPath, [script], {
    cwd: path.dirname(script),
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      HOSTNAME: "127.0.0.1",
      PORT: String(serverPort),
      SEABLINGS_DATA_DIR: dataDir,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  serverProcess.stdout.on("data", (d) => process.stdout.write(`[server] ${d}`));
  serverProcess.stderr.on("data", (d) => process.stderr.write(`[server] ${d}`));
  console.log("[desktop] server script:", script, "port:", serverPort);
  await waitForServer(serverPort);
  console.log("[desktop] server ready");
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 360,
    minHeight: 520,
    icon: iconPath(),
    title: "SEAblings Only",
    backgroundColor: "#07203b",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      // Keep video playback and feed animation smooth when the window is unfocused.
      backgroundThrottling: false,
    },
  });

  // External links (verification emails, source articles) belong in the system
  // browser, never inside the app window.
  const openExternal = (url) => {
    if (typeof url === "string" && /^https:\/\//i.test(url)) shell.openExternal(url);
  };
  ipcMain.handle("seablings:open-external", (_event, url) => openExternal(url));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (url.startsWith("http://127.0.0.1") || url.startsWith("http://localhost")) return;
    if (url.startsWith("https://") || url.startsWith("http://")) {
      event.preventDefault();
      openExternal(url);
    }
  });

  mainWindow.loadURL(`http://127.0.0.1:${serverPort}/feed`);
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      await startBundledServer();
      createWindow();
    } catch (error) {
      console.error("Desktop startup failed:", error);
      app.quit();
    }
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
  app.on("before-quit", () => {
    if (serverProcess && !serverProcess.killed) serverProcess.kill();
  });
}
