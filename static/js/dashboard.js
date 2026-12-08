const $ = (id) => document.getElementById(id);
const labels = [];
const downloadData = [];
const uploadData = [];
const maxPoints = 24;

const chart = new Chart($("trafficChart"), {
  type: "line",
  data: {
    labels,
    datasets: [
      { label: "Download", data: downloadData, borderColor: "#43b8ff", backgroundColor: "rgba(67,184,255,.10)", fill: true, tension: .38, pointRadius: 0, borderWidth: 2 },
      { label: "Upload", data: uploadData, borderColor: "#9b83ff", backgroundColor: "rgba(155,131,255,.06)", fill: true, tension: .38, pointRadius: 0, borderWidth: 2 }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false, animation: false,
    plugins: { legend: { display: false }, tooltip: { mode: "index", intersect: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: "#667890", maxTicksLimit: 6, font: { size: 9 } }, border: { display: false } },
      y: { beginAtZero: true, grid: { color: "rgba(125,145,170,.10)" }, ticks: { color: "#667890", font: { size: 9 }, callback: value => value + " Mbps" }, border: { display: false } }
    }
  }
});

function safeNumber(value) { return Number(value || 0).toLocaleString(); }

async function updateStats() {
  try {
    const response = await fetch("/api/stats");
    if (!response.ok) throw new Error("Could not load statistics");
    const data = await response.json();

    $("download").textContent = data.download_mbps.toFixed(3);
    $("upload").textContent = data.upload_mbps.toFixed(3);
    $("received").textContent = data.download_total_mb.toFixed(2);
    $("sent").textContent = data.upload_total_mb.toFixed(2);
    $("packets-received").textContent = safeNumber(data.packets_received);
    $("packets-sent").textContent = safeNumber(data.packets_sent);
    $("interface-count").textContent = `${data.interface_count} ACTIVE`;
    $("clock").textContent = data.timestamp;

    const total = Math.max(data.packets_received, data.packets_sent, 1);
    $("received-bar").style.width = `${(data.packets_received / total) * 100}%`;
    $("sent-bar").style.width = `${(data.packets_sent / total) * 100}%`;

    labels.push(data.timestamp);
    downloadData.push(data.download_mbps);
    uploadData.push(data.upload_mbps);
    if (labels.length > maxPoints) { labels.shift(); downloadData.shift(); uploadData.shift(); }
    chart.update();
  } catch (error) {
    console.error(error);
  }
}

async function updateInterfaces() {
  try {
    const response = await fetch("/api/interfaces");
    const rows = await response.json();
    $("interfaces-body").innerHTML = rows.length ? rows.map(item => `
      <tr>
        <td>${escapeHtml(item.name)}</td>
        <td>${escapeHtml(item.ipv4)}</td>
        <td>${item.speed_mbps ? item.speed_mbps + " Mbps" : "—"}</td>
        <td class="${item.is_up ? "state-up" : "state-down"}">${item.is_up ? "● UP" : "● DOWN"}</td>
      </tr>`).join("") : '<tr><td colspan="4" class="empty">No interfaces found.</td></tr>';
  } catch (error) { console.error(error); }
}

async function updateConnections() {
  try {
    const response = await fetch("/api/connections");
    const rows = await response.json();
    $("connection-count").textContent = `${rows.length} FOUND`;
    $("connections-body").innerHTML = rows.length ? rows.map(item => `
      <tr>
        <td>${escapeHtml(item.type)}</td><td>${escapeHtml(item.local)}</td>
        <td>${escapeHtml(item.remote)}</td><td>${escapeHtml(item.status)}</td>
        <td>${escapeHtml(String(item.pid))}</td>
      </tr>`).join("") : '<tr><td colspan="5" class="empty">No connection details available. Try running the terminal as administrator.</td></tr>';
  } catch (error) { console.error(error); }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

updateStats();
updateInterfaces();
updateConnections();
setInterval(updateStats, 2000);
setInterval(updateInterfaces, 10000);
setInterval(updateConnections, 15000);
