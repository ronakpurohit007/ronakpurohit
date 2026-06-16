// ============================================
// 🎨 MAIN.JS — Premium Interactions & Animations
// Optimized for buttery smooth scrolling
// ============================================

document.addEventListener('DOMContentLoaded', () => {

    // ─── Loading Screen ───
    const loader = document.getElementById('loader');
    let loaderHidden = false;
    const hideLoaderAndAnimate = () => {
        if (loaderHidden) return;
        loaderHidden = true;
        loader.classList.add('hidden');
        setTimeout(startHeroAnimations, 400);
    };

    window.addEventListener('load', () => {
        setTimeout(hideLoaderAndAnimate, 1000);
    });
    setTimeout(hideLoaderAndAnimate, 2500);

    // ─── GSAP Setup ───
    gsap.registerPlugin(ScrollTrigger);

    // ─── Custom Cursor (only on desktop) ───
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');

    if (cursorDot && cursorOutline && window.innerWidth > 992) {
        let cursorX = 0, cursorY = 0;
        let outlineX = 0, outlineY = 0;

        document.addEventListener('mousemove', (e) => {
            cursorX = e.clientX;
            cursorY = e.clientY;
        }, { passive: true });

        function animateCursor() {
            outlineX += (cursorX - outlineX) * 0.12;
            outlineY += (cursorY - outlineY) * 0.12;
            cursorDot.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
            cursorOutline.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0) translate(-50%, -50%)`;
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Hover effect on interactive elements
        const hoverTargets = document.querySelectorAll('a, button, .glass-card, .skill-tag, .icon-link, .social-icon, input, textarea');
        hoverTargets.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorDot.classList.add('hovered');
                cursorOutline.classList.add('hovered');
            });
            el.addEventListener('mouseleave', () => {
                cursorDot.classList.remove('hovered');
                cursorOutline.classList.remove('hovered');
            });
        });
    }

    // ─── Theme Toggle ───
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const themeIcon = themeToggleBtn.querySelector('i');

    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);

        window.dispatchEvent(new CustomEvent('themeChanged', { detail: newTheme }));
    });

    function updateThemeIcon(theme) {
        themeIcon.className = theme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    }

    // ─── Mobile Navigation ───
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');
    const navLinkItems = document.querySelectorAll('.nav-link');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    navLinkItems.forEach(item => {
        item.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // ─── Single Scroll Handler (RAF throttled) ───
    const navbar = document.getElementById('navbar');
    const progressBar = document.getElementById('nav-progress-bar');
    const backToTopBtn = document.getElementById('back-to-top');

    // Use IntersectionObserver for active nav tracking (zero scroll cost)
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinkItems.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('data-section') === id);
                });
            }
        });
    }, { rootMargin: '-20% 0px -70% 0px' });

    document.querySelectorAll('section[id]').forEach(sec => navObserver.observe(sec));

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(() => {
                const scrollY = window.scrollY;

                // Navbar
                navbar.classList.toggle('scrolled', scrollY > 50);

                // Progress bar
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                if (docHeight > 0) {
                    progressBar.style.width = ((scrollY / docHeight) * 100) + '%';
                }

                // Back to top
                const visible = scrollY > 500;
                backToTopBtn.style.opacity = visible ? '1' : '0';
                backToTopBtn.style.pointerEvents = visible ? 'auto' : 'none';

                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });

    // ─── Scroll Animations (simple, play once) ───
    const revealElements = document.querySelectorAll('.gs-reveal');
    revealElements.forEach(element => {
        gsap.fromTo(element,
            { y: 40, opacity: 0 },
            {
                y: 0, opacity: 1,
                duration: 0.7,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: element,
                    start: 'top 90%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // ─── Hero text animation ───
    function startHeroAnimations() {
        const tl = gsap.timeline();
        tl.fromTo('.hero-badge', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 })
          .fromTo('.greeting', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5 }, '-=0.2')
          .fromTo('.name-line:first-child', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.2')
          .fromTo('.name-line:last-child', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
          .fromTo('.tagline', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.2')
          .fromTo('.cta-buttons', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.2')
          .fromTo('.scroll-indicator', { opacity: 0 }, { opacity: 1, duration: 0.4 }, '-=0.1')
          .fromTo('.hero-visual', { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1, ease: 'power3.out' }, '-=1.5');
    }

    // ─── Number Counter Animation ───
    const counters = document.querySelectorAll('.counter');
    let hasCounted = false;

    ScrollTrigger.create({
        trigger: '.about-stats-grid',
        start: 'top 85%',
        once: true,
        onEnter: () => {
            if (!hasCounted) {
                counters.forEach(counter => {
                    const target = parseFloat(counter.getAttribute('data-target'));
                    const duration = 2000;
                    const increment = target / (duration / 16);
                    let currentCount = 0;
                    const updateCounter = () => {
                        currentCount += increment;
                        if (currentCount < target) {
                            counter.innerText = target % 1 === 0 ? Math.ceil(currentCount) : currentCount.toFixed(1);
                            requestAnimationFrame(updateCounter);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    updateCounter();
                });
                hasCounted = true;
            }
        }
    });

    // ─── Skill Tags (play once, no reverse) ───
    gsap.utils.toArray('.skill-category').forEach(category => {
        const tags = category.querySelectorAll('.skill-tag');
        gsap.fromTo(tags,
            { opacity: 0, y: 15 },
            {
                opacity: 1, y: 0,
                duration: 0.4,
                stagger: 0.05,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: category,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // ─── Timeline Items (play once) ───
    gsap.utils.toArray('.timeline-item').forEach((item, i) => {
        gsap.fromTo(item,
            { opacity: 0, x: -30 },
            {
                opacity: 1, x: 0,
                duration: 0.6,
                delay: i * 0.1,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: item,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // ─── Project Cards (play once) ───
    gsap.utils.toArray('.project-card').forEach((card, i) => {
        gsap.fromTo(card,
            { opacity: 0, y: 50 },
            {
                opacity: 1, y: 0,
                duration: 0.7,
                delay: i * 0.1,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: card,
                    start: 'top 90%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // ─── Stat Items (play once) ───
    gsap.utils.toArray('.about-stats-grid .stat-item').forEach((item, i) => {
        gsap.fromTo(item,
            { opacity: 0, y: 20 },
            {
                opacity: 1, y: 0,
                duration: 0.5,
                delay: i * 0.08,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: '.about-stats-grid',
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // ─── 3D Tilt Effect (desktop only) ───
    if (window.innerWidth > 992) {
        const tiltCards = document.querySelectorAll('.tilt-card');
        tiltCards.forEach(card => {
            let rect;
            card.addEventListener('mouseenter', () => { rect = card.getBoundingClientRect(); });
            card.addEventListener('mousemove', (e) => {
                if (!rect) rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -4;
                const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 4;
                card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.01)`;
            }, { passive: true });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
            });
        });

        // ─── Phone Parallax ───
        const phoneWrapper = document.getElementById('phone-3d');
        if (phoneWrapper) {
            const xTo = gsap.quickTo(phoneWrapper, "rotateY", { duration: 0.8, ease: "power2.out" });
            const yTo = gsap.quickTo(phoneWrapper, "rotateX", { duration: 0.8, ease: "power2.out" });

            document.addEventListener('mousemove', (e) => {
                xTo(-(window.innerWidth / 2 - e.clientX) / 40);
                yTo((window.innerHeight / 2 - e.clientY) / 40);
            }, { passive: true });
        }

        // ─── Magnetic Buttons ───
        document.querySelectorAll('.magnetic-btn').forEach(btn => {
            const xTo = gsap.quickTo(btn, "x", { duration: 0.3, ease: "power2.out" });
            const yTo = gsap.quickTo(btn, "y", { duration: 0.3, ease: "power2.out" });
            let rect;
            btn.addEventListener('mouseenter', () => { rect = btn.getBoundingClientRect(); });
            btn.addEventListener('mousemove', (e) => {
                if (!rect) rect = btn.getBoundingClientRect();
                xTo((e.clientX - rect.left - rect.width / 2) * 0.25);
                yTo((e.clientY - rect.top - rect.height / 2) * 0.25);
            }, { passive: true });
            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
            });
        });
    }

    // ─── Back to Top ───
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ─── Smooth Scroll for Anchor Links ───
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                const top = target.getBoundingClientRect().top + window.scrollY - 80;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ─── Contact Form Web3Forms API ───
    const form = document.getElementById('contact-form');
    if (form) {
        const submitBtn = form.querySelector('button[type="submit"]');
        const btnText = submitBtn.querySelector('.btn-text');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = new FormData(form);
            formData.append("access_key", "614ead78-e74c-478c-96a4-170fa95b14bc");

            const originalText = btnText.textContent;

            btnText.textContent = "Sending...";
            submitBtn.disabled = true;

            try {
                const response = await fetch("https://api.web3forms.com/submit", {
                    method: "POST",
                    body: formData
                });

                const data = await response.json();

                if (response.ok) {
                    alert("Success! Your message has been sent.");
                    form.reset();
                } else {
                    alert("Error: " + data.message);
                }

            } catch (error) {
                alert("Something went wrong. Please try again.");
            } finally {
                btnText.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

});
