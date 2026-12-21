// Primitives système pour Node. La démo remplace ce fichier par demo/platform.js.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { DatabaseSync } from "node:sqlite";
import webpush from "web-push";
import QRCode from "qrcode";

export const DEV = process.env.NODE_ENV !== "production";
export { fs, path, crypto, zlib, DatabaseSync, webpush, QRCode };
