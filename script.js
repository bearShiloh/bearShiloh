const canvas = document.getElementById("galleryCanvas");
const ctx = canvas.getContext("2d");

const totalImages = IMAGES.length;
let canvasWidth, canvasHeight;

// ========== 路径点位 ==========
let galleryPathPoints = [];
let listPathPoints = [];
let galleryPathLength = 0;

// ========== 图片对象 ==========
let imageObjects = [];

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

// ========== 视图切换状态 ==========
let currentView = 'gallery'; // gallery / list
let isViewTransitioning = false;
let viewTransitionProgress = 0;
let viewTransitionDirection = 'toList'; // toList / toGallery

// ========== 入场动画状态 ==========
let isEntering = true;
let enterTimer = 0;

// ==================== 工具函数 ====================
function lerp(a, b, t) {
    return a + (b - a) * t;
}
function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}
function random(min, max) {
    return Math.random() * (max - min) + min;
}
function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}
function easeInQuad(t) {
    return t * t;
}
// 掉落缓动：先快后慢，贴合自然下落感
function dropEase(t) {
    if (t < 0.75) return easeInQuad(t / 0.75) * 0.92;
    return 0.92 + (1 - easeOutCubic((t - 0.75) / 0.25)) * 0.08;
}
function getLoopIndex(index) {
    return ((index % totalImages) + totalImages) % totalImages;
}

// ==================== 画布初始化 ====================
function resizeCanvas() {
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    ctx.scale(dpr, dpr);

    generateGalleryPath();
    generateListPath();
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
        const height = CONFIG.gallery.thumbHeightMin * hRand + random(0, 30);
        // 横向错落，模拟原站斜向排列感
        const xOffset = Math.sin(i * 0.45) * cfg.staggerX + random(-8, 8);

        listPathPoints.push({
            x: cfg.startX + xOffset,
            y: currentY,
            width, height
        });
        currentY += height + cfg.gapY;
    }
}

// ==================== 初始化图片 ====================
function initImages() {
    imageObjects = [];
    IMAGES.forEach((item, i) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = item.src;
        imageObjects.push({
            id: i,
            img,
            loaded: false,
            hasBorder: Math.random() > 0.4,
            enterOffsetX: random(-CONFIG.enterOffsetRange, CONFIG.enterOffsetRange),
            enterOffsetY: random(-CONFIG.enterOffsetRange * 0.8, CONFIG.enterOffsetRange * 0.8),
            enterDelay: random(0, CONFIG.enterMaxDelay)
        });
        img.onload = () => { imageObjects[i].loaded = true; };
    });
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

    // 左上移出
    if (pos < 0) {
        const first = galleryPathPoints[0];
        const t = Math.abs(pos) / trans;
        return {
            x: first.x,
            y: first.y - t * 90,
            width: first.width * (1 - t * (1 - cfg.scaleOutFactor)),
            height: first.height * (1 - t * (1 - cfg.scaleOutFactor)),
            opacity: clamp(1 - t, 0, 1) * leftHide,
            isFeatured: false,
            shadowBlur: 0
        };
    }
    // 轨道内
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
    // 轨道末端→右下角大图
    if (pos > galleryPathLength - 1 && pos <= galleryPathLength) {
        const last = galleryPathPoints[galleryPathLength - 1];
        const t = (pos - (galleryPathLength - 1)) / 1;
        return {
            x: lerp(last.x, featuredX, t),
            y: lerp(last.y, featuredY, t),
            width: lerp(last.width, cfg.featuredWidth, t),
            height: lerp(last.height, cfg.featuredHeight, t),
            opacity: 1,
            isFeatured: t > 0.3,
            shadowBlur: 42 * t
        };
    }
    // 右侧移出
    if (pos > galleryPathLength) {
        const t = (pos - galleryPathLength) / trans;
        const opacity = clamp(1 - t, 0, 1) * rightHide;
        return {
            x: featuredX + t * 180,
            y: featuredY + t * 60,
            width: cfg.featuredWidth * (1 - t * (1 - cfg.scaleOutFactor)),
            height: cfg.featuredHeight * (1 - t * (1 - cfg.scaleOutFactor)),
            opacity,
            isFeatured: true,
            shadowBlur: 42 * (1 - t) * rightHide
        };
    }
    return { x: 0, y: 0, width: 0, height: 0, opacity: 0, isFeatured: false, shadowBlur: 0 };
}

// ==================== 列表视图：图片状态计算（环形循环） ====================
function getListState(index, offset) {
    const cfg = CONFIG.list;
    const pos = index - offset;
    const loopPos = ((pos % totalImages) + totalImages) % totalImages;
    // 计算垂直偏移，实现循环滚动
    const yOffset = (pos - loopPos) * (listPathPoints[0].height + cfg.gapY);

    const point = listPathPoints[loopPos];
    const trans = cfg.transitionLength;

    // 顶部移出淡出
    if (pos < -0.5) {
        const t = Math.abs(pos + 0.5) / trans;
        return {
            x: point.x,
            y: point.y + yOffset - t * 60,
            width: point.width * (1 - t * 0.3),
            height: point.height * (1 - t * 0.3),
            opacity: clamp(1 - t, 0, 1),
            isFeatured: false,
            shadowBlur: 0
        };
    }
    // 底部移出淡出
    if (pos > totalImages - 0.5) {
        const t = (pos - (totalImages - 0.5)) / trans;
        return {
            x: point.x,
            y: point.y + yOffset + t * 60,
            width: point.width * (1 - t * 0.3),
            height: point.height * (1 - t * 0.3),
            opacity: clamp(1 - t, 0, 1),
            isFeatured: false,
            shadowBlur: 0
        };
    }

    // 正常缩略图
    return {
        x: point.x,
        y: point.y + yOffset,
        width: point.width,
        height: point.height,
        opacity: 1,
        isFeatured: false,
        shadowBlur: 0
    };
}

// ==================== 滚轮事件 ====================
window.addEventListener("wheel", (e) => {
    if (isEntering || isViewTransitioning) return;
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

// ==================== Tab切换事件 ====================
document.getElementById('exploreBtn').addEventListener('click', () => {
    if (currentView === 'list' || isViewTransitioning) return;
    currentView = 'list';
    isViewTransitioning = true;
    viewTransitionProgress = 0;
    viewTransitionDirection = 'toList';
    // 切换时同步当前索引，保持视觉连贯
    const currentIndex = Math.round(galleryCurrentOffset);
    listTargetOffset = currentIndex;
    listCurrentOffset = currentIndex;
});

document.getElementById('projectsBtn').addEventListener('click', () => {
    if (currentView === 'gallery' || isViewTransitioning) return;
    currentView = 'gallery';
    isViewTransitioning = true;
    viewTransitionProgress = 0;
    viewTransitionDirection = 'toGallery';
    // 切换时同步索引，限制在画廊路径长度内
    const currentIndex = Math.round(listCurrentOffset) % galleryPathLength;
    galleryTargetOffset = currentIndex;
    galleryCurrentOffset = currentIndex;
});

// ==================== 主渲染循环 ====================
function render() {
    const deltaTime = 1 / 60;
    const now = performance.now();

    // 1. 入场动画
    if (isEntering) {
        enterTimer += deltaTime;
        if (enterTimer >= CONFIG.enterDuration + CONFIG.enterMaxDelay) {
            isEntering = false;
            galleryLastWheelTime = 0;
            listLastWheelTime = 0;
        }
    }

    // 2. 视图切换动画
    if (isViewTransitioning) {
        viewTransitionProgress += deltaTime / CONFIG.viewTransitionDuration;
        if (viewTransitionProgress >= 1) {
            viewTransitionProgress = 1;
            isViewTransitioning = false;
        }
    }

    // 3. 画廊吸附逻辑
    if (currentView === 'gallery' && !isEntering && !isViewTransitioning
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
    if (galleryIsSnapping) {
        gallerySnapTimer += deltaTime;
        if (gallerySnapTimer >= Math.max(CONFIG.gallery.snapHideDuration, CONFIG.gallery.leftSnapHideDuration)) {
            galleryIsSnapping = false;
            gallerySnapCompleted = true;
        }
    }

    // 4. 列表吸附逻辑
    if (currentView === 'list' && !isEntering && !isViewTransitioning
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
    if (listIsSnapping) {
        listSnapTimer += deltaTime;
        if (listSnapTimer >= 0.3) {
            listIsSnapping = false;
            listSnapCompleted = true;
        }
    }

    // 5. 平滑插值
    galleryCurrentOffset = lerp(galleryCurrentOffset, galleryTargetOffset, CONFIG.gallery.smoothFactor);
    listCurrentOffset = lerp(listCurrentOffset, listTargetOffset, CONFIG.gallery.smoothFactor);

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // 6. 渲染所有图片
    const renderCount = currentView === 'gallery' ? galleryPathLength + 3 : totalImages + 2;
    const startIdx = currentView === 'gallery'
        ? Math.floor(galleryCurrentOffset) - 2
        : Math.floor(listCurrentOffset) - 2;

    for (let i = startIdx; i < startIdx + renderCount; i++) {
        const imgIdx = getLoopIndex(i);
        const item = imageObjects[imgIdx];
        if (!item.loaded) continue;

        // 两个视图的基础状态
        const galleryState = getGalleryState(i, galleryCurrentOffset);
        const listState = getListState(i, listCurrentOffset);

        // 视图切换插值
        let finalState = galleryState;
        if (isViewTransitioning || currentView === 'list') {
            // 每张图递进延迟，形成依次移动的效果
            const delay = imgIdx * CONFIG.viewTransitionDelay;
            let itemProgress = 0;

            if (viewTransitionDirection === 'toList') {
                itemProgress = clamp((viewTransitionProgress - delay) / (1 - delay), 0, 1);
            } else {
                // 切回画廊：反向延迟，从下往上归位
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
                isFeatured: galleryState.isFeatured && progress < 0.5,
                shadowBlur: galleryState.shadowBlur * (1 - progress)
            };
        }

        // 入场动画叠加
        if (isEntering && !isViewTransitioning) {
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

        // 绘制
        ctx.save();
        ctx.globalAlpha = finalState.opacity;

        if (item.hasBorder) {
            ctx.fillStyle = "#ffffff";
            const border = finalState.isFeatured ? 8 : 4;
            ctx.fillRect(
                finalState.x - border,
                finalState.y - border,
                finalState.width + border * 2,
                finalState.height + border * 2
            );
        }

        if (finalState.isFeatured && finalState.shadowBlur > 0) {
            ctx.shadowColor = "rgba(0, 0, 0, 0.12)";
            ctx.shadowBlur = finalState.shadowBlur;
            ctx.shadowOffsetY = 18 * (finalState.shadowBlur / 42);
        }

        ctx.drawImage(item.img, finalState.x, finalState.y, finalState.width, finalState.height);
        ctx.restore();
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
    requestAnimationFrame(render);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("load", init);