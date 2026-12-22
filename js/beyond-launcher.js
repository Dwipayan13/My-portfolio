/**
 * BEYOND THE PORTFOLIO — Lightweight Lazy Launcher
 * Extracts live data from existing portfolio DOM and lazy-loads the heavy
 * cinematic engine (Three.js + beyond-story.css + beyond-data.js + beyond-story.js)
 * ONLY when the visitor opens the experience.
 */
(function () {
    'use strict';

    const extractPortfolioData = () => {
        const aboutText = document.querySelector('#about .about-text p')?.textContent?.trim() || '';
        const profileImg = document.querySelector('.hero-image img')?.getAttribute('src') || 'images/profile.jpg';
        const emailLink = document.querySelector('#contact .email-link span')?.textContent?.trim() || 'debnathdwipayan04@gmail.com';
        const resumeHref = document.querySelector('.resume-button')?.getAttribute('href') || 'assets/documents/resume.pdf';
        const linkedinHref = document.querySelector('#contact .social-links a[href*="linkedin"]')?.getAttribute('href') || 'https://www.linkedin.com/in/dwipayan-debnath-189442288';
        const githubHref = document.querySelector('#contact .social-links a[href*="github"]')?.getAttribute('href') || 'https://github.com/Dwipayan13';

        const education = Array.from(document.querySelectorAll('#education .education-card')).map((card) => {
            const title = card.querySelector('h3')?.textContent?.trim() || '';
            const institution = card.querySelector('.institution')?.textContent?.trim() || '';
            const year = card.querySelector('.year')?.textContent?.trim() || '';
            const description = card.querySelector('.description')?.textContent?.trim() || '';
            const highlights = Array.from(card.querySelectorAll('.education-highlights span')).map((s) => s.textContent.trim());
            const results = Array.from(card.querySelectorAll('.result-preview-trigger')).map((btn) => ({
                title: btn.dataset.resultTitle || btn.textContent.trim(),
                src: btn.dataset.resultSrc || btn.getAttribute('href') || ''
            }));
            return { title, institution, year, description, highlights, results };
        });

        const certificates = Array.from(document.querySelectorAll('#certificates .certificate-card')).map((card) => {
            const title = card.querySelector('h3')?.textContent?.trim() || '';
            const issuer = card.querySelector('.issuer')?.textContent?.trim() || '';
            const date = card.querySelector('.date')?.textContent?.trim() || '';
            const badge = card.querySelector('.story-badge')?.textContent?.trim() || '';
            const file = card.querySelector('.download-btn')?.getAttribute('href') || '';
            const skills = Array.from(card.querySelectorAll('.story-tags span')).map((s) => s.textContent.trim());
            return { title, issuer, date, badge, file, skills };
        });

        const projects = Array.from(document.querySelectorAll('#projects .project-card')).map((card) => {
            const title = card.querySelector('h3')?.textContent?.trim() || '';
            const description = card.querySelector('.project-content > p')?.textContent?.trim() || '';
            const stack = Array.from(card.querySelectorAll('.project-tech-stack span')).map((s) => s.textContent.trim());
            const img = card.querySelector('.project-image img')?.getAttribute('src') || '';
            const links = Array.from(card.querySelectorAll('.project-links a')).map((a) => ({
                label: a.textContent.trim(),
                href: a.getAttribute('href') || '#'
            }));
            const caseStudyKey = card.querySelector('.case-study-btn')?.dataset?.caseStudy || '';
            return { title, description, stack, img, links, caseStudyKey };
        });

        return {
            name: 'Dwipayan Debnath',
            initials: 'DD',
            profileImg,
            aboutText,
            contact: { email: emailLink, resumeHref, linkedinHref, githubHref },
            education,
            certificates,
            projects
        };
    };

    const loadStyleOnce = (href) => new Promise((resolve) => {
        if (document.querySelector(`link[data-beyond-asset="${href}"]`)) {
            resolve();
            return;
        }
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.dataset.beyondAsset = href;
        link.onload = resolve;
        link.onerror = resolve;
        document.head.appendChild(link);
    });

    const loadScriptOnce = (src) => new Promise((resolve) => {
        if (document.querySelector(`script[data-beyond-asset="${src}"]`)) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.dataset.beyondAsset = src;
        script.onload = resolve;
        script.onerror = resolve; // Graceful fallback (e.g., Three.js CDN offline -> Canvas 2D)
        document.body.appendChild(script);
    });

    let loadingPromise = null;

    const launchBeyondExperience = async (options = {}) => {
        window.__PORTFOLIO_EXTRACTED_DATA = extractPortfolioData();

        let root = document.getElementById('beyond-theater-root');
        if (!root) {
            root = document.createElement('div');
            root.id = 'beyond-theater-root';
            root.setAttribute('role', 'dialog');
            root.setAttribute('aria-modal', 'true');
            root.setAttribute('aria-label', 'Beyond the Portfolio — The Journey of Dwipayan Debnath');
            document.body.appendChild(root);
        }

        root.innerHTML = `
            <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;background:#05070d;color:#c5d1e5;font-family:inherit;text-align:center;padding:1.5rem;">
                <div style="font-size:0.8rem;letter-spacing:0.25em;text-transform:uppercase;color:#00d9ff;">Initializing Experience</div>
                <div style="width:min(280px,78vw);height:4px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden;">
                    <div id="beyond-boot-bar" style="width:28%;height:100%;background:linear-gradient(90deg,#3478f6,#00d9ff,#8b5cf6);transition:width 0.35s ease;"></div>
                </div>
            </div>
        `;

        requestAnimationFrame(() => root.classList.add('is-mounted'));
        document.documentElement.style.overflow = 'hidden';

        if (!loadingPromise) {
            loadingPromise = (async () => {
                const bar = document.getElementById('beyond-boot-bar');
                await loadStyleOnce('css/beyond-story.css?v=2');
                if (bar) bar.style.width = '52%';
                await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
                if (bar) bar.style.width = '78%';
                await loadScriptOnce('js/beyond-data.js?v=3');
                await loadScriptOnce('js/beyond-story.js?v=3');
                if (bar) bar.style.width = '100%';
            })();
        }

        await loadingPromise;

        if (window.BeyondStoryEngine && typeof window.BeyondStoryEngine.open === 'function') {
            window.BeyondStoryEngine.open(root, options);
        }
    };

    window.launchBeyondExperience = launchBeyondExperience;

    const bindTriggers = () => {
        document.addEventListener('click', (e) => {
            const trigger = e.target.closest('#hero-beyond-btn, #explore-story-btn');
            if (!trigger) return;
            e.preventDefault();
            launchBeyondExperience({ skipIntro: false });
        });
    };

    if (document.readyState !== 'loading') bindTriggers();
    else document.addEventListener('DOMContentLoaded', bindTriggers);
})();
