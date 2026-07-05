/**
 * Theme Management Module
 * Manages Dark Mode and Light Mode with smooth transitions
 */

export function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark'; // Default to premium dark mode
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  updateThemeIcon(savedTheme);
}

export function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  const currentTheme = isDark ? 'dark' : 'light';
  localStorage.setItem('theme', currentTheme);
  updateThemeIcon(currentTheme);
}

function updateThemeIcon(theme) {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (!toggleBtn) return;
  
  if (theme === 'dark') {
    // Sun icon for switching to light mode
    toggleBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-400 transition-transform duration-500 hover:rotate-90 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
      </svg>
    `;
    toggleBtn.setAttribute('title', 'Switch to Light Mode');
  } else {
    // Moon icon for switching to dark mode
    toggleBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-700 dark:text-slate-300 transition-transform duration-500 hover:-rotate-12 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
      </svg>
    `;
    toggleBtn.setAttribute('title', 'Switch to Dark Mode');
  }
}
