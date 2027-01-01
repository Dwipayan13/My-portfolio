/**
 * BEYOND THE PORTFOLIO — Centralized Data-Driven Documentary Registry
 * Reuses live extracted data from index.html (window.__PORTFOLIO_EXTRACTED_DATA)
 * so updates to the main portfolio automatically reflect in the experience.
 */
(function () {
    'use strict';

    window.getBeyondStoryData = function () {
        const extracted = window.__PORTFOLIO_EXTRACTED_DATA || {};
        const contact = extracted.contact || {
            email: 'debnathdwipayan04@gmail.com',
            resumeHref: 'assets/documents/resume.pdf?v=2',
            linkedinHref: 'https://www.linkedin.com/in/dwipayan-debnath-189442288',
            githubHref: 'https://github.com/Dwipayan13'
        };

        const techCategories = [
            {
                id: 'frontend',
                name: 'Frontend Development',
                color: '#00D9FF',
                items: [
                    { name: 'HTML5', usedIn: ['Modern Resume Builder', 'Fitness Website', 'Portfolio Website'] },
                    { name: 'CSS3', usedIn: ['Modern Resume Builder', 'Fitness Website', 'Portfolio Website'] },
                    { name: 'JavaScript', usedIn: ['Modern Resume Builder', 'Fitness Website', 'Portfolio Website'] },
                    { name: 'React.js', usedIn: ['CodePair Studio (CodePlayer)', 'Blood Bank Management System'] },
                    { name: 'TypeScript', usedIn: ['CodePair Studio (CodePlayer)'] },
                    { name: 'Bootstrap', usedIn: ['AI-Driven Crop Disease Prediction'] },
                    { name: 'GSAP', usedIn: ['Portfolio Website', 'Beyond the Portfolio'] }
                ]
            },
            {
                id: 'backend',
                name: 'Backend Development',
                color: '#3478F6',
                items: [
                    { name: 'Java', usedIn: ['Spring Boot Development', 'OOP Foundations'] },
                    { name: 'Spring Boot', usedIn: ['Spring Boot Development (Ardent Computech)'] },
                    { name: 'Node.js', usedIn: ['Blood Bank Management System', 'MERN Stack Training'] },
                    { name: 'Express.js', usedIn: ['CodePair Studio (CodePlayer)', 'Blood Bank Management System', 'MERN Stack Training'] },
                    { name: 'Socket.IO', usedIn: ['CodePair Studio (CodePlayer)'] },
                    { name: 'Flask', usedIn: ['AI-Driven Crop Disease Prediction'] },
                    { name: 'Gunicorn', usedIn: ['AI-Driven Crop Disease Prediction'] }
                ]
            },
            {
                id: 'database',
                name: 'Database',
                color: '#8B5CF6',
                items: [
                    { name: 'SQL / MySQL', usedIn: ['DBMS Coursework', 'Spring Boot Services'] },
                    { name: 'MongoDB', usedIn: ['Blood Bank Management System', 'MERN Stack Training'] },
                    { name: 'SQLite', usedIn: ['CodePair Studio (CodePlayer)', 'AI-Driven Crop Disease Prediction'] },
                    { name: 'Firebase', usedIn: ['Online Fitness Website'] }
                ]
            },
            {
                id: 'languages',
                name: 'Programming Languages',
                color: '#00D9FF',
                items: [
                    { name: 'C', usedIn: ['NPTEL Problem Solving Through Programming in C'] },
                    { name: 'Java', usedIn: ['Spring Boot Development', 'Core OOP'] },
                    { name: 'Python', usedIn: ['AI-Driven Crop Disease Prediction'] },
                    { name: 'JavaScript', usedIn: ['Modern Resume Builder', 'Blood Bank Management System', 'Portfolio Website'] },
                    { name: 'TypeScript', usedIn: ['CodePair Studio (CodePlayer)'] }
                ]
            },
            {
                id: 'aiml',
                name: 'AI & Machine Learning',
                color: '#10B981',
                items: [
                    { name: 'TensorFlow', usedIn: ['AI-Driven Crop Disease Prediction'] },
                    { name: 'Keras', usedIn: ['AI-Driven Crop Disease Prediction'] },
                    { name: 'OpenCV', usedIn: ['AI-Driven Crop Disease Prediction'] },
                    { name: 'Scikit-learn', usedIn: ['AI-Driven Crop Disease Prediction'] },
                    { name: 'Deep Learning (CNN)', usedIn: ['AI-Driven Crop Disease Prediction (MobileNetV2 / TTA)'] }
                ]
            },
            {
                id: 'tools',
                name: 'Development Tools',
                color: '#C5D1E5',
                items: [
                    { name: 'Git', usedIn: ['All Repositories'] },
                    { name: 'GitHub', usedIn: ['Dwipayan13 Open Repositories & GitHub Pages'] },
                    { name: 'Docker', usedIn: ['AI-Driven Crop Disease Prediction (Railway Container)'] },
                    { name: 'VS Code', usedIn: ['Primary Development Environment'] }
                ]
            }
        ];

        const flagshipProjects = [
            {
                id: 'crop-disease',
                badge: 'Flagship AI System',
                title: 'AI-Driven Crop Disease Prediction & Management System',
                status: 'Live on Railway',
                overview: 'An accessible Flask and TensorFlow web application identifying 38 plant leaf disease and healthy classes across 14 crops using a fine-tuned CNN, 4-view Test-Time Augmentation (TTA), leaf visual heuristics, and structured agronomy guidance.',
                problem: 'Farmers and growers often lack rapid, accessible tools to distinguish visually similar leaf diseases early enough for targeted treatment.',
                contribution: 'Built and deployed the full end-to-end ML pipeline, Flask backend, diagnostic JSON knowledge base, accessibility-first web UI, and Dockerized Railway deployment.',
                stack: ['Python', 'Flask', 'TensorFlow', 'Keras', 'MobileNetV2', 'OpenCV', 'SQLite', 'Docker'],
                features: [
                    '38 disease & healthy classes across 14 crops with top-3 probabilities',
                    '4-view weighted Test-Time Augmentation (TTA) & non-leaf image rejection',
                    'Causal agent, urgency level, organic & targeted management guidance',
                    'Live camera capture, Read Aloud speechSynthesis, and high-contrast mode'
                ],
                metrics: [
                    { value: '97.70%', label: 'Stage 2 Validation Accuracy' },
                    { value: '99.83%', label: 'Top-3 Accuracy' },
                    { value: '96.02%', label: '4-View TTA Benchmark (528 imgs)' }
                ],
                architecture: [
                    'Image Input',
                    'Image Preprocessing',
                    'AI Model (CNN + TTA)',
                    'Disease Prediction',
                    'Management Recommendations'
                ],
                githubUrl: 'https://github.com/Dwipayan13/ai-driven-crop-disease-prediction-system',
                liveUrl: 'https://web-production-d321fd37.up.railway.app/'
            },
            {
                id: 'codepair-studio',
                badge: 'Real-Time Collaborative App',
                title: 'CodePlayer — CodePair Studio',
                status: 'Live on Render',
                overview: 'A real-time collaborative mock interview room built with React, TypeScript, CodeMirror 6, Express, Socket.IO, and SQLite (sql.js WebAssembly) featuring isolated candidate workspaces, a 20-problem DSA bank, Web Worker test grading, whiteboard, and Markdown scorecards.',
                problem: 'Remote coding interviews often lack isolated per-candidate workspaces, automated test runners, synchronized timers, and structured private evaluation rubrics in one place.',
                contribution: 'Built the full-stack React + TypeScript frontend, Express + Socket.IO real-time backend, isolated Blob Web Worker test harness, cryptographic interviewer key permissions, and Docker setup.',
                stack: ['TypeScript', 'React', 'CodeMirror 6', 'Socket.IO', 'Express', 'SQLite', 'Docker'],
                features: [
                    'Per-candidate isolated workspaces & live Candidate Switcher bar',
                    '20-problem DSA bank with isolated Blob Web Worker JS test-case grading',
                    'Server-gated interviewer rubric, countdown timer, whiteboard & Markdown export'
                ],
                githubUrl: 'https://github.com/Dwipayan13/codepair-studio',
                liveUrl: 'https://codepair-studio.onrender.com/'
            },
            {
                id: 'blood-bank',
                badge: 'Full-Stack MERN',
                title: 'Blood Bank Management System',
                status: 'In Progress',
                overview: 'A comprehensive MERN stack system built during industrial training to manage blood donations, blood-group stock inventory, donor records, and hospital/admin access.',
                problem: 'Manual donor and blood inventory tracking makes locating available blood units slow during urgent medical requirements.',
                contribution: 'Designed MongoDB donor/inventory schemas, Express/Node REST APIs, and React dashboard views for individual hospital and admin access.',
                stack: ['React.js', 'Node.js', 'MongoDB', 'Express.js'],
                features: [
                    'Real-time blood group stock monitoring (A+, O-, B+, AB+)',
                    'Individual hospital and administrator role workflows',
                    'Donor registration and donation history tracking'
                ]
            },
            {
                id: 'resume-builder',
                badge: 'Live Web App',
                title: 'Modern Resume Builder',
                status: 'Live on GitHub Pages',
                overview: 'A dynamic browser application enabling users to craft, preview, customize, and export professional resumes cleanly without complex tools.',
                problem: 'Creating cleanly formatted, ATS-friendly resumes in word processors often breaks spacing and layout.',
                contribution: 'Implemented structured form inputs, real-time live preview updates, responsive styling, and print/PDF export.',
                stack: ['HTML', 'CSS', 'JavaScript'],
                img: 'images/modern-resume.png',
                features: [
                    'Form-based entry with instant live preview',
                    'Clean printable PDF output layout',
                    'Responsive, mobile-friendly editing flow'
                ],
                githubUrl: 'https://github.com/Dwipayan13/modern-resume-builder.git',
                liveUrl: 'https://dwipayan13.github.io/modern-resume-builder/'
            },
            {
                id: 'fitness-website',
                badge: 'Interactive Platform',
                title: 'Online Fitness Website',
                status: 'In Progress',
                overview: 'A dynamic fitness platform offering structured workout plans, nutrition guides, and user progress tracking powered by Firebase.',
                problem: 'Beginners struggle to keep workout routines, nutrition guides, and progress tracking together in one straightforward interface.',
                contribution: 'Built responsive frontend modules for workout plans and nutrition guides integrated with Firebase persistence.',
                stack: ['HTML5', 'CSS3', 'JavaScript', 'Firebase'],
                features: [
                    'Guided workout routines & daily goal tracking',
                    'Nutrition guide sections for training goals',
                    'Firebase-backed user progress state'
                ]
            },
            {
                id: 'portfolio-website',
                badge: 'Creative Engineering',
                title: 'Portfolio Website & 3D Digital Passport',
                status: 'Live on GitHub Pages',
                overview: 'My flagship personal portfolio combining GSAP choreography, Particles.js, dark/light themes, academic result PDF previews, an interactive 3D page-flip Digital Passport, and this cinematic documentary.',
                problem: 'Static developer resumes rarely convey how a developer actually thinks, builds, and crafts user experiences.',
                contribution: 'Architected the entire modular multi-view experience with WebGL/Three.js, GSAP, StPageFlip, Web Audio synthesis, and accessible keyboard navigation.',
                stack: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'Three.js', 'Particles.js'],
                features: [
                    'Ctrl + K Command Palette & dynamic project case studies',
                    'Separate 12-page 3D Digital Passport with UV Blacklight mode',
                    'Lazy-loaded Beyond the Portfolio cinematic documentary'
                ],
                githubUrl: 'https://github.com/Dwipayan13/My-portfolio',
                liveUrl: 'passport.html'
            }
        ];

        // Merge any newly added cards from index.html automatically if not already in flagshipProjects
        if (Array.isArray(extracted.projects)) {
            extracted.projects.forEach((domProj) => {
                const exists = flagshipProjects.some((fp) =>
                    fp.title.toLowerCase().includes(domProj.title.toLowerCase().slice(0, 12)) ||
                    domProj.title.toLowerCase().includes(fp.title.toLowerCase().slice(0, 12))
                );
                if (!exists && domProj.title) {
                    const ghLink = domProj.links.find((l) => l.href.includes('github.com'))?.href || '';
                    const liveLink = domProj.links.find((l) => !l.href.includes('github.com') && l.href !== '#')?.href || '';
                    flagshipProjects.push({
                        id: 'custom-' + flagshipProjects.length,
                        badge: 'Portfolio Project',
                        title: domProj.title,
                        status: liveLink ? 'Live' : 'In Progress',
                        overview: domProj.description,
                        problem: 'Designed to solve practical user workflow challenges with clean web engineering.',
                        contribution: 'End-to-end design and implementation.',
                        stack: domProj.stack,
                        img: domProj.img || '',
                        features: domProj.stack.map((s) => `Built with ${s}`),
                        githubUrl: ghLink,
                        liveUrl: liveLink
                    });
                }
            });
        }

        const defaultEducation = [
            {
                title: 'Secondary Examination (10th)',
                institution: 'Sishu Niketan High School',
                year: 'January 2019 – March 2020',
                description: 'Completed Secondary Education with a strong foundation in core academic subjects.',
                highlights: ['Aggregate: 73.2%'],
                results: [{ title: 'Secondary (10th Madhyamik) Marksheet', src: 'assets/results/class%2010%20madhyamik%20Result.pdf' }]
            },
            {
                title: 'Higher Secondary Examination (12th)',
                institution: 'Sonarpur Vidyapith',
                year: 'April 2020 – March 2022',
                description: 'Completed Higher Secondary with focus on Physics, Chemistry, Mathematics, and Biology.',
                highlights: ['Aggregate: 78.6%', '5 Subjects', 'PCM & Biology'],
                results: [{ title: 'Higher Secondary (12th) Marksheet', src: 'assets/results/class%2012%20higher%20secondary%20Result.pdf' }]
            },
            {
                title: 'Bachelor of Technology (B.Tech in CSE)',
                institution: 'Future Institute of Engineering and Management, Kolkata',
                year: 'Jul 2022 – Jul 2026',
                description: 'Pursuing B.Tech in Computer Science and Engineering with coursework in DBMS, Object-Oriented Programming, C, Java, and modern web technologies.',
                highlights: ['CGPA: 7.26 / 10', 'Computer Science & Engineering', 'Semesters 1–8 Completed'],
                results: [
                    { title: '1st Sem', src: 'assets/results/1st%20Sem.pdf' },
                    { title: '2nd Sem', src: 'assets/results/2nd%20Sem.pdf' },
                    { title: '3rd Sem', src: 'assets/results/3rd%20Sem.pdf' },
                    { title: '4th Sem', src: 'assets/results/4th%20Sem.pdf' },
                    { title: '5th Sem', src: 'assets/results/5th%20Sem.pdf' },
                    { title: '6th Sem', src: 'assets/results/6th%20sem.pdf' },
                    { title: '7th Sem', src: 'assets/results/7th%20sem.pdf' },
                    { title: '8th Sem', src: 'assets/results/8th%20sem.pdf' }
                ]
            }
        ];

        const education = (extracted.education && extracted.education.length)
            ? extracted.education.slice().reverse() // Chronological: 10th -> 12th -> B.Tech
            : defaultEducation;

        const defaultCertificates = [
            {
                title: 'MERN Stack Development',
                issuer: 'Ardent Computech Pvt. Ltd.',
                date: '2023',
                badge: 'Full-Stack Training',
                file: 'assets/certificates/Ardent- Mern.pdf',
                skills: ['MongoDB', 'Express.js', 'React.js', 'Node.js']
            },
            {
                title: 'Spring Boot Development',
                issuer: 'Ardent Computech Pvt. Ltd.',
                date: '2025',
                badge: 'Backend Training',
                file: 'assets/certificates/Ardent-Springboot.pdf',
                skills: ['Java', 'Spring Boot', 'SQL / DBMS', 'OOP']
            },
            {
                title: 'Problem Solving Through Programming in C',
                issuer: 'NPTEL',
                date: '2024',
                badge: 'Core CS Coursework',
                file: 'assets/certificates/Problem Solving Through Programming In C-1.png',
                skills: ['C Language', 'Algorithms', 'Logic Building']
            },
            {
                title: 'Smart India Hackathon',
                issuer: "Ministry of Education's Innovation Cell",
                date: '2024',
                badge: 'National Hackathon',
                file: 'assets/certificates/Sih.pdf',
                skills: ['UI Prototyping', 'Web Frontend', 'Pitch Deck', 'Teamwork']
            },
            {
                title: 'Project Exhibition',
                issuer: 'Future Institute of Engineering and Management',
                date: '2023',
                badge: 'Campus Showcase',
                file: 'assets/certificates/exhibit-1.png',
                skills: ['Live Demo', 'HTML/CSS/JS', 'Presentation']
            }
        ];

        const certificates = (extracted.certificates && extracted.certificates.length)
            ? extracted.certificates
            : defaultCertificates;

        const chapters = [
            {
                id: 'ch-01',
                number: '01',
                title: 'THE DEVELOPER',
                subtitle: 'The Introduction',
                duration: 18,
                scenePreset: 'identity',
                narration: 'Every journey begins with curiosity. A curiosity to understand how things work, how technology shapes the world, and how ideas can become reality. I am Dwipayan Debnath, a Computer Science student, developer, and technology enthusiast. This is my journey.',
                subtitles: [
                    'Every journey begins with curiosity.',
                    'A curiosity to understand how things work, how technology shapes the world, and how ideas can become reality.',
                    'I am Dwipayan Debnath, a Computer Science student, developer, and technology enthusiast.',
                    'This is my journey.'
                ],
                titles: [
                    'Computer Science Student',
                    'Full Stack Developer',
                    'Java Developer',
                    'AI & Machine Learning Enthusiast',
                    'Technology Innovator'
                ]
            },
            {
                id: 'ch-02',
                number: '02',
                title: 'THE BEGINNING',
                subtitle: 'Where It All Began',
                duration: 16,
                scenePreset: 'workspace',
                narration: 'My journey into technology began with a desire to create. What started as learning the fundamentals of programming gradually developed into a passion for building applications, solving problems, and exploring new technologies.',
                subtitles: [
                    'My journey into technology began with a desire to create.',
                    'What started as learning the fundamentals of programming gradually developed into a passion...',
                    '...for building applications, solving problems, and exploring new technologies.'
                ]
            },
            {
                id: 'ch-03',
                number: '03',
                title: 'THE FOUNDATION',
                subtitle: 'My Academic Journey',
                duration: 20,
                scenePreset: 'timeline',
                narration: 'From school fundamentals at Sishu Niketan High School and Sonarpur Vidyapith to pursuing Computer Science and Engineering at Future Institute of Engineering and Management, every academic milestone strengthened my engineering foundation.',
                subtitles: [
                    'From foundational school academics to Computer Science & Engineering...',
                    '2019–2020: Secondary Examination (73.2%) • 2020–2022: Higher Secondary (78.6%).',
                    '2022–2026: B.Tech in CSE at FIEM, Kolkata — 7.26 CGPA across 8 semesters.'
                ],
                education
            },
            {
                id: 'ch-04',
                number: '04',
                title: 'THE TECHNOLOGY ARSENAL',
                subtitle: 'My Technical Skills',
                duration: 22,
                scenePreset: 'universe',
                narration: 'Across frontend interfaces, backend architectures, relational and NoSQL databases, core languages, and deep learning pipelines, each technology in my toolkit serves real projects.',
                subtitles: [
                    'Frontend, Backend, Databases, Core Languages, AI & ML, and Developer Tools.',
                    'Select any technology node in the orbital universe to inspect where it was applied.'
                ],
                techCategories
            },
            {
                id: 'ch-05',
                number: '05',
                title: 'WHAT I HAVE BUILT',
                subtitle: 'My Projects',
                duration: 30,
                scenePreset: 'projects',
                narration: 'Real engineering comes alive in shipping systems—led by an AI-driven crop disease diagnosis platform built with TensorFlow and Flask, alongside full-stack MERN applications, web tools, and interactive experiences.',
                subtitles: [
                    'Flagship: AI-Driven Crop Disease Prediction & Management System (Flask + TensorFlow, 97.70% accuracy).',
                    'Full-Stack & Web Builds: Blood Bank Management System, Modern Resume Builder, Fitness Website, and 3D Digital Passport.'
                ],
                projects: flagshipProjects
            },
            {
                id: 'ch-06',
                number: '06',
                title: 'ACHIEVEMENTS & CERTIFICATIONS',
                subtitle: 'Verified Milestones',
                duration: 18,
                scenePreset: 'exhibition',
                narration: 'Hands-on industrial trainings in MERN Stack and Spring Boot, NPTEL coursework in C programming, Smart India Hackathon participation, and campus project exhibitions mark key steps in my technical growth.',
                subtitles: [
                    'Industrial Training: MERN Stack (2023) & Spring Boot Development (2025) at Ardent Computech.',
                    'Smart India Hackathon (2024), NPTEL C Programming (2024), and FIEM Project Exhibition (2023).'
                ],
                certificates
            },
            {
                id: 'ch-07',
                number: '07',
                title: 'HOW I BUILD',
                subtitle: 'My Development Process',
                duration: 18,
                scenePreset: 'pipeline',
                narration: 'I believe that great software is not just about writing code. It is about understanding problems, designing thoughtful solutions, testing thoroughly, and continuously improving the experience.',
                subtitles: [
                    'I believe that great software is not just about writing code.',
                    'It is about understanding problems, designing thoughtful solutions, testing thoroughly...',
                    '...and continuously improving the experience.'
                ],
                stages: [
                    { step: '01', name: 'Understanding the Problem', desc: 'Clarifying user pain points and domain constraints first.' },
                    { step: '02', name: 'Research & Planning', desc: 'Selecting appropriate algorithms, schemas, and architecture.' },
                    { step: '03', name: 'System Design', desc: 'Structuring APIs, data models, and accessible UI flows.' },
                    { step: '04', name: 'Development', desc: 'Writing clean, modular frontend, backend, and ML code.' },
                    { step: '05', name: 'Testing & Debugging', desc: 'Validating edge cases, responsiveness, and model accuracy.' },
                    { step: '06', name: 'Deployment', desc: 'Containerizing with Docker and shipping live on Railway & GitHub Pages.' },
                    { step: '07', name: 'Continuous Improvement', desc: 'Refining UX, performance, and reliability from real feedback.' }
                ]
            },
            {
                id: 'ch-08',
                number: '08',
                title: 'THE CODE BEHIND THE WORK',
                subtitle: 'My GitHub Journey',
                duration: 18,
                scenePreset: 'github',
                narration: 'Every build lives in version control—from containerized Python AI services to Java backends and interactive vanilla JavaScript interfaces hosted openly on GitHub.',
                subtitles: [
                    'Exploring open repositories under github.com/Dwipayan13.',
                    'Python AI pipelines, full-stack web apps, and frontend craftsmanship.'
                ],
                githubUser: 'Dwipayan13',
                fallbackRepos: [
                    { name: 'ai-driven-crop-disease-prediction-system', language: 'Python', description: 'Flask + TensorFlow plant leaf disease diagnosis system with 4-view TTA and Docker support.', html_url: 'https://github.com/Dwipayan13/ai-driven-crop-disease-prediction-system' },
                    { name: 'My-portfolio', language: 'JavaScript / HTML / CSS', description: 'Interactive developer portfolio with 3D Digital Passport and Beyond the Portfolio cinematic experience.', html_url: 'https://github.com/Dwipayan13/My-portfolio' },
                    { name: 'modern-resume-builder', language: 'JavaScript', description: 'Browser-based resume builder with live preview and printable PDF layout.', html_url: 'https://github.com/Dwipayan13/modern-resume-builder' }
                ]
            },
            {
                id: 'ch-09',
                number: '09',
                title: 'THE FUTURE I ENVISION',
                subtitle: 'Ambitions & Direction',
                duration: 18,
                scenePreset: 'horizon',
                narration: 'My journey is far from complete. I want to grow as a software developer, contribute to meaningful technology, work with talented teams, and build solutions that solve real-world problems. Every project, every challenge, and every line of code is another step toward that future.',
                subtitles: [
                    'My journey is far from complete.',
                    'I want to grow as a software developer, contribute to meaningful technology, and work with talented teams.',
                    'Every project, every challenge, and every line of code is another step toward that future.'
                ],
                focusAreas: [
                    'Full Stack Development',
                    'Software Engineering',
                    'Java Development',
                    'Artificial Intelligence',
                    'Machine Learning',
                    'Emerging Technologies'
                ]
            },
            {
                id: 'ch-10',
                number: '10',
                title: "LET'S BUILD THE FUTURE TOGETHER",
                subtitle: 'Connect & Collaborate',
                duration: 20,
                scenePreset: 'finale',
                narration: 'Thank you for exploring my journey. I am always excited to learn, collaborate, and build something meaningful.',
                subtitles: [
                    'Thank you for exploring my journey.',
                    'I am always excited to learn, collaborate, and build something meaningful.'
                ]
            }
        ];

        // Link previous/next references for clean scene management
        chapters.forEach((ch, idx) => {
            ch.index = idx;
            ch.prevId = idx > 0 ? chapters[idx - 1].id : null;
            ch.nextId = idx < chapters.length - 1 ? chapters[idx + 1].id : null;
        });

        return {
            person: {
                name: extracted.name || 'Dwipayan Debnath',
                initials: extracted.initials || 'DD',
                tagline: 'From Curiosity to Creation.',
                profileImg: extracted.profileImg || 'images/profile.jpg',
                location: 'Sonarpur, Kolkata, India'
            },
            contact,
            chapters
        };
    };
})();
