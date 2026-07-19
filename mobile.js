// ========== 移动端视图专属状态 ==========
let mobileCurrentIndex = 0;
let mobileTargetIndex = 0;
let mobileTouchStartY = 0;
let mobileTouchDelta = 0;

// ==================== 移动端视图渲染（缩略图飞行动画版） ====================
function renderMobileView() {
    const cfg = MOBILE_CONFIG;

    // 基础尺寸计算
    const featuredWidth = canvasWidth * cfg.featuredWidthRatio;
    const featuredHeight = canvasHeight * cfg.featuredHeightRatio;
    const featuredX = (canvasWidth - featuredWidth) / 2;
    const featuredY = cfg.featuredTopOffset;

    // 缩略图基础位置
    const thumbBaseY = canvasHeight - cfg.thumbAreaHeight + (cfg.thumbAreaHeight - cfg.thumbHeight) / 2;
    const thumbCenterOffset = (canvasWidth / 2) - (cfg.thumbWidth / 2);
    const thumbScrollX = thumbCenterOffset - mobileCurrentIndex * (cfg.thumbWidth + cfg.thumbGap);

    // 纯白背景
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 渲染前后各3张图，保证滚动无空白
    const renderRange = 3;
    const baseIdx = Math.floor(mobileCurrentIndex);

    // 从远到近绘制，保证当前大图在最上层
    for (let i = baseIdx - renderRange; i <= baseIdx + renderRange; i++) {
        const imgIdx = getLoopIndex(i);
        const item = imageObjects[imgIdx];
        if (!item.loaded) continue;

        // 计算当前图与选中位置的距离和进度
        const distance = Math.abs(i - mobileCurrentIndex);
        const rawProgress = 1 - clamp(distance, 0, 1);
        const easedProgress = easeOutCubic(rawProgress);

        // 1. 缩略图状态（progress=0）
        const thumbScale = lerp(0.9, 1.0, rawProgress);
        const thumbW = cfg.thumbWidth * thumbScale;
        const thumbH = cfg.thumbHeight * thumbScale;
        const thumbX = thumbScrollX + i * (cfg.thumbWidth + cfg.thumbGap) + cfg.thumbStartX + (cfg.thumbWidth - thumbW) / 2;
        const thumbY = thumbBaseY + (cfg.thumbHeight - thumbH) / 2;
        const thumbOpacity = lerp(0.6, 1, rawProgress);

        // 2. 大图状态（progress=1）
        const bigX = featuredX;
        const bigY = featuredY;
        const bigW = featuredWidth;
        const bigH = featuredHeight;
        const bigOpacity = 1;

        // 3. 插值计算最终绘制状态
        const finalX = lerp(thumbX, bigX, easedProgress);
        const finalY = lerp(thumbY, bigY, easedProgress);
        const finalW = lerp(thumbW, bigW, easedProgress);
        const finalH = lerp(thumbH, bigH, easedProgress);
        const finalOpacity = lerp(thumbOpacity, bigOpacity, easedProgress);

        // 绘制图片
        ctx.save();
        ctx.globalAlpha = finalOpacity;
        if (easedProgress > 0.5) {
            ctx.shadowColor = "rgba(0, 0, 0, 0.12)";
            ctx.shadowBlur = 20 * easedProgress;
            ctx.shadowOffsetY = 8 * easedProgress;
        }
        ctx.drawImage(item.img, finalX, finalY, finalW, finalH);
        ctx.restore();
    }

    // 标题+副标题（跟随当前选中图平滑过渡）
    const currentIdx = Math.floor(mobileCurrentIndex);
    const nextIdx = currentIdx + 1;
    const frac = mobileCurrentIndex - currentIdx;

    const currentData = IMAGES[getLoopIndex(currentIdx)];
    const nextData = IMAGES[getLoopIndex(nextIdx)];
    const titleY = featuredY + featuredHeight + cfg.titleOffsetY;

    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    // 当前标题淡出
    ctx.save();
    ctx.globalAlpha = 1 - frac;
    ctx.fillStyle = '#1a1a1a';
    ctx.font = `${cfg.titleFontSize}px Inter, sans-serif`;
    ctx.fillText(currentData.title, cfg.titleOffsetX, titleY);
    if (currentData.subtitle) {
        ctx.font = `${cfg.subtitleFontSize}px Inter, sans-serif`;
        ctx.fillStyle = '#666666';
        ctx.fillText(currentData.subtitle, cfg.titleOffsetX, titleY + cfg.titleFontSize + 8);
    }
    ctx.restore();

    // 下一个标题淡入
    ctx.save();
    ctx.globalAlpha = frac;
    ctx.fillStyle = '#1a1a1a';
    ctx.font = `${cfg.titleFontSize}px Inter, sans-serif`;
    ctx.fillText(nextData.title, cfg.titleOffsetX, titleY);
    if (nextData.subtitle) {
        ctx.font = `${cfg.subtitleFontSize}px Inter, sans-serif`;
        ctx.fillStyle = '#666666';
        ctx.fillText(nextData.subtitle, cfg.titleOffsetX, titleY + cfg.titleFontSize + 8);
    }
    ctx.restore();
}