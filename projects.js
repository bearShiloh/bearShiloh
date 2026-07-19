// ========== Projects分类视图专属状态 ==========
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