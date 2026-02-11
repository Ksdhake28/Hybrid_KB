function registerUiRoutes(app) {
  app.get('/ui', async function (_req, reply) {
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Hybrid Knowledge UI</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 24px; }
  h1 { margin-bottom: 8px; }
  .container { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .card { border: 1px solid #ccc; border-radius: 8px; padding: 16px; }
  .log { white-space: pre-wrap; background: #f7f7f7; padding: 12px; border-radius: 6px; max-height: 260px; overflow: auto; }
  label { display: block; margin: 8px 0; }
  input[type=text] { width: 100%; padding: 8px; }
  select { padding: 8px; }
  button { padding: 8px 12px; cursor: pointer; }
  .status { margin: 8px 0 16px; }
</style>
</head>
<body>
  <h1>Hybrid Knowledge UI</h1>
  <p>Backend URL: <code id="backendUrl"></code></p>
  <div class="status">KB Connectivity: <strong id="kbStatus">checking…</strong> <button id="kbRefresh">Refresh</button></div>
  <div class="container">
    <div class="card">
      <h2>Upload</h2>
      <form id="uploadForm">
        <label>File: <input type="file" name="file" /></label>
        <button type="submit">Ingest</button>
      </form>
      <h3>Result</h3>
      <div id="uploadLog" class="log"></div>
    </div>
    <div class="card">
      <h2>Query</h2>
      <form id="queryForm">
        <label>Question: <input type="text" name="question" placeholder="Ask a question..." /></label>
        <label>Mode:
          <select name="mode">
            <option value="hybrid">hybrid</option>
            <option value="native">native</option>
            <option value="custom">custom</option>
          </select>
        </label>
        <button type="submit">Query</button>
      </form>
      <h3>Answer</h3>
      <div id="queryLog" class="log"></div>
    </div>
  </div>
<script>
  const BACKEND = window.location.origin; // assumes served from backend
  document.getElementById('backendUrl').textContent = BACKEND;

  async function refreshKB() {
    const el = document.getElementById('kbStatus');
    el.textContent = 'checking…';
    try {
      const res = await fetch(BACKEND + '/kb/health');
      const json = await res.json();
      if (json.ok) {
        el.textContent = 'connected';
      } else {
        el.textContent = 'not connected';
      }
    } catch (e) {
      el.textContent = 'error';
    }
  }
  refreshKB();
  document.getElementById('kbRefresh').addEventListener('click', refreshKB);

  const uploadForm = document.getElementById('uploadForm');
  const uploadLog = document.getElementById('uploadLog');
  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(uploadForm);
    try {
      const res = await fetch(BACKEND + '/ingest', { method: 'POST', body: fd });
      const json = await res.json();
      uploadLog.textContent = JSON.stringify(json, null, 2);
    } catch (err) {
      uploadLog.textContent = 'Error: ' + err.message;
    }
  });

  const queryForm = document.getElementById('queryForm');
  const queryLog = document.getElementById('queryLog');
  queryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const params = new URLSearchParams(new FormData(queryForm));
    try {
      const res = await fetch(BACKEND + '/query?' + params.toString());
      const json = await res.json();
      queryLog.textContent = JSON.stringify(json, null, 2);
    } catch (err) {
      queryLog.textContent = 'Error: ' + err.message;
    }
  });
</script>
</body>
</html>`;

    reply.type('text/html').send(html);
  });
}

module.exports = { registerUiRoutes };