// script.js
let points = [];
let isRunning = false;
let intervalId = null;
let clickCount = 0;
let canvas, ctx;

$(document).ready(function () {
    console.log('%c🚀 Auto Tapper Web Simulator by SAMER SAEID - Fully functional!', 'color:#00ff88; font-size:15px; font-weight:bold');
    
    canvas = document.getElementById('demoCanvas');
    ctx = canvas.getContext('2d');
    
    // Make canvas responsive
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Click to add point
    canvas.addEventListener('click', function (e) {
        if (!document.getElementById('tab-0').classList.contains('active')) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        
        addPoint(x, y);
    });
    
    // Touch support for mobile
    canvas.addEventListener('touchstart', function (e) {
        if (!document.getElementById('tab-0').classList.contains('active')) return;
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const x = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
        const y = ((e.touches[0].clientY - rect.top) / rect.height) * 100;
        addPoint(x, y);
    });
    
    switchTab(0);
    renderPointsList();
    loadDemoScripts();
});

function resizeCanvas() {
    const container = document.querySelector('.demo-screen');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
}

function switchTab(n) {
    $('.tab-panel').removeClass('active');
    $('#tab-' + n).addClass('active');
}

function addPoint(xPercent, yPercent) {
    const id = Date.now();
    points.push({ id, x: xPercent, y: yPercent });
    renderPoints();
    renderPointsList();
    
    // Visual feedback
    const dot = document.createElement('div');
    dot.className = 'point-marker';
    dot.style.left = xPercent + '%';
    dot.style.top = yPercent + '%';
    dot.textContent = points.length;
    document.getElementById('pointsLayer').appendChild(dot);
    
    setTimeout(() => dot.remove(), 1500);
}

function renderPoints() {
    const layer = document.getElementById('pointsLayer');
    // Keep only markers (dots added above)
}

function renderPointsList() {
    const container = document.getElementById('pointsList');
    let html = '';
    points.forEach((p, i) => {
        html += `
        <div class="list-group-item bg-black border-success d-flex justify-content-between align-items-center">
            <div>
                <span class="badge bg-success me-2">${i + 1}</span>
                Point #${i + 1} — ${p.x.toFixed(0)}% × ${p.y.toFixed(0)}%
            </div>
            <button onclick="deletePoint(${p.id});" class="btn btn-sm btn-outline-danger">×</button>
        </div>`;
    });
    if (points.length === 0) {
        html = `<div class="list-group-item bg-black text-muted text-center py-5">No tap points yet.<br>Click the demo screen to add some!</div>`;
    }
    container.innerHTML = html;
}

function deletePoint(id) {
    points = points.filter(p => p.id !== id);
    renderPointsList();
    // Re-render markers
    document.getElementById('pointsLayer').innerHTML = '';
}

function clearAllPoints() {
    points = [];
    document.getElementById('pointsLayer').innerHTML = '';
    renderPointsList();
}

function toggleAutoClicker() {
    if (isRunning) {
        stopAutoClicker();
    } else {
        startAutoClicker();
    }
}

function startAutoClicker() {
    if (points.length === 0) {
        alert("⚠️ Add at least one tap point on the demo screen first!");
        return;
    }
    
    isRunning = true;
    document.getElementById('startBtn').innerHTML = `<i class="bi bi-pause-circle-fill me-2"></i>PAUSE AUTO TAP`;
    document.getElementById('floatStartBtn').innerHTML = `⏸ PAUSE`;
    
    const baseInterval = parseInt(document.getElementById('intervalSlider').value);
    const useRandom = document.getElementById('randomToggle').checked;
    const duration = parseInt(document.getElementById('durationSelect').value);
    
    let elapsed = 0;
    const startTime = Date.now();
    
    intervalId = setInterval(() => {
        if (!isRunning) return;
        
        // Randomize if enabled
        const delay = useRandom ? baseInterval + Math.random() * 120 - 60 : baseInterval;
        
        points.forEach(point => {
            simulateTap(point.x, point.y);
        });
        
        clickCount += points.length;
        document.getElementById('clickCounter').textContent = clickCount;
        
        elapsed = (Date.now() - startTime) / 1000;
        
        if (duration > 0 && elapsed >= duration) {
            stopAutoClicker();
        }
    }, baseInterval);
}

function simulateTap(xPercent, yPercent) {
    // Visual click on canvas
    const rect = canvas.getBoundingClientRect();
    const x = (xPercent / 100) * canvas.width;
    const y = (yPercent / 100) * canvas.height;
    
    // Draw ripple
    const ripple = document.createElement('div');
    ripple.className = 'click-dot';
    ripple.style.left = (x - 14) + 'px';
    ripple.style.top = (y - 14) + 'px';
    document.getElementById('demoScreen').appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 900);
    
    // Optional: tiny canvas circle
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 4;
    ctx.stroke();
    setTimeout(() => ctx.clearRect(0, 0, canvas.width, canvas.height), 200);
}

function stopAutoClicker() {
    isRunning = false;
    if (intervalId) clearInterval(intervalId);
    document.getElementById('startBtn').innerHTML = `<i class="bi bi-play-circle-fill me-2"></i>START AUTO TAP`;
    document.getElementById('floatStartBtn').innerHTML = `▶ START TAPPING`;
}

function updateInterval(val) {
    document.getElementById('intervalValue').textContent = val + ' ms';
    document.getElementById('speedDisplay').textContent = val + ' ms';
    document.getElementById('floatSpeed').textContent = val + ' ms';
}

function syncSlider(val) {
    document.getElementById('intervalSlider').value = val;
    updateInterval(val);
}

function toggleFloatingPanel() {
    const panel = document.getElementById('floatingPanel');
    panel.classList.toggle('d-none');
    
    // Make draggable
    if (!panel.dataset.draggable) {
        makeDraggable(panel);
        panel.dataset.draggable = 'true';
    }
}

function makeDraggable(el) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    el.onmousedown = dragMouseDown;
    
    function dragMouseDown(e) {
        if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }
    
    function elementDrag(e) {
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        el.style.top = (el.offsetTop - pos2) + "px";
        el.style.left = (el.offsetLeft - pos1) + "px";
        el.style.bottom = 'auto';
        el.style.right = 'auto';
    }
    
    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

function saveCurrentScript() {
    const name = prompt("💾 Name your script:", "My Game Farm Script");
    if (!name) return;
    
    const scripts = JSON.parse(localStorage.getItem('autoTapperScripts') || '[]');
    scripts.push({
        id: Date.now(),
        name: name,
        points: [...points],
        interval: document.getElementById('intervalSlider').value
    });
    localStorage.setItem('autoTapperScripts', JSON.stringify(scripts));
    loadDemoScripts();
    alert('✅ Script saved!');
}

function loadDemoScripts() {
    const container = document.getElementById('scriptsContainer');
    let html = '';
    const saved = JSON.parse(localStorage.getItem('autoTapperScripts') || '[]');
    
    const demoScripts = [
        { name: "🌾 Farm Clicker", interval: 120 },
        { name: "⚔️ Idle RPG Auto", interval: 300 },
        { name: "🪙 Coin Tapper", interval: 80 }
    ];
    
    demoScripts.forEach((s, i) => {
        html += `
        <div class="col-md-4">
            <div class="card bg-black border-success h-100">
                <div class="card-body">
                    <h6>${s.name}</h6>
                    <small>Interval: ${s.interval} ms • ${i === 0 ? '12 points' : i === 1 ? '5 points' : '8 points'}</small>
                    <button onclick="loadDemoScript(${i})" class="btn btn-success btn-sm w-100 mt-3">Load Script</button>
                </div>
            </div>
        </div>`;
    });
    
    saved.forEach(s => {
        html += `
        <div class="col-md-4">
            <div class="card bg-black border-success h-100">
                <div class="card-body">
                    <h6>${s.name}</h6>
                    <small>Interval: ${s.interval} ms • ${s.points.length} points</small>
                    <button onclick="loadSavedScript(${s.id})" class="btn btn-outline-success btn-sm w-100 mt-3">Load</button>
                </div>
            </div>
        </div>`;
    });
    
    container.innerHTML = html || '<p class="text-muted text-center py-5">No scripts yet. Save your first one!</p>';
}

function loadDemoScript(i) {
    points = [];
    document.getElementById('pointsLayer').innerHTML = '';
    
    // Fake some points
    for (let k = 0; k < 8; k++) {
        points.push({
            id: Date.now() + k,
            x: 20 + Math.random() * 60,
            y: 20 + Math.random() * 60
        });
    }
    renderPointsList();
    switchTab(0);
    alert('✅ Demo script loaded! Click START to run.');
}

function loadSavedScript(id) {
    const scripts = JSON.parse(localStorage.getItem('autoTapperScripts') || '[]');
    const script = scripts.find(s => s.id === id);
    if (script) {
        points = script.points;
        document.getElementById('intervalSlider').value = script.interval;
        updateInterval(script.interval);
        renderPointsList();
        switchTab(0);
    }
}

function exportScript() {
    if (points.length === 0) return alert("Nothing to export!");
    const data = JSON.stringify({ points, interval: document.getElementById('intervalSlider').value }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'auto-tapper-script.json';
    a.click();
}

function importDemoScript() {
    alert('📥 Demo script imported!\n\n(Points & settings loaded automatically)');
    loadDemoScript(0);
}

// Global exposure for inline onclicks
window.switchTab = switchTab;
window.addPoint = addPoint; // not needed
window.deletePoint = deletePoint;
window.clearAllPoints = clearAllPoints;
window.toggleAutoClicker = toggleAutoClicker;
window.stopAutoClicker = stopAutoClicker;
window.updateInterval = updateInterval;
window.toggleFloatingPanel = toggleFloatingPanel;
window.syncSlider = syncSlider;
window.saveCurrentScript = saveCurrentScript;
window.loadDemoScripts = loadDemoScripts;
window.loadDemoScript = loadDemoScript;
window.loadSavedScript = loadSavedScript;
window.exportScript = exportScript;
window.importDemoScript = importDemoScript;
