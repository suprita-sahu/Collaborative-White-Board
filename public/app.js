const socket = io();
const canvas = document.getElementById('whiteboard');
const ctx = canvas.getContext('2d');

const colorPicker = document.getElementById('colorPicker');
const sizeSlider = document.getElementById('sizeSlider');
const clearBtn = document.getElementById('clearBtn');

// Global drawing state
let drawing = false;
let current = { color: '#000000', size: 5, x: 0, y: 0 };

// Resize canvas dynamically to match browser window
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- Drawing Event Handlers ---

function onMouseDown(e) {
    drawing = true;
    current.x = e.clientX;
    current.y = e.clientY;
}

function onMouseMove(e) {
    if (!drawing) return;
    
    const drawData = {
        x0: current.x,
        y0: current.y,
        x1: e.clientX,
        y1: e.clientY,
        color: colorPicker.value,
        size: sizeSlider.value
    };

    // Draw locally
    drawLine(drawData.x0, drawData.y0, drawData.x1, drawData.y1, drawData.color, drawData.size);
    
    // Emit drawing action to server
    socket.emit('drawing', drawData);

    current.x = e.clientX;
    current.y = e.clientY;
}

function onMouseUp(e) {
    if (!drawing) return;
    drawing = false;
}

// Draw line execution on canvas
function drawLine(x0, y0, x1, y1, color, size) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.closePath();
}

// --- Event Listeners ---

canvas.addEventListener('mousedown', onMouseDown);
canvas.addEventListener('mouseup', onMouseUp);
canvas.addEventListener('mouseout', onMouseUp);
canvas.addEventListener('mousemove', onMouseMove);

// Touch Support for Mobile Devices
canvas.addEventListener('touchstart', (e) => onMouseDown(e.touches[0]), { passive: true });
canvas.addEventListener('touchend', (e) => onMouseUp(e.changedTouches[0]), { passive: true });
canvas.addEventListener('touchmove', (e) => onMouseMove(e.touches[0]), { passive: true });

// Clear Canvas Actions
clearBtn.addEventListener('click', () => {
    socket.emit('clear');
});

// --- Socket.IO Inbound Event Handlers ---

// Receive real-time drawing data from other users
socket.on('drawing', (data) => {
    drawLine(data.x0, data.y0, data.x1, data.y1, data.color, data.size);
});

// Receive clear board event from server
socket.on('clear', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});