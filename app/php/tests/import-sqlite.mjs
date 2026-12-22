// Copie une base SQLite de la version Node dans MySQL (tests de comparaison, ou migration).
// node tests/import-sqlite.mjs <rush.db> <base MySQL>  (utilise le client mysql en ligne de commande)
// Les codes PIN (scrypt côté Node) sont remplacés par l'empreinte bcrypt de PIN_PAR_DEFAUT si elle est donnée.
import { DatabaseSync } from "node:sqlite";
import { execFileSync } from "node:child_process";

const [file, dbName] = process.argv.slice(2);
const pinHash = process.env.PIN_BCRYPT || null;
const db = new DatabaseSync(file, { readOnly: true });
const mysql = (sql) => execFileSync("mysql", ["--default-character-set=utf8mb4", "-h", process.env.DB_HOST || "127.0.0.1", "-u", process.env.DB_USER || "rushly", `-p${process.env.DB_PASS || "rushly"}`, dbName], { input: sql, maxBuffer: 1 << 28 }).toString();
const q = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" || typeof v === "bigint" ? String(v) : "'" + String(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'");
const myCols = {};
for (const line of mysql("SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()").trim().split("\n").slice(1)) {
  const [t, c] = line.split("\t");
  (myCols[t] ||= new Set()).add(c);
}
let sql = "SET FOREIGN_KEY_CHECKS=0;\n";
for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) {
  if (!myCols[name]) continue;
  sql += `DELETE FROM \`${name}\`;\n`;
  const rows = db.prepare(`SELECT * FROM "${name}"`).all();
  for (const r of rows) {
    if (name === "members" && r.pin_hash && pinHash) r.pin_hash = pinHash;
    const cols = Object.keys(r).filter((c) => myCols[name].has(c));
    sql += `INSERT INTO \`${name}\` (${cols.map((c) => "`" + c + "`").join(",")}) VALUES (${cols.map((c) => q(r[c])).join(",")});\n`;
  }
}
sql += "SET FOREIGN_KEY_CHECKS=1;\n";
mysql(sql);
console.log("Import terminé");
