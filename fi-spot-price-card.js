/* Finnish spot price card for Home Assistant — no integration, no API key.
   Data: https://api.spot-hinta.fi (15-min prices, EUR/kWh incl. VAT; sends CORS headers) */
const API = "https://api.spot-hinta.fi/TodayAndDayForward";
const fmt = (v) => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");
const hhmm = (t) => new Date(t).toLocaleTimeString("fi-FI", { hour: "2-digit", minute: "2-digit" });

class FiSpotPriceCard extends HTMLElement {
  setConfig(c) {
    this._c = Object.assign({ title: "Pörssisähkö", hours: 3, cheap: 5, expensive: 15, refresh_minutes: 15 }, c);
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._prices = this._prices || [];
    this._render();
    if (this.isConnected) this._start(); // otherwise connectedCallback does it
  }
  // Home Assistant reuses the element when you leave a view and come back, without calling setConfig again
  connectedCallback() { if (this._c) this._start(); }
  disconnectedCallback() { clearInterval(this._t); }
  _start() {
    clearInterval(this._t);
    this._load();
    // redraw every minute so "now" follows the 15-minute price periods; reload every refresh_minutes
    this._t = setInterval(() => {
      if (Date.now() - this._at < this._c.refresh_minutes * 60000) this._render();
      else this._load();
    }, 60000);
  }
  set hass(h) {
    this._hass = h;
    if (!this._c || !this._c.entity) return;
    const st = h.states[this._c.entity];
    if (st !== this._st) { this._st = st; this._load(); }
  }
  getCardSize() { return 3; }
  static getStubConfig() { return { hours: 3 }; }
  // prices from a custom-components/nordpool sensor, normalised to c/kWh
  _fromNordpool() {
    const st = this._hass && this._hass.states[this._c.entity];
    if (!st) return null;
    const a = st.attributes;
    const k = (a.price_in_cents ? 1 : 100) * ({ MWh: 0.001, Wh: 1000 }[a.unit] || 1); // to cents per kWh
    return [...(a.raw_today || []), ...(a.raw_tomorrow || [])]
      .filter((p) => p.value != null)
      .map((p) => ({ v: p.value * k, s: Date.parse(p.start), e: Date.parse(p.end) }))
      .sort((x, y) => x.s - y.s);
  }
  async _load() {
    const c = this._c;
    this._at = Date.now();
    if (c.entity) {
      const p = this._fromNordpool();
      if (p === null && !this._hass) return this._render();
      this._prices = p || [];
      this._err = !this._prices.length;
      return this._render();
    }
    try {
      const r = await fetch(API);
      if (!r.ok) throw new Error(r.status);
      const data = await r.json();
      if (c !== this._c) return; // config changed meanwhile, its own load is running
      this._prices = data
        .map((p) => { const t = Date.parse(p.DateTime); return { v: p.PriceWithTax * 100, s: t, e: t + 900000 }; })
        .sort((a, b) => a.s - b.s);
      this._err = false;
    } catch (e) {
      if (c !== this._c) return;
      this._err = true;
    }
    this._render();
  }
  _render() {
    if (!this.shadowRoot) return;
    const c = this._c, now = Date.now(), ps = this._prices;
    const cur = ps.find((p) => p.s <= now && now < p.e);
    const fut = ps.filter((p) => p.e > now); // everything published: up to ~36 h
    // hourly averages for the chart (the API returns 15-minute prices)
    const hours = [];
    for (const p of fut) {
      const h = Math.floor(p.s / 3600000) * 3600000;
      const last = hours[hours.length - 1];
      if (last && last.s === h) { last.sum += p.v; last.n++; } else hours.push({ s: h, sum: p.v, n: 1 });
    }
    const day = hours.slice(0, 24).map((h) => ({ s: h.s, v: h.sum / h.n }));
    // cheapest contiguous window of `hours` hours
    let best = null;
    const need = c.hours * 3600000;
    for (let i = 0; i < fut.length; i++) {
      let dur = 0, sum = 0, j = i;
      while (j < fut.length && dur < need) { const d = fut[j].e - fut[j].s; dur += d; sum += fut[j].v * d; j++; }
      if (dur >= need && (!best || sum / dur < best.avg)) best = { avg: sum / dur, s: fut[i].s, e: fut[j - 1].e };
    }
    const col = (v) => (v <= c.cheap ? "var(--success-color,#2e7d46)" : v >= c.expensive ? "var(--error-color,#c62828)" : "var(--warning-color,#b77900)");
    const max = Math.max(1, ...day.map((p) => p.v));
    const bars = day.map((p) => {
      const inBest = best && p.s + 3600000 > best.s && p.s < best.e;
      return `<div class="bar" title="${hhmm(p.s)} ${fmt(p.v)} c/kWh" style="height:${Math.max(3, (Math.max(p.v, 0) / max) * 64)}px;background:${col(p.v)};opacity:${inBest ? 1 : 0.35}"></div>`;
    }).join("");
    const axis = day.map((p, i) => `<span>${i % 6 === 0 ? new Date(p.s).getHours().toString().padStart(2, "0") : ""}</span>`).join("");
    const dayName = best && new Date(best.s).toDateString() !== new Date(now).toDateString() ? "huomenna " : "";
    this.shadowRoot.innerHTML = `<style>
      .body{padding:0 16px 16px}
      .now{font-size:40px;font-weight:600;line-height:1.1;font-variant-numeric:tabular-nums}
      .unit{font-size:14px;font-weight:400;color:var(--secondary-text-color,#666)}
      .chart,.axis{display:flex;gap:2px}
      .chart{align-items:flex-end;height:64px;margin-top:16px}
      .bar{flex:1;border-radius:2px 2px 0 0}
      .axis{margin:4px 0 12px;font-size:11px;color:var(--secondary-text-color,#666)}
      .axis span{flex:1;min-width:0;white-space:nowrap}
      .best{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--divider-color,#e4e4e4);font-size:14px}
      .muted{color:var(--secondary-text-color,#666)}
    </style><ha-card><div class="body">
      <div class="muted title" style="padding:16px 0 4px;font-size:14px;font-weight:500"></div>
      ${!ps.length ? (this._err ? "Hintoja ei saatu" : "Haetaan hintoja…") : `
      <div class="now" style="color:${cur ? col(cur.v) : "inherit"}">${cur ? fmt(cur.v) : "–"} <span class="unit">c/kWh nyt</span></div>
      <div class="chart">${bars}</div><div class="axis">${axis}</div>
      ${best ? `<div class="best"><span>Halvin ${Number(c.hours)} h: <b>${dayName}${hhmm(best.s)}–${hhmm(best.e)}</b></span><span class="muted">ka. ${fmt(best.avg)} c/kWh</span></div>` : ""}`}
    </div></ha-card>`;
    this.shadowRoot.querySelector(".title").textContent = c.title;
  }
}
customElements.define("fi-spot-price-card", FiSpotPriceCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "fi-spot-price-card", name: "Finnish Spot Price", description: "Current price and cheapest hours, no API key" });
