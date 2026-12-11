/* Tablero Censo 2022 — lógica de gráficos y tablas.
   Depende de: assets/data.js (window.CENSO_DATA) y Chart.js. */
(function () {
  "use strict";

  const D = window.CENSO_DATA;
  const fmt = new Intl.NumberFormat("es-AR");
  const fmt1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fmt2 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const PAL = ["#0f766e", "#14b8a6", "#f59e0b", "#2563eb", "#8b5cf6", "#ef4444", "#0891b2", "#84cc16", "#ec4899", "#64748b"];
  const BRAND = "#0f766e", BRAND2 = "#14b8a6", AMBER = "#d97706", BLUE = "#2563eb", PINK = "#ec4899";

  const SHORT = { "Ciudad Autónoma de Buenos Aires": "CABA" };
  const shortProv = (n) => SHORT[n] || n;

  Chart.defaults.font.family = '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif';
  Chart.defaults.font.size = 11.5;
  Chart.defaults.color = "#475569";
  Chart.defaults.plugins.legend.labels.boxWidth = 12;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.padding = 14;
  Chart.defaults.plugins.tooltip.backgroundColor = "#0b1f2a";
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.plugins.tooltip.titleFont = { weight: "600" };
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.elements.bar.borderRadius = 4;

  const grid = { color: "#eef2f6", drawBorder: false };
  const noGrid = { display: false };

  /* ---------------- utilidades ---------------- */
  function pctLabel(v) {
    return (Number.isInteger(v) ? fmt.format(v) : fmt1.format(v)) + "%";
  }

  function heatColor(v) {
    v = Math.max(0, Math.min(100, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    let r, g, b;
    if (v < 50) {
      const t = v / 50;
      r = lerp(254, 253, t); g = lerp(202, 224, t); b = lerp(202, 71, t);
    } else {
      const t = (v - 50) / 50;
      r = lerp(253, 22, t); g = lerp(224, 163, t); b = lerp(71, 74, t);
    }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }
  function heatText(v) {
    v = Math.max(0, Math.min(100, v));
    let r, g, b;
    const lerp = (a, b, t) => a + (b - a) * t;
    if (v < 50) { const t = v / 50; r = lerp(254, 253, t); g = lerp(202, 224, t); b = lerp(202, 71, t); }
    else { const t = (v - 50) / 50; r = lerp(253, 22, t); g = lerp(224, 163, t); b = lerp(71, 74, t); }
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.62 ? "#0b2530" : "#ffffff";
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const dur = 1200;
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const val = target * e;
      el.textContent = dec ? fmt1.format(val) : fmt.format(Math.round(val));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = dec ? fmt1.format(target) : fmt.format(target);
    }
    requestAnimationFrame(tick);
  }

  /* ---------------- 01 · KPIs ---------------- */
  function buildKPIs() {
    const gridEl = document.getElementById("kpiGrid");
    const keys = [
      "Población total", "Hogares", "Viviendas particulares ocupadas",
      "Superficie (km²)", "Densidad (habitantes por km²)", "Edad mediana (años)"
    ];
    const decimals = { "Superficie (km²)": 1, "Densidad (habitantes por km²)": 1, "Edad mediana (años)": 0 };
    keys.forEach((k) => {
      const row = D.totales.find((r) => r.Indicador === k);
      if (!row) return;
      const dec = decimals[k] || 0;
      const card = document.createElement("div");
      card.className = "kpi";
      card.innerHTML =
        `<div class="kpi-label">${k}</div>
         <div class="kpi-value"><span class="counter" data-target="${row.Argentina}" data-decimals="${dec}">0</span></div>
         <div class="kpi-sub"><span>Catamarca <b>${dec ? fmt1.format(row.Catamarca) : fmt.format(row.Catamarca)}</b></span></div>`;
      gridEl.appendChild(card);
    });
    document.querySelectorAll(".counter").forEach(animateCounter);

    // Barras de progreso de servicios
    const wrap = document.getElementById("barrasServicios");
    const servKeys = [
      "Hogares con internet en la vivienda (%)",
      "Hogares con computadora o tablet (%)",
      "Hogares con agua de red (%)",
      "Hogares con cloaca (%)"
    ];
    servKeys.forEach((k) => {
      const row = D.totales.find((r) => r.Indicador === k);
      if (!row) return;
      const name = k.replace("Hogares con ", "").replace(" (%)", "");
      const item = document.createElement("div");
      item.className = "progress-item";
      item.innerHTML =
        `<div class="progress-top"><span>${name}</span><span>Argentina <b>${pctLabel(row.Argentina)}</b> · Catamarca <b>${pctLabel(row.Catamarca)}</b></span></div>
         <div class="progress-track" title="Argentina"><div class="progress-bar arg" style="width:${row.Argentina}%"></div></div>
         <div class="progress-track" style="margin-top:6px" title="Catamarca"><div class="progress-bar cat" style="width:${row.Catamarca}%"></div></div>`;
      wrap.appendChild(item);
    });
  }

  function buildGauges() {
    const make = (id, value, color) => {
      const ctx = document.getElementById(id);
      new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: ["Valor", "Resto"],
          datasets: [{ data: [value, 100 - value], backgroundColor: [color, "#e8eef2"], borderWidth: 0, hoverOffset: 0 }]
        },
        options: {
          rotation: 270,
          circumference: 180,
          cutout: "76%",
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          animation: { animateRotate: true, duration: 1200 }
        }
      });
    };
    make("gaugeInternet", 63.7, BRAND);
    make("gaugeAgua", 93.8, BRAND2);
  }

  /* ---------------- 02 · Provincias ---------------- */
  function buildProvincias() {
    const prov = D.provincias.slice();
    const byPob = prov.slice().sort((a, b) => b["Población 2022"] - a["Población 2022"]);
    const byCrec = prov.slice().sort((a, b) => b["Crecimiento 2010-2022 (%)"] - a["Crecimiento 2010-2022 (%)"]);
    const isCat = (p) => p.Provincia === "Catamarca";

    // Población 2022
    new Chart(document.getElementById("chProvPoblacion"), {
      type: "bar",
      data: {
        labels: byPob.map((r) => shortProv(r.Provincia)),
        datasets: [{
          data: byPob.map((r) => r["Población 2022"]),
          backgroundColor: byPob.map((r) => (isCat(r) ? AMBER : BRAND)),
          borderWidth: 0
        }]
      },
      options: {
        indexAxis: "y",
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => " " + fmt.format(c.parsed.x) + " hab." } } },
        scales: {
          x: { grid, ticks: { callback: (v) => (v >= 1000000 ? (v / 1000000) + " M" : v) } },
          y: { grid: noGrid, ticks: { font: { size: 10.5 } } }
        }
      }
    });

    // Crecimiento
    new Chart(document.getElementById("chProvCrecimiento"), {
      type: "bar",
      data: {
        labels: byCrec.map((r) => shortProv(r.Provincia)),
        datasets: [{
          data: byCrec.map((r) => r["Crecimiento 2010-2022 (%)"]),
          backgroundColor: byCrec.map((r) => (isCat(r) ? AMBER : "#3f8f88")),
          borderWidth: 0
        }]
      },
      options: {
        indexAxis: "y",
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (c) => " " + fmt1.format(c.parsed.x) + "%" } }
        },
        scales: {
          x: { grid, ticks: { callback: (v) => v + "%" } },
          y: { grid: noGrid, ticks: { font: { size: 10.5 } } }
        }
      }
    });

    // Burbujas
    const bubble = prov.map((r) => ({
      x: r["Superficie (km²)"],
      y: r["Densidad 2022 (hab/km²)"],
      r: Math.max(4, Math.sqrt(r["Población 2022"]) / 200),
      name: r.Provincia,
      pob: r["Población 2022"]
    }));
    new Chart(document.getElementById("chProvBubble"), {
      type: "bubble",
      data: {
        datasets: [{
          label: "Provincias",
          data: bubble,
          backgroundColor: bubble.map((b) => (b.name === "Catamarca" ? "rgba(217,119,6,.75)" : "rgba(15,118,110,.55)")),
          borderColor: bubble.map((b) => (b.name === "Catamarca" ? AMBER : "#0f766e")),
          borderWidth: 1
        }]
      },
      options: {
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) => {
                const d = c.raw;
                return [` ${d.name}`, ` Población: ${fmt.format(d.pob)}`, ` Superficie: ${fmt.format(d.x)} km²`, ` Densidad: ${fmt1.format(d.y)} hab/km²`];
              }
            }
          }
        },
        scales: {
          x: { type: "logarithmic", grid, title: { display: true, text: "Superficie (km², escala log)" }, ticks: { callback: (v) => fmt.format(v) } },
          y: { type: "logarithmic", grid, title: { display: true, text: "Densidad (hab/km², escala log)" }, ticks: { callback: (v) => fmt1.format(v) } }
        }
      }
    });

    // Tabla
    const tb = document.getElementById("tableProvincias");
    const cols = [
      ["Provincia", (r) => r.Provincia, "text"],
      ["Población 2010", (r) => fmt.format(r["Población 2010"]), "num"],
      ["Población 2022", (r) => fmt.format(r["Población 2022"]), "num"],
      ["Crec. %", (r) => fmt1.format(r["Crecimiento 2010-2022 (%)"]), "num"],
      ["Mujeres", (r) => fmt.format(r["Mujeres 2022"]), "num"],
      ["Varones", (r) => fmt.format(r["Varones 2022"]), "num"],
      ["Superficie km²", (r) => fmt.format(r["Superficie (km²)"]), "num"],
      ["Densidad", (r) => fmt1.format(r["Densidad 2022 (hab/km²)"]), "num"]
    ];
    let html = "<thead><tr>" + cols.map((c) => `<th class="${c[2]}">${c[0]}</th>`).join("") + "</tr></thead><tbody>";
    byPob.forEach((r) => {
      html += `<tr class="${isCat(r) ? "highlight" : ""}">` +
        cols.map((c) => `<td class="${c[2]}">${c[1](r)}</td>`).join("") + "</tr>";
    });
    const tot = (k) => byPob.reduce((s, r) => s + r[k], 0);
    const crecTotal = (tot("Población 2022") / tot("Población 2010") - 1) * 100;
    html += "</tbody><tfoot><tr>" +
      `<td>Total (24)</td><td class="num">${fmt.format(tot("Población 2010"))}</td>` +
      `<td class="num">${fmt.format(tot("Población 2022"))}</td><td class="num">${fmt1.format(crecTotal)}</td>` +
      `<td class="num">${fmt.format(tot("Mujeres 2022"))}</td>` +
      `<td class="num">${fmt.format(tot("Varones 2022"))}</td>` +
      `<td class="num">${fmt.format(tot("Superficie (km²)"))}</td><td class="num"></td></tr></tfoot>`;
    tb.innerHTML = html;
  }

  /* ---------------- 03 · Cocina ---------------- */
  function buildCocina() {
    const fuels = ["Electricidad", "Gas de red", "Gas en tubo o a granel", "Gas en garrafa", "Leña o carbón", "Otro"];
    const colors = ["#f59e0b", "#0f766e", "#14b8a6", "#2563eb", "#8b5cf6", "#94a3b8"];

    // ordenar por % de gas de red (desc)
    const rows = D.cocina.slice().sort((a, b) => (b["Gas de red"] / b["Total de hogares"]) - (a["Gas de red"] / a["Total de hogares"]));

    const datasets = fuels.map((f, i) => ({
      label: f,
      data: rows.map((r) => (r[f] / r["Total de hogares"]) * 100),
      backgroundColor: colors[i],
      borderWidth: 0,
      stack: "s"
    }));

    new Chart(document.getElementById("chCocinaStack"), {
      type: "bar",
      data: { labels: rows.map((r) => shortProv(r.Provincia)), datasets },
      options: {
        indexAxis: "y",
        plugins: {
          legend: { position: "bottom" },
          tooltip: { callbacks: { label: (c) => " " + c.dataset.label + ": " + fmt1.format(c.parsed.x) + "%" } }
        },
        scales: {
          x: { stacked: true, max: 100, grid, ticks: { callback: (v) => v + "%" } },
          y: { stacked: true, grid: noGrid, ticks: { font: { size: 10 } } }
        }
      }
    });

    // Total país (suma de provincias)
    const totals = fuels.map((f) => D.cocina.reduce((s, r) => s + (r[f] || 0), 0));
    const grand = totals.reduce((a, b) => a + b, 0);
    new Chart(document.getElementById("chCocinaDona"), {
      type: "doughnut",
      data: {
        labels: fuels,
        datasets: [{ data: totals, backgroundColor: colors, borderWidth: 2, borderColor: "#fff" }]
      },
      options: {
        cutout: "55%",
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: (c) => {
                const v = c.parsed;
                return ` ${c.label}: ${fmt.format(v)} hogares (${fmt1.format((v / grand) * 100)}%)`;
              }
            }
          }
        }
      }
    });
  }

  /* ---------------- 04 · Servicios (heatmap) ---------------- */
  function buildHeatmap() {
    const cols = [
      { key: "Agua de red (%)", label: "Agua de red" },
      { key: "Cloaca (%)", label: "Cloaca" },
      { key: "Gas de red para cocinar (%)", label: "Gas de red" },
      { key: "Internet en la vivienda (%)", label: "Internet" },
      { key: "Computadora o tablet (%)", label: "Computadora" }
    ];
    const rows = D.servicios.slice().sort((a, b) => {
      const avg = (r) => cols.reduce((s, c) => s + r[c.key], 0) / cols.length;
      return avg(b) - avg(a);
    });

    const el = document.getElementById("heatmap");
    el.classList.add("heatmap");
    el.style.gridTemplateColumns = "170px repeat(5, minmax(78px, 1fr))";

    let html = `<div class="hm-corner"></div>`;
    cols.forEach((c) => (html += `<div class="hm-col">${c.label}</div>`));

    rows.forEach((r) => {
      html += `<div class="hm-row">${shortProv(r.Provincia)}</div>`;
      cols.forEach((c) => {
        const v = r[c.key];
        html += `<div class="hm-cell" style="background:${heatColor(v)};color:${heatText(v)}" title="${r.Provincia} · ${c.label}: ${pctLabel(v)}">${pctLabel(v)}</div>`;
      });
    });

    // Promedio simple de provincias
    html += `<div class="hm-row" style="font-weight:700">Promedio país*</div>`;
    cols.forEach((c) => {
      const v = D.servicios.reduce((s, r) => s + r[c.key], 0) / D.servicios.length;
      html += `<div class="hm-cell" style="background:${heatColor(v)};color:${heatText(v)};font-weight:700">${pctLabel(Math.round(v * 10) / 10)}</div>`;
    });

    el.innerHTML = html;
  }

  /* ---------------- 05 · Catamarca vs país ---------------- */
  function buildCatamarca() {
    const rows = D.catamarcaPais;
    const labels = rows.map((r) => r["Indicador (% de hogares, salvo salud)"]);
    new Chart(document.getElementById("chRadar"), {
      type: "radar",
      data: {
        labels,
        datasets: [
          { label: "Argentina", data: rows.map((r) => r.Argentina), borderColor: BLUE, backgroundColor: "rgba(37,99,235,.15)", pointBackgroundColor: BLUE, borderWidth: 2 },
          { label: "Catamarca", data: rows.map((r) => r.Catamarca), borderColor: AMBER, backgroundColor: "rgba(217,119,6,.18)", pointBackgroundColor: AMBER, borderWidth: 2 }
        ]
      },
      options: {
        plugins: { tooltip: { callbacks: { label: (c) => " " + c.dataset.label + ": " + fmt1.format(c.parsed.r) + "%" } } },
        scales: {
          r: {
            min: 0, max: 100, grid: { color: "#e4e9ef" }, angleLines: { color: "#e4e9ef" },
            pointLabels: { font: { size: 10.5 } },
            ticks: { backdropColor: "transparent", stepSize: 20, callback: (v) => v + "%" }
          }
        }
      }
    });

    new Chart(document.getElementById("chCatBarras"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Argentina", data: rows.map((r) => r.Argentina), backgroundColor: BLUE },
          { label: "Catamarca", data: rows.map((r) => r.Catamarca), backgroundColor: AMBER }
        ]
      },
      options: {
        indexAxis: "y",
        plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: (c) => " " + c.dataset.label + ": " + fmt1.format(c.parsed.x) + "%" } } },
        scales: { x: { max: 100, grid, ticks: { callback: (v) => v + "%" } }, y: { grid: noGrid, ticks: { font: { size: 10.5 } } } }
      }
    });
  }

  /* ---------------- 06 · Densidad e internet ---------------- */
  function buildScatter() {
    const btn = document.getElementById("btnCaba");
    let chart;

    function render() {
      const include = btn.dataset.caba === "1";
      const rows = D.densidadInternet.filter((r) => include || r.Provincia !== "Ciudad Autónoma de Buenos Aires");
      const data = rows.map((r) => ({
        x: r["Densidad (hab/km²)"],
        y: r["Hogares con internet (%)"],
        name: r.Provincia
      }));

      if (chart) chart.destroy();
      chart = new Chart(document.getElementById("chScatter"), {
        type: "scatter",
        data: {
          datasets: [{
            label: "Provincias",
            data,
            pointRadius: data.map((d) => (d.name === "Catamarca" ? 8 : 6)),
            pointBackgroundColor: data.map((d) => (d.name === "Catamarca" ? AMBER : "rgba(15,118,110,.75)")),
            pointBorderColor: "#fff",
            pointBorderWidth: 1
          }]
        },
        options: {
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (c) => {
                  const d = c.raw;
                  return [` ${d.name}`, ` Densidad: ${fmt1.format(d.x)} hab/km²`, ` Internet: ${fmt1.format(d.y)}%`];
                }
              }
            }
          },
          scales: {
            x: { type: "logarithmic", grid, title: { display: true, text: "Densidad (hab/km², escala log)" }, ticks: { callback: (v) => fmt1.format(v) } },
            y: { min: 40, max: 95, grid, title: { display: true, text: "Hogares con internet (%)" }, ticks: { callback: (v) => v + "%" } }
          }
        }
      });
    }

    btn.addEventListener("click", () => {
      btn.dataset.caba = btn.dataset.caba === "1" ? "0" : "1";
      btn.textContent = btn.dataset.caba === "1" ? "Ocultar CABA" : "Incluir CABA";
      render();
    });
    render();
  }

  /* ---------------- 07 · Censos ---------------- */
  function buildCensos() {
    const pts = D.censos.map((r) => ({ x: r["Año del censo"], y: r["Población total"] }));

    new Chart(document.getElementById("chCensosLinea"), {
      type: "line",
      data: { datasets: [{ label: "Población", data: pts, borderColor: BRAND, backgroundColor: "rgba(15,118,110,.12)", borderWidth: 3, pointRadius: 4, pointBackgroundColor: BRAND, tension: .3, fill: false }] },
      options: {
        plugins: { legend: { display: false }, tooltip: { callbacks: { title: (i) => "Censo " + i[0].parsed.x, label: (c) => " " + fmt.format(c.parsed.y) + " hab." } } },
        scales: {
          x: { type: "linear", min: 1860, max: 2030, grid, ticks: { callback: (v) => v, stepSize: 20 } },
          y: { grid, ticks: { callback: (v) => (v >= 1000000 ? (v / 1000000) + " M" : v) } }
        }
      }
    });

    new Chart(document.getElementById("chCensosArea"), {
      type: "line",
      data: { datasets: [{ label: "Población", data: pts, borderColor: BRAND2, backgroundColor: "rgba(20,184,166,.28)", borderWidth: 2, pointRadius: 3, pointBackgroundColor: BRAND2, tension: .3, fill: true }] },
      options: {
        plugins: { legend: { display: false }, tooltip: { callbacks: { title: (i) => "Censo " + i[0].parsed.x, label: (c) => " " + fmt.format(c.parsed.y) + " hab." } } },
        scales: {
          x: { type: "linear", min: 1860, max: 2030, grid, ticks: { callback: (v) => v, stepSize: 20 } },
          y: { grid, ticks: { callback: (v) => (v >= 1000000 ? (v / 1000000) + " M" : v) } }
        }
      }
    });

    const varData = D.censos.slice(1).map((r, i) => {
      const prev = D.censos[i]["Población total"];
      return { x: r["Año del censo"], y: ((r["Población total"] - prev) / prev) * 100 };
    });
    new Chart(document.getElementById("chCensosVar"), {
      type: "bar",
      data: { datasets: [{ label: "Variación", data: varData, backgroundColor: varData.map((d) => (d.y > 40 ? AMBER : BRAND)), borderRadius: 5 }] },
      options: {
        plugins: { legend: { display: false }, tooltip: { callbacks: { title: (i) => "Censo " + i[0].parsed.x, label: (c) => " +" + fmt1.format(c.parsed.y) + "%" } } },
        scales: {
          x: { type: "linear", min: 1860, max: 2030, grid, ticks: { callback: (v) => v, stepSize: 20 } },
          y: { grid, ticks: { callback: (v) => v + "%" } }
        }
      }
    });
  }

  /* ---------------- 08 · Mayores de 65 ---------------- */
  function buildMayores() {
    const rows = D.mayores65;
    new Chart(document.getElementById("chMayores"), {
      type: "line",
      data: {
        datasets: [
          { label: "Argentina", data: rows.map((r) => ({ x: r["Año del censo"], y: r["Argentina (%)"] })), borderColor: BLUE, backgroundColor: "rgba(37,99,235,.10)", borderWidth: 3, pointRadius: 4, pointBackgroundColor: BLUE, tension: .3, fill: true },
          { label: "Catamarca", data: rows.map((r) => ({ x: r["Año del censo"], y: r["Catamarca (%)"] })), borderColor: AMBER, backgroundColor: "rgba(217,119,6,.10)", borderWidth: 3, pointRadius: 4, pointBackgroundColor: AMBER, tension: .3, fill: true }
        ]
      },
      options: {
        plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { title: (i) => "Censo " + i[0].parsed.x, label: (c) => " " + c.dataset.label + ": " + fmt1.format(c.parsed.y) + "%" } } },
        scales: {
          x: { type: "linear", min: 1960, max: 2030, grid, ticks: { callback: (v) => v, stepSize: 10 } },
          y: { min: 0, max: 14, grid, ticks: { callback: (v) => v + "%" } }
        }
      }
    });
  }

  /* ---------------- 09 · Salud y sexo ---------------- */
  function buildSalud() {
    const cat = D.saludSexo;
    const saludLabels = ["Obra social o prepaga", "Programas o planes estatales", "No tiene"];
    const saludColors = ["#0f766e", "#14b8a6", "#ef4444"];
    const saludRows = cat.slice(0, 3);

    const donut = (id, values, colors) => {
      const total = values.reduce((a, b) => a + b, 0);
      new Chart(document.getElementById(id), {
        type: "doughnut",
        data: { labels: saludLabels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor: "#fff" }] },
        options: {
          cutout: "58%",
          plugins: {
            legend: { position: "bottom" },
            tooltip: { callbacks: { label: (c) => ` ${c.label}: ${fmt.format(c.parsed)} (${fmt1.format((c.parsed / total) * 100)}%)` } }
          }
        }
      });
    };
    donut("chSaludAr", saludRows.map((r) => r.Argentina), saludColors);
    donut("chSaludCat", saludRows.map((r) => r.Catamarca), saludColors);

    const sexoLabels = ["Mujeres", "Varones"];
    const sexoColors = [PINK, "#3b82f6"];
    const polar = (id, values) => {
      const total = values.reduce((a, b) => a + b, 0);
      new Chart(document.getElementById(id), {
        type: "polarArea",
        data: { labels: sexoLabels, datasets: [{ data: values, backgroundColor: ["rgba(236,72,153,.65)", "rgba(59,130,246,.65)"], borderColor: ["#ec4899", "#3b82f6"], borderWidth: 1 }] },
        options: {
          plugins: {
            legend: { position: "bottom" },
            tooltip: { callbacks: { label: (c) => ` ${c.label}: ${fmt.format(c.parsed.r)} (${fmt1.format((c.parsed.r / total) * 100)}%)` } }
          },
          scales: { r: { grid: { color: "#eef2f6" }, ticks: { backdropColor: "transparent", display: false } } }
        }
      });
    };
    polar("chSexoAr", [cat[3].Argentina, cat[4].Argentina]);
    polar("chSexoCat", [cat[3].Catamarca, cat[4].Catamarca]);
  }

  /* ---------------- 10 · Educación ---------------- */
  function buildEducacion() {
    const rows = D.educacion;
    const base = rows[0].Personas;

    // Embudo: barras centradas de ancho proporcional, con forma de trapecio.
    const funnel = document.getElementById("funnelEducacion");
    const colors = ["#0f766e", "#14958c", "#2aa79b", "#d97706", "#f59e0b"];
    const max = rows[0].Personas;
    rows.forEach((r, i) => {
      const pct = Math.max(0.06, r.Personas / max);
      const row = document.createElement("div");
      row.className = "funnel-row";
      row.innerHTML =
        `<div class="funnel-shape">
           <div class="funnel-bar" style="width:${(pct * 100).toFixed(1)}%;background:${colors[i % colors.length]}">
             <span>${fmt1.format((r.Personas / base) * 100)}%</span>
           </div>
         </div>
         <div class="funnel-info">
           <strong>${r.Etapa}</strong>
           <span>${fmt.format(r.Personas)} personas</span>
         </div>`;
      funnel.appendChild(row);
    });
    const tb = document.getElementById("tableEducacion");
    let html = "<thead><tr><th>Etapa</th><th class='num'>Personas</th><th class='num'>% de la base</th></tr></thead><tbody>";
    rows.forEach((r) => {
      html += `<tr><td>${r.Etapa}</td><td class="num">${fmt.format(r.Personas)}</td><td class="num">${fmt1.format((r.Personas / base) * 100)}%</td></tr>`;
    });
    html += "</tbody>";
    tb.innerHTML = html;
  }

  /* ---------------- 11 · Nivel educativo ---------------- */
  function buildNiveles() {
    const rows = D.nivelEducativo.filter((r) => r.Completo != null);
    new Chart(document.getElementById("chNiveles"), {
      type: "bar",
      data: {
        labels: rows.map((r) => r.Nivel),
        datasets: [
          { label: "Incompleto", data: rows.map((r) => r.Incompleto), backgroundColor: "#f59e0b", stack: "n" },
          { label: "Completo", data: rows.map((r) => r.Completo), backgroundColor: BRAND, stack: "n" }
        ]
      },
      options: {
        indexAxis: "y",
        plugins: {
          legend: { position: "bottom" },
          tooltip: { callbacks: { label: (c) => " " + c.dataset.label + ": " + fmt.format(c.parsed.x) } }
        },
        scales: {
          x: { stacked: true, grid, ticks: { callback: (v) => (v >= 1000000 ? (v / 1000000) + " M" : fmt.format(v)) } },
          y: { stacked: true, grid: noGrid, ticks: { font: { size: 10.5 } } }
        }
      }
    });

    const all = D.nivelEducativo;
    const tb = document.getElementById("tableNiveles");
    let html = "<thead><tr><th>Nivel</th><th class='num'>Total</th><th class='num'>Incompleto</th><th class='num'>Completo</th><th class='num'>% completo</th></tr></thead><tbody>";
    all.forEach((r) => {
      const pct = r.Completo != null && r.Total ? fmt1.format((r.Completo / r.Total) * 100) + "%" : "—";
      html += `<tr><td>${r.Nivel}</td><td class="num">${fmt.format(r.Total)}</td>` +
        `<td class="num">${r.Incompleto != null ? fmt.format(r.Incompleto) : "—"}</td>` +
        `<td class="num">${r.Completo != null ? fmt.format(r.Completo) : "—"}</td>` +
        `<td class="num">${pct}</td></tr>`;
    });
    html += "</tbody>";
    tb.innerHTML = html;
  }

  /* ---------------- 12 · Pirámide ---------------- */
  function buildPiramide() {
    const rows = D.edades;
    const labels = rows.map((r) => r.Edad);
    new Chart(document.getElementById("chPiramide"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Mujeres", data: rows.map((r) => -r.Mujeres), backgroundColor: "rgba(236,72,153,.8)", stack: "p" },
          { label: "Varones", data: rows.map((r) => r.Varones), backgroundColor: "rgba(59,130,246,.8)", stack: "p" }
        ]
      },
      options: {
        indexAxis: "y",
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: (c) => ` ${c.dataset.label}: ${fmt.format(Math.abs(c.parsed.x))}`
            }
          }
        },
        scales: {
          x: {
            stacked: true, grid,
            ticks: { callback: (v) => (v >= 1000000 || v <= -1000000 ? Math.abs(v) / 1000000 + " M" : fmt.format(Math.abs(v))) }
          },
          y: { stacked: true, reverse: true, grid: noGrid, ticks: { font: { size: 10.5 } } }
        }
      }
    });
  }

  /* ---------------- 13 · Departamentos ---------------- */
  function buildDeptos() {
    const rows = D.deptos.slice();
    const byPob = rows.slice().sort((a, b) => b["Población 2022"] - a["Población 2022"]);
    const byVar = rows.slice().sort((a, b) => b["Variación (%)"] - a["Variación (%)"]);

    new Chart(document.getElementById("chDeptosPob"), {
      type: "bar",
      data: {
        labels: byPob.map((r) => r.Departamento),
        datasets: [{ data: byPob.map((r) => r["Población 2022"]), backgroundColor: byPob.map((r) => (r.Departamento === "Capital" ? AMBER : BRAND)), borderWidth: 0 }]
      },
      options: {
        indexAxis: "y",
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => " " + fmt.format(c.parsed.x) + " hab." } } },
        scales: { x: { grid, ticks: { callback: (v) => (v >= 1000 ? fmt.format(v) : v) } }, y: { grid: noGrid, ticks: { font: { size: 10.5 } } } }
      }
    });

    new Chart(document.getElementById("chDeptosVar"), {
      type: "bar",
      data: {
        labels: byVar.map((r) => r.Departamento),
        datasets: [{ data: byVar.map((r) => r["Variación (%)"]), backgroundColor: byVar.map((r) => (r["Variación (%)"] >= 30 ? AMBER : "#3f8f88")), borderWidth: 0 }]
      },
      options: {
        indexAxis: "y",
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => " " + fmt1.format(c.parsed.x) + "%" } } },
        scales: { x: { grid, ticks: { callback: (v) => v + "%" } }, y: { grid: noGrid, ticks: { font: { size: 10.5 } } } }
      }
    });

    const tb = document.getElementById("tableDeptos");
    let html = "<thead><tr><th>Departamento</th><th class='num'>Población 2010</th><th class='num'>Población 2022</th><th class='num'>Variación abs.</th><th class='num'>Variación %</th></tr></thead><tbody>";
    byPob.forEach((r) => {
      html += `<tr><td>${r.Departamento}</td><td class="num">${fmt.format(r["Población 2010"])}</td>` +
        `<td class="num">${fmt.format(r["Población 2022"])}</td>` +
        `<td class="num">+${fmt.format(r["Variación absoluta"])}</td>` +
        `<td class="num">${fmt1.format(r["Variación (%)"])}%</td></tr>`;
    });
    const t0 = rows.reduce((s, r) => s + r["Población 2010"], 0);
    const t1 = rows.reduce((s, r) => s + r["Población 2022"], 0);
    html += `</tbody><tfoot><tr><td>Total</td><td class="num">${fmt.format(t0)}</td><td class="num">${fmt.format(t1)}</td>` +
      `<td class="num">+${fmt.format(t1 - t0)}</td><td class="num">${fmt1.format(((t1 - t0) / t0) * 100)}%</td></tr></tfoot>`;
    tb.innerHTML = html;
  }

  /* ---------------- Navegación activa ---------------- */
  function buildNavObserver() {
    const links = Array.from(document.querySelectorAll(".nav-link"));
    const map = new Map();
    links.forEach((a) => {
      const id = a.getAttribute("href").slice(1);
      const sec = document.getElementById(id);
      if (sec) map.set(sec, a);
    });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.remove("active"));
          map.get(e.target)?.classList.add("active");
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px", threshold: 0 });
    map.forEach((_, sec) => obs.observe(sec));
  }

  /* ---------------- init ---------------- */
  function init() {
    buildKPIs();
    buildGauges();
    buildProvincias();
    buildCocina();
    buildHeatmap();
    buildCatamarca();
    buildScatter();
    buildCensos();
    buildMayores();
    buildSalud();
    buildEducacion();
    buildNiveles();
    buildPiramide();
    buildDeptos();
    buildNavObserver();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
