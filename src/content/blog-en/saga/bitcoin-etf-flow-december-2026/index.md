---
title: "Bitcoin ETF $1.8B outflow: second-largest in recorded history"
description: "Spot Bitcoin ETF assets fell to $56B. Weekly net outflow of $1.8B — second-largest in the fund's history. Institutional flow analysis and trading implications."
pubDate: '2026-12-10'
category: 'compass'
draft: false
---

## Institutional investors pull capital

Spot Bitcoin ETF assets in the US dropped to $56 billion, with weekly net outflow reaching $1.8 billion — the second-highest figure in fund history, trailing only the $2.6 billion outflow during the last week of February 2025.

Data from The Block and CoinTelegraph record simultaneous pressure on two fronts: large-scale capital reallocation and a new narrative trigger — fears of quantum computing.

## What happened

Over the week from November 30 to December 6, 2026, major spot ETFs recorded a net outflow of $1.8 billion. This is the second-highest figure in history, yielding to the record outflow of $2.6 billion during the period of February 24–28, 2025, when the market was correcting after rallying toward $100,000.

Key ETFs by asset size:

- **IBIT** (BlackRock) — largest by AUM
- **FBTC** (Fidelity) — second largest
- **GBTC** (Grayscale) — historically first, with the highest spread
- **ARKB** (ARK 21Shares) — one of the largest by daily trading volume

Data per fund is available in custodian reports, and aggregated figures show the outflow is distributed evenly — no single fund is "dumping," institutional capital is reallocating.

## The new trigger: quantum fears

Alongside financial factors, the market reacted to the narrative about quantum computing. Claims that quantum computers can break ECDSA (Bitcoin's signature algorithm) are being used as an exit trigger.

Factual verification:

1. **ECDSA is not broken.** No public quantum computer has enough qubits to attack 256-bit elliptic curve cryptography. Estimate: 20 to 30 million physical qubits with low error rates are needed.
2. **Bitcoin does not yet have post-quantum protection, but there is a partial buffer.** An address is a hash of the public key (SHA-256 and RIPEMD-160), so the public key itself stays hidden until the coins are spent. For unspent outputs a quantum attack on ECDSA is much harder. However, spending coins still requires an ECDSA signature, so full protection is a matter of a future protocol upgrade, not the network's current state.
3. **Migration to post-quantum addresses is a protocol question, not a panic.** If a real threat emerges, the network will switch to new address types via soft fork.

**Conclusion:** quantum fears are a narrative factor, not a technical threat. They influence sentiment but not Bitcoin's technical architecture.

## How it looks in the data

Comparing the two largest outflows:

| Parameter | February 2025 | December 2026 |
|-----------|--------------|---------------|
| Outflow | $2.6 billion | $1.8 billion |
| BTC price at the time | ~$80,000–$100,000 | ~$84,000 |
| Context | Correction after ATH rally | Narrative shock + reallocation |
| Outflow duration | 1 week | 1 week |
| Recovery | ~3 months | Insufficient data |

In February 2025, the outflow was accompanied by a BTC drop from $100,000 to ~$80,000 (−20%). In December 2026, BTC price holds above $80,000 — the outflow did not cause a crash.

This points to two different scenarios:
- **Fundamental outflow** — institutional investors leave due to macro landscape changes (as in February 2025).
- **Tactical reallocation** — large holders take profits or shift capital between assets without fully exiting the market.

## What this means for algo trading

ETF flow data is one of the most stable alternative indicators for algorithmic systems. Unlike price action, flow data:

1. **Is not subject to short-term noise.** Net inflow/outflow is calculated daily from custodian reports.
2. **Correlates with medium-term trends.** Sustained inflow > 5 consecutive days historically correlates with price appreciation over 30–90 days.
3. **Gives reversal signals.** Sharp outflow after an inflow period is a possible marker of changing market dynamics.

For systems using a multi-signal approach, ETF flow can be one of the filters:

```
signal = price_trend * 0.4 + volume_profile * 0.2 + etf_flow * 0.2 + sentiment * 0.2
```

Where `etf_flow` is normalized as a z-score from a 30-day mean:

```text
etf_flow_z = (weekly_flow - mean_30d) / std_30d
```

At z-score < −1.5 (strong outflow) — signal reduced by 20%. At z-score > +1.5 (strong inflow) — signal increased by 15%.

## Risks

Spot Bitcoin ETFs are exposed to bitcoin price volatility and to regulatory risk tied to SEC and Fed policy. Investing in cryptocurrencies and related instruments carries the risk of partial or total loss of capital. Past performance does not guarantee future results.

## Summary

The $1.8 billion BTC ETF outflow is the second-largest in history, but the context differs from February 2025:
- BTC price holds above $80,000, no crash.
- Quantum fears are a narrative factor, not a technical threat.
- Outflow is distributed evenly across all ETFs — not panic, but reallocation.

For algo trading: ETF flow remains a reliable medium-term indicator. The current outflow historically correlates with a period of reduced volatility, but does not indicate a need to fully exit the market.

## FAQ

**What is net ETF outflow?**
Net outflow is the difference between money investors withdrew from a fund and money that entered. Net outflow means more money left than entered over the period.

**Why does ETF outflow matter for Bitcoin price?**
Spot ETFs are the largest institutional entry channel into Bitcoin. Outflow means large holders are selling BTC on secondary markets, creating downward price pressure.

**Do quantum computers threaten Bitcoin?**
Breaking ECDSA requires 20 to 30 million physical qubits with low error rates. The best public systems have fewer than 1,000 qubits, which is insufficient to attack 256-bit elliptic curve cryptography. Migration to post-quantum addresses is a protocol question, not an emergency response.

**Is an outflow of this magnitude a cause for concern?**
The context differs: in February 2025, the $2.6B outflow led to a 20% BTC drop, while in December 2026 the price holds above $80,000. Market behavior in both cases differs fundamentally.

**How to use ETF flow in an algorithmic strategy?**
Normalize weekly flow as a z-score from a 30-day mean. Use it as one filter in a multi-signal system, not as a standalone signal.
