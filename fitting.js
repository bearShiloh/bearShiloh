// ========== 搭配页面专属状态 ==========
let isFittingActive = false;
const fittingPageId = 'fittingPage';
let fittingCurrentSlide = 0;
let fittingIsAnimating = false;
const fittingSlideDuration = 700; // 和全局过渡节奏对齐

// ==================== 初始化搭配页面 ====================
function initFittingPage() {
    if (!document.getElementById(fittingPageId)) {
        createFittingDOM();
    }

    // 绑定 Tab 点击
    const fittingTab = document.getElementById('fitting');
    if (fittingTab) {
        fittingTab.addEventListener('click', () => {
            if (isViewTransitioning || isContactTransitioning) return;
            showFitting();
        });
    }

    // 绑定左右点击翻页
    const page = document.getElementById(fittingPageId);
    page.querySelector('.fitting-click-left').addEventListener('click', fittingPrevSlide);
    page.querySelector('.fitting-click-right').addEventListener('click', fittingNextSlide);

    // 绑定滚轮翻页
    window.addEventListener('wheel', handleFittingWheel, { passive: false });
}

// ==================== 动态生成页面结构（多页PPT） ====================
function createFittingDOM() {
    const html = `
        <!-- 左右点击区域 -->
        <div class="fitting-click-left"></div>
        <div class="fitting-click-right"></div>

        <!-- 幻灯片容器 -->
        <div class="fitting-slides">
            <!-- 第1页 -->
            <div class="fitting-slide active">
                <div class="page-container">
                    <div class="photo-grid">
                        <div class="photo-item"><img src="https://picsum.photos/id/1011/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1013/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1014/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1015/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1016/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1018/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1019/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1020/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1021/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1022/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1023/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1024/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1025/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1026/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1027/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1028/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1029/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1030/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1031/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1032/400/400" alt=""></div>
                    </div>
                    <div class="text-section">
                        <h1>FITTING</h1>
                        <div>
                        <div class="meta-item">SERIES / 2022–2025</div>
                        <div class="meta-item">MEDIUM / STYLING</div>
                        <div class="meta-item">QUANTITY / 20 LOOKS</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 第2页：可自行复制扩充 -->
            <div class="fitting-slide">
                <div class="page-container">
                    <div class="photo-grid">
                        <div class="photo-item"><img src="https://picsum.photos/id/1033/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1034/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1035/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1036/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1037/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1038/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1039/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1040/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1041/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1042/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1043/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1044/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1045/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1046/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1047/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1048/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1049/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1050/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1051/400/400" alt=""></div>
                        <div class="photo-item"><img src="https://picsum.photos/id/1052/400/400" alt=""></div>
                    </div>
                    <div class="text-section">
                        <h1>LOOKBOOK</h1>
                        <div>
                        <div class="meta-item">COLLECTION / SS25</div>
                        <div class="meta-item">STYLING / IN-HOUSE</div>
                        <div class="meta-item">QUANTITY / 20 SETS</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const page = document.createElement('div');
    page.id = fittingPageId;
    page.className = 'fitting-page';
    page.innerHTML = html;
    document.body.appendChild(page);
}

// ==================== 滚轮翻页处理 ====================
function handleFittingWheel(e) {
    if (!isFittingActive) return;
    e.preventDefault();
    if (fittingIsAnimating) return;

    if (e.deltaY > 0) {
        fittingNextSlide();
    } else {
        fittingPrevSlide();
    }
}

// ==================== 翻页核心函数 ====================
function fittingNextSlide() {
    const slides = document.querySelectorAll('.fitting-slide');
    const total = slides.length;
    if (fittingCurrentSlide >= total - 1 || fittingIsAnimating) return;

    fittingIsAnimating = true;
    slides[fittingCurrentSlide].classList.remove('active');
    fittingCurrentSlide++;
    slides[fittingCurrentSlide].classList.add('active');

    setTimeout(() => {
        fittingIsAnimating = false;
    }, fittingSlideDuration);
}

function fittingPrevSlide() {
    const slides = document.querySelectorAll('.fitting-slide');
    if (fittingCurrentSlide <= 0 || fittingIsAnimating) return;

    fittingIsAnimating = true;
    slides[fittingCurrentSlide].classList.remove('active');
    fittingCurrentSlide--;
    slides[fittingCurrentSlide].classList.add('active');

    setTimeout(() => {
        fittingIsAnimating = false;
    }, fittingSlideDuration);
}

// ==================== 显示/隐藏 对外接口 ====================
// 替换整个 showFitting
function showFitting() {
    const page = document.getElementById(fittingPageId);
    if (!page) return;

    // 清理其他页面状态
    if (typeof projectsCarouselTimer !== 'undefined' && projectsCarouselTimer) {
        clearInterval(projectsCarouselTimer);
        projectsCarouselTimer = null;
    }
    if (typeof galleryIsSnapping !== 'undefined') galleryIsSnapping = false;
    if (typeof listIsSnapping !== 'undefined') listIsSnapping = false;

    canvas.style.display = 'none';
    page.classList.add('active');

    currentView = 'fitting';
    isFittingActive = true;
    fittingCurrentSlide = 0;
    fittingIsAnimating = false;
}

// 替换整个 hideFitting
function hideFitting() {
    const page = document.getElementById(fittingPageId);
    if (!page || !isFittingActive) return;

    page.classList.remove('active');
    isFittingActive = false;
    // 不主动恢复 Canvas，交给切回 Canvas 的 Tab 统一处理
}

// 替换 initFittingPage 里的 Tab 点击绑定
const fittingTab = document.getElementById('fitting');
if (fittingTab) {
    fittingTab.addEventListener('click', () => {
        if (isViewTransitioning || isContactTransitioning) return;

        // 静态页互切：先关掉另一个，全程不碰 Canvas
        if (typeof hidePortfolio === 'function') hidePortfolio();
        showFitting();
    });
}

window.addEventListener('load', initFittingPage);