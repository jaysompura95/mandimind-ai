import pandas as pd
import pytest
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


def test_advice_respects_tomato_shelf_life_cap():
    df = pd.read_csv("data/mandi_prices.csv", parse_dates=["date"])
    fc = model.run(df, "Tomato", "Dehradun", 30)
    assert fc.advice["window_days"] == model.SHELF_LIFE_DAYS["Tomato"]


def test_short_history_raises_value_error():
    df = pd.read_csv("data/mandi_prices.csv", parse_dates=["date"])
    short_df = df[(df.crop == "Wheat") & (df.mandi == "Dehradun")].head(60)
    with pytest.raises(ValueError, match="120"):
        model.run(short_df, "Wheat", "Dehradun", 7)
