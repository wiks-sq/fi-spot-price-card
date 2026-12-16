# Finnish Spot Price Card (Home Assistant)

Lovelace card showing the current Finnish electricity spot price (pörssisähkö), a 24 h bar chart and the **cheapest N-hour window** — handy for scheduling sauna, EV charging or the dishwasher. No integration, no account, no API key (data: porssisahko.net).

## Install (HACS)
HACS → Frontend → ⋮ → Custom repositories → add this repo, category *Dashboard* → install.

## Use
```yaml
type: custom:fi-spot-price-card
hours: 3        # cheapest window length
cheap: 5        # green below (c/kWh)
expensive: 15   # red above
title: Pörssisähkö
```
Prices in c/kWh incl. VAT. Related: [Obsidian plugin](https://github.com/wiks-sq/obsidian-fi-spot-price), [ntfy alerts](https://github.com/wiks-sq/sahko-ntfy). MIT.
