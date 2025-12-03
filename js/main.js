// DOM Elements
const desktopIcons = document.querySelectorAll('.icon');
const dockItems = document.querySelectorAll('.dock-item');
const windows = document.querySelectorAll('.window');
const closeButtons = document.querySelectorAll('.close');
const minimizeButtons = document.querySelectorAll('.minimize');
const maximizeButtons = document.querySelectorAll('.maximize');

let zIndexCounter = 10;

// Open Window Function
function openWindow(windowId) {
    const windowEl = document.getElementById(`window-${windowId}`);
    if (windowEl) {
        windowEl.classList.add('active');
        bringToFront(windowEl);
    }
}

// Close Window Function
function closeWindow(windowEl) {
    windowEl.classList.remove('active');
}

// Bring Window to Front
function bringToFront(windowEl) {
    zIndexCounter++;
    windowEl.style.zIndex = zIndexCounter;
}

// Event Listeners for Icons
desktopIcons.forEach(icon => {
    icon.addEventListener('click', () => {
        const windowId = icon.getAttribute('data-window');
        openWindow(windowId);
    });
});

// Event Listeners for Dock Items
dockItems.forEach(item => {
    item.addEventListener('click', () => {
        const windowId = item.getAttribute('data-window');
        openWindow(windowId);
    });
});

// Event Listeners for Window Controls
closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const windowEl = e.target.closest('.window');
        closeWindow(windowEl);
    });
});

// Minimize (Just closes for now, could be enhanced)
minimizeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const windowEl = e.target.closest('.window');
        closeWindow(windowEl);
    });
});

// Maximize (Toggle full screen within desktop)
maximizeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const windowEl = e.target.closest('.window');
        if (windowEl.style.width === '100%') {
            // Restore
            windowEl.style.width = '';
            windowEl.style.height = '';
            windowEl.style.top = '50%';
            windowEl.style.left = '50%';
            windowEl.style.transform = 'translate(-50%, -50%)';
        } else {
            // Maximize
            windowEl.style.width = '100%';
            windowEl.style.height = 'calc(100% - 80px)'; // Leave space for dock
            windowEl.style.top = '0';
            windowEl.style.left = '0';
            windowEl.style.transform = 'none';
        }
    });
});

// Window Dragging Logic
windows.forEach(windowEl => {
    const titleBar = windowEl.querySelector('.title-bar');

    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    windowEl.addEventListener('mousedown', () => {
        bringToFront(windowEl);
    });

    titleBar.addEventListener('mousedown', (e) => {
        isDragging = true;
        windowEl.classList.add('dragging');

        // Get mouse start position
        startX = e.clientX;
        startY = e.clientY;

        // Get element current position
        const rect = windowEl.getBoundingClientRect();
        initialLeft = rect.left;
        initialTop = rect.top;

        // Remove transform centering to allow absolute positioning
        // We need to calculate the current visual position and set it as top/left
        // then remove the transform
        if (windowEl.style.transform.includes('translate')) {
            windowEl.style.left = initialLeft + 'px';
            windowEl.style.top = initialTop + 'px';
            windowEl.style.transform = 'none';
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        windowEl.style.left = `${initialLeft + dx}px`;
        windowEl.style.top = `${initialTop + dy}px`;
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        windowEl.classList.remove('dragging');
    });
});

// Resume Download Logic
const downloadBtn = document.querySelector('.download-btn');
if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
        alert("Resume download started... (This is a demo)");
        // In a real scenario: window.location.href = 'path/to/resume.pdf';
    });
}
