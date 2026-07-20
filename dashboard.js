async function loadDashboard() {
  const response = await fetch('/api/dashboard', { credentials: 'include' });
  if (!response.ok) {
    window.location.href = '/login';
    return;
  }

  const data = await response.json();
  const dashboard = data.dashboard;
  document.getElementById('welcome-heading').textContent = `Hello, your progress is growing!`;
  document.getElementById('dashboard-summary').textContent = `${dashboard.completedLessons} lessons completed and ${dashboard.streak} day streak.`;

  const stats = document.getElementById('dashboard-stats');
  stats.innerHTML = `
    <div class="preview-stats">
      <div><strong>${dashboard.completedLessons}</strong><span>Lessons</span></div>
      <div><strong>${dashboard.streak}</strong><span>Streak</span></div>
      <div><strong>${dashboard.xp}</strong><span>XP</span></div>
    </div>
    <div class="feature-list">
      <article><h3>Badges</h3><p>${dashboard.badges.join(', ')}</p></article>
      <article><h3>Recent quiz results</h3><p>${dashboard.quizResults.length ? dashboard.quizResults.map((result) => `${result.quizId}: ${result.score}/${result.total}`).join(' • ') : 'No quizzes taken yet'}</p></article>
    </div>
  `;
}

loadDashboard();

document.getElementById('logout-btn').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  window.location.href = '/';
});
