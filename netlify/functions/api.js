const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', 'database.json');

function readDatabase() {
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDatabase(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

function jsonResponse(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      ...extraHeaders
    },
    body: JSON.stringify(body)
  };
}

exports.handler = async (event, context) => {
  const path = event.path.replace('/.netlify/functions/api', '');

  try {
    if (event.httpMethod === 'OPTIONS') {
      return jsonResponse(200, { ok: true });
    }

    if (event.httpMethod === 'GET') {
      const data = readDatabase();
      if (path === '/event') {
        return jsonResponse(200, data.event);
      }
      if (path === '/schedule') {
        return jsonResponse(200, data.schedule);
      }
      if (path === '/speakers') {
        return jsonResponse(200, data.speakers);
      }
    } else if (event.httpMethod === 'POST' && path === '/register') {
      const { name, email, domain } = JSON.parse(event.body || '{}');
      if (!name || !email || !domain) {
        return jsonResponse(400, { message: 'All fields are required' });
      }

      const data = readDatabase();
      data.registrations.push({ name, email, domain, id: Date.now() });

      let persisted = true;
      try {
        writeDatabase(data);
      } catch (writeError) {
        persisted = false;
        console.error(writeError);
      }

      return jsonResponse(200, {
        message: persisted ? 'Registration successful!' : 'Registration received (not persisted).'
      });
    }

    return jsonResponse(404, { message: 'Not Found' });
  } catch (error) {
    console.error(error);
    return jsonResponse(500, { message: 'Internal Server Error' });
  }
};
