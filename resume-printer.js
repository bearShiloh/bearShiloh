import { mountPrinter, webglAvailable } from './cv-printer.js?v=2026';

const dialog = document.getElementById('resume-drawer');
const stage = dialog.querySelector('.resume-printer');
const status = document.getElementById('resume-printer-status');
const link = document.getElementById('resume-drawer-link');
const pdf = './Shiloh-CV.pdf?v=2026';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let printer;
let busy = false;
let loading = false;

link.href = pdf;
link.download = 'Shiloh-CV.pdf';
link.textContent = 'Grab the PDF';

function download() {
    link.click();
    status.textContent = 'Printed. Check your downloads. Nothing there?';
}

function mount() {
    if (printer || !webglAvailable()) return;
    try {
        const compact = innerWidth < 760;
        printer = mountPrinter(stage, {
            reduced, compact, frame: { w: compact ? 1.9 : 1.75, bottomPx: 28 },
            onPhase(phase) {
                busy = phase === 'warm' || phase === 'clear' || (busy && phase !== 'settled');
                if (phase === 'warm') status.textContent = 'Warming up the good ink…';
            },
            onPrinted: download
        });
        stage.classList.add('resume-printer--3d');
    } catch {
        printer = undefined;
    }
}

document.getElementById('resume-tab').addEventListener('click', () => {
    requestAnimationFrame(() => { mount(); printer?.resize(); });
});
stage.addEventListener('click', () => {
    if (busy || loading) return;
    if (printer) {
        printer.print();
        return;
    }
    loading = true;
    dialog.classList.add('is-printing');
    status.textContent = 'Warming up the good ink…';
});
dialog.querySelector('.resume-printer__paper').addEventListener('animationend', () => {
    if (!loading) return;
    loading = false;
    download();
});
dialog.addEventListener('close', () => { loading = false; });

