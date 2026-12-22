# Finnish Spot Price Card (Home Assistant)

![Card preview](preview.png)

Lovelace card showing the current Finnish electricity spot price (pörssisähkö), a bar chart of the next 24 hours and the **cheapest N-hour window** — handy for scheduling sauna, EV charging or the dishwasher. No integration, no account, no API key (data: [spot-hinta.fi](https://spot-hinta.fi)).

## Install (HACS)
HACS → Frontend → ⋮ → Custom repositories → add this repo, category *Dashboard* → install.

## Use
```yaml
type: custom:fi-spot-price-card
hours: 3        # cheapest window length
cheap: 5        # green below (c/kWh)
expensive: 15   # red above
title: Pörssisähkö
# optional: read a custom-components/nordpool sensor instead of spot-hinta.fi
# entity: sensor.nordpool_kwh_fi_eur_3_10_0255
```
Prices in c/kWh incl. VAT. With `entity`, the card shows the sensor's values (its VAT and additional-cost settings apply; EUR-style units are converted to cents). Related: [Obsidian plugin](https://github.com/wiks-sq/obsidian-fi-spot-price). MIT.

## Support
The card is free. If it helps you, a ⭐ on this repo helps other Home Assistant users find it. To support the work financially, you can buy my [Finnish Validators API Pro](https://saarinen7.gumroad.com/l/mghikt) (a paid developer API, a separate product).

Prices explained, with a daily table incl. VAT: https://laskurit.marginnotes.me/porssisahko-hinta-tanaan/ and [sähkön hinta -laskuri](https://laskurit.marginnotes.me/sahkon-hinta-laskuri/).

Telegram: [Pörssisähkö-botti](https://t.me/porssisahko_hinta_bot) — free Finnish spot price alerts (today/tomorrow, cheapest hours, your own price threshold).

---

Free and open source. If it saves you time, you can [buy me a coffee](https://buymeacoffee.com/wikssq) ☕
