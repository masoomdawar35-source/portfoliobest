/**
 * Application Orchestrator Module
 * Coordinates custom cursor trailing, form submissions, system notifications,
 * and binds the OS modules together.
 */

import { initTheme, toggleTheme } from './theme.js';
import { initDesktop, closeStartMenu } from './desktop.js';
import { registerWindow, openWindow, closeWindow, minimizeWindow, focusWindow } from './window.js';

// Expose a small, intentional API on `window` so inline HTML handlers
// (onclick="window.openWindow('contact')") can reach the module internals.
window.openWindow = openWindow;
window.closeWindow = closeWindow;
window.minimizeWindow = minimizeWindow;
window.focusWindow = focusWindow;

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Themes and Desktops
  initTheme();
  initDesktop();

  // 2. Register all active GUI Window panels
  const guiWindows = document.querySelectorAll('.glass-window');
  guiWindows.forEach(win => {
    registerWindow(win.id, win);
  });

  // 3. Setup Custom Mouse Cursor
  initCustomCursor();

  // 4. Background kept intentionally simple/static (no particle animation)

  // 5. Connect UI Element Listeners
  const themeToggle = document.getElementById('theme-toggle-btn');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  // 6. Connect Forms and Action CTAs
  setupInteractiveHandlers();
});

/**
 * Creates custom cursor particles that track and morph over links/buttons
 */
function initCustomCursor() {
  const dot = document.querySelector('.custom-cursor-dot');
  const ring = document.querySelector('.custom-cursor-ring');

  if (!dot || !ring) return;

  // Deactivate custom cursor on touch viewports (mobiles/tablets)
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (isTouchDevice) {
    dot.style.display = 'none';
    ring.style.display = 'none';
    return;
  }

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Dot instantly snaps to position
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });

  // Smooth ring follow using linear interpolation
  function updateRing() {
    const dx = mouseX - ringX;
    const dy = mouseY - ringY;
    
    ringX += dx * 0.15;
    ringY += dy * 0.15;
    
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    
    requestAnimationFrame(updateRing);
  }
  updateRing();

  // Morph cursor styles during hover interaction
  const interactables = 'a, button, .desktop-icon-btn, .taskbar-app-btn, input, textarea, select, .window-titlebar, [role="button"]';
  
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactables)) {
      document.body.classList.add('cursor-hovering');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (!e.target.closest(interactables) || !e.relatedTarget) {
      document.body.classList.remove('cursor-hovering');
    }
  });

  document.addEventListener('mousedown', () => {
    document.body.classList.add('cursor-active');
  });

  document.addEventListener('mouseup', () => {
    document.body.classList.remove('cursor-active');
  });
}

/**
 * Handle form submissions and download resume click updates
 */
function setupInteractiveHandlers() {
  // Contact Form
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const nameInput = form.querySelector('#contact-name');
      const emailInput = form.querySelector('#contact-email');
      const msgInput = form.querySelector('#contact-message');
      
      const name = nameInput ? nameInput.value : '';
      const email = emailInput ? emailInput.value : '';
      const message = msgInput ? msgInput.value : '';

      if (!name || !email || !message) return;

      showNotification(
        'Message Dispatched Successfully',
        `Thanks for reaching out, ${name}! A mock dispatch has been logged, and I will reply at ${email} shortly.`
      );
      
      form.reset();
    });
  }

  // Resume Download Buttons
  const downloadBtns = document.querySelectorAll('.cv-download-btn');
  downloadBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showNotification(
        'Download Initiated',
        'Your PDF Resume (mock) is being packaged. Check your browser downloads shortly!'
      );
    });
  });
  
  // Start menu user button (About shortcut)
  const startProfileBtn = document.getElementById('start-profile-btn');
  if (startProfileBtn) {
    startProfileBtn.addEventListener('click', () => {
      const aboutWin = document.getElementById('about');
      if (aboutWin) {
        openWindow('about');
        closeStartMenu();
      }
    });
  }
}

/**
 * Spawns a floating system notification toast inside the desktop view
 */
export function showNotification(title, description) {
  const container = document.getElementById('notification-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'glass-panel p-4 rounded-xl shadow-2xl flex flex-col gap-1 max-w-[320px] transition-all duration-300 transform translate-y-10 opacity-0 border border-white/20 select-none';

  toast.innerHTML = `
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-2.5 h-2.5 rounded-full bg-violet-500 animate-ping"></div>
        <span class="font-bold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">System Notification</span>
      </div>
      <button class="text-slate-400 hover:text-slate-600 dark:hover:text-white text-base font-bold leading-none select-none hover:scale-[1.15] transition-transform duration-200 pointer-events-auto notif-close-btn" aria-label="Dismiss notification">&times;</button>
    </div>
    <h4 class="font-semibold text-xs text-slate-900 dark:text-slate-100 mt-1">${title}</h4>
    <p class="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">${description}</p>
  `;

  container.appendChild(toast);

  // Trigger entering animation
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-10', 'opacity-0');
  });

  const closeButton = toast.querySelector('.notif-close-btn');
  closeButton.addEventListener('click', () => {
    dismissToast(toast);
  });

  // Auto-dismiss after 6.5 seconds
  const autoDismissTimer = setTimeout(() => {
    dismissToast(toast);
  }, 6500);

  function dismissToast(el) {
    clearTimeout(autoDismissTimer);
    el.classList.add('translate-y-[-10px]', 'opacity-0', 'scale-95');
    setTimeout(() => {
      el.remove();
    }, 300);
  }
}
