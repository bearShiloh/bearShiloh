const canvas = document.getElementById("galleryCanvas");
const ctx = canvas.getContext("2d");

const totalImages = IMAGES.length;
const totalProjectsCategories = PROJECTS_DATA.length;
let canvasWidth, canvasHeight;

// ========== 路径点位 & 分类缓存 ==========
let galleryPathPoints = [];
let listPathPoints = [];
let galleryPathLength = 0;
let projectsThumbCache = {};

// ========== 图片对象 & 分类索引映射 ==========
let imageObjects = [];
let categoryIndexMap = {};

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

// ========== 【新增】工作经历S型流动页状态 ==========
let flowOffset = 0;
let flowImageObjects = [];

// ========== 移动端视图状态 ==========
let isMobile = false;
let mobileCurrentIndex = 0;
let mobileTargetIndex = 0;
let mobileTouchStartY = 0;
let mobileTouchDelta = 0;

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

// ==================== 生成蛇形画廊路径（新增弧度效果） ====================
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

            // 新增：正弦曲线计算弧度偏移，每行中间高、两边低，形成自然弧形
            const arcRatio = col / (cfg.colsPerRow - 1); // 0~1 比例
            const arcOffsetY = Math.sin(arcRatio * Math.PI) * cfg.arcHeight;
            // 奇数行反向弧度，形成波浪形蛇形路径（不需要可注释掉，统一用正弧度）
            const rowArcY = isEvenRow ? arcOffsetY : -arcOffsetY;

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

// ==================== 【新增】初始化流动页图片 ====================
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
            randomOffsetX: random(-30, 30),
            randomScale: random(0.9, 1.1),
            randomDelay: random(0, 0.15)
        });
        img.onload = () => { flowImageObjects[i].loaded = true; };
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
    initFlowImages(); // 新增：初始化流动页图片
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

// ==================== 原有画廊+列表视图渲染（新增缩略图文字描述） ====================
function renderGalleryListView() {
    const cfg = CONFIG.gallery;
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

        // 新增：画廊缩略图下方文字描述（仅画廊视图、非大图状态显示，不影响其他页面）
        if (currentView === 'gallery' && !finalState.isFeatured && cfg.textEnabled) {
            const imgData = IMAGES[imgIdx];
            const scaleRatio = finalState.width / cfg.thumbBaseWidth;
            const fontSize = cfg.textFontSize * scaleRatio;

            ctx.fillStyle = cfg.textColor;
            ctx.font = `${fontSize}px Inter, sans-serif`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(
                imgData.title,
                finalState.x,
                finalState.y + finalState.height + cfg.textOffsetY * scaleRatio
            );
        }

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

// ==================== 【新增】工作经历S型流动页渲染 ====================
function renderFlowView() {
    const cfg = CONFIG.flow;
    const total = flowImageObjects.length;
    if (total === 0) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const itemGap = canvasHeight / cfg.visibleCount;

    for (let i = 0; i < total + cfg.visibleCount; i++) {
        const idx = i % total;
        const item = flowImageObjects[idx];
        if (!item.loaded) continue;

        let baseY = i * itemGap + flowOffset;

        while (baseY < -itemGap * 2) {
            baseY += total * itemGap;
        }
        while (baseY > canvasHeight + itemGap * 2) {
            baseY -= total * itemGap;
        }

        const progress = baseY / canvasHeight;

        const scaleCurve = Math.sin(progress * Math.PI);
        const finalScale = (cfg.minScale + scaleCurve * (cfg.maxScale - cfg.minScale)) * item.randomScale;

        const arcX = Math.sin(progress * Math.PI * 2) * cfg.arcWidth;
        const baseX = canvasWidth / 2 + arcX + item.randomOffsetX;

        const imgWidth = cfg.baseWidth * finalScale;
        const imgHeight = cfg.baseHeight * finalScale;
        const finalX = baseX - imgWidth / 2;
        const finalY = baseY - imgHeight / 2;

        const opacity = clamp(scaleCurve * 1.5, 0, 1);
        if (opacity <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = opacity;

        if (cfg.hasBorder) {
            const border = 4 * finalScale;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(finalX - border, finalY - border, imgWidth + border * 2, imgHeight + border * 2);
        }

        ctx.drawImage(item.img, finalX, finalY, imgWidth, imgHeight);

        const textY = finalY + imgHeight + 8 * finalScale;
        const titleSize = cfg.titleFontSize * finalScale;
        const subtitleSize = cfg.subtitleFontSize * finalScale;

        ctx.textAlign = 'center';
        ctx.fillStyle = cfg.titleColor;
        ctx.font = `${titleSize}px Inter, sans-serif`;
        ctx.fillText(item.title, baseX, textY);

        ctx.fillStyle = cfg.subtitleColor;
        ctx.font = `${subtitleSize}px Inter, sans-serif`;
        ctx.fillText(item.subtitle, baseX, textY + subtitleSize + 4);

        ctx.restore();
    }
}
