// ==================== Contact视图渲染 ====================
function renderContactView() {
    const cfg = CONTACT_CONFIG;
    const enterProgress = easeOutCubic(contactEnterProgress);
    const offsetY = cfg.enterOffsetY * (1 - enterProgress);
    const opacity = enterProgress;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.globalAlpha = opacity;
    ctx.translate(0, offsetY);

    const contentX = canvasWidth * cfg.contentLeftRatio;
    const centerY = canvasHeight / 2 + cfg.contentCenterOffset;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    ctx.font = `300 ${cfg.titleFontSize}px Inter, sans-serif`;
    ctx.fillStyle = cfg.titleColor;
    ctx.fillText(cfg.title, contentX, centerY - cfg.titleBottomGap / 2);

    ctx.fillStyle = cfg.lineColor;
    ctx.fillRect(contentX, centerY, cfg.lineWidth, 1);

    ctx.font = `400 ${cfg.textFontSize}px Inter, sans-serif`;
    ctx.fillStyle = cfg.textColor;
    ctx.fillText(cfg.phone, contentX, centerY + cfg.textGap);
    ctx.fillText(cfg.email, contentX, centerY + cfg.textGap * 2 + 4);

    ctx.restore();
}