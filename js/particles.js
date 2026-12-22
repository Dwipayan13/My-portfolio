// Particles.js Configuration (Single Clean Initialization)
if (document.getElementById('particles-js') && typeof particlesJS !== 'undefined') {
    const initColor = document.documentElement.getAttribute('data-theme') === 'dark' ? '#818cf8' : '#4f46e5';
    particlesJS('particles-js', {
        particles: {
            number: {
                value: 46,
                density: {
                    enable: true,
                    value_area: 900
                }
            },
            color: {
                value: initColor
            },
            shape: {
                type: 'circle'
            },
            opacity: {
                value: 0.45,
                random: false
            },
            size: {
                value: 3,
                random: true
            },
            line_linked: {
                enable: true,
                distance: 150,
                color: initColor,
                opacity: 0.22,
                width: 1
            },
            move: {
                enable: true,
                speed: 1.6,
                direction: 'none',
                random: false,
                straight: false,
                out_mode: 'out',
                bounce: false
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
                    enable: false
                },
                resize: true
            },
            modes: {
                grab: {
                    distance: 140,
                    line_linked: {
                        opacity: 0.45
                    }
                }
            }
        },
        retina_detect: true
    });
} 