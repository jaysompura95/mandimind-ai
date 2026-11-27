"""Forecasting + sell-advice logic for MandiMind."""
from __future__ import annotations
from dataclasses import dataclass
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor

LAGS = (1, 2, 3, 7, 14, 30)
# Max days a farmer can reasonably store the crop before quality loss
SHELF_LIFE_DAYS = {"Tomato": 7, "Onion": 30, "Potato": 30, "Wheat": 30, "Rice": 30}
WAIT_THRESHOLD = 0.03  # wait only if expected gain > 3%


def _features(prices: pd.Series, dates: pd.DatetimeIndex) -> pd.DataFrame:
    df = pd.DataFrame(index=range(len(prices)))
    for l in LAGS:
        df[f"lag{l}"] = prices.shift(l).values
    df["roll7"] = prices.shift(1).rolling(7).mean().values
    df["roll30"] = prices.shift(1).rolling(30).mean().values
    doy = dates.day_of_year.values
    df["sin"] = np.sin(2 * np.pi * doy / 365)
    df["cos"] = np.cos(2 * np.pi * doy / 365)
    return df


def _row(hist: list[float], date: pd.Timestamp) -> pd.DataFrame:
    s = pd.Series(hist + [np.nan])
    return _features(s, pd.DatetimeIndex([date] * len(s))).iloc[[-1]].assign(
        sin=np.sin(2 * np.pi * date.day_of_year / 365),
        cos=np.cos(2 * np.pi * date.day_of_year / 365))


def _fit(prices: pd.Series, dates: pd.DatetimeIndex):
    X = _features(prices, dates)
    y = prices.reset_index(drop=True)
    ok = X.notna().all(axis=1)
    model = GradientBoostingRegressor(n_estimators=200, max_depth=3,
                                      learning_rate=0.05, random_state=0)
    # predict log-ratio vs last price -> stable across price levels
    model.fit(X[ok], np.log(y[ok] / X.loc[ok, "lag1"]))
    resid = np.log(y[ok] / X.loc[ok, "lag1"]) - model.predict(X[ok])
    return model, float(resid.std())


def _recursive(model, hist: list[float], start: pd.Timestamp, horizon: int) -> list[float]:
    hist = list(hist)
    out = []
    for h in range(1, horizon + 1):
        d = start + pd.Timedelta(days=h)
        x = _row(hist, d)
        p = hist[-1] * float(np.exp(model.predict(x)[0]))
        hist.append(p)
        out.append(p)
    return out


@dataclass
class Forecast:
    history: pd.DataFrame      # date, price
    forecast: pd.DataFrame     # date, price, low, high
    mape: float                # honest hold-out MAPE (last 30 days, recursive)
    mae: float                 # hold-out MAE (Rs/quintal)
    rmse: float                # hold-out RMSE (Rs/quintal)
    advice: dict


def run(df: pd.DataFrame, crop: str, mandi: str, horizon: int = 30) -> Forecast:
    s = (df[(df.crop == crop) & (df.mandi == mandi)]
         .sort_values("date").drop_duplicates("date"))
    prices, dates = s["modal_price"].reset_index(drop=True), pd.DatetimeIndex(s["date"])
    if len(prices) < 120:
        raise ValueError("Need at least 120 days of data for this crop/mandi.")

    # 1) honest backtest: train on all but last 30 days, forecast them recursively
    hold = 30
    m_bt, _ = _fit(prices[:-hold], dates[:-hold])
    pred_bt = _recursive(m_bt, prices[:-hold].tolist(), dates[-hold - 1], hold)
    actual = prices[-hold:].values
    err = actual - np.array(pred_bt)
    mape = float(np.mean(np.abs(err / actual)) * 100)
    mae, rmse = float(np.mean(np.abs(err))), float(np.sqrt(np.mean(err ** 2)))

    # 2) final model on everything, forecast the future
    model, sigma = _fit(prices, dates)
    last = dates[-1]
    fc = _recursive(model, prices.tolist(), last, horizon)
    fdates = pd.date_range(last + pd.Timedelta(days=1), periods=horizon)
    steps = np.arange(1, horizon + 1)
    band = 1.28 * sigma * np.sqrt(steps)  # ~80% interval
    fdf = pd.DataFrame({"date": fdates, "price": fc,
                        "low": np.array(fc) * np.exp(-band),
                        "high": np.array(fc) * np.exp(band)})
    hdf = pd.DataFrame({"date": dates, "price": prices})
    return Forecast(hdf, fdf, mape, mae, rmse, advise(crop, float(prices.iloc[-1]), fdf))


def advise(crop: str, current: float, fdf: pd.DataFrame) -> dict:
    window = fdf.head(SHELF_LIFE_DAYS.get(crop, 30))
    best = window.loc[window["price"].idxmax()]
    gain = best["price"] / current - 1
    width = float(((window["high"] - window["low"]) / window["price"]).mean())
    confidence = "High" if width < 0.12 else "Medium" if width < 0.25 else "Low"
    if gain > WAIT_THRESHOLD and confidence != "Low":
        decision = "WAIT"
    else:
        decision = "SELL_NOW"
    return {"decision": decision, "current": current,
            "best_date": best["date"], "best_price": float(best["price"]),
            "gain_pct": float(gain * 100), "confidence": confidence,
            "window_days": len(window)}


def rank_mandis(df: pd.DataFrame, crop: str, sell_in_days: int, quantity_q: float,
                distance_km: dict, rate_per_q_km: float) -> pd.DataFrame:
    """Rank mandis by estimated net return = forecast price - transport cost."""
    rows = []
    for mandi in sorted(df[df.crop == crop].mandi.unique()):
        f = run(df, crop, mandi, max(sell_in_days, 7))
        price = float(f.forecast.loc[sell_in_days - 1, "price"])
        low = float(f.forecast.loc[sell_in_days - 1, "low"])
        transport = distance_km.get(mandi, 0) * rate_per_q_km
        rows.append({"mandi": mandi, "forecast_price": price, "low_estimate": low,
                     "distance_km": distance_km.get(mandi, 0), "transport_per_q": transport,
                     "net_per_q": price - transport, "net_total": (price - transport) * quantity_q,
                     "mae": f.mae})
    out = pd.DataFrame(rows).sort_values("net_per_q", ascending=False).reset_index(drop=True)
    out.insert(0, "rank", out.index + 1)
    return out
