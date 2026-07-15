// ==================== 全局配置参数 ====================
const CONFIG = {
    // ========== Projects 蛇形画廊配置 ==========
    gallery: {
        rows: 3,
        colsPerRow: 13,
        thumbBaseWidth: 82,
        thumbHeightMin: 88,
        thumbHeightMax: 118,
        gapX: 142,
        gapY: 172,
        startX: 42,
        startY: 106,
        staggerX: 20,
        staggerY: 16,
        sizeRandom: 0.12,

        featuredWidth: 450,
        featuredHeight: 540,
        featuredOffsetRight: 70,
        featuredOffsetBottom: 70,

        scrollSensitivity: 0.017,
        smoothFactor: 0.08,
        snapFactor: 0.06,
        snapThreshold: 0.01,
        transitionLength: 1.2,
        scaleOutFactor: 0.62,
        snapHideDuration: 0.3,
        leftSnapHideDuration: 0.35
    },

    // ========== Explore 左侧列表配置 ==========
    list: {
        startX: 25,       // 列表左侧边距
        startY: 80,       // 列表顶部边距
        gapY: 62,         // 图片垂直间距
        staggerX: 35,     // 横向错落幅度
        sizeRandom: 0.12,

        scrollSensitivity: 0.02, // 列表滚动灵敏度
        snapFactor: 0.08,
        snapThreshold: 0.01,
        transitionLength: 1.0
    },

    // ========== 视图切换动画配置 ==========
    viewTransitionDuration: 0.8,  // 切换总时长
    viewTransitionDelay: 0.012,   // 每张图的递进延迟

    // ========== 入场动画配置 ==========
    enterDuration: 1.2,
    enterMaxDelay: 0.4,
    enterOffsetRange: 900
};

// ==================== 图片数据配置 ====================
const IMAGES = Array.from({ length: 38 }, (_, i) => ({
    src: `https://picsum.photos/seed/snake-${i}/450/550`,
    title: `作品 ${i + 1}`,
    subtitle: ''
}));