// ============================================================
//  shiloh 作品集 — 全站配置文件
//  所有图片、文案、颜色、参数都在这里改
// ============================================================

// ===== 站点基本信息 =====
const SITE = {
    name: 'shiloh',
    email: 'mhalfoon@yeah.net',
    copyright: '© 2026 shiloh',
    status: 'Available for freelance',
};

// ===== 首页马赛克画廊配置 =====
const GALLERY_CONFIG = {
    // —— 网格与图片尺寸 ——
    cellSize: 195,        // 每个格子的边长（像素），值越大格子越稀疏，值越小格子越密集
    imageSize: 178,       // 格子里图片的显示尺寸（像素），必须 ≤ cellSize，留出的空间就是格子之间的间距
    gap: 25,              // 图片之间的间距（像素），值越大图片离得越远，值越小越紧凑

    // —— 自动漂移速度 ——
    // 负数表示往左上角移动，正数表示往右下角移动；绝对值越大速度越快
    autoSpeedX: -0.7,     // 水平方向速度（每帧移动的像素），负值 = 向左飘
    autoSpeedY: -0.64,    // 垂直方向速度（每帧移动的像素），负值 = 向上飘

    // —— 拖拽手感 ——
    friction: 0.95,       // 松手后的「惯性滑行」衰减系数（0~1），越接近1滑得越远，越小停得越快
    dragSensitivity: 1,   // 鼠标拖拽的灵敏度倍率，>1 拖得更快，<1 拖得更慢

    // —— 马赛克清晰度控制 ——
    // 以屏幕中心为原点，距离越远越模糊（马赛克）
    mosaicLevels: 100,    // 马赛克的最大模糊等级，值越大最糊的地方越模糊；值越小整体越清晰
    clearRadius: 0.40,    // 中心「清晰区」的半径比例（0~1），值越大 → 中间清晰的图片越多
    mosaicStartRadius: 0.52, // 从哪个半径开始「出现」马赛克（0~1），值越大 → 清晰范围越大，马赛克越晚出现
    fadeOutRadius: 0.95,  // 图片完全消失（透明）的半径比例（0~1），值越大 → 边缘的图片消失得越晚，能看到更多图片

    // —— 拖拽时 3D 凹陷效果 ——
    warpStrength: 0.35,   // 凹陷的「深度」，值越大边缘收缩越明显（像被吸进屏幕）；0 = 关闭凹陷
    warpSpeed: 0.06,      // 凹陷效果的过渡速度，值越大变形跟手越快，值越小越柔和缓慢
};

// ===== 首页画廊图片（数量不限，自动循环） =====
const GALLERY_IMAGES = [
    './demoimg.jpg',
    './demoimg2.jpg',
    './demoimg3.jpg',
    './demoimg3.jpg',
    './demoimg3.jpg',
];

// ===== 分类配置 =====
// id: 路由标识 | en/zh: 导航显示 | color: 分类页背景色 | subFilters: 子分类筛选
const CATEGORIES = [
    {
        id: 'design-project',
        en: 'Design Project',
        zh: '时尚作品集',
        navLabel: 'Design Project/时尚作品集', // 底部大导航显示的文字
        heroTitle: 'Design Project',
        color: '#c0392b',         // 红色
        textColor: '#fff',        //文字颜色
    },
    {
        id: 'portfolio',
        en: 'Portfolio',
        zh: '设计企划',
        navLabel: 'Portfolio/设计企划', // 底部大导航显示的文字
        heroTitle: 'Portfolio',
        color: '#f1c40f',        // 黄色
        textColor: '#111',     //文字颜色
    },
    {
        id: 'illustration',
        en: 'Illustration',
        zh: '时尚插画',
        navLabel: 'Illustration/时尚插画', // 底部大导航显示的文字
        heroTitle: 'Illustration',
        color: '#27ae60',        // 绿色
        textColor: '#fff',
    },
    {
        id: 'resume',
        en: 'Resume',
        zh: '履历',
        navLabel: 'Resume/履历', // 底部大导航显示的文字
        heroTitle: 'Resume',
        color: '#e67e22',        // 橙色
        textColor: '#fff',
    },
    {
        id: 'stylist',
        en: 'Stylist',
        zh: '时尚造型',
        navLabel: 'Stylist/时尚造型', // 底部大导航显示的文字
        heroTitle: 'Stylist',
        color: '#e84393',        // 粉色
        textColor: '#fff',
    },
];

// ===== 各分类下的作品条目 =====
// 每个分类放占位数据，替换成你自己的内容即可
const CATEGORY_ITEMS = {
    'design-project': [
        { id: 'dp1', title: 'Placeholder Title1', desc: 'desc1', image: './demoimg.jpg', link: '#', },
        { id: 'dp2', title: 'Placeholder Title2', desc: 'desc2', image: './demoimg2.jpg', link: '#' },
        { id: 'dp2', title: 'Placeholder Title3', desc: 'desc3', image: './demoimg3.jpg', link: '#' },
    ],
    'portfolio': [
        { id: '1', title: 'Placeholder Title3', desc: 'desc3', image: './demoimg3.jpg', link: '#' },
        { id: '2', title: 'Placeholder Title2', desc: 'desc2', image: './demoimg2.jpg', link: '#' },
        { id: '3', title: 'Placeholder Title1', desc: 'desc1', image: './demoimg.jpg', link: '#', },
    ],
    'illustration': [
        { id: '1', title: 'Placeholder Title3', desc: 'desc3', image: './demoimg3.jpg', link: '#' },
        { id: '2', title: 'Placeholder Title2', desc: 'desc2', image: './demoimg2.jpg', link: '#' },
        { id: '3', title: 'Placeholder Title1', desc: 'desc1', image: './demoimg.jpg', link: '#', },
    ],
    'resume': [
        { id: '1', title: 'Placeholder Title3', desc: 'desc3', image: './demoimg3.jpg', link: '#' },
        { id: '2', title: 'Placeholder Title2', desc: 'desc2', image: './demoimg2.jpg', link: '#' },
        { id: '3', title: 'Placeholder Title1', desc: 'desc1', image: './demoimg.jpg', link: '#', },
    ],
    'stylist': [
        { id: '1', title: 'Placeholder Title3', desc: 'desc3', image: './demoimg3.jpg', link: '#' },
        { id: '2', title: 'Placeholder Title2', desc: 'desc2', image: './demoimg2.jpg', link: '#' },
        { id: '3', title: 'Placeholder Title1', desc: 'desc1', image: './demoimg.jpg', link: '#', },
    ],
};

// ===== 顶部导航（首页用） =====
const TOP_NAV = [
    { en: 'Design Project', zh: '时尚作品集', category: 'design-project' },
    { en: 'Portfolio', zh: '设计企划', category: 'portfolio' },
    { en: 'Illustration', zh: '时尚插画', category: 'illustration' },
    { en: 'Resume', zh: '履历', category: 'resume' },
    { en: 'Stylist', zh: '时尚造型', category: 'stylist' },
];
