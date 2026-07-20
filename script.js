const courses = [
  {
    title: 'Scratch Adventure',
    badge: 'Beginner',
    description: 'Learn sequencing and logic through colorful sprite-based challenges.',
  },
  {
    title: 'HTML Hero',
    badge: 'Build First Page',
    description: 'Create your first web page with headings, lists, and simple structure.',
  },
  {
    title: 'JavaScript Ninja',
    badge: 'Interactive',
    description: 'Add buttons, animations, and mini-games to make your projects feel alive.',
  },
];

const testimonials = [
  {
    quote: 'My daughter asks to code before homework now. The lessons are fun and easy to follow.',
    name: 'Aisha, parent',
  },
  {
    quote: 'The badges and streaks kept my class engaged all week. It felt like a game.',
    name: 'Mr. Bello, teacher',
  },
  {
    quote: 'I made my own quiz app in one week. I am so proud of what I built!',
    name: 'Tomi, age 12',
  },
];

const courseGrid = document.getElementById('course-grid');
const testimonialGrid = document.getElementById('testimonial-grid');
const modal = document.getElementById('auth-modal');
const openAuthButtons = [document.getElementById('open-auth'), document.getElementById('open-auth-cta')];
const closeBtn = document.querySelector('.modal-close');
const tabs = document.querySelectorAll('.tab');
const form = document.getElementById('auth-form');
const formMessage = document.getElementById('form-message');
const menuToggle = document.querySelector('.menu-toggle');

function renderCards() {
  courseGrid.innerHTML = courses
    .map(
      (course) => `
        <article class="course-card">
          <span class="course-badge">${course.badge}</span>
          <h3>${course.title}</h3>
          <p>${course.description}</p>
        </article>
      `
    )
    .join('');

  testimonialGrid.innerHTML = testimonials
    .map(
      (item) => `
        <article class="testimonial-card">
          <p>“${item.quote}”</p>
          <strong>${item.name}</strong>
        </article>
      `
    )
    .join('');
}

function openModal() {
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  formMessage.textContent = '';
}

function switchTab(mode) {
  tabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.mode === mode));
}

renderCards();

openAuthButtons.forEach((button) => button.addEventListener('click', (event) => {
  event.preventDefault();
  openModal();
}));

closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeModal();
  }
});

tabs.forEach((tab) => {
  tab.addEventListener('click', () => switchTab(tab.dataset.mode));
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const mode = document.querySelector('.tab.active').dataset.mode;
  const confirmPassword = document.getElementById('confirm-password');

  if (mode === 'register' && confirmPassword.value.trim() === '') {
    formMessage.textContent = 'Please confirm your password to create an account.';
    return;
  }

  formMessage.textContent = `${mode === 'register' ? 'Account created' : 'Welcome back'}! Your adventure starts now.`;
});

menuToggle.addEventListener('click', () => {
  document.body.classList.toggle('menu-open');
  const expanded = document.body.classList.contains('menu-open');
  menuToggle.setAttribute('aria-expanded', String(expanded));
});
