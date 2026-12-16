/* Finnish spot price card for Home Assistant — no integration, no API key.
   Data: https://api.porssisahko.net/v2/latest-prices.json (15-min/hourly prices, c/kWh incl. VAT) */
const API = "https://api.porssisahko.net/v2/latest-prices.json";
const fmt = (v) => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");
const hhmm = (t) => new Date(t).toLocaleTimeString("fi-FI", { hour: "2-digit", minute: "2-digit" });

class FiSpotPriceCard extends HTMLElement {
  setConfig(c) {
    this._c = Object.assign({ title: "Pörssisähkö", hours: 3, cheap: 5, expensive: 15, refresh_minutes: 15 }, c);
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._prices = this._prices || [];
    this._render();
    this._load();
    clearInterval(this._t);
    this._t = setInterval(() => this._load(), this._c.refresh_minutes * 60000);
  }
  disconnectedCallback() { clearInterval(this._t); }
  getCardSize() { return 3; }
  static getStubConfig() { return { hours: 3 }; }
  async _load() {
    try {
      const j = await (await fetch(API)).json();
      this._prices = j.prices.map((p) => ({ v: p.price, s: Date.parse(p.startDate), e: Date.parse(p.endDate) })).sort((a, b) => a.s - b.s);
      this._err = false;
    } catch (e) { this._err = true; }
    this._render();
  }
  _render() {
    if (!this.shadowRoot) return;
    const c = this._c, now = Date.now(), ps = this._prices;
    const cur = ps.find((p) => p.s <= now && now < p.e);
    const fut = ps.filter((p) => p.e > now).slice(0, 48);
    // cheapest contiguous window of `hours` hours
    let best = null;
    const need = c.hours * 3600000;
    for (let i = 0; i < fut.length; i++) {
      let dur = 0, sum = 0, j = i;
      while (j < fut.length && dur < need) { const d = fut[j].e - fut[j].s; dur += d; sum += fut[j].v * d; j++; }
      if (dur >= need && (!best || sum / dur < best.avg)) best = { avg: sum / dur, s: fut[i].s, e: fut[j - 1].e };
    }
    const col = (v) => (v <= c.cheap ? "#2e9e4f" : v >= c.expensive ? "#d33" : "#e0a100");
    const max = Math.max(1, ...fut.slice(0, 24).map((p) => p.v));
    const bars = fut.slice(0, 24).map((p) => {
      const inBest = best && p.s >= best.s && p.e <= best.e;
      return `<div title="${hhmm(p.s)} ${fmt(p.v)} c/kWh" style="flex:1;height:${Math.max(4, (Math.max(p.v, 0) / max) * 48)}px;background:${col(p.v)};opacity:${inBest ? 1 : 0.45};border-radius:2px"></div>`;
    }).join("");
    this.shadowRoot.innerHTML = `<ha-card header="${c.title}"><div style="padding:0 16px 16px">
      ${this._err && !ps.length ? "Hintoja ei saatu" : `
      <div style="font-size:2.2em;font-weight:600;color:${cur ? col(cur.v) : "inherit"}">${cur ? fmt(cur.v) : "–"} <span style="font-size:.4em;font-weight:400">c/kWh nyt</span></div>
      <div style="display:flex;align-items:flex-end;gap:2px;height:52px;margin:12px 0">${bars}</div>
      <div>${best ? `Halvin ${c.hours} h: <b>${hhmm(best.s)}–${hhmm(best.e)}</b> (ka. ${fmt(best.avg)} c/kWh)` : ""}</div>`}
    </div></ha-card>`;
  }
}
customElements.define("fi-spot-price-card", FiSpotPriceCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "fi-spot-price-card", name: "Finnish Spot Price", description: "Current price and cheapest hours, no API key" });
