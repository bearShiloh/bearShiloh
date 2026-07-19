// ========== 画廊视图专属状态 ==========
let galleryCurrentOffset = 0;
let galleryTargetOffset = 0;
let galleryLastWheelTime = 0;
let galleryIsSnapping = false;
let gallerySnapCompleted = false;
let gallerySnapTimer = 0;

// ==================== 生成蛇形画廊路径（所有行统一向上凹弧度） ====================
function generateGalleryPath() {
    const cfg = CONFIG.gallery;
    galleryPathPoints = [];
    let currentX = cfg.startX;
    let currentY = cfg.startY;

    for (let row = 0; row < cfg.rows; row++) {
        const isEvenRow = row % 2 === 0;
        const rowPoints = [];

        for (let col = 0; col < cfg.colsPerRow; col++) {
            const wRand = 1 + random(-cfg.sizeRandom, cfg.sizeRandom);
            const hRand = 1 + random(-cfg.sizeRandom, cfg.sizeRandom);
            const width = cfg.thumbBaseWidth * wRand;
            const height = cfg.thumbHeightMin * hRand + random(0, cfg.thumbHeightMax - cfg.thumbHeightMin);

            // 正弦曲线计算弧度偏移：所有行统一向上凹（中间低、两边高，凹面朝上）
            const arcRatio = col / (cfg.colsPerRow - 1);
            const arcOffsetY = Math.sin(arcRatio * Math.PI) * cfg.arcHeight;
            // 去掉奇偶行反向，所有行弧度方向完全一致
            const rowArcY = -arcOffsetY;

            rowPoints.push({
                x: currentX + random(-cfg.staggerX, cfg.staggerX),
                y: currentY + rowArcY + random(-cfg.staggerY, cfg.staggerY),
                width, height, row, col
            });
            currentX += cfg.gapX;
        }

        if (!isEvenRow) rowPoints.reverse();
        galleryPathPoints.push(...rowPoints);
        currentX = isEvenRow ? cfg.startX + 55 : cfg.startX;
        currentY += cfg.gapY;
    }
    galleryPathLength = galleryPathPoints.length;
}

// ==================== 画廊视图：图片状态计算（完全保留原有逻辑） ====================
function getGalleryState(index, offset) {
    const cfg = CONFIG.gallery;
    const pos = index - offset;
    const trans = cfg.transitionLength;

    let leftHide = 1, rightHide = 1;
    if (galleryIsSnapping && !isViewTransitioning) {
        const leftP = clamp(gallerySnapTimer / cfg.leftSnapHideDuration, 0, 1);
        const rightP = clamp(gallerySnapTimer / cfg.snapHideDuration, 0, 1);
        leftHide = 1 - easeOutCubic(leftP);
        rightHide = 1 - easeInQuad(rightP);
    }
    if (gallerySnapCompleted && !isViewTransitioning) {
        if (pos < -0.05 || pos > galleryPathLength + 0.08) {
            return { x: 0, y: 0, width: 0, height: 0, opacity: 0, isFeatured: false, shadowBlur: 0 };
        }
    }

    const featuredX = canvasWidth - cfg.featuredWidth - cfg.featuredOffsetRight;
    const featuredY = canvasHeight - cfg.featuredHeight - cfg.featuredOffsetBottom;

    if (pos < 0) {
        const first = galleryPathPoints[0];
        const t = Math.abs(pos) / trans;
        return {
            x: first.x, y: first.y - t * 90,
            width: first.width * (1 - t * (1 - cfg.scaleOutFactor)),
            height: first.height * (1 - t * (1 - cfg.scaleOutFactor)),
            opacity: clamp(1 - t, 0, 1) * leftHide,
            isFeatured: false, shadowBlur: 0
        };
    }
    if (pos >= 0 && pos <= galleryPathLength - 1) {
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const p1 = galleryPathPoints[idx];
        const p2 = galleryPathPoints[Math.min(idx + 1, galleryPathLength - 1)];
        return {
            x: lerp(p1.x, p2.x, frac), y: lerp(p1.y, p2.y, frac),
            width: lerp(p1.width, p2.width, frac), height: lerp(p1.height, p2.height, frac),
            opacity: 1, isFeatured: false, shadowBlur: 0
        };
    }
    if (pos > galleryPathLength - 1 && pos <= galleryPathLength) {
        const last = galleryPathPoints[galleryPathLength - 1];
        const t = (pos - (galleryPathLength - 1)) / 1;
        return {
            x: lerp(last.x, featuredX, t), y: lerp(last.y, featuredY, t),
            width: lerp(last.width, cfg.featuredWidth, t), height: lerp(last.height, cfg.featuredHeight, t),
            opacity: 1, isFeatured: t > 0.3, shadowBlur: 42 * t
        };
    }
    if (pos > galleryPathLength) {
        const t = (pos - galleryPathLength) / trans;
        const opacity = clamp(1 - t, 0, 1) * rightHide;
        return {
            x: featuredX + t * 180, y: featuredY + t * 60,
            width: cfg.featuredWidth * (1 - t * (1 - cfg.scaleOutFactor)),
            height: cfg.featuredHeight * (1 - t * (1 - cfg.scaleOutFactor)),
            opacity, isFeatured: true, shadowBlur: 42 * (1 - t) * rightHide
        };
    }
    return { x: 0, y: 0, width: 0, height: 0, opacity: 0, isFeatured: false, shadowBlur: 0 };
}