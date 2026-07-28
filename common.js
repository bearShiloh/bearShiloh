// ========== 全局基础变量 ==========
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

// ========== 视图切换总状态 ==========
let currentView = 'flow';
let isViewTransitioning = false;
let viewTransitionProgress = 0;
let viewTransitionDirection = 'toList';

// ========== 入场动画状态 ==========
let isEntering = true;
let enterTimer = 0;

// ========== 移动端基础状态 ==========
let isMobile = false;

// ========== Contact过渡状态 ==========
let isContactTransitioning = false;
let contactTransitionProgress = 0;
let contactFromView = '';
let contactEnterProgress = 0;

// ==================== 通用工具函数 ====================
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

// ==================== 画布初始化 & 尺寸更新 ====================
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
    initFlowImages();
}
document.getElementById('workFlowBtn').addEventListener('click', () => {
    if (typeof hidePortfolio === 'function') hidePortfolio();
    if (typeof hideFitting === 'function') hideFitting();
    canvas.style.display = 'block';// 新增这行
    if (isViewTransitioning || isContactTransitioning) return;
    // 清理其他页面的定时器
    if (projectsCarouselTimer) {
        clearInterval(projectsCarouselTimer);
        projectsCarouselTimer = null;
    }
    galleryIsSnapping = false;
    listIsSnapping = false;

    // hideAllPages();
    canvas.style.display = 'block';
    currentView = 'flow';
    flowOffset = 0;
});
// ==================== 全局图片初始化 ====================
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

// ==================== 画廊+列表过渡视图总渲染 ====================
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

        // 画廊缩略图文字描述
        if (currentView === 'gallery' && !finalState.isFeatured && CONFIG.gallery.textEnabled) {
            const imgData = IMAGES[imgIdx];
            const scaleRatio = finalState.width / CONFIG.gallery.thumbBaseWidth;
            const fontSize = CONFIG.gallery.textFontSize * scaleRatio;

            ctx.fillStyle = CONFIG.gallery.textColor;
            ctx.font = `${fontSize}px Inter, sans-serif`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(
                imgData.title,
                finalState.x,
                finalState.y + finalState.height + CONFIG.gallery.textOffsetY * scaleRatio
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

// ==================== 全局事件监听 ====================
// 滚轮事件
// ==================== 滚轮事件 ====================
window.addEventListener("wheel", (e) => {

    // 新增：作品集页面允许原生滚动
    if (currentView === 'portfolio' || currentView === 'fitting') return;

    if (isEntering || isViewTransitioning || isContactTransitioning) return;

    if (isMobile) return;
    e.preventDefault();

    // 工作经历流动页滚动
    if (currentView === 'flow') {
        flowTargetOffset += e.deltaY * CONFIG.flow.scrollSensitivity;
        return;
    }

    // 其他页面原有逻辑
    if (currentView === 'projects' || currentView === 'contact') return;

    if (currentView === 'gallery') {
        galleryTargetOffset -= e.deltaY * CONFIG.gallery.scrollSensitivity;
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

// 移动端触摸事件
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
    mobileTargetIndex = mobileCurrentIndex + deltaIndex;
}, { passive: true });

canvas.addEventListener('touchend', () => {
    if (!isMobile || currentView === 'contact') return;
    mobileTargetIndex = Math.round(mobileTargetIndex);
    mobileTouchDelta = 0;
}, { passive: true });

// 全局点击事件
canvas.addEventListener('click', (e) => {
    // 移动端缩略图点击
    if (isMobile && currentView !== 'contact') {
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        const cfg = MOBILE_CONFIG;

        const thumbAreaTop = canvasHeight - cfg.thumbAreaHeight;
        if (clickY >= thumbAreaTop) {
            const thumbCenterOffset = (canvasWidth / 2) - (cfg.thumbWidth / 2);
            const relativeX = clickX - thumbCenterOffset;
            const clickIndex = Math.round(relativeX / (cfg.thumbWidth + cfg.thumbGap));
            mobileTargetIndex = clickIndex;
        }
        return;
    }

    // 桌面端Projects分类点击
    if (currentView !== 'projects') return;
    if (projectsHoverCategory < 0) return;

    projectsCurrentCategory = projectsHoverCategory;
    projectsCarouselIndex = 0;
    projectsCarouselNextIndex = 1;
    projectsCarouselFadeProgress = 1;
    restartCarousel();
});

// 鼠标移动事件（Projects hover）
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

// Tab切换事件
document.getElementById('exploreBtn').addEventListener('click', () => {
    if (typeof hidePortfolio === 'function') hidePortfolio();
    if (typeof hideFitting === 'function') hideFitting();
    canvas.style.display = 'block'; // 新增这行
    if (isViewTransitioning || isContactTransitioning) return;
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
    if (typeof hidePortfolio === 'function') hidePortfolio();
    if (typeof hideFitting === 'function') hideFitting();
    canvas.style.display = 'block';// 新增这行
    if (isViewTransitioning || isContactTransitioning) return;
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
    if (typeof hidePortfolio === 'function') hidePortfolio();
    if (typeof hideFitting === 'function') hideFitting();
    canvas.style.display = 'block'; // 新增这行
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

// 分类下拉点击跳转
document.querySelectorAll('.dropdown span').forEach(item => {
    item.addEventListener('click', () => {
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

// Logo点击回到首页
document.getElementById('logoBtn').addEventListener('click', () => {
    if (typeof hidePortfolio === 'function') hidePortfolio();
    if (typeof hideFitting === 'function') hideFitting();
    canvas.style.display = 'block'; // 新增这行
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

    if (isMobile) {
        mobileCurrentIndex = 0;
        mobileTargetIndex = 0;
    }
});

// ==================== 主渲染循环 ====================
function render() {
    const deltaTime = 1 / 60;
    const now = performance.now();
    // 工作经历流动页：平滑滚动 + 无限循环
    if (currentView === 'flow' && flowImageObjects.length > 0) {
        flowCurrentOffset = lerp(flowCurrentOffset, flowTargetOffset, CONFIG.flow.smoothFactor);
        const itemGap = canvasHeight / CONFIG.flow.visibleCount;
        const totalHeight = flowImageObjects.length * itemGap;
        // 循环归一化，防止数值无限增大
        if (flowCurrentOffset > totalHeight) {
            flowCurrentOffset -= totalHeight;
            flowTargetOffset -= totalHeight;
        }
        if (flowCurrentOffset < 0) {
            flowCurrentOffset += totalHeight;
            flowTargetOffset += totalHeight;
        }
    }
    // 全局入场动画
    if (isEntering) {
        enterTimer += deltaTime;
        if (enterTimer >= CONFIG.enterDuration + CONFIG.enterMaxDelay) {
            isEntering = false;
            galleryLastWheelTime = 0;
        }
    }

    // Projects视图入场动画
    if (currentView === 'projects' && projectsEnterProgress < 1) {
        projectsEnterProgress = clamp(projectsEnterProgress + deltaTime / PROJECTS_CONFIG.enterDuration, 0, 1);
    }

    // Projects hover + 轮播进度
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

    // 画廊→列表视图切换动画
    if (isViewTransitioning) {
        viewTransitionProgress += deltaTime / CONFIG.viewTransitionDuration;
        if (viewTransitionProgress >= 1) {
            viewTransitionProgress = 1;
            isViewTransitioning = false;
        }
    }

    // Contact切换过渡动画
    if (isContactTransitioning) {
        contactTransitionProgress += deltaTime / CONTACT_CONFIG.transitionDuration;
        if (contactTransitionProgress >= 1) {
            contactTransitionProgress = 1;
            isContactTransitioning = false;
            currentView = 'contact';
        }
        contactEnterProgress = clamp((contactTransitionProgress - CONTACT_CONFIG.contentFadeDelay) / (1 - CONTACT_CONFIG.contentFadeDelay), 0, 1);
    }

    // 移动端平滑滚动
    if (isMobile && currentView !== 'contact') {
        mobileCurrentIndex = lerp(mobileCurrentIndex, mobileTargetIndex, MOBILE_CONFIG.smoothFactor);
    }

    // 画廊视图吸附逻辑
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

    // 列表视图吸附逻辑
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

    // 平滑插值 + 列表偏移归一化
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

    // 分状态分视图渲染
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
        renderMobileView();
    } else if (currentView === 'projects') {
        renderProjectsView();
    } else if (currentView === 'flow') { // 新增：工作经历流动页
        renderFlowView();
    } else {
        renderGalleryListView();
    }

    requestAnimationFrame(render);
}

// ==================== 初始化入口 ====================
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