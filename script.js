let currentMode = 'raster';
let currentColor = '#4f46e5';
let currentSize = 5;

const colorPicker = document.getElementById('colorPicker');
const sizeSlider = document.getElementById('sizeSlider');
const sizeValue = document.getElementById('sizeValue');
const statusBadge = document.getElementById('statusBadge');

colorPicker.addEventListener('input', (e) => currentColor = e.target.value);
sizeSlider.addEventListener('input', (e) => {
    currentSize = e.target.value;
    sizeValue.textContent = `${currentSize}px`;
});

const btnRasterMode = document.getElementById('btnRasterMode');
const btnVectorMode = document.getElementById('btnVectorMode');
const rasterTools = document.getElementById('rasterTools');
const vectorTools = document.getElementById('vectorTools');
const rasterCanvasEl = document.getElementById('rasterCanvas');
const vectorCanvasEl = document.getElementById('vectorCanvas');

function switchMode(mode) {
    currentMode = mode;
    if (mode === 'raster') {
        btnRasterMode.className = "flex-1 py-2 text-sm font-medium rounded-md bg-white shadow-sm text-indigo-600 transition-all";
        btnVectorMode.className = "flex-1 py-2 text-sm font-medium rounded-md text-slate-500 hover:text-slate-700 transition-all";
        rasterTools.classList.remove('hidden');
        vectorTools.classList.add('hidden');
        rasterCanvasEl.style.zIndex = '20';
        vectorCanvasEl.style.zIndex = '10';
        vectorCanvasEl.classList.add('hidden');
        statusBadge.textContent = "Активний режим: Растр";
    } else {
        btnVectorMode.className = "flex-1 py-2 text-sm font-medium rounded-md bg-white shadow-sm text-indigo-600 transition-all";
        btnRasterMode.className = "flex-1 py-2 text-sm font-medium rounded-md text-slate-500 hover:text-slate-700 transition-all";
        vectorTools.classList.remove('hidden');
        rasterTools.classList.add('hidden');
        
        vectorCanvasEl.style.zIndex = '20';
        rasterCanvasEl.style.zIndex = '10';
        vectorCanvasEl.classList.remove('hidden');
        statusBadge.textContent = "Активний режим: Вектор";
    }
}

btnRasterMode.addEventListener('click', () => switchMode('raster'));
btnVectorMode.addEventListener('click', () => switchMode('vector'));

const ctx = rasterCanvasEl.getContext('2d');
let isDrawing = false;
let currentRasterTool = 'brush';

function resizeCanvas() {
    const container = document.getElementById('canvasContainer');
    // Зберігаємо малюнок перед ресайзом
    const tempImageData = ctx.getImageData(0,0, rasterCanvasEl.width, rasterCanvasEl.height);
    
    rasterCanvasEl.width = container.clientWidth;
    rasterCanvasEl.height = container.clientHeight;
    
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rasterCanvasEl.width, rasterCanvasEl.height);
    ctx.putImageData(tempImageData, 0, 0);
}
window.addEventListener('resize', resizeCanvas);

setTimeout(() => {
    resizeCanvas();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rasterCanvasEl.width, rasterCanvasEl.height);
}, 100);

function startPosition(e) {
    if (currentMode !== 'raster') return;
    isDrawing = true;
    draw(e);
}

function endPosition() {
    if (currentMode !== 'raster') return;
    isDrawing = false;
    ctx.beginPath();
}

function draw(e) {
    if (!isDrawing || currentMode !== 'raster') return;

    const rect = rasterCanvasEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineWidth = currentSize;
    ctx.lineCap = 'round';

    if (currentRasterTool === 'eraser') {
        ctx.strokeStyle = '#ffffff';
    } else {
        ctx.strokeStyle = currentColor;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
}

rasterCanvasEl.addEventListener('mousedown', startPosition);
rasterCanvasEl.addEventListener('mouseup', endPosition);
rasterCanvasEl.addEventListener('mousemove', draw);
rasterCanvasEl.addEventListener('mouseout', endPosition);

const btnBrush = document.getElementById('btnBrush');
const btnEraser = document.getElementById('btnEraser');

function setRasterTool(tool) {
    currentRasterTool = tool;
    if (tool === 'brush') {
        btnBrush.className = "py-2 px-3 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg text-sm font-medium transition";
        btnEraser.className = "py-2 px-3 border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition";
    } else {
        btnEraser.className = "py-2 px-3 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg text-sm font-medium transition";
        btnBrush.className = "py-2 px-3 border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition";
    }
}

btnBrush.addEventListener('click', () => setRasterTool('brush'));
btnEraser.addEventListener('click', () => setRasterTool('eraser'));

document.getElementById('btnClear').addEventListener('click', () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rasterCanvasEl.width, rasterCanvasEl.height);
});

document.getElementById('btnSave').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'my_drawing.png';
    link.href = rasterCanvasEl.toDataURL('image/png');
    link.click();
});

let selectedShape = null;
let isDraggingShape = false;
let offset = { x: 0, y: 0 };
const btnDeleteShape = document.getElementById('btnDeleteShape');

function getRandomPosition(maxW, maxH) {
    return {
        x: Math.random() * (maxW - 100) + 50,
        y: Math.random() * (maxH - 100) + 50
    };
}

document.getElementById('btnAddRect').addEventListener('click', () => {
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    const pos = getRandomPosition(vectorCanvasEl.clientWidth, vectorCanvasEl.clientHeight);
    
    const size = currentSize * 10; // Масштабуємо розмір з повзунка для фігури
    
    rect.setAttribute('x', pos.x);
    rect.setAttribute('y', pos.y);
    rect.setAttribute('width', Math.max(50, size));
    rect.setAttribute('height', Math.max(50, size));
    rect.setAttribute('fill', currentColor);
    rect.setAttribute('class', 'cursor-move transition-colors duration-200');
    
    vectorCanvasEl.appendChild(rect);
});

document.getElementById('btnAddCircle').addEventListener('click', () => {
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    const pos = getRandomPosition(vectorCanvasEl.clientWidth, vectorCanvasEl.clientHeight);
    
    const radius = Math.max(25, currentSize * 5);
    
    circle.setAttribute('cx', pos.x);
    circle.setAttribute('cy', pos.y);
    circle.setAttribute('r', radius);
    circle.setAttribute('fill', currentColor);
    circle.setAttribute('class', 'cursor-move transition-colors duration-200');
    
    vectorCanvasEl.appendChild(circle);
});

vectorCanvasEl.addEventListener('mousedown', (e) => {
    if (e.target === vectorCanvasEl) {
        // Клік по фону - знімаємо виділення
        clearSelection();
        return;
    }

    if (e.target.tagName === 'rect' || e.target.tagName === 'circle') {
        selectShape(e.target);
        isDraggingShape = true;
        
        const svgRect = vectorCanvasEl.getBoundingClientRect();
        const mouseX = e.clientX - svgRect.left;
        const mouseY = e.clientY - svgRect.top;

        if (e.target.tagName === 'rect') {
            offset.x = mouseX - parseFloat(e.target.getAttribute('x'));
            offset.y = mouseY - parseFloat(e.target.getAttribute('y'));
        } else if (e.target.tagName === 'circle') {
            offset.x = mouseX - parseFloat(e.target.getAttribute('cx'));
            offset.y = mouseY - parseFloat(e.target.getAttribute('cy'));
        }
    }
});

vectorCanvasEl.addEventListener('mousemove', (e) => {
    if (!isDraggingShape || !selectedShape) return;
    
    const svgRect = vectorCanvasEl.getBoundingClientRect();
    const mouseX = e.clientX - svgRect.left;
    const mouseY = e.clientY - svgRect.top;

    if (selectedShape.tagName === 'rect') {
        selectedShape.setAttribute('x', mouseX - offset.x);
        selectedShape.setAttribute('y', mouseY - offset.y);
    } else if (selectedShape.tagName === 'circle') {
        selectedShape.setAttribute('cx', mouseX - offset.x);
        selectedShape.setAttribute('cy', mouseY - offset.y);
    }
});

window.addEventListener('mouseup', () => {
    isDraggingShape = false;
});

function selectShape(shape) {
    clearSelection();
    selectedShape = shape;
    selectedShape.classList.add('selected-shape');
    btnDeleteShape.removeAttribute('disabled');
    
    selectedShape.setAttribute('fill', currentColor);
}

function clearSelection() {
    if (selectedShape) {
        selectedShape.classList.remove('selected-shape');
        selectedShape = null;
    }
    btnDeleteShape.setAttribute('disabled', 'true');
}

btnDeleteShape.addEventListener('click', () => {
    if (selectedShape) {
        vectorCanvasEl.removeChild(selectedShape);
        clearSelection();
    }
});

colorPicker.addEventListener('input', (e) => {
    if (currentMode === 'vector' && selectedShape) {
        selectedShape.setAttribute('fill', e.target.value);
    }
});