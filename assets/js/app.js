/* ==========================================================================
   1. Subtle Interaction Audio Engine (Optional & Muted by Default)
   ========================================================================== */
class SubtleAudioEngine {
    constructor() {
        this.ctx = null;
        this.enabled = false;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.init();
        if (!this.ctx) return false;
        this.enabled = !this.enabled;
        return this.enabled;
    }

    playClick() {
        if (!this.enabled || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.03);

            gain.gain.setValueAtTime(0.025, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.03);
        } catch (e) {}
    }
}

const audio = new SubtleAudioEngine();
const audioBtn = document.getElementById('audio-toggle-btn');
const audioStatus = document.getElementById('audio-status');

if (audioBtn) {
    audioBtn.addEventListener('click', () => {
        const isActive = audio.toggle();
        audioBtn.classList.toggle('active', isActive);
        audioStatus.innerText = isActive ? 'On' : 'Off';
        if (isActive) audio.playClick();
    });
}

document.querySelectorAll('button, .btn, .filter-chip').forEach(el => {
    el.addEventListener('click', () => audio.playClick());
});

/* ==========================================================================
   3. Guided FTP Download Demo
   ========================================================================== */
const modal = document.getElementById('testbench-modal');
const openBtn = document.getElementById('open-testbench-btn');
if (openBtn && modal) {
    const connect = document.getElementById('ftp-connect');
    const file = document.getElementById('ftp-file');
    const download = document.getElementById('ftp-download');
    const restart = document.getElementById('ftp-restart');
    const status = document.getElementById('ftp-status');
    const details = document.getElementById('ftp-details');
    const initialMessage = status.textContent;

    function resetDemo() {
        connect.disabled = false;
        file.value = '';
        file.disabled = true;
        download.disabled = true;
        restart.hidden = true;
        details.open = false;
        status.textContent = initialMessage;
        modal.scrollTop = 0;
    }

    openBtn.addEventListener('click', () => {
        resetDemo();
        // Some browsers do not focus buttons on pointer activation.
        openBtn.focus({ preventScroll: true });
        modal.showModal();
    });
    document.getElementById('close-testbench-btn').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
        if (e.target !== modal) return;
        const bounds = modal.getBoundingClientRect();
        if (e.clientX < bounds.left || e.clientX > bounds.right ||
            e.clientY < bounds.top || e.clientY > bounds.bottom) modal.close();
    });

    const connectedMessage = 'Command connection open. Choose a sample file.';
    connect.addEventListener('click', () => {
        file.disabled = false;
        restart.hidden = false;
        status.textContent = connectedMessage;
        file.focus();
        connect.disabled = true;
    });
    file.addEventListener('change', () => {
        download.disabled = !file.value;
        status.textContent = file.value
            ? `Ready to simulate downloading ${file.value}.`
            : connectedMessage;
    });
    download.addEventListener('click', () => {
        status.textContent = `Simulated download complete: ${file.value}. The data connection closed. The command connection stayed open.`;
        restart.focus();
        file.disabled = true;
        download.disabled = true;
    });
    restart.addEventListener('click', () => {
        connect.disabled = false;
        connect.focus();
        resetDemo();
    });
}

/* ==========================================================================
   4. Category Filter Switchboard
   ========================================================================== */
const filterChips = document.querySelectorAll('.filter-chip');
const projectCards = document.querySelectorAll('.project-card');

filterChips.forEach(chip => {
    chip.setAttribute('aria-pressed', String(chip.classList.contains('active')));
    chip.addEventListener('click', () => {
        filterChips.forEach(c => {
            c.classList.toggle('active', c === chip);
            c.setAttribute('aria-pressed', String(c === chip));
        });
        const filter = chip.dataset.filter;

        let count = 0;
        projectCards.forEach(card => {
            card.hidden = filter !== 'all' && card.dataset.category !== filter;
            if (!card.hidden) count++;
        });
        document.getElementById('project-count').textContent =
            `${chip.textContent}: ${count} ${count === 1 ? 'project' : 'projects'} shown`;
    });
});
