const canvas = document.getElementById("galleryCanvas");
const ctx = canvas.getContext("2d");

const totalImages = IMAGES.length;
const totalProjectsCategories = PROJECTS_DATA.length;
let canvasWidth, canvasHeight;

// ========== 路径点位 & 分类缓存 ==========
let galleryPathPoints = [];
let listPathPoints = [];
let galleryPathLength = 0;
let projectsThumbCache = {}; // Projects独立缩略图缓存

// ========== 图片对象 & 分类索引映射 ==========
let imageObjects = [];
let categoryIndexMap = {}; // 存储每个分类对应的第一张图的索引

// ========== 画廊视图状态 ==========
let galleryCurrentOffset = 0;
let galleryTargetOffset = 0;
let galleryLastWheelTime = 0;
let galleryIsSnapping = false;
let gallerySnapCompleted = false;
let gallerySnapTimer = 0;

// ========== 列表视图状态 ==========
let listCurrentOffset = 0;
let listTargetOffset = 0;
let listLastWheelTime = 0;
let listIsSnapping = false;
let listSnapCompleted = false;
let listSnapTimer = 0;

// ========== Projects分类视图状态 ==========
let projectsCurrentCategory = 0;
let projectsHoverCategory = -1;
let lastHoverCategory = -1;
let projectsHoverProgress = 0;
let projectsLineY = 0;
let projectsCarouselIndex = 0;
let projectsCarouselNextIndex = 1;
let projectsCarouselFadeProgress = 1;
let projectsCarouselTimer = null;
let projectsEnterProgress = 0;
let projectsMouseX = 0;
let projectsMouseY = 0;

// ========== Contact视图状态 ==========
let isContactTransitioning = false;
let contactTransitionProgress = 0;
let contactFromView = '';
let contactEnterProgress = 0;

// ========== 移动端视图状态 ==========
let isMobile = false;
let mobileCurrentIndex = 0;
let mobileTargetIndex = 0;
let mobileTouchStartY = 0;
let mobileTouchDelta = 0;
let mobileThumbOffset = 0;

// ========== 视图切换状态 ==========
let currentView = 'gallery';
let isViewTransitioning = false;
let viewTransitionProgress = 0;
let viewTransitionDirection = 'toList';

// ========== 入场动画状态 ==========
let isEntering = true;
let enterTimer = 0;

// ==================== 工具函数 ====================
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function random(min, max) { return Math.random() * (max - min) + min; }
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeInQuad(t) { return t * t; }
function dropEase(t) {
    if (t < 0.75) return easeInQuad(t / 0.75) * 0.92;
    return 0.92 + (1 - easeOutCubic((t - 0.75) / 0.25)) * 0.08;
}
function getLoopIndex(index, total = totalImages) {
    return ((index % total) + total) % total;
}

// ==================== 移动端检测 ====================
function checkMobile() {
    isMobile = window.innerWidth < MOBILE_CONFIG.breakpoint;
}

// ==================== 画布初始化 ====================
function resizeCanvas() {
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    ctx.scale(dpr, dpr);

    checkMobile();
    generateGalleryPath();
    generateListPath();
    preloadProjectsThumbs();
}

// ==================== 生成蛇形画廊路径 ====================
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

            rowPoints.push({
                x: currentX + random(-cfg.staggerX, cfg.staggerX),
                y: currentY + random(-cfg.staggerY, cfg.staggerY),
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

// ==================== 预加载Projects分类缩略图网格 ====================
function preloadProjectsThumbs() {
    const cfg = PROJECTS_CONFIG;
    PROJECTS_DATA.forEach((cat, catIdx) => {
        if (projectsThumbCache[catIdx]) return;
        const thumbs = [];
        const cols = 4;
        const rows = Math.ceil(cat.images.length / cols);

        for (let i = 0; i < cat.images.length; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const wRand = 1 + random(-cfg.thumbSizeRandom, cfg.thumbSizeRandom);
            const hRand = 1 + random(-cfg.thumbSizeRandom, cfg.thumbSizeRandom);

            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = cat.images[i];

            thumbs.push({
                img,
                loaded: false,
                x: cfg.thumbGridStartX + col * cfg.thumbGapX + random(-cfg.thumbStagger, cfg.thumbStagger),
                y: cfg.thumbGridStartY + row * cfg.thumbGapY + random(-cfg.thumbStagger, cfg.thumbStagger),
                width: cfg.thumbBaseWidth * wRand,
                height: cfg.thumbBaseHeight * hRand
            });
            img.onload = () => { thumbs[i].loaded = true; };
        }
        projectsThumbCache[catIdx] = thumbs;
    });
}

// ==================== 初始化图片 & 构建分类索引映射 ====================
function initImages() {
    imageObjects = [];
    categoryIndexMap = {};

    IMAGES.forEach((item, i) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = item.src;
        imageObjects.push({
            id: i,
            img,
            loaded: false,
            naturalWidth: 0,
            naturalHeight: 0,
            hasBorder: Math.random() > 0.4,
            enterOffsetX: random(-CONFIG.enterOffsetRange, CONFIG.enterOffsetRange),
            enterOffsetY: random(-CONFIG.enterOffsetRange * 0.8, CONFIG.enterOffsetRange * 0.8),
            enterDelay: random(0, CONFIG.enterMaxDelay)
        });
        img.onload = () => {
            imageObjects[i].loaded = true;
            imageObjects[i].naturalWidth = img.naturalWidth;
            imageObjects[i].naturalHeight = img.naturalHeight;
        };

        const type = item.type;
        if (type && !categoryIndexMap[type]) {
            categoryIndexMap[type] = i;
        }
    });
    preloadProjectsThumbs();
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

// ==================== 计算Projects右侧大图尺寸 ====================
function getProjectsFeaturedSize() {
    const cfg = PROJECTS_CONFIG;
    const featuredHeight = canvasHeight * cfg.featuredHeightRatio;
    const ratio = 2 / 3;
    const featuredWidth = featuredHeight * ratio;

    const featuredX = canvasWidth - featuredWidth - cfg.featuredOffsetRight;
    const featuredY = (canvasHeight - featuredHeight) / 2;

    return { featuredX, featuredY, featuredWidth, featuredHeight };
}

// ==================== 画廊视图：图片状态计算 ====================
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

// ==================== Projects分类视图渲染 ====================
function renderProjectsView() {
    const cfg = PROJECTS_CONFIG;
    const activeCat = PROJECTS_DATA[projectsCurrentCategory];
    const enterOffset = cfg.enterOffsetY * (1 - easeOutCubic(projectsEnterProgress));
    const enterOpacity = projectsEnterProgress;

    ctx.save();
    ctx.globalAlpha = enterOpacity;
    ctx.translate(0, enterOffset);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const contentTop = cfg.navHeight + cfg.topPadding;
    const categoryStartY = contentTop + cfg.categoryStartY;
    const { featuredX } = getProjectsFeaturedSize();
    const lineMaxWidth = featuredX - 20;

    ctx.textBaseline = 'middle';
    ctx.font = `${cfg.categoryFontSize}px Inter, sans-serif`;

    const activeLineCenterY = categoryStartY + projectsCurrentCategory * cfg.categoryGapY;
    const hasHover = projectsHoverProgress > 0;
    const hoverLineCenterY = hasHover
        ? categoryStartY + lastHoverCategory * cfg.categoryGapY
        : activeLineCenterY;
    const lineTopY = hoverLineCenterY - cfg.lineHeight / 2;

    if (hasHover) {
        const thumbs = projectsThumbCache[lastHoverCategory];
        if (thumbs) {
            ctx.save();
            ctx.globalAlpha = projectsHoverProgress * enterOpacity;
            const thumbGridTop = lineTopY + cfg.lineHeight + 20;
            thumbs.forEach(thumb => {
                if (!thumb.loaded) return;
                const thumbY = thumbGridTop + (thumb.y - cfg.thumbGridStartY);
                ctx.drawImage(thumb.img, thumb.x, thumbY, thumb.width, thumb.height);
            });
            ctx.restore();
        }
    }

    ctx.save();
    if (hasHover) {
        const revealWidth = lineMaxWidth * projectsHoverProgress;
        ctx.beginPath();
        ctx.rect(0, lineTopY, revealWidth, cfg.lineHeight);
        ctx.clip();

        ctx.fillStyle = cfg.lineBgColor;
        ctx.fillRect(0, lineTopY, lineMaxWidth, cfg.lineHeight);

        const hoverCat = PROJECTS_DATA[lastHoverCategory];
        ctx.fillStyle = cfg.categoryColor;
        ctx.textAlign = 'left';
        ctx.fillText(hoverCat.year, cfg.lineTextOffsetX, hoverLineCenterY);
    } else {
        ctx.fillStyle = cfg.lineBgColor;
        ctx.fillRect(0, activeLineCenterY - cfg.lineHeight / 2, lineMaxWidth, cfg.lineHeight);

        ctx.fillStyle = cfg.categoryColor;
        ctx.textAlign = 'left';
        ctx.fillText(activeCat.year, cfg.lineTextOffsetX, activeLineCenterY);
    }
    ctx.restore();

    ctx.textAlign = 'left';
    for (let i = 0; i < totalProjectsCategories; i++) {
        const textCenterY = categoryStartY + i * cfg.categoryGapY;
        const isHover = i === projectsHoverCategory;
        const isActive = i === projectsCurrentCategory;

        ctx.fillStyle = isHover || isActive ? cfg.categoryColor : cfg.categoryMutedColor;
        ctx.fillText(PROJECTS_DATA[i].name, cfg.categoryStartX, textCenterY);
    }

    if (activeCat.images.length > 0) {
        const { featuredX, featuredY, featuredWidth, featuredHeight } = getProjectsFeaturedSize();

        const currentImgSrc = activeCat.images[getLoopIndex(projectsCarouselIndex, activeCat.images.length)];
        const nextImgSrc = activeCat.images[getLoopIndex(projectsCarouselNextIndex, activeCat.images.length)];

        const currentImg = new Image();
        currentImg.crossOrigin = "anonymous";
        currentImg.src = currentImgSrc;
        ctx.globalAlpha = (1 - projectsCarouselFadeProgress) * enterOpacity;
        ctx.drawImage(currentImg, featuredX, featuredY, featuredWidth, featuredHeight);

        const nextImg = new Image();
        nextImg.crossOrigin = "anonymous";
        nextImg.src = nextImgSrc;
        ctx.globalAlpha = projectsCarouselFadeProgress * enterOpacity;
        ctx.drawImage(nextImg, featuredX, featuredY, featuredWidth, featuredHeight);
    }

    ctx.restore();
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
    ctx.fillStyle = "#1a1a1a";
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

// ==================== 原有画廊+列表视图渲染 ====================
function renderGalleryListView() {
    const renderCount = currentView === 'gallery'
        ? galleryPathLength + 3
        : Math.ceil(canvasHeight / CONFIG.list.itemStep) + 4;
    const startIdx = currentView === 'gallery'
        ? Math.floor(galleryCurrentOffset) - 2
        : Math.floor(listCurrentOffset) - 2;

    for (let i = startIdx; i < startIdx + renderCount; i++) {
        const imgIdx = getLoopIndex(i);
        const item = imageObjects[imgIdx];
        if (!item.loaded) continue;

        const galleryState = getGalleryState(i, galleryCurrentOffset);
        const listState = getListState(i, listCurrentOffset, item);

        let finalState = galleryState;
        if (isViewTransitioning || currentView === 'list') {
            const delay = imgIdx * CONFIG.viewTransitionDelay;
            let itemProgress = 0;

            if (viewTransitionDirection === 'toList') {
                itemProgress = clamp((viewTransitionProgress - delay) / (1 - delay), 0, 1);
            } else {
                const reverseDelay = (totalImages - imgIdx) * CONFIG.viewTransitionDelay;
                itemProgress = clamp((viewTransitionProgress - reverseDelay) / (1 - reverseDelay), 0, 1);
            }

            const eased = dropEase(itemProgress);
            const progress = viewTransitionDirection === 'toList' ? eased : 1 - eased;

            finalState = {
                x: lerp(galleryState.x, listState.x, progress),
                y: lerp(galleryState.y, listState.y, progress),
                width: lerp(galleryState.width, listState.width, progress),
                height: lerp(galleryState.height, listState.height, progress),
                opacity: lerp(galleryState.opacity, listState.opacity, progress),
                isFeatured: (galleryState.isFeatured && progress < 0.5) || (listState.isFeatured && progress >= 0.5),
                shadowBlur: lerp(galleryState.shadowBlur, listState.shadowBlur, progress)
            };
        }

        if (isEntering && currentView === 'gallery' && !isViewTransitioning) {
            const itemTime = Math.max(0, enterTimer - item.enterDelay);
            const itemProgress = clamp(itemTime / CONFIG.enterDuration, 0, 1);
            const eased = easeOutCubic(itemProgress);

            finalState.x += item.enterOffsetX * (1 - eased);
            finalState.y += item.enterOffsetY * (1 - eased);
            const scale = 0.5 + 0.5 * eased;
            finalState.width *= scale;
            finalState.height *= scale;
            finalState.opacity *= eased;
        }

        if (finalState.opacity <= 0.005) continue;

        ctx.save();
        ctx.globalAlpha = finalState.opacity;

        if (item.hasBorder) {
            ctx.fillStyle = "#ffffff";
            const border = finalState.isFeatured ? 10 : 4;
            ctx.fillRect(
                finalState.x - border,
                finalState.y - border,
                finalState.width + border * 2,
                finalState.height + border * 2
            );
        }

        if (finalState.isFeatured && finalState.shadowBlur > 0) {
            ctx.shadowColor = "rgba(0, 0, 0, 0.1)";
            ctx.shadowBlur = finalState.shadowBlur;
            ctx.shadowOffsetY = 15 * (finalState.shadowBlur / 42);
        }

        ctx.drawImage(item.img, finalState.x, finalState.y, finalState.width, finalState.height);
        ctx.restore();
    }

    if ((currentView === 'list' || isViewTransitioning) && !isEntering) {
        const titleOpacity = currentView === 'list' ? 1 : viewTransitionProgress;
        ctx.save();
        ctx.globalAlpha = titleOpacity;
        drawListTitle(listCurrentOffset);
        ctx.restore();
    }
}

// ==================== Contact视图渲染 ====================
function renderContactView() {
    const cfg = CONTACT_CONFIG;
    const enterProgress = easeOutCubic(contactEnterProgress);
    const offsetY = cfg.enterOffsetY * (1 - enterProgress);
    const opacity = enterProgress;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.globalAlpha = opacity;
    ctx.translate(0, offsetY);

    const contentX = canvasWidth * cfg.contentLeftRatio;
    const centerY = canvasHeight / 2 + cfg.contentCenterOffset;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    ctx.font = `300 ${cfg.titleFontSize}px Inter, sans-serif`;
    ctx.fillStyle = cfg.titleColor;
    ctx.fillText(cfg.title, contentX, centerY - cfg.titleBottomGap / 2);

    ctx.fillStyle = cfg.lineColor;
    ctx.fillRect(contentX, centerY, cfg.lineWidth, 1);

    ctx.font = `400 ${cfg.textFontSize}px Inter, sans-serif`;
    ctx.fillStyle = cfg.textColor;
    ctx.fillText(cfg.phone, contentX, centerY + cfg.textGap);
    ctx.fillText(cfg.email, contentX, centerY + cfg.textGap * 2 + 4);

    ctx.restore();
}

// ==================== 移动端视图渲染 ====================
function renderMobileView() {
    const cfg = MOBILE_CONFIG;
    const currentIdx = Math.floor(mobileCurrentIndex);
    const nextIdx = Math.min(currentIdx + 1, totalImages - 1);
    const frac = mobileCurrentIndex - currentIdx;

    const featuredWidth = canvasWidth * cfg.featuredWidthRatio;
    const featuredHeight = canvasHeight * cfg.featuredHeightRatio;
    const featuredX = (canvasWidth - featuredWidth) / 2;
    const featuredY = cfg.featuredTopOffset;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 当前大图：向上移出+缩小淡出
    const currentImgItem = imageObjects[currentIdx];
    if (currentImgItem && currentImgItem.loaded) {
        const offsetY = frac * featuredHeight * 0.3;
        const scale = 1 - frac * (1 - cfg.transitionScale);
        const w = featuredWidth * scale;
        const h = featuredHeight * scale;
        const drawX = featuredX + (featuredWidth - w) / 2;
        const drawY = featuredY - offsetY + (featuredHeight - h) / 2;

        ctx.save();
        ctx.globalAlpha = 1 - frac;
        ctx.drawImage(currentImgItem.img, drawX, drawY, w, h);
        ctx.restore();
    }

    // 下一张大图：从下方移入+放大淡入
    const nextImgItem = imageObjects[nextIdx];
    if (nextImgItem && nextImgItem.loaded && frac > 0) {
        const offsetY = (1 - frac) * featuredHeight * 0.3;
        const scale = cfg.transitionScale + frac * (1 - cfg.transitionScale);
        const w = featuredWidth * scale;
        const h = featuredHeight * scale;
        const drawX = featuredX + (featuredWidth - w) / 2;
        const drawY = featuredY + offsetY + (featuredHeight - h) / 2;

        ctx.save();
        ctx.globalAlpha = frac;
        ctx.drawImage(nextImgItem.img, drawX, drawY, w, h);
        ctx.restore();
    }

    // 标题+副标题
    const currentData = IMAGES[Math.round(mobileCurrentIndex)];
    const titleY = featuredY + featuredHeight + cfg.titleOffsetY;
    ctx.fillStyle = '#1a1a1a';
    ctx.font = `${cfg.titleFontSize}px Inter, sans-serif`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(currentData.title, cfg.titleOffsetX, titleY);

    if (currentData.subtitle) {
        ctx.font = `${cfg.subtitleFontSize}px Inter, sans-serif`;
        ctx.fillStyle = '#666666';
        ctx.fillText(currentData.subtitle, cfg.titleOffsetX, titleY + cfg.titleFontSize + 8);
    }

    // 底部横向缩略图
    const thumbY = canvasHeight - cfg.thumbAreaHeight + (cfg.thumbAreaHeight - cfg.thumbHeight) / 2;
    const targetOffset = (canvasWidth / 2) - (cfg.thumbWidth / 2) - Math.round(mobileCurrentIndex) * (cfg.thumbWidth + cfg.thumbGap);
    mobileThumbOffset = lerp(mobileThumbOffset, targetOffset, 0.12);

    ctx.save();
    ctx.translate(mobileThumbOffset, 0);
    for (let i = 0; i < totalImages; i++) {
        const thumb = imageObjects[i];
        if (!thumb.loaded) continue;
        const x = cfg.thumbStartX + i * (cfg.thumbWidth + cfg.thumbGap);
        const isActive = i === Math.round(mobileCurrentIndex);

        const scale = isActive ? 1.1 : 0.9;
        const w = cfg.thumbWidth * scale;
        const h = cfg.thumbHeight * scale;
        const drawX = x + (cfg.thumbWidth - w) / 2;
        const drawY = thumbY + (cfg.thumbHeight - h) / 2;

        ctx.globalAlpha = isActive ? 1 : 0.5;
        ctx.drawImage(thumb.img, drawX, drawY, w, h);
    }
    ctx.restore();
}

// ==================== 滚轮事件 ====================
window.addEventListener("wheel", (e) => {
    if (isEntering || isViewTransitioning || isContactTransitioning) return;
    if (currentView === 'projects' || currentView === 'contact' || isMobile) return;
    e.preventDefault();

    if (currentView === 'gallery') {
        galleryTargetOffset += e.deltaY * CONFIG.gallery.scrollSensitivity;
        galleryLastWheelTime = performance.now();
        galleryIsSnapping = false;
        gallerySnapCompleted = false;
        gallerySnapTimer = 0;
    } else {
        listTargetOffset += e.deltaY * CONFIG.list.scrollSensitivity;
        listLastWheelTime = performance.now();
        listIsSnapping = false;
        listSnapCompleted = false;
        listSnapTimer = 0;
    }
}, { passive: false });

// ==================== 移动端触摸滑动事件 ====================
canvas.addEventListener('touchstart', (e) => {
    if (!isMobile || currentView === 'contact') return;
    mobileTouchStartY = e.touches[0].clientY;
    mobileTouchDelta = 0;
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
    if (!isMobile || currentView === 'contact') return;
    const currentY = e.touches[0].clientY;
    mobileTouchDelta = currentY - mobileTouchStartY;

    const deltaIndex = -mobileTouchDelta * MOBILE_CONFIG.scrollSensitivity;
    mobileTargetIndex = clamp(mobileCurrentIndex + deltaIndex, 0, totalImages - 1);
}, { passive: true });

canvas.addEventListener('touchend', () => {
    if (!isMobile || currentView === 'contact') return;
    mobileTargetIndex = Math.round(mobileTargetIndex);
    mobileTargetIndex = clamp(mobileTargetIndex, 0, totalImages - 1);
    mobileTouchDelta = 0;
}, { passive: true });

// ==================== 鼠标移动事件（Projects分类hover） ====================
canvas.addEventListener('mousemove', (e) => {
    if (currentView !== 'projects' || isMobile) return;
    const rect = canvas.getBoundingClientRect();
    projectsMouseX = e.clientX - rect.left;
    projectsMouseY = e.clientY - rect.top;

    const cfg = PROJECTS_CONFIG;
    const contentTop = cfg.navHeight + cfg.topPadding;
    const categoryStartY = contentTop + cfg.categoryStartY;
    let hoverIdx = -1;

    for (let i = 0; i < totalProjectsCategories; i++) {
        const textCenterY = categoryStartY + i * cfg.categoryGapY;
        const hitAreaHalf = cfg.lineHeight / 2 + 4;
        if (projectsMouseX >= 0 && projectsMouseX <= 220
            && projectsMouseY >= textCenterY - hitAreaHalf
            && projectsMouseY <= textCenterY + hitAreaHalf) {
            hoverIdx = i;
            break;
        }
    }

    if (hoverIdx >= 0) {
        projectsHoverCategory = hoverIdx;
        lastHoverCategory = hoverIdx;
    } else {
        projectsHoverCategory = -1;
    }
});

// ==================== 鼠标点击事件（Projects分类选中） ====================
canvas.addEventListener('click', () => {
    if (currentView !== 'projects' || isMobile) return;
    if (projectsHoverCategory < 0) return;

    projectsCurrentCategory = projectsHoverCategory;
    projectsCarouselIndex = 0;
    projectsCarouselNextIndex = 1;
    projectsCarouselFadeProgress = 1;
    restartCarousel();
});

// ==================== 重启轮播定时器 ====================
function restartCarousel() {
    if (projectsCarouselTimer) clearInterval(projectsCarouselTimer);
    projectsCarouselFadeProgress = 1;

    projectsCarouselTimer = setInterval(() => {
        const activeCat = PROJECTS_DATA[projectsCurrentCategory];
        if (activeCat.images.length <= 1) return;

        projectsCarouselIndex = projectsCarouselNextIndex;
        projectsCarouselNextIndex = getLoopIndex(projectsCarouselNextIndex + 1, activeCat.images.length);
        projectsCarouselFadeProgress = 0;
    }, PROJECTS_CONFIG.carouselInterval);
}

// ==================== Tab切换事件 ====================
document.getElementById('exploreBtn').addEventListener('click', () => {
    if (isViewTransitioning || isContactTransitioning) return;
    // 移动端统一显示移动端视图
    if (isMobile) {
        currentView = 'gallery';
        mobileCurrentIndex = 0;
        mobileTargetIndex = 0;
        return;
    }
    if (currentView === 'list') return;

    if (projectsCarouselTimer) {
        clearInterval(projectsCarouselTimer);
        projectsCarouselTimer = null;
    }

    galleryIsSnapping = false;
    gallerySnapCompleted = false;
    gallerySnapTimer = 0;

    currentView = 'list';
    isViewTransitioning = true;
    viewTransitionProgress = 0;
    viewTransitionDirection = 'toList';

    const currentIndex = Math.round(galleryCurrentOffset);
    listTargetOffset = currentIndex;
    listCurrentOffset = currentIndex;
});

document.getElementById('projectsBtn').addEventListener('click', () => {
    if (isViewTransitioning || isContactTransitioning) return;
    // 移动端统一显示移动端视图
    if (isMobile) {
        currentView = 'gallery';
        mobileCurrentIndex = 0;
        mobileTargetIndex = 0;
        return;
    }
    if (currentView === 'projects') return;

    listIsSnapping = false;
    listSnapCompleted = false;
    listSnapTimer = 0;
    galleryIsSnapping = false;
    gallerySnapCompleted = false;

    currentView = 'projects';
    projectsEnterProgress = 0;
    projectsCurrentCategory = 0;
    projectsLineY = PROJECTS_CONFIG.categoryStartY;
    projectsCarouselIndex = 0;
    projectsCarouselNextIndex = 1;
    projectsCarouselFadeProgress = 1;
    restartCarousel();
});

document.getElementById('contactBtn').addEventListener('click', () => {
    if (currentView === 'contact' || isViewTransitioning || isContactTransitioning) return;

    if (projectsCarouselTimer) {
        clearInterval(projectsCarouselTimer);
        projectsCarouselTimer = null;
    }
    galleryIsSnapping = false;
    listIsSnapping = false;

    contactFromView = currentView;
    isContactTransitioning = true;
    contactTransitionProgress = 0;
    contactEnterProgress = 0;
});

// ==================== 分类下拉点击跳转 ====================
document.querySelectorAll('.dropdown span').forEach(item => {
    item.addEventListener('click', () => {
        // 移动端不响应下拉跳转
        if (isMobile) return;
        const type = item.dataset.type;
        const targetIndex = categoryIndexMap[type];
        if (targetIndex === undefined) return;

        if (currentView !== 'list') {
            document.getElementById('exploreBtn').click();
            setTimeout(() => {
                listTargetOffset = targetIndex;
                listLastWheelTime = performance.now();
                listIsSnapping = false;
                listSnapCompleted = false;
                listSnapTimer = 0;
            }, 80);
        } else {
            listTargetOffset = targetIndex;
            listLastWheelTime = performance.now();
            listIsSnapping = false;
            listSnapCompleted = false;
            listSnapTimer = 0;
        }
    });
});

// ==================== Logo点击：回到蛇形画廊 + 重新入场 ====================
document.getElementById('logoBtn').addEventListener('click', () => {
    if (isViewTransitioning || isContactTransitioning) return;

    if (projectsCarouselTimer) {
        clearInterval(projectsCarouselTimer);
        projectsCarouselTimer = null;
    }

    currentView = 'gallery';
    listIsSnapping = false;
    listSnapCompleted = false;

    isEntering = true;
    enterTimer = 0;

    galleryTargetOffset = 0;
    galleryCurrentOffset = 0;
    galleryIsSnapping = false;
    gallerySnapCompleted = false;

    // 移动端重置索引
    if (isMobile) {
        mobileCurrentIndex = 0;
        mobileTargetIndex = 0;
    }
});

// ==================== 主渲染循环 ====================
function render() {
    const deltaTime = 1 / 60;
    const now = performance.now();

    // 1. 全局入场动画
    if (isEntering) {
        enterTimer += deltaTime;
        if (enterTimer >= CONFIG.enterDuration + CONFIG.enterMaxDelay) {
            isEntering = false;
            galleryLastWheelTime = 0;
        }
    }

    // 2. Projects视图入场动画
    if (currentView === 'projects' && projectsEnterProgress < 1) {
        projectsEnterProgress = clamp(projectsEnterProgress + deltaTime / PROJECTS_CONFIG.enterDuration, 0, 1);
    }

    // 3. Projects hover + 轮播进度更新
    if (currentView === 'projects') {
        if (projectsHoverCategory >= 0) {
            projectsHoverProgress = clamp(projectsHoverProgress + deltaTime / PROJECTS_CONFIG.thumbFadeDuration, 0, 1);
        } else {
            projectsHoverProgress = clamp(projectsHoverProgress - deltaTime / PROJECTS_CONFIG.thumbFadeDuration, 0, 1);
        }
        if (projectsCarouselFadeProgress < 1) {
            projectsCarouselFadeProgress = clamp(projectsCarouselFadeProgress + deltaTime / PROJECTS_CONFIG.carouselFadeDuration, 0, 1);
        }
    }

    // 4. 普通视图切换动画
    if (isViewTransitioning) {
        viewTransitionProgress += deltaTime / CONFIG.viewTransitionDuration;
        if (viewTransitionProgress >= 1) {
            viewTransitionProgress = 1;
            isViewTransitioning = false;
        }
    }

    // 5. Contact切换过渡动画
    if (isContactTransitioning) {
        contactTransitionProgress += deltaTime / CONTACT_CONFIG.transitionDuration;
        if (contactTransitionProgress >= 1) {
            contactTransitionProgress = 1;
            isContactTransitioning = false;
            currentView = 'contact';
        }
        contactEnterProgress = clamp((contactTransitionProgress - CONTACT_CONFIG.contentFadeDelay) / (1 - CONTACT_CONFIG.contentFadeDelay), 0, 1);
    }

    // 6. 移动端平滑滚动
    if (isMobile && currentView !== 'contact') {
        mobileCurrentIndex = lerp(mobileCurrentIndex, mobileTargetIndex, MOBILE_CONFIG.smoothFactor);
    }

    // 7. 画廊视图吸附逻辑
    if (currentView === 'gallery' && !isEntering && !isViewTransitioning && !isContactTransitioning && !isMobile
        && now - galleryLastWheelTime > 120 && !gallerySnapCompleted) {
        const nearest = Math.round(galleryTargetOffset);
        const diff = nearest - galleryTargetOffset;
        if (Math.abs(diff) > CONFIG.gallery.snapThreshold) {
            galleryTargetOffset += diff * CONFIG.gallery.snapFactor;
        } else {
            galleryTargetOffset = nearest;
            if (Math.abs(galleryCurrentOffset - nearest) < CONFIG.gallery.snapThreshold) {
                if (!galleryIsSnapping) {
                    galleryIsSnapping = true;
                    gallerySnapTimer = 0;
                }
            }
        }
    }
    if (galleryIsSnapping && currentView === 'gallery') {
        gallerySnapTimer += deltaTime;
        if (gallerySnapTimer >= Math.max(CONFIG.gallery.snapHideDuration, CONFIG.gallery.leftSnapHideDuration)) {
            galleryIsSnapping = false;
            gallerySnapCompleted = true;
        }
    }

    // 8. 列表视图吸附逻辑
    if (currentView === 'list' && !isEntering && !isViewTransitioning && !isContactTransitioning && !isMobile
        && now - listLastWheelTime > 120 && !listSnapCompleted) {
        const nearest = Math.round(listTargetOffset);
        const diff = nearest - listTargetOffset;
        if (Math.abs(diff) > CONFIG.list.snapThreshold) {
            listTargetOffset += diff * CONFIG.list.snapFactor;
        } else {
            listTargetOffset = nearest;
            if (Math.abs(listCurrentOffset - nearest) < CONFIG.list.snapThreshold) {
                if (!listIsSnapping) {
                    listIsSnapping = true;
                    listSnapTimer = 0;
                }
            }
        }
    }
    if (listIsSnapping && currentView === 'list') {
        listSnapTimer += deltaTime;
        if (listSnapTimer >= 0.3) {
            listIsSnapping = false;
            listSnapCompleted = true;
        }
    }

    // 9. 平滑插值 + 列表偏移归一化
    if (currentView === 'gallery' || isViewTransitioning) {
        galleryCurrentOffset = lerp(galleryCurrentOffset, galleryTargetOffset, CONFIG.gallery.smoothFactor);
    }
    if (currentView === 'list' || isViewTransitioning) {
        listCurrentOffset = lerp(listCurrentOffset, listTargetOffset, CONFIG.gallery.smoothFactor);

        if (listCurrentOffset >= totalImages) {
            listCurrentOffset -= totalImages;
            listTargetOffset -= totalImages;
        }
        if (listCurrentOffset < 0) {
            listCurrentOffset += totalImages;
            listTargetOffset += totalImages;
        }
    }

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // 10. 分状态分视图渲染
    if (isContactTransitioning) {
        const fadeOutProgress = easeInQuad(contactTransitionProgress);

        ctx.save();
        ctx.globalAlpha = 1 - fadeOutProgress;
        ctx.translate(0, fadeOutProgress * 80);
        if (contactFromView === 'projects') {
            renderProjectsView();
        } else if (isMobile) {
            renderMobileView();
        } else {
            renderGalleryListView();
        }
        ctx.restore();

        renderContactView();
    } else if (currentView === 'contact') {
        renderContactView();
    } else if (isMobile) {
        // 移动端除contact外统一渲染移动端视图
        renderMobileView();
    } else if (currentView === 'projects') {
        renderProjectsView();
    } else {
        renderGalleryListView();
    }

    requestAnimationFrame(render);
}

// ==================== 初始化 ====================
function init() {
    resizeCanvas();
    initImages();
    galleryTargetOffset = 0;
    galleryCurrentOffset = 0;
    listTargetOffset = 0;
    listCurrentOffset = 0;
    projectsLineY = PROJECTS_CONFIG.categoryStartY;
    requestAnimationFrame(render);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("load", init);