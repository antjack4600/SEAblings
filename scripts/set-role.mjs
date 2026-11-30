/**
 * Manual role setter (admin-only operation, not exposed in UI).
 * Usage:
 *   cd app && node scripts/set-role.mjs <uid> <admin|creator|user>
 *
 * Example:
 *   node scripts/set-role.mjs hMkgs2IBKNUatmcHyhecv2qInaw2 creator
 */
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "..", "data", "sea_blings.db");

const uid = process.argv[2];
const role = process.argv[3];

if (!uid || !["admin", "creator", "user"].includes(role ?? "")) {
  console.error("Usage: node scripts/set-role.mjs <uid> <admin|creator|user>");
  process.exit(1);
}

if (!fs.existsSync(DB_PATH)) {
  console.error("DB not found:", DB_PATH);
  process.exit(1);
}

const db = new Database(DB_PATH);
const exists = db.prepare("SELECT uid FROM profiles WHERE uid = ?").get(uid);
if (!exists) {
  db.prepare(
    "INSERT INTO profiles (uid, role, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))",
  ).run(uid, role);
} else {
  db.prepare("UPDATE profiles SET role = ?, updated_at = datetime('now') WHERE uid = ?").run(role, uid);
}
console.log(`Set role of ${uid} to ${role}.`);
db.close();
