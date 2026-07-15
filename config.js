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
        startX: 22,
        startY: 80,
        gapY: 58,
        staggerX: 18,
        sizeRandom: 0.1,
        itemStep: 148,

        featuredHeightRatio: 0.88,
        featuredOffsetRight: 50,
        featuredAlign: 'right',

        titleOffsetX: 260,
        titleOffsetY: 0,
        titleFontSize: 13,
        titleLineHeight: 18,

        scrollSensitivity: 0.02,
        snapFactor: 0.08,
        snapThreshold: 0.01,
        transitionLength: 0.8
    },

    // ========== 视图切换动画配置 ==========
    viewTransitionDuration: 0.7,
    viewTransitionDelay: 0.012,

    // ========== 入场动画配置 ==========
    enterDuration: 1.2,
    enterMaxDelay: 0.4,
    enterOffsetRange: 900
};

// ==================== 分类配置（和下拉菜单一一对应） ====================
const CATEGORIES = ['People', 'Portraits', 'Nature', 'B&W', 'Still life', 'Commercial'];

// ==================== 图片数据配置（type字段对应分类名） ====================
const IMAGES = Array.from({ length: 38 }, (_, i) => ({
    src: `https://picsum.photos/seed/snake-${i}/800/1200`,
    title: `Project ${i + 1}`,
    subtitle: i % 3 === 0 ? '' : `Series ${i + 1}`,
    // 平均分配到6个分类，你可以手动修改每张图的type自定义分类归属
    type: CATEGORIES[Math.floor(i / (38 / CATEGORIES.length))]
}));