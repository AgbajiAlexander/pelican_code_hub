const params = new URLSearchParams(window.location.search);
const quizId = params.get('quizId');

async function loadQuiz() {
  const response = await fetch(`/api/quizzes/${quizId}`, { credentials: 'include' });
  const data = await response.json();
  const container = document.getElementById('quiz-content');
  if (!response.ok) {
    container.innerHTML = '<p>Unable to load quiz.</p>';
    return;
  }

  container.innerHTML = `
    <h2>${data.quiz.title}</h2>
    <form id="quiz-form">
      ${data.quiz.questions.map((question, index) => `
        <div class="question-card">
          <p>${index + 1}. ${question.prompt}</p>
          <select name="answer-${index}">
            ${question.choices.map((choice) => `<option value="${choice}">${choice}</option>`).join('')}
          </select>
        </div>
      `).join('')}
      <button class="btn btn-primary" type="submit">Submit quiz</button>
    </form>
    <p id="quiz-result"></p>
  `;

  document.getElementById('quiz-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const answers = Array.from(formData.values());
    const submitResponse = await fetch(`/api/quizzes/${quizId}/submit`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    });
    const result = await submitResponse.json();
    document.getElementById('quiz-result').textContent = `Score: ${result.score}/${result.total}`;
  });
}

loadQuiz();
