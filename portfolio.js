// ========== 作品集页面专属状态 ==========
let isPortfolioActive = false;
const portfolioPageId = 'portfolioPage';
let currentSlideIndex = 0;
let isSlideAnimating = false;
const slideTransitionDuration = 700; // 淡入淡出时长，和全局视图切换对齐

// ==================== 初始化作品集页面 ====================
function initPortfolioPage() {
    if (!document.getElementById(portfolioPageId)) {
        createPortfolioDOM();
    }

    // 绑定 Tab 点击
    const portfolioTab = document.getElementById('Portfolio');
    if (portfolioTab) {
        portfolioTab.addEventListener('click', () => {
            if (isViewTransitioning || isContactTransitioning) return;
            showPortfolio();
        });
    }

    // 绑定页面内点击翻页
    const page = document.getElementById(portfolioPageId);
    page.querySelector('.portfolio-click-left').addEventListener('click', prevSlide);
    page.querySelector('.portfolio-click-right').addEventListener('click', nextSlide);

    // 绑定滚轮翻页
    page.addEventListener('wheel', handlePortfolioWheel, { passive: false });
}

// ==================== 动态生成作品集页面结构（支持多页PPT） ====================
function createPortfolioDOM() {
    const html = `
        <!-- 左右点击区域 -->
        <div class="portfolio-click-left"></div>
        <div class="portfolio-click-right"></div>

        <!-- 幻灯片容器 -->
        <div class="portfolio-slides">
            <!-- 第1页：MASCULIN -->
            <div class="portfolio-slide active">
                <div class="page-container">
                    <div class="photo-grid">
                        <div class="photo-item"><img src="https://picsum.photos/id/1005/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1027/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1011/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1012/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1006/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1009/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1024/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1025/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1035/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1036/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1041/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1043/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1047/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1048/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1059/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1062/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1066/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1070/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1074/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1083/400/400" alt=""></div>
                    </div>
                    <div class="text-section">
                        <h1>MASCULIN</h1>
                        <div>
                        <div class="meta-item">SERIES / 2021–2024</div>
                        <div class="meta-item">MEDIUM / 35MM FILM</div>
                        <div class="meta-item">QUANTITY / 20 FRAMES</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 第2页：示例页，可自行复制扩充 -->
            <div class="portfolio-slide">
                <div class="page-container">
                    <div class="photo-grid">
                        <div class="photo-item"><img src="https://picsum.photos/id/1018/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1019/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1020/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1021/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1023/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1003/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1004/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1006/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1008/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1009/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1013/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1014/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1015/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1016/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1052/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1054/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1056/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1058/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1059/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1060/400/400" alt=""></div>
                    </div>
                    <div class="text-section">
                        <h1>NATURE</h1>
                        <div>
                        <div class="meta-item">SERIES / 2021–2024</div>
                        <div class="meta-item">MEDIUM / 35MM FILM</div>
                        <div class="meta-item">QUANTITY / 20 FRAMES</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const page = document.createElement('div');
    page.id = portfolioPageId;
    page.className = 'portfolio-page';
    page.innerHTML = html;
    document.body.appendChild(page);
}

// ==================== 滚轮翻页处理 ====================
function handlePortfolioWheel(e) {
    e.preventDefault();
    e.stopPropagation();
    if (isSlideAnimating) return;

    if (e.deltaY > 0) {
        nextSlide();
    } else {
        prevSlide();
    }
}

// ==================== 翻页核心函数 ====================
function nextSlide() {
    const slides = document.querySelectorAll('.portfolio-slide');
    const total = slides.length;
    if (currentSlideIndex >= total - 1 || isSlideAnimating) return;

    isSlideAnimating = true;
    slides[currentSlideIndex].classList.remove('active');
    currentSlideIndex++;
    slides[currentSlideIndex].classList.add('active');

    setTimeout(() => {
        isSlideAnimating = false;
    }, slideTransitionDuration);
}

function prevSlide() {
    const slides = document.querySelectorAll('.portfolio-slide');
    if (currentSlideIndex <= 0 || isSlideAnimating) return;

    isSlideAnimating = true;
    slides[currentSlideIndex].classList.remove('active');
    currentSlideIndex--;
    slides[currentSlideIndex].classList.add('active');

    setTimeout(() => {
        isSlideAnimating = false;
    }, slideTransitionDuration);
}

// ==================== 显示/隐藏 对外接口 ====================
function showPortfolio() {
    const page = document.getElementById(portfolioPageId);
    if (!page) return;

    // 清理其他页面状态
    if (typeof projectsCarouselTimer !== 'undefined' && projectsCarouselTimer) {
        clearInterval(projectsCarouselTimer);
        projectsCarouselTimer = null;
    }
    if (typeof galleryIsSnapping !== 'undefined') galleryIsSnapping = false;
    if (typeof listIsSnapping !== 'undefined') listIsSnapping = false;

    // 静态页显示时，Canvas 隐藏，避免滚轮冲突
    canvas.style.display = 'none';
    page.classList.add('active');

    currentView = 'portfolio';
    isPortfolioActive = true;
    currentSlideIndex = 0;
    isSlideAnimating = false;
}

function hidePortfolio() {
    const page = document.getElementById(portfolioPageId);
    if (!page || !isPortfolioActive) return;

    page.classList.remove('active');
    isPortfolioActive = false;
    // 不主动恢复 Canvas，交给切回 Canvas 的 Tab 统一处理
}
const portfolioTab = document.getElementById('Portfolio');
if (portfolioTab) {
    portfolioTab.addEventListener('click', () => {
        if (isViewTransitioning || isContactTransitioning) return;

        // 静态页互切：先关掉另一个，全程不碰 Canvas
        if (typeof hideFitting === 'function') hideFitting();
        showPortfolio();
    });
}

window.addEventListener('load', initPortfolioPage);