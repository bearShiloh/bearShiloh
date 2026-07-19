// ========== 列表视图专属状态 ==========
let listCurrentOffset = 0;
let listTargetOffset = 0;
let listLastWheelTime = 0;
let listIsSnapping = false;
let listSnapCompleted = false;
let listSnapTimer = 0;

// ==================== 生成左侧列表路径 ====================
function generateListPath() {
    const cfg = CONFIG.list;
    listPathPoints = [];
    let currentY = cfg.startY;

    for (let i = 0; i < totalImages; i++) {
        const wRand = 1 + random(-cfg.sizeRandom, cfg.sizeRandom);
        const hRand = 1 + random(-cfg.sizeRandom, cfg.sizeRandom);
        const width = CONFIG.gallery.thumbBaseWidth * wRand;
        const height = CONFIG.gallery.thumbHeightMin * hRand + random(0, 25);
        const xOffset = random(-cfg.staggerX, cfg.staggerX);

        listPathPoints.push({
            x: cfg.startX + xOffset,
            y: currentY,
            width, height
        });
        currentY += cfg.itemStep;
    }
}

// ==================== 计算Explore大图尺寸 ====================
function getListFeaturedSize(imgItem) {
    const cfg = CONFIG.list;
    const featuredHeight = canvasHeight * cfg.featuredHeightRatio;
    const naturalW = imgItem.naturalWidth || 800;
    const naturalH = imgItem.naturalHeight || 1200;
    const ratio = naturalW / naturalH;
    const featuredWidth = featuredHeight * ratio;

    const featuredX = canvasWidth - featuredWidth - cfg.featuredOffsetRight;
    const featuredY = (canvasHeight - featuredHeight) / 2;

    return { featuredX, featuredY, featuredWidth, featuredHeight };
}

// ==================== 列表视图：图片状态计算 ====================
function getListState(index, offset, imgItem) {
    const cfg = CONFIG.list;
    let pos = index - offset;
    pos = ((pos % totalImages) + totalImages) % totalImages;
    if (pos > totalImages / 2) pos -= totalImages;

    const loopIdx = getLoopIndex(index);
    const point = listPathPoints[loopIdx];

    const baseY = point.y;
    const scrollY = baseY - offset * cfg.itemStep;
    const totalHeight = totalImages * cfg.itemStep;
    let finalY = scrollY;
    while (finalY < -cfg.itemStep) finalY += totalHeight;
    while (finalY > canvasHeight + cfg.itemStep) finalY -= totalHeight;

    const { featuredX, featuredY, featuredWidth, featuredHeight } = getListFeaturedSize(imgItem);

    const distance = Math.abs(pos);
    const featuredProgress = clamp(1 - distance, 0, 1);

    let thumbOpacity = 1;
    if (finalY < cfg.startY) {
        const t = (cfg.startY - finalY) / (cfg.itemStep * 0.8);
        thumbOpacity = clamp(1 - t, 0, 1);
    }
    if (finalY > canvasHeight - cfg.itemStep * 0.5) {
        const t = (finalY - (canvasHeight - cfg.itemStep * 0.5)) / (cfg.itemStep * 0.8);
        thumbOpacity = clamp(1 - t, 0, 1);
    }

    const thumbState = {
        x: point.x,
        y: finalY,
        width: point.width,
        height: point.height,
        opacity: thumbOpacity,
        isFeatured: false,
        shadowBlur: 0
    };

    if (featuredProgress > 0) {
        const t = featuredProgress;
        return {
            x: lerp(thumbState.x, featuredX, t),
            y: lerp(thumbState.y, featuredY, t),
            width: lerp(thumbState.width, featuredWidth, t),
            height: lerp(thumbState.height, featuredHeight, t),
            opacity: lerp(thumbOpacity, 1, t),
            isFeatured: t > 0.2,
            shadowBlur: 35 * t
        };
    }

    return thumbState;
}

// ==================== 绘制列表视图标题 ====================
function drawListTitle(offset) {
    const cfg = CONFIG.list;
    const currentIdx = getLoopIndex(Math.round(offset));
    const nextIdx = getLoopIndex(Math.round(offset) + 1);
    const progress = offset - Math.floor(offset);

    const currentData = IMAGES[currentIdx];
    const nextData = IMAGES[nextIdx];

    const titleY = canvasHeight / 2 + cfg.titleOffsetY;
    ctx.save();
    ctx.font = `${cfg.titleFontSize}px Inter, sans-serif`;
    ctx.fillStyle = "#E5E7EB";
    ctx.textAlign = "left";

    ctx.globalAlpha = 1 - progress;
    ctx.fillText(currentData.title, cfg.titleOffsetX, titleY);
    if (currentData.subtitle) {
        ctx.fillText(currentData.subtitle, cfg.titleOffsetX, titleY + cfg.titleLineHeight);
    }

    ctx.globalAlpha = progress;
    ctx.fillText(nextData.title, cfg.titleOffsetX, titleY);
    if (nextData.subtitle) {
        ctx.fillText(nextData.subtitle, cfg.titleOffsetX, titleY + cfg.titleLineHeight);
    }

    ctx.restore();
}