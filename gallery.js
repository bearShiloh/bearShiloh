// ========== 画廊视图专属状态 ==========
let galleryCurrentOffset = 0;
let galleryTargetOffset = 0;
let galleryLastWheelTime = 0;
let galleryIsSnapping = false;
let gallerySnapCompleted = false;
let gallerySnapTimer = 0;

// ==================== 生成蛇形画廊路径（所有行统一向上凹弧度） ====================// ==================== 生成蛇形画廊路径（右侧铺满版） ====================
// ==================== 生成蛇形画廊路径（严格左右分栏版） ====================
function generateGalleryPath() {
    const cfg = CONFIG.gallery;
    galleryPathPoints = [];

    // 安全容错：防止配置缺失导致NaN
    const featuredW = cfg.featuredWidth || 500;
    const featuredLeft = cfg.featuredOffsetLeft || 80;
    const gapBetweenColumns = 80; // 左右两栏的安全间距，可调

    // 分栏红线：画廊所有图片绝对不能越过这条线
    const galleryLeftBound = featuredLeft + featuredW + gapBetweenColumns;

    // 计算画廊可用区域
    const paddingRight = cfg.startX || 80;
    const paddingTop = cfg.startY || 80;
    const paddingBottom = cfg.startY || 80;

    const availableWidth = canvasWidth - paddingRight - galleryLeftBound - cfg.thumbBaseWidth - cfg.staggerX * 2;
    const availableHeight = canvasHeight - paddingTop - paddingBottom - cfg.thumbHeightMin;

    // 动态计算步长，自动铺满右栏
    const gapX = availableWidth / (cfg.colsPerRow - 1);
    const gapY = availableHeight / (cfg.rows - 1);

    // 每行起点：右对齐画布右侧
    const baseRowStartX = canvasWidth - paddingRight - cfg.thumbBaseWidth - cfg.staggerX;
    let currentY = paddingTop;

    for (let row = 0; row < cfg.rows; row++) {
        const isEvenRow = row % 2 === 0;
        const rowPoints = [];
        let currentX = isEvenRow ? baseRowStartX - 55 : baseRowStartX;

        for (let col = 0; col < cfg.colsPerRow; col++) {
            const wRand = 1 + random(-cfg.sizeRandom, cfg.sizeRandom);
            const hRand = 1 + random(-cfg.sizeRandom, cfg.sizeRandom);
            const width = cfg.thumbBaseWidth * wRand;
            const height = cfg.thumbHeightMin * hRand + random(0, cfg.thumbHeightMax - cfg.thumbHeightMin);

            const arcRatio = col / (cfg.colsPerRow - 1);
            const arcOffsetY = Math.sin(arcRatio * Math.PI) * cfg.arcHeight;
            const rowArcY = -arcOffsetY;

            rowPoints.push({
                x: currentX + random(-cfg.staggerX, cfg.staggerX),
                y: currentY + rowArcY + random(-cfg.staggerY, cfg.staggerY),
                width, height, row, col
            });
            currentX -= gapX;
        }

        if (!isEvenRow) rowPoints.reverse();
        galleryPathPoints.push(...rowPoints);
        currentY += gapY;
    }

    galleryPathLength = galleryPathPoints.length;
}

// ==================== 画廊视图：图片状态计算（完全保留原有逻辑） ====================
function getGalleryState(index, offset) {
    const cfg = CONFIG.gallery;
    const pos = index - offset;
    const trans = cfg.transitionLength;
    const stayLength = 1.5; // 大图稳定停留的滚动距离，数值越大停留越久

    let leftHide = 1, rightHide = 1;
    if (galleryIsSnapping && !isViewTransitioning) {
        const leftP = clamp(gallerySnapTimer / cfg.leftSnapHideDuration, 0, 1);
        const rightP = clamp(gallerySnapTimer / cfg.snapHideDuration, 0, 1);
        leftHide = 1 - easeOutCubic(leftP);
        rightHide = 1 - easeInQuad(rightP);
    }
    if (gallerySnapCompleted && !isViewTransitioning) {
        if (pos < -0.05 || pos > galleryPathLength + stayLength + trans + 0.08) {
            return { x: 0, y: 0, width: 0, height: 0, opacity: 0, isFeatured: false, shadowBlur: 0 };
        }
    }

    // 大图坐标尺寸 100% 从配置读取，无任何硬编码
    const featuredX = Number(cfg.featuredOffsetLeft) || 80;
    const featuredW = Number(cfg.featuredWidth) || 500;
    const featuredH = Number(cfg.featuredHeight) || 350;
    const featuredY = canvasHeight - featuredH - (Number(cfg.featuredOffsetBottom) || 80);

    // ========== 1. 左侧滑出消失 ==========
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

    // ========== 2. 蛇形路径内正常显示 ==========
    if (pos >= 0 && pos <= galleryPathLength - 1) {
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const p1 = galleryPathPoints[idx];
        const p2 = galleryPathPoints[Math.min(idx + 1, galleryPathLength - 1)];
        return {
            x: lerp(p1.x, p2.x, frac),
            y: lerp(p1.y, p2.y, frac),
            width: lerp(p1.width, p2.width, frac),
            height: lerp(p1.height, p2.height, frac),
            opacity: 1,
            isFeatured: false,
            shadowBlur: 0
        };
    }

    // ========== 3. 路径末端 → 大图（过渡变大） ==========
    if (pos > galleryPathLength - 1 && pos <= galleryPathLength) {
        const last = galleryPathPoints[galleryPathLength - 1];
        const t = (pos - (galleryPathLength - 1)) / 1;
        return {
            x: lerp(last.x, featuredX, t),
            y: lerp(last.y, featuredY, t),
            width: lerp(last.width, featuredW, t),
            height: lerp(last.height, featuredH, t),
            opacity: 1,
            isFeatured: t > 0.3,
            shadowBlur: 42 * t
        };
    }

    // ========== 【新增】4. 大图稳定停留阶段 ==========
    if (pos > galleryPathLength && pos <= galleryPathLength + stayLength) {
        return {
            x: featuredX,
            y: featuredY,
            width: featuredW,
            height: featuredH,
            opacity: 1 * rightHide,
            isFeatured: true,
            shadowBlur: 42
        };
    }

    // ========== 5. 大图滑出消失 ==========
    if (pos > galleryPathLength + stayLength) {
        const t = (pos - galleryPathLength - stayLength) / trans;
        const opacity = clamp(1 - t, 0, 1) * rightHide;
        return {
            x: featuredX - t * 180,
            y: featuredY + t * 60,
            width: featuredW * (1 - t * (1 - cfg.scaleOutFactor)),
            height: featuredH * (1 - t * (1 - cfg.scaleOutFactor)),
            opacity,
            isFeatured: true,
            shadowBlur: 42 * (1 - t) * rightHide
        };
    }

    return { x: 0, y: 0, width: 0, height: 0, opacity: 0, isFeatured: false, shadowBlur: 0 };
}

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

    // 大图坐标&尺寸完全由配置计算，无硬编码
    const featuredX = cfg.featuredOffsetLeft || 80;
    const featuredY = canvasHeight - (cfg.featuredHeight || 350) - (cfg.featuredOffsetBottom || 80);
    const featuredW = cfg.featuredWidth || 500;
    const featuredH = cfg.featuredHeight || 350;

    // 左侧滑出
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

    // 路径内插值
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

    // 路径末端 → 大图 过渡
    if (pos > galleryPathLength - 1 && pos <= galleryPathLength) {
        const last = galleryPathPoints[galleryPathLength - 1];
        const t = (pos - (galleryPathLength - 1)) / 1;
        return {
            x: lerp(last.x, featuredX, t),
            y: lerp(last.y, featuredY, t),
            width: lerp(last.width, featuredW, t),
            height: lerp(last.height, featuredH, t),
            opacity: 1,
            isFeatured: t > 0.3,
            shadowBlur: 42 * t
        };
    }

    // 大图滑出消失
    if (pos > galleryPathLength) {
        const t = (pos - galleryPathLength) / trans;
        const opacity = clamp(1 - t, 0, 1) * rightHide;
        return {
            x: featuredX - t * 180,
            y: featuredY + t * 60,
            width: featuredW * (1 - t * (1 - cfg.scaleOutFactor)),
            height: featuredH * (1 - t * (1 - cfg.scaleOutFactor)),
            opacity,
            isFeatured: true,
            shadowBlur: 42 * (1 - t) * rightHide
        };
    }

    return { x: 0, y: 0, width: 0, height: 0, opacity: 0, isFeatured: false, shadowBlur: 0 };
}