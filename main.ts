const fs = process.getBuiltinModule("fs");
const name = fs.readdirSync("/input")[0];
const buf = fs.readFileSync("/input/" + name);
const outPath = "/output/" + name.slice(0, -3) + ".out";
const n = buf.length;

// Count "bad" blank runs (tab, length > 1, or beside a line edge) in
// sampled windows spread over the file. Sparse bad runs are handled
// faster by one native regex pass; dense ones by the byte loop below.
let sparse = false;
if (n > 262144) {
  const a = new Uint8Array(buf.buffer, buf.byteOffset, n);
  const win = 8192;
  let bad = 0;
  for (let w = 0; w < 8; w++) {
    const start = Math.floor((w * (n - win)) / 7);
    const end = start + win;
    let i = start;
    while (i < end) {
      const b = a[i];
      if (b === 32 || b === 9) {
        let j = i + 1;
        let tab = b === 9;
        while (j < end && (a[j] === 32 || a[j] === 9)) {
          if (a[j] === 9) tab = true;
          j++;
        }
        const prev = i > 0 ? a[i - 1] : 10;
        const next = j < n ? a[j] : 10;
        if (tab || j - i > 1 || prev === 10 || next === 10) bad++;
        i = j;
      } else {
        i++;
      }
    }
  }
  sparse = bad < 393;
}

if (sparse) {
  const s = buf.toString("latin1").replace(
    /^[ \t]+|(?<![ \t])[ \t]+$|([ ])[\t ]+|(\t)[\t ]*/gm,
    (m, sp, tab) => (sp || tab ? " " : "")
  );
  fs.writeFileSync(outPath, s, "latin1");
} else {
  const a = new Uint8Array(buf.buffer, buf.byteOffset, n);
  let o = 0;
  let i = 0;
  let need = 0;
  while (i < n) {
    let b = a[i];
    if (b > 32) {
      if (need === 2) a[o++] = 32;
      need = 1;
      do {
        a[o++] = b;
        i++;
        if (i >= n) break;
        b = a[i];
      } while (b > 32);
      if (i >= n) break;
    } else if (b !== 32 && b !== 9 && b !== 10) {
      if (need === 2) a[o++] = 32;
      need = 1;
      a[o++] = b;
      i++;
      continue;
    }
    if (b === 10) {
      need = 0;
      a[o++] = 10;
      i++;
      continue;
    }
    if (b !== 32 && b !== 9) continue;
    if (need === 1) need = 2;
    do {
      i++;
      if (i >= n) break;
      b = a[i];
    } while (b === 32 || b === 9);
    if (i < n && b === 10) {
      need = 0;
      a[o++] = 10;
      i++;
    }
  }
  fs.writeFileSync(outPath, buf.subarray(0, o));
}
process.exit(0);
