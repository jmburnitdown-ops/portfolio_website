document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Dynamic Navbar Menu Highlighting ---
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    const highlightNavigation = () => {
        let scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 150; // Offset for navbar height
            const sectionId = current.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };

    window.addEventListener('scroll', highlightNavigation);


    // --- 2. Intersection Observer for Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.reveal');

    const revealOptions = {
        threshold: 0.15, // Triggers when 15% of the element is visible
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Stops observing once revealed
            }
        });
    }, revealOptions);

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // --- 3. Animated Job Title Text Switcher ---
    const jobTitles = [
        'Graphic Designer',
        'Digital Visual Artist',
        'Infographic Designer'
    ];
    const jobTitleText = document.querySelector('.job-title-text');
    let jobIndex = 0;

    function updateJobTitle() {
        if (!jobTitleText) return;
        jobIndex = (jobIndex + 1) % jobTitles.length;
        jobTitleText.classList.remove('animate-change');
        void jobTitleText.offsetWidth; // trigger reflow
        jobTitleText.textContent = jobTitles[jobIndex];
        jobTitleText.classList.add('animate-change');
    }

    if (jobTitleText) {
        jobTitleText.textContent = jobTitles[jobIndex];
        jobTitleText.classList.add('animate-change');
        setInterval(updateJobTitle, 2800);
    }

    const lightbox = document.getElementById('image-lightbox');
    const lightboxImage = lightbox?.querySelector('.lightbox-image');
    const closeButton = lightbox?.querySelector('.lightbox-close');
    const galleryCards = document.querySelectorAll('.asset-card');

    const openLightbox = (imageSrc) => {
        if (!lightbox || !lightboxImage || !imageSrc) return;
        lightboxImage.src = imageSrc;
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        if (!lightbox || !lightboxImage) return;
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImage.src = '';
        document.body.style.overflow = '';
    };

    galleryCards.forEach((card) => {
        card.addEventListener('click', () => {
            openLightbox(card.getAttribute('data-image'));
        });
    });

    closeButton?.addEventListener('click', closeLightbox);
    lightbox?.addEventListener('click', (event) => {
        if (event.target === lightbox || event.target.classList.contains('lightbox-backdrop')) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeLightbox();
        }
    });

});

/* Particle network background animation */
(function initParticleBackground(){
    const canvas = document.getElementById('bg-particles');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = 0, height = 0;
    let particles = [];
    const pointer = { x: null, y: null };
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const isSmallScreen = () => window.innerWidth < 900;

    function resize(){
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        // set canvas backing store to DPR but keep CSS size to window size
        const cssW = window.innerWidth;
        const cssH = window.innerHeight;
        canvas.style.width = cssW + 'px';
        canvas.style.height = cssH + 'px';
        canvas.width = Math.floor(cssW * dpr);
        canvas.height = Math.floor(cssH * dpr);
        // set transform so drawing coordinates use CSS pixels
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        width = cssW;
        height = cssH;

        const area = width * height;
        // reduce particle count for performance; smaller screens get fewer
        const maxParticles = isSmallScreen() ? 60 : 100;
        const baseCount = Math.min(maxParticles, Math.max(30, Math.floor(area / 12000)));
        particles = [];
        for(let i=0;i<baseCount;i++){
            particles.push({
                x: Math.random()*width,
                y: Math.random()*height,
                // increase base velocity to make glows move faster (additional 75%)
                vx: (Math.random()-0.5) * 4.725,
                vy: (Math.random()-0.5) * 4.725,
                r: Math.random()*1.6 + 0.6,
                history: []
            });
        }
    }

    function dist(a,b){
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        return Math.sqrt(dx*dx + dy*dy);
    }

    function draw(){
        ctx.clearRect(0,0,width,height);
        // draw sparks: trailing streaks and bright heads
        for(let i=0;i<particles.length;i++){
            const p = particles[i];
            // draw trail segments from history
            const hist = p.history || [];
            // increased glow factor
            const glowFactor = 1.2; // 20% stronger glow
            // adjust trail length and shadow for performance on small screens
            const historyLen = isSmallScreen() ? Math.min(hist.length, 6) : Math.min(hist.length, 10);
            for(let k = 1; k < historyLen; k++){
                const baseAlpha = (k / historyLen) * 0.6; // original alpha base
                const a = Math.min(1, baseAlpha * glowFactor); // boost by 20%
                ctx.save();
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255,100,120,${a})`;
                ctx.lineWidth = Math.max(1, (p.r * (1 - k / historyLen)) * 2.2);
                // reduce shadow blur on small screens
                const segShadow = isSmallScreen() ? 2 * glowFactor : 6 * glowFactor * (k / historyLen + 0.2);
                ctx.shadowColor = `rgba(255,90,120,${Math.min(a*0.85,0.9)})`;
                ctx.shadowBlur = segShadow;
                ctx.moveTo(hist[k-1].x, hist[k-1].y);
                ctx.lineTo(hist[k].x, hist[k].y);
                ctx.stroke();
                ctx.restore();
            }
            // head glow (brighter and softer)
            ctx.save();
            const headGrad = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*8);
            headGrad.addColorStop(0, 'rgba(255,200,210,1)');
            headGrad.addColorStop(0.35, 'rgba(255,140,150,1)');
            headGrad.addColorStop(1, 'rgba(255,60,80,0)');
            ctx.fillStyle = headGrad;
            ctx.shadowColor = 'rgba(255,120,140,0.9)';
            ctx.shadowBlur = isSmallScreen() ? 8 * glowFactor : 14 * glowFactor;
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(1.6, p.r*1.8), 0, Math.PI*2);
            ctx.fill();
            ctx.restore();
        }
    }

    function step(){
        for(let i=0;i<particles.length;i++){
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            // push history for trail effect
            if(!p.history) p.history = [];
            p.history.push({ x: p.x, y: p.y });
            if(p.history.length > 12) p.history.shift();

            // wrap
            if(p.x < -20) p.x = width + 20;
            if(p.x > width + 20) p.x = -20;
            if(p.y < -20) p.y = height + 20;
            if(p.y > height + 20) p.y = -20;

            // slight attraction to pointer
            if(pointer.x !== null){
                const dx = pointer.x - p.x;
                const dy = pointer.y - p.y;
                const d = Math.sqrt(dx*dx + dy*dy);
                if(d < 160){
                    p.vx += (dx / d) * 0.118125; // 75% stronger attraction vs prior
                    p.vy += (dy / d) * 0.118125;
                }
            }
            // dampen velocity (reduced damping for snappier motion)
            p.vx *= 0.98;
            p.vy *= 0.98;
        }

        draw();
        requestAnimationFrame(step);
    }

    window.addEventListener('resize', () => {
        resize();
    });

    window.addEventListener('mousemove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
    });
    window.addEventListener('mouseout', () => { pointer.x = null; pointer.y = null; });

    resize();
    requestAnimationFrame(step);
})();
