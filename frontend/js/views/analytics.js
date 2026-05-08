import { api } from '../api.js';
import { state } from '../state.js';
import { showToast } from '../components/toast.js';
import { escapeHtml } from '../utils.js';

let charts = {};

export async function refreshAnalytics() {
  try {
    const [analytics, forecast] = await Promise.all([
      api.getAnalytics(),
      api.getForecast(24),
    ]);
    state.analytics = analytics;
    state.forecast = forecast.forecast;
    render();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function render() {
  if (!state.analytics || !state.analytics.perSpace?.length) return;
  renderModelStrip();
  renderMetrics();
  renderUtilChart();
  renderNoShowChart();
  if (state.forecast?.length) renderForecastChart();
  renderStatusTable();
  renderInsights();
}

function renderModelStrip() {
  const a = state.analytics;
  const efficiency = ((a.utilAfter - a.utilBefore) * 100).toFixed(1);
  document.getElementById('modelStrip').innerHTML = `
    <div class="model-pill"><div class="label">Dataset Size</div><div class="value">${a.total}</div></div>
    <div class="model-pill"><div class="label">Predictor Accuracy</div><div class="value">${(a.accuracy * 100).toFixed(1)}%</div></div>
    <div class="model-pill"><div class="label">Efficiency Gain</div><div class="value">+${efficiency}%</div></div>
    <div class="model-pill"><div class="label">Walk-ins Recovered</div><div class="value">${a.walkinTotal}</div></div>
  `;
}

function renderMetrics() {
  const a = state.analytics;
  document.getElementById('metricGrid').innerHTML = `
    <div class="metric">
      <div class="label">No-show Rate</div>
      <div class="value">${(a.noShowRate * 100).toFixed(1)}%</div>
      <div class="delta">${a.noShows} of ${a.total} bookings</div>
    </div>
    <div class="metric">
      <div class="label">Cancellation Rate</div>
      <div class="value">${(a.cancelRate * 100).toFixed(1)}%</div>
      <div class="delta">${a.cancels} cancelled</div>
    </div>
    <div class="metric">
      <div class="label">Informal Usage</div>
      <div class="value">${a.informal}</div>
      <div class="delta">walk-ins observed</div>
    </div>
    <div class="metric">
      <div class="label">Reserved Wasted</div>
      <div class="value">${a.wastedTotal}</div>
      <div class="delta down">slots reserved but unused</div>
    </div>
  `;
}

function destroyChart(key) {
  if (charts[key]) {
    charts[key].destroy();
    charts[key] = null;
  }
}

function renderUtilChart() {
  destroyChart('util');
  const ctx = document.getElementById('utilChart');
  charts.util = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: state.analytics.perSpace.map((s) => s.space.name.replace(/ Parking| Hub| Loft| Lounge| Reading Room| Court| Arena| Auditorium| Hall/, '')),
      datasets: [{
        label: 'Utilization',
        data: state.analytics.perSpace.map((s) => Math.round(s.utilization * 100)),
        backgroundColor: 'rgba(160,122,200,0.6)',
        borderRadius: 4,
      }],
    },
    options: chartOpts(true),
  });
}

function renderNoShowChart() {
  destroyChart('ns');
  const ctx = document.getElementById('nsChart');
  charts.ns = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: state.analytics.perSpace.map((s) => s.space.name.replace(/ Parking| Hub| Loft| Lounge| Reading Room| Court| Arena| Auditorium| Hall/, '')),
      datasets: [{
        label: 'No-show %',
        data: state.analytics.perSpace.map((s) => +(s.noShowRate * 100).toFixed(1)),
        backgroundColor: 'rgba(240,98,146,0.6)',
        borderRadius: 4,
      }],
    },
    options: chartOpts(true),
  });
}

function renderForecastChart() {
  destroyChart('forecast');
  const ctx = document.getElementById('forecastChart');
  charts.forecast = new Chart(ctx, {
    type: 'line',
    data: {
      labels: state.forecast.map((f) => `${f.hour}:00`),
      datasets: [{
        label: 'Predicted demand',
        data: state.forecast.map((f) => +(f.predictedDemand * 100).toFixed(1)),
        borderColor: '#a07ac8',
        backgroundColor: 'rgba(160,122,200,0.15)',
        fill: true,
        tension: 0.35,
        pointRadius: 2,
      }],
    },
    options: chartOpts(false),
  });
}

function chartOpts(percent) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#9b94c4', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
      y: {
        ticks: {
          color: '#9b94c4',
          font: { size: 10 },
          callback: (v) => percent ? `${v}%` : v,
        },
        grid: { color: 'rgba(255,255,255,0.04)' },
        beginAtZero: true,
      },
    },
  };
}

function renderStatusTable() {
  document.getElementById('statusTable').innerHTML = state.analytics.perSpace
    .map((s) => `
      <tr>
        <td>${escapeHtml(s.space.name)}</td>
        <td><span style="font-size:11px;color:var(--muted);font-family:var(--mono)">${escapeHtml(s.space.type)}</span></td>
        <td>${(s.utilization * 100).toFixed(1)}%</td>
        <td>${(s.noShowRate * 100).toFixed(1)}%</td>
        <td style="color:var(--green)">+${s.recovered}</td>
        <td style="color:var(--red)">${s.wasted}</td>
      </tr>
    `).join('');
}

function renderInsights() {
  const a = state.analytics;
  const sorted = [...a.perSpace].sort((x, y) => y.noShowRate - x.noShowRate);
  const worst = sorted[0];
  const best = sorted[sorted.length - 1];

  const insights = [
    `<i class="ti ti-alert-triangle"></i><div><strong>Highest no-show risk:</strong> ${escapeHtml(worst.space.name)} at ${(worst.noShowRate * 100).toFixed(1)}%. Consider overbooking by ${Math.ceil(worst.noShowRate * worst.space.capacity * 0.5)} slots during peak hours.</div>`,
    `<i class="ti ti-circle-check"></i><div><strong>Most reliable:</strong> ${escapeHtml(best.space.name)} (${(best.noShowRate * 100).toFixed(1)}% no-shows). Standard booking policy suffices.</div>`,
    `<i class="ti ti-trending-up"></i><div><strong>Reallocation impact:</strong> ${a.walkinTotal} walk-in slots recovered, raising utilization from ${(a.utilBefore * 100).toFixed(1)}% to ${(a.utilAfter * 100).toFixed(1)}%.</div>`,
  ];

  if (state.forecast?.length) {
    const peak = state.forecast.reduce(
      (m, f) => (f.predictedDemand > m.predictedDemand ? f : m),
      state.forecast[0],
    );
    insights.splice(2, 0, `<i class="ti ti-clock"></i><div><strong>Peak demand:</strong> ${peak.hour}:00 with ${(peak.predictedDemand * 100).toFixed(0)}% projected occupancy. Recommend dynamic pricing or staggered slots.</div>`);
  }

  document.getElementById('insights').innerHTML = insights
    .map((html) => `<div class="insight">${html}</div>`).join('');
}
