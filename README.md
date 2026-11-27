# SLEEPWALKER 404

**You sleep, it walks.**

SLEEPWALKER 404 is a Claude agent desk for Solana memecoins. You give Claude one prompt before bed, it builds its own team of 10 specialist agents, and they trade the night: they check every coin for rugs, size every entry by volatility, only buy when the math says there's an edge, and write every trade into your Obsidian vault. At 07:00 everything is closed and reconciled.

> **This is a DEMO.** The coins, prices and listings are simulated. The decision logic is real code and runs on that simulated market. No wallet, no keys, no real trades.

![SLEEPWALKER 404](docs/desk.jpg)

**[Watch the video](docs/demo.mp4)** · [Run it](#run-it) · [The prompt](#the-prompt) · [The agents](#the-10-agents) · [The logic](#the-logic) · [The demo night](#the-demo-night)

---

## The demo night

`$134.00 → $16,643.49` between 23:00 and 07:00, with one prompt and zero clicks.

| | |
|---|---|
| Trades | 53 |
| Wins / stops | 48 / 5 |
| Scam listings blocked | 39 |
| Duplicate orders killed | 22 |
| Notes written to the vault | 53 |
| Best trade | $SNEEDY +59% → +$1,741 |
| Worst trade | -$116 (stop hit, the bot kept going) |

| Coin | Trades | Wins | P/L |
|---|---|---|---|
| $SNEEDY | 9 | 9 | +$7,147.66 |
| $GLORPO | 20 | 18 | +$5,935.85 |
| $PIPKIN | 8 | 8 | +$2,532.27 |
| $MOTHMAN | 9 | 7 | +$634.08 |
| $WOBBLE | 7 | 6 | +$259.63 |

At 03:56 $WOBBLE's dev wallet goes from 3.1% to 14.6%. The bot runs the full check again before re-entering, the rug shield blocks it, and the coin dumps afterwards.

![End of the night](docs/end.jpg)

## Run it

**In the browser.** Open `index.html`. The night plays on its own; click to restart.

**In the terminal.** Needs Node 18+, nothing to install.

```bash
git clone https://github.com/0xF4ith/SLEEPWALKER404.git
cd SLEEPWALKER404
node sim.js              # the demo night: seed 2, $134
node sim.js 7 134        # another night: seed 7, $134
node sim.js 11 500       # seed 11, $500
```

It prints every buy, sell, stop, blocked rug and killed duplicate, then the reconcile.

## The prompt

![Prompt](docs/gifs/prompt.gif)

```
5 solana memecoins tonight, $134. max 3 at once. check LP, dev, holders,
contract before every buy. TP + stop on every fill. log it all to my vault.
flat at 07:00.
```

That's the whole setup. Claude reads it and builds the desk.

## The 10 agents

![Harness](docs/gifs/harness.gif)

Claude doesn't do everything itself. It builds one specialist per job and sits in the middle, routing between them.

| Agent | Job |
|---|---|
| **NEW PAIRS** | spots fresh listings the second they appear |
| **VOLUME SPIKE** | flags when a coin's volume jumps |
| **WHALE TRACKER** | sees when big wallets start buying |
| **RUG SHIELD** | checks LP locked, dev wallet under 5%, top 10 holders under 30%, contract clean (mint and freeze revoked). Fail one and the coin is skipped |
| **EDGE GATE** | runs the HAR + Student-t math and decides enter or skip |
| **SIZER** | decides how much of the wallet goes in |
| **EXECUTOR** | fills the order |
| **TP / STOP** | places the take profit and the stop the moment it fills |
| **JOURNAL GUARD** | kills duplicate orders on a coin that's already open |
| **VAULT ROUTER** | turns every closed trade into a note and routes it into the vault |

## The logic

![Coins](docs/gifs/coins.gif)

Every minute, for every live coin:

**1. Signal.** The fast average (EMA 5) has to be above the slow one (EMA 20), and volume has to spike.

**2. Rug shield, before every buy, re-entries included.**

```
LP locked  ·  dev wallet < 5%  ·  top 10 holders < 30%  ·  contract clean
```

A coin that already paid still goes through the full check. That's what blocks $WOBBLE.

**3. HAR volatility: how far can it move in the next 30 minutes?**

<img src="docs/gifs/edge.gif" align="right" width="300">

```
ln v = β₀ + β₁·ln RV₁ + β₅·ln RV₅ + β₁₅·ln RV₁₅
σ₃₀  = √(v · 30)
```

RV₁, RV₅ and RV₁₅ are the realized variance of the last 1, 5 and 15 minutes. The take profit and the stop come from σ, not from a fixed %:

```
TP   = 1.9 × σ₃₀   (8% to 150%)
stop = 0.7 × σ₃₀   (5% to 22%)
```

A calm coin gets tight levels. A wild one gets room to breathe.

**4. Student-t valuation: what's the chance it hits TP before the stop?**

```
p₀  = ln(1/(1−stop)) / (ln(1+TP) + ln(1/(1−stop)))     no-drift odds
p   = p₀ + 1.1 · (T₄(μ/σ) − ½)                           shifted by momentum
EV  = p·TP − (1−p)·stop − fees
```

T₄ is the Student-t CDF with 4 degrees of freedom: fat tails, because memecoins have them. **It only buys if EV is above +3% after fees.**

**5. Size.** 20% of the wallet, plus more the bigger the edge, capped at 31%. Max 3 coins open, and 10% of cash always stays locked.

**6. Exit.** Take profit, stop, a 45-minute time stop if nothing happens, or the 07:00 close.

**7. Journal guard.** A second buy signal on a coin that's already open gets killed before it costs anything.

<br clear="right">

## The vault

![Vault](docs/gifs/vault.gif)

Every closed trade becomes a markdown note in `~/SecondBrain/Inbox/`. Every few minutes the router moves it into `Bases/trades.base` with YAML fields (`coin`, `entry`, `exit`, `pnl`, `reason`) and links it to the coin's note with `[[GLORPO]]`. In the morning you read the whole night like a database. Nothing lives in someone else's SaaS.

## The whole night

![The night](docs/gifs/night.gif)

## Files

| File | What it is |
|---|---|
| `index.html` | the terminal, one file, opens in any browser |
| `engine.js` | the market sim + all the agent logic (same file runs in the browser and in Node) |
| `sim.js` | runs a night in your terminal |
| `docs/` | video, GIFs, screenshots |

## Notes

- **DEMO.** The market is simulated: made-up coins, scripted pump and dump phases plus random noise. Same seed, same night. The numbers above are what the logic does on this simulated market, not real trades.
- There's no wallet connection and no execution on a real exchange in this repo.
- Inspired by a bunch of agent-desk, Tape Desk, HAR-volatility and Obsidian second-brain posts on X. Combined into one desk, with Claude in the middle.
- Not financial advice. Real memecoins rug, gap through stops and fill at worse prices than any sim.

## License

MIT
