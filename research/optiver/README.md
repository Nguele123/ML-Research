# Optiver — Realized Volatility Prediction

**Market microstructure modeling with a GRU–LightGBM ensemble.**

Independent, post-competition research by **Angelis Steve Nguele (MLPathfinder)**, documented in November 2026.

[Research portfolio](https://mlpathfinder.rockymarmalade256.chatgpt.site/optiver.html) · [Kaggle competition](https://www.kaggle.com/competitions/optiver-realized-volatility-prediction)

## Results

| System | OOF RMSPE | Fixed holdout RMSPE |
| --- | ---: | ---: |
| GRU + engineered features | 0.193569 | 0.196240 |
| LightGBM + engineered features (800 trees) | 0.196252 | 0.202839 |
| **Final fixed blend** | **0.191787** | **0.195591** |
| GNN with the same features | 0.197824 | 0.203218 |

These are **local validation results**, measured on 112 stocks. They are not official leaderboard scores. Lower RMSPE is better.

## Problem and data

Predict the realized volatility of weighted average price (WAP) over the next ten minutes, given ten minutes of observed order-book and trade measurements for each stock and time window.

The metric is root mean squared percentage error:

```text
RMSPE = sqrt(mean((prediction / target - 1)^2))
```

- 112 stocks.
- 3,830 time windows.
- 343,145 evaluated OOF rows and 85,787 holdout rows.
- Data modalities: order-book quotes and depth, prices, trade volume and order counts.

## Methodology

### Microstructure sequence representation

Construct 60 ten-second intervals per observed ten-minute window. The research tensor contains eight channels: normalized signed WAP returns, normalized within-interval realized variation, log-transformed spread, bid depth, ask depth, book update count, trade volume and order count.

### Feature engineering

Study the competition's winning approach and adapt its feature-engineering methods. The LightGBM experiment used 584 new engineered features and 51 historical features, including neighborhood-based and cross-sectional representations.

Offline neighboring-window experiments considered observed book data from both earlier and later windows, without using future target labels. This is a batch-competition setting, not a claim of live chronological prediction.

### Recurrent neural network and LightGBM

The retained GRU and LightGBM use engineered features. The GRU models sequential information, while the 800-tree LightGBM has a complementary inductive bias. A GNN trained using the same features did not improve either local metric.

### Fixed blend

The ensemble weight was chosen on development data, without using holdout targets.

```python
weight_lgb = 0.38753884496731694
p_final = (1.0 - weight_lgb) * p_gru + weight_lgb * p_lgb
```

This is approximately 61.2461% GRU and 38.7539% LightGBM. The blend was reproduced exactly on the existing aligned holdout predictions.

## Validation

- Five folds grouped by `time_id`: 3,064 time windows, 343,145 evaluated OOF rows.
- Fixed holdout: 766 time windows, 85,787 evaluated rows.
- Holdout excluded from model fitting and blend selection.
- All 112 stocks retained; evaluation on valid positive targets.
- Grouping by time window is not the same as a strictly forward chronological holdout. The reconstructed chronological order remains inferred, not independently verified.

## Experimental findings

- The earlier microstructure-sequence model obtained 0.211197 OOF and 0.214762 holdout RMSPE before the final feature engineering and ensemble.
- Shared residual error was substantial: the retained GRU audit identified 412 missed collective increases in OOF, accounting for 18.89% of loss, and 126 holdout windows, accounting for 24.06% of loss.
- GRU and LightGBM row-level residual correlation was approximately 0.928. Retrospective common-error analysis demonstrated a shared component, but did not establish that it was predictably correctable using observed history.
- A common LightGBM correction degraded all five OOF folds despite a small holdout improvement. Auxiliary residual correction and dynamic ensemble weights did not provide sufficiently consistent improvements.
- The fixed arithmetic blend was retained.

## Reproducibility and submission status

The blend formula and saved predictions were checked on the local holdout, with zero discrepancy between the saved and recalculated blend. The retained GRU checkpoint weights were identified in saved Kaggle artifacts.

The exact final model training and inference code, preprocessing and corresponding LightGBM artifact must still be recovered and checked against those validated predictions. This document records the research method and results; it is **not a complete executable reproduction repository**.

An earlier submission using a distilled reference reported 0.24849, but did not reproduce the retained GRU pipeline. No official leaderboard score for the final blend is confirmed.

Source: research checkpoints dated November 11 and November 17, 2026.

## Author

**Angelis Steve Nguele** · [MLPathfinder](https://mlpathfinder.rockymarmalade256.chatgpt.site) · [Contact](mailto:angelisnguele@gmail.com)
