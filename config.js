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
    cellSize: 195,
    imageSize: 178,
    gap: 25,
    autoSpeedX: -0.7,
    autoSpeedY: -0.64,
    friction: 0.95,
    dragSensitivity: 1,
    mosaicLevels: 100,
    clearRadius: 0.40,
    mosaicStartRadius: 0.52,
    fadeOutRadius: 0.95,
    warpStrength: 0.35,
    warpSpeed: 0.06,
};

// ===== 首页画廊图片（数量不限，自动循环） =====
const GALLERY_IMAGES = [
    'https://picsum.photos/seed/art0/400/400',
    'https://picsum.photos/seed/art1/400/400',
    'https://picsum.photos/seed/art2/400/400',
    'https://picsum.photos/seed/art3/400/400',
    'https://picsum.photos/seed/art4/400/400',
    'https://picsum.photos/seed/art5/400/400',
    'https://picsum.photos/seed/art6/400/400',
    'https://picsum.photos/seed/art7/400/400',
    'https://picsum.photos/seed/art8/400/400',
    'https://picsum.photos/seed/art9/400/400',
    'https://picsum.photos/seed/art10/400/400',
    'https://picsum.photos/seed/art11/400/400',
    'https://picsum.photos/seed/art12/400/400',
    'https://picsum.photos/seed/art13/400/400',
    'https://picsum.photos/seed/art14/400/400',
    'https://picsum.photos/seed/art15/400/400',
    'https://picsum.photos/seed/art16/400/400',
    'https://picsum.photos/seed/art17/400/400',
    'https://picsum.photos/seed/art18/400/400',
    'https://picsum.photos/seed/art19/400/400',
    'https://picsum.photos/seed/art20/400/400',
    'https://picsum.photos/seed/art21/400/400',
    'https://picsum.photos/seed/art22/400/400',
    'https://picsum.photos/seed/art23/400/400',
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
        color: '#c0392b',        // 红色
        textColor: '#fff',
        subFilters: ['All', 'Editorial', 'Exhibitions', 'Paintings', 'Photography', 'Music'],
    },
    {
        id: 'portfolio',
        en: 'Portfolio',
        zh: '设计企划',
        navLabel: 'Portfolio/设计企划', // 底部大导航显示的文字
        heroTitle: 'Portfolio',
        color: '#f1c40f',        // 黄色
        textColor: '#111',
        subFilters: ['All', 'Editorial', 'Activism', 'Fashion', 'Illustration'],
    },
    {
        id: 'illustration',
        en: 'Illustration',
        zh: '时尚插画',
        navLabel: 'Illustration/时尚插画', // 底部大导航显示的文字
        heroTitle: 'Illustration',
        color: '#27ae60',        // 绿色
        textColor: '#fff',
        subFilters: ['All', 'Fashion', 'Beauty', 'Culture'],
    },
    {
        id: 'resume',
        en: 'Resume',
        zh: '履历',
        navLabel: 'Resume/履历', // 底部大导航显示的文字
        heroTitle: 'Resume',
        color: '#e67e22',        // 橙色
        textColor: '#fff',
        subFilters: ['All', 'Experience', 'Education', 'Awards'],
    },
    {
        id: 'stylist',
        en: 'Stylist',
        zh: '时尚造型',
        navLabel: 'Stylist/时尚造型', // 底部大导航显示的文字
        heroTitle: 'Stylist',
        color: '#e84393',        // 粉色
        textColor: '#fff',
        subFilters: ['All', 'Editorial', 'Commercial', 'Personal'],
    },
];

// ===== 各分类下的作品条目 =====
// 每个分类放占位数据，替换成你自己的内容即可
const CATEGORY_ITEMS = {
    'design-project': [
        { id: 'dp1', tag: 'Editorial', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp1/860/400', link: '#', },
        { id: 'dp2', tag: 'Exhibitions', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp2/612/222', link: '#', images: ['https://picsum.photos/seed/dp2a/800/600', 'https://picsum.photos/seed/dp2b/800/600', 'https://picsum.photos/seed/dp2c/800/600'] },
        { id: 'dp3', tag: 'Paintings', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp3/360/900', link: '#', images: ['https://picsum.photos/seed/dp3a/800/600', 'https://picsum.photos/seed/dp3b/800/600'] },
        { id: 'dp4', tag: 'Photography', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp4/200/900', link: '#', images: ['https://picsum.photos/seed/dp4a/800/600', 'https://picsum.photos/seed/dp4b/800/600', 'https://picsum.photos/seed/dp4c/800/600'] },
        { id: 'dp5', tag: 'Music', title: 'Placeholder Title 05', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp5/600/900', link: '#', images: ['https://picsum.photos/seed/dp5a/800/600', 'https://picsum.photos/seed/dp5b/800/600'] },
        { id: 'dp6', tag: 'Editorial', title: 'Placeholder Title 06', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp6/600/400', link: '#', images: ['https://picsum.photos/seed/dp6a/800/600', 'https://picsum.photos/seed/dp6b/800/600'] },
        { id: 'dp7', tag: 'Editorial', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp1/860/400', link: '#', },
        { id: 'dp8', tag: 'Exhibitions', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp2/612/222', link: '#', images: ['https://picsum.photos/seed/dp2a/800/600', 'https://picsum.photos/seed/dp2b/800/600', 'https://picsum.photos/seed/dp2c/800/600'] },
        { id: 'dp9', tag: 'Paintings', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp3/860/400', link: '#', images: ['https://picsum.photos/seed/dp3a/800/600', 'https://picsum.photos/seed/dp3b/800/600'] },
        { id: 'dp10', tag: 'Photography', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp4/600/400', link: '#', images: ['https://picsum.photos/seed/dp4a/800/600', 'https://picsum.photos/seed/dp4b/800/600', 'https://picsum.photos/seed/dp4c/800/600'] },
        { id: 'dp11', tag: 'Music', title: 'Placeholder Title 05', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp5/600/900', link: '#', images: ['https://picsum.photos/seed/dp5a/800/600', 'https://picsum.photos/seed/dp5b/800/600'] },
        { id: 'dp12', tag: 'Editorial', title: 'Placeholder Title 06', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp6/600/400', link: '#', images: ['https://picsum.photos/seed/dp6a/800/600', 'https://picsum.photos/seed/dp6b/800/600'] },
        { id: 'dp13', tag: 'Editorial', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp1/860/400', link: '#', },
        { id: 'dp14', tag: 'Exhibitions', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp2/612/222', link: '#', images: ['https://picsum.photos/seed/dp2a/800/600', 'https://picsum.photos/seed/dp2b/800/600', 'https://picsum.photos/seed/dp2c/800/600'] },
        { id: 'dp15', tag: 'Paintings', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp3/860/400', link: '#', images: ['https://picsum.photos/seed/dp3a/800/600', 'https://picsum.photos/seed/dp3b/800/600'] },
        { id: 'dp16', tag: 'Photography', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp4/600/400', link: '#', images: ['https://picsum.photos/seed/dp4a/800/600', 'https://picsum.photos/seed/dp4b/800/600', 'https://picsum.photos/seed/dp4c/800/600'] },
        { id: 'dp17', tag: 'Music', title: 'Placeholder Title 05', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp5/600/900', link: '#', images: ['https://picsum.photos/seed/dp5a/800/600', 'https://picsum.photos/seed/dp5b/800/600'] },
        { id: 'dp18', tag: 'Editorial', title: 'Placeholder Title 06', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp6/600/400', link: '#', images: ['https://picsum.photos/seed/dp6a/800/600', 'https://picsum.photos/seed/dp6b/800/600'] },
        { id: 'dp19', tag: 'Editorial', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp1/860/400', link: '#', },
        { id: 'dp20', tag: 'Exhibitions', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp2/612/222', link: '#', images: ['https://picsum.photos/seed/dp2a/800/600', 'https://picsum.photos/seed/dp2b/800/600', 'https://picsum.photos/seed/dp2c/800/600'] },
        { id: 'dp21', tag: 'Paintings', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp3/860/400', link: '#', images: ['https://picsum.photos/seed/dp3a/800/600', 'https://picsum.photos/seed/dp3b/800/600'] },
        { id: 'dp22', tag: 'Photography', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp4/600/400', link: '#', images: ['https://picsum.photos/seed/dp4a/800/600', 'https://picsum.photos/seed/dp4b/800/600', 'https://picsum.photos/seed/dp4c/800/600'] },
        { id: 'dp23', tag: 'Music', title: 'Placeholder Title 05', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp5/600/900', link: '#', images: ['https://picsum.photos/seed/dp5a/800/600', 'https://picsum.photos/seed/dp5b/800/600'] },
        { id: 'dp24', tag: 'Editorial', title: 'Placeholder Title 06', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/dp6/600/400', link: '#', images: ['https://picsum.photos/seed/dp6a/800/600', 'https://picsum.photos/seed/dp6b/800/600'] },
    ],
    'portfolio': [
        { id: 'pf1', tag: 'Editorial', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf1/600/400', link: '#', images: ['https://picsum.photos/seed/pf1a/800/600', 'https://picsum.photos/seed/pf1b/800/600'] },
        { id: 'pf2', tag: 'Activism', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf2/600/400', link: '#', images: ['https://picsum.photos/seed/pf2a/800/600', 'https://picsum.photos/seed/pf2b/800/600'] },
        { id: 'pf3', tag: 'Fashion', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf3/600/400', link: '#', images: ['https://picsum.photos/seed/pf3a/800/600', 'https://picsum.photos/seed/pf3b/800/600'] },
        { id: 'pf4', tag: 'Illustration', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf4/600/400', link: '#', images: ['https://picsum.photos/seed/pf4a/800/600', 'https://picsum.photos/seed/pf4b/800/600'] },
        { id: 'pf5', tag: 'Editorial', title: 'Placeholder Title 05', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf5/600/400', link: '#', images: ['https://picsum.photos/seed/pf5a/800/600', 'https://picsum.photos/seed/pf5b/800/600'] },
        { id: 'pf6', tag: 'Activism', title: 'Placeholder Title 06', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf6/600/400', link: '#', images: ['https://picsum.photos/seed/pf6a/800/600', 'https://picsum.photos/seed/pf6b/800/600'] },
        { id: 'pf7', tag: 'Editorial', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf1/600/400', link: '#', images: ['https://picsum.photos/seed/pf1a/800/600', 'https://picsum.photos/seed/pf1b/800/600'] },
        { id: 'pf8', tag: 'Activism', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf2/600/400', link: '#', images: ['https://picsum.photos/seed/pf2a/800/600', 'https://picsum.photos/seed/pf2b/800/600'] },
        { id: 'pf9', tag: 'Fashion', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf3/600/400', link: '#', images: ['https://picsum.photos/seed/pf3a/800/600', 'https://picsum.photos/seed/pf3b/800/600'] },
        { id: 'pf10', tag: 'Illustration', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf4/600/400', link: '#', images: ['https://picsum.photos/seed/pf4a/800/600', 'https://picsum.photos/seed/pf4b/800/600'] },
        { id: 'pf11', tag: 'Editorial', title: 'Placeholder Title 05', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf5/600/400', link: '#', images: ['https://picsum.photos/seed/pf5a/800/600', 'https://picsum.photos/seed/pf5b/800/600'] },
        { id: 'pf12', tag: 'Activism', title: 'Placeholder Title 06', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf6/600/400', link: '#', images: ['https://picsum.photos/seed/pf6a/800/600', 'https://picsum.photos/seed/pf6b/800/600'] },
        { id: 'pf13', tag: 'Editorial', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf1/600/400', link: '#', images: ['https://picsum.photos/seed/pf1a/800/600', 'https://picsum.photos/seed/pf1b/800/600'] },
        { id: 'pf14', tag: 'Activism', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf2/600/400', link: '#', images: ['https://picsum.photos/seed/pf2a/800/600', 'https://picsum.photos/seed/pf2b/800/600'] },
        { id: 'pf15', tag: 'Fashion', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf3/600/400', link: '#', images: ['https://picsum.photos/seed/pf3a/800/600', 'https://picsum.photos/seed/pf3b/800/600'] },
        { id: 'pf16', tag: 'Illustration', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf4/600/400', link: '#', images: ['https://picsum.photos/seed/pf4a/800/600', 'https://picsum.photos/seed/pf4b/800/600'] },
        { id: 'pf17', tag: 'Editorial', title: 'Placeholder Title 05', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf5/600/400', link: '#', images: ['https://picsum.photos/seed/pf5a/800/600', 'https://picsum.photos/seed/pf5b/800/600'] },
        { id: 'pf18', tag: 'Activism', title: 'Placeholder Title 06', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/pf6/600/400', link: '#', images: ['https://picsum.photos/seed/pf6a/800/600', 'https://picsum.photos/seed/pf6b/800/600'] },
    ],
    'illustration': [
        { id: 'il1', tag: 'Fashion', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il1/600/400', link: '#', images: ['https://picsum.photos/seed/il1a/800/600', 'https://picsum.photos/seed/il1b/800/600'] },
        { id: 'il2', tag: 'Beauty', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il2/600/400', link: '#', images: ['https://picsum.photos/seed/il2a/800/600', 'https://picsum.photos/seed/il2b/800/600'] },
        { id: 'il3', tag: 'Culture', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il3/600/400', link: '#', images: ['https://picsum.photos/seed/il3a/800/600', 'https://picsum.photos/seed/il3b/800/600'] },
        { id: 'il4', tag: 'Fashion', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il4/600/400', link: '#', images: ['https://picsum.photos/seed/il4a/800/600', 'https://picsum.photos/seed/il4b/800/600'] },
        { id: 'il5', tag: 'Fashion', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il1/600/400', link: '#', images: ['https://picsum.photos/seed/il1a/800/600', 'https://picsum.photos/seed/il1b/800/600'] },
        { id: 'il6', tag: 'Beauty', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il2/600/400', link: '#', images: ['https://picsum.photos/seed/il2a/800/600', 'https://picsum.photos/seed/il2b/800/600'] },
        { id: 'il7', tag: 'Culture', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il3/600/400', link: '#', images: ['https://picsum.photos/seed/il3a/800/600', 'https://picsum.photos/seed/il3b/800/600'] },
        { id: 'il8', tag: 'Fashion', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il4/600/400', link: '#', images: ['https://picsum.photos/seed/il4a/800/600', 'https://picsum.photos/seed/il4b/800/600'] },
        { id: 'il9', tag: 'Fashion', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il1/600/400', link: '#', images: ['https://picsum.photos/seed/il1a/800/600', 'https://picsum.photos/seed/il1b/800/600'] },
        { id: 'il10', tag: 'Beauty', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il2/600/400', link: '#', images: ['https://picsum.photos/seed/il2a/800/600', 'https://picsum.photos/seed/il2b/800/600'] },
        { id: 'il11', tag: 'Culture', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il3/600/400', link: '#', images: ['https://picsum.photos/seed/il3a/800/600', 'https://picsum.photos/seed/il3b/800/600'] },
        { id: 'il12', tag: 'Fashion', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il4/600/400', link: '#', images: ['https://picsum.photos/seed/il4a/800/600', 'https://picsum.photos/seed/il4b/800/600'] },
        { id: 'il13', tag: 'Fashion', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il1/600/400', link: '#', images: ['https://picsum.photos/seed/il1a/800/600', 'https://picsum.photos/seed/il1b/800/600'] },
        { id: 'il14', tag: 'Beauty', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il2/600/400', link: '#', images: ['https://picsum.photos/seed/il2a/800/600', 'https://picsum.photos/seed/il2b/800/600'] },
        { id: 'il15', tag: 'Culture', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il3/600/400', link: '#', images: ['https://picsum.photos/seed/il3a/800/600', 'https://picsum.photos/seed/il3b/800/600'] },
        { id: 'il16', tag: 'Fashion', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/il4/600/400', link: '#', images: ['https://picsum.photos/seed/il4a/800/600', 'https://picsum.photos/seed/il4b/800/600'] },
    ],
    'resume': [
        { id: 'rs1', tag: 'Experience', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/rs1/600/400', link: '#', images: ['https://picsum.photos/seed/rs1a/800/600', 'https://picsum.photos/seed/rs1b/800/600'] },
        { id: 'rs2', tag: 'Education', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/rs2/600/400', link: '#', images: ['https://picsum.photos/seed/rs2a/800/600', 'https://picsum.photos/seed/rs2b/800/600'] },
        { id: 'rs3', tag: 'Awards', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/rs3/600/400', link: '#', images: ['https://picsum.photos/seed/rs3a/800/600', 'https://picsum.photos/seed/rs3b/800/600'] },
    ],
    'stylist': [
        { id: 'st1', tag: 'Editorial', title: 'Placeholder Title 01', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/st1/600/400', link: '#', images: ['https://picsum.photos/seed/st1a/800/600', 'https://picsum.photos/seed/st1b/800/600'] },
        { id: 'st2', tag: 'Commercial', title: 'Placeholder Title 02', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/st2/600/400', link: '#', images: ['https://picsum.photos/seed/st2a/800/600', 'https://picsum.photos/seed/st2b/800/600'] },
        { id: 'st3', tag: 'Personal', title: 'Placeholder Title 03', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/st3/600/400', link: '#', images: ['https://picsum.photos/seed/st3a/800/600', 'https://picsum.photos/seed/st3b/800/600'] },
        { id: 'st4', tag: 'Editorial', title: 'Placeholder Title 04', desc: 'Brief description of this project. Replace with your own content.', image: 'https://picsum.photos/seed/st4/600/400', link: '#', images: ['https://picsum.photos/seed/st4a/800/600', 'https://picsum.photos/seed/st4b/800/600'] },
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
