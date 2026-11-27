#!/usr/bin/env node
// SLEEPWALKER 404 — run the demo night in your terminal.
// usage: node sim.js [seed] [bankroll]     e.g. node sim.js 2 134
const SW = require('./engine.js');
const seed = +(process.argv[2] || 2), bank = +(process.argv[3] || SW.RULES.bankroll);
SW.RULES.bankroll = bank;
const st = SW.run(seed);
const hm = (m) => { const t = (23 * 60 + m) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const usd = (v) => (v < 0 ? '-' : '') + '$' + Math.abs(v).toFixed(2);
const C = { g: '\x1b[32m', r: '\x1b[31m', y: '\x1b[33m', o: '\x1b[38;5;209m', d: '\x1b[2m', x: '\x1b[0m' };

console.log(`${C.o}SLEEPWALKER 404${C.x} · claude agent desk · ${C.y}DEMO · simulated market${C.x} · seed ${seed}\n`);
for (const f of st.feed) {
  const col = { buy: C.y, sell: C.g, stop: C.r, block: C.r, dupe: C.y }[f.kind] || C.o;
  const pnl = f.pnl != null ? `  ${f.pnl >= 0 ? C.g + '+' : C.r}${usd(f.pnl)}${C.x}` : '';
  console.log(`${C.d}${hm(f.m)}${C.x}  ${col}${f.text.padEnd(28)}${C.x}${C.d}${f.why || ''}${C.x}${pnl}`);
}
console.log(`\n${C.o}07:00 · reconciled · flat${C.x}`);
console.log(`  ${usd(bank)} -> ${C.g}${usd(st.final)}${C.x}  (x${(st.final / bank).toFixed(1)})`);
console.log(`  ${st.trades.length} trades · ${st.wins} wins / ${st.losses} stops · ${st.blocked} rugs blocked · ${st.dupes} duplicates killed`);
for (const [k, v] of Object.entries(st.perCoin)) console.log(`  $${k.padEnd(8)} ${String(v.trades).padStart(2)} trades  ${v.wins}W  ${v.pnl >= 0 ? C.g + '+' : C.r}${usd(v.pnl)}${C.x}`);
