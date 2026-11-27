"""Generate SYNTHETIC mandi price data for demo purposes.

Replace data/mandi_prices.csv with real Agmarknet / data.gov.in data
(same columns) to run MandiMind on real prices.
Columns: date, crop, mandi, modal_price (Rs/quintal), arrivals (quintal)
"""
import numpy as np
import pandas as pd
from pathlib import Path

rng = np.random.default_rng(42)
CROPS = {  # base price, seasonal amplitude, peak day-of-year, volatility
    "Wheat":  (2300, 0.06, 120, 0.004),
    "Rice":   (3200, 0.05, 330, 0.004),
    "Tomato": (2200, 0.45, 200, 0.03),
    "Onion":  (1800, 0.35, 300, 0.02),
    "Potato": (1500, 0.25, 90,  0.015),
}
MANDIS = {"Dehradun": 1.00, "Delhi (Azadpur)": 1.08, "Lucknow": 0.95, "Jaipur": 0.98}

dates = pd.date_range("2023-01-01", "2025-12-31", freq="D")
rows = []
for crop, (base, amp, peak, vol) in CROPS.items():
    for mandi, factor in MANDIS.items():
        doy = dates.day_of_year.values
        seasonal = 1 + amp * np.cos(2 * np.pi * (doy - peak) / 365)
        walk = np.cumsum(rng.normal(0, vol, len(dates)))
        walk -= np.convolve(walk, np.ones(90) / 90, mode="same") * 0.8
        trend = 1 + 0.0002 * np.arange(len(dates)) ** 0.9 / 10
        price = base * factor * seasonal * trend * np.exp(walk)
        spikes = (rng.random(len(dates)) < 0.004) * rng.normal(0.12, 0.05, len(dates))
        price = price * (1 + pd.Series(spikes).rolling(7, min_periods=1).mean().values)
        arrivals = 500 * (2 - seasonal) * rng.uniform(0.8, 1.2, len(dates))
        rows.append(pd.DataFrame({"date": dates, "crop": crop, "mandi": mandi,
                                  "modal_price": price.round(0), "arrivals": arrivals.round(0)}))
out = pd.concat(rows, ignore_index=True)
Path(__file__).with_name("mandi_prices.csv").write_text(out.to_csv(index=False))
print(f"Wrote {len(out):,} rows")
