#!/usr/bin/env node
// Genera el hash para ADMIN_PASSWORD_HASH.  Uso:  npm run hash-password
// La contraseña se pide por teclado (no queda en el historial de la terminal).
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

let muted = false;
const out = new Writable({
  write(chunk, enc, cb) {
    if (!muted) process.stdout.write(chunk, enc);
    cb();
  },
});
const rl = createInterface({ input: process.stdin, output: out, terminal: true });

function ask(q) {
  return new Promise((res) => {
    process.stdout.write(q);
    muted = true;
    rl.question("", (a) => {
      muted = false;
      process.stdout.write("\n");
      res(a);
    });
  });
}

const pw = await ask("Nueva contraseña del panel (mín. 12 caracteres): ");
const pw2 = await ask("Repite la contraseña: ");
rl.close();
if (pw !== pw2) {
  console.error("Las contraseñas no coinciden.");
  process.exit(1);
}
if (pw.length < 12) {
  console.error("La contraseña debe tener al menos 12 caracteres.");
  process.exit(1);
}
const salt = randomBytes(16);
scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (err, key) => {
  if (err) throw err;
  const hash = ["scrypt", 16384, 8, 1, salt.toString("base64"), key.toString("base64")].join("$");
  console.log("\nCopia esta línea en tu .env.local (con comillas simples, el hash contiene '$'):\n");
  console.log(`ADMIN_PASSWORD_HASH='${hash}'`);
  console.log(`\nY un secreto de sesión aleatorio:\n\nSESSION_SECRET='${randomBytes(48).toString("base64url")}'\n`);
});
