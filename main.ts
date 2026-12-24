const fs = process.getBuiltinModule("fs");
const name = fs.readdirSync("/input")[0];
const buf = fs.readFileSync("/input/" + name);
const out = "/output/" + name.slice(0, -3) + ".out";
const n = buf.length;
if (n > 1000000 && !buf.includes(9) && !/^[ \t]|[ \t]$|\t| {2}|[ \t]\n|\n[ \t]/m.test(buf.toString("latin1"))) {
  fs.writeFileSync(out, buf);
} else {
  const a = new Uint8Array(buf.buffer, buf.byteOffset, n);
  let o = 0, state = 0;
  for (let i = 0; i < n; i++) {
    const b = a[i];
    if (b > 32 || (b < 32 && b !== 9 && b !== 10)) {
      state = 1; a[o++] = b;
    } else if (b === 10) {
      if (state === 2) o--;
      state = 0; a[o++] = 10;
    } else if (state === 1) {
      state = 2; a[o++] = 32;
    }
  }
  if (state === 2) o--;
  fs.writeFileSync(out, buf.subarray(0, o));
}
process.exit(0);
