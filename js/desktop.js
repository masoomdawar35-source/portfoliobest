/**
 * Desktop UI Management Module
 * Manages desktop shortcuts, taskbar application states, clock, and start menu behavior.
 */

import { openWindow, minimizeWindow, focusWindow } from './window.js';

export function initDesktop() {
  initClock();
  initStartMenu();
  initDesktopIcons();
  initTaskbarAppList();
  initKeyboardShortcuts();

  // Listen to window state update triggers
  document.addEventListener('windowstatechange', handleWindowStateChange);
}

/**
 * Keyboard accessibility: Escape closes the Start Menu (or minimizes the
 * currently focused window if the Start Menu is already closed).
 */
function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;

    const startMenu = document.getElementById('start-menu');
    if (startMenu && !startMenu.classList.contains('hidden-element')) {
      closeStartMenu();
      return;
    }

    const activeWindow = document.querySelector('.glass-window.active-window');
    if (activeWindow) {
      minimizeWindow(activeWindow.id);
    }
  });
}

function initClock() {
  const clockEl = document.getElementById('systray-clock');
  const dateEl = document.getElementById('systray-date');

  function updateTime() {
    const now = new Date();
    
    // Formatting time (e.g. 5:53 PM)
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 hours should be 12
    
    if (clockEl) {
      clockEl.textContent = `${hours}:${minutes} ${ampm}`;
    }

    // Formatting date (e.g. Jun 29)
    if (dateEl) {
      const options = { month: 'short', day: 'numeric', weekday: 'short' };
      dateEl.textContent = now.toLocaleDateString('en-US', options);
    }
  }

  updateTime();
  setInterval(updateTime, 1000);
}

function initStartMenu() {
  const startBtn = document.getElementById('start-btn');
  const startMenu = document.getElementById('start-menu');

  if (!startBtn || !startMenu) return;

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = startMenu.classList.contains('hidden-element');
    
    if (isHidden) {
      startMenu.classList.remove('hidden-element');
      // Trigger browser paint before running slide up
      requestAnimationFrame(() => {
        startMenu.style.transform = 'translate(-50%, 0px) scale(1)';
        startMenu.style.opacity = '1';
      });
      startBtn.classList.add('bg-white/10', 'dark:bg-white/10');
      startBtn.setAttribute('aria-expanded', 'true');
    } else {
      closeStartMenu();
    }
  });

  // Close start menu when clicking on the desktop wallpaper
  document.addEventListener('click', (e) => {
    if (!startMenu.classList.contains('hidden-element') && 
        !startMenu.contains(e.target) && 
        e.target !== startBtn) {
      closeStartMenu();
    }
  });
  
  // Wire up start menu pinned application shortcuts
  const startShortcuts = startMenu.querySelectorAll('.start-menu-shortcut');
  startShortcuts.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const appId = btn.dataset.app;
      if (appId) {
        openWindow(appId);
        closeStartMenu();
      }
    });
  });
}

export function closeStartMenu() {
  const startMenu = document.getElementById('start-menu');
  const startBtn = document.getElementById('start-btn');
  if (!startMenu || startMenu.classList.contains('hidden-element')) return;

  startMenu.style.transform = 'translate(-50%, 20px) scale(0.96)';
  startMenu.style.opacity = '0';
  startBtn.classList.remove('bg-white/10', 'dark:bg-white/10');
  startBtn.setAttribute('aria-expanded', 'false');

  setTimeout(() => {
    startMenu.classList.add('hidden-element');
  }, 250);
}

function initDesktopIcons() {
  const icons = document.querySelectorAll('.desktop-icon-btn');
  const wallpaper = document.getElementById('desktop-wallpaper');

  icons.forEach(icon => {
    const appId = icon.dataset.app;

    // Double-click to open application window
    icon.addEventListener('dblclick', (e) => {
      openWindow(appId);
    });

    // Tap or Single-click triggers visual highlight selection
    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      
      // Clear previous selections
      icons.forEach(i => i.classList.remove('bg-white/10', 'border-white/10', 'ring-1', 'ring-white/10', 'dark:bg-white/5'));
      
      // Select current
      icon.classList.add('bg-white/10', 'border-white/10', 'ring-1', 'ring-white/10', 'dark:bg-white/5');

      // Mobile touch optimization: single tap launches app immediately
      const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
      if (isTouchDevice) {
        openWindow(appId);
      }
    });
  });

  // Reset desktop highlight when clicking the background wallpaper
  if (wallpaper) {
    wallpaper.addEventListener('click', () => {
      icons.forEach(i => i.classList.remove('bg-white/10', 'border-white/10', 'ring-1', 'ring-white/10', 'dark:bg-white/5'));
    });
  }
}

function initTaskbarAppList() {
  const taskbarIcons = document.querySelectorAll('.taskbar-app-btn');

  taskbarIcons.forEach(btn => {
    const appId = btn.dataset.app;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      
      const isOpen = btn.dataset.open === 'true';
      const isActive = btn.dataset.active === 'true';

      if (!isOpen) {
        openWindow(appId);
      } else if (isActive) {
        minimizeWindow(appId);
      } else {
        focusWindow(appId);
      }
    });
  });
}

function handleWindowStateChange(e) {
  const { id, isOpen, isMinimized, isActive } = e.detail;

  // Update taskbar app button styles
  const btn = document.querySelector(`.taskbar-app-btn[data-app="${id}"]`);
  if (!btn) return;

  btn.dataset.open = isOpen ? 'true' : 'false';
  btn.dataset.active = isActive ? 'true' : 'false';

  const indicator = btn.querySelector('.taskbar-app-indicator');

  if (isOpen) {
    btn.classList.add('taskbar-item-open');
    if (isActive) {
      btn.classList.add('bg-white/10', 'dark:bg-white/5', 'shadow-sm');
      btn.classList.remove('opacity-60');
      if (indicator) {
        indicator.className = 'taskbar-app-indicator absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 rounded-full bg-violet-500 w-4 transition-all duration-300';
      }
    } else {
      btn.classList.remove('bg-white/10', 'dark:bg-white/5', 'shadow-sm');
      btn.classList.add('opacity-60');
      if (indicator) {
        indicator.className = 'taskbar-app-indicator absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 rounded-full bg-slate-400 w-1.5 transition-all duration-300';
      }
    }
  } else {
    // Closed state
    btn.classList.remove('bg-white/10', 'dark:bg-white/5', 'shadow-sm', 'taskbar-item-open');
    btn.classList.add('opacity-60');
    if (indicator) {
      indicator.className = 'taskbar-app-indicator absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 rounded-full bg-transparent w-0 transition-all duration-300';
    }
  }
}
