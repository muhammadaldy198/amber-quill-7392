const fs = process.getBuiltinModule("fs");
const name = fs.readdirSync("/input")[0];
const buf = fs.readFileSync("/input/" + name);
const n = buf.length;
const a = new Uint8Array(buf.buffer, buf.byteOffset, n);
let o = 0, need = 0;
for (let i = 0; i < n; i++) {
  const b = a[i];
  if (b > 32 || (b < 32 && b !== 9 && b !== 10)) {
    if (need === 2) a[o++] = 32;
    need = 1; a[o++] = b;
  } else if (b === 10) { need = 0; a[o++] = 10; }
  else if (need === 1) need = 2;
}
fs.writeFileSync("/output/" + name.slice(0, -3) + ".out", buf.subarray(0, o));
process.exit(0);
