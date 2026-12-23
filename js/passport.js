/**
 * Interactive Developer Passport (passport.html)
 * - StPageFlip 3D page-flip physics (with CSS fallback)
 * - Web Audio paper swish & stamp slam sound synthesis
 * - UV blacklight security mode & cover gold-foil sheen
 * - In-page certificate & result PDF preview modal
 * - Visitor Endorsement Stamp Pad (localStorage persisted)
 * - Live GitHub Dispatch & Back Cover QR Code
 */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        const bookEl = document.getElementById('passport-book');
        const prevBtn = document.getElementById('passport-prev-btn');
        const nextBtn = document.getElementById('passport-next-btn');
        const indicator = document.getElementById('passport-page-indicator');
        const tabBtns = Array.from(document.querySelectorAll('.passport-tab-btn'));
        const jumpBtns = Array.from(document.querySelectorAll('[data-passport-jump]'));
        const uvBtn = document.getElementById('passport-uv-btn');
        const soundBtn = document.getElementById('passport-sound-btn');

        // Certificate / Result Modal elements
        const certModal = document.getElementById('cert-preview-modal');
        const certModalTitle = document.getElementById('cert-modal-title');
        const certModalBody = document.getElementById('cert-modal-body');
        const certModalDownload = document.getElementById('cert-modal-download');
        const certModalClose = document.getElementById('cert-modal-close');
        const certModalBackdrop = certModal ? certModal.querySelector('.cert-modal-backdrop') : null;
        const certTriggers = Array.from(document.querySelectorAll('.cert-preview-trigger'));

        if (!bookEl) return;

        let pageFlip = null;
        let usingFallback = false;
        let currentPage = 0;
        const pageEls = Array.from(bookEl.querySelectorAll('.passport-page'));
        const totalPages = pageEls.length;

        // =====================================================================
        // 1. Web Audio API: Paper Swish & Stamp Thud
        // =====================================================================
        let soundEnabled = localStorage.getItem('passportSound') !== 'off';
        let audioCtx = null;

        const updateSoundButton = () => {
            if (!soundBtn) return;
            soundBtn.classList.toggle('is-on', soundEnabled);
            soundBtn.setAttribute('aria-pressed', String(soundEnabled));
            const icon = soundBtn.querySelector('i');
            if (icon) {
                icon.className = soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
            }
        };

        const playFlipSound = (isHardCover) => {
            if (!soundEnabled) return;
            const AudioContextCls = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextCls) return;

            try {
                if (!audioCtx) audioCtx = new AudioContextCls();
                if (audioCtx.state === 'suspended') audioCtx.resume();

                const now = audioCtx.currentTime;
                const duration = isHardCover ? 0.14 : 0.18;
                const bufferSize = Math.floor(audioCtx.sampleRate * duration);
                const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
                const data = noiseBuffer.getChannelData(0);

                for (let i = 0; i < bufferSize; i++) {
                    const env = Math.sin((i / bufferSize) * Math.PI);
                    data[i] = (Math.random() * 2 - 1) * env * 0.35;
                }

                const noise = audioCtx.createBufferSource();
                noise.buffer = noiseBuffer;

                const filter = audioCtx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(isHardCover ? 480 : 1750, now);
                filter.Q.setValueAtTime(isHardCover ? 1.4 : 0.9, now);

                const gain = audioCtx.createGain();
                gain.gain.setValueAtTime(0.001, now);
                gain.gain.exponentialRampToValueAtTime(isHardCover ? 0.18 : 0.14, now + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

                noise.connect(filter);
                filter.connect(gain);
                gain.connect(audioCtx.destination);
                noise.start(now);
            } catch (_) {
                // Ignore audio errors
            }
        };

        updateSoundButton();

        if (soundBtn) {
            soundBtn.addEventListener('click', () => {
                soundEnabled = !soundEnabled;
                localStorage.setItem('passportSound', soundEnabled ? 'on' : 'off');
                updateSoundButton();
                if (soundEnabled) playFlipSound(false);
            });
        }

        // =====================================================================
        // 2. UV Blacklight Security Scan & Cover Foil Sheen
        // =====================================================================
        if (uvBtn) {
            uvBtn.addEventListener('click', () => {
                const active = document.body.classList.toggle('uv-mode');
                uvBtn.classList.toggle('is-on', active);
                uvBtn.setAttribute('aria-pressed', String(active));
            });
        }

        bookEl.querySelectorAll('.passport-cover').forEach((cover) => {
            cover.addEventListener('mousemove', (e) => {
                const rect = cover.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                cover.style.setProperty('--foil-x', `${xPct}%`);
                cover.style.setProperty('--foil-y', `${yPct}%`);
            });
            cover.addEventListener('mouseleave', () => {
                cover.style.setProperty('--foil-x', '20%');
                cover.style.setProperty('--foil-y', '15%');
            });
        });

        // =====================================================================
        // 3. Certificate & Result Preview Modal
        // =====================================================================
        const closeCertModal = () => {
            if (!certModal) return;
            certModal.hidden = true;
            if (certModalBody) certModalBody.innerHTML = '';
        };

        const openCertModal = (title, src, type) => {
            if (!certModal || !certModalBody) return;
            if (certModalTitle) certModalTitle.textContent = title || 'Document Preview';
            if (certModalDownload) certModalDownload.href = src;

            certModalBody.innerHTML = '';
            if (type === 'image') {
                const img = document.createElement('img');
                img.src = src;
                img.alt = title || 'Certificate';
                certModalBody.appendChild(img);
            } else {
                const iframe = document.createElement('iframe');
                iframe.src = src;
                iframe.title = title || 'Document PDF';
                certModalBody.appendChild(iframe);
            }

            certModal.hidden = false;
        };

        certTriggers.forEach((trigger) => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openCertModal(
                    trigger.dataset.certTitle,
                    trigger.dataset.certSrc || trigger.getAttribute('href'),
                    trigger.dataset.certType
                );
            });
        });

        if (certModalClose) certModalClose.addEventListener('click', closeCertModal);
        if (certModalBackdrop) certModalBackdrop.addEventListener('click', closeCertModal);

        // =====================================================================
        // 4. Visitor Endorsement Stamp Pad (Page 08) + Optional Shared Endpoint
        // =====================================================================
        // Optional cross-device sync endpoint (GET returns [{label,color,by,date,angle}], POST appends {label,color,by,date,angle})
        const SHARED_STAMPS_ENDPOINT = (window.PASSPORT_CONFIG && window.PASSPORT_CONFIG.SHARED_STAMPS_ENDPOINT) || '';
        const STAMP_KEY = 'passportVisitorStamps';
        const presetBtns = Array.from(document.querySelectorAll('.stamp-preset-btn'));
        const stampNameInput = document.getElementById('visitor-stamp-name');
        const applyStampBtn = document.getElementById('apply-visitor-stamp');
        const clearStampsBtn = document.getElementById('clear-visitor-stamps');
        const stampsCanvas = document.getElementById('visitor-stamps-canvas');
        const stampSyncNote = document.getElementById('passport-stamp-sync-note');

        let selectedPreset = { label: 'RECRUITER VISITED', color: 'blue' };
        let stampsCache = null;

        presetBtns.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                presetBtns.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                selectedPreset = {
                    label: btn.dataset.stampLabel || 'VISITED',
                    color: btn.dataset.stampColor || 'blue'
                };
            });
        });

        const loadStamps = () => {
            if (Array.isArray(stampsCache)) return stampsCache;
            try {
                const raw = localStorage.getItem(STAMP_KEY);
                stampsCache = raw ? JSON.parse(raw) : [];
                return stampsCache;
            } catch (_) {
                return [];
            }
        };

        const saveStamps = (list) => {
            stampsCache = list;
            try {
                localStorage.setItem(STAMP_KEY, JSON.stringify(list));
            } catch (_) {
                // Ignore storage quota errors
            }
        };

        const renderStamps = () => {
            if (!stampsCanvas) return;
            const stamps = loadStamps();
            stampsCanvas.innerHTML = '';

            if (!stamps.length) {
                const empty = document.createElement('div');
                empty.className = 'visitor-stamp-empty';
                empty.innerHTML = 'Pick a stamp above and press <strong>Stamp</strong> to leave your mark on this passport!';
                stampsCanvas.appendChild(empty);
                return;
            }

            stamps.forEach((st) => {
                const el = document.createElement('div');
                el.className = `visitor-ink-stamp ${st.color}`;
                el.style.transform = `rotate(${st.angle}deg)`;
                const labelSpan = document.createElement('span');
                labelSpan.textContent = st.label;
                const metaSmall = document.createElement('small');
                metaSmall.textContent = st.by ? `${st.by} • ${st.date}` : st.date;
                el.appendChild(labelSpan);
                el.appendChild(metaSmall);
                stampsCanvas.appendChild(el);
            });
        };

        // Fetch shared endorsements if a backend endpoint is configured
        if (SHARED_STAMPS_ENDPOINT) {
            fetch(SHARED_STAMPS_ENDPOINT)
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Sync failed'))))
                .then((remoteList) => {
                    if (Array.isArray(remoteList)) {
                        saveStamps(remoteList.slice(-6));
                        renderStamps();
                        if (stampSyncNote) stampSyncNote.textContent = 'Synced live across visitors';
                    }
                })
                .catch(() => {
                    if (stampSyncNote) stampSyncNote.textContent = 'Offline fallback: saved locally in this browser';
                });
        }

        if (applyStampBtn) {
            applyStampBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const stamps = loadStamps().slice();
                const who = stampNameInput ? stampNameInput.value.trim() : '';
                const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                const angle = Math.floor(Math.random() * 13) - 6;

                const newStamp = {
                    label: selectedPreset.label,
                    color: selectedPreset.color,
                    by: who,
                    date: dateStr,
                    angle
                };
                stamps.push(newStamp);

                // Keep up to 6 recent stamps so the page stays tidy
                const trimmed = stamps.slice(-6);
                saveStamps(trimmed);
                if (stampNameInput) stampNameInput.value = '';
                renderStamps();
                playFlipSound(true);

                if (SHARED_STAMPS_ENDPOINT) {
                    fetch(SHARED_STAMPS_ENDPOINT, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(newStamp)
                    }).catch(() => {});
                }
            });
        }

        if (clearStampsBtn) {
            clearStampsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                saveStamps([]);
                renderStamps();
            });
        }

        renderStamps();

        // =====================================================================
        // 5. GitHub Dispatch (Page 09) & Back Cover QR Code (Page 11)
        // =====================================================================
        const ghReposEl = document.getElementById('passport-gh-repos');
        const ghFollowersEl = document.getElementById('passport-gh-followers');
        const ghStatusEl = document.getElementById('passport-gh-status');

        if (ghReposEl && ghFollowersEl) {
            fetch('https://api.github.com/users/Dwipayan13')
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error('GitHub unavailable'))))
                .then((data) => {
                    if (typeof data.public_repos === 'number') ghReposEl.textContent = String(data.public_repos);
                    if (typeof data.followers === 'number') ghFollowersEl.textContent = String(data.followers);
                    if (ghStatusEl) ghStatusEl.textContent = 'Live synced via GitHub API';
                })
                .catch(() => {
                    if (ghStatusEl) ghStatusEl.textContent = 'Web & Full-Stack Builder';
                });
        }

        const qrContainer = document.getElementById('passport-qr-code');
        if (qrContainer) {
            let targetUrl = 'https://dwipayan13.github.io/My-portfolio/';
            try {
                targetUrl = new URL('index.html', window.location.href).href;
            } catch (_) {}
            if (typeof window.QRCode === 'function') {
                new window.QRCode(qrContainer, {
                    text: targetUrl,
                    width: 96,
                    height: 96,
                    colorDark: '#0f1f3d',
                    colorLight: '#ffffff',
                    correctLevel: window.QRCode.CorrectLevel.M
                });
            } else {
                qrContainer.innerHTML = '<span style="color:#0f1f3d;font-weight:800;font-size:0.75rem;">DD PORTFOLIO</span>';
            }
        }

        // =====================================================================
        // 6. StPageFlip Navigation & Controls
        // =====================================================================
        const isPortraitMode = () => {
            if (pageFlip && typeof pageFlip.getOrientation === 'function') {
                return pageFlip.getOrientation() === 'portrait';
            }
            return window.innerWidth < 768;
        };

        const formatPageLabel = (index) => {
            if (index <= 0) return 'Cover';
            if (index >= totalPages - 1) return 'Back Cover';

            if (isPortraitMode() || usingFallback) {
                return `Page ${index} / ${totalPages - 2}`;
            }

            const leftPage = index % 2 === 1 ? index : index - 1;
            const rightPage = Math.min(leftPage + 1, totalPages - 2);
            return `Pages ${leftPage}–${rightPage}`;
        };

        const updateControls = (index) => {
            currentPage = index;
            if (indicator) indicator.textContent = formatPageLabel(index);
            if (prevBtn) prevBtn.disabled = index <= 0;
            if (nextBtn) nextBtn.disabled = index >= totalPages - 1;

            bookEl.classList.toggle('is-front-cover', index <= 0);
            bookEl.classList.toggle('is-back-cover', index >= totalPages - 1);

            let activeTabTarget = 0;
            if (index >= 11) activeTabTarget = 11;
            else if (index >= 9) activeTabTarget = 9;
            else if (index >= 7) activeTabTarget = 7;
            else if (index >= 5) activeTabTarget = 5;
            else if (index >= 3) activeTabTarget = 3;
            else if (index >= 1) activeTabTarget = 1;

            tabBtns.forEach((btn) => {
                const target = Number(btn.dataset.passportPage);
                btn.classList.toggle('active', target === activeTabTarget);
            });
        };

        const protectInnerInteractiveElements = () => {
            const stopIfInteractive = (e) => {
                if (e.target && e.target.closest('a, button, input, select, textarea, .stamp-pad-controls, .visitor-stamps-canvas, .passport-edu-results, [data-passport-jump]')) {
                    e.stopPropagation();
                }
            };
            ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'dblclick'].forEach((evtName) => {
                bookEl.addEventListener(evtName, stopIfInteractive, { passive: true });
            });
        };

        const showFallbackPage = (index) => {
            const clamped = Math.max(0, Math.min(totalPages - 1, index));
            if (clamped !== currentPage) {
                playFlipSound(clamped === 0 || clamped === totalPages - 1);
            }
            pageEls.forEach((page, i) => {
                page.classList.toggle('is-active', i === clamped);
            });
            updateControls(clamped);
        };

        const initFallbackMode = () => {
            usingFallback = true;
            bookEl.classList.add('passport-fallback-active');
            showFallbackPage(0);
        };

        const goToPage = (targetIndex) => {
            const clamped = Math.max(0, Math.min(totalPages - 1, targetIndex));
            if (usingFallback) {
                showFallbackPage(clamped);
                return;
            }
            if (!pageFlip) return;

            if (Math.abs(clamped - currentPage) <= 2 && typeof pageFlip.flip === 'function') {
                pageFlip.flip(clamped, 'top');
            } else if (typeof pageFlip.turnToPage === 'function') {
                if (clamped !== currentPage) {
                    playFlipSound(clamped === 0 || clamped === totalPages - 1);
                }
                pageFlip.turnToPage(clamped);
                updateControls(clamped);
            } else if (typeof pageFlip.flip === 'function') {
                pageFlip.flip(clamped, 'top');
            }
        };

        const initPageFlip = () => {
            if (typeof window.St === 'undefined' || typeof window.St.PageFlip !== 'function') {
                protectInnerInteractiveElements();
                initFallbackMode();
                return;
            }

            try {
                pageFlip = new window.St.PageFlip(bookEl, {
                    width: 420,
                    height: 575,
                    size: 'stretch',
                    minWidth: 280,
                    maxWidth: 440,
                    minHeight: 420,
                    maxHeight: 605,
                    maxShadowOpacity: 0.55,
                    showCover: true,
                    mobileScrollSupport: true,
                    flippingTime: 850,
                    usePortrait: true,
                    drawShadow: true,
                    swipeDistance: 25,
                    showPageCorners: false,
                    disableFlipByClick: false
                });

                pageFlip.loadFromHTML(pageEls);
                protectInnerInteractiveElements();

                pageFlip.on('flip', (e) => {
                    const prev = currentPage;
                    const next = e.data;
                    const hardCoverTurn = prev === 0 || next === 0 || prev >= totalPages - 1 || next >= totalPages - 1;
                    playFlipSound(hardCoverTurn);
                    updateControls(next);
                });

                pageFlip.on('changeOrientation', () => {
                    updateControls(pageFlip.getCurrentPageIndex());
                });

                let resizeTimer = null;
                const handleViewportResize = () => {
                    clearTimeout(resizeTimer);
                    resizeTimer = setTimeout(() => {
                        if (!pageFlip) return;
                        if (typeof pageFlip.update === 'function') pageFlip.update();
                        updateControls(pageFlip.getCurrentPageIndex());
                    }, 180);
                };
                window.addEventListener('resize', handleViewportResize, { passive: true });
                window.addEventListener('orientationchange', handleViewportResize, { passive: true });

                updateControls(0);
            } catch (err) {
                console.warn('StPageFlip fallback activated:', err);
                pageFlip = null;
                initFallbackMode();
            }
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (usingFallback) showFallbackPage(currentPage - 1);
                else if (pageFlip) pageFlip.flipPrev('top');
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (usingFallback) showFallbackPage(currentPage + 1);
                else if (pageFlip) pageFlip.flipNext('top');
            });
        }

        tabBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const target = Number(btn.dataset.passportPage);
                if (!Number.isNaN(target)) goToPage(target);
            });
        });

        jumpBtns.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const target = Number(btn.dataset.passportJump);
                if (!Number.isNaN(target)) goToPage(target);
            });
        });

        document.addEventListener('keydown', (e) => {
            if (certModal && !certModal.hidden) {
                if (e.key === 'Escape') closeCertModal();
                return;
            }

            const tag = document.activeElement ? document.activeElement.tagName : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;

            if (e.key === 'ArrowRight') nextBtn && nextBtn.click();
            else if (e.key === 'ArrowLeft') prevBtn && prevBtn.click();
        });

        initPageFlip();
    });
})();
