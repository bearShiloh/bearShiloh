// ==================== 原有全局配置（完全保留不动） ====================
const CONFIG = {
    // ========== 蛇形画廊配置（Logo触发） ==========
    gallery: {
        featuredWidth: 600,       // 大图宽度，改这个
        featuredHeight: 450,      // 大图高度，改这个
        featuredOffsetLeft: 80,   // 大图左边距
        featuredOffsetBottom: 80, // 大图底边距
        arcHeight: 80,        // 弧度高度，值越大弯曲越明显，30-60效果最佳
        textEnabled: true,    // 缩略图文字开关
        textFontSize: 12,     // 文字基础字号
        textColor: '#E5E7EB', // 文字颜色
        textOffsetY: 6,       // 文字距离图片底部的间距
        perspectiveEnabled: true,    // 球面透视总开关
        sphereRadius: 1400,          // 球面半径，值越大弧度越平缓、越接近平面；越小弯曲越夸张
        perspectiveStrength: 1.3,    // 透视强度，值越大近大远小的对比越强烈
        depthFade: 0.25,             // 边缘透明度衰减，0为完全不衰减，越大边缘越透明
        rows: 3,
        colsPerRow: 10,
        thumbBaseWidth: 180,
        thumbHeightMin: 220,
        thumbHeightMax: 118,
        gapX: 142,
        gapY: 172,
        startX: 80,        // 边缘边距，保持原有数值即可
        featuredOffsetLeft: 80, //【新增】左下角大图左边距
        startY: 106,
        staggerX: 20,
        staggerY: 16,
        sizeRandom: 0.12,

        featuredWidth: 500,
        featuredHeight: 730,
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

        scrollSensitivity: 0.008,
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
    enterOffsetRange: 900,
    flow: {
        visibleCount: 25,        // 一屏同时显示的元素数量
        baseWidth: 120,         // 图片基础宽度
        baseHeight: 160,        // 图片基础高度
        minScale: 0.35,         // 上下两端最小缩放
        maxScale: 1.35,         // 中间最大缩放
        arcWidth: 420,          // S型左右摆动幅度
        diagonalOffset: 80,     // 整体斜向偏移量，越大蛇形带越斜
        speed: 1.65,            // 自动流动速度，越大越快
        hasBorder: true,        // 图片白边开关
        titleFontSize: 13,      // 标题基础字号
        subtitleFontSize: 11,   // 副标题基础字号
        titleColor: '#E5E7EB',  // 标题颜色
        subtitleColor: '#94A3B8',   // 副标题颜色
        // 新增：交互控制
        scrollSensitivity: 1.08, // 滚轮灵敏度，值越大滚动越快
        smoothFactor: 0.1,       // 滚动平滑度，越小越丝滑

        // 新增：文字位置控制（负数往左，正数往右，单位px）
        textOffsetX: -304,        // 文字水平偏移，默认在图片左侧24px处
    }
};

// ==================== Explore专用分类配置（完全和Projects分离） ====================
const CATEGORIES = ['People', 'Portraits', 'Nature', 'B&W', 'Still life', 'Commercial'];

// ==================== Explore专用图片数据（完全和Projects分离） ====================
const IMAGES = Array.from({ length: 38 }, (_, i) => ({
    src: `https://picsum.photos/seed/snake-${i}/800/1200`,
    title: `Project ${i + 1}`,
    subtitle: i % 3 === 0 ? '' : `Series ${i + 1}`,
    type: CATEGORIES[Math.floor(i / (38 / CATEGORIES.length))]
}));

// ==================== 【完全独立】Projects分类视图专属配置 ====================
const PROJECTS_CONFIG = {
    // 左侧分类文字配置
    categoryStartX: 0,
    categoryStartY: 40,
    categoryGapY: 22,
    categoryFontSize: 12,
    categoryColor: '#1a1a1a',
    categoryMutedColor: '#888',
    navHeight: 16,    // 顶部导航栏高度，避免内容被 tab 盖住
    topPadding: 0,   // 导航栏下方的留白间距
    // 横向高亮条配置
    lineHeight: 18,
    lineBgColor: '#f5ede2',
    lineTextOffsetX: 260,

    // hover缩略图网格配置
    thumbGridStartX: 260,
    thumbGridStartY: 60,
    thumbGapX: 120,
    thumbGapY: 140,
    thumbBaseWidth: 70,
    thumbBaseHeight: 90,
    thumbSizeRandom: 0.15,
    thumbStagger: 18,
    thumbFadeDuration: 0.3,

    // 右侧大图轮播配置
    featuredHeightRatio: 0.92,
    featuredOffsetRight: 40,
    carouselInterval: 3500,
    carouselFadeDuration: 0.8,

    // 入场动画配置
    enterOffsetY: 25,
    enterDuration: 0.7
};

// ==================== 【完全独立】Projects专属数据源（和Explore完全不共用） ====================
const PROJECTS_DATA = [
    { name: 'Airbnb', year: 'cadaques. 2020.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/airbnb-${i}/800/1200`) },
    { name: 'Beneath the waters', year: '2021.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/water-${i}/800/1200`) },
    { name: 'Cara magazine', year: 'issue 12.', images: Array.from({ length: 7 }, (_, i) => `https://picsum.photos/seed/cara-${i}/800/1200`) },
    { name: 'Carhartt SS23', year: '2023.', images: Array.from({ length: 9 }, (_, i) => `https://picsum.photos/seed/carhartt-${i}/800/1200`) },
    { name: 'Egon Lab x BTB', year: '2022.', images: Array.from({ length: 5 }, (_, i) => `https://picsum.photos/seed/egon-${i}/800/1200`) },
    { name: 'Esplús', year: '2019.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/esplus-${i}/800/1200`) },
    { name: 'Flesh and bone', year: '2020.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/flesh-${i}/800/1200`) },
    { name: 'Goat', year: '2022.', images: Array.from({ length: 7 }, (_, i) => `https://picsum.photos/seed/goat-${i}/800/1200`) },
    { name: 'Greece', year: '2021.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/greece-${i}/800/1200`) },
    { name: 'Hawaii', year: '2020.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/hawaii-${i}/800/1200`) },
    { name: 'Highsnobiety', year: '2023.', images: Array.from({ length: 7 }, (_, i) => `https://picsum.photos/seed/high-${i}/800/1200`) },
    { name: 'i-D magazine', year: 'issue 365.', images: Array.from({ length: 9 }, (_, i) => `https://picsum.photos/seed/idmag-${i}/800/1200`) },
    { name: 'Ida sply', year: '2022.', images: Array.from({ length: 5 }, (_, i) => `https://picsum.photos/seed/ida-${i}/800/1200`) },
    { name: 'India', year: '2019.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/india-${i}/800/1200`) },
    { name: 'London', year: '2021.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/london-${i}/800/1200`) },
    { name: 'Los chavales', year: '2020.', images: Array.from({ length: 7 }, (_, i) => `https://picsum.photos/seed/chavales-${i}/800/1200`) },
    { name: 'María', year: '2022.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/maria-${i}/800/1200`) },
    { name: 'Mango home', year: '2023.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/mango-${i}/800/1200`) },
    { name: 'Mango man', year: '2023.', images: Array.from({ length: 7 }, (_, i) => `https://picsum.photos/seed/mangoman-${i}/800/1200`) },
    { name: 'Mexico', year: '2021.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/mexico-${i}/800/1200`) },
    { name: 'New woman generation', year: '2022.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/newwoman-${i}/800/1200`) },
    { name: 'Parkour diaries', year: '2020.', images: Array.from({ length: 7 }, (_, i) => `https://picsum.photos/seed/parkour-${i}/800/1200`) },
    { name: 'Portraits', year: '2019.', images: Array.from({ length: 9 }, (_, i) => `https://picsum.photos/seed/portrait-${i}/800/1200`) },
    { name: 'Pull and bear', year: '2021.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/pullbear-${i}/800/1200`) },
    { name: 'Provenza', year: '2022.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/provenza-${i}/800/1200`) },
    { name: 'Simuero', year: '2023.', images: Array.from({ length: 7 }, (_, i) => `https://picsum.photos/seed/simuero-${i}/800/1200`) },
    { name: 'The essentials', year: '2022.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/essentials-${i}/800/1200`) },
    { name: 'The manual review', year: 'issue 08.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/manual-${i}/800/1200`) },
    { name: 'Vidalita del mar', year: '2021.', images: Array.from({ length: 7 }, (_, i) => `https://picsum.photos/seed/vidalita-${i}/800/1200`) },
    { name: 'Vietnam', year: '2019.', images: Array.from({ length: 8 }, (_, i) => `https://picsum.photos/seed/vietnam-${i}/800/1200`) },
    { name: 'Wales Bonner', year: '2023.', images: Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/wales-${i}/800/1200`) }
];

const CONTACT_CONFIG = {
    // 可自定义的文本内容
    title: 'SHILOH',
    phone: '15014393052',
    email: 'SHILOH@email.com',

    // 样式配置
    titleFontSize: 72,
    textFontSize: 14,
    titleColor: '#1a1a1a',
    textColor: '#666666',
    lineColor: '#1a1a1a',
    lineWidth: 40, // 分隔小横线宽度

    // 布局位置
    contentLeftRatio: 0.1, // 内容左边距占屏幕宽度的比例（左对齐更有设计感）
    contentCenterOffset: 0, // 整体垂直居中偏移量，正数向下，负数向上

    // 间距配置
    titleBottomGap: 60, // 标题和分隔线的间距
    textGap: 18, // 电话和邮箱的行间距

    // 动画配置
    transitionDuration: 0.8, // 整体切换过渡时长
    enterOffsetY: 40, // 文字入场时从上方偏移的距离
    contentFadeDelay: 0.25 // 文字延迟淡入时间（等原有内容先淡出一部分）
};

// ==================== 移动端专属配置 ====================
const MOBILE_CONFIG = {
    breakpoint: 768, // 移动端断点，宽度小于此值自动切换移动端视图
    featuredTopOffset: 60, // 顶部大图距离导航栏的间距
    featuredWidthRatio: 0.85, // 大图宽度占屏幕比例
    featuredHeightRatio: 0.55, // 大图高度占屏幕比例

    titleOffsetX: 24, // 标题左边距
    titleOffsetY: 20, // 标题距离大图底部的间距
    titleFontSize: 20,
    subtitleFontSize: 14,

    thumbAreaHeight: 100, // 底部缩略图区域高度
    thumbWidth: 60,
    thumbHeight: 80,
    thumbGap: 16,
    thumbStartX: 24,
    thumbBottomOffset: 30,

    scrollSensitivity: 0.008, // 滑动灵敏度
    smoothFactor: 0.1, // 切换平滑度
    transitionScale: 0.9 // 切换时非当前图片的缩放比例
};

// 工作经历S型流动页专属数据
const FLOW_DATA = [
    { src: "https://picsum.photos/seed/snake-1/800/1200", title: "XX公司 / 视觉设计师", subtitle: "2024.01 - 至今" },
    { src: "https://picsum.photos/seed/snake-1/800/1200", title: "XX工作室 / 摄影企划", subtitle: "2022.06 - 2023.12" },
    { src: "https://picsum.photos/seed/snake-1/800/1200", title: "XX品牌 / 插画合作", subtitle: "2022.01 - 2022.05" },
    { src: "https://picsum.photos/seed/snake-1/800/1200", title: "自由职业 / 商业拍摄", subtitle: "2021.03 - 2021.12" },
    { src: "https://picsum.photos/seed/snake-1/800/1200", title: "XX传媒 / 美术指导", subtitle: "2019.07 - 2021.02" },
    { src: "https://picsum.photos/seed/snake-1/800/1200", title: "XX设计公司 / 实习生", subtitle: "2018.09 - 2019.06" }
];