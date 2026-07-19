// ========== 工作经历S型流动页专属状态 ==========
let flowCurrentOffset = 0;
let flowTargetOffset = 0;
let flowImageObjects = [];

// ==================== 初始化流动页图片 ====================
function initFlowImages() {
    flowImageObjects = [];
    if (typeof FLOW_DATA === 'undefined') return;
    FLOW_DATA.forEach((item, i) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = item.src;
        flowImageObjects.push({
            id: i,
            img,
            loaded: false,
            title: item.title,
            subtitle: item.subtitle,
            randomOffsetX: random(-20, 20),
            randomOffsetY: random(-15, 15),
            randomScale: random(0.92, 1.08),
            randomRotate: random(-3, 3)
        });
        img.onload = () => { flowImageObjects[i].loaded = true; };
    });
}

// ==================== 工作经历S型流动页渲染 ====================
function renderFlowView() {
    const cfg = CONFIG.flow;
    const total = flowImageObjects.length;
    if (total === 0) return;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const itemGap = canvasHeight / cfg.visibleCount;

    for (let i = 0; i < total + cfg.visibleCount; i++) {
        const idx = i % total;
        const item = flowImageObjects[idx];
        if (!item.loaded) continue;

        // 核心：用 flowCurrentOffset 计算位置，和滚动变量对齐
        let baseY = i * itemGap + flowCurrentOffset;
        // 无限循环边界处理
        while (baseY < -itemGap * 2) baseY += total * itemGap;
        while (baseY > canvasHeight + itemGap * 2) baseY -= total * itemGap;

        const progress = baseY / canvasHeight;
        const scaleCurve = Math.sin(progress * Math.PI);
        const finalScale = (cfg.minScale + scaleCurve * (cfg.maxScale - cfg.minScale)) * item.randomScale;

        const sWaveX = Math.sin(progress * Math.PI * 2) * cfg.arcWidth;
        const diagonalX = progress * cfg.diagonalOffset;
        const baseX = canvasWidth / 2 + sWaveX + diagonalX + item.randomOffsetX;

        const imgWidth = cfg.baseWidth * finalScale;
        const imgHeight = cfg.baseHeight * finalScale;
        const finalX = baseX - imgWidth / 2;
        const finalY = baseY - imgHeight / 2 + item.randomOffsetY;

        const opacity = clamp(scaleCurve * 1.6, 0, 1);
        if (opacity <= 0.01) continue;

        // 绘制图片
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.translate(finalX + imgWidth / 2, finalY + imgHeight / 2);
        ctx.rotate((item.randomRotate * Math.PI) / 180);

        if (cfg.hasBorder) {
            const border = 4 * finalScale;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-imgWidth / 2 - border, -imgHeight / 2 - border, imgWidth + border * 2, imgHeight + border * 2);
        }
        ctx.drawImage(item.img, -imgWidth / 2, -imgHeight / 2, imgWidth, imgHeight);
        ctx.restore();

        // 左侧文字，textOffsetX控制左右位置
        const textX = finalX + cfg.textOffsetX * finalScale;
        const textY = finalY + imgHeight * 0.5;
        const titleSize = cfg.titleFontSize * finalScale;
        const subtitleSize = cfg.subtitleFontSize * finalScale;

        ctx.save();
        ctx.globalAlpha = opacity * 0.95;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        ctx.fillStyle = cfg.titleColor;
        ctx.font = `500 ${titleSize}px Inter, sans-serif`;
        ctx.fillText(item.title, textX, textY - subtitleSize / 2 - 3);

        ctx.fillStyle = cfg.subtitleColor;
        ctx.font = `${subtitleSize}px Inter, sans-serif`;
        ctx.fillText(item.subtitle, textX, textY + subtitleSize / 2 + 3);
        ctx.restore();
    }
}