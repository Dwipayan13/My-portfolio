/**
 * BEYOND THE PORTFOLIO — Fullscreen Cinematic Documentary Engine
 * Features:
 *  - Three.js WebGL 3D universe backdrop (with graceful Canvas 2D fallback)
 *  - 10 data-driven interactive & cinematic chapters
 *  - Cinematic Mode (auto-advancing) & Interactive Mode (self-paced)
 *  - Procedural Web Audio ambient score (muted by default) + SpeechSynthesis narration
 *  - Complete auto-hiding pro video player controls, subtitles, chapter drawer & lightbox
 */
(function () {
    'use strict';

    const PRESET_COLORS = {
        identity: { primary: 0x00d9ff, secondary: 0x3478f6, camZ: 28, rotSpeed: 0.0012 },
        workspace: { primary: 0x3478f6, secondary: 0x8b5cf6, camZ: 24, rotSpeed: 0.0016 },
        timeline: { primary: 0x00d9ff, secondary: 0x8b5cf6, camZ: 26, rotSpeed: 0.001 },
        universe: { primary: 0x8b5cf6, secondary: 0x00d9ff, camZ: 22, rotSpeed: 0.0022 },
        projects: { primary: 0x10b981, secondary: 0x00d9ff, camZ: 25, rotSpeed: 0.0015 },
        exhibition: { primary: 0xf59e0b, secondary: 0x8b5cf6, camZ: 27, rotSpeed: 0.0011 },
        pipeline: { primary: 0x3478f6, secondary: 0x00d9ff, camZ: 24, rotSpeed: 0.0018 },
        github: { primary: 0x00d9ff, secondary: 0x10b981, camZ: 26, rotSpeed: 0.0014 },
        horizon: { primary: 0x00d9ff, secondary: 0xf472b6, camZ: 23, rotSpeed: 0.0009 },
        finale: { primary: 0x8b5cf6, secondary: 0x00d9ff, camZ: 30, rotSpeed: 0.0012 }
    };

    // =========================================================================
    // 1. 3D WEBGL BACKDROP (THREE.JS + CANVAS 2D FALLBACK)
    // =========================================================================
    class BackgroundStage {
        constructor(canvas) {
            this.canvas = canvas;
            this.rafId = null;
            this.isDestroyed = false;
            this.preset = PRESET_COLORS.identity;
            this.targetCamZ = 28;
            this.mouseX = 0;
            this.mouseY = 0;
            this.isMobile = window.innerWidth < 768;

            this.onMouseMove = (e) => {
                this.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
                this.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
            };
            window.addEventListener('mousemove', this.onMouseMove, { passive: true });

            if (typeof window.THREE !== 'undefined' && this.initWebGL()) {
                this.mode = 'webgl';
            } else {
                this.initCanvas2D();
                this.mode = '2d';
            }

            this.onResize = () => this.resize();
            window.addEventListener('resize', this.onResize);
            this.loop();
        }

        initWebGL() {
            try {
                const THREE = window.THREE;
                this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: !this.isMobile });
                this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
                this.renderer.setSize(window.innerWidth, window.innerHeight);

                this.scene = new THREE.Scene();
                this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 200);
                this.camera.position.z = this.targetCamZ;

                const count = this.isMobile ? 550 : 1400;
                const positions = new Float32Array(count * 3);
                for (let i = 0; i < count; i++) {
                    positions[i * 3] = (Math.random() - 0.5) * 70;
                    positions[i * 3 + 1] = (Math.random() - 0.5) * 48;
                    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
                }
                this.particleGeo = new THREE.BufferGeometry();
                this.particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
                this.particleMat = new THREE.PointsMaterial({
                    color: this.preset.primary,
                    size: this.isMobile ? 0.24 : 0.18,
                    transparent: true,
                    opacity: 0.78
                });
                this.particles = new THREE.Points(this.particleGeo, this.particleMat);
                this.scene.add(this.particles);

                // Orbital Wireframe Rings
                this.ringGroup = new THREE.Group();
                this.ringGeo1 = new THREE.TorusGeometry(9, 0.04, 12, 84);
                this.ringGeo2 = new THREE.TorusGeometry(13, 0.03, 12, 96);
                this.ringMat = new THREE.MeshBasicMaterial({
                    color: this.preset.secondary,
                    transparent: true,
                    opacity: 0.26,
                    wireframe: true
                });
                const ring1 = new THREE.Mesh(this.ringGeo1, this.ringMat);
                const ring2 = new THREE.Mesh(this.ringGeo2, this.ringMat);
                ring1.rotation.x = Math.PI / 3;
                ring2.rotation.y = Math.PI / 4;
                this.ringGroup.add(ring1, ring2);
                this.scene.add(this.ringGroup);
                return true;
            } catch (_) {
                return false;
            }
        }

        initCanvas2D() {
            this.ctx = this.canvas.getContext('2d');
            this.resize();
            const count = this.isMobile ? 55 : 115;
            this.pts = Array.from({ length: count }, () => ({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                r: Math.random() * 1.8 + 0.6
            }));
        }

        setPreset(name) {
            const p = PRESET_COLORS[name] || PRESET_COLORS.identity;
            this.preset = p;
            this.targetCamZ = p.camZ;
            if (this.mode === 'webgl' && this.particleMat && this.ringMat) {
                this.particleMat.color.setHex(p.primary);
                this.ringMat.color.setHex(p.secondary);
            }
        }

        resize() {
            if (this.isDestroyed) return;
            if (this.mode === 'webgl' && this.renderer && this.camera) {
                this.camera.aspect = window.innerWidth / window.innerHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(window.innerWidth, window.innerHeight);
            } else if (this.ctx) {
                this.canvas.width = window.innerWidth;
                this.canvas.height = window.innerHeight;
            }
        }

        loop() {
            if (this.isDestroyed) return;
            this.rafId = requestAnimationFrame(() => this.loop());

            if (this.mode === 'webgl') {
                this.particles.rotation.y += this.preset.rotSpeed;
                this.particles.rotation.x += this.preset.rotSpeed * 0.35;
                this.ringGroup.rotation.z += this.preset.rotSpeed * 1.5;
                this.ringGroup.rotation.x += this.preset.rotSpeed * 0.6;
                this.camera.position.z += (this.targetCamZ - this.camera.position.z) * 0.04;
                this.camera.position.x += (this.mouseX * 2.4 - this.camera.position.x) * 0.04;
                this.camera.position.y += (-this.mouseY * 1.6 - this.camera.position.y) * 0.04;
                this.camera.lookAt(0, 0, 0);
                this.renderer.render(this.scene, this.camera);
            } else if (this.ctx) {
                const ctx = this.ctx;
                const w = this.canvas.width;
                const h = this.canvas.height;
                ctx.clearRect(0, 0, w, h);
                ctx.fillStyle = 'rgba(0, 217, 255, 0.55)';
                this.pts.forEach((p) => {
                    p.x += p.vx;
                    p.y += p.vy;
                    if (p.x < 0 || p.x > w) p.vx *= -1;
                    if (p.y < 0 || p.y > h) p.vy *= -1;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
        }

        destroy() {
            this.isDestroyed = true;
            if (this.rafId) cancelAnimationFrame(this.rafId);
            window.removeEventListener('mousemove', this.onMouseMove);
            window.removeEventListener('resize', this.onResize);
            if (this.mode === 'webgl') {
                this.particleGeo?.dispose();
                this.particleMat?.dispose();
                this.ringGeo1?.dispose();
                this.ringGeo2?.dispose();
                this.ringMat?.dispose();
                this.renderer?.dispose();
            }
        }
    }

    // =========================================================================
    // 2. AUDIO & VOICE NARRATION ENGINE (Muted by Default Until Enabled)
    // =========================================================================
    class CinemaAudio {
        constructor() {
            this.audioEl = null;
            this.musicUrl = 'assets/audio/beyond-theme.mp3';
            this.musicMissing = false;
            this.musicEnabled = false;
            this.narrationEnabled = false;
            this.muted = true; // Disabled/muted by default per specification
            this.volume = 0.45;
            this.rate = 1;
            this.cachedVoices = [];

            if ('speechSynthesis' in window) {
                this.cachedVoices = window.speechSynthesis.getVoices();
                this.onVoicesChanged = () => {
                    this.cachedVoices = window.speechSynthesis.getVoices();
                };
                window.speechSynthesis.addEventListener?.('voiceschanged', this.onVoicesChanged);
            }
        }

        startAmbientMusic() {
            if (this.musicMissing) return;
            if (!this.audioEl) {
                this.audioEl = new Audio(this.musicUrl);
                this.audioEl.loop = true;
                this.audioEl.preload = 'auto';
                this.audioEl.addEventListener('error', () => {
                    this.musicMissing = true;
                    this.musicEnabled = false;
                });
            }
            this.syncGain();
        }

        syncGain() {
            if (!this.audioEl) return;
            this.audioEl.muted = this.muted || !this.musicEnabled;
            this.audioEl.volume = Math.max(0, Math.min(1, this.volume * 0.55));
            if (this.musicEnabled && !this.muted && !this.musicMissing) {
                if (this.audioEl.paused) {
                    this.audioEl.play().catch(() => {});
                }
            } else if (!this.audioEl.paused) {
                this.audioEl.pause();
            }
        }

        setMusicEnabled(enabled) {
            this.musicEnabled = enabled;
            if (enabled) {
                this.muted = false;
                this.startAmbientMusic();
            }
            this.syncGain();
        }

        setMuted(muted) {
            this.muted = muted;
            this.syncGain();
            if (muted) this.stopSpeech();
        }

        setVolume(vol) {
            this.volume = Math.max(0, Math.min(1, vol));
            if (this.volume > 0 && this.muted && (this.musicEnabled || this.narrationEnabled)) {
                this.muted = false;
            }
            this.syncGain();
        }

        setNarrationEnabled(enabled) {
            this.narrationEnabled = enabled;
            if (enabled) {
                this.muted = false;
            } else {
                this.stopSpeech();
            }
        }

        setRate(rate) {
            this.rate = rate;
        }

        pickLightHappyVoice() {
            const voices = (this.cachedVoices && this.cachedVoices.length)
                ? this.cachedVoices
                : (window.speechSynthesis.getVoices() || []);
            const enVoices = voices.filter((v) => /^en/i.test(v.lang));
            if (!enVoices.length) return null;

            // Prefer realistic, warm, upbeat neural/online voices first (avoid heavy monotone voices)
            const priorityPatterns = [
                /aria.*online|jenny.*online|ava.*multilingual|emma.*online|sonia.*online|libby.*online/i,
                /microsoft (aria|jenny|ava|emma|clara|sonia|natasha)/i,
                /google us english|google uk english female/i,
                /natural/i,
                /samantha|karen|victoria|zira|hazel/i
            ];
            for (const pat of priorityPatterns) {
                const match = enVoices.find((v) => pat.test(v.name));
                if (match) return match;
            }
            return enVoices.find((v) => !/david|mark/i.test(v.name)) || enVoices[0];
        }

        speak(text) {
            if (!this.narrationEnabled || this.muted || !('speechSynthesis' in window) || !text) return;
            try {
                window.speechSynthesis.cancel();
                const utt = new SpeechSynthesisUtterance(text);
                utt.lang = 'en-US';
                utt.rate = Math.min(1.75, this.rate * 1.03);
                utt.pitch = 1.08; // Lighter, brighter, friendlier tone
                utt.volume = Math.min(1, this.volume + 0.15);
                const chosen = this.pickLightHappyVoice();
                if (chosen) utt.voice = chosen;
                window.speechSynthesis.speak(utt);
            } catch (_) {
                // Ignore speech synthesis errors
            }
        }

        pauseSpeech() {
            if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
                window.speechSynthesis.pause();
            }
        }

        resumeSpeech() {
            if ('speechSynthesis' in window && window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
            }
        }

        stopSpeech() {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        }

        destroy() {
            this.stopSpeech();
            if (this.onVoicesChanged && 'speechSynthesis' in window) {
                window.speechSynthesis.removeEventListener?.('voiceschanged', this.onVoicesChanged);
            }
            if (this.audioEl) {
                this.audioEl.pause();
                this.audioEl.src = '';
                this.audioEl = null;
            }
        }
    }

    // =========================================================================
    // 3. CHAPTER SCENE RENDERERS (10 UNIQUE VISUAL SCENES)
    // =========================================================================
    const renderChapterHTML = (ch, data, state) => {
        const header = `
            <div class="btp-scene-heading">
                <small>Chapter ${ch.number} &bull; ${ch.subtitle}</small>
                <h2>${ch.title}</h2>
            </div>
        `;

        switch (ch.id) {
            case 'ch-01': {
                const titlesHtml = ch.titles.map((t, i) =>
                    `<span class="btp-title-chip" style="animation-delay:${0.08 + i * 0.1}s">${t}</span>`
                ).join('');
                return `
                    ${header}
                    <div class="btp-glass btp-ch1-grid">
                        <div class="btp-holo-frame">
                            <img src="${data.person.profileImg}" alt="${data.person.name}">
                            <div class="btp-holo-scanline" aria-hidden="true"></div>
                        </div>
                        <div>
                            <span class="btp-ch1-initials">${data.person.initials} &bull; ${data.person.location}</span>
                            <h3 class="btp-ch1-name">${data.person.name}</h3>
                            <div class="btp-ch1-titles">${titlesHtml}</div>
                            <p class="btp-narration-quote">
                                "${ch.narration}"
                            </p>
                        </div>
                    </div>
                `;
            }

            case 'ch-02':
                return `
                    ${header}
                    <div class="btp-ch2-grid">
                        <div class="btp-3d-desk">
                            <div class="btp-laptop-bar">
                                <span><i class="fas fa-terminal"></i> workspace/creation.c &rarr; app.js</span>
                                <span>LIVE COMPILE</span>
                            </div>
                            <div class="btp-code-screen" id="btp-live-code"></div>
                            <div class="btp-app-morph">
                                <span><i class="fas fa-cube" style="color:#00d9ff;"></i> Ideas &rarr; Architecture &rarr; Running Software</span>
                                <span style="color:#34d399;font-weight:700;">BUILD READY</span>
                            </div>
                        </div>
                        <div class="btp-glass" style="padding:1.5rem;">
                            <h3 style="font-size:1.25rem;color:#00d9ff;margin-bottom:0.75rem;">Curiosity Turned Into Code</h3>
                            <p style="font-size:0.95rem;line-height:1.65;color:#c5d1e5;">${ch.narration}</p>
                            <div class="btp-symbol-cloud">
                                <span class="btp-symbol-pill">{ C }</span>
                                <span class="btp-symbol-pill">class Java {}</span>
                                <span class="btp-symbol-pill">&lt;HTML/CSS&gt;</span>
                                <span class="btp-symbol-pill">async JS()</span>
                                <span class="btp-symbol-pill">SELECT * FROM</span>
                            </div>
                        </div>
                    </div>
                `;

            case 'ch-03': {
                const nodes = ch.education.map((edu, idx) => {
                    const chips = (edu.highlights || []).map((h) => `<span>${h}</span>`).join('');
                    const resultBtns = (edu.results || []).map((r) =>
                        `<button type="button" class="btp-mini-btn btp-open-lightbox" data-title="${r.title}" data-src="${r.src}" data-type="pdf"><i class="fas fa-file-pdf"></i> ${r.title.replace(/B\.Tech — | Result| Marksheet|Semester/gi, '').replace(/\s+/g, ' ').trim()}</button>`
                    ).join('');
                    return `
                        <div class="btp-glass btp-edu-node">
                            <div class="btp-edu-dot"><i class="fas ${idx === 2 ? 'fa-graduation-cap' : 'fa-book-open'}"></i></div>
                            <span class="btp-edu-year">${edu.year}</span>
                            <h3>${edu.title}</h3>
                            <div class="btp-edu-inst">${edu.institution}</div>
                            <div class="btp-edu-chips">${chips}</div>
                            <p style="font-size:0.8rem;color:#c5d1e5;line-height:1.45;margin-bottom:0.65rem;">${edu.description}</p>
                            <div class="btp-mini-actions">${resultBtns}</div>
                        </div>
                    `;
                }).join('');
                return `${header}<div class="btp-timeline-track">${nodes}</div>`;
            }

            case 'ch-04': {
                const cats = ch.techCategories.map((cat) => {
                    const btns = cat.items.map((item) => {
                        const sel = state.selectedTech === item.name ? 'is-selected' : '';
                        return `<button type="button" class="btp-tech-node ${sel}" data-tech="${item.name}" data-cat="${cat.name}" data-used="${encodeURIComponent(JSON.stringify(item.usedIn))}">${item.name}</button>`;
                    }).join('');
                    return `
                        <div class="btp-tech-cat">
                            <h4>${cat.name}</h4>
                            <div class="btp-tech-nodes">${btns}</div>
                        </div>
                    `;
                }).join('');
                return `
                    ${header}
                    <div class="btp-tech-layout">
                        <div class="btp-tech-universe">${cats}</div>
                        <div class="btp-glass btp-tech-inspector" id="btp-tech-inspector">
                            <small style="letter-spacing:0.16em;text-transform:uppercase;color:#c5d1e5;">Interactive Tech Inspector</small>
                            <h3>Select Any Technology</h3>
                            <p style="font-size:0.88rem;color:#c5d1e5;line-height:1.5;">Hover or click any skill node in the universe to inspect the real projects and certifications where it was applied.</p>
                            <ul class="btp-tech-used-list">
                                <li>Only verified technologies from portfolio &amp; resume are shown.</li>
                            </ul>
                        </div>
                    </div>
                `;
            }

            case 'ch-05': {
                const proj = ch.projects[state.activeProjectIdx] || ch.projects[0];
                const tabs = ch.projects.map((p, idx) =>
                    `<button type="button" class="btp-proj-tab ${idx === state.activeProjectIdx ? 'is-active' : ''}" data-proj-idx="${idx}">${idx + 1}. ${p.title.split('&')[0].trim()}</button>`
                ).join('');

                let visualBlock = '';
                if (proj.id === 'crop-disease') {
                    const arch = proj.architecture.map((s) => `<span class="btp-arch-step">${s}</span>`).join('');
                    const metrics = proj.metrics.map((m) => `<div class="btp-proj-metric"><strong>${m.value}</strong><span>${m.label}</span></div>`).join('');
                    visualBlock = `
                        <div class="btp-proj-visual">
                            <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:#34d399;font-weight:700;">
                                <span><i class="fas fa-microscope"></i> NEURAL LEAF SCANNER</span>
                                <span>38 CLASSES / 14 CROPS</span>
                            </div>
                            <div class="btp-leaf-scanner">
                                <div class="btp-leaf-ring"><i class="fas fa-seedling"></i></div>
                                <div class="btp-arch-flow">${arch}</div>
                            </div>
                            <div class="btp-proj-metrics">${metrics}</div>
                        </div>
                    `;
                } else if (proj.img) {
                    visualBlock = `
                        <div class="btp-proj-visual" style="padding:0.75rem;">
                            <img src="${proj.img}" alt="${proj.title}" style="width:100%;height:260px;object-fit:cover;border-radius:12px;opacity:1;">
                        </div>
                    `;
                } else {
                    visualBlock = `
                        <div class="btp-proj-visual">
                            <div style="font-size:0.75rem;color:#00d9ff;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;">${proj.badge}</div>
                            <div style="text-align:center;padding:1.5rem 0;">
                                <i class="fas ${proj.id === 'blood-bank' ? 'fa-tint' : proj.id === 'fitness-website' ? 'fa-heartbeat' : 'fa-passport'}" style="font-size:3rem;color:#00d9ff;margin-bottom:0.8rem;"></i>
                                <div style="font-size:1.15rem;font-weight:800;">${proj.title}</div>
                                <div style="font-size:0.82rem;color:#c5d1e5;margin-top:0.35rem;">${proj.status}</div>
                            </div>
                            <div class="btp-edu-chips" style="justify-content:center;margin:0;">
                                ${proj.stack.map((s) => `<span>${s}</span>`).join('')}
                            </div>
                        </div>
                    `;
                }

                const features = proj.features.map((f) => `<li>${f}</li>`).join('');
                const ghBtn = proj.githubUrl ? `<a href="${proj.githubUrl}" target="_blank" rel="noopener noreferrer" class="btp-action-btn"><i class="fab fa-github"></i> GitHub Repository</a>` : '';
                const liveBtn = proj.liveUrl ? `<a href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" class="btp-action-btn outline"><i class="fas fa-external-link-alt"></i> Live Demo</a>` : '';

                return `
                    ${header}
                    <div class="btp-proj-tabs">${tabs}</div>
                    <div class="btp-glass btp-proj-showcase">
                        ${visualBlock}
                        <div class="btp-proj-info">
                            <span class="btp-ch-num">${proj.badge} &bull; ${proj.status}</span>
                            <h3>${proj.title}</h3>
                            <p><strong>Overview:</strong> ${proj.overview}</p>
                            <p><strong>Problem &amp; Contribution:</strong> ${proj.problem} ${proj.contribution}</p>
                            <ul class="btp-proj-list">${features}</ul>
                            <div class="btp-edu-chips">${proj.stack.map((s) => `<span>${s}</span>`).join('')}</div>
                            <div class="btp-proj-actions">
                                ${ghBtn}
                                ${liveBtn}
                            </div>
                        </div>
                    </div>
                `;
            }

            case 'ch-06': {
                const cards = ch.certificates.map((c) => {
                    const isImg = /\.(png|jpg|jpeg|webp)$/i.test(c.file || '');
                    const btn = c.file ? `<button type="button" class="btp-mini-btn btp-open-lightbox" data-title="${c.title} (${c.date})" data-src="${c.file}" data-type="${isImg ? 'image' : 'pdf'}"><i class="fas fa-expand"></i> Enlarge Credential</button>` : '';
                    const skills = (c.skills || []).map((s) => `<span>${s}</span>`).join('');
                    return `
                        <div class="btp-cert-frame">
                            <div>
                                <span style="font-size:0.7rem;color:#00d9ff;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;">${c.badge || 'Certification'} &bull; ${c.date}</span>
                                <h4 style="margin-top:0.35rem;">${c.title}</h4>
                                <div class="btp-cert-meta">${c.issuer}</div>
                            </div>
                            <div class="btp-edu-chips" style="margin:0;">${skills}</div>
                            <div>${btn}</div>
                        </div>
                    `;
                }).join('');
                return `${header}<div class="btp-cert-gallery">${cards}</div>`;
            }

            case 'ch-07': {
                const nodes = ch.stages.map((s, idx) => `
                    <div class="btp-pipe-node ${idx === 0 ? 'is-lit' : ''}" data-pipe-idx="${idx}">
                        <span class="btp-pipe-step">STAGE ${s.step}</span>
                        <h4>${s.name}</h4>
                        <p>${s.desc}</p>
                    </div>
                `).join('');
                return `
                    ${header}
                    <div class="btp-pipeline">${nodes}</div>
                    <div class="btp-glass" style="padding:1.15rem 1.4rem;text-align:center;">
                        <p style="font-size:0.95rem;color:#c5d1e5;line-height:1.6;">"${ch.narration}"</p>
                    </div>
                `;
            }

            case 'ch-08': {
                const descByRepo = Object.fromEntries(ch.fallbackRepos.map((fr) => [fr.name.toLowerCase(), fr.description]));
                const repos = (state.githubRepos || ch.fallbackRepos).map((r) => {
                    const desc = r.description || descByRepo[(r.name || '').toLowerCase()] || `${r.language || 'Open-source'} project repository under @${ch.githubUser}.`;
                    return `
                    <div class="btp-repo-card">
                        <div class="btp-repo-head">
                            <a href="${r.html_url}" target="_blank" rel="noopener noreferrer"><i class="fab fa-github"></i> ${r.name}</a>
                            <span class="btp-mini-btn" style="pointer-events:none;">${r.language || 'Code'}</span>
                        </div>
                        <p style="font-size:0.82rem;color:#c5d1e5;">${desc}</p>
                    </div>
                `;
                }).join('');
                const ghStats = state.githubProfile
                    ? `<div class="btp-edu-chips"><span>${state.githubProfile.public_repos} Public Repositories</span><span>${state.githubProfile.followers} Followers</span></div>`
                    : `<div class="btp-edu-chips"><span>github.com/${ch.githubUser}</span><span>Open Source &amp; Learning</span></div>`;

                return `
                    ${header}
                    <div class="btp-gh-layout">
                        <div class="btp-glass btp-gh-profile">
                            <div style="display:flex;align-items:center;gap:0.85rem;">
                                <i class="fab fa-github" style="font-size:2.4rem;color:#00d9ff;"></i>
                                <div>
                                    <h3 style="font-size:1.2rem;">@${ch.githubUser}</h3>
                                    <small style="color:#c5d1e5;">${state.githubProfile ? 'Live Public GitHub Profile' : 'Public GitHub Profile'}</small>
                                </div>
                            </div>
                            ${ghStats}
                            <p style="font-size:0.88rem;color:#c5d1e5;line-height:1.55;">${ch.narration}</p>
                            <a href="${data.contact.githubHref}" target="_blank" rel="noopener noreferrer" class="btp-action-btn" style="align-self:flex-start;">
                                <i class="fas fa-external-link-alt"></i> Visit GitHub Profile
                            </a>
                        </div>
                        <div class="btp-gh-repos">${repos}</div>
                    </div>
                `;
            }

            case 'ch-09': {
                const pills = ch.focusAreas.map((f) => `<span class="btp-focus-pill">${f}</span>`).join('');
                return `
                    ${header}
                    <div class="btp-glass btp-horizon-stage">
                        <h3 style="font-size:1.45rem;color:#00d9ff;margin-bottom:0.85rem;">Building Meaningful Software for Real-World Impact</h3>
                        <p style="max-width:740px;margin:0 auto;font-size:1rem;line-height:1.7;color:#e2e8f0;">"${ch.narration}"</p>
                        <div class="btp-focus-grid">${pills}</div>
                    </div>
                `;
            }

            case 'ch-10':
                return `
                    ${header}
                    <div class="btp-glass btp-finale-box">
                        <div class="btp-finale-initials">${data.person.initials}</div>
                        <h3 style="font-size:clamp(1.6rem,3.6vw,2.6rem);letter-spacing:0.12em;margin-bottom:0.5rem;">${data.person.name.toUpperCase()}</h3>
                        <p style="font-size:1.05rem;color:#c5d1e5;max-width:620px;margin:0 auto 0.45rem;">Thank you for exploring my journey.</p>
                        <p style="font-size:0.95rem;color:#94a3b8;max-width:620px;margin:0 auto;">I am always excited to learn, collaborate, and build something meaningful.</p>
                        <div class="btp-finale-actions">
                            <a href="${data.contact.resumeHref}" download="Dwipayan_Debnath_Resume.pdf" class="btp-action-btn"><i class="fas fa-download"></i> Download Resume</a>
                            <a href="${data.contact.githubHref}" target="_blank" rel="noopener noreferrer" class="btp-action-btn outline"><i class="fab fa-github"></i> View GitHub</a>
                            <a href="${data.contact.linkedinHref}" target="_blank" rel="noopener noreferrer" class="btp-action-btn outline"><i class="fab fa-linkedin-in"></i> Connect on LinkedIn</a>
                            <a href="mailto:${data.contact.email}" class="btp-action-btn outline"><i class="fas fa-envelope"></i> Send Email</a>
                            <button type="button" class="btp-action-btn outline" id="btp-finale-projects"><i class="fas fa-layer-group"></i> Explore Projects</button>
                            <button type="button" class="btp-action-btn outline" id="btp-finale-exit"><i class="fas fa-arrow-left"></i> Return to Portfolio</button>
                            <button type="button" class="btp-action-btn" id="btp-finale-replay"><i class="fas fa-redo"></i> Replay My Story</button>
                        </div>
                    </div>
                `;

            default:
                return header;
        }
    };

    // =========================================================================
    // 4. MAIN CINEMA PLAYER CONTROLLER
    // =========================================================================
    class BeyondStoryController {
        constructor(root, data, options) {
            this.root = root;
            this.data = data;
            this.chapters = data.chapters;
            this.totalDuration = this.chapters.reduce((sum, c) => sum + c.duration, 0);

            this.state = {
                mode: 'cinematic', // 'cinematic' | 'interactive'
                isPlaying: true,
                chapterIndex: 0,
                chapterElapsed: 0,
                speed: 1,
                subtitlesOn: true,
                activeProjectIdx: 0,
                selectedTech: null,
                githubProfile: null,
                githubRepos: null
            };

            this.tickTimer = null;
            this.codeTimer = null;
            this.pipeTimer = null;
            this.hudTimer = null;
            this.introTimer = null;
            this.introOutTimer = null;
            this.sceneSwapTimer = null;
            this.inIntro = !(options && options.skipIntro);

            this.audio = new CinemaAudio();
            this.renderShell();
            this.bgStage = new BackgroundStage(this.root.querySelector('#btp-bg-canvas'));
            this.bindControls();
            this.fetchGitHubOnce();

            if (!this.inIntro) {
                this.finishIntro();
            } else {
                this.startIntro();
            }
        }

        renderShell() {
            const chapterCards = this.chapters.map((c, idx) => `
                <button type="button" class="btp-chapter-pick" data-ch-idx="${idx}">
                    <span>CHAPTER ${c.number}</span>
                    <strong>${c.title}</strong>
                </button>
            `).join('');

            this.root.innerHTML = `
                <div class="btp-shell" id="btp-shell">
                    <canvas id="btp-bg-canvas" aria-hidden="true"></canvas>
                    <div class="btp-volumetric-overlay" aria-hidden="true"></div>
                    <div class="btp-film-grain" aria-hidden="true"></div>

                    <!-- Opening Transition -->
                    <div class="btp-intro" id="btp-intro">
                        <div class="btp-intro-sweep" aria-hidden="true"></div>
                        <div class="btp-intro-phase1">BEYOND THE PORTFOLIO</div>
                        <div class="btp-intro-phase2">
                            <div class="btp-intro-kicker">THE JOURNEY OF</div>
                            <div class="btp-intro-name">${this.data.person.name.toUpperCase()}</div>
                            <div class="btp-intro-tagline">${this.data.person.tagline}</div>
                        </div>
                        <button type="button" class="btp-skip-intro-btn" id="btp-skip-intro">
                            <span>Skip Intro</span>
                            <i class="fas fa-forward"></i>
                        </button>
                    </div>

                    <!-- Top HUD -->
                    <header class="btp-top-hud">
                        <div class="btp-chapter-badge">
                            <span class="btp-ch-num" id="btp-hud-chnum">CH 01</span>
                            <div class="btp-ch-titles">
                                <small id="btp-hud-sub">The Introduction</small>
                                <strong id="btp-hud-title">THE DEVELOPER</strong>
                            </div>
                        </div>
                        <div class="btp-top-actions">
                            <div class="btp-mode-switch" role="group" aria-label="Experience mode">
                                <button type="button" class="btp-mode-btn is-active" data-mode="cinematic">Cinematic</button>
                                <button type="button" class="btp-mode-btn" data-mode="interactive">Interactive</button>
                            </div>
                            <button type="button" class="btp-exit-btn" id="btp-exit-top">
                                <i class="fas fa-times"></i>
                                <span>Exit</span>
                            </button>
                        </div>
                    </header>

                    <!-- Main Scene Stage -->
                    <main class="btp-stage" id="btp-stage">
                        <div class="btp-scene" id="btp-scene"></div>
                    </main>

                    <!-- Subtitles -->
                    <div class="btp-subtitles" id="btp-subtitles"></div>

                    <!-- Chapter Selection Drawer -->
                    <div class="btp-chapter-drawer" id="btp-chapter-drawer" hidden>
                        <div class="btp-chapter-grid">${chapterCards}</div>
                    </div>

                    <!-- Bottom Video Player HUD -->
                    <footer class="btp-player-hud">
                        <div class="btp-progress-wrap">
                            <div class="btp-progress-track" id="btp-progress-track" title="Click to seek across documentary">
                                <div class="btp-progress-fill" id="btp-progress-fill"></div>
                            </div>
                            <span class="btp-time-label" id="btp-time-label">00:00 / 00:00</span>
                        </div>
                        <div class="btp-controls-bar">
                            <div class="btp-ctrl-group">
                                <button type="button" class="btp-ctrl-btn" id="btp-prev-btn" title="Previous Chapter"><i class="fas fa-step-backward"></i></button>
                                <button type="button" class="btp-ctrl-btn primary" id="btp-play-btn" title="Play / Pause"><i class="fas fa-pause"></i></button>
                                <button type="button" class="btp-ctrl-btn" id="btp-next-btn" title="Next / Skip Chapter"><i class="fas fa-step-forward"></i></button>
                                <button type="button" class="btp-ctrl-btn" id="btp-replay-btn" title="Replay Story"><i class="fas fa-redo"></i><span class="btp-btn-lbl"> Replay</span></button>
                                <button type="button" class="btp-ctrl-btn" id="btp-chapters-btn" title="Select Chapter"><i class="fas fa-list"></i><span class="btp-btn-lbl"> Chapters</span></button>
                            </div>
                            <div class="btp-ctrl-group">
                                <button type="button" class="btp-ctrl-btn" id="btp-music-btn" title="Background Music On/Off"><i class="fas fa-music"></i><span class="btp-btn-lbl"> Music</span></button>
                                <button type="button" class="btp-ctrl-btn" id="btp-narr-btn" title="Voice Narration On/Off"><i class="fas fa-microphone"></i><span class="btp-btn-lbl"> Voice</span></button>
                                <button type="button" class="btp-ctrl-btn" id="btp-mute-btn" title="Mute / Unmute"><i class="fas fa-volume-mute"></i></button>
                                <input type="range" class="btp-vol-slider" id="btp-vol-slider" min="0" max="1" step="0.05" value="0.45" aria-label="Volume">
                                <button type="button" class="btp-ctrl-btn is-active" id="btp-subs-btn" title="Subtitles On/Off"><i class="fas fa-closed-captioning"></i></button>
                                <select class="btp-speed-select" id="btp-speed-select" aria-label="Playback speed">
                                    <option value="0.75">0.75x</option>
                                    <option value="1" selected>1x</option>
                                    <option value="1.25">1.25x</option>
                                    <option value="1.5">1.5x</option>
                                </select>
                                <button type="button" class="btp-ctrl-btn" id="btp-fs-btn" title="Fullscreen Toggle"><i class="fas fa-expand"></i></button>
                                <button type="button" class="btp-ctrl-btn" id="btp-return-btn" title="Return to Portfolio"><i class="fas fa-home"></i><span class="btp-btn-lbl"> Portfolio</span></button>
                            </div>
                        </div>
                    </footer>

                    <!-- Certificate / Result Lightbox -->
                    <div class="btp-lightbox" id="btp-lightbox" hidden>
                        <div class="btp-lightbox-box">
                            <div class="btp-lightbox-head">
                                <strong id="btp-lb-title">Document Preview</strong>
                                <div style="display:flex;align-items:center;gap:0.5rem;">
                                    <a id="btp-lb-open" class="btp-mini-btn" href="#" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> Open</a>
                                    <button type="button" class="btp-exit-btn" id="btp-lb-close"><i class="fas fa-times"></i> Close</button>
                                </div>
                            </div>
                            <div class="btp-lightbox-body" id="btp-lb-body"></div>
                        </div>
                    </div>
                </div>
            `;
        }

        startIntro() {
            const intro = this.root.querySelector('#btp-intro');
            this.introTimer = setTimeout(() => {
                if (intro) intro.classList.add('is-done');
                this.introOutTimer = setTimeout(() => {
                    this.inIntro = false;
                    if (intro) intro.style.display = 'none';
                    this.loadChapter(0);
                    this.startPlaybackLoop();
                    this.wakeHud?.();
                }, 650);
            }, 3900);
        }

        finishIntro() {
            if (this.introTimer) clearTimeout(this.introTimer);
            if (this.introOutTimer) clearTimeout(this.introOutTimer);
            this.inIntro = false;
            const intro = this.root.querySelector('#btp-intro');
            if (intro) intro.style.display = 'none';
            this.loadChapter(0);
            this.startPlaybackLoop();
            this.wakeHud?.();
        }

        bindControls() {
            const shell = this.root.querySelector('#btp-shell');

            const wakeHud = () => {
                if (!shell) return;
                shell.classList.remove('hud-hidden');
                clearTimeout(this.hudTimer);
                if (this.inIntro) return;
                const isCompactOrTouch = window.innerHeight < 560 || window.innerWidth < 900 || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
                if (this.state.mode === 'cinematic' && this.state.isPlaying && !isCompactOrTouch) {
                    this.hudTimer = setTimeout(() => {
                        const drawerOpen = !this.root.querySelector('#btp-chapter-drawer').hidden;
                        const lbOpen = !this.root.querySelector('#btp-lightbox').hidden;
                        if (!drawerOpen && !lbOpen) shell.classList.add('hud-hidden');
                    }, 4200);
                }
            };
            this.wakeHud = wakeHud;
            ['mousemove', 'touchstart', 'keydown'].forEach((ev) => {
                shell.addEventListener(ev, wakeHud, { passive: true });
            });
            this.onResizeHud = () => wakeHud();
            window.addEventListener('resize', this.onResizeHud, { passive: true });
            window.addEventListener('orientationchange', this.onResizeHud, { passive: true });
            wakeHud();

            this.root.querySelector('#btp-skip-intro').addEventListener('click', () => this.finishIntro());
            this.root.querySelector('#btp-exit-top').addEventListener('click', () => this.close());
            this.root.querySelector('#btp-return-btn').addEventListener('click', () => this.close());

            // Mode switching
            this.root.querySelectorAll('.btp-mode-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    this.setMode(btn.dataset.mode);
                    wakeHud();
                });
            });

            // Playback controls
            this.root.querySelector('#btp-play-btn').addEventListener('click', () => this.togglePlay());
            this.root.querySelector('#btp-prev-btn').addEventListener('click', () => this.prevChapter());
            this.root.querySelector('#btp-next-btn').addEventListener('click', () => this.nextChapter());
            this.root.querySelector('#btp-replay-btn').addEventListener('click', () => {
                this.state.chapterElapsed = 0;
                this.state.isPlaying = true;
                this.setMode('cinematic');
                this.loadChapter(0);
            });

            // Chapter drawer
            const drawer = this.root.querySelector('#btp-chapter-drawer');
            const chaptersBtn = this.root.querySelector('#btp-chapters-btn');
            chaptersBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                drawer.hidden = !drawer.hidden;
                wakeHud();
            });
            drawer.querySelectorAll('.btp-chapter-pick').forEach((pick) => {
                pick.addEventListener('click', () => {
                    drawer.hidden = true;
                    this.loadChapter(Number(pick.dataset.chIdx));
                });
            });
            shell.addEventListener('click', (e) => {
                if (!drawer.hidden && !drawer.contains(e.target) && !chaptersBtn.contains(e.target)) {
                    drawer.hidden = true;
                }
            });

            // Seek bar
            this.root.querySelector('#btp-progress-track').addEventListener('click', (e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                let targetSec = ratio * this.totalDuration;
                for (let i = 0; i < this.chapters.length; i++) {
                    if (targetSec <= this.chapters[i].duration || i === this.chapters.length - 1) {
                        this.loadChapter(i, Math.min(targetSec, this.chapters[i].duration - 0.5));
                        break;
                    }
                    targetSec -= this.chapters[i].duration;
                }
            });

            // Audio & Subtitle controls
            const musicBtn = this.root.querySelector('#btp-music-btn');
            const narrBtn = this.root.querySelector('#btp-narr-btn');
            const muteBtn = this.root.querySelector('#btp-mute-btn');
            const volSlider = this.root.querySelector('#btp-vol-slider');
            const subsBtn = this.root.querySelector('#btp-subs-btn');
            const speedSel = this.root.querySelector('#btp-speed-select');
            const fsBtn = this.root.querySelector('#btp-fs-btn');

            const syncAudioButtons = () => {
                musicBtn.classList.toggle('is-active', this.audio.musicEnabled && !this.audio.muted);
                narrBtn.classList.toggle('is-active', this.audio.narrationEnabled && !this.audio.muted);
                const icon = muteBtn.querySelector('i');
                if (icon) icon.className = this.audio.muted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
            };

            musicBtn.addEventListener('click', () => {
                this.audio.setMusicEnabled(!this.audio.musicEnabled);
                syncAudioButtons();
            });

            narrBtn.addEventListener('click', () => {
                const next = !this.audio.narrationEnabled;
                this.audio.setNarrationEnabled(next);
                syncAudioButtons();
                if (next) this.audio.speak(this.chapters[this.state.chapterIndex].narration);
            });

            muteBtn.addEventListener('click', () => {
                const nextMuted = !this.audio.muted;
                if (!nextMuted && !this.audio.musicEnabled && !this.audio.narrationEnabled) {
                    this.audio.setMusicEnabled(true);
                }
                this.audio.setMuted(nextMuted);
                syncAudioButtons();
            });

            volSlider.addEventListener('input', (e) => {
                this.audio.setVolume(parseFloat(e.target.value));
                syncAudioButtons();
            });

            subsBtn.addEventListener('click', () => {
                this.state.subtitlesOn = !this.state.subtitlesOn;
                subsBtn.classList.toggle('is-active', this.state.subtitlesOn);
                this.updateSubtitle();
            });

            speedSel.addEventListener('change', (e) => {
                this.state.speed = parseFloat(e.target.value) || 1;
                this.audio.setRate(this.state.speed);
                if (this.audio.narrationEnabled && this.state.isPlaying) {
                    this.audio.speak(this.chapters[this.state.chapterIndex].narration);
                }
            });

            fsBtn.addEventListener('click', () => {
                if (!document.fullscreenElement) {
                    this.root.requestFullscreen?.().catch(() => {});
                } else {
                    document.exitFullscreen?.().catch(() => {});
                }
            });

            // Lightbox close
            this.root.querySelector('#btp-lb-close').addEventListener('click', () => {
                const lb = this.root.querySelector('#btp-lightbox');
                lb.hidden = true;
                this.root.querySelector('#btp-lb-body').innerHTML = '';
            });

            // Delegated stage interactions (Tech nodes hover + click, Project tabs, Lightbox, Finale buttons)
            const stageEl = this.root.querySelector('#btp-stage');
            const inspectTechNode = (techBtn) => {
                this.root.querySelectorAll('.btp-tech-node').forEach((n) => n.classList.remove('is-selected'));
                techBtn.classList.add('is-selected');
                const name = techBtn.dataset.tech;
                const cat = techBtn.dataset.cat;
                const used = JSON.parse(decodeURIComponent(techBtn.dataset.used || '[]'));
                this.state.selectedTech = name;
                const inspector = this.root.querySelector('#btp-tech-inspector');
                if (inspector) {
                    inspector.innerHTML = `
                        <small style="letter-spacing:0.16em;text-transform:uppercase;color:#c5d1e5;">${cat}</small>
                        <h3>${name}</h3>
                        <p style="font-size:0.86rem;color:#c5d1e5;">Applied in verified portfolio builds &amp; trainings:</p>
                        <ul class="btp-tech-used-list">${used.map((u) => `<li>${u}</li>`).join('')}</ul>
                    `;
                }
            };

            stageEl.addEventListener('mouseover', (e) => {
                const techBtn = e.target.closest('.btp-tech-node');
                if (techBtn) inspectTechNode(techBtn);
            });

            stageEl.addEventListener('click', (e) => {
                const techBtn = e.target.closest('.btp-tech-node');
                if (techBtn) {
                    inspectTechNode(techBtn);
                    return;
                }

                const projTab = e.target.closest('.btp-proj-tab');
                if (projTab) {
                    this.state.activeProjectIdx = Number(projTab.dataset.projIdx) || 0;
                    this.setMode('interactive');
                    this.renderCurrentScene(false);
                    return;
                }

                const lbTrigger = e.target.closest('.btp-open-lightbox');
                if (lbTrigger) {
                    this.setMode('interactive');
                    const lb = this.root.querySelector('#btp-lightbox');
                    const lbTitle = this.root.querySelector('#btp-lb-title');
                    const lbBody = this.root.querySelector('#btp-lb-body');
                    const lbOpen = this.root.querySelector('#btp-lb-open');
                    const src = lbTrigger.dataset.src;
                    const type = lbTrigger.dataset.type;
                    lbTitle.textContent = lbTrigger.dataset.title || 'Preview';
                    if (lbOpen) lbOpen.href = src || '#';
                    lbBody.innerHTML = type === 'image'
                        ? `<img src="${src}" alt="${lbTitle.textContent}">`
                        : `<iframe src="${src}" title="${lbTitle.textContent}"></iframe>`;
                    lb.hidden = false;
                    return;
                }

                if (e.target.closest('#btp-finale-projects')) {
                    this.setMode('interactive');
                    this.loadChapter(4); // Chapter 05: What I Have Built
                    return;
                }
                if (e.target.closest('#btp-finale-exit')) {
                    this.close();
                    return;
                }
                if (e.target.closest('#btp-finale-replay')) {
                    this.setMode('cinematic');
                    this.loadChapter(0);
                }
            });

            this.onKeyDown = (e) => {
                if (e.key === 'Escape') {
                    const lb = this.root.querySelector('#btp-lightbox');
                    if (lb && !lb.hidden) {
                        lb.hidden = true;
                        this.root.querySelector('#btp-lb-body').innerHTML = '';
                        return;
                    }
                    if (!drawer.hidden) {
                        drawer.hidden = true;
                        return;
                    }
                    this.close();
                } else if (e.target && e.target.closest('input, select, textarea')) {
                    return;
                } else if (e.key === ' ') {
                    e.preventDefault();
                    this.togglePlay();
                } else if (e.key === 'ArrowRight') {
                    this.nextChapter();
                } else if (e.key === 'ArrowLeft') {
                    this.prevChapter();
                }
            };
            document.addEventListener('keydown', this.onKeyDown);
        }

        setMode(mode) {
            this.state.mode = mode === 'interactive' ? 'interactive' : 'cinematic';
            this.root.querySelectorAll('.btp-mode-btn').forEach((b) => {
                b.classList.toggle('is-active', b.dataset.mode === this.state.mode);
            });
            if (this.state.mode === 'interactive') {
                this.state.isPlaying = false;
                this.audio.pauseSpeech();
                this.root.querySelector('#btp-shell').classList.remove('hud-hidden');
            } else {
                this.state.isPlaying = true;
                if ('speechSynthesis' in window && window.speechSynthesis.paused) {
                    this.audio.resumeSpeech();
                } else if (this.audio.narrationEnabled && (!('speechSynthesis' in window) || !window.speechSynthesis.speaking)) {
                    this.audio.speak(this.chapters[this.state.chapterIndex]?.narration);
                }
            }
            this.updatePlayIcon();
        }

        updatePlayIcon() {
            const icon = this.root.querySelector('#btp-play-btn i');
            if (icon) icon.className = this.state.isPlaying ? 'fas fa-pause' : 'fas fa-play';
        }

        togglePlay() {
            const ch = this.chapters[this.state.chapterIndex];
            const atEnd = this.state.chapterIndex === this.chapters.length - 1 && ch && this.state.chapterElapsed >= ch.duration - 0.1;
            if (!this.state.isPlaying && atEnd) {
                this.setMode('cinematic');
                this.loadChapter(0);
                return;
            }
            this.state.isPlaying = !this.state.isPlaying;
            if (this.state.isPlaying) {
                this.setMode('cinematic');
            } else {
                this.audio.pauseSpeech();
            }
            this.updatePlayIcon();
        }

        prevChapter() {
            const prev = Math.max(0, this.state.chapterIndex - 1);
            this.loadChapter(prev);
        }

        nextChapter() {
            const next = this.state.chapterIndex + 1;
            if (next < this.chapters.length) {
                this.loadChapter(next);
            } else {
                this.state.isPlaying = false;
                this.updatePlayIcon();
            }
        }

        loadChapter(index, elapsed = 0) {
            this.state.chapterIndex = Math.max(0, Math.min(this.chapters.length - 1, index));
            this.state.chapterElapsed = elapsed;
            const ch = this.chapters[this.state.chapterIndex];

            this.root.querySelector('#btp-hud-chnum').textContent = `CH ${ch.number}`;
            this.root.querySelector('#btp-hud-sub').textContent = ch.subtitle;
            this.root.querySelector('#btp-hud-title').textContent = ch.title;

            this.root.querySelectorAll('.btp-chapter-pick').forEach((p) => {
                p.classList.toggle('is-current', Number(p.dataset.chIdx) === this.state.chapterIndex);
            });

            this.bgStage.setPreset(ch.scenePreset);
            this.renderCurrentScene(true);
            this.updateSubtitle();
            this.updateProgressUI();

            if (this.audio.narrationEnabled && this.state.isPlaying) {
                this.audio.speak(ch.narration);
            } else {
                this.audio.stopSpeech();
            }
        }

        renderCurrentScene(animateTransition) {
            if (this.codeTimer) clearInterval(this.codeTimer);
            if (this.pipeTimer) clearInterval(this.pipeTimer);
            if (this.sceneSwapTimer) clearTimeout(this.sceneSwapTimer);

            const stageEl = this.root.querySelector('#btp-stage');
            const sceneEl = this.root.querySelector('#btp-scene');
            const ch = this.chapters[this.state.chapterIndex];
            if (!sceneEl || !ch) return;

            if (typeof window.gsap !== 'undefined') {
                window.gsap.killTweensOf(sceneEl.querySelectorAll('*'));
            }

            const inject = () => {
                sceneEl.innerHTML = renderChapterHTML(ch, this.data, this.state);
                sceneEl.classList.remove('is-transitioning');
                if (stageEl) stageEl.scrollTop = 0;
                this.initChapterEffects(ch);
            };

            if (animateTransition) {
                sceneEl.classList.add('is-transitioning');
                this.sceneSwapTimer = setTimeout(inject, 160);
            } else {
                inject();
            }
        }

        initChapterEffects(ch) {
            // Chapter 02 live code typing effect
            if (ch.id === 'ch-02') {
                const target = this.root.querySelector('#btp-live-code');
                const snippet = [
                    '#include <stdio.h>',
                    'int main() {',
                    '  // From fundamentals to full-stack & AI',
                    '  const char* builder = "Dwipayan Debnath";',
                    '  buildApplication(builder, "Java + Web + ML");',
                    '  return 0;',
                    '}'
                ].join('\n');
                if (target) {
                    let pos = 0;
                    target.textContent = '';
                    this.codeTimer = setInterval(() => {
                        pos += 3;
                        target.textContent = snippet.slice(0, pos);
                        if (pos >= snippet.length) clearInterval(this.codeTimer);
                    }, 28);
                }
            }

            // Chapter 07 animated workflow pulse across stages
            if (ch.id === 'ch-07') {
                let lit = 0;
                const nodes = Array.from(this.root.querySelectorAll('.btp-pipe-node'));
                if (nodes.length) {
                    this.pipeTimer = setInterval(() => {
                        lit = (lit + 1) % nodes.length;
                        nodes.forEach((n, idx) => n.classList.toggle('is-lit', idx === lit));
                    }, 1500);
                }
            }

            // Optional GSAP entrance polish
            if (typeof window.gsap !== 'undefined') {
                window.gsap.fromTo(
                    this.root.querySelectorAll('#btp-scene .btp-glass, #btp-scene .btp-pipe-node, #btp-scene .btp-cert-frame'),
                    { y: 18, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
                );
            }
        }

        updateSubtitle() {
            const subEl = this.root.querySelector('#btp-subtitles');
            const ch = this.chapters[this.state.chapterIndex];
            if (!subEl || !ch) return;
            if (!this.state.subtitlesOn || !ch.subtitles || !ch.subtitles.length) {
                subEl.hidden = true;
                return;
            }
            subEl.hidden = false;
            const ratio = Math.min(0.999, this.state.chapterElapsed / ch.duration);
            const idx = Math.floor(ratio * ch.subtitles.length);
            subEl.textContent = ch.subtitles[idx] || ch.subtitles[0];
        }

        updateProgressUI() {
            const completedBefore = this.chapters
                .slice(0, this.state.chapterIndex)
                .reduce((s, c) => s + c.duration, 0);
            const currentTotal = completedBefore + this.state.chapterElapsed;
            const pct = Math.min(100, (currentTotal / this.totalDuration) * 100);
            const remaining = Math.max(0, Math.ceil(this.totalDuration - currentTotal));

            const fill = this.root.querySelector('#btp-progress-fill');
            const lbl = this.root.querySelector('#btp-time-label');
            if (fill) fill.style.width = `${pct.toFixed(2)}%`;
            if (lbl) {
                const fmt = (sec) => {
                    const m = String(Math.floor(sec / 60)).padStart(2, '0');
                    const s = String(Math.floor(sec % 60)).padStart(2, '0');
                    return `${m}:${s}`;
                };
                lbl.textContent = `${fmt(currentTotal)} / -${fmt(remaining)}`;
            }
        }

        startPlaybackLoop() {
            if (this.tickTimer) clearInterval(this.tickTimer);
            this.tickTimer = setInterval(() => {
                if (this.state.mode !== 'cinematic' || !this.state.isPlaying) return;
                const ch = this.chapters[this.state.chapterIndex];
                this.state.chapterElapsed += 0.25 * this.state.speed;
                this.updateSubtitle();
                this.updateProgressUI();

                if (this.state.chapterElapsed >= ch.duration) {
                    if (this.state.chapterIndex < this.chapters.length - 1) {
                        this.loadChapter(this.state.chapterIndex + 1);
                    } else {
                        this.state.chapterElapsed = ch.duration;
                        this.state.isPlaying = false;
                        this.updatePlayIcon();
                        this.updateProgressUI();
                    }
                }
            }, 250);
        }

        fetchGitHubOnce() {
            const user = 'Dwipayan13';
            try {
                const cachedRaw = sessionStorage.getItem('dd_github_dispatch_v1');
                if (cachedRaw) {
                    const parsed = JSON.parse(cachedRaw);
                    if (parsed && (Date.now() - parsed.ts) < 600000) {
                        if (parsed.profile && typeof parsed.profile.public_repos === 'number') this.state.githubProfile = parsed.profile;
                        if (Array.isArray(parsed.repos) && parsed.repos.length) this.state.githubRepos = parsed.repos;
                        if (this.chapters[this.state.chapterIndex]?.id === 'ch-08') this.renderCurrentScene(false);
                        return;
                    }
                }
            } catch (_) {}

            Promise.all([
                fetch(`https://api.github.com/users/${user}`).then((r) => (r.ok ? r.json() : null)),
                fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=4`).then((r) => (r.ok ? r.json() : null))
            ]).then(([profile, repos]) => {
                if (profile && typeof profile.public_repos === 'number') {
                    this.state.githubProfile = profile;
                }
                if (Array.isArray(repos) && repos.length) {
                    this.state.githubRepos = repos;
                }
                if (this.chapters[this.state.chapterIndex]?.id === 'ch-08') {
                    this.renderCurrentScene(false);
                }
            }).catch(() => {});
        }

        close() {
            if (this.introTimer) clearTimeout(this.introTimer);
            if (this.introOutTimer) clearTimeout(this.introOutTimer);
            if (this.tickTimer) clearInterval(this.tickTimer);
            if (this.codeTimer) clearInterval(this.codeTimer);
            if (this.pipeTimer) clearInterval(this.pipeTimer);
            if (this.hudTimer) clearTimeout(this.hudTimer);
            if (this.sceneSwapTimer) clearTimeout(this.sceneSwapTimer);
            document.removeEventListener('keydown', this.onKeyDown);
            if (this.onResizeHud) {
                window.removeEventListener('resize', this.onResizeHud);
                window.removeEventListener('orientationchange', this.onResizeHud);
            }

            if (document.fullscreenElement) {
                document.exitFullscreen?.().catch(() => {});
            }

            this.audio.destroy();
            this.bgStage.destroy();
            this.root.classList.remove('is-mounted');
            document.documentElement.style.overflow = '';

            if (closeCleanupTimer) clearTimeout(closeCleanupTimer);
            const rootRef = this.root;
            closeCleanupTimer = setTimeout(() => {
                if (!rootRef.classList.contains('is-mounted')) {
                    rootRef.innerHTML = '';
                }
            }, 450);
        }
    }

    let activeInstance = null;
    let closeCleanupTimer = null;

    window.BeyondStoryEngine = {
        open(root, options = {}) {
            if (closeCleanupTimer) {
                clearTimeout(closeCleanupTimer);
                closeCleanupTimer = null;
            }
            if (activeInstance) {
                activeInstance.close();
                activeInstance = null;
            }
            const data = typeof window.getBeyondStoryData === 'function' ? window.getBeyondStoryData() : null;
            if (!data) return;
            activeInstance = new BeyondStoryController(root, data, options);
        }
    };
})();
