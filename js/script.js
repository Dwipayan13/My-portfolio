const __onReady = (fn) => {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
};

try {
// DOM Elements
const navbar = document.querySelector('.navbar');
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const scrollProgress = document.querySelector('.scroll-progress');
const sections = document.querySelectorAll('section');
const projectCards = document.querySelectorAll('.project-card');
const skillTags = document.querySelectorAll('.skill-tags span');
const contactSection = document.querySelector('.contact');
const contactForm = document.getElementById('contact-form') || document.querySelector('.contact-form');
const contactInfo = document.querySelector('.contact-info');
const socialLinks = document.querySelectorAll('.social-links a');
const contactDetails = document.querySelectorAll('.email-link, .phone-link');
const loader = document.querySelector('.loader-wrapper');

// Utility Functions
const lerp = (start, end, t) => start * (1 - t) + end * t;
const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

// Enhanced mouse tracking for cursor effects
let mouseX = 0;
let mouseY = 0;
let lastScroll = window.scrollY;
let ticking = false;

// Scroll and Visibility Detection
const isInViewport = (element, offset = 0) => {
    const rect = element.getBoundingClientRect();
    return (
        rect.top <= (window.innerHeight - offset) &&
        rect.bottom >= 0
    );
};



// Smooth Animation Utility
const smoothTransform = (element, properties, duration = 0.6) => {
    if (!element) return;
    element.style.transition = `all ${duration}s cubic-bezier(0.4, 0, 0.2, 1)`;
    Object.keys(properties).forEach(key => {
        if (key === 'transform') {
            element.style.transform = properties[key];
        } else {
            element.style[key] = properties[key];
        }
    });
};





// Enhanced Scroll Animation Function
const animateOnScroll = () => {
    const elements = document.querySelectorAll('.hero-text, .about-text, .project-card, .contact-form, .contact-info');
    elements.forEach((element, index) => {
        const elementTop = element.getBoundingClientRect().top;
        const elementBottom = element.getBoundingClientRect().bottom;
        const scrollProgress = 1 - (elementTop / window.innerHeight);
        const isVisible = elementTop < window.innerHeight - 100 && elementBottom > 0;
        
        if (isVisible) {
            const translateY = Math.max(0, 50 * (1 - scrollProgress));
            const opacity = Math.min(1, scrollProgress * 2);
            
            smoothTransform(element, {
                transform: `translateY(${translateY}px)`,
                opacity: opacity.toString()
            });
            
            if (element.classList.contains('hero-text')) {
                const gradient = generateGradient(index * 30);
                smoothTransform(element, {
                    background: gradient,
                    webkitBackgroundClip: 'text',
                    webkitTextFillColor: 'transparent',
                    boxShadow: `0 0 20px ${generateRainbowColor(index * 30)}33`
                });
            } else if (element.classList.contains('project-card')) {
                const color = generateRainbowColor(index * 45);
                smoothTransform(element, {
                    borderColor: color,
                    boxShadow: `0 10px 25px ${color}33`,
                    transform: `translateY(${translateY}px) scale(${1 + scrollProgress * 0.05})`
                });
                
                const img = element.querySelector('img');
                if (img) {
                    smoothTransform(img, {
                        transform: `scale(${1 + scrollProgress * 0.1})`,
                        filter: `brightness(${1 + scrollProgress * 0.1})`
                    });
                }
            }
        }
    });

    // Animate skill tags
    skillTags.forEach((tag, index) => {
        const elementTop = tag.getBoundingClientRect().top;
        const scrollProgress = 1 - (elementTop / window.innerHeight);
        
        if (elementTop < window.innerHeight - 50) {
            const delay = index * 0.1;
            const color = generateRainbowColor(index * 60);
            smoothTransform(tag, {
                background: generateGradient(index * 60),
                transform: `translateY(0) scale(${1 + scrollProgress * 0.1})`,
                opacity: '1',
                boxShadow: `0 5px 15px ${color}33`
            }, 0.8 + delay);
        }
    });

    // Animate section titles
    const titles = document.querySelectorAll('.section-title');
    titles.forEach((title, index) => {
        const elementTop = title.getBoundingClientRect().top;
        const scrollProgress = 1 - (elementTop / window.innerHeight);
        
        if (elementTop < window.innerHeight - 50) {
            smoothTransform(title, {
                background: generateGradient(index * 90),
                webkitBackgroundClip: 'text',
                webkitTextFillColor: 'transparent',
                borderBottom: `2px solid ${generateRainbowColor(index * 90)}`,
                transform: `scale(${1 + scrollProgress * 0.05})`
            }, 1);
        }
    });

    // Animate social links
    socialLinks.forEach((link, index) => {
        const color = generateRainbowColor(index * 120);
        smoothTransform(link, {
            color: color,
            textShadow: `0 0 10px ${color}33`
        }, 0.6);
    });

    // Update scroll progress bar
    const scrolled = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    if (scrollProgress) {
        smoothTransform(scrollProgress, {
            background: generateGradient(scrolled),
            width: `${scrolled}%`
        }, 0.3);
    }
};





// Project Card Animations
const handleProjectHover = (e, enter) => {
    const card = e.currentTarget;
    
    if (enter) {
        smoothTransform(card, {
            transform: 'translateY(-8px) scale(1.02)',
            boxShadow: '0 20px 40px rgba(79, 70, 229, 0.2)'
        }, 0.4);
    } else {
        smoothTransform(card, {
            transform: '',
            boxShadow: ''
        }, 0.6);
    }
};

// Toggle mobile menu
const toggleMenu = (forceClose = false) => {
    if (!hamburger || !navLinks) return;
    const shouldOpen = forceClose ? false : !navLinks.classList.contains('active');
    hamburger.classList.toggle('active', shouldOpen);
    navLinks.classList.toggle('active', shouldOpen);
    document.body.classList.toggle('nav-menu-open', shouldOpen);
};

// Form submission handler
const handleSubmit = async (e) => {
    e.preventDefault();
    
    const form = e.target;
    const submitButton = form.querySelector('.submit-button');
    const buttonText = submitButton.querySelector('.button-text');
    const buttonLoader = submitButton.querySelector('.button-loader');
    const formStatus = document.getElementById('form-status');
    const formGroups = form.querySelectorAll('.form-group');
    
    // Reset previous error states
    formGroups.forEach(group => {
        group.querySelector('.error-message').textContent = '';
    });
    formStatus.textContent = '';
    formStatus.className = 'form-message';
    
    // Show loading state
    submitButton.disabled = true;
    buttonText.style.opacity = '0';
    buttonLoader.style.display = 'block';
    
    try {
        const formData = new FormData(form);
        const response = await fetch(form.action, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Success message
            formStatus.textContent = 'Thank you! Your message has been sent successfully.';
            formStatus.className = 'form-message success';
            form.reset();
            
            // Animate success state
            submitButton.classList.add('success');
            setTimeout(() => {
                submitButton.classList.remove('success');
            }, 2000);
        } else {
            throw new Error(data.error || 'Form submission failed');
        }
    } catch (error) {
        console.error('Form submission error:', error);
        formStatus.textContent = 'Oops! Something went wrong. Please try again.';
        formStatus.className = 'form-message error';
        
        // Animate error state
        submitButton.classList.add('error');
        setTimeout(() => {
            submitButton.classList.remove('error');
        }, 2000);
    } finally {
        // Reset button state
        submitButton.disabled = false;
        buttonText.style.opacity = '1';
        buttonLoader.style.display = 'none';
    }
};

// Track navigation clicks
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        (typeof gtag === 'function') && gtag('event', 'navigation_click', {
            'event_category': 'Navigation',
            'event_label': link.textContent
        });
    });
});

// Track project link clicks
document.querySelectorAll('.project-link').forEach(link => {
    link.addEventListener('click', () => {
        (typeof gtag === 'function') && gtag('event', 'project_click', {
            'event_category': 'Projects',
            'event_label': (link.closest('.project-card') && link.closest('.project-card').querySelector('h3') ? link.closest('.project-card').querySelector('h3').textContent : link.textContent.trim())
        });
    });
});

// Track social media clicks
document.querySelectorAll('.social-link').forEach(link => {
    link.addEventListener('click', () => {
        (typeof gtag === 'function') && gtag('event', 'social_click', {
            'event_category': 'Social',
            'event_label': link.getAttribute('aria-label')
        });
    });
});

// Smooth scroll to section
const smoothScroll = (e) => {
    const href = e.currentTarget.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    const targetSection = document.querySelector(href);
    const nav = document.querySelector('.navbar');
    const navbarHeight = nav ? nav.offsetHeight : 0;
    if (!targetSection) return;

    const targetPosition = href === '#home' ? 0 : Math.max(0, targetSection.offsetTop - navbarHeight);

    window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
    });

    if (navLinks && navLinks.classList.contains('active')) {
        toggleMenu(true);
    }

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    e.currentTarget.classList.add('active');
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', smoothScroll);
    });

    if (hamburger) {
        hamburger.addEventListener('click', () => toggleMenu());
    }

    if (contactForm) {
        contactForm.addEventListener('submit', handleSubmit);
    }

    // Update active section on scroll cleanly (rAF-throttled)
    let navScrollRaf = false;
    window.addEventListener('scroll', () => {
        if (navScrollRaf) return;
        navScrollRaf = true;
        requestAnimationFrame(() => {
            navScrollRaf = false;
            const scrollPosition = window.scrollY;
            const nav = document.querySelector('.navbar');
            const navbarHeight = nav ? nav.offsetHeight : 0;

            document.querySelectorAll('main > section[id]').forEach(section => {
                const sectionTop = section.offsetTop - navbarHeight - 36;
                const sectionBottom = sectionTop + section.offsetHeight;

                if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                    const targetId = '#' + section.id;
                    document.querySelectorAll('.nav-link').forEach(link => {
                        link.classList.toggle('active', link.getAttribute('href') === targetId);
                    });
                }
            });
        });
    }, { passive: true });

    // Smooth Entrance Reveals Only for Below-Fold Targets (No pop-dim glitch on already visible cards)
    if (typeof window.gsap !== 'undefined') {
        const revealTargets = Array.from(document.querySelectorAll(
            '.section-eyebrow, .section-title, .about-text, .beyond-portal-card, .skills-category, .education-card, .certificate-card, #projects .project-card, .github-dispatch-card, .contact-form-card, .contact-info'
        ));

        const io = 'IntersectionObserver' in window
            ? new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    io.unobserve(el);
                    if (el.dataset.revealed === '1') return;
                    el.dataset.revealed = '1';
                    const prevTransition = el.style.transition;
                    el.style.transition = 'none';
                    window.gsap.fromTo(
                        el,
                        { y: 18, opacity: 0 },
                        {
                            y: 0,
                            opacity: 1,
                            duration: 0.45,
                            ease: 'power2.out',
                            clearProps: 'transform,opacity',
                            onComplete: () => {
                                el.style.transition = prevTransition || '';
                            }
                        }
                    );
                });
            }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 })
            : null;

        if (io) {
            revealTargets.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.top >= window.innerHeight * 0.92) {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(18px)';
                    io.observe(el);
                } else {
                    el.dataset.revealed = '1';
                }
            });
        }
    }
});

// Add styles for active navigation
const navStyles = document.createElement('style');
navStyles.textContent = `
    .nav-link.active {
        color: var(--primary-color);
        position: relative;
    }

    .nav-link.active::after {
        content: '';
        position: absolute;
        bottom: -2px;
        left: 0;
        width: 100%;
        height: 2px;
        background: var(--gradient-1);
        animation: linkActivate 0.3s ease-out forwards;
    }

    @keyframes linkActivate {
        from {
            transform: scaleX(0);
            opacity: 0;
        }
        to {
            transform: scaleX(1);
            opacity: 1;
        }
    }
`;
document.head.appendChild(navStyles);


} catch (legacyErr) {
    console.warn('Legacy script warning:', legacyErr);
}

/**
 * Portfolio Enhancements: Project Filters & Interactive Journey Story Cards
 */
(function () {
    'use strict';

    __onReady(() => {
        // =====================================================================
        // Project Filter Pills
        // =====================================================================
        const filterBtns = Array.from(document.querySelectorAll('.project-filter-btn'));
        const projectCards = Array.from(document.querySelectorAll('#projects .project-card'));

        if (filterBtns.length && projectCards.length) {
            // Populate dynamic counts per filter
            filterBtns.forEach((btn) => {
                const filter = btn.dataset.filter || 'all';
                const countEl = btn.querySelector('.project-filter-count');
                if (!countEl) return;

                const matchingCount = projectCards.filter((card) => {
                    const cats = (card.dataset.categories || 'all').split(/\s+/);
                    return filter === 'all' || cats.includes(filter);
                }).length;
                countEl.textContent = String(matchingCount);
            });

            filterBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const selected = btn.dataset.filter || 'all';

                    filterBtns.forEach((b) => {
                        const isActive = b === btn;
                        b.classList.toggle('active', isActive);
                        b.setAttribute('aria-pressed', String(isActive));
                    });

                    projectCards.forEach((card) => {
                        const cats = (card.dataset.categories || 'all').split(/\s+/);
                        const match = selected === 'all' || cats.includes(selected);

                        card.classList.remove('is-filtering-in');
                        if (match) {
                            card.classList.remove('is-hidden');
                            // Trigger reflow so fade-in replays cleanly
                            void card.offsetWidth;
                            card.classList.add('is-filtering-in');
                        } else {
                            card.classList.add('is-hidden');
                        }
                    });
                });
            });
        }

        // =====================================================================
        // Interactive Journey / Hackathon Story Cards
        // =====================================================================
        const storyToggles = Array.from(document.querySelectorAll('.story-toggle-btn'));

        storyToggles.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const card = btn.closest('.certificate-card');
                const drawer = card ? card.querySelector('.story-drawer') : null;
                if (!drawer) return;

                const willOpen = !drawer.classList.contains('is-open');
                drawer.classList.toggle('is-open', willOpen);
                drawer.setAttribute('aria-hidden', String(!willOpen));
                btn.setAttribute('aria-expanded', String(willOpen));

                const labelEl = btn.querySelector('span');
                if (labelEl) {
                    labelEl.textContent = willOpen ? 'Hide Story' : 'Read Story';
                }
            });
        });

        // =====================================================================
        // Education "Result" Dropdowns & Academic Result PDF Preview Modal
        // =====================================================================
        const dropdowns = Array.from(document.querySelectorAll('.result-dropdown'));

        const closeAllDropdowns = () => {
            dropdowns.forEach((dd) => {
                dd.classList.remove('is-open');
                const btn = dd.querySelector('.result-dropdown-btn');
                if (btn) btn.setAttribute('aria-expanded', 'false');
                const card = dd.closest('.education-card');
                if (card) card.classList.remove('has-open-dropdown');
            });
        };

        dropdowns.forEach((dd) => {
            const btn = dd.querySelector('.result-dropdown-btn');
            if (!btn) return;

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const willOpen = !dd.classList.contains('is-open');
                closeAllDropdowns();
                if (willOpen) {
                    dd.classList.add('is-open');
                    btn.setAttribute('aria-expanded', 'true');
                    const card = dd.closest('.education-card');
                    if (card) card.classList.add('has-open-dropdown');
                }
            });
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.result-dropdown')) {
                closeAllDropdowns();
            }
        });

        const resultModal = document.getElementById('result-preview-modal');
        const resultModalTitle = document.getElementById('result-modal-title');
        const resultModalBody = document.getElementById('result-modal-body');
        const resultModalDownload = document.getElementById('result-modal-download');
        const resultModalClose = document.getElementById('result-modal-close');
        const resultModalBackdrop = resultModal ? resultModal.querySelector('.result-modal-backdrop') : null;
        const resultTriggers = Array.from(document.querySelectorAll('.result-preview-trigger'));

        const closeResultModal = () => {
            if (!resultModal) return;
            resultModal.hidden = true;
            if (resultModalBody) resultModalBody.innerHTML = '';
        };

        const openResultModal = (title, src, type) => {
            if (!resultModal || !resultModalBody) return;
            if (resultModalTitle) resultModalTitle.textContent = title || 'Academic Result';
            if (resultModalDownload) resultModalDownload.href = src;

            resultModalBody.innerHTML = '';
            const isImg = type === 'image' || /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(src || '');
            if (isImg) {
                const img = document.createElement('img');
                img.src = src;
                img.alt = title || 'Certificate Preview';
                img.className = 'loaded';
                resultModalBody.appendChild(img);
            } else {
                const iframe = document.createElement('iframe');
                iframe.src = src;
                iframe.title = title || 'Academic Result PDF';
                resultModalBody.appendChild(iframe);
            }

            resultModal.hidden = false;
        };

        resultTriggers.forEach((trigger) => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                closeAllDropdowns();
                openResultModal(
                    trigger.dataset.resultTitle,
                    trigger.dataset.resultSrc || trigger.getAttribute('href'),
                    trigger.dataset.resultType
                );
            });
        });

        if (resultModalClose) {
            resultModalClose.addEventListener('click', closeResultModal);
        }
        if (resultModalBackdrop) {
            resultModalBackdrop.addEventListener('click', closeResultModal);
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeAllDropdowns();
                if (resultModal && !resultModal.hidden) {
                    closeResultModal();
                }
            }
        });
    });
})();


/**
 * ADVANCED PORTFOLIO FEATURES (Modular & Sectioned for Easy Editing)
 * -----------------------------------------------------------------------------
 * 0. Editable Content Config (Change case studies or GitHub username here)
 * 1. Spotlight Command Palette (Ctrl + K)
 * 2. Hero 3D Portrait Tilt & Animated Highlight Counters
 * 3. Card Cursor Spotlight Glow
 * 4. Copy Email Button & Toast Notifications
 * 5. Project Case-Study Quick-View Modal & Live GitHub Dispatch
 */
(function () {
    'use strict';

    // =========================================================================
    // 0. EDITABLE CONTENT CONFIG
    // =========================================================================
    const GITHUB_USERNAME = 'Dwipayan13';
    const CONTACT_EMAIL = 'debnathdwipayan04@gmail.com';

    const PROJECT_CASE_STUDIES = {
        'crop-disease': {
            title: 'AI-Driven Crop Disease Prediction System',
            status: 'Live',
            isWip: false,
            overview: 'An accessible Flask + TensorFlow web application that identifies 38 plant leaf disease and healthy classes across 14 crops using a Stage 2 fine-tuned CNN, 4-view Test-Time Augmentation (TTA), leaf visual heuristics, and structured agronomy guidance.',
            highlights: [
                'Fine-tuned TensorFlow/Keras CNN achieving 97.70% validation accuracy (99.83% top-3) with 4-view weighted TTA for robust real-photo predictions.',
                'Delivers top-3 class probabilities, causal agent & urgency insights, organic management, targeted treatment guidance, and non-leaf/crop-mismatch safeguards.',
                'Accessible Bootstrap UI featuring live camera capture, Read Aloud (speechSynthesis), high-contrast mode, and containerized Docker + Gunicorn deployment on Railway.'
            ],
            stack: ['Python', 'Flask', 'TensorFlow', 'OpenCV', 'Scikit-learn', 'SQLite', 'Docker'],
            codeUrl: 'https://github.com/Dwipayan13/ai-driven-crop-disease-prediction-system',
            demoUrl: 'https://web-production-d321fd37.up.railway.app/'
        },
        'codepair-studio': {
            title: 'CodePlayer — CodePair Studio',
            status: 'Live',
            isWip: false,
            overview: 'A real-time collaborative technical interview room built with React, TypeScript, CodeMirror 6, Express, Socket.IO, and SQLite (sql.js WebAssembly) supporting isolated candidate workspaces, a curated 20-problem DSA bank, automated test-case grading, a shared whiteboard, and server-gated evaluation scorecards.',
            highlights: [
                'Per-candidate isolated workspaces (candidate_sessions) over scoped Socket.IO channels (ws:&lt;roomId&gt;:&lt;candidateId&gt;) with live Candidate Switcher and Preview mode (?as=candidate).',
                'Curated 20-problem DSA bank with JS/Java/Python starter code plus isolated Blob Web Worker JavaScript execution (2s timeout) outputting PASS/FAIL diffs and per-case timing.',
                'Cryptographic interviewerKey verification across REST and Socket.IO endpoints, server-synced countdown timer, 5-star private rubric, and Markdown scorecard export.'
            ],
            stack: ['TypeScript', 'React', 'CodeMirror 6', 'Socket.IO', 'Express', 'SQLite', 'Docker'],
            codeUrl: 'https://github.com/Dwipayan13/codepair-studio',
            demoUrl: 'https://codepair-studio.onrender.com/'
        },
        'resume-builder': {
            title: 'Modern Resume Builder',
            status: 'Live',
            isWip: false,
            overview: 'A fast, browser-based resume creation tool that enables students and developers to customize sections, preview changes live, and export clean resumes.',
            highlights: [
                'Modular vanilla JavaScript state handling for instant live-preview updates.',
                'Responsive, print-friendly CSS layout designed for clean PDF export.',
                'Deployed live on GitHub Pages with source code on GitHub.'
            ],
            stack: ['HTML', 'CSS', 'JavaScript'],
            codeUrl: 'https://github.com/Dwipayan13/modern-resume-builder.git',
            demoUrl: 'https://dwipayan13.github.io/modern-resume-builder/'
        },
        'blood-bank': {
            title: 'Blood Bank Management System',
            status: 'In Progress',
            isWip: true,
            overview: 'A full-stack MERN platform designed to track blood unit inventory by blood group, streamline donor registration, and coordinate urgent requests.',
            highlights: [
                'Role-structured REST API built with Express.js and Node.js.',
                'MongoDB schemas modeling donors, blood inventory units, and request logs.',
                'React.js dashboard for real-time blood group availability tracking.'
            ],
            stack: ['React.js', 'Node.js', 'MongoDB', 'Express']
        },
        'fitness-website': {
            title: 'Fitness Website',
            status: 'In Progress',
            isWip: true,
            overview: 'An interactive fitness companion offering structured workout plans, daily nutrition tracking, and Firebase-backed progress persistence.',
            highlights: [
                'Firebase integration for user authentication and workout progress storage.',
                'Interactive goal progress visualizations and structured routine cards.',
                'Mobile-first responsive layout built with HTML5, CSS3, and JavaScript.'
            ],
            stack: ['HTML5', 'CSS3', 'JavaScript', 'Firebase']
        },
        'portfolio-website': {
            title: 'Portfolio Website & 3D Developer Passport',
            status: 'Live',
            isWip: false,
            overview: 'My personal portfolio combining GSAP scroll animations, Particles.js, dark/light themes, academic result PDF previews, and a separate 3D page-flip Developer Passport.',
            highlights: [
                'Dedicated 3D passport booklet using StPageFlip physics, UV Blacklight mode, and Web Audio sound synthesis.',
                'In-page PDF viewers for all 8 B.Tech semesters, 10th/12th marksheets, and resume.',
                'Keyboard-driven Ctrl+K Command Palette and project category filtering.'
            ],
            stack: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'Particles.js', 'StPageFlip'],
            codeUrl: 'https://github.com/Dwipayan13/My-portfolio'
        }
    };

    __onReady(() => {
        // =====================================================================
        // 4. TOAST HELPER & COPY EMAIL
        // =====================================================================
        const toastEl = document.getElementById('portfolio-toast');
        const toastTextEl = document.getElementById('portfolio-toast-text');
        let toastTimer = null;

        const showToast = (message) => {
            if (!toastEl || !toastTextEl) return;
            toastTextEl.textContent = message;
            toastEl.classList.add('is-visible');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toastEl.classList.remove('is-visible');
            }, 2600);
        };

        const copyEmail = async () => {
            try {
                await navigator.clipboard.writeText(CONTACT_EMAIL);
                showToast(`Copied ${CONTACT_EMAIL}`);
            } catch (_) {
                showToast(`Email: ${CONTACT_EMAIL}`);
            }
        };

        const copyEmailBtn = document.getElementById('copy-email-btn');
        if (copyEmailBtn) {
            copyEmailBtn.addEventListener('click', copyEmail);
        }

        const copyRecruiterSummary = async () => {
            const summary = [
                'Dwipayan Debnath — Computer Science Undergraduate & Full-Stack Web Developer',
                'Education: B.Tech CSE, Future Institute of Engineering and Management, Kolkata (Jul 2022 - Jul 2026) | CGPA: 7.26',
                'Core Stack: Java, Spring Boot, MERN (React, Node, Express, MongoDB), TypeScript, Socket.IO, Python, Flask, TensorFlow, SQL, Docker',
                'Live Builds: AI Crop Disease Prediction (https://web-production-d321fd37.up.railway.app/) | CodePair Studio (https://codepair-studio.onrender.com/)',
                'Portfolio & 3D Passport: https://dwipayan13.github.io/My-portfolio/ | https://dwipayan13.github.io/My-portfolio/passport.html',
                'GitHub: https://github.com/Dwipayan13 | LinkedIn: https://www.linkedin.com/in/dwipayan-debnath-189442288',
                `Email: ${CONTACT_EMAIL}`
            ].join('\n');
            try {
                await navigator.clipboard.writeText(summary);
                showToast('Copied recruiter summary to clipboard!');
            } catch (_) {
                showToast(`Email: ${CONTACT_EMAIL}`);
            }
        };

        // =====================================================================
        // RESULT / RESUME / CERTIFICATE MODAL HOOK (reuses #result-preview-modal)
        // =====================================================================
        const openPdfViewer = (title, src, type) => {
            const modal = document.getElementById('result-preview-modal');
            const titleEl = document.getElementById('result-modal-title');
            const bodyEl = document.getElementById('result-modal-body');
            const dlEl = document.getElementById('result-modal-download');
            if (!modal || !bodyEl) {
                window.open(src, '_blank', 'noopener,noreferrer');
                return;
            }
            if (titleEl) titleEl.textContent = title;
            if (dlEl) dlEl.href = src;
            bodyEl.innerHTML = '';
            const isImg = type === 'image' || /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(src || '');
            if (isImg) {
                const img = document.createElement('img');
                img.src = src;
                img.alt = title;
                img.className = 'loaded';
                bodyEl.appendChild(img);
            } else {
                const iframe = document.createElement('iframe');
                iframe.src = src;
                iframe.title = title;
                bodyEl.appendChild(iframe);
            }
            modal.hidden = false;
        };

        const previewResumeBtn = document.getElementById('preview-resume-btn');
        if (previewResumeBtn) {
            previewResumeBtn.addEventListener('click', () => {
                openPdfViewer('Dwipayan Debnath - Resume', `assets/documents/resume.pdf?v=${Date.now()}`);
            });
        }

        // =====================================================================
        // 1. SPOTLIGHT COMMAND PALETTE / MENU (Ctrl + K)
        // =====================================================================
        const cmdModal = document.getElementById('cmd-palette-modal');
        const cmdTrigger = document.getElementById('cmd-palette-trigger');
        const cmdBackdrop = cmdModal ? cmdModal.querySelector('.cmd-backdrop') : null;
        const cmdInputWrap = cmdModal ? cmdModal.querySelector('.cmd-input-wrap') : null;
        const cmdCloseBtn = document.getElementById('cmd-palette-close');
        const cmdInput = document.getElementById('cmd-palette-input');
        const cmdResults = document.getElementById('cmd-palette-results');

        const scrollToTarget = (id) => {
            const target = document.getElementById(id);
            const nav = document.querySelector('.navbar');
            if (!target) return;
            const offset = nav ? nav.offsetHeight : 0;
            window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
        };

        const COMMANDS = [
            { group: 'Navigate', label: 'Go to Home', meta: '#home', keywords: 'top hero start dwipayan', icon: 'fas fa-home', run: () => scrollToTarget('home') },
            { group: 'Navigate', label: 'Beyond the Portfolio (Portal Section)', meta: '#beyond-portfolio', keywords: 'story documentary cinematic movie journey', icon: 'fas fa-sparkles', run: () => scrollToTarget('beyond-portfolio') },
            { group: 'Navigate', label: 'Go to About & Technical Skills', meta: '#about', keywords: 'skills java c html css js react node express spring boot python flask tensorflow opencv docker sql mongodb dbms oop cgpa', icon: 'fas fa-user', run: () => scrollToTarget('about') },
            { group: 'Navigate', label: 'Go to Education & Results', meta: '#education', keywords: 'btech fiem college university sonarpur marksheet cgpa 7.26 10th 12th semester', icon: 'fas fa-graduation-cap', run: () => scrollToTarget('education') },
            { group: 'Navigate', label: 'Go to Certifications & Journey', meta: '#certificates', keywords: 'certs certificates hackathon mern spring boot nptel sih exhibition', icon: 'fas fa-award', run: () => scrollToTarget('certificates') },
            { group: 'Navigate', label: 'Go to Projects', meta: '#projects', keywords: 'work portfolio builds github apps', icon: 'fas fa-code', run: () => scrollToTarget('projects') },
            { group: 'Navigate', label: 'Go to Contact', meta: '#contact', keywords: 'email message hire linkedin social', icon: 'fas fa-envelope', run: () => scrollToTarget('contact') },
            { group: 'Quick Actions', label: 'Launch Beyond the Portfolio (Cinematic)', meta: 'Documentary', keywords: 'story interactive video chapter player narration', icon: 'fas fa-film', run: () => window.launchBeyondExperience && window.launchBeyondExperience() },
            { group: 'Quick Actions', label: 'Open Developer Terminal', meta: 'Ctrl+Shift+T', keywords: 'cli shell whoami help console', icon: 'fas fa-terminal', run: () => openTerminalDrawer() },
            { group: 'Quick Actions', label: 'Copy Recruiter Summary Brief', meta: 'Clipboard', keywords: 'ats recruiter bio copy summary', icon: 'fas fa-clipboard-check', run: copyRecruiterSummary },
            { group: 'Quick Actions', label: 'Open Developer Passport (3D)', meta: 'passport.html', keywords: '3d flip book uv stamps surprise', icon: 'fas fa-passport', run: () => window.open('passport.html', '_blank', 'noopener,noreferrer') },
            { group: 'Quick Actions', label: 'Preview Resume (PDF)', meta: 'resume.pdf', keywords: 'cv curriculum vitae download pdf', icon: 'fas fa-file-pdf', run: () => openPdfViewer('Dwipayan Debnath - Resume', `assets/documents/resume.pdf?v=${Date.now()}`) },
            { group: 'Quick Actions', label: 'Toggle Dark / Light Theme', meta: 'Theme', keywords: 'mode sun moon switch', icon: 'fas fa-adjust', run: () => { const t = document.querySelector('.theme-toggle'); if (t) t.click(); } },
            { group: 'Quick Actions', label: 'Copy Contact Email', meta: CONTACT_EMAIL, keywords: 'gmail mail address', icon: 'fas fa-copy', run: copyEmail },
            { group: 'Quick Actions', label: 'Visit GitHub Profile (@Dwipayan13)', meta: 'GitHub', keywords: 'repos code open source', icon: 'fab fa-github', run: () => window.open('https://github.com/Dwipayan13', '_blank', 'noopener,noreferrer') },
            { group: 'Quick Actions', label: 'Connect on LinkedIn', meta: 'LinkedIn', keywords: 'profile social network', icon: 'fab fa-linkedin-in', run: () => window.open('https://www.linkedin.com/in/dwipayan-debnath-189442288', '_blank', 'noopener,noreferrer') },
            { group: 'Projects & Case Studies', label: 'AI-Driven Crop Disease Prediction (Case Study)', meta: 'Flask + CNN', keywords: 'plant leaf agriculture mobilenetv2 tensorflow opencv tta railway python', icon: 'fas fa-seedling', run: () => openCaseStudy('crop-disease') },
            { group: 'Projects & Case Studies', label: 'Open AI Crop Disease Live Demo', meta: 'Railway Live', keywords: 'plant leaf disease prediction app live', icon: 'fas fa-external-link-alt', run: () => window.open('https://web-production-d321fd37.up.railway.app/', '_blank', 'noopener,noreferrer') },
            { group: 'Projects & Case Studies', label: 'CodePlayer — CodePair Studio (Case Study)', meta: 'React + Socket.IO', keywords: 'codeplayer codepair studio interview dsa typescript react codemirror express sqlite worker', icon: 'fas fa-laptop-code', run: () => openCaseStudy('codepair-studio') },
            { group: 'Projects & Case Studies', label: 'Open CodePlayer / CodePair Studio Live Demo', meta: 'Render Live', keywords: 'codeplayer codepair studio live demo render', icon: 'fas fa-external-link-alt', run: () => window.open('https://codepair-studio.onrender.com/', '_blank', 'noopener,noreferrer') },
            { group: 'Projects & Case Studies', label: 'Modern Resume Builder (Case Study)', meta: 'Live App', keywords: 'cv generator html css js', icon: 'fas fa-file-invoice', run: () => openCaseStudy('resume-builder') },
            { group: 'Projects & Case Studies', label: 'Blood Bank Management System (Case Study)', meta: 'MERN Stack', keywords: 'react node express mongodb hospital donor', icon: 'fas fa-tint', run: () => openCaseStudy('blood-bank') },
            { group: 'Projects & Case Studies', label: 'Fitness Website (Case Study)', meta: 'Firebase', keywords: 'workout nutrition health tracking', icon: 'fas fa-heartbeat', run: () => openCaseStudy('fitness-website') },
            { group: 'Projects & Case Studies', label: 'Portfolio Website & 3D Passport (Case Study)', meta: 'GSAP + 3D', keywords: 'this website architecture', icon: 'fas fa-layer-group', run: () => openCaseStudy('portfolio-website') },
            { group: 'Certificates & Results', label: 'Preview MERN Stack Certificate (2023)', meta: 'PDF', keywords: 'ardent computech full stack mongodb react node express', icon: 'fas fa-layer-group', run: () => openPdfViewer('MERN Stack Development — Ardent Computech (2023)', 'assets/certificates/Ardent- Mern.pdf', 'pdf') },
            { group: 'Certificates & Results', label: 'Preview Spring Boot Certificate (2025)', meta: 'PDF', keywords: 'ardent computech java backend sql dbms', icon: 'fas fa-server', run: () => openPdfViewer('Spring Boot Development — Ardent Computech (2025)', 'assets/certificates/Ardent-Springboot.pdf', 'pdf') },
            { group: 'Certificates & Results', label: 'Preview NPTEL C Certificate (2024)', meta: 'Image', keywords: 'problem solving programming c', icon: 'fas fa-code', run: () => openPdfViewer('Problem Solving Through Programming in C — NPTEL (2024)', 'assets/certificates/Problem Solving Through Programming In C-1.png', 'image') },
            { group: 'Certificates & Results', label: 'Preview Smart India Hackathon (2024)', meta: 'PDF', keywords: 'sih ministry education innovation', icon: 'fas fa-trophy', run: () => openPdfViewer('Smart India Hackathon (2024)', 'assets/certificates/Sih.pdf', 'pdf') },
            { group: 'Certificates & Results', label: 'Preview FIEM Project Exhibition (2023)', meta: 'Image', keywords: 'exhibit campus showcase', icon: 'fas fa-project-diagram', run: () => openPdfViewer('Project Exhibition — FIEM (2023)', 'assets/certificates/exhibit-1.png', 'image') },
            { group: 'Certificates & Results', label: 'B.Tech 1st Semester Result', meta: 'PDF', keywords: 'sem 1 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech — 1st Semester Result', 'assets/results/1st%20Sem.pdf') },
            { group: 'Certificates & Results', label: 'B.Tech 2nd Semester Result', meta: 'PDF', keywords: 'sem 2 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech — 2nd Semester Result', 'assets/results/2nd%20Sem.pdf') },
            { group: 'Certificates & Results', label: 'B.Tech 3rd Semester Result', meta: 'PDF', keywords: 'sem 3 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech — 3rd Semester Result', 'assets/results/3rd%20Sem.pdf') },
            { group: 'Certificates & Results', label: 'B.Tech 4th Semester Result', meta: 'PDF', keywords: 'sem 4 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech — 4th Semester Result', 'assets/results/4th%20Sem.pdf') },
            { group: 'Certificates & Results', label: 'B.Tech 5th Semester Result', meta: 'PDF', keywords: 'sem 5 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech — 5th Semester Result', 'assets/results/5th%20Sem.pdf') },
            { group: 'Certificates & Results', label: 'B.Tech 6th Semester Result', meta: 'PDF', keywords: 'sem 6 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech — 6th Semester Result', 'assets/results/6th%20sem.pdf') },
            { group: 'Certificates & Results', label: 'B.Tech 7th Semester Result', meta: 'PDF', keywords: 'sem 7 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech — 7th Semester Result', 'assets/results/7th%20sem.pdf') },
            { group: 'Certificates & Results', label: 'B.Tech 8th Semester Result', meta: 'PDF', keywords: 'sem 8 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech — 8th Semester Result', 'assets/results/8th%20sem.pdf') },
            { group: 'Certificates & Results', label: 'Higher Secondary (12th) Result', meta: '78.6%', keywords: 'hs sonarpur vidyapith class 12 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('Higher Secondary (12th) Marksheet', 'assets/results/class%2012%20higher%20secondary%20Result.pdf') },
            { group: 'Certificates & Results', label: 'Secondary (10th) Result', meta: '73.2%', keywords: 'madhyamik sishu niketan class 10 marksheet', icon: 'fas fa-file-alt', run: () => openPdfViewer('Secondary (10th Madhyamik) Marksheet', 'assets/results/class%2010%20madhyamik%20Result.pdf') }
        ];

        let filteredCommands = COMMANDS.slice();
        let selectedIdx = 0;

        const closeCmdPalette = () => {
            if (!cmdModal) return;
            cmdModal.hidden = true;
        };

        const renderCommands = (query = '') => {
            if (!cmdResults) return;
            const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
            filteredCommands = COMMANDS.filter((c) => {
                if (!tokens.length) return true;
                const haystack = `${c.label} ${c.group} ${c.meta} ${c.keywords || ''}`.toLowerCase();
                return tokens.every((tok) => haystack.includes(tok));
            });
            selectedIdx = 0;
            cmdResults.innerHTML = '';

            if (!filteredCommands.length) {
                cmdResults.innerHTML = '<div class="cmd-empty">No matching commands found.</div>';
                return;
            }

            let lastGroup = '';
            filteredCommands.forEach((cmd, idx) => {
                if (cmd.group !== lastGroup) {
                    lastGroup = cmd.group;
                    const groupEl = document.createElement('div');
                    groupEl.className = 'cmd-group-label';
                    groupEl.textContent = cmd.group;
                    cmdResults.appendChild(groupEl);
                }

                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'cmd-item' + (idx === 0 ? ' is-selected' : '');
                btn.innerHTML = `
                    <span class="cmd-item-left"><i class="${cmd.icon}" aria-hidden="true"></i><span>${cmd.label}</span></span>
                    <span class="cmd-item-meta">${cmd.meta}</span>
                `;
                btn.addEventListener('click', () => {
                    closeCmdPalette();
                    cmd.run();
                });
                cmdResults.appendChild(btn);
            });
        };

        const openCmdPalette = () => {
            if (!cmdModal) return;
            cmdModal.hidden = false;
            if (cmdInput) {
                cmdInput.value = '';
                renderCommands('');
                setTimeout(() => cmdInput.focus(), 20);
            }
        };

        if (cmdTrigger) cmdTrigger.addEventListener('click', openCmdPalette);
        if (cmdBackdrop) cmdBackdrop.addEventListener('click', closeCmdPalette);
        if (cmdCloseBtn) cmdCloseBtn.addEventListener('click', closeCmdPalette);
        if (cmdInputWrap && cmdInput) {
            cmdInputWrap.addEventListener('click', (e) => {
                if (e.target.closest('#cmd-palette-close')) return;
                cmdInput.focus();
            });
        }
        if (cmdInput) {
            cmdInput.addEventListener('input', (e) => renderCommands(e.target.value));
        }

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (cmdModal && cmdModal.hidden) openCmdPalette();
                else closeCmdPalette();
                return;
            }

            if (!cmdModal || cmdModal.hidden) return;

            const items = Array.from(cmdResults ? cmdResults.querySelectorAll('.cmd-item') : []);
            if (e.key === 'Escape') {
                closeCmdPalette();
            } else if (e.key === 'ArrowDown' && items.length) {
                e.preventDefault();
                selectedIdx = (selectedIdx + 1) % items.length;
                items.forEach((el, i) => el.classList.toggle('is-selected', i === selectedIdx));
                items[selectedIdx].scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'ArrowUp' && items.length) {
                e.preventDefault();
                selectedIdx = (selectedIdx - 1 + items.length) % items.length;
                items.forEach((el, i) => el.classList.toggle('is-selected', i === selectedIdx));
                items[selectedIdx].scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'Enter' && filteredCommands[selectedIdx]) {
                e.preventDefault();
                const chosen = filteredCommands[selectedIdx];
                closeCmdPalette();
                chosen.run();
            }
        });

        // =====================================================================
        // 2. HERO 3D PORTRAIT TILT & ANIMATED STAT COUNTERS
        // =====================================================================
        const heroImgWrap = document.querySelector('.hero-image');
        const heroTiltEl = document.querySelector('.hero-image-tilt');

        if (heroImgWrap && heroTiltEl) {
            heroImgWrap.addEventListener('mousemove', (e) => {
                const rect = heroImgWrap.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                heroTiltEl.style.transform = `rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
            });
            heroImgWrap.addEventListener('mouseleave', () => {
                heroTiltEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
            });
        }

        const statEls = Array.from(document.querySelectorAll('.hero-stat-value[data-count-to]'));
        const animateStat = (el) => {
            if (el.dataset.counted === 'true') return;
            el.dataset.counted = 'true';
            const target = parseFloat(el.dataset.countTo || '0');
            const decimals = Number(el.dataset.decimals || '0');
            const duration = 950;
            const start = performance.now();

            const step = (now) => {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = (target * eased).toFixed(decimals);
                if (t < 1) requestAnimationFrame(step);
                else el.textContent = target.toFixed(decimals);
            };
            requestAnimationFrame(step);
        };

        if ('IntersectionObserver' in window && statEls.length) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateStat(entry.target);
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.2 });
            statEls.forEach((el) => io.observe(el));
        } else {
            statEls.forEach(animateStat);
        }

        // =====================================================================
        // 3. CARD CURSOR SPOTLIGHT GLOW
        // =====================================================================
        const spotlightTargets = document.querySelectorAll(
            '.education-card, .certificate-card, .project-card, .skills-category, .hero-stat-card'
        );

        spotlightTargets.forEach((card) => {
            card.classList.add('spotlight-host');
            const layer = document.createElement('span');
            layer.className = 'card-spotlight-layer';
            layer.setAttribute('aria-hidden', 'true');
            card.prepend(layer);

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
            });
        });

        // =====================================================================
        // 5. PROJECT CASE-STUDY MODAL (+ AI LEAF SIMULATOR) & RICH GITHUB CARD
        // =====================================================================
        const CROP_SIM_PRESETS = {
            tomato: {
                label: 'Tomato Early Blight',
                stages: [
                    '1. Leaf Visual Check: Green/foliage ratios PASSED',
                    '2. 4-View TTA: Original + Flip + Center Crop + Contrast',
                    '3. Top-1 Prediction: Tomato Early Blight'
                ],
                top3: ['Tomato Early Blight', 'Tomato Target Spot', 'Tomato Late Blight'],
                urgency: 'Moderate Urgency — Prune infected lower leaves, avoid overhead watering, and use targeted copper/bio-fungicide guidance.'
            },
            potato: {
                label: 'Potato Late Blight',
                stages: [
                    '1. Leaf Visual Check: Foliage & lesion edges PASSED',
                    '2. 4-View TTA: Weighted MobileNetV2 ensemble',
                    '3. Top-1 Prediction: Potato Late Blight'
                ],
                top3: ['Potato Late Blight', 'Potato Early Blight', 'Potato Healthy'],
                urgency: 'High Urgency — Isolate spreading blighted foliage promptly and apply recommended oomycete protection.'
            },
            guard: {
                label: 'Non-Leaf Guardrail',
                stages: [
                    '1. Leaf Visual Check: Non-plant color/texture FLAGGED',
                    '2. Validation Safeguard: Low botanical confidence',
                    '3. Output: Clear retake guidance returned'
                ],
                top3: ['Safeguard Triggered — Non-Leaf Rejected'],
                urgency: 'Guardrail Active — Instructs the user to upload or capture a focused plant leaf photo before advising treatment.'
            }
        };

        const csModal = document.getElementById('case-study-modal');
        const csTitle = document.getElementById('case-study-title');
        const csBody = document.getElementById('case-study-body');
        const csClose = document.getElementById('case-study-close');
        const csBackdrop = csModal ? csModal.querySelector('.result-modal-backdrop') : null;

        const closeCaseStudy = () => {
            if (csModal) csModal.hidden = true;
        };

        const renderCropSim = (container, presetKey) => {
            const p = CROP_SIM_PRESETS[presetKey] || CROP_SIM_PRESETS.tomato;
            const stageHtml = p.stages.map((s) => `<span class="crop-sim-stage">${s}</span>`).join('');
            const top3Html = p.top3.map((t, i) => `<span class="crop-sim-pill">${i === 0 ? 'Top-1: ' : `#${i + 1}: `}${t}</span>`).join('');
            const outEl = container.querySelector('#crop-sim-output');
            if (!outEl) return;
            outEl.innerHTML = `
                <div class="crop-sim-stages">${stageHtml}</div>
                <div class="crop-sim-top3">${top3Html}</div>
                <p class="crop-sim-advice">${p.urgency}</p>
            `;
        };

        const openCaseStudy = (key) => {
            const item = PROJECT_CASE_STUDIES[key];
            if (!item || !csModal || !csBody) return;
            if (csTitle) csTitle.textContent = item.title;

            const highlightsHtml = item.highlights.map((h) => `<li>${h}</li>`).join('');
            const stackHtml = item.stack.map((s) => `<span>${s}</span>`).join('');
            const linksHtml = [
                item.codeUrl ? `<a href="${item.codeUrl}" target="_blank" rel="noopener noreferrer" class="result-modal-download"><i class="fab fa-github"></i> View Code</a>` : '',
                item.demoUrl ? `<a href="${item.demoUrl}" target="_blank" rel="noopener noreferrer" class="result-modal-download"><i class="fas fa-external-link-alt"></i> Live Demo</a>` : ''
            ].filter(Boolean).join('');

            const simHtml = key === 'crop-disease' ? `
                <div class="crop-sim-box" id="crop-sim-box">
                    <div class="crop-sim-head">
                        <strong><i class="fas fa-microscope" aria-hidden="true"></i> Interactive Pipeline Walkthrough</strong>
                        <small>Sample flow simulation &mdash; launch Live Demo for real inference</small>
                    </div>
                    <div class="crop-sim-presets" role="group" aria-label="Sample leaf presets">
                        <button type="button" class="crop-sim-btn active" data-sim-preset="tomato">Tomato Early Blight</button>
                        <button type="button" class="crop-sim-btn" data-sim-preset="potato">Potato Late Blight</button>
                        <button type="button" class="crop-sim-btn" data-sim-preset="guard">Non-Leaf Guardrail</button>
                    </div>
                    <div id="crop-sim-output" class="crop-sim-result"></div>
                </div>
            ` : '';

            csBody.innerHTML = `
                <span class="case-study-status ${item.isWip ? 'wip' : ''}">${item.status}</span>
                <p>${item.overview}</p>
                <div>
                    <strong class="story-item-label">Architecture &amp; Highlights</strong>
                    <ul class="case-study-list">${highlightsHtml}</ul>
                </div>
                ${simHtml}
                <div>
                    <strong class="story-item-label">Tech Stack</strong>
                    <div class="story-tags">${stackHtml}</div>
                </div>
                ${linksHtml ? `<div class="story-actions-row">${linksHtml}</div>` : ''}
            `;

            if (key === 'crop-disease') {
                const simBox = csBody.querySelector('#crop-sim-box');
                if (simBox) {
                    renderCropSim(simBox, 'tomato');
                    simBox.querySelectorAll('.crop-sim-btn').forEach((btn) => {
                        btn.addEventListener('click', () => {
                            simBox.querySelectorAll('.crop-sim-btn').forEach((b) => b.classList.remove('active'));
                            btn.classList.add('active');
                            renderCropSim(simBox, btn.dataset.simPreset);
                        });
                    });
                }
            }
            csModal.hidden = false;
        };

        document.querySelectorAll('.case-study-btn').forEach((btn) => {
            btn.addEventListener('click', () => openCaseStudy(btn.dataset.caseStudy));
        });
        if (csClose) csClose.addEventListener('click', closeCaseStudy);
        if (csBackdrop) csBackdrop.addEventListener('click', closeCaseStudy);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && csModal && !csModal.hidden) closeCaseStudy();
        });

        // Rich GitHub Dispatch (Top 3 Repos + Language Bar + Latest Push Commit)
        const ghReposEl = document.getElementById('gh-repos-count');
        const ghFollowersEl = document.getElementById('gh-followers-count');
        const ghStatusEl = document.getElementById('gh-dispatch-status');
        const ghLatestEl = document.getElementById('gh-latest-activity');
        const ghLangWrap = document.getElementById('gh-lang-bar-wrap');
        const ghReposGrid = document.getElementById('gh-repos-grid');

        const LANG_COLORS = {
            Python: '#3572A5',
            JavaScript: '#f1e05a',
            HTML: '#e34c26',
            CSS: '#563d7c',
            Java: '#b07219'
        };

        const FALLBACK_REPOS = [
            {
                name: 'ai-driven-crop-disease-prediction-system',
                language: 'Python',
                description: 'Flask + TensorFlow plant leaf disease diagnosis system with 4-view TTA and Docker.',
                html_url: 'https://github.com/Dwipayan13/ai-driven-crop-disease-prediction-system'
            },
            {
                name: 'My-portfolio',
                language: 'JavaScript',
                description: 'Interactive portfolio featuring 3D Digital Passport and Beyond the Portfolio cinematic story.',
                html_url: 'https://github.com/Dwipayan13/My-portfolio'
            },
            {
                name: 'modern-resume-builder',
                language: 'JavaScript',
                description: 'Browser resume builder with instant live preview and printable PDF layout.',
                html_url: 'https://github.com/Dwipayan13/modern-resume-builder'
            }
        ];

        const renderRichGitHub = (repos) => {
            if (ghReposGrid) {
                ghReposGrid.innerHTML = repos.slice(0, 3).map((r) => {
                    const lang = r.language || 'Code';
                    const dotColor = LANG_COLORS[lang] || '#6366f1';
                    const updated = r.updated_at
                        ? new Date(r.updated_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                        : 'Public Repo';
                    return `
                        <a href="${r.html_url}" target="_blank" rel="noopener noreferrer" class="gh-repo-tile">
                            <div class="gh-repo-tile-head">
                                <strong>${r.name}</strong>
                                <span class="gh-repo-lang"><i class="fas fa-circle" style="color:${dotColor}"></i> ${lang}</span>
                            </div>
                            <p>${r.description || 'Repository under @Dwipayan13.'}</p>
                            <small>${updated}</small>
                        </a>
                    `;
                }).join('');
            }

            if (ghLangWrap) {
                const counts = {};
                let total = 0;
                repos.forEach((r) => {
                    if (!r.language) return;
                    counts[r.language] = (counts[r.language] || 0) + 1;
                    total += 1;
                });
                const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
                if (total > 0 && entries.length) {
                    const barSegments = entries.map(([lang, n]) => {
                        const pct = ((n / total) * 100).toFixed(1);
                        const color = LANG_COLORS[lang] || '#6366f1';
                        return `<span style="width:${pct}%;background:${color}" title="${lang}: ${pct}%"></span>`;
                    }).join('');
                    const legend = entries.map(([lang, n]) => {
                        const pct = Math.round((n / total) * 100);
                        const color = LANG_COLORS[lang] || '#6366f1';
                        return `<span><i style="background:${color}"></i> ${lang} (${pct}%)</span>`;
                    }).join('');
                    ghLangWrap.innerHTML = `<div class="gh-lang-bar">${barSegments}</div><div class="gh-lang-legend">${legend}</div>`;
                }
            }
        };

        renderRichGitHub(FALLBACK_REPOS);

        const GH_CACHE_KEY = 'dd_github_dispatch_v1';
        const GH_CACHE_TTL_MS = 10 * 60 * 1000;

        const applyGitHubPayload = (profile, repos, events) => {
            if (profile && typeof profile.public_repos === 'number') {
                ghReposEl.textContent = `${profile.public_repos} Public Repos`;
            }
            if (profile && typeof profile.followers === 'number') {
                ghFollowersEl.textContent = `${profile.followers} Followers`;
            }
            if (ghStatusEl && profile) {
                ghStatusEl.textContent = `Live GitHub profile synced for @${GITHUB_USERNAME}`;
            }
            if (Array.isArray(repos) && repos.length) {
                renderRichGitHub(repos);
            }
            if (ghLatestEl && Array.isArray(events)) {
                const pushEv = events.find((ev) => ev.type === 'PushEvent' && ev.payload?.commits?.length);
                if (pushEv) {
                    const msg = pushEv.payload.commits[0].message.split('\n')[0];
                    const repoShort = pushEv.repo?.name?.split('/').pop() || GITHUB_USERNAME;
                    ghLatestEl.innerHTML = `<i class="fas fa-code-branch" aria-hidden="true"></i> <span>Latest commit on <strong>${repoShort}</strong>: "${msg}"</span>`;
                }
            }
        };

        if (ghReposEl && ghFollowersEl) {
            let usedCache = false;
            try {
                const cachedRaw = sessionStorage.getItem(GH_CACHE_KEY);
                if (cachedRaw) {
                    const parsed = JSON.parse(cachedRaw);
                    if (parsed && (Date.now() - parsed.ts) < GH_CACHE_TTL_MS) {
                        applyGitHubPayload(parsed.profile, parsed.repos, parsed.events);
                        usedCache = true;
                    }
                }
            } catch (_) {}

            if (!usedCache) {
                Promise.all([
                    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`).then((r) => (r.ok ? r.json() : null)),
                    fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`).then((r) => (r.ok ? r.json() : null)),
                    fetch(`https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=5`).then((r) => (r.ok ? r.json() : null))
                ]).then(([profile, repos, events]) => {
                    applyGitHubPayload(profile, repos, events);
                    if (profile || (Array.isArray(repos) && repos.length)) {
                        try {
                            sessionStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), profile, repos, events }));
                        } catch (_) {}
                    }
                }).catch(() => {
                    if (ghStatusEl) {
                        ghStatusEl.textContent = `Active GitHub developer profile (@${GITHUB_USERNAME})`;
                    }
                });
            }
        }

        // =====================================================================
        // 6. INTERACTIVE DEVELOPER TERMINAL DRAWER (Ctrl + Shift + T)
        // =====================================================================
        const termModal = document.getElementById('dev-terminal-modal');
        const termBackdrop = termModal ? termModal.querySelector('.term-backdrop') : null;
        const termClose = document.getElementById('dev-terminal-close');
        const termOutput = document.getElementById('dev-terminal-output');
        const termForm = document.getElementById('dev-terminal-form');
        const termInput = document.getElementById('dev-terminal-input');
        const footerTermBtn = document.getElementById('footer-terminal-trigger');
        const termHistory = [];
        let termHistIdx = -1;

        const appendTermLine = (cmd, lines, isError = false) => {
            if (!termOutput) return;
            if (cmd) {
                const cmdRow = document.createElement('div');
                cmdRow.className = 'term-line-cmd';
                cmdRow.textContent = `$ ${cmd}`;
                termOutput.appendChild(cmdRow);
            }
            const res = document.createElement('div');
            res.className = 'term-line-res' + (isError ? ' is-err' : '');
            res.textContent = Array.isArray(lines) ? lines.join('\n') : lines;
            termOutput.appendChild(res);
            termOutput.scrollTop = termOutput.scrollHeight;
        };

        const runTerminalCommand = (raw) => {
            const cmd = (raw || '').trim();
            if (!cmd) return;
            termHistory.push(cmd);
            termHistIdx = termHistory.length;
            const lower = cmd.toLowerCase();

            if (lower === 'clear') {
                if (termOutput) termOutput.innerHTML = '';
                return;
            }
            if (lower === 'exit' || lower === 'quit') {
                closeTerminalDrawer();
                return;
            }
            if (lower === 'help') {
                appendTermLine(cmd, [
                    'Available commands:',
                    '  whoami           - Developer summary & focus',
                    '  skills           - Technical stack extracted from portfolio',
                    '  cgpa / edu       - Academic record & semesters',
                    '  projects         - Listed builds & live links',
                    '  certs            - Certifications & hackathon records',
                    '  contact          - Email, GitHub, LinkedIn',
                    '  recruiter        - Copy full recruiter summary brief',
                    '  copy email       - Copy email address',
                    '  open crop-ai     - Open AI Crop Disease Prediction live demo',
                    '  open codeplayer  - Open CodePlayer (CodePair Studio) live demo',
                    '  open resume      - Preview Resume PDF',
                    '  open passport    - Launch 3D Developer Passport',
                    '  beyond           - Launch Beyond the Portfolio cinematic story',
                    '  theme            - Toggle Dark / Light theme',
                    '  clear / exit     - Clear output or close terminal'
                ]);
                return;
            }
            if (lower === 'whoami' || lower === 'about') {
                const aboutCopy = document.querySelector('#about .about-text p')?.textContent?.trim() || 'Dwipayan Debnath — B.Tech CSE Student & Full-Stack Web Developer';
                appendTermLine(cmd, [
                    'Dwipayan Debnath (@Dwipayan13)',
                    'Sonarpur, Kolkata, India',
                    aboutCopy
                ]);
                return;
            }
            if (lower === 'skills') {
                const stackTags = Array.from(document.querySelectorAll('#about .skill-stack-pills span')).map((s) => s.textContent.trim());
                const profs = Array.from(document.querySelectorAll('#about .skill-row')).map((r) => {
                    const n = r.querySelector('.skill-name')?.textContent?.trim();
                    const p = r.querySelector('.skill-percentage')?.textContent?.trim();
                    return `${n} (${p})`;
                });
                appendTermLine(cmd, [
                    `Languages: ${profs.join(', ')}`,
                    `Frameworks, AI & Tools: ${stackTags.join(', ')}`
                ]);
                return;
            }
            if (lower === 'cgpa' || lower === 'edu' || lower === 'education') {
                const edus = Array.from(document.querySelectorAll('#education .education-card')).map((c) => {
                    const t = c.querySelector('h3')?.textContent?.trim();
                    const inst = c.querySelector('.institution')?.textContent?.trim();
                    const yr = c.querySelector('.year')?.textContent?.trim();
                    return `• ${t} — ${inst} (${yr})`;
                });
                appendTermLine(cmd, ['CGPA: 7.26 / 10 (8 semesters graded)', ...edus]);
                return;
            }
            if (lower === 'projects') {
                const projs = Array.from(document.querySelectorAll('#projects .project-card')).map((c) => {
                    const t = c.querySelector('h3')?.textContent?.trim();
                    const stack = Array.from(c.querySelectorAll('.project-tech-stack span')).map((s) => s.textContent.trim()).join(', ');
                    return `• ${t} [${stack}]`;
                });
                appendTermLine(cmd, projs);
                return;
            }
            if (lower === 'certs' || lower === 'certificates') {
                const certs = Array.from(document.querySelectorAll('#certificates .certificate-card')).map((c) => {
                    const t = c.querySelector('h3')?.textContent?.trim();
                    const i = c.querySelector('.issuer')?.textContent?.trim();
                    const d = c.querySelector('.date')?.textContent?.trim();
                    return `• ${t} — ${i} (${d})`;
                });
                appendTermLine(cmd, certs);
                return;
            }
            if (lower === 'contact') {
                appendTermLine(cmd, [
                    `Email: ${CONTACT_EMAIL}`,
                    'GitHub: https://github.com/Dwipayan13',
                    'LinkedIn: https://www.linkedin.com/in/dwipayan-debnath-189442288'
                ]);
                return;
            }
            if (lower === 'recruiter' || lower === 'summary') {
                copyRecruiterSummary();
                appendTermLine(cmd, 'Recruiter summary brief copied to clipboard.');
                return;
            }
            if (lower === 'copy email') {
                copyEmail();
                appendTermLine(cmd, `Copied ${CONTACT_EMAIL}`);
                return;
            }
            if (lower === 'open crop-ai') {
                appendTermLine(cmd, 'Opening AI-Driven Crop Disease Prediction live demo...');
                window.open('https://web-production-d321fd37.up.railway.app/', '_blank', 'noopener,noreferrer');
                return;
            }
            if (lower === 'open codeplayer' || lower === 'open codepair') {
                appendTermLine(cmd, 'Opening CodePlayer — CodePair Studio live demo...');
                window.open('https://codepair-studio.onrender.com/', '_blank', 'noopener,noreferrer');
                return;
            }
            if (lower === 'open resume') {
                appendTermLine(cmd, 'Opening Resume PDF preview...');
                closeTerminalDrawer();
                openPdfViewer('Dwipayan Debnath - Resume', `assets/documents/resume.pdf?v=${Date.now()}`);
                return;
            }
            if (lower === 'open passport' || lower === 'passport') {
                appendTermLine(cmd, 'Opening 3D Developer Passport (passport.html)...');
                window.open('passport.html', '_blank', 'noopener,noreferrer');
                return;
            }
            if (lower === 'beyond') {
                appendTermLine(cmd, 'Launching Beyond the Portfolio cinematic documentary...');
                closeTerminalDrawer();
                if (window.launchBeyondExperience) window.launchBeyondExperience();
                return;
            }
            if (lower === 'theme') {
                const t = document.querySelector('.theme-toggle');
                if (t) t.click();
                const current = document.documentElement.getAttribute('data-theme') || 'light';
                appendTermLine(cmd, `Switched theme to ${current} mode.`);
                return;
            }

            appendTermLine(cmd, `Command not found: "${cmd}". Type "help" for valid commands.`, true);
        };

        function closeTerminalDrawer() {
            if (termModal) termModal.hidden = true;
        }

        function openTerminalDrawer() {
            if (!termModal) return;
            termModal.hidden = false;
            if (termOutput && !termOutput.dataset.booted) {
                termOutput.dataset.booted = '1';
                appendTermLine('', [
                    'Dwipayan Debnath Interactive Portfolio Shell',
                    'Type "help" or click any command chip below.'
                ]);
            }
            if (termInput) setTimeout(() => termInput.focus(), 20);
        }

        if (footerTermBtn) footerTermBtn.addEventListener('click', openTerminalDrawer);
        if (termClose) termClose.addEventListener('click', closeTerminalDrawer);
        if (termBackdrop) termBackdrop.addEventListener('click', closeTerminalDrawer);
        if (termForm) {
            termForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (!termInput) return;
                const val = termInput.value;
                termInput.value = '';
                runTerminalCommand(val);
            });
        }

        document.querySelectorAll('.term-hint-chip').forEach((chip) => {
            chip.addEventListener('click', () => runTerminalCommand(chip.dataset.termCmd));
        });

        if (termInput) {
            termInput.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowUp' && termHistory.length) {
                    e.preventDefault();
                    termHistIdx = Math.max(0, termHistIdx - 1);
                    termInput.value = termHistory[termHistIdx] || '';
                } else if (e.key === 'ArrowDown' && termHistory.length) {
                    e.preventDefault();
                    termHistIdx = Math.min(termHistory.length, termHistIdx + 1);
                    termInput.value = termHistory[termHistIdx] || '';
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') {
                e.preventDefault();
                if (termModal && termModal.hidden) openTerminalDrawer();
                else closeTerminalDrawer();
            } else if (e.key === 'Escape' && termModal && !termModal.hidden) {
                closeTerminalDrawer();
            }
        });
    });
})();

