const form = document.getElementById('reset-form');
const message = document.getElementById('reset-message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const response = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: document.getElementById('token').value, password: document.getElementById('password').value })
  });
  const data = await response.json();
  message.textContent = response.ok ? 'Password updated successfully' : data.error || 'Unable to reset password';
});
