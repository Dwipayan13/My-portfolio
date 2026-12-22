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
const contactForm = document.querySelector('.contact-form');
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
const toggleMenu = () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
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

// Mobile optimizations
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

if (isTouchDevice) {
    // Prevent double-tap zoom on navigation
    document.querySelectorAll('.nav-link, .social-link, .project-card').forEach(element => {
        element.addEventListener('touchend', e => {
            e.preventDefault();
            element.click();
        });
    });

    // Add touch feedback
    document.querySelectorAll('button, .nav-link, .social-link').forEach(element => {
        element.addEventListener('touchstart', () => {
            element.style.opacity = '0.7';
        });
        element.addEventListener('touchend', () => {
            element.style.opacity = '1';
        });
    });
}

// Performance tracking
window.addEventListener('load', () => {
    // Report navigation timing metrics
    const navigationTiming = performance.getEntriesByType('navigation')[0];
    (typeof gtag === 'function') && gtag('event', 'page_load_metrics', {
        'event_category': 'Performance',
        'page_load_time': navigationTiming.loadEventEnd - navigationTiming.startTime,
        'dom_interactive_time': navigationTiming.domInteractive - navigationTiming.startTime,
        'dom_complete_time': navigationTiming.domComplete - navigationTiming.startTime
    });
});

// Smooth scroll to section
const smoothScroll = (e) => {
    e.preventDefault();
    const targetId = e.currentTarget.getAttribute('href');
    const targetSection = document.querySelector(targetId);
    const navbarHeight = document.querySelector('.navbar').offsetHeight;
    
    let targetPosition;
    if (targetId === '#home') {
        targetPosition = 0;
    } else {
        // Calculate exact position considering the negative margin
        targetPosition = targetSection.offsetTop + navbarHeight;
    }
    
    window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
    });

    // Close mobile menu if open
    if (navLinks.classList.contains('active')) {
        toggleMenu();
    }

    // Update active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    e.currentTarget.classList.add('active');
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scroll to all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', smoothScroll);
    });

    // Handle hamburger menu
    if (hamburger) {
        hamburger.addEventListener('click', toggleMenu);
    }

    // Add form submission handler
    if (contactForm) {
        contactForm.addEventListener('submit', handleSubmit);
    }

    // Remove loader after page load
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 500);
    }

    // Initialize Typed.js for hero section
    const heroElement = document.querySelector('.hero-text h1 .highlight');
    if (heroElement) {
        new Typed('.hero-text h1 .highlight', {
            strings: ['Dwipayan Debnath'],
            typeSpeed: 70,
            startDelay: 1000,
            showCursor: true,
            cursorChar: '_',
            cursorBlinking: false,
            fadeOut: true,
            fadeOutDelay: 1000,
            fadeOutClass: 'typed-fade-out',
            onComplete: (self) => {
                setTimeout(() => {
                    if (self.cursor) {
                        self.cursor.style.display = 'none';
                    }
                }, 1000);
            },
            loop: false
        });
    }

    // Typing effect for roles
    const roleElement = document.querySelector('.hero-text h2');
    if (roleElement) {
        new Typed('.hero-text h2', {
            strings: ['Web Developer', 'Frontend Developer', 'UI/UX Enthusiast'],
            typeSpeed: 50,
            backSpeed: 30,
            startDelay: 2500,
            loop: true,
            showCursor: false
        });
    }

    // Initialize particles.js
    const particlesContainer = document.getElementById('particles-js');
    if (particlesContainer && typeof particlesJS !== 'undefined') {
        particlesJS('particles-js', {
        particles: {
            number: {
                value: 80,
                density: {
                    enable: true,
                    value_area: 800
                }
            },
            color: {
                value: '#ffffff'
            },
            shape: {
                type: 'circle'
            },
            opacity: {
                value: 0.5,
                random: false,
                anim: {
                    enable: false
                }
            },
            size: {
                value: 3,
                random: true,
                anim: {
                    enable: false
                }
            },
            line_linked: {
                enable: true,
                distance: 150,
                color: '#ffffff',
                opacity: 0.4,
                width: 1
            },
            move: {
                enable: true,
                speed: 2,
                direction: 'none',
                random: false,
                straight: false,
                out_mode: 'out',
                bounce: false,
                attract: {
                    enable: false
                }
            }
        },
        interactivity: {
            detect_on: 'canvas',
            events: {
                onhover: {
                    enable: true,
                    mode: 'grab'
                },
                onclick: {
                    enable: true,
                    mode: 'push'
                },
                resize: true
            },
            modes: {
                grab: {
                    distance: 140,
                    line_linked: {
                        opacity: 1
                    }
                },
                push: {
                    particles_nb: 4
                }
            }
        },
        retina_detect: true
    });
    }

    // Enhanced project card interactions
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        if (!card) return;
        const image = card.querySelector('.project-image img');
        const content = card.querySelector('.project-content');




        card.addEventListener('mouseenter', (e) => {
            // Simple hover effect
            card.style.transform = 'translateY(-8px) scale(1.02)';
            card.style.boxShadow = '0 20px 40px rgba(79, 70, 229, 0.2)';
        });

        card.addEventListener('mouseleave', () => {
            // Reset to normal state
            card.style.transform = 'none';
            card.style.boxShadow = 'none';
        });
    });

    // Update active section on scroll
    window.addEventListener('scroll', () => {
        const scrollPosition = window.scrollY;
        const navbar = document.querySelector('.navbar');
        const navbarHeight = navbar ? navbar.offsetHeight : 0;
        
        document.querySelectorAll('section').forEach(section => {
            if (!section || !section.id) return;
            
            const sectionTop = section.offsetTop - navbarHeight;
            const sectionBottom = sectionTop + section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                const targetId = '#' + section.id;
                document.querySelectorAll('.nav-link').forEach(link => {
                    if (link && link.getAttribute('href') === targetId) {
                        link.classList.add('active');
                    } else if (link) {
                        link.classList.remove('active');
                    }
                });
            }
        });
    });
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

        const openResultModal = (title, src) => {
            if (!resultModal || !resultModalBody) return;
            if (resultModalTitle) resultModalTitle.textContent = title || 'Academic Result';
            if (resultModalDownload) resultModalDownload.href = src;

            resultModalBody.innerHTML = '';
            const iframe = document.createElement('iframe');
            iframe.src = src;
            iframe.title = title || 'Academic Result PDF';
            resultModalBody.appendChild(iframe);

            resultModal.hidden = false;
        };

        resultTriggers.forEach((trigger) => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                closeAllDropdowns();
                openResultModal(
                    trigger.dataset.resultTitle,
                    trigger.dataset.resultSrc || trigger.getAttribute('href')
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

        // =====================================================================
        // RESULT / RESUME MODAL HOOK (reuses #result-preview-modal)
        // =====================================================================
        const openPdfViewer = (title, src) => {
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
            const iframe = document.createElement('iframe');
            iframe.src = src;
            iframe.title = title;
            bodyEl.appendChild(iframe);
            modal.hidden = false;
        };

        const previewResumeBtn = document.getElementById('preview-resume-btn');
        if (previewResumeBtn) {
            previewResumeBtn.addEventListener('click', () => {
                openPdfViewer('Dwipayan Debnath - Resume', `assets/documents/resume.pdf?v=${Date.now()}`);
            });
        }

        // =====================================================================
        // 1. SPOTLIGHT COMMAND PALETTE (Ctrl + K)
        // =====================================================================
        const cmdModal = document.getElementById('cmd-palette-modal');
        const cmdTrigger = document.getElementById('cmd-palette-trigger');
        const cmdBackdrop = cmdModal ? cmdModal.querySelector('.cmd-backdrop') : null;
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
            { group: 'Navigate', label: 'Go to Home', meta: '#home', icon: 'fas fa-home', run: () => scrollToTarget('home') },
            { group: 'Navigate', label: 'Go to About & Skills', meta: '#about', icon: 'fas fa-user', run: () => scrollToTarget('about') },
            { group: 'Navigate', label: 'Go to Education & Results', meta: '#education', icon: 'fas fa-graduation-cap', run: () => scrollToTarget('education') },
            { group: 'Navigate', label: 'Go to Certifications & Journey', meta: '#certificates', icon: 'fas fa-award', run: () => scrollToTarget('certificates') },
            { group: 'Navigate', label: 'Go to Projects', meta: '#projects', icon: 'fas fa-code', run: () => scrollToTarget('projects') },
            { group: 'Navigate', label: 'Go to Contact', meta: '#contact', icon: 'fas fa-envelope', run: () => scrollToTarget('contact') },
            { group: 'Quick Actions', label: 'Launch Beyond the Portfolio (Cinematic)', meta: 'Documentary', icon: 'fas fa-film', run: () => window.launchBeyondExperience && window.launchBeyondExperience() },
            { group: 'Quick Actions', label: 'Open AI Crop Disease Demo', meta: 'Railway Live', icon: 'fas fa-seedling', run: () => window.open('https://web-production-d321fd37.up.railway.app/', '_blank', 'noopener,noreferrer') },
            { group: 'Quick Actions', label: 'Open Developer Passport (3D)', meta: 'passport.html', icon: 'fas fa-passport', run: () => window.open('passport.html', '_blank', 'noopener,noreferrer') },
            { group: 'Quick Actions', label: 'Preview Resume (PDF)', meta: 'resume.pdf', icon: 'fas fa-file-pdf', run: () => openPdfViewer('Dwipayan Debnath - Resume', `assets/documents/resume.pdf?v=${Date.now()}`) },
            { group: 'Quick Actions', label: 'Toggle Dark / Light Theme', meta: 'Theme', icon: 'fas fa-adjust', run: () => { const t = document.querySelector('.theme-toggle'); if (t) t.click(); } },
            { group: 'Quick Actions', label: 'Copy Contact Email', meta: CONTACT_EMAIL, icon: 'fas fa-copy', run: copyEmail },
            { group: 'Results', label: 'B.Tech 8th Semester Result', meta: 'PDF', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech - 8th Semester Result', 'assets/results/8th%20sem.pdf') },
            { group: 'Results', label: 'B.Tech 1st Semester Result', meta: 'PDF', icon: 'fas fa-file-alt', run: () => openPdfViewer('B.Tech - 1st Semester Result', 'assets/results/1st%20Sem.pdf') },
            { group: 'Results', label: 'Higher Secondary (12th) Result', meta: '78.6%', icon: 'fas fa-file-alt', run: () => openPdfViewer('Higher Secondary (12th) Marksheet', 'assets/results/class%2012%20higher%20secondary%20Result.pdf') },
            { group: 'Results', label: 'Secondary (10th) Result', meta: '73.2%', icon: 'fas fa-file-alt', run: () => openPdfViewer('Secondary (10th Madhyamik) Marksheet', 'assets/results/class%2010%20madhyamik%20Result.pdf') }
        ];

        let filteredCommands = COMMANDS.slice();
        let selectedIdx = 0;

        const closeCmdPalette = () => {
            if (!cmdModal) return;
            cmdModal.hidden = true;
        };

        const renderCommands = (query = '') => {
            if (!cmdResults) return;
            const q = query.trim().toLowerCase();
            filteredCommands = COMMANDS.filter((c) =>
                c.label.toLowerCase().includes(q) ||
                c.group.toLowerCase().includes(q) ||
                c.meta.toLowerCase().includes(q)
            );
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
        // 5. PROJECT CASE-STUDY MODAL & LIVE GITHUB DISPATCH
        // =====================================================================
        const csModal = document.getElementById('case-study-modal');
        const csTitle = document.getElementById('case-study-title');
        const csBody = document.getElementById('case-study-body');
        const csClose = document.getElementById('case-study-close');
        const csBackdrop = csModal ? csModal.querySelector('.result-modal-backdrop') : null;

        const closeCaseStudy = () => {
            if (csModal) csModal.hidden = true;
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

            csBody.innerHTML = `
                <span class="case-study-status ${item.isWip ? 'wip' : ''}">${item.status}</span>
                <p>${item.overview}</p>
                <div>
                    <strong class="story-item-label">Architecture &amp; Highlights</strong>
                    <ul class="case-study-list">${highlightsHtml}</ul>
                </div>
                <div>
                    <strong class="story-item-label">Tech Stack</strong>
                    <div class="story-tags">${stackHtml}</div>
                </div>
                ${linksHtml ? `<div class="story-actions-row">${linksHtml}</div>` : ''}
            `;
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

        // Live GitHub Dispatch (graceful fallback if offline/rate-limited)
        const ghReposEl = document.getElementById('gh-repos-count');
        const ghFollowersEl = document.getElementById('gh-followers-count');
        const ghStatusEl = document.getElementById('gh-dispatch-status');

        if (ghReposEl && ghFollowersEl) {
            fetch(`https://api.github.com/users/${GITHUB_USERNAME}`)
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error('GitHub API unavailable'))))
                .then((data) => {
                    if (typeof data.public_repos === 'number') {
                        ghReposEl.textContent = `${data.public_repos} Public Repos`;
                    }
                    if (typeof data.followers === 'number') {
                        ghFollowersEl.textContent = `${data.followers} Followers`;
                    }
                    if (ghStatusEl) {
                        ghStatusEl.textContent = `Live GitHub profile synced for @${GITHUB_USERNAME}`;
                    }
                })
                .catch(() => {
                    if (ghStatusEl) {
                        ghStatusEl.textContent = `Active GitHub developer profile (@${GITHUB_USERNAME})`;
                    }
                });
        }
    });
})();

