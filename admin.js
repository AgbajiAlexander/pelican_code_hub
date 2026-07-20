const form = document.getElementById('admin-form');
const message = document.getElementById('admin-message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = {
    slug: document.getElementById('slug').value,
    title: document.getElementById('title').value,
    tagline: document.getElementById('tagline').value,
    difficulty: document.getElementById('difficulty').value,
    quizId: document.getElementById('quizId').value,
    lessons: []
  };

  const response = await fetch('/api/admin/courses', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await response.json();
  message.textContent = response.ok ? 'Course created' : data.error || 'Unable to create course';
});
