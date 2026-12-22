// Particles.js Configuration (Single Clean Initialization)
if (document.getElementById('particles-js') && typeof particlesJS !== 'undefined') {
    const initColor = document.documentElement.getAttribute('data-theme') === 'dark' ? '#818cf8' : '#4f46e5';
    particlesJS('particles-js', {
        particles: {
            number: {
                value: 72,
                density: {
                    enable: true,
                    value_area: 850
                }
            },
            color: {
                value: initColor
            },
            shape: {
                type: 'circle'
            },
            opacity: {
                value: 0.55,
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
                opacity: 0.34,
                width: 1.1
            },
            move: {
                enable: true,
                speed: 2.2,
                direction: 'none',
                random: false,
                straight: false,
                out_mode: 'out',
                bounce: false
            }
        },
        interactivity: {
            detect_on: 'window',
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
                    distance: 160,
                    line_linked: {
                        opacity: 0.65
                    }
                },
                push: {
                    particles_nb: 3
                }
            }
        },
        retina_detect: true
    });
} 