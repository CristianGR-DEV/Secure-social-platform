(() => {
    const canvas = document.querySelector('[data-ascii-background]');
    if (!canvas) return;

    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return;

    const errorMode = canvas.dataset.asciiBackground === 'error';
    const panel = canvas.dataset.asciiBackground === 'friends' ? canvas.parentElement : null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const glyphs = errorMode ? ' .,:;+=*#@' : ' .:-=+*#@';
    const palette = ['#ac9bdb', '#8f83c8', '#586bd1', '#c3b1ed'];
    const cellWidth = errorMode ? 13 : 15;
    const cellHeight = errorMode ? 19 : 21;
    let width = 0;
    let height = 0;
    let columns = 0;
    let patternHeight = 0;
    let frame = 0;
    let lastFrame = 0;
    let dirty = true;

    // El lienzo solo ocupa la ventana. La cuadrícula usa coordenadas del documento.
    if (!panel) canvas.style.position = 'fixed';

    function invalidate() {
        dirty = true;
        if (!frame && !document.hidden && width && height) frame = requestAnimationFrame(draw);
    }

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        width = panel ? panel.clientWidth : document.documentElement.clientWidth;
        height = panel ? panel.clientHeight : window.innerHeight;
        patternHeight = panel ? height : Math.max(height, document.documentElement.scrollHeight);
        const pixelsWide = Math.round(width * ratio);
        const pixelsHigh = Math.round(height * ratio);
        if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
            canvas.width = pixelsWide;
            canvas.height = pixelsHigh;
        }
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        columns = Math.ceil(width / cellWidth);
        invalidate();
    }

    /* -------------------- Dibujo y animación -------------------- */

    function drawFrame(time) {
        context.clearRect(0, 0, width, height);
        context.font = '12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        context.textBaseline = 'middle';

        const offset = panel ? 0 : window.scrollY;
        const firstRow = Math.max(0, Math.floor((offset - 12) / cellHeight));
        const endRow = Math.min(Math.ceil(patternHeight / cellHeight), Math.ceil((offset + height + 12) / cellHeight));
        for (let row = firstRow; row < endRow; row += 1) {
            const y = row * cellHeight + 4;
            const ny = y / patternHeight;
            for (let column = 0; column < columns; column += 1) {
                const x = column * cellWidth + 3;
                const nx = x / Math.max(width, 1);
                const wave =
                    Math.sin(nx * 9 + ny * 3.2 - time) +
                    Math.cos(ny * 8 - nx * 4 + time * 0.72) +
                    Math.sin((nx + ny) * 12 + time * 0.46);
                const energy = (wave + 3) / 6;
                if (energy < (errorMode ? 0.4 : 0.48)) continue;

                const edge = errorMode
                    ? Math.min(1, 0.68 + Math.abs(nx - 0.5) * 0.5 + Math.abs(ny - 0.5) * 0.2)
                    : Math.min(1, 0.32 + Math.abs(nx - 0.5) * 1.1 + Math.abs(ny - 0.5) * 0.18);
                const alpha = errorMode
                    ? (0.07 + (energy - 0.4) * 0.34) * edge
                    : (0.09 + (energy - 0.48) * 0.34) * edge;
                const glyphIndex = Math.min(glyphs.length - 1, Math.floor(energy * glyphs.length));
                const colorIndex = Math.floor((nx * 2 + ny + energy) * palette.length) % palette.length;
                context.globalAlpha = alpha;
                context.fillStyle = palette[colorIndex];
                context.fillText(glyphs[glyphIndex], x, y - offset);
            }
        }
        context.globalAlpha = 1;
    }

    function draw(timestamp) {
        frame = 0;
        if (document.hidden || !width || !height) return;
        if (dirty || timestamp - lastFrame >= 42) {
            drawFrame(reducedMotion.matches ? 0 : timestamp * 0.00022);
            lastFrame = timestamp;
            dirty = false;
        }
        if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cancelAnimationFrame(frame);
            frame = 0;
        } else invalidate();
    });
    if (!panel) window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    new ResizeObserver(resize).observe(panel || document.body);
    reducedMotion.addEventListener('change', invalidate);
    resize();
})();
