# Finnish Spot Price Card: pörssisähkö (porssisahko) for Home Assistant

![Card preview](preview.png)

A free Home Assistant dashboard card for the Finnish spot electricity price. Available in HACS. This Lovelace card shows the current Finnish electricity spot price (pörssisähkö), a bar chart of the next 24 hours, optionally the **all-in price** (your margin and day/night transfer fee added), and the **cheapest N-hour window** — handy for scheduling sauna, EV charging or the dishwasher. No integration, no account, no API key (data: [spot-hinta.fi](https://spot-hinta.fi)).

## Install (HACS)
1. Open HACS and search for **Finnish Spot Price Card** (or `porssisahko`).
2. Open the card and select **Download**, then reload the browser.
3. On your dashboard, add a *Manual* card with the YAML below.

## Use
The card has a visual editor, so YAML is optional. All settings:
```yaml
type: custom:fi-spot-price-card
hours: 3        # cheapest window length
cheap: 5        # green below (c/kWh)
expensive: 15   # red above
title: Pörssisähkö
# optional: show what you really pay, c/kWh incl. VAT
margin: 0.49          # your supplier's margin
transfer_day: 5.11    # transfer fee (add electricity tax here if you want it counted)
transfer_night: 3.12  # empty = same as day
night_start: 22       # Finnish time, whole hours
night_end: 7
# optional: read a custom-components/nordpool sensor instead of spot-hinta.fi
# entity: sensor.nordpool_kwh_fi_eur_3_10_0255
```
Prices in c/kWh incl. VAT. The numbers above are only examples: use the ones from your own bills.

When any of `margin`, `transfer_day` or `transfer_night` is set, the current price, chart, colours and cheapest window all use the all-in price, and the card lists what is included. Without them the card shows the spot price only. The all-in price is higher than spot, so you may want to raise `cheap` and `expensive`. Monthly base fees are not included, and night hours are the same every day (no seasonal or weekend tariffs).

With `entity`, the card shows the sensor's values (its VAT and additional-cost settings apply; EUR-style units are converted to cents). **Do not count fees twice:** if the sensor already includes your margin or transfer (for example through the integration's additional-cost setting), leave those fields empty here. Related: [Obsidian plugin](https://github.com/wiks-sq/obsidian-fi-spot-price). MIT.

## Support
The card is free. If it helps you, a ⭐ on this repo helps other Home Assistant users find it. To support the work financially, you can buy my [Finnish Validators API Pro](https://saarinen7.gumroad.com/l/mghikt) (a paid developer API, a separate product).

Prices explained, with a daily table incl. VAT: https://laskurit.marginnotes.me/porssisahko-hinta-tanaan/ and [sähkön hinta -laskuri](https://laskurit.marginnotes.me/sahkon-hinta-laskuri/).

Telegram: [Pörssisähkö-botti](https://t.me/porssisahko_hinta_bot) — free Finnish spot price alerts (today/tomorrow, cheapest hours, your own price threshold).

---

Free and open source. If it saves you time, you can [buy me a coffee](https://buymeacoffee.com/wikssq) ☕
