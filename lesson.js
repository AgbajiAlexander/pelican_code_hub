const params = new URLSearchParams(window.location.search);
const lessonId = params.get('lessonId');

async function loadLesson() {
  const response = await fetch(`/api/lessons/${lessonId}`, { credentials: 'include' });
  const data = await response.json();
  const container = document.getElementById('lesson-content');
  if (!response.ok) {
    container.innerHTML = '<p>Unable to load lesson.</p>';
    return;
  }

  container.innerHTML = `
    <p class="eyebrow">${data.lesson.courseTitle}</p>
    <h2>${data.lesson.title}</h2>
    <p>${data.lesson.content}</p>
    <h3>Learning objectives</h3>
    <ul>${data.lesson.objectives.map((objective) => `<li>${objective}</li>`).join('')}</ul>
    <h3>Try this</h3>
    <pre>${data.lesson.codeChallenge}</pre>
  `;
}

loadLesson();

document.getElementById('mark-complete').addEventListener('click', async () => {
  await fetch(`/api/lessons/${lessonId}/progress`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed: true }),
  });
  alert('Lesson marked complete');
});
