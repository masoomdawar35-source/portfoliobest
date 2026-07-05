/**
 * Drag and Drop Module
 * Enables smooth window dragging with touch support and boundary collision checks
 */

export function makeDraggable(element, handle) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  
  handle.addEventListener('mousedown', dragMouseDown);
  handle.addEventListener('touchstart', dragTouchStart, { passive: false });

  function dragMouseDown(e) {
    // Do not drag if maximized
    if (element.classList.contains('maximized') || element.dataset.maximized === "true") return;
    
    // Ignore dragging if clicking inside control buttons or input elements
    if (e.target.closest('button') || e.target.closest('.no-drag') || e.target.closest('input') || e.target.closest('textarea')) {
      return;
    }
    
    e.preventDefault();
    
    // Trigger focus custom event to update z-index
    element.dispatchEvent(new CustomEvent('focuswindow'));
    
    // Get mouse cursor position at start
    pos3 = e.clientX;
    pos4 = e.clientY;
    
    document.addEventListener('mouseup', closeDragElement);
    document.addEventListener('mousemove', elementDrag);
    
    document.body.classList.add('cursor-active');
  }

  function dragTouchStart(e) {
    // Do not drag if maximized
    if (element.classList.contains('maximized') || element.dataset.maximized === "true") return;
    
    // Ignore dragging if clicking inside control buttons or input elements
    if (e.target.closest('button') || e.target.closest('.no-drag') || e.target.closest('input') || e.target.closest('textarea')) {
      return;
    }
    
    // Trigger focus custom event
    element.dispatchEvent(new CustomEvent('focuswindow'));
    
    const touch = e.touches[0];
    pos3 = touch.clientX;
    pos4 = touch.clientY;
    
    document.addEventListener('touchend', closeDragElement);
    document.addEventListener('touchmove', elementTouchDrag, { passive: false });
    
    document.body.classList.add('cursor-active');
  }

  function elementDrag(e) {
    e.preventDefault();
    calculateDrag(e.clientX, e.clientY);
  }

  function elementTouchDrag(e) {
    // Prevent default scroll behaviors
    e.preventDefault();
    const touch = e.touches[0];
    calculateDrag(touch.clientX, touch.clientY);
  }

  function calculateDrag(clientX, clientY) {
    // Calculate difference
    pos1 = pos3 - clientX;
    pos2 = pos4 - clientY;
    pos3 = clientX;
    pos4 = clientY;
    
    // Elements current offsets
    let newTop = element.offsetTop - pos2;
    let newLeft = element.offsetLeft - pos1;
    
    // Boundary checks: Keep at least a part of the window inside the viewport
    const taskbarHeight = 64; // Height of centered taskbar
    const minVisibleWidth = 80;
    const minVisibleHeight = 40; // Height of the titlebar
    
    const maxLeft = window.innerWidth - minVisibleWidth;
    const minLeft = -element.offsetWidth + minVisibleWidth;
    const maxTop = window.innerHeight - taskbarHeight - minVisibleHeight;
    const minTop = 0; // Do not drag higher than top screen boundary
    
    if (newLeft < minLeft) newLeft = minLeft;
    if (newLeft > maxLeft) newLeft = maxLeft;
    if (newTop < minTop) newTop = minTop;
    if (newTop > maxTop) newTop = maxTop;
    
    element.style.top = `${newTop}px`;
    element.style.left = `${newLeft}px`;
  }

  function closeDragElement() {
    document.removeEventListener('mouseup', closeDragElement);
    document.removeEventListener('mousemove', elementDrag);
    
    document.removeEventListener('touchend', closeDragElement);
    document.removeEventListener('touchmove', elementTouchDrag);
    
    document.body.classList.remove('cursor-active');
  }
}
