/* Employee Attrition Analysis - dependency-free interactive dashboard
   Data: data/hr-data.js (synthetic 1,200-row HR dataset)
   Author: Harish Tiwari */
(function () {
  "use strict";
  var rows = window.HR_DATA || [];
  rows.forEach(function (r) {
    r.PromotionGroup = r.Promotions === 0 ? "No promotions" : (r.Promotions === 1 ? "1 promotion" : "2+ promotions");
  });
  var YES = "#d64545", NO = "#2563eb", BLUE = "#17447c", GREY = "#dbe4f0";
  var TENURE_ORDER = ["< 1 yr", "1-2 yrs", "2-3 yrs", "3-5 yrs", "5+ yrs"];
  var BAND_ORDER = ["Low", "Medium", "High"];

  function esc(v) {
    return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function num(v, d) { return Number(v).toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function pct(a, b) { return b ? Math.round(1000 * a / b) / 10 : 0; }
  function mean(list, key) { return list.length ? list.reduce(function (s, r) { return s + Number(r[key]); }, 0) / list.length : 0; }
  function filtered() {
    var d = document.getElementById("f-dept").value;
    var b = document.getElementById("f-band").value;
    var o = document.getElementById("f-overtime").value;
    var t = document.getElementById("f-tenure").value;
    var rf = Number(document.getElementById("f-risk").value);
    return rows.filter(function (r) {
      return (d === "ALL" || r.Department === d) && (b === "ALL" || r.SalaryBand === b)
        && (o === "ALL" || r.Overtime === o) && (t === "ALL" || tenureBand(r.TenureYears) === t)
        && riskFactors(r) >= rf;
    });
  }
  function tenureBand(t) {
    if (t < 1) return "< 1 yr";
    if (t < 2) return "1-2 yrs";
    if (t < 3) return "2-3 yrs";
    if (t < 5) return "3-5 yrs";
    return "5+ yrs";
  }
  function riskFactors(r) {
    var n = 0;
    if (r.TenureYears < 2) n++;
    if (r.Overtime === "Yes") n++;
    if (r.SalaryBand === "Low") n++;
    if (r.Promotions === 0) n++;
    if (r.JobSatisfaction <= 2) n++;
    return n;
  }
  function grouped(list, key) {
    var map = {};
    list.forEach(function (r) {
      var k = r[key];
      if (!map[k]) map[k] = { key: k, total: 0, attr: 0 };
      map[k].total++;
      if (r.Attrition === "Yes") map[k].attr++;
    });
    return Object.keys(map).map(function (k) {
      var g = map[k];
      g.rate = pct(g.attr, g.total);
      return g;
    });
  }
  function populateSelect(id, values, allLabel) {
    var el = document.getElementById(id);
    values.forEach(function (v) {
      var op = document.createElement("option");
      op.value = v; op.textContent = v;
      el.appendChild(op);
    });
  }
  function svgOpen(w, h) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Attrition chart">'; }

  function barChart(items, opts) {
    opts = opts || {};
    var w = 520, rowH = 36, padL = opts.padL || 122, padR = 58, padT = 14;
    var h = padT + items.length * rowH + 14, max = opts.max || 60;
    var s = svgOpen(w, h);
    s += '<line x1="' + padL + '" y1="' + (padT - 4) + '" x2="' + padL + '" y2="' + (h - 10) + '" stroke="#dbe4f0"/>';
    items.forEach(function (it, i) {
      var y = padT + i * rowH + 6;
      var bw = Math.max(2, (Math.min(it.value, max) / max) * (w - padL - padR));
      var fill = opts.color || (it.value >= 38 ? YES : BLUE);
      s += '<text x="' + (padL - 10) + '" y="' + (y + 13) + '" text-anchor="end" font-size="12" fill="#354963">' + esc(it.label) + '</text>';
      s += '<rect x="' + padL + '" y="' + y + '" width="' + (w - padL - padR) + '" height="18" rx="4" fill="#eef3fa"/>';
      s += '<rect x="' + padL + '" y="' + y + '" width="' + bw + '" height="18" rx="4" fill="' + fill + '"' + (opts.clickAttr ? ' class="clickbar" ' + opts.clickAttr + '="' + esc(it.key || it.label) + '"' : '') + '>';
      s += '<title>' + esc(it.label) + ': ' + it.value + '%</title></rect>';
      s += '<text x="' + (padL + bw + 8) + '" y="' + (y + 13) + '" font-size="12" font-weight="bold" fill="#1e2a3a">' + it.value + '%</text>';
    });
    if (opts.avg !== undefined) {
      var ax = padL + (Math.min(opts.avg, max) / max) * (w - padL - padR);
      s += '<line x1="' + ax + '" y1="' + padT + '" x2="' + ax + '" y2="' + (h - 10) + '" stroke="' + YES + '" stroke-dasharray="4 3"/>';
    }
    return s + "</svg>";
  }
  function stackedChart(groups, order) {
    var w = 520, h = 230, padL = 48, padB = 42, padT = 14, plotH = h - padB - padT;
    var max = 0;
    order.forEach(function (k) { if (groups[k]) max = Math.max(max, groups[k].total); });
    max = Math.ceil(max / 50) * 50 || 50;
    var s = svgOpen(w, h);
    for (var g = 0; g <= 4; g++) {
      var gy = padT + plotH - (g / 4) * plotH;
      s += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (w - 12) + '" y2="' + gy + '" stroke="#e8eef7"/>';
      s += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10" fill="#66758a">' + Math.round(max * g / 4) + '</text>';
    }
    var slot = (w - padL - 18) / order.length, bw = Math.min(54, slot * 0.56);
    order.forEach(function (k, i) {
      var g = groups[k] || { total: 0, attr: 0 };
      var cx = padL + i * slot + slot / 2, x = cx - bw / 2;
      var ah = (g.attr / max) * plotH, nh = ((g.total - g.attr) / max) * plotH;
      s += '<rect x="' + x + '" y="' + (padT + plotH - nh) + '" width="' + bw + '" height="' + nh + '" fill="' + NO + '" rx="3"><title>' + esc(k) + ' retained: ' + (g.total - g.attr) + '</title></rect>';
      s += '<rect x="' + x + '" y="' + (padT + plotH - nh - ah) + '" width="' + bw + '" height="' + ah + '" fill="' + YES + '" rx="3"><title>' + esc(k) + ' attrited: ' + g.attr + ' (' + pct(g.attr, g.total) + '%)</title></rect>';
      s += '<text x="' + cx + '" y="' + (padT + plotH - nh - ah - 5) + '" text-anchor="middle" font-size="11" font-weight="bold" fill="#b42318">' + pct(g.attr, g.total) + '%</text>';
      s += '<text x="' + cx + '" y="' + (h - 14) + '" text-anchor="middle" font-size="11" fill="#354963">' + esc(k) + '</text>';
    });
    return s + "</svg>";
  }
  function interactionChart(list) {
    var w = 520, h = 250, padL = 48, padB = 44, padT = 14, plotH = h - padB - padT;
    var s = svgOpen(w, h);
    for (var g = 0; g <= 4; g++) {
      var gy = padT + plotH - (g / 4) * plotH;
      s += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (w - 12) + '" y2="' + gy + '" stroke="#e8eef7"/>';
      s += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10" fill="#66758a">' + (g * 20) + '%</text>';
    }
    var slot = (w - padL - 18) / BAND_ORDER.length, bw = Math.min(44, slot * 0.3);
    BAND_ORDER.forEach(function (band, i) {
      var cx = padL + i * slot + slot / 2;
      ["Yes", "No"].forEach(function (ot, j) {
        var sub = list.filter(function (r) { return r.SalaryBand === band && r.Overtime === ot; });
        var rate = pct(sub.filter(function (r) { return r.Attrition === "Yes"; }).length, sub.length);
        var bh = (rate / 80) * plotH, x = cx + (j === 0 ? -bw - 3 : 3);
        s += '<rect x="' + x + '" y="' + (padT + plotH - bh) + '" width="' + bw + '" height="' + bh + '" rx="3" fill="' + (ot === "Yes" ? YES : NO) + '"><title>' + band + ' / Overtime ' + ot + ': ' + rate + '% (' + sub.length + ' staff)</title></rect>';
        if (sub.length) s += '<text x="' + (x + bw / 2) + '" y="' + (padT + plotH - bh - 4) + '" text-anchor="middle" font-size="10" font-weight="bold" fill="#1e2a3a">' + rate + '%</text>';
      });
      s += '<text x="' + cx + '" y="' + (h - 14) + '" text-anchor="middle" font-size="12" fill="#354963">' + band + '</text>';
    });
    return s + "</svg>";
  }
  function corrChart() {
    var pairs = [
      ["Promotions", -0.160], ["MonthlyIncome", -0.098], ["TenureYears", -0.082],
      ["JobSatisfaction", -0.073], ["WorkLifeBalance", -0.052], ["Age", 0.017],
      ["YearsSinceLastPromotion", 0.043]
    ];
    var w = 520, rowH = 30, padL = 168, padR = 56, zero = padL + 150, h = 16 + pairs.length * rowH + 20;
    var s = svgOpen(w, h);
    s += '<line x1="' + zero + '" y1="10" x2="' + zero + '" y2="' + (h - 10) + '" stroke="#9fb3cb"/>';
    pairs.forEach(function (p, i) {
      var y = 12 + i * rowH + 5, len = Math.abs(p[1]) * 900;
      var x = p[1] < 0 ? zero - len : zero;
      s += '<text x="' + (padL - 10) + '" y="' + (y + 12) + '" text-anchor="end" font-size="11" fill="#354963">' + esc(p[0]) + '</text>';
      s += '<rect x="' + x + '" y="' + y + '" width="' + Math.max(2, len) + '" height="16" rx="3" fill="' + (p[1] < 0 ? NO : YES) + '"><title>' + esc(p[0]) + ': r = ' + p[1] + '</title></rect>';
      s += '<text x="' + (p[1] < 0 ? padL - 6 : zero + len + 6) + '" y="' + (y + 12) + '" font-size="10" fill="#66758a">' + (p[1] > 0 ? "+" : "") + p[1].toFixed(3) + '</text>';
    });
    s += '<text x="' + (zero - 150) + '" y="' + (h - 3) + '" font-size="10" fill="#66758a">-0.2</text>';
    s += '<text x="' + zero + '" y="' + (h - 3) + '" text-anchor="middle" font-size="10" fill="#66758a">0</text>';
    s += '<text x="' + (zero + 150) + '" y="' + (h - 3) + '" font-size="10" fill="#66758a">+0.2</text>';
    return s + "</svg>";
  }
  function downloadCSV(filename, header, lines) {
    var blob = new Blob([[header].concat(lines).join("\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  var drill = { type: "ALL", value: "ALL" };
  function render() {
    var list = filtered();
    var attr = list.filter(function (r) { return r.Attrition === "Yes"; }).length;
    var rate = pct(attr, list.length);
    var highRisk = list.filter(function (r) { return riskFactors(r) >= 3; }).length;
    var overallRate = pct(rows.filter(function (r) { return r.Attrition === "Yes"; }).length, rows.length);

    document.getElementById("filter-summary").textContent =
      "Showing " + num(list.length) + " of " + num(rows.length) + " employees (company baseline: " + overallRate + "%)";

    document.getElementById("kpis").innerHTML = [
      { cls: "", label: "Headcount in view", value: num(list.length), sub: "filtered employees" },
      { cls: "rate", label: "Attrition rate", value: rate + "%", sub: num(attr) + " attrited" },
      { cls: "risk", label: "High-risk cohort (3+ factors)", value: num(highRisk), sub: pct(highRisk, list.length) + "% of view" },
      { cls: "tenure", label: "Avg tenure / income", value: mean(list, "TenureYears").toFixed(1) + " yrs", sub: "INR " + num(Math.round(mean(list, "MonthlyIncome"))) + "/mo" }
    ].map(function (k) {
      return '<div class="kpi ' + k.cls + '"><div class="label">' + k.label + '</div><div class="value">' + k.value + '</div><div class="sub">' + k.sub + '</div></div>';
    }).join("");

    var depts = grouped(list, "Department").sort(function (a, b) { return b.rate - a.rate; });
    document.getElementById("dept-chart").innerHTML = depts.length
      ? barChart(depts.map(function (d) { return { label: d.key, key: d.key, value: d.rate }; }),
          { avg: overallRate, clickAttr: "data-drill-dept" })
      : '<p class="muted">No employees match these filters.</p>';

    var tGroups = grouped(list, "TenureBand");
    var tMap = {};
    TENURE_ORDER.forEach(function (k) {
      var sub = list.filter(function (r) { return tenureBand(r.TenureYears) === k; });
      tMap[k] = { total: sub.length, attr: sub.filter(function (r) { return r.Attrition === "Yes"; }).length };
    });
    document.getElementById("tenure-chart").innerHTML = stackedChart(tMap, TENURE_ORDER);
    document.getElementById("interaction-chart").innerHTML = interactionChart(list);
    document.getElementById("corr-chart").innerHTML = corrChart();

    var roles = grouped(list, "JobRole").sort(function (a, b) { return b.rate - a.rate; });
    document.getElementById("role-table").innerHTML =
      '<table><thead><tr><th class="l">Job Role</th><th class="l">Department</th><th>Headcount</th><th>Attrited</th><th>Attrition Rate</th></tr></thead><tbody>' +
      roles.map(function (r) {
        var dept = (list.filter(function (x) { return x.JobRole === r.key; })[0] || {}).Department || "—";
        return '<tr class="clickable" data-drill-role="' + esc(r.key) + '"><td class="l"><strong>' + esc(r.key) + '</strong></td><td class="l">' + esc(dept) + '</td><td>' + r.total + '</td><td>' + r.attr + '</td><td><div class="bar-cell"><div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, r.rate * 1.5) + '%"></div></div><strong>' + r.rate + '%</strong></div></td></tr>';
      }).join("") + '</tbody></table>';

    var ot = grouped(list, "Overtime"), sb = grouped(list, "SalaryBand"), pg = grouped(list, "PromotionGroup");
    var get = function (arr, k) { return (arr.filter(function (x) { return x.key === k; })[0] || { rate: 0 }).rate; };
    document.getElementById("insight").innerHTML =
      '<ul>' +
      '<li><strong>Overtime:</strong> ' + get(ot, "Yes") + '% attrition for employees working overtime vs ' + get(ot, "No") + '% for those who do not.</li>' +
      '<li><strong>Salary band:</strong> Low band at ' + get(sb, "Low") + '% vs High band at ' + get(sb, "High") + '% — pay compression is concentrated in early-tenure roles.</li>' +
      '<li><strong>Promotion history:</strong> No promotions: ' + get(pg, "No promotions") + '% vs 2+ promotions: ' + get(pg, "2+ promotions") + '% (Promotions has the strongest negative correlation with attrition, r = -0.160).</li>' +
      '<li><strong>Early tenure:</strong> Attrition peaks in the first two years before stabilising; focus onboarding and first promotion checkpoints.</li>' +
      '<li><strong>Compound risk:</strong> ' + num(highRisk) + ' employees in view have 3 or more risk factors — prioritise them in the retention shortlist.</li>' +
      '</ul>';

    renderDrill();
  }
  function renderDrill() {
    var list = rows.filter(function (r) {
      if (drill.type === "DEPT") return r.Department === drill.value && riskFactors(r) >= Number(document.getElementById("f-risk").value);
      if (drill.type === "ROLE") return r.JobRole === drill.value && riskFactors(r) >= Number(document.getElementById("f-risk").value);
      return true;
    });
    var attr = list.filter(function (r) { return r.Attrition === "Yes"; }).length;
    document.getElementById("drill-title").textContent = drill.type === "ALL" ? "All Employees" : drill.value;
    document.getElementById("drill-summary").textContent =
      num(list.length) + " employees · " + num(attr) + " attrited (" + pct(attr, list.length) + "%) · click Dashboard bars or role rows to change the drill-through.";
    document.getElementById("employee-table").innerHTML =
      '<table><thead><tr><th class="l">ID</th><th class="l">Department</th><th class="l">Job Role</th><th>Tenure</th><th>Income</th><th class="l">Band</th><th>Overtime</th><th>Promotions</th><th>Satisfaction</th><th>Risk</th><th>Attrition</th></tr></thead><tbody>' +
      list.map(function (r) {
        var rf = riskFactors(r);
        return '<tr><td class="l"><code>' + esc(r.EmployeeID) + '</code></td><td class="l">' + esc(r.Department) + '</td><td class="l">' + esc(r.JobRole) + '</td><td>' + r.TenureYears + '</td><td>' + num(r.MonthlyIncome) + '</td><td class="l">' + esc(r.SalaryBand) + '</td><td>' + esc(r.Overtime) + '</td><td>' + r.Promotions + '</td><td>' + r.JobSatisfaction + '</td><td><strong>' + rf + '</strong></td><td><span class="badge' + (r.Attrition === "No" ? " ok" : "") + '">' + esc(r.Attrition) + '</span></td></tr>';
      }).join("") + '</tbody></table>';
  }

  function bind() {
    ["f-dept", "f-band", "f-overtime", "f-tenure", "f-risk"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", render);
    });
    document.getElementById("reset-filters").addEventListener("click", function () {
      ["f-dept", "f-band", "f-overtime", "f-tenure"].forEach(function (id) { document.getElementById(id).value = "ALL"; });
      document.getElementById("f-risk").value = "0";
      drill = { type: "ALL", value: "ALL" };
      render();
    });
    document.addEventListener("click", function (e) {
      var dept = e.target.closest ? e.target.closest("[data-drill-dept]") : null;
      var role = e.target.closest ? e.target.closest("[data-drill-role]") : null;
      if (dept) { drill = { type: "DEPT", value: dept.getAttribute("data-drill-dept") }; }
      else if (role) { drill = { type: "ROLE", value: role.getAttribute("data-drill-role") }; }
      else return;
      renderDrill();
      switchTab("employees");
    });
    document.querySelectorAll(".tab").forEach(function (b) {
      b.addEventListener("click", function () { switchTab(b.getAttribute("data-tab")); });
    });
    document.getElementById("export-summary").addEventListener("click", function () {
      var list = filtered();
      var lines = grouped(list, "Department").sort(function (a, b) { return b.rate - a.rate; })
        .map(function (g) { return [g.key, g.total, g.attr, g.rate].join(","); });
      downloadCSV("attrition_summary_filtered.csv", "Department,Headcount,Attrited,AttritionRatePct", lines);
    });
    document.getElementById("export-employees").addEventListener("click", function () {
      var hdr = "EmployeeID,Department,JobRole,TenureYears,MonthlyIncome,SalaryBand,Overtime,Promotions,JobSatisfaction,RiskFactors,Attrition";
      var list = rows.filter(function (r) {
        return (drill.type === "ALL" || (drill.type === "DEPT" ? r.Department === drill.value : r.JobRole === drill.value));
      });
      var lines = list.map(function (r) {
        return [r.EmployeeID, r.Department, r.JobRole, r.TenureYears, r.MonthlyIncome,
          r.SalaryBand, r.Overtime, r.Promotions, r.JobSatisfaction, riskFactors(r), r.Attrition].join(",");
      });
      downloadCSV("employee_drillthrough.csv", hdr, lines);
    });
  }
  function switchTab(name) {
    document.querySelectorAll(".tab").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-tab") === name); });
    document.querySelectorAll(".view").forEach(function (v) { v.classList.toggle("active", v.id === name); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (rows.length) {
    populateSelect("f-dept", Array.from(new Set(rows.map(function (r) { return r.Department; }))).sort(), "All Departments");
    populateSelect("f-band", BAND_ORDER, "All Bands");
    populateSelect("f-overtime", ["Yes", "No"], "Both");
    populateSelect("f-tenure", TENURE_ORDER, "All Tenure");
    bind();
    render();
  } else {
    document.getElementById("filter-summary").textContent = "Dataset failed to load.";
  }
})();
