// Object to store animation frame IDs so we can cancel them to prevent overlapping loops
const animationFrames = {};

function showModule(id, btn) {
    // 1. UI Switching
    document.querySelectorAll('.module-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById(id).classList.add('active');
    btn.classList.add('active');
    
    // 2. Update Title
    const titles = {
        'details': 'PATIENT DETAILS',
        'vitals': 'LIVE VITALS MONITOR',
        'history': 'DETAILED MEDICAL HISTORY'
    };
    document.getElementById('module-title').innerText = titles[id];

    // 3. Logic for Vitals Module
    if(id === 'vitals') {
        // Delay slightly to ensure DOM is rendered before canvas context is grabbed
        setTimeout(() => {
            initVitals();
        }, 50);
    } else {
        // Optional: Stop animations to save resources when not looking at Vitals
        stopAllAnimations();
    }
}

function initVitals() {
    startECG('bpCanvas', '#4ade80');
    startECG('hrCanvas', '#f87171');
    startECG('tempCanvas', '#fb923c');
    startECG('spo2Canvas', '#22d3ee');
}

function stopAllAnimations() {
    Object.keys(animationFrames).forEach(key => {
        cancelAnimationFrame(animationFrames[key]);
        animationFrames[key] = null;
    });
}

function startECG(canvasId, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Resize handling to keep lines sharp
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let x = 0;
    const midY = canvas.height / 2;
    const speed = 2.0;

    // Prevent duplicate loops: cancel existing animation for this canvas
    if (animationFrames[canvasId]) {
        cancelAnimationFrame(animationFrames[canvasId]);
    }

    function animate() {
        // Scanning Eraser (clears a small section ahead of the drawing point)
        ctx.clearRect(x, 0, 10, canvas.height);

        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        
        // Neon Glow Effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = color;

        ctx.moveTo(x, midY);

        let y = midY;
        // Mock ECG Math (modulo based position)
        const pos = x % 130; 
        
        // P-Q-R-S-T Waveform logic
        if (pos > 30 && pos < 36) y -= 4;        // P wave
        if (pos > 42 && pos < 44) y += 8;        // Q wave
        if (pos > 44 && pos < 47) y -= 50;       // R wave (spike)
        if (pos > 47 && pos < 50) y += 15;       // S wave
        if (pos > 65 && pos < 78) y -= 6;        // T wave

        ctx.lineTo(x + speed, y);
        ctx.stroke();

        x += speed;
        if (x > canvas.width) {
            x = 0;
            // When wrapping around, ensure we don't have artifacts
            ctx.moveTo(0, midY);
        }

        // Store the ID so we can cancel it later
        animationFrames[canvasId] = requestAnimationFrame(animate);
    }

    // Start loop
    animate();
}