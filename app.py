"""MandiMind - crop price forecast + sell/wait advisor (Streamlit prototype)."""
import pandas as pd
import plotly.graph_objects as go
import streamlit as st
from src import model

st.set_page_config(page_title="MandiMind AI", page_icon="🌾", layout="wide")

T = {
    "en": {
        "tag": "Sahi time, sahi bhav.", "lang": "Language", "crop": "Crop", "mandi": "Mandi",
        "horizon": "Forecast days", "now": "Current price", "best": "Best expected price",
        "conf": "Confidence", "acc": "Backtest error (MAPE)", "tab3": "Market shortlist", "qty": "Quantity (quintals)", "rate": "Transport cost (₹/quintal/km)", "dist": "Distance (km)", "when": "Sell in (days)", "net": "Net per quintal", "total": "Net total", "rank": "Rank", "ship": "Estimated transport", "short_note": "Net return = forecast price − transport. Verify real transport costs and mandi rates before moving produce.", "mae": "Backtest MAE", "rmse": "Backtest RMSE", "sell": "SELL NOW",
        "wait": "WAIT", "why": "Why?", "tab1": "Forecast", "tab2": "Market trends",
        "hist": "History", "fc": "Forecast", "band": "80% range", "unit": "₹/quintal",
        "sell_msg": "Prices are not expected to rise enough in the next {d} days. Selling now is the safer choice.",
        "wait_msg": "Prices are expected to rise about {g:.1f}% by {dt}. Waiting could earn more.",
        "season": "Average price by month", "compare": "Compare mandis (latest price)",
        "note": "Demo uses synthetic data. Plug in Agmarknet CSV for real prices. Forecasts are estimates, not guarantees.",
        "speak": "🔊 Read aloud",
    },
    "hi": {
        "tag": "सही समय, सही भाव।", "lang": "भाषा", "crop": "फसल", "mandi": "मंडी",
        "horizon": "पूर्वानुमान के दिन", "now": "आज का भाव", "best": "संभावित सबसे अच्छा भाव",
        "conf": "भरोसा", "acc": "बैकटेस्ट त्रुटि (MAPE)", "tab3": "मंडी शॉर्टलिस्ट", "qty": "मात्रा (क्विंटल)", "rate": "ढुलाई खर्च (₹/क्विंटल/किमी)", "dist": "दूरी (किमी)", "when": "कितने दिन बाद बेचें", "net": "प्रति क्विंटल शुद्ध आय", "total": "कुल शुद्ध आय", "rank": "क्रम", "ship": "अनुमानित ढुलाई", "short_note": "शुद्ध आय = अनुमानित भाव − ढुलाई। मंडी भेजने से पहले असली खर्च और भाव जाँच लें।", "mae": "बैकटेस्ट MAE", "rmse": "बैकटेस्ट RMSE", "sell": "अभी बेचें",
        "wait": "रुकें", "why": "क्यों?", "tab1": "पूर्वानुमान", "tab2": "बाज़ार रुझान",
        "hist": "पिछला भाव", "fc": "पूर्वानुमान", "band": "80% सीमा", "unit": "₹/क्विंटल",
        "sell_msg": "अगले {d} दिनों में भाव ज़्यादा बढ़ने की उम्मीद नहीं है। अभी बेचना सुरक्षित है।",
        "wait_msg": "{dt} तक भाव लगभग {g:.1f}% बढ़ सकता है। रुकने से ज़्यादा कमाई हो सकती है।",
        "season": "महीने के अनुसार औसत भाव", "compare": "मंडियों की तुलना (ताज़ा भाव)",
        "note": "डेमो में नकली (synthetic) डेटा है। असली भाव के लिए Agmarknet CSV लगाएँ। पूर्वानुमान अनुमान हैं, गारंटी नहीं।",
        "speak": "🔊 सुनें",
    },
}
CONF_HI = {"High": "ज़्यादा", "Medium": "मध्यम", "Low": "कम"}


@st.cache_data
def load() -> pd.DataFrame:
    return pd.read_csv("data/mandi_prices.csv", parse_dates=["date"])


@st.cache_data(show_spinner="Training model...")
def forecast(crop, mandi, horizon):
    return model.run(load(), crop, mandi, horizon)


df = load()
with st.sidebar:
    lang = "hi" if st.radio("Language / भाषा", ["English", "हिन्दी"]) == "हिन्दी" else "en"
    t = T[lang]
    crop = st.selectbox(t["crop"], sorted(df.crop.unique()))
    mandi = st.selectbox(t["mandi"], sorted(df.mandi.unique()))
    horizon = st.slider(t["horizon"], 7, 30, 30)
    st.caption(t["note"])

st.title("🌾 MandiMind AI")
st.caption(t["tag"])
fc = forecast(crop, mandi, horizon)
a = fc.advice
tab1, tab2, tab3 = st.tabs([t["tab1"], t["tab2"], t["tab3"]])

with tab1:
    decision = t["wait"] if a["decision"] == "WAIT" else t["sell"]
    color = "#d97706" if a["decision"] == "WAIT" else "#16a34a"
    st.markdown(f"<div style='padding:18px;border-radius:14px;background:{color}15;"
                f"border:1px solid {color};font-size:28px;font-weight:700;color:{color}'>"
                f"{'⏳' if a['decision']=='WAIT' else '✅'} {decision}</div>", unsafe_allow_html=True)
    msg = (t["wait_msg"].format(g=a["gain_pct"], dt=a["best_date"].strftime("%d %b"))
           if a["decision"] == "WAIT" else t["sell_msg"].format(d=a["window_days"]))
    st.write(msg)
    if st.button(t["speak"]):
        import json, streamlit.components.v1 as comp
        comp.html(f"<script>var u=new SpeechSynthesisUtterance({json.dumps(msg)});"
                  f"u.lang='{'hi-IN' if lang=='hi' else 'en-IN'}';speechSynthesis.speak(u);</script>", height=0)

    c1, c2, c3, c4, c5, c6 = st.columns(6)
    c1.metric(t["now"], f"₹{a['current']:,.0f}")
    c2.metric(t["best"], f"₹{a['best_price']:,.0f}", f"{a['gain_pct']:+.1f}%")
    c3.metric(t["conf"], CONF_HI[a["confidence"]] if lang == "hi" else a["confidence"])
    c4.metric(t["acc"], f"{fc.mape:.1f}%")
    c5.metric(t["mae"], f"₹{fc.mae:,.0f}")
    c6.metric(t["rmse"], f"₹{fc.rmse:,.0f}")

    h = fc.history.tail(120)
    f = fc.forecast
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=h.date, y=h.price, name=t["hist"], line=dict(color="#475569")))
    fig.add_trace(go.Scatter(x=pd.concat([f.date, f.date[::-1]]), y=pd.concat([f.high, f.low[::-1]]),
                             fill="toself", line=dict(width=0), fillcolor="rgba(22,163,74,0.15)", name=t["band"]))
    fig.add_trace(go.Scatter(x=f.date, y=f.price, name=t["fc"], line=dict(color="#16a34a", dash="dash")))
    fig.update_layout(height=420, margin=dict(l=0, r=0, t=10, b=0), yaxis_title=t["unit"],
                      legend=dict(orientation="h", y=1.1), template="plotly_white")
    st.plotly_chart(fig, use_container_width=True)

with tab2:
    sub = df[(df.crop == crop)]
    m = sub[sub.mandi == mandi].assign(month=lambda d: d.date.dt.month).groupby("month").modal_price.mean()
    st.subheader(t["season"])
    st.bar_chart(m)
    st.subheader(t["compare"])
    latest = sub.sort_values("date").groupby("mandi").modal_price.last().sort_values()
    st.bar_chart(latest)

with tab3:
    DEFAULT_KM = {"Dehradun": 15, "Delhi (Azadpur)": 250, "Lucknow": 480, "Jaipur": 420}
    q1, q2, q3 = st.columns(3)
    qty = q1.number_input(t["qty"], 1, 10000, 50)
    rate = q2.number_input(t["rate"], 0.0, 5.0, 0.35, 0.05)
    days = q3.slider(t["when"], 1, 30, 7)
    st.caption(t["dist"])
    cols = st.columns(len(DEFAULT_KM))
    dist = {m: cols[i].number_input(m, 0, 2000, DEFAULT_KM[m]) for i, m in enumerate(sorted(df.mandi.unique()))}

    @st.cache_data(show_spinner="Ranking mandis...")
    def ranked(crop, days, qty, rate, dist_items):
        return model.rank_mandis(load(), crop, days, qty, dict(dist_items), rate)

    r = ranked(crop, days, qty, rate, tuple(sorted(dist.items())))
    best = r.iloc[0]
    st.success(f"🥇 {best['mandi']}: ₹{best['net_per_q']:,.0f}/q · {t['total']} ₹{best['net_total']:,.0f}")
    show = r.rename(columns={"rank": t["rank"], "mandi": t["mandi"], "forecast_price": t["fc"],
                             "distance_km": t["dist"], "transport_per_q": t["ship"],
                             "net_per_q": t["net"], "net_total": t["total"]})
    st.dataframe(show[[t["rank"], t["mandi"], t["fc"], t["dist"], t["ship"], t["net"], t["total"]]]
                 .style.format({t["fc"]: "₹{:,.0f}", t["ship"]: "₹{:,.0f}", t["net"]: "₹{:,.0f}", t["total"]: "₹{:,.0f}"}),
                 hide_index=True, use_container_width=True)
    st.bar_chart(r.set_index("mandi")["net_per_q"])
    st.caption(t["short_note"])
