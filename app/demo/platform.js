// Démo : remplace node:sqlite, fs, crypto… par des équivalents qui tournent dans le navigateur.
import { files, savedDb, setExporter } from "./store.js";
import initSqlJs from "sql.js/dist/sql-wasm.js";
import { Buffer } from "buffer";

globalThis.Buffer = Buffer;
const SQL = await initSqlJs({ locateFile: () => new URL("sql-wasm.wasm", import.meta.url).href });

export const DEV = true;

export class DatabaseSync {
  constructor() {
    this.db = new SQL.Database(savedDb);
    setExporter(() => {
      const out = this.db.export();
      this.db.exec("PRAGMA foreign_keys=ON");
      return out;
    });
  }
  exec(sql) {
    this.db.exec(sql);
  }
  prepare(sql) {
    const rows = (params, max) => {
      const st = this.db.prepare(sql);
      const out = [];
      try {
        for (st.bind(params); out.length < max && st.step(); ) out.push(st.getAsObject());
      } finally {
        st.free();
      }
      return out;
    };
    return {
      all: (...p) => rows(p, Infinity),
      get: (...p) => rows(p, 1)[0],
      run: (...p) => (
        rows(p, Infinity),
        { changes: this.db.getRowsModified(), lastInsertRowid: this.db.exec("SELECT last_insert_rowid()")[0].values[0][0] }
      ),
    };
  }
}

export const fs = {
  mkdirSync() {},
  rmSync: (p) => files.delete(p),
  existsSync: (p) => files.has(p),
  readFileSync: (p, enc) => {
    const b = Buffer.from(files.get(p));
    return enc ? b.toString(enc) : b;
  },
  writeFileSync: (p, data) => files.set(p, Buffer.from(data)),
};
export const path = { resolve: (...a) => a.join("/"), join: (...a) => a.join("/") };

// Pas de vrai chiffrement dans la démo : les fichiers restent dans le navigateur.
const noCipher = () => ({ update: (d) => d, final: () => Buffer.alloc(0), getAuthTag: () => Buffer.alloc(16), setAuthTag() {} });
export const crypto = {
  randomBytes: (n) => {
    const b = Buffer.from(globalThis.crypto.getRandomValues(new Uint8Array(n)));
    const toS = b.toString.bind(b);
    b.toString = (enc) => (enc === "base64url" ? toS("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "") : toS(enc));
    return b;
  },
  randomInt: (a, b) => a + Math.floor(Math.random() * (b - a)),
  createHash: () => {
    let s = "";
    const h = { update: (d) => ((s += d), h), digest: () => Buffer.from(s).toString("hex") };
    return h;
  },
  createHmac: () => {
    throw new Error("Indisponible dans la démo");
  },
  scryptSync: (a, salt) => Buffer.from(`${a}${salt}`),
  timingSafeEqual: (a, b) => a.equals(b),
  createCipheriv: noCipher,
  createDecipheriv: noCipher,
};
export const zlib = {
  crc32: (buf) => {
    let c = -1;
    for (const x of buf) {
      c ^= x;
      for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return ~c >>> 0;
  },
};
export const webpush = { generateVAPIDKeys: () => ({ publicKey: "demo", privateKey: "demo" }), setVapidDetails() {}, sendNotification: async () => {} };
export { default as QRCode } from "qrcode";
