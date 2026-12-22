// Particles.js Configuration (Vibrant Constellation Across Light & Dark Modes)
if (document.getElementById('particles-js') && typeof particlesJS !== 'undefined') {
    const isDarkInit = document.documentElement.getAttribute('data-theme') === 'dark';
    const initColor = isDarkInit ? '#a5b4fc' : '#4f46e5';
    particlesJS('particles-js', {
        particles: {
            number: {
                value: 80,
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
                value: isDarkInit ? 0.72 : 0.6,
                random: true
            },
            size: {
                value: 3.2,
                random: true
            },
            line_linked: {
                enable: true,
                distance: 155,
                color: initColor,
                opacity: isDarkInit ? 0.42 : 0.3,
                width: 1.2
            },
            move: {
                enable: true,
                speed: 2.3,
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
                    distance: 165,
                    line_linked: {
                        opacity: 0.72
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