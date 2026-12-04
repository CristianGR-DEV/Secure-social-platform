// La zona de lectura es fija; solo gira la ventana que contiene.
const stage = document.querySelector('.hero-art');
const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let frame = 0;
let pointerX = 0;
let pointerY = 0;

function tiltWindow() {
    frame = 0;
    const rect = stage.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (pointerX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (pointerY - rect.top) / rect.height));
    stage.style.setProperty('--demo-rx', (0.5 - y) * 12 + 'deg');
    stage.style.setProperty('--demo-ry', (x - 0.5) * 14 + 'deg');
    stage.style.setProperty('--demo-x', x * 100 + '%');
    stage.style.setProperty('--demo-y', y * 100 + '%');
    stage.setAttribute('data-tilting', '');
}

function trackPointer(event) {
    if (!motion.matches || event.pointerType !== 'mouse') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!frame) frame = requestAnimationFrame(tiltWindow);
}

function resetTilt() {
    cancelAnimationFrame(frame);
    frame = 0;
    stage.removeAttribute('data-tilting');
    for (const property of ['--demo-rx', '--demo-ry', '--demo-x', '--demo-y']) {
        stage.style.removeProperty(property);
    }
}

stage.addEventListener('pointermove', trackPointer);
stage.addEventListener('pointerleave', resetTilt);
stage.addEventListener('pointercancel', resetTilt);
motion.addEventListener('change', resetTilt);
window.addEventListener('blur', resetTilt);
