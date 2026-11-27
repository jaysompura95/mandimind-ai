import pandas as pd
from src import model

def test_forecast_runs_and_is_sane():
    df = pd.read_csv("data/mandi_prices.csv", parse_dates=["date"])
    fc = model.run(df, "Wheat", "Dehradun", 30)
    assert len(fc.forecast) == 30
    assert (fc.forecast["low"] <= fc.forecast["price"]).all()
    assert (fc.forecast["price"] <= fc.forecast["high"]).all()
    assert fc.mape < 15
    assert fc.advice["decision"] in {"WAIT", "SELL_NOW"}


def test_rank_mandis_orders_by_net_return():
    df = pd.read_csv("data/mandi_prices.csv", parse_dates=["date"])
    r = model.rank_mandis(df, "Wheat", 7, 50, {"Dehradun": 10, "Delhi (Azadpur)": 900,
                          "Lucknow": 10, "Jaipur": 10}, 0.35)
    assert list(r["rank"]) == [1, 2, 3, 4]
    assert r["net_per_q"].is_monotonic_decreasing
    assert r.iloc[-1]["mandi"] == "Delhi (Azadpur)"  # huge transport cost drops it to last
