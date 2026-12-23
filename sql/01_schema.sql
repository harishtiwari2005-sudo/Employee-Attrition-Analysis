-- ============================================================
-- Employee Attrition Analysis (2025) - Schema & Load
-- Author: Harish Tiwari
-- Dialect: MySQL 8.0 / SQLite compatible
-- Source: data/hr_employees.csv, data/departments.csv
-- ============================================================

CREATE TABLE IF NOT EXISTS departments (
    Department  VARCHAR(50)  PRIMARY KEY,
    Location    VARCHAR(50)  NOT NULL,
    CostCenter  VARCHAR(20)  NOT NULL,
    Manager     VARCHAR(50)  NOT NULL
);

CREATE TABLE IF NOT EXISTS employees (
    EmployeeID                VARCHAR(20) PRIMARY KEY,
    Age                       INT         NOT NULL,
    Gender                    VARCHAR(20) NOT NULL,
    Department                VARCHAR(50) NOT NULL,
    JobRole                   VARCHAR(60) NOT NULL,
    TenureYears               DECIMAL(4,1) NOT NULL,
    MonthlyIncome             INT         NOT NULL,
    SalaryBand                VARCHAR(20) NOT NULL,
    Overtime                  VARCHAR(10) NOT NULL,
    Promotions                INT         NOT NULL,
    YearsSinceLastPromotion   DECIMAL(4,1) NOT NULL,
    JobSatisfaction           INT         NOT NULL CHECK (JobSatisfaction BETWEEN 1 AND 4),
    WorkLifeBalance           INT         NOT NULL CHECK (WorkLifeBalance BETWEEN 1 AND 4),
    MaritalStatus             VARCHAR(20) NOT NULL,
    Attrition                 VARCHAR(10) NOT NULL CHECK (Attrition IN ('Yes', 'No')),
    CONSTRAINT fk_employees_department FOREIGN KEY (Department) REFERENCES departments(Department)
);

-- Load the CSVs (MySQL syntax; adjust secure_file_priv as needed)
-- LOAD DATA INFILE 'data/departments.csv' INTO TABLE departments
--   FIELDS TERMINATED BY ',' ENCLOSED BY '"' LINES TERMINATED BY '\n' IGNORE 1 LINES;
-- LOAD DATA INFILE 'data/hr_employees.csv' INTO TABLE employees
--   FIELDS TERMINATED BY ',' ENCLOSED BY '"' LINES TERMINATED BY '\n' IGNORE 1 LINES;

CREATE INDEX idx_emp_dept ON employees(Department);
CREATE INDEX idx_emp_attrition ON employees(Attrition);
CREATE INDEX idx_emp_band ON employees(SalaryBand);
