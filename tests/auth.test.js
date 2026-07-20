const assert = require('assert');
const http = require('http');

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: 'localhost', port: 3000, path, method: options.method || 'GET', headers: options.headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null }));
    });
    req.on('error', reject);
    req.write(options.body || '');
    req.end();
  });
}

(async () => {
  const health = await request('/api/health');
  assert.strictEqual(health.status, 200);

  const register = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName: 'Test', lastName: 'User', email: 'testuser@example.com', password: 'StrongPass123!', confirmPassword: 'StrongPass123!' })
  });
  assert.strictEqual(register.status, 201);

  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'testuser@example.com', password: 'StrongPass123!' })
  });
  assert.strictEqual(login.status, 200);

  console.log('auth tests passed');
})();
