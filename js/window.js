/**
 * Window Management Module
 * Controls window initialization, lifecycle (open, close, minimize, maximize),
 * active state styling, and z-index focus layering.
 */

import { makeDraggable } from './drag.js';

let activeWindowId = null;
let zIndexCounter = 10;
const windows = {};

export function registerWindow(id, element) {
  windows[id] = {
    element: element,
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    prevLeft: '10%',
    prevTop: '10%',
    prevWidth: '650px',
    prevHeight: '480px'
  };

  // Center window on initial registration
  centerWindow(element);

  // Bind draggable behavior to titlebar
  const titlebar = element.querySelector('.window-titlebar');
  if (titlebar) {
    makeDraggable(element, titlebar);
  }

  // Setup click-to-focus events
  element.addEventListener('mousedown', () => focusWindow(id));
  element.addEventListener('touchstart', () => focusWindow(id), { passive: true });
  element.addEventListener('focuswindow', () => focusWindow(id));

  // Connect window control buttons
  const closeBtn = element.querySelector('.btn-close');
  const minBtn = element.querySelector('.btn-minimize');
  const maxBtn = element.querySelector('.btn-maximize');

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeWindow(id);
    });
  }
  
  if (minBtn) {
    minBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      minimizeWindow(id);
    });
  }
  
  if (maxBtn) {
    maxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMaximizeWindow(id);
    });
  }
}

function centerWindow(element) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const taskbarHeight = 64;

  const widthVal = element.style.width || '650px';
  const heightVal = element.style.height || '480px';

  element.style.width = widthVal;
  element.style.height = heightVal;

  const rect = element.getBoundingClientRect();
  const elW = rect.width || 650;
  const elH = rect.height || 480;

  // Add random offset to prevent direct window overlaps
  const offset = 30;
  const randomX = Math.floor(Math.random() * offset * 2) - offset;
  const randomY = Math.floor(Math.random() * offset * 2) - offset;

  const left = Math.max(16, Math.floor((width - elW) / 2) + randomX);
  const top = Math.max(16, Math.floor((height - taskbarHeight - elH) / 2) + randomY);

  element.style.left = `${left}px`;
  element.style.top = `${top}px`;
}

export function openWindow(id) {
  const win = windows[id];
  if (!win) return;

  const el = win.element;
  el.classList.remove('hidden-element');

  // Trigger DOM paint before starting opening animation
  requestAnimationFrame(() => {
    el.classList.remove('window-close', 'window-minimized');
    el.classList.add('window-open');
    win.isOpen = true;
    win.isMinimized = false;
    focusWindow(id);
    dispatchWindowState(id);
  });
}

export function closeWindow(id) {
  const win = windows[id];
  if (!win) return;

  const el = win.element;
  el.classList.remove('window-open');
  el.classList.add('window-close');
  win.isOpen = false;

  // Hide element fully in DOM after scale-down transition ends
  setTimeout(() => {
    if (!win.isOpen) {
      el.classList.add('hidden-element');
    }
  }, 300);

  if (activeWindowId === id) {
    activeWindowId = null;
    selectNextActiveWindow();
  }

  dispatchWindowState(id);
}

export function minimizeWindow(id) {
  const win = windows[id];
  if (!win) return;

  const el = win.element;
  el.classList.remove('window-open');
  el.classList.add('window-minimized');
  win.isMinimized = true;

  el.classList.remove('active-window');

  if (activeWindowId === id) {
    activeWindowId = null;
    selectNextActiveWindow();
  }

  dispatchWindowState(id);
}

export function toggleMaximizeWindow(id) {
  const win = windows[id];
  if (!win) return;

  const el = win.element;
  const maxBtn = el.querySelector('.btn-maximize');

  if (!win.isMaximized) {
    // Cache current placement dimensions
    win.prevLeft = el.style.left;
    win.prevTop = el.style.top;
    win.prevWidth = el.style.width;
    win.prevHeight = el.style.height;

    // Expand styles to full viewport height (excluding taskbar)
    el.style.left = '0px';
    el.style.top = '0px';
    el.style.width = '100vw';
    el.style.height = 'calc(100vh - 64px)';

    el.classList.add('maximized');
    el.classList.remove('rounded-2xl');
    el.classList.add('rounded-none');
    el.dataset.maximized = "true";
    win.isMaximized = true;

    if (maxBtn) {
      maxBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-slate-800 dark:text-slate-200 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.656 48.656 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3M4.5 12a48.654 48.654 0 00.138 3.662 4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l-3 3m3-3l3 3" />
        </svg>
      `;
      maxBtn.setAttribute('title', 'Restore Down');
    }
  } else {
    // Restore to normal coordinates
    el.style.left = win.prevLeft;
    el.style.top = win.prevTop;
    el.style.width = win.prevWidth;
    el.style.height = win.prevHeight;

    el.classList.remove('maximized');
    el.classList.remove('rounded-none');
    el.classList.add('rounded-2xl');
    el.dataset.maximized = "false";
    win.isMaximized = false;

    if (maxBtn) {
      maxBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-slate-800 dark:text-slate-200 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
      `;
      maxBtn.setAttribute('title', 'Maximize');
    }
  }
}

export function focusWindow(id) {
  const win = windows[id];
  if (!win) return;

  if (activeWindowId === id && !win.isMinimized) return;

  // Unfocus current active window
  if (activeWindowId && windows[activeWindowId]) {
    windows[activeWindowId].element.classList.remove('active-window');
  }

  // Elevate selected window
  zIndexCounter += 1;
  win.element.style.zIndex = zIndexCounter;
  win.element.classList.add('active-window');
  activeWindowId = id;

  // Unminimize if click request occurs on taskbar while minimized
  if (win.isMinimized) {
    win.element.classList.remove('window-minimized');
    win.element.classList.add('window-open');
    win.isMinimized = false;
  }

  dispatchWindowState(id);
}

function selectNextActiveWindow() {
  let topWinId = null;
  let topZIndex = -1;

  for (const id in windows) {
    const win = windows[id];
    if (win.isOpen && !win.isMinimized) {
      const zIndex = parseInt(win.element.style.zIndex || '0', 10);
      if (zIndex > topZIndex) {
        topZIndex = zIndex;
        topWinId = id;
      }
    }
  }

  if (topWinId) {
    focusWindow(topWinId);
  }
}

function dispatchWindowState(id) {
  const win = windows[id];
  if (!win) return;

  const event = new CustomEvent('windowstatechange', {
    detail: {
      id: id,
      isOpen: win.isOpen,
      isMinimized: win.isMinimized,
      isActive: (activeWindowId === id)
    }
  });
  document.dispatchEvent(event);
}
