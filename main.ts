const fs = process.getBuiltinModule("fs");
const name = fs.readdirSync("/input")[0];
const buf = fs.readFileSync("/input/" + name);
const out = "/output/" + name.slice(0, -3) + ".out";
const n = buf.length;
const s = n > 1000000 && !buf.includes(9) ? buf.toString("latin1") : "";
if (s && !/^[ \t]|[ \t]$|\t| {2}|[ \t]\n|\n[ \t]/m.test(s)) {
  fs.writeFileSync(out, buf);
} else if (s && !/\t| {2}/.test(s.slice(0, 32768) + s.slice(n >> 1, (n >> 1) + 32768))) {
  fs.writeFileSync(out, s.replace(/^[ \t]+|(?<![ \t])[ \t]+$|([ ])[\t ]+|(\t)[\t ]*/gm, (m, a, b) => (a || b ? " " : "")), "latin1");
} else {
  const a = new Uint8Array(buf.buffer, buf.byteOffset, n);
  let o = 0, i = 0, need = 0;
  while (i < n) {
    let b = a[i];
    if (b > 32) {
      if (need === 2) a[o++] = 32;
      need = 1;
      do { a[o++] = b; i++; if (i >= n) break; b = a[i]; } while (b > 32);
      if (i >= n) break;
    } else if (b !== 32 && b !== 9 && b !== 10) {
      if (need === 2) a[o++] = 32;
      need = 1; a[o++] = b; i++; continue;
    }
    if (b === 10) { need = 0; a[o++] = 10; i++; continue; }
    if (b !== 32 && b !== 9) continue;
    if (need === 1) need = 2;
    do { i++; if (i >= n) break; b = a[i]; } while (b === 32 || b === 9);
    if (i < n && b === 10) { need = 0; a[o++] = 10; i++; }
  }
  fs.writeFileSync(out, buf.subarray(0, o));
}
process.exit(0);
