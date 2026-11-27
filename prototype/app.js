(() => {
  const DATA = window.MANDIMIND_DATA;
  if (!DATA) return;

  const DEFAULT_KM = { Dehradun: 15, "Delhi (Azadpur)": 250, Jaipur: 420, Lucknow: 480 };
  const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS_HI = ["जन", "फ़र", "मार्च", "अप्रै", "मई", "जून", "जुल", "अग", "सित", "अक्टू", "नवं", "दिस"];

  const I18N = {
    en: {
      tagline: "Sahi time, sahi bhav · Intelligent Mandi Advisory",
      demoPill: "DEMO · PRECOMPUTED ML OUTPUT",
      speak: "Read Aloud",
      pitch: "Pitch Deck",
      heroKicker: "AGRICULTURAL MARKET INTELLIGENCE",
      heroTitle: "Make every mandi trip count with data-backed timing.",
      heroDesc: "Forecast crop prices with an 80% uncertainty band, inspect seasonal arrivals, and rank nearby mandis by estimated net return after transport costs.",
      crop: "Crop",
      mandi: "Primary Mandi",
      horizon: "Forecast Horizon",
      qty: "Quantity (Quintals)",
      rate: "Transport (₹/q/km)",
      tabs: ["📈 Forecast & Advisory", "📊 Market Analytics", "🚚 Net-Return Shortlist", "⚙️ ML Pipeline & Eval"],
      kpis: ["Current Modal Price", "Best Expected Price", "Top Net Mandi", "Backtest MAPE", "Backtest MAE", "Backtest RMSE"],
      wait: "WAIT",
      sell: "SELL NOW",
      conf: { High: "Confidence: High", Medium: "Confidence: Medium", Low: "Confidence: Low" },
      waitMsg: (g, dt) => `Prices are expected to rise about ${g.toFixed(1)}% by ${dt}. Waiting within your crop's shelf life could earn more.`,
      sellMsg: (d) => `Prices are not expected to rise enough (>3%) in the next ${d} days. Selling now is the safer choice.`,
      shelf: (d) => `Shelf-life window: ${d} days`,
      peak: (dt, p) => `Peak expected: ${dt} (₹${p.toLocaleString("en-IN")})`,
      fcTitle: "Price History & Recursive Forecast",
      fcSub: "Hover over points to inspect exact prices and 80% uncertainty band",
      fiTitle: "Model Feature Importance",
      fiSub: "Weights from GradientBoostingRegressor fit",
      arrTitle: "Supply vs. Price Dynamics (60 Days)",
      arrSub: "Daily modal price (₹/q) vs. mandi arrivals (quintals)",
      seasTitle: "12-Month Seasonal Price Pattern",
      seasSub: "Historical monthly mean price across the selected mandi",
      shortTitle: "Mandi Shortlist Ranked by Net Return",
      shortSub: "Adjust road distances (km) below to recompute rankings live",
      netTitle: "Net Return vs. Transport Cost",
      netSub: "Per-quintal breakdown at selected horizon",
    },
    hi: {
      tagline: "सही समय, सही भाव · स्मार्ट मंडी सलाहकार",
      demoPill: "डेमो · ML पूर्वानुमान आउटपुट",
      speak: "सुनें",
      pitch: "पिच डेक",
      heroKicker: "कृषि बाज़ार बुद्धिमत्ता मंच",
      heroTitle: "डेटा के साथ तय करें कब और किस मंडी में बेचना है।",
      heroDesc: "80% अनिश्चितता सीमा के साथ भाव का पूर्वानुमान देखें, आवक-भाव संबंध समझें और ढुलाई खर्च घटाकर शुद्ध लाभ के अनुसार मंडियाँ चुनें।",
      crop: "फसल",
      mandi: "मुख्य मंडी",
      horizon: "पूर्वानुमान अवधि",
      qty: "मात्रा (क्विंटल)",
      rate: "ढुलाई (₹/क्विं/किमी)",
      tabs: ["📈 पूर्वानुमान व सलाह", "📊 बाज़ार विश्लेषण", "🚚 मंडी शॉर्टलिस्ट", "⚙️ ML पाइपलाइन"],
      kpis: ["आज का भाव", "अधिकतम संभावित भाव", "सर्वश्रेष्ठ मंडी", "बैकटेस्ट MAPE", "बैकटेस्ट MAE", "बैकटेस्ट RMSE"],
      wait: "रुकें",
      sell: "अभी बेचें",
      conf: { High: "भरोसा: ज़्यादा", Medium: "भरोसा: मध्यम", Low: "भरोसा: कम" },
      waitMsg: (g, dt) => `${dt} तक भाव लगभग ${g.toFixed(1)}% बढ़ने की संभावना है। फसल के सुरक्षित समय में रुकने से ज़्यादा कमाई हो सकती है।`,
      sellMsg: (d) => `अगले ${d} दिनों में भाव में पर्याप्त (>3%) बढ़ोतरी की उम्मीद नहीं है। अभी बेचना सुरक्षित विकल्प है।`,
      shelf: (d) => `भंडारण सीमा: ${d} दिन`,
      peak: (dt, p) => `उच्चतम अनुमान: ${dt} (₹${p.toLocaleString("en-IN")})`,
      fcTitle: "पिछला भाव और रिकर्सिव पूर्वानुमान",
      fcSub: "सटीक भाव और 80% सीमा देखने के लिए ग्राफ पर होवर करें",
      fiTitle: "मॉडल फीचर महत्व",
      fiSub: "GradientBoostingRegressor द्वारा सीखे गए प्रमुख संकेत",
      arrTitle: "आवक बनाम भाव (60 दिन)",
      arrSub: "दैनिक मॉडल भाव (₹/क्विं) और मंडी आवक (क्विंटल)",
      seasTitle: "12-माह का मौसमी भाव पैटर्न",
      seasSub: "चुनी गई मंडी का मासिक औसत भाव",
      shortTitle: "शुद्ध आय के अनुसार मंडी रैंकिंग",
      shortSub: "रैंकिंग तुरंत अपडेट करने के लिए दूरी (किमी) बदलें",
      netTitle: "शुद्ध आय बनाम ढुलाई खर्च",
      netSub: "चुने गए दिन पर प्रति क्विंटल तुलना",
    },
  };

  const state = {
    lang: "en",
    crop: DATA.crops.includes("Wheat") ? "Wheat" : DATA.crops[0],
    mandi: DATA.mandis[0],
    horizon: 30,
    qty: 50,
    rate: 0.35,
    tab: 0,
    distances: { ...DEFAULT_KM },
    pipeStep: 0,
  };

  const $ = (id) => document.getElementById(id);
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

  // Populate dropdowns
  DATA.crops.forEach((c) => {
    const o = document.createElement("option");
    o.value = c;
    o.textContent = c;
    $("cropSel").appendChild(o);
  });
  DATA.mandis.forEach((m) => {
    const o = document.createElement("option");
    o.value = m;
    o.textContent = m;
    $("mandiSel").appendChild(o);
  });
  $("cropSel").value = state.crop;
  $("mandiSel").value = state.mandi;

  // Dynamic advice computed for selected horizon (mirroring src/model.py advise())
  function computeAdvice(crop, entry, horizon) {
    const shelf = DATA.shelf_life[crop] || 30;
    const winLen = Math.min(horizon, shelf);
    const windowFc = entry.forecast.slice(0, winLen);
    const current = entry.history[entry.history.length - 1].p;
    let best = windowFc[0];
    for (const pt of windowFc) {
      if (pt.p > best.p) best = pt;
    }
    const gainPct = (best.p / current - 1) * 100;
    const avgWidth =
      windowFc.reduce((acc, pt) => acc + (pt.h - pt.l) / pt.p, 0) / windowFc.length;
    const confidence = avgWidth < 0.12 ? "High" : avgWidth < 0.25 ? "Medium" : "Low";
    const decision = gainPct > 3 && confidence !== "Low" ? "WAIT" : "SELL_NOW";
    return { decision, current, bestPrice: best.p, bestDate: best.d, gainPct, confidence, winLen };
  }

  function rankMandis() {
    const idx = Math.min(state.horizon - 1, 29);
    const rows = DATA.mandis.map((m) => {
      const entry = DATA.series[state.crop][m];
      const fcPrice = entry.forecast[idx].p;
      const dist = Math.max(0, Number(state.distances[m] ?? 0));
      const ship = dist * state.rate;
      const netPerQ = fcPrice - ship;
      return {
        mandi: m,
        fcPrice,
        dist,
        ship,
        netPerQ,
        netTotal: netPerQ * state.qty,
      };
    });
    rows.sort((a, b) => b.netPerQ - a.netPerQ);
    return rows;
  }

  // Sliding tab bar
  function syncTabs() {
    const btns = [...document.querySelectorAll(".tab-btn")];
    const active = btns[state.tab];
    btns.forEach((b, i) => b.classList.toggle("active", i === state.tab));
    const slider = $("tabSlider");
    slider.style.width = `${active.offsetWidth}px`;
    slider.style.transform = `translateX(${active.offsetLeft - 4}px)`;

    $("slidesTrack").style.transform = `translateX(-${state.tab * 25}%)`;
    document.querySelectorAll(".view-pane").forEach((p, i) => p.classList.toggle("active", i === state.tab));
    // Redraw charts after slide settles/starts so widths are exact
    requestAnimationFrame(drawAllCharts);
  }

  // High-DPI Canvas setup helper
  function prepCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    if (!w || !h) return null;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  // Interactive Forecast Chart
  let fcPointsMeta = [];
  function drawForecastChart(hoverIdx = -1) {
    const canvas = $("fcCanvas");
    const setup = prepCanvas(canvas);
    if (!setup) return;
    const { ctx, w, h } = setup;
    const entry = DATA.series[state.crop][state.mandi];
    const hist = entry.history;
    const fc = entry.forecast.slice(0, state.horizon);

    const pad = { l: 56, r: 16, t: 18, b: 30 };
    const allPrices = [...hist.map((x) => x.p), ...fc.map((x) => x.h), ...fc.map((x) => x.l)];
    const minP = Math.min(...allPrices) * 0.975;
    const maxP = Math.max(...allPrices) * 1.025;
    const total = hist.length + fc.length;
    const X = (i) => pad.l + (i * (w - pad.l - pad.r)) / (total - 1);
    const Y = (v) => h - pad.b - ((v - minP) * (h - pad.t - pad.b)) / (maxP - minP || 1);

    ctx.clearRect(0, 0, w, h);

    // Gridlines + Y labels
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let j = 0; j <= 4; j++) {
      const val = minP + (j * (maxP - minP)) / 4;
      const yy = Y(val);
      ctx.strokeStyle = "#e7efe9";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.l, yy);
      ctx.lineTo(w - pad.r, yy);
      ctx.stroke();
      ctx.fillStyle = "#6b7f74";
      ctx.fillText("₹" + Math.round(val).toLocaleString("en-IN"), pad.l - 8, yy);
    }

    // Forecast separator shading
    const splitX = X(hist.length - 1);
    ctx.fillStyle = "rgba(20, 108, 72, 0.04)";
    ctx.fillRect(splitX, pad.t, w - pad.r - splitX, h - pad.t - pad.b);
    ctx.strokeStyle = "#cbd8cf";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(splitX, pad.t);
    ctx.lineTo(splitX, h - pad.b);
    ctx.stroke();
    ctx.setLineDash([]);

    // 80% uncertainty band
    ctx.beginPath();
    ctx.moveTo(X(hist.length - 1), Y(hist[hist.length - 1].p));
    fc.forEach((pt, idx) => ctx.lineTo(X(hist.length + idx), Y(pt.h)));
    for (let idx = fc.length - 1; idx >= 0; idx--) {
      ctx.lineTo(X(hist.length + idx), Y(fc[idx].l));
    }
    ctx.lineTo(X(hist.length - 1), Y(hist[hist.length - 1].p));
    ctx.closePath();
    ctx.fillStyle = "rgba(20, 108, 72, 0.16)";
    ctx.fill();

    // Historical curve
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    hist.forEach((pt, i) => (i === 0 ? ctx.moveTo(X(i), Y(pt.p)) : ctx.lineTo(X(i), Y(pt.p))));
    ctx.stroke();

    // Forecast curve
    ctx.strokeStyle = "#146c48";
    ctx.lineWidth = 2.8;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(X(hist.length - 1), Y(hist[hist.length - 1].p));
    fc.forEach((pt, idx) => ctx.lineTo(X(hist.length + idx), Y(pt.p)));
    ctx.stroke();
    ctx.setLineDash([]);

    // X-axis date ticks
    ctx.fillStyle = "#6b7f74";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const tickIdxs = [0, Math.floor(hist.length / 2), hist.length - 1, total - 1];
    tickIdxs.forEach((ti) => {
      const label = ti < hist.length ? hist[ti].d.slice(5) : fc[ti - hist.length].d.slice(5);
      ctx.fillText(label, X(ti), h - pad.b + 8);
    });

    // Save point metadata for hover
    fcPointsMeta = [
      ...hist.map((pt, i) => ({ x: X(i), y: Y(pt.p), date: pt.d, price: pt.p, kind: "History" })),
      ...fc.map((pt, i) => ({ x: X(hist.length + i), y: Y(pt.p), date: pt.d, price: pt.p, low: pt.l, high: pt.h, kind: "Forecast" })),
    ];

    if (hoverIdx >= 0 && fcPointsMeta[hoverIdx]) {
      const hp = fcPointsMeta[hoverIdx];
      ctx.strokeStyle = "rgba(20, 108, 72, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hp.x, pad.t);
      ctx.lineTo(hp.x, h - pad.b);
      ctx.stroke();

      ctx.fillStyle = hp.kind === "Forecast" ? "#146c48" : "#334155";
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Arrivals vs Price Chart
  let arrMeta = [];
  function drawArrivalsChart(hoverIdx = -1) {
    const canvas = $("arrCanvas");
    const setup = prepCanvas(canvas);
    if (!setup) return;
    const { ctx, w, h } = setup;
    const hist = DATA.series[state.crop][state.mandi].history;
    const pad = { l: 54, r: 46, t: 16, b: 28 };
    const maxA = Math.max(...hist.map((x) => x.a)) * 1.15;
    const minP = Math.min(...hist.map((x) => x.p)) * 0.96;
    const maxP = Math.max(...hist.map((x) => x.p)) * 1.03;
    const bw = (w - pad.l - pad.r) / hist.length;
    const X = (i) => pad.l + i * bw + bw / 2;
    const YP = (v) => h - pad.b - ((v - minP) * (h - pad.t - pad.b)) / (maxP - minP || 1);
    const YA = (a) => h - pad.b - (a * (h - pad.t - pad.b) * 0.55) / (maxA || 1);

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#e7efe9";
    for (let j = 0; j <= 3; j++) {
      const yy = pad.t + (j * (h - pad.t - pad.b)) / 3;
      ctx.beginPath();
      ctx.moveTo(pad.l, yy);
      ctx.lineTo(w - pad.r, yy);
      ctx.stroke();
    }

    // Arrivals bars
    hist.forEach((pt, i) => {
      const top = YA(pt.a);
      ctx.fillStyle = i === hoverIdx ? "rgba(100, 116, 139, 0.58)" : "rgba(148, 163, 184, 0.36)";
      ctx.fillRect(pad.l + i * bw + 1, top, Math.max(2, bw - 2), h - pad.b - top);
    });

    // Price overlay line
    ctx.strokeStyle = "#146c48";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    hist.forEach((pt, i) => (i === 0 ? ctx.moveTo(X(i), YP(pt.p)) : ctx.lineTo(X(i), YP(pt.p))));
    ctx.stroke();

    ctx.font = "600 10.5px system-ui, sans-serif";
    ctx.fillStyle = "#6b7f74";
    ctx.textAlign = "right";
    ctx.fillText(inr(maxP), pad.l - 6, pad.t + 8);
    ctx.fillText(inr(minP), pad.l - 6, h - pad.b);

    arrMeta = hist.map((pt, i) => ({ x: X(i), y: YP(pt.p), date: pt.d, price: pt.p, arrivals: pt.a }));
    if (hoverIdx >= 0 && arrMeta[hoverIdx]) {
      const hp = arrMeta[hoverIdx];
      ctx.fillStyle = "#146c48";
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Seasonal 12-month bar chart
  let seasMeta = [];
  function drawSeasonalChart(hoverIdx = -1) {
    const canvas = $("seasCanvas");
    const setup = prepCanvas(canvas);
    if (!setup) return;
    const { ctx, w, h } = setup;
    const monthly = DATA.series[state.crop][state.mandi].monthly;
    const vals = Array.from({ length: 12 }, (_, i) => monthly[String(i + 1)] || 0);
    const minV = Math.min(...vals) * 0.9;
    const maxV = Math.max(...vals) * 1.05;
    const pad = { l: 52, r: 14, t: 18, b: 28 };
    const slot = (w - pad.l - pad.r) / 12;
    const Y = (v) => h - pad.b - ((v - minV) * (h - pad.t - pad.b)) / (maxV - minV || 1);
    const months = state.lang === "hi" ? MONTHS_HI : MONTHS_EN;
    const peakVal = Math.max(...vals);

    ctx.clearRect(0, 0, w, h);
    ctx.font = "600 10.5px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillStyle = "#6b7f74";
    ctx.fillText(inr(maxV), pad.l - 6, pad.t + 6);
    ctx.fillText(inr(minV), pad.l - 6, h - pad.b);

    seasMeta = [];
    vals.forEach((v, i) => {
      const x = pad.l + i * slot + slot * 0.16;
      const bw = slot * 0.68;
      const y = Y(v);
      const isPeak = v === peakVal;
      ctx.fillStyle = i === hoverIdx ? "#0c4b31" : isPeak ? "#199460" : "#9bd0b6";
      ctx.beginPath();
      ctx.roundRect(x, y, bw, h - pad.b - y, [6, 6, 0, 0]);
      ctx.fill();

      ctx.fillStyle = "#586e62";
      ctx.textAlign = "center";
      ctx.fillText(months[i], x + bw / 2, h - pad.b + 13);
      seasMeta.push({ x: x + bw / 2, y, label: months[i], price: v });
    });
  }

  // Net Return Stacked Horizontal Comparison Chart
  let netMeta = [];
  function drawNetChart(hoverIdx = -1) {
    const canvas = $("netCanvas");
    const setup = prepCanvas(canvas);
    if (!setup) return;
    const { ctx, w, h } = setup;
    const rows = rankMandis();
    const maxG = Math.max(...rows.map((r) => r.fcPrice)) * 1.08;
    const pad = { l: 112, r: 22, t: 18, b: 22 };
    const rowH = (h - pad.t - pad.b) / rows.length;

    ctx.clearRect(0, 0, w, h);
    ctx.font = "600 11.5px system-ui, sans-serif";
    netMeta = [];
    rows.forEach((r, i) => {
      const cy = pad.t + i * rowH + rowH * 0.22;
      const bh = Math.min(26, rowH * 0.54);
      const usableW = w - pad.l - pad.r;
      const netW = Math.max(0, (r.netPerQ / maxG) * usableW);
      const shipW = Math.max(0, (r.ship / maxG) * usableW);

      ctx.fillStyle = "#183328";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(r.mandi.replace(" (Azadpur)", ""), pad.l - 10, cy + bh / 2);

      // Net portion
      ctx.fillStyle = i === 0 ? "#146c48" : i === hoverIdx ? "#199460" : "#5fb38b";
      ctx.beginPath();
      ctx.roundRect(pad.l, cy, netW, bh, [6, 0, 0, 6]);
      ctx.fill();

      // Transport cost portion
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.roundRect(pad.l + netW, cy, shipW, bh, [0, 6, 6, 0]);
      ctx.fill();

      ctx.fillStyle = "#142c21";
      ctx.textAlign = "left";
      ctx.fillText(inr(r.netPerQ), pad.l + netW + shipW + 6, cy + bh / 2);

      netMeta.push({ x: pad.l + netW / 2, y: cy + bh / 2, row: r });
    });
  }

  // Hover tooltip wiring
  function wireTooltip(canvasId, tipId, getMeta, formatHtml, redraw) {
    const canvas = $(canvasId);
    const tip = $(tipId);
    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const meta = getMeta();
      if (!meta.length) return;
      let best = 0;
      let bestD = Infinity;
      meta.forEach((pt, idx) => {
        const d = Math.hypot(pt.x - mx, (pt.y - my) * 0.35);
        if (d < bestD) { bestD = d; best = idx; }
      });
      redraw(best);
      const pt = meta[best];
      tip.innerHTML = formatHtml(pt);
      const tx = Math.min(rect.width - 175, Math.max(8, pt.x + 12));
      const ty = Math.max(8, pt.y - 44);
      tip.style.left = `${tx}px`;
      tip.style.top = `${ty}px`;
      tip.classList.add("show");
    });
    canvas.addEventListener("mouseleave", () => {
      tip.classList.remove("show");
      redraw(-1);
    });
  }

  function drawAllCharts() {
    drawForecastChart();
    drawArrivalsChart();
    drawSeasonalChart();
    drawNetChart();
  }

  function renderUI() {
    const t = I18N[state.lang];
    const entry = DATA.series[state.crop][state.mandi];
    const adv = computeAdvice(state.crop, entry, state.horizon);
    const ranked = rankMandis();
    const top = ranked[0];

    // Text localization
    $("tagline").textContent = t.tagline;
    $("demoPill").textContent = t.demoPill;
    $("speakTxt").textContent = t.speak;
    $("pitchLinkTxt").textContent = t.pitch;
    $("heroKicker").textContent = t.heroKicker;
    $("heroTitle").textContent = t.heroTitle;
    $("heroDesc").textContent = t.heroDesc;
    $("lblCrop").textContent = t.crop;
    $("lblMandi").textContent = t.mandi;
    $("lblHorizon").textContent = t.horizon;
    $("lblQty").textContent = t.qty;
    $("lblRate").textContent = t.rate;
    $("horizonVal").textContent = `${state.horizon}d`;
    t.tabs.forEach((lbl, i) => ($("tabLbl" + i).textContent = lbl));
    t.kpis.forEach((lbl, i) => ($("kpiLbl" + i).textContent = lbl));

    $("fcChartTitle").textContent = `${t.fcTitle} · ${state.crop} (${state.mandi})`;
    $("fcChartSub").textContent = t.fcSub;
    $("fiTitle").textContent = t.fiTitle;
    $("fiSub").textContent = t.fiSub;
    $("arrTitle").textContent = t.arrTitle;
    $("arrSub").textContent = t.arrSub;
    $("seasTitle").textContent = t.seasTitle;
    $("seasSub").textContent = t.seasSub;
    $("shortTitle").textContent = t.shortTitle;
    $("shortSub").textContent = t.shortSub;
    $("netChartTitle").textContent = t.netTitle;
    $("netChartSub").textContent = t.netSub;

    // Advisory Card
    const card = $("decisionCard");
    card.classList.toggle("is-wait", adv.decision === "WAIT");
    card.classList.toggle("is-sell", adv.decision !== "WAIT");
    $("decisionBadge").textContent = adv.decision === "WAIT" ? `⏳ ${t.wait}` : `✅ ${t.sell}`;
    $("confChip").textContent = t.conf[adv.confidence];
    const msg = adv.decision === "WAIT" ? t.waitMsg(adv.gainPct, adv.bestDate) : t.sellMsg(adv.winLen);
    $("decisionMsg").textContent = msg;
    $("decisionCard").dataset.speakText = msg;
    $("shelfNote").textContent = t.shelf(adv.winLen);
    $("bestDateNote").textContent = t.peak(adv.bestDate, adv.bestPrice);

    // KPIs
    $("kpiNow").textContent = inr(adv.current);
    $("kpiBest").textContent = inr(adv.bestPrice);
    $("kpiGain").textContent = `${adv.gainPct >= 0 ? "+" : ""}${adv.gainPct.toFixed(1)}% vs current`;
    $("kpiGain").className = `kpi-sub ${adv.gainPct >= 0 ? "up" : "down"}`;
    $("kpiTopMandi").textContent = top.mandi;
    $("kpiTopNet").textContent = `${inr(top.netPerQ)}/q · ${inr(top.netTotal)}`;
    $("kpiMape").textContent = `${entry.metrics.mape.toFixed(1)}%`;
    $("kpiMae").textContent = inr(entry.metrics.mae);
    $("kpiRmse").textContent = inr(entry.metrics.rmse);
    $("evalMape").textContent = `${entry.metrics.mape.toFixed(1)}%`;
    $("evalMae").textContent = `${inr(entry.metrics.mae)}/q`;
    $("evalRmse").textContent = `${inr(entry.metrics.rmse)}/q`;

    // Feature Importance Bars
    const fiEntries = Object.entries(entry.feature_importance).sort((a, b) => b[1] - a[1]);
    const maxFi = Math.max(...fiEntries.map((x) => x[1]), 1);
    $("fiList").innerHTML = fiEntries
      .map(
        ([k, v]) => `
        <div class="fi-row">
          <span class="fi-name">${k}</span>
          <div class="fi-track"><div class="fi-fill" style="width:${(v / maxFi) * 100}%"></div></div>
          <span class="fi-val">${v.toFixed(1)}%</span>
        </div>`
      )
      .join("");

    // Shortlist Table
    $("shortlistRows").innerHTML = ranked
      .map(
        (r, i) => `
        <tr class="${i === 0 ? "top-row" : ""}">
          <td><span class="rank-badge ${i === 0 ? "r1" : ""}">${i + 1}</span></td>
          <td><strong>${r.mandi}</strong></td>
          <td>${inr(r.fcPrice)}</td>
          <td><input class="dist-input" type="number" min="0" max="3000" data-mandi="${r.mandi}" value="${r.dist}" /></td>
          <td>${inr(r.ship)}</td>
          <td><strong>${inr(r.netPerQ)}</strong></td>
          <td><strong>${inr(r.netTotal)}</strong></td>
        </tr>`
      )
      .join("");

    document.querySelectorAll(".dist-input").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        state.distances[e.target.dataset.mandi] = Math.max(0, Number(e.target.value) || 0);
        // Live update KPI & net chart without stealing input focus
        const r2 = rankMandis();
        const t2 = r2[0];
        $("kpiTopMandi").textContent = t2.mandi;
        $("kpiTopNet").textContent = `${inr(t2.netPerQ)}/q · ${inr(t2.netTotal)}`;
        drawNetChart();
      });
      inp.addEventListener("change", renderUI);
    });

    drawAllCharts();
  }

  // Event Listeners
  $("cropSel").addEventListener("change", (e) => { state.crop = e.target.value; renderUI(); });
  $("mandiSel").addEventListener("change", (e) => { state.mandi = e.target.value; renderUI(); });
  $("horizonRange").addEventListener("input", (e) => { state.horizon = Number(e.target.value); renderUI(); });
  $("qtyInput").addEventListener("input", (e) => { state.qty = Math.max(1, Number(e.target.value) || 1); renderUI(); });
  $("rateInput").addEventListener("input", (e) => { state.rate = Math.max(0, Number(e.target.value) || 0); renderUI(); });
  $("resetDistBtn").addEventListener("click", () => { state.distances = { ...DEFAULT_KM }; renderUI(); });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = Number(btn.dataset.tab);
      syncTabs();
    });
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.val;
      $("langSwitch").dataset.lang = state.lang;
      document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderUI();
      syncTabs();
    });
  });

  $("speakBtn").addEventListener("click", () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance($("decisionCard").dataset.speakText || "");
    u.lang = state.lang === "hi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(u);
  });

  // Wire Interactive Chart Tooltips
  wireTooltip(
    "fcCanvas",
    "fcTip",
    () => fcPointsMeta,
    (pt) =>
      pt.kind === "Forecast"
        ? `<strong>${pt.date}</strong> (Forecast)<br/>Price: <b>${inr(pt.price)}</b><br/>80% Band: ${inr(pt.low)} – ${inr(pt.high)}`
        : `<strong>${pt.date}</strong> (History)<br/>Modal Price: <b>${inr(pt.price)}</b>`,
    drawForecastChart
  );
  wireTooltip(
    "arrCanvas",
    "arrTip",
    () => arrMeta,
    (pt) => `<strong>${pt.date}</strong><br/>Price: <b>${inr(pt.price)}/q</b><br/>Arrivals: ${pt.arrivals.toLocaleString("en-IN")} q`,
    drawArrivalsChart
  );
  wireTooltip(
    "seasCanvas",
    "seasTip",
    () => seasMeta,
    (pt) => `<strong>${pt.label}</strong><br/>Avg Price: <b>${inr(pt.price)}/q</b>`,
    drawSeasonalChart
  );
  wireTooltip(
    "netCanvas",
    "netTip",
    () => netMeta,
    (pt) => `<strong>${pt.row.mandi}</strong><br/>Forecast: ${inr(pt.row.fcPrice)}/q<br/>Transport: -${inr(pt.row.ship)}/q<br/>Net: <b>${inr(pt.row.netPerQ)}/q</b>`,
    drawNetChart
  );

  // Subtle pipeline step highlight loop
  setInterval(() => {
    const cards = document.querySelectorAll(".pipe-card");
    if (!cards.length) return;
    state.pipeStep = (state.pipeStep + 1) % cards.length;
    cards.forEach((c, i) => c.classList.toggle("lit", i === state.pipeStep));
  }, 2200);

  window.addEventListener("resize", () => { syncTabs(); drawAllCharts(); });

  renderUI();
  syncTabs();
})();
