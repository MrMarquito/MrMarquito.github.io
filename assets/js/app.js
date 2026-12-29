/* Theme */
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function readTheme() {
    try {
        return localStorage.getItem('macb-theme') === 'light' ? 'light' : 'dark';
    } catch {
        return 'dark';
    }
}

function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeToggle) {
        themeToggle.setAttribute(
            'aria-label',
            theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
        );
    }
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#050711' : '#f3f6fd');
}

applyTheme(readTheme());

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
            localStorage.setItem('macb-theme', next);
        } catch {
            // The switch still works when storage is unavailable.
        }
    });
}

/* Mobile navigation */
const navToggle = document.getElementById('nav-toggle');
const primaryNav = document.getElementById('primary-nav');
const desktopNav = window.matchMedia('(min-width: 881px)');

function setMenu(open, returnFocus = false) {
    if (!navToggle || !primaryNav) return;
    root.dataset.navOpen = String(open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
        primaryNav.querySelector('a')?.focus();
    } else if (returnFocus) {
        navToggle.focus();
    }
}

if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
        setMenu(root.dataset.navOpen !== 'true');
    });
    primaryNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && root.dataset.navOpen === 'true') {
            setMenu(false, true);
        }
    });
    desktopNav.addEventListener('change', event => {
        if (event.matches) setMenu(false);
    });
}

/* Contact dialog: load the recipient from the public résumé at send time */
const contactModal = document.getElementById('contact-modal');
const contactOpen = document.getElementById('open-contact-btn');
if (contactModal && contactOpen) {
    const contactForm = document.getElementById('contact-form');
    const contactStatus = document.getElementById('contact-status');
    const contactName = document.getElementById('contact-name');
    const contactDate = document.getElementById('contact-date');
    let recipient = '';
    let recipientRequest = null;

    function todayValue() {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${now.getFullYear()}-${month}-${day}`;
    }

    async function getRecipient() {
        if (recipient) return recipient;
        if (!recipientRequest) {
            recipientRequest = fetch('assets/docs/resume.pdf', { cache: 'force-cache' })
                .then(response => {
                    if (!response.ok) throw new Error('Résumé unavailable');
                    return response.arrayBuffer();
                })
                .then(buffer => {
                    const raw = new TextDecoder('latin1').decode(buffer);
                    const match = raw.match(/mailto:([^)\s]+)/i);
                    if (!match) throw new Error('Contact address unavailable');
                    recipient = decodeURIComponent(match[1]);
                    return recipient;
                })
                .catch(error => {
                    recipientRequest = null;
                    throw error;
                });
        }
        return recipientRequest;
    }

    function resetContact() {
        contactForm.reset();
        contactStatus.textContent = '';
        contactDate.value = todayValue();
    }

    contactOpen.addEventListener('click', () => {
        resetContact();
        contactModal.showModal();
        contactName.focus();
    });
    document.getElementById('close-contact-btn').addEventListener('click', () => contactModal.close());
    document.getElementById('cancel-contact-btn').addEventListener('click', () => contactModal.close());
    contactModal.addEventListener('click', event => {
        if (event.target !== contactModal) return;
        const bounds = contactModal.getBoundingClientRect();
        if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
        ) {
            contactModal.close();
        }
    });
    contactModal.addEventListener('close', () => contactOpen.focus());

    contactForm.addEventListener('submit', async event => {
        event.preventDefault();
        if (!contactForm.reportValidity()) return;
        const data = new FormData(contactForm);
        const name = String(data.get('name') || '').trim();
        const email = String(data.get('email') || '').trim();
        const date = String(data.get('date') || '').trim();
        const subject = String(data.get('subject') || '').trim();
        const message = String(data.get('message') || '').trim();
        contactStatus.textContent = 'Preparing your email…';
        try {
            const to = await getRecipient();
            const body = `From: ${name} (${email})\nDate: ${date}\n\n${message}`;
            const draft = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            const link = document.createElement('a');
            link.href = draft;
            link.hidden = true;
            document.body.append(link);
            link.click();
            link.remove();
            contactStatus.textContent = 'Opening your email app with the message ready to send.';
        } catch {
            contactStatus.textContent = 'Could not load the contact address. Please try again.';
        }
    });
}

/* Guided FTP download demo */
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
        openBtn.focus({ preventScroll: true });
        modal.showModal();
    });
    document.getElementById('close-testbench-btn').addEventListener('click', () => modal.close());
    modal.addEventListener('click', event => {
        if (event.target !== modal) return;
        const bounds = modal.getBoundingClientRect();
        if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
        ) {
            modal.close();
        }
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

/* Category filters */
const filterChips = document.querySelectorAll('.filter-chip');
const projectCards = document.querySelectorAll('.project-card');

filterChips.forEach(chip => {
    chip.setAttribute('aria-pressed', String(chip.classList.contains('active')));
    chip.addEventListener('click', () => {
        filterChips.forEach(option => {
            const active = option === chip;
            option.classList.toggle('active', active);
            option.setAttribute('aria-pressed', String(active));
        });
        const filter = chip.dataset.filter;

        let count = 0;
        projectCards.forEach(card => {
            const hide = filter !== 'all' && card.dataset.category !== filter;
            if (hide && card.contains(document.activeElement)) chip.focus();
            card.hidden = hide;
            if (!hide) count++;
        });
        document.getElementById('project-count').textContent =
            `${chip.textContent}: ${count} ${count === 1 ? 'project' : 'projects'} shown`;
    });
});
