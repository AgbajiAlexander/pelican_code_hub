async function loadCourses() {
  const response = await fetch('/api/courses', { credentials: 'include' });
  const data = await response.json();
  const container = document.getElementById('course-list');
  if (!response.ok) {
    container.innerHTML = '<p>Please sign in to access the learning portal.</p>';
    return;
  }

  container.innerHTML = data.courses.map((course) => `
    <article class="course-card">
      <span class="course-badge">${course.difficulty}</span>
      <h3>${course.title}</h3>
      <p>${course.tagline}</p>
      <ul>
        ${course.lessons.map((lesson) => `<li><a href="/lesson?lessonId=${lesson.id}">${lesson.title}</a></li>`).join('')}
      </ul>
      <a class="btn btn-secondary" href="/quiz?quizId=${course.quizId}">Take quiz</a>
    </article>
  `).join('');
}

loadCourses();
