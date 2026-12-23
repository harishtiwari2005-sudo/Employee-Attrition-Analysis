"""
Employee Attrition Analysis (2025)
Author: Harish Tiwari
Stack: Python, Pandas, NumPy, Matplotlib (same tools as resume project)

Run from the repository root:
    pip install pandas numpy matplotlib
    python python/eda.py

Reads data/hr_employees.csv + data/departments.csv and writes
charts and summary tables into outputs/.
"""
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")  # headless: save figures instead of opening a window
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUT = ROOT / "outputs"
OUT.mkdir(exist_ok=True)

# ------------------------------------------------------------------
# 1. Load and join (mirrors the SQL analysis in sql/02_analysis.sql)
# ------------------------------------------------------------------
employees = pd.read_csv(DATA / "hr_employees.csv")
departments = pd.read_csv(DATA / "departments.csv")
df = employees.merge(departments, on="Department", how="left")
df["AttritionFlag"] = (df["Attrition"] == "Yes").astype(int)

print(f"Loaded {len(df)} employee records across {df['Department'].nunique()} departments")
print(f"Overall attrition: {df['AttritionFlag'].mean():.1%} ({df['AttritionFlag'].sum()} employees)")

# Feature engineering
bins = [-np.inf, 1, 2, 3, 5, np.inf]
labels = ["< 1 yr", "1-2 yrs", "2-3 yrs", "3-5 yrs", "5+ yrs"]
df["TenureBand"] = pd.cut(df["TenureYears"], bins=bins, labels=labels)
df["PromotionGroup"] = np.select(
    [df["Promotions"] == 0, df["Promotions"] == 1],
    ["No promotions", "1 promotion"],
    default="2+ promotions",
)
df["RiskFactors"] = (
    (df["TenureYears"] < 2).astype(int)
    + (df["Overtime"] == "Yes").astype(int)
    + (df["SalaryBand"] == "Low").astype(int)
    + (df["Promotions"] == 0).astype(int)
    + (df["JobSatisfaction"] <= 2).astype(int)
)

# ------------------------------------------------------------------
# 2. Grouping summaries -> CSV outputs
# ------------------------------------------------------------------
def attrition_summary(frame, column):
    out = (
        frame.groupby(column, observed=False)
        .agg(Headcount=("EmployeeID", "count"), Attrited=("AttritionFlag", "sum"),
             AttritionRatePct=("AttritionFlag", lambda s: round(100 * s.mean(), 1)),
             AvgMonthlyIncome=("MonthlyIncome", "mean"))
        .reset_index()
        .sort_values("AttritionRatePct", ascending=False)
    )
    return out

summaries = {
    "department": attrition_summary(df, "Department"),
    "tenure_band": attrition_summary(df, "TenureBand"),
    "salary_band": attrition_summary(df, "SalaryBand"),
    "overtime": attrition_summary(df, "Overtime"),
    "promotion_group": attrition_summary(df, "PromotionGroup"),
    "job_role": attrition_summary(df, "JobRole"),
}
for name, table in summaries.items():
    table.to_csv(OUT / f"summary_{name}.csv", index=False)

# High-risk cohort export (3+ risk factors)
high_risk = df[df["RiskFactors"] >= 3].sort_values(
    ["RiskFactors", "TenureYears"], ascending=[False, True]
)
high_risk[
    ["EmployeeID", "Department", "Location", "JobRole", "TenureYears",
     "MonthlyIncome", "SalaryBand", "Overtime", "Promotions",
     "JobSatisfaction", "RiskFactors", "Attrition"]
].to_csv(OUT / "high_risk_employees.csv", index=False)
print(f"High-risk cohort (3+ factors): {len(high_risk)} employees")

# ------------------------------------------------------------------
# 3. Correlation analysis (point-biserial / Pearson with numeric features)
# ------------------------------------------------------------------
numeric_cols = ["Age", "TenureYears", "MonthlyIncome", "Promotions",
                "YearsSinceLastPromotion", "JobSatisfaction",
                "WorkLifeBalance", "AttritionFlag"]
corr = df[numeric_cols].corr()
corr.to_csv(OUT / "correlation_matrix.csv")
print("\nTop correlations with AttritionFlag:")
print(corr["AttritionFlag"].drop("AttritionFlag").sort_values().to_string())

# ------------------------------------------------------------------
# 4. Matplotlib visualisations
# ------------------------------------------------------------------
BLUE = "#17447c"
RED = "#d64545"
GREY = "#dbe4f0"

# 4a. Attrition rate by department
plot = summaries["department"].sort_values("AttritionRatePct")
plt.figure(figsize=(9, 4.5))
plt.barh(plot["Department"], plot["AttritionRatePct"], color=BLUE)
plt.axvline(df["AttritionFlag"].mean() * 100, color=RED, linestyle="--",
            label=f"Company average ({df['AttritionFlag'].mean():.1%})")
plt.xlabel("Attrition rate (%)")
plt.title("Attrition Rate by Department")
plt.legend()
plt.tight_layout()
plt.savefig(OUT / "attrition_by_department.png", dpi=130)
plt.close()

# 4b. Tenure band distribution (attrited vs retained)
ct = pd.crosstab(df["TenureBand"], df["Attrition"]).reindex(labels)
plt.figure(figsize=(9, 4.5))
ct.plot(kind="bar", stacked=True, color=[RED, BLUE])
plt.xlabel("Tenure band")
plt.ylabel("Employees")
plt.title("Attrition by Tenure Band")
plt.xticks(rotation=0)
plt.legend(title="Attrition")
plt.tight_layout()
plt.savefig(OUT / "attrition_by_tenure.png", dpi=130)
plt.close()

# 4c. Overtime x Salary Band grouped bar
pivot = (
    df.groupby(["SalaryBand", "Overtime"])["AttritionFlag"]
    .mean().unstack().reindex(["Low", "Medium", "High"]) * 100
)
pivot.plot(kind="bar", color=[RED, BLUE], figsize=(9, 4.5))
plt.ylabel("Attrition rate (%)")
plt.xlabel("Salary band")
plt.title("Attrition Rate by Salary Band and Overtime")
plt.xticks(rotation=0)
plt.legend(title="Overtime")
plt.tight_layout()
plt.savefig(OUT / "overtime_salary_interaction.png", dpi=130)
plt.close()

# 4d. Distribution of Monthly Income by attrition
plt.figure(figsize=(9, 4.5))
for flag, color, name in [(0, BLUE, "Retained"), (1, RED, "Attrited")]:
    plt.hist(df.loc[df["AttritionFlag"] == flag, "MonthlyIncome"],
             bins=20, alpha=0.65, color=color, label=name)
plt.xlabel("Monthly income (INR)")
plt.ylabel("Employees")
plt.title("Monthly Income Distribution by Attrition")
plt.legend()
plt.tight_layout()
plt.savefig(OUT / "income_distribution.png", dpi=130)
plt.close()

# 4e. Correlation heatmap
plt.figure(figsize=(8, 6.5))
plt.imshow(corr.values, cmap="RdBu_r", vmin=-1, vmax=1)
plt.colorbar(label="Pearson r")
plt.xticks(range(len(numeric_cols)), numeric_cols, rotation=45, ha="right")
plt.yticks(range(len(numeric_cols)), numeric_cols)
for i in range(len(numeric_cols)):
    for j in range(len(numeric_cols)):
        plt.text(j, i, f"{corr.values[i, j]:.2f}", ha="center", va="center",
                 color="white" if abs(corr.values[i, j]) > 0.55 else "#1e2a3a", fontsize=8)
plt.title("Numeric Feature Correlation Heatmap")
plt.tight_layout()
plt.savefig(OUT / "correlation_heatmap.png", dpi=130)
plt.close()

print("\nDone. Outputs written to:", OUT)
