// Chart.js v4 ESM wrapper
const COLOR_A = '#E63B1E';
const COLOR_B = '#1B4DFF';
const COLOR_A_FILL = 'rgba(230, 59, 30, 0.16)';
const COLOR_B_FILL = 'rgba(27, 77, 255, 0.16)';
const INK = '#111110';
const GRID = 'rgba(17, 17, 16, 0.12)';
const MONO = "'IBM Plex Mono', monospace";

let chartModulePromise = null;
const chartInstances = new WeakMap();

async function getChart() {
  if (!chartModulePromise) {
    chartModulePromise = import('https://esm.run/chart.js/auto')
      .then((m) => m.default || m.Chart || m)
      .catch((err) => {
        console.warn('Chart.js CDN could not load:', err);
        chartModulePromise = null;
        return null;
      });
  }
  return chartModulePromise;
}

function destroyExisting(canvas) {
  const prev = chartInstances.get(canvas);
  if (prev) {
    try { prev.destroy(); } catch { /* ignore */ }
    chartInstances.delete(canvas);
  }
}

export async function renderBarChart(canvas, { labels, seriesA, seriesB, yLabel = 'Score' }) {
  const Chart = await getChart();
  if (!Chart || !canvas) return null;
  destroyExisting(canvas);

  const chart = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: seriesA.label, data: seriesA.data, backgroundColor: COLOR_A, borderColor: INK, borderWidth: 1 },
        { label: seriesB.label, data: seriesB.data, backgroundColor: COLOR_B, borderColor: INK, borderWidth: 1 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: { color: GRID },
          ticks: { font: { family: MONO, size: 11 }, color: INK },
          title: { display: true, text: yLabel, font: { family: MONO, size: 11 }, color: INK },
        },
        x: {
          grid: { display: false },
          ticks: { font: { family: MONO, size: 11 }, color: INK },
        },
      },
      plugins: {
        legend: { labels: { font: { family: MONO, size: 11 }, color: INK } },
      },
    },
  });

  chartInstances.set(canvas, chart);
  return chart;
}

export async function renderLineChart(canvas, { labels, seriesA, seriesB, yLabel = 'Accuracy (%)' }) {
  const Chart = await getChart();
  if (!Chart || !canvas) return null;
  destroyExisting(canvas);

  const chart = new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: seriesA.label,
          data: seriesA.data,
          borderColor: COLOR_A,
          backgroundColor: COLOR_A_FILL,
          borderWidth: 2.5,
          tension: 0.25,
          pointRadius: 5,
          fill: true,
        },
        {
          label: seriesB.label,
          data: seriesB.data,
          borderColor: COLOR_B,
          backgroundColor: COLOR_B_FILL,
          borderWidth: 2.5,
          tension: 0.25,
          pointRadius: 5,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: { color: GRID },
          ticks: { font: { family: MONO, size: 11 }, color: INK },
          title: { display: true, text: yLabel, font: { family: MONO, size: 11 }, color: INK },
        },
        x: {
          grid: { color: GRID },
          ticks: { font: { family: MONO, size: 11 }, color: INK },
        },
      },
      plugins: {
        legend: { labels: { font: { family: MONO, size: 11 }, color: INK } },
      },
    },
  });

  chartInstances.set(canvas, chart);
  return chart;
}

export async function renderRadarChart(canvas, { labels, seriesA, seriesB }) {
  const Chart = await getChart();
  if (!Chart || !canvas) return null;
  destroyExisting(canvas);

  const chart = new Chart(canvas.getContext('2d'), {
    type: 'radar',
    data: {
      labels,
      datasets: [
        {
          label: seriesA.label,
          data: seriesA.data,
          borderColor: COLOR_A,
          backgroundColor: COLOR_A_FILL,
          borderWidth: 2,
          pointBackgroundColor: COLOR_A,
        },
        {
          label: seriesB.label,
          data: seriesB.data,
          borderColor: COLOR_B,
          backgroundColor: COLOR_B_FILL,
          borderWidth: 2,
          pointBackgroundColor: COLOR_B,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 0,
          max: 100,
          ticks: { display: false },
          grid: { color: GRID },
          angleLines: { color: GRID },
          pointLabels: { font: { family: MONO, size: 11 }, color: INK },
        },
      },
      plugins: {
        legend: { labels: { font: { family: MONO, size: 11 }, color: INK } },
      },
    },
  });

  chartInstances.set(canvas, chart);
  return chart;
}
