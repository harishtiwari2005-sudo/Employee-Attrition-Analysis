# Excel Report — Employee Attrition Analysis

**File:** `Employee_Attrition_Report.xlsx`

The workbook ships with 7 formatted sheets and built-in conditional formatting (green → red colour scales on attrition/Risk Factor columns) plus AutoFilter and frozen header rows.

## Sheets

| Sheet | Contents |
|---|---|
| `Employees` | Clean 1,200-row pivot-ready table (15 fields) — source for PivotTables |
| `Summary_Department` | Headcount, attrited, attrition rate % and average income by department |
| `Summary_Tenure` | Attrition by tenure band (`< 1 yr` through `5+ yrs`) |
| `Summary_Salary_Overtime` | Attrition by salary band and conditional formatting on rate |
| `High_Risk` | 209 employees with 3+ retention risk factors |
| `Correlations` | Pearson correlation matrix of numeric features vs `AttritionFlag` |
| `Read_Me` | Instructions used to build the PivotTable report |

## Build the PivotTable report in Excel

1. Select `Employees!A1:O1201` → **Insert → PivotTable → New Worksheet**.
2. **Rows:** `Department`; **Columns:** `Attrition`; **Values:** `Count of EmployeeID`.
3. Add a calculated field / value display as **% of Row Total** to show attrition rate by department.
4. Add **Slicers** (`SalaryBand`, `Overtime`, `TenureYears`, `JobSatisfaction`) via **PivotTable Analyze → Insert Slicer**.
5. Create a second PivotTable with **Rows:** `SalaryBand`, **Columns:** `Overtime`, **Values:** `Count of EmployeeID` (show as % of Row Total).
6. Select the attrition-rate value cells → **Home → Conditional Formatting → Color Scales → Red-Yellow-Green** (higher rate = red).
7. Select `High_Risk!J2:J210` (RiskFactors) → apply a **3-color scale** so 5-factor employees stand out.
8. Optionally add a **PivotChart** (clustered bar) bound to the department PivotTable.

## Risk score definition

`RiskFactors` = count of these flags: `TenureYears < 2`, `Overtime = Yes`, `SalaryBand = Low`, `Promotions = 0`, `JobSatisfaction <= 2`. Employees scoring 3+ form the retention shortlist.
