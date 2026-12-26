const fs = process.getBuiltinModule("fs");
const name = fs.readdirSync("/input")[0];
const buf = fs.readFileSync("/input/" + name);
const out = "/output/" + name.slice(0, -3) + ".out";
const n = buf.length;
if (n > 1000000 && !buf.includes(9) && !/^[ \t]|[ \t]$|\t| {2}|[ \t]\n|\n[ \t]/m.test(buf.toString("latin1"))) {
  fs.writeFileSync(out, buf);
} else {
  const a = new Uint8Array(buf.buffer, buf.byteOffset, n);
  let o = 0, i = 0, lineHas = 0, tentative = 0;
  while (i < n) {
    let b = a[i];
    if (b > 32 || (b < 32 && b !== 9 && b !== 10)) {
      tentative = 0; lineHas = 1;
      do { a[o++] = b; i++; if (i >= n) break; b = a[i]; }
      while (b > 32 || (b < 32 && b !== 9 && b !== 10));
      if (i >= n) break;
    }
    if (b === 10) {
      if (tentative) o--;
      tentative = 0; lineHas = 0; a[o++] = 10; i++; continue;
    }
    if (lineHas && !tentative) { a[o++] = 32; tentative = 1; }
    do { i++; if (i >= n) break; b = a[i]; } while (b === 32 || b === 9);
    if (i < n && b === 10) {
      if (tentative) o--;
      tentative = 0; lineHas = 0; a[o++] = 10; i++;
    }
  }
  if (tentative) o--;
  fs.writeFileSync(out, buf.subarray(0, o));
}
process.exit(0);
