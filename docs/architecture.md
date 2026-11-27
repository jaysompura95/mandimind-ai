# Architecture

```mermaid
flowchart LR
  A[Agmarknet / data.gov.in CSV] --> B[Cleaning + EDA<br/>pandas]
  B --> C[Feature engineering<br/>lags, rolling, seasonality]
  C --> D[GradientBoosting model<br/>scikit-learn]
  D --> E[Recursive forecast<br/>+ uncertainty band]
  E --> F[Advice engine<br/>Sell now / Wait]
  E --> G[Mandi ranking<br/>price - transport]
  F --> H[Streamlit + Plotly UI<br/>Hindi / English]
  G --> H
```
