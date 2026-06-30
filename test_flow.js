const http = require('http');

async function run() {
  const fetchApi = async (path, body = {}) => {
    const res = await fetch(`http://127.0.0.1:3000/api${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    return await res.json();
  };

  try {
    // We need a proposal ID. Let's find one from the DB or create one.
  } catch(e) {
    console.error(e);
  }
}
run();
