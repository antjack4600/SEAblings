import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const appDir = path.resolve(path.dirname(__filename), "..");
const dbPath = path.join(appDir, "data", "sea_blings.db");

if (!fs.existsSync(dbPath)) {
  console.error("DB not found:", dbPath);
  process.exit(1);
}

const db = new Database(dbPath);

const now = new Date().toISOString();

const stories = [
  {
    language_code: "en",
    country_code: "thailand",
    kind: "text",
    title: "Thailand to issue mining chemical export ban on Monday",
    body: "Prime Minister Anutin Charnvirakul said Thailand will issue a ban on exports of chemicals used in mining on Monday, targeting rare earth mining in Myanmar amid cross-border water pollution concerns. The Defence Ministry is expected to issue the order. Authorities are also seeking alternative water sources for affected communities in northern Thailand. Tests in August found arsenic above standard levels in parts of the Kok, Sai and Ruak rivers in Chiang Rai and Chiang Mai provinces. (Source: Bangkok Post, 28 Nov 2026)",
    summary: "Thailand plans to ban exports of mining chemicals to Myanmar from Monday over concerns about rare earth mining pollution affecting rivers in northern Thailand.",
    media_url: null,
  },
  {
    language_code: "en",
    country_code: "thailand",
    kind: "text",
    title: "Major Korean gambling network busted in Bangkok",
    body: "Thai immigration police and South Korean police raided a luxury house in Bangkok's Bang Na district and arrested six South Korean men accused of running an online gambling network. Authorities said the operation handled more than 500 million baht per month across major South Korean gambling websites with over 200,000 members. Seized items included computers, phones, OTP devices and crypto-related access tools. (Source: Bangkok Post, 28 Nov 2026)",
    summary: "Police in Bangkok arrested six South Koreans accused of running a cross-border online gambling network that allegedly processed over 500 million baht a month.",
    media_url: null,
  },
  {
    language_code: "en",
    country_code: "thailand",
    kind: "text",
    title: "Supreme Court denies bail to lese-majeste defendants",
    body: "Thailand's Supreme Court rejected bail appeals by activists Wanwalee \"Tee Phayao\" Thammasatya and Phongsathon \"Boy\" Tanchareon, who are appealing lese-majeste convictions, citing flight risk concerns. Wanwalee has been on a hunger strike and was moved to a prison hospital's intensive care unit. Lawyers plan to file new bail requests at the Criminal Court. (Source: Bangkok Post, 28 Nov 2026)",
    summary: "Thailand's Supreme Court denied bail to two lese-majeste appellants, citing flight risk; one activist has been hospitalized after a hunger strike.",
    media_url: null,
  },
];

const insert = db.prepare(
  "INSERT INTO posts (language_code, country_code, kind, title, body, media_url, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
);

let count = 0;
for (const s of stories) {
  insert.run(s.language_code, s.country_code, s.kind, s.title, s.body, s.media_url, s.summary, now);
  count++;
}

console.log(`Inserted ${count} posts into ${dbPath}`);
db.close();
