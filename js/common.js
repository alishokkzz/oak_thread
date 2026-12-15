const burgerBtn = document.querySelector('.burger-btn');
const navMenu   = document.querySelector('.nav-menu');

if (burgerBtn && navMenu) {
  burgerBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('nav-menu--open');
    burgerBtn.classList.toggle('burger-btn--open', isOpen);
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navMenu.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('nav-menu--open');
      burgerBtn.classList.remove('burger-btn--open');
      burgerBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

const themeToggle = document.getElementById('theme-toggle');

if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark-theme');
}

if (themeToggle) {
  updateThemeButton();

  themeToggle.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeButton();
  });
}

function updateThemeButton() {
  if (!themeToggle) return;
  const isDark = document.body.classList.contains('dark-theme');
  themeToggle.textContent = isDark ? '☀ Light' : '☾ Dark';
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
}

const backToTopBtn = document.getElementById('back-to-top');

if (backToTopBtn) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopBtn.classList.remove('back-top--hidden');
    } else {
      backToTopBtn.classList.add('back-top--hidden');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
