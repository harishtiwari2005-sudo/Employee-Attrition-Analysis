# Employee Attrition Analysis (2025)

**Author:** Harish Tiwari &middot; B.Tech CSE | Aspiring Data Analyst  
**Stack:** SQL, Python (Pandas, NumPy, Matplotlib), Excel, HTML/CSS/JavaScript (interactive preview)

A complete, runnable HR analytics project that identifies factors associated with employee attrition — **tenure, department, salary band, overtime and promotion history** — using SQL joins, grouping and window functions, Python exploratory analysis and visualisations, and an Excel report with pivot tables and conditional formatting.

## Live Demo

Open `index.html` directly in any browser, or visit the GitHub Pages site (no install, no server, no API key required).

## What's in this repository

| Path | Description |
|---|---|
| `index.html`, `styles.css`, `app.js` | Dependency-free interactive dashboard (slicers, KPI cards, SVG charts, correlations, drill-through, CSV export) |
| `data/hr-data.js` | 1,200 synthetic employee records loaded by the interactive dashboard |
| `data/hr_employees.csv` | Clean employee-level dataset (15 columns) for SQL / Python / Excel |
| `data/departments.csv` | Department dimension table (location, cost center, manager) for SQL joins |
| `sql/01_schema.sql` | Table definitions, foreign key, constraints, indexes and CSV load commands |
| `sql/02_analysis.sql` | 8 analysis queries: JOINs, GROUP BY, HAVING, CTEs, `RANK`, `ROW_NUMBER`, `NTILE`, `LAG`, `SUM OVER` |
| `python/eda.py` | Pandas + NumPy + Matplotlib script: merge, feature engineering, correlation matrix, summary CSVs and 5 charts |
| `excel/Employee_Attrition_Report.xlsx` | 7-sheet workbook with pivot-ready data, summary tables, high-risk cohort, correlations and conditional formatting |
| `excel/README.md` | Step-by-step PivotTable, slicer and conditional formatting instructions |
| `outputs/*.csv` | Pre-generated summary tables, correlation matrix and high-risk employee shortlist |

## Dashboard features

- **Slicers:** Department, Salary Band, Overtime, Tenure Band, minimum Risk Factors
- **KPI cards:** Headcount in view, Attrition Rate, High-Risk Cohort (3+ factors), Avg Tenure / Income
- **Attrition Rate by Department:** horizontal bar chart with company-average reference line; click a bar to drill through
- **Attrition by Tenure Band:** stacked attrited vs retained counts with rate labels
- **Salary Band &times; Overtime Interaction:** grouped bars showing compound risk
- **Numeric Correlations with Attrition:** Pearson r from the full 1,200-row dataset
- **Job Role Risk Ranking:** ranked table with inline bars; click a row to drill through
- **Key Retention Insights:** auto-generated takeaways from the filtered data
- **Employee Drill-Through & CSV Export:** employee-level inspection and download

## SQL analysis highlights (`sql/02_analysis.sql`)

1. Overall attrition rate, average tenure and income
2. Department attrition `JOIN`ed with `departments` + `RANK() OVER`
3. Early-tenure risk using a CTE and grouped tenure bands
4. Overtime &times; salary band interaction with `SUM() OVER (PARTITION BY ...)`
5. Promotion history impact and years since last promotion
6. Job role risk quartiles using `NTILE(4)` and `ROW_NUMBER()`
7. Department rate gaps with `LAG()` and cumulative attrition with `SUM() OVER`
8. High-risk employee shortlist using `HAVING` on a computed risk score

## Reproduce locally

### 1. Interactive web dashboard
Open `index.html` in any browser — `data/hr-data.js` supplies the data locally.

### 2. Python EDA (Pandas, NumPy, Matplotlib)
```bash
pip install pandas numpy matplotlib
python python/eda.py
```
Writes summary CSVs, the correlation matrix, the high-risk shortlist and 5 PNG charts into `outputs/`.

### 3. SQL
Run `sql/01_schema.sql` then `sql/02_analysis.sql` in MySQL 8.0 (or SQLite with minor syntax tweaks). Uncomment the `LOAD DATA INFILE` lines after placing the CSVs in the configured import directory.

### 4. Excel
Open `excel/Employee_Attrition_Report.xlsx` and follow `excel/README.md` to build PivotTables, slicers and colour-scale conditional formatting.

## Key findings (synthetic sample)

- Overall attrition: **31.7%** (380 of 1,200 employees)
- Overtime: **41.1%** vs **27.4%** without overtime
- Salary band: Low **50.5%**, Medium **32.2%**, High **26.0%**
- Promotions: None **41.7%**, 1 **30.9%**, 2+ **23.7%**
- Highest-risk departments: HR **41.2%**, Sales **36.4%**, Data Analytics **32.9%**
- Strongest numeric correlation with attrition: `Promotions` (**r = -0.160**)

## Notes

- Data is **synthetic sample data** generated for portfolio/demo purposes so every part of the project runs offline with no sensitive information.
- Replace `data/hr_employees.csv` with your own HR extract (same column headers) to reuse all SQL queries, Python analysis and Excel pivot layouts.

---

&copy; 2026 Harish Tiwari &middot; Employee Attrition Analysis (2025)
