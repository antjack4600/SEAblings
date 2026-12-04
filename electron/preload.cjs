/**
 * Electron preload bridge for the renderer.
 *
 * The renderer stays sandboxed (no Node access); it only gets a tiny, explicit
 * API: a flag so the UI can show desktop-specific copy, and a guarded helper to
 * open external links in the system browser. All data access still goes through
 * the local Next.js API routes over loopback HTTP, with no direct DB access.
 */
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("seablingsDesktop", {
  isDesktop: true,
  openExternal: (url) => {
    if (typeof url === "string" && /^https:\/\//i.test(url)) {
      ipcRenderer.invoke("seablings:open-external", url);
    }
  },
});
