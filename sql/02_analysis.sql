-- ============================================================
-- Employee Attrition Analysis (2025) - SQL Analysis
-- Covers: JOINs, GROUP BY, HAVING, CTEs, and Window Functions
-- (RANK, ROW_NUMBER, NTILE, AVG OVER, LAG, SUM OVER)
-- ============================================================

-- 1. Overall attrition rate and headcount
SELECT
    COUNT(*)                                                    AS TotalEmployees,
    SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END)          AS Attrited,
    ROUND(100.0 * SUM(Attrition = 'Yes') / COUNT(*), 1)         AS AttritionRatePct,
    ROUND(AVG(TenureYears), 2)                                  AS AvgTenureYears,
    ROUND(AVG(MonthlyIncome), 0)                                AS AvgMonthlyIncome
FROM employees;

-- 2. Attrition by department JOINED with department metadata
SELECT
    d.Department,
    d.Location,
    d.CostCenter,
    d.Manager,
    COUNT(e.EmployeeID)                                         AS Headcount,
    SUM(e.Attrition = 'Yes')                                    AS Attrited,
    ROUND(100.0 * SUM(e.Attrition = 'Yes') / COUNT(*), 1)       AS AttritionRatePct,
    ROUND(AVG(e.MonthlyIncome), 0)                              AS AvgIncome,
    RANK() OVER (ORDER BY SUM(e.Attrition = 'Yes') / COUNT(*) DESC) AS RiskRank
FROM employees e
JOIN departments d ON e.Department = d.Department
GROUP BY d.Department, d.Location, d.CostCenter, d.Manager
ORDER BY AttritionRatePct DESC;

-- 3. Attrition by tenure band (early-tenure risk)
WITH tenure_banded AS (
    SELECT
        EmployeeID,
        Attrition,
        CASE
            WHEN TenureYears < 1 THEN '1. < 1 yr'
            WHEN TenureYears < 2 THEN '2. 1-2 yrs'
            WHEN TenureYears < 3 THEN '3. 2-3 yrs'
            WHEN TenureYears < 5 THEN '4. 3-5 yrs'
            ELSE '5. 5+ yrs'
        END AS TenureBand
    FROM employees
)
SELECT
    TenureBand,
    COUNT(*)                                                    AS Headcount,
    SUM(Attrition = 'Yes')                                      AS Attrited,
    ROUND(100.0 * SUM(Attrition = 'Yes') / COUNT(*), 1)         AS AttritionRatePct
FROM tenure_banded
GROUP BY TenureBand
ORDER BY TenureBand;

-- 4. Overtime x Salary Band interaction (compound risk)
SELECT
    SalaryBand,
    Overtime,
    COUNT(*)                                                    AS Headcount,
    SUM(Attrition = 'Yes')                                      AS Attrited,
    ROUND(100.0 * SUM(Attrition = 'Yes') / COUNT(*), 1)         AS AttritionRatePct,
    SUM(COUNT(*)) OVER (PARTITION BY SalaryBand)                AS BandHeadcount
FROM employees
GROUP BY SalaryBand, Overtime
ORDER BY SalaryBand, Overtime;

-- 5. Promotion history impact
SELECT
    CASE WHEN Promotions = 0 THEN 'No promotions'
         WHEN Promotions = 1 THEN '1 promotion'
         ELSE '2+ promotions' END                               AS PromotionGroup,
    COUNT(*)                                                    AS Headcount,
    ROUND(100.0 * SUM(Attrition = 'Yes') / COUNT(*), 1)         AS AttritionRatePct,
    ROUND(AVG(YearsSinceLastPromotion), 2)                      AS AvgYearsSincePromotion
FROM employees
GROUP BY PromotionGroup
ORDER BY AttritionRatePct DESC;

-- 6. Job role risk ranking with NTILE quartiles (window functions)
SELECT
    JobRole,
    Department,
    COUNT(*)                                                    AS Headcount,
    ROUND(100.0 * SUM(Attrition = 'Yes') / COUNT(*), 1)         AS AttritionRatePct,
    NTILE(4) OVER (ORDER BY SUM(Attrition = 'Yes') / COUNT(*) DESC) AS RiskQuartile,
    ROW_NUMBER() OVER (ORDER BY SUM(Attrition = 'Yes') / COUNT(*) DESC) AS RiskRow
FROM employees
GROUP BY JobRole, Department
HAVING COUNT(*) >= 25
ORDER BY AttritionRatePct DESC;

-- 7. Department attrition MoM-style cumulative risk using LAG & running SUM OVER
WITH dept_rates AS (
    SELECT
        Department,
        COUNT(*) AS Headcount,
        SUM(Attrition = 'Yes') AS Attrited,
        ROUND(100.0 * SUM(Attrition = 'Yes') / COUNT(*), 1) AS AttritionRatePct
    FROM employees
    GROUP BY Department
)
SELECT
    Department,
    Headcount,
    Attrited,
    AttritionRatePct,
    LAG(AttritionRatePct) OVER (ORDER BY AttritionRatePct DESC) AS PrevDeptRate,
    ROUND(AttritionRatePct - LAG(AttritionRatePct) OVER (ORDER BY AttritionRatePct DESC), 1) AS GapToPrev,
    SUM(Attrited) OVER (ORDER BY AttritionRatePct DESC) AS CumulativeAttrited,
    ROUND(AVG(AttritionRatePct) OVER (), 1) AS CompanyAvgRate
FROM dept_rates
ORDER BY AttritionRatePct DESC;

-- 8. High-risk employee shortlist (priority retention cohorts)
SELECT
    e.EmployeeID,
    e.Department,
    e.JobRole,
    d.Location,
    e.TenureYears,
    e.SalaryBand,
    e.Overtime,
    e.Promotions,
    e.JobSatisfaction,
    e.Attrition,
    CASE WHEN e.TenureYears < 2 THEN 1 ELSE 0 END
      + CASE WHEN e.Overtime = 'Yes' THEN 1 ELSE 0 END
      + CASE WHEN e.SalaryBand = 'Low' THEN 1 ELSE 0 END
      + CASE WHEN e.Promotions = 0 THEN 1 ELSE 0 END
      + CASE WHEN e.JobSatisfaction <= 2 THEN 1 ELSE 0 END     AS RiskFactors
FROM employees e
JOIN departments d ON e.Department = d.Department
HAVING RiskFactors >= 3
ORDER BY RiskFactors DESC, e.TenureYears ASC;
