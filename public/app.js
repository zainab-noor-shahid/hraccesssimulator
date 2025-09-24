const sample = [
  { "id": "EMP001", "access_level": 2, "request_time": "09:15", "room": "ServerRoom" },
  { "id": "EMP002", "access_level": 1, "request_time": "09:30", "room": "Vault" },
  { "id": "EMP003", "access_level": 3, "request_time": "10:05", "room": "ServerRoom" },
  { "id": "EMP004", "access_level": 3, "request_time": "09:45", "room": "Vault" },
  { "id": "EMP005", "access_level": 2, "request_time": "08:50", "room": "R&D Lab" },
  { "id": "EMP006", "access_level": 1, "request_time": "10:10", "room": "R&D Lab" },
  { "id": "EMP007", "access_level": 2, "request_time": "10:18", "room": "ServerRoom" },
  { "id": "EMP008", "access_level": 3, "request_time": "09:55", "room": "Vault" },
  { "id": "EMP001", "access_level": 2, "request_time": "09:28", "room": "ServerRoom" },
  { "id": "EMP006", "access_level": 1, "request_time": "10:15", "room": "R&D Lab" }
];

const employeesText = document.getElementById('employeesText');
const simulateBtn = document.getElementById('simulateBtn');
const loadSampleBtn = document.getElementById('loadSampleBtn');
const fileInput = document.getElementById('fileInput');
const resultsDiv = document.getElementById('results');

loadSampleBtn.addEventListener('click', () => {
  employeesText.value = JSON.stringify(sample, null, 2);
});

fileInput.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const text = await file.text();
  employeesText.value = text;
});

simulateBtn.addEventListener('click', async () => {
  resultsDiv.innerHTML = '';
  let data;
  try {
    data = JSON.parse(employeesText.value || '[]');
    if (!Array.isArray(data)) throw new Error('JSON must be an array');
  } catch (e) {
    resultsDiv.textContent = 'Invalid JSON: ' + e.message;
    return;
  }

  try {
    const res = await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Request failed');
    const results = await res.json();
    renderResults(results);
  } catch (e) {
    resultsDiv.textContent = 'Error: ' + e.message;
  }
});

function renderResults(results) {
  if (!results || !results.length) {
    resultsDiv.textContent = 'No results';
    return;
  }
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th>Employee ID</th><th>Room</th><th>Access Level</th><th>Time</th><th>Decision</th><th>Reason</th></tr>';
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  for (const r of results) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.id}</td>
      <td>${r.room}</td>
      <td>${r.access_level}</td>
      <td>${r.request_time}</td>
      <td class="${r.decision === 'Granted' ? 'granted' : 'denied'}">${r.decision}</td>
      <td>${r.reason}</td>
    `;
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  resultsDiv.appendChild(table);
}


