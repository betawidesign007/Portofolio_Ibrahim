(function () {
    const STORAGE_KEY = 'ibrahim_portfolio_data_v1';

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getPortfolioData() {
        const fallback = window.DEFAULT_PORTFOLIO_DATA || {};
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return {
                theme: Object.assign({}, fallback.theme, parsed.theme || {}),
                profile: Object.assign({}, fallback.profile, parsed.profile || {}),
                slides: Array.isArray(parsed.slides) ? parsed.slides : (fallback.slides || []),
                experiences: Array.isArray(parsed.experiences) ? parsed.experiences : (fallback.experiences || []),
                educations: Array.isArray(parsed.educations) ? parsed.educations : (fallback.educations || []),
                skills: Array.isArray(parsed.skills) ? parsed.skills : (fallback.skills || []),
                certifications: Array.isArray(parsed.certifications) ? parsed.certifications : (fallback.certifications || []),
                services: Array.isArray(parsed.services) ? parsed.services : (fallback.services || []),
                projects: Array.isArray(parsed.projects) ? parsed.projects : (fallback.projects || []),
                videos: Array.isArray(parsed.videos) ? parsed.videos : (fallback.videos || []),
                testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : (fallback.testimonials || [])
            };
        } catch (err) {
            return fallback;
        }
    }

    function applyTheme(theme) {
        if (!theme) return;
        const root = document.documentElement;
        if (theme.primaryColor) root.style.setProperty('--primary-color', theme.primaryColor);
        if (theme.accentColor) root.style.setProperty('--accent-color', theme.accentColor);
        if (theme.sidebarBg) {
            const sidebar = document.getElementById('left-sidebar');
            if (sidebar) sidebar.style.background = theme.sidebarBg;
        }
        if (theme.headerBg) {
            const header = document.getElementById('site-header');
            if (header) header.style.background = theme.headerBg;
        }
    }

    function renderProfile(profile) {
        const waNum = (profile.whatsappNumber || '6287799107735').replace(/[^0-9]/g, '');
        const brandText = (profile.brandLabel || profile.name || 'IBRAHIM').toUpperCase();

        document.title = `${profile.name || 'Ibrahim'} - Portofolio Digital`;

        const setText = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val || '';
        };
        const setImg = (id, src, alt) => {
            const el = document.getElementById(id);
            if (el) {
                el.src = src || './assets/avatar.jpg';
                el.alt = alt || profile.name || 'Ibrahim';
            }
        };
        const setHref = (id, url) => {
            const el = document.getElementById(id);
            if (el && url) el.href = url;
        };

        setText('header-brand-name', brandText);
        setText('header-status-text', profile.statusText);
        setHref('header-wa-btn', `https://wa.me/${waNum}?text=${encodeURIComponent('Halo ' + (profile.name || 'Ibrahim') + ', saya ingin konsultasi')}`);
        setHref('header-github-btn', profile.githubUrl || 'https://github.com');

        setImg('sidebar-avatar-img', profile.avatarUrl, profile.name);
        setText('sidebar-profile-name', profile.name);
        setText('sidebar-profile-title', profile.title);
        setHref('sidebar-wa-cta', `https://wa.me/${waNum}?text=${encodeURIComponent('Halo ' + (profile.name || 'Ibrahim') + ', saya butuh pembuatan website')}`);

        setText('cv-bio-summary', profile.bioSummary);
        setImg('cv-avatar-img', profile.avatarUrl, profile.name);
        setText('cv-profile-name', profile.name);

        const roleEl = document.getElementById('cv-profile-role');
        if (roleEl) roleEl.innerHTML = `<i class="fa-solid fa-terminal"></i> ${escapeHtml(profile.title)}`;

        const chipsEl = document.getElementById('cv-contact-chips');
        if (chipsEl) {
            chipsEl.innerHTML = `
                <span class="cv-chip"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(profile.location)}</span>
                <span class="cv-chip"><i class="fa-solid fa-envelope"></i> ${escapeHtml(profile.email)}</span>
                <span class="cv-chip"><i class="fa-brands fa-whatsapp"></i> ${escapeHtml(profile.phone)}</span>
                <span class="cv-chip"><i class="fa-solid fa-briefcase"></i> ${escapeHtml(profile.statusText)}</span>
            `;
        }

        const cvDl = document.getElementById('cv-download-btn');
        if (cvDl) cvDl.href = profile.cvDownloadUrl || './assets/CV_Portofolio_Ibrahim.doc';

        const statsEl = document.getElementById('cv-stats-row');
        if (statsEl && Array.isArray(profile.stats)) {
            statsEl.innerHTML = profile.stats.map(s => `
                <div class="cv-stat-card">
                    <div class="cv-stat-icon"><i class="${escapeHtml(s.icon || 'fa-solid fa-star')}"></i></div>
                    <div>
                        <div class="cv-stat-val">${escapeHtml(s.value)}</div>
                        <div class="cv-stat-label">${escapeHtml(s.label)}</div>
                    </div>
                </div>
            `).join('');
        }

        setText('form-owner-name', profile.name);
        setHref('floating-wa-btn', `https://wa.me/${waNum}?text=${encodeURIComponent('Halo ' + (profile.name || 'Ibrahim') + ', saya tertarik dengan jasa website / training')}`);

        // Contact Meta Cards & Map
        const metaEl = document.getElementById('contact-meta-cards');
        if (metaEl) {
            metaEl.innerHTML = `
                <div class="contact-meta-item">
                    <div class="contact-meta-icon"><i class="fa-brands fa-whatsapp"></i></div>
                    <div>
                        <div class="contact-meta-label">WhatsApp / Telp</div>
                        <div class="contact-meta-val">${escapeHtml(profile.phone)}</div>
                    </div>
                </div>
                <div class="contact-meta-item">
                    <div class="contact-meta-icon"><i class="fa-regular fa-envelope"></i></div>
                    <div>
                        <div class="contact-meta-label">Alamat Email</div>
                        <div class="contact-meta-val">${escapeHtml(profile.email)}</div>
                    </div>
                </div>
                <div class="contact-meta-item">
                    <div class="contact-meta-icon"><i class="fa-solid fa-location-dot"></i></div>
                    <div>
                        <div class="contact-meta-label">Wilayah Operasional</div>
                        <div class="contact-meta-val">${escapeHtml(profile.location)}</div>
                    </div>
                </div>
                <div class="contact-meta-item">
                    <div class="contact-meta-icon"><i class="fa-solid fa-clock"></i></div>
                    <div>
                        <div class="contact-meta-label">Jam Konsultasi</div>
                        <div class="contact-meta-val">${escapeHtml(profile.workingHours)}</div>
                    </div>
                </div>
            `;
        }

        const mapEl = document.getElementById('contact-map-iframe');
        if (mapEl && profile.mapsEmbedUrl) mapEl.src = profile.mapsEmbedUrl;

        // Footer
        setText('footer-brand-name', brandText);
        setText('footer-brand-desc', profile.footerAbout);
        setText('footer-copyright', `© 2026 ${profile.copyrightText || 'Ibrahim Digital Portfolio.'}`);

        const socialEl = document.getElementById('footer-social-row');
        if (socialEl) {
            const socials = [
                { url: profile.githubUrl, cls: 'github', icon: 'fa-brands fa-github', title: 'GitHub' },
                { url: profile.linkedinUrl, cls: 'linkedin', icon: 'fa-brands fa-linkedin-in', title: 'LinkedIn' },
                { url: profile.instagramUrl, cls: 'instagram', icon: 'fa-brands fa-instagram', title: 'Instagram' },
                { url: profile.youtubeUrl, cls: 'youtube', icon: 'fa-brands fa-youtube', title: 'YouTube' },
                { url: `https://wa.me/${waNum}`, cls: 'whatsapp', icon: 'fa-brands fa-whatsapp', title: 'WhatsApp' }
            ].filter(s => s.url);

            socialEl.innerHTML = socials.map(s => `
                <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn ${s.cls}" title="${s.title}">
                    <i class="${s.icon}"></i>
                </a>
            `).join('');
        }

        const footerContactEl = document.getElementById('footer-contact-list');
        if (footerContactEl) {
            footerContactEl.innerHTML = `
                <li><a href="mailto:${escapeHtml(profile.email)}"><i class="fa-regular fa-envelope"></i> ${escapeHtml(profile.email)}</a></li>
                <li><a href="https://wa.me/${waNum}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-whatsapp"></i> ${escapeHtml(profile.phone)}</a></li>
                <li><a href="#kontak-section"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(profile.location)}</a></li>
                <li style="margin-top: 6px;">
                    <a href="${escapeHtml(profile.cvDownloadUrl || './assets/CV_Portofolio_Ibrahim.doc')}" download style="color: #93c5fd;">
                        <i class="fa-solid fa-file-word"></i> Unduh CV Resmi (.doc)
                    </a>
                </li>
                <li style="margin-top: 6px;">
                    <a href="./cms.html" style="color: #fbbf24; font-weight: 600;">
                        <i class="fa-solid fa-sliders"></i> Panel CMS Pemilik
                    </a>
                </li>
            `;
        }
    }

    function renderSlides(slides) {
        const container = document.getElementById('carousel-slides-container');
        const dotsEl = document.getElementById('carousel-dots-container');
        if (!container || !dotsEl) return;

        if (!slides.length) {
            container.innerHTML = `
                <div class="carousel-slide slide-bg-1 active" data-index="0">
                    <div class="slide-content-grid">
                        <div class="slide-text-col">
                            <h1 class="slide-title">Portofolio Digital</h1>
                            <p class="slide-desc">Tambahkan slide banner melalui Panel CMS.</p>
                        </div>
                    </div>
                </div>`;
            dotsEl.innerHTML = '';
            return;
        }

        container.innerHTML = slides.map((slide, idx) => `
            <div class="carousel-slide ${escapeHtml(slide.bgGradient || 'slide-bg-1')} ${idx === 0 ? 'active' : ''}" data-index="${idx}">
                <div class="slide-content-grid">
                    <div class="slide-text-col">
                        <span class="slide-badge-pill">
                            <i class="fa-solid fa-code"></i> ${escapeHtml(slide.badgeText)}
                        </span>
                        <h1 class="slide-title">
                            ${escapeHtml(slide.title)}
                            ${slide.highlightText ? `<span class="highlight-gradient">${escapeHtml(slide.highlightText)}</span>` : ''}
                        </h1>
                        <p class="slide-desc">${escapeHtml(slide.description)}</p>
                        <div class="slide-cta-group">
                            ${slide.button1Text ? `<a href="${escapeHtml(slide.button1Url || '#cv-section')}" class="btn-carousel-primary"><i class="fa-solid fa-arrow-right"></i> ${escapeHtml(slide.button1Text)}</a>` : ''}
                            ${slide.button2Text ? `<a href="${escapeHtml(slide.button2Url || '#layanan-section')}" class="btn-carousel-secondary"><i class="fa-solid fa-info-circle"></i> ${escapeHtml(slide.button2Text)}</a>` : ''}
                        </div>
                    </div>
                    <div class="slide-graphic-col">
                        <div class="graphic-card-mockup">
                            <div class="mockup-header-dots">
                                <span class="mockup-dot red"></span>
                                <span class="mockup-dot yellow"></span>
                                <span class="mockup-dot green"></span>
                            </div>
                            <i class="${escapeHtml(slide.mockupIcon || 'fa-solid fa-laptop-code')} mockup-icon-glow"></i>
                            <h4 style="color: #ffffff; font-size: 1.1rem; font-weight: 700; margin-bottom: 6px;">${escapeHtml(slide.mockupTitle)}</h4>
                            <p style="color: #94a3b8; font-size: 0.82rem;">${escapeHtml(slide.mockupDesc)}</p>
                            <div class="mockup-stats-grid">
                                <div class="mockup-stat-item">
                                    <div class="mockup-stat-num">${escapeHtml(slide.mockupStat1Val)}</div>
                                    <div class="mockup-stat-label">${escapeHtml(slide.mockupStat1Label)}</div>
                                </div>
                                <div class="mockup-stat-item">
                                    <div class="mockup-stat-num">${escapeHtml(slide.mockupStat2Val)}</div>
                                    <div class="mockup-stat-label">${escapeHtml(slide.mockupStat2Label)}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        dotsEl.innerHTML = slides.map((_, idx) => `
            <span class="indicator-dot ${idx === 0 ? 'active' : ''}" data-target="${idx}"></span>
        `).join('');
    }

    function renderCVSections(data) {
        const expEl = document.getElementById('cv-experiences-list');
        if (expEl) {
            expEl.innerHTML = data.experiences.map(exp => `
                <div class="timeline-item">
                    <span class="timeline-dot"></span>
                    <span class="timeline-year-tag">${escapeHtml(exp.period)}</span>
                    <h4 class="timeline-role">${escapeHtml(exp.role)}</h4>
                    <div class="timeline-company">${escapeHtml(exp.company)}</div>
                    <p class="timeline-desc">${escapeHtml(exp.description)}</p>
                </div>
            `).join('') || '<p style="color:#64748b;">Belum ada pengalaman kerja.</p>';
        }

        const eduEl = document.getElementById('cv-educations-list');
        if (eduEl) {
            eduEl.innerHTML = data.educations.map(edu => `
                <div class="cert-card">
                    <i class="${escapeHtml(edu.icon || 'fa-solid fa-university')} cert-icon" style="color: #2563eb;"></i>
                    <div>
                        <div class="cert-title">${escapeHtml(edu.degree)}</div>
                        <div class="cert-issuer">${escapeHtml(edu.institution)}${edu.yearGraduated ? ' • ' + escapeHtml(edu.yearGraduated) : ''}</div>
                    </div>
                </div>
            `).join('') || '<p style="color:#64748b;">Belum ada riwayat pendidikan.</p>';
        }

        const skillEl = document.getElementById('cv-skills-list');
        if (skillEl) {
            skillEl.innerHTML = data.skills.map(sk => `
                <div class="skill-group">
                    <div class="skill-header">
                        <span><i class="${escapeHtml(sk.icon || 'fa-solid fa-code')}" style="margin-right: 4px;"></i> ${escapeHtml(sk.name)}</span>
                        <span>${Number(sk.percentage) || 0}%</span>
                    </div>
                    <div class="skill-progress-bar">
                        <div class="skill-progress-fill" style="width: ${Math.min(100, Math.max(0, Number(sk.percentage) || 0))}%;"></div>
                    </div>
                </div>
            `).join('') || '<p style="color:#64748b;">Belum ada skill.</p>';
        }

        const certEl = document.getElementById('cv-certifications-list');
        if (certEl) {
            certEl.innerHTML = data.certifications.map(c => `
                <div class="cert-card">
                    <i class="${escapeHtml(c.icon || 'fa-solid fa-award')} cert-icon" style="color: ${escapeHtml(c.iconColor || '#f59e0b')};"></i>
                    <div>
                        <div class="cert-title">${escapeHtml(c.title)}</div>
                        <div class="cert-issuer">${escapeHtml(c.issuer)}${c.year ? ' • ' + escapeHtml(c.year) : ''}</div>
                    </div>
                </div>
            `).join('') || '<p style="color:#64748b;">Belum ada sertifikasi.</p>';
        }
    }

    function renderServices(services, profile) {
        const grid = document.getElementById('servicesGrid');
        const footerList = document.getElementById('footer-services-list');
        const waNum = (profile.whatsappNumber || '6287799107735').replace(/[^0-9]/g, '');

        if (grid) {
            grid.innerHTML = services.map(srv => {
                const isGold = ['populer', 'best seller', 'vip'].includes((srv.badge || '').toLowerCase());
                const features = Array.isArray(srv.features) ? srv.features : [];
                return `
                    <div class="service-item-card ${srv.category === 'training' ? 'is-training' : ''}" data-category="${escapeHtml(srv.category || 'website')}">
                        <div>
                            <div class="service-card-top">
                                <div class="service-icon-box"><i class="${escapeHtml(srv.icon || 'fa-solid fa-code')}"></i></div>
                                ${srv.badge ? `<span class="service-badge ${isGold ? 'gold' : ''}">${escapeHtml(srv.badge)}</span>` : ''}
                            </div>
                            <h3 class="service-card-title">${escapeHtml(srv.title)}</h3>
                            <p class="service-card-desc">${escapeHtml(srv.shortDesc)}</p>
                            <ul class="service-features-list">
                                ${features.map(f => `<li class="service-feature-item"><i class="fa-solid fa-circle-check"></i><span>${escapeHtml(f)}</span></li>`).join('')}
                            </ul>
                        </div>
                        <div class="service-card-footer">
                            <div class="service-price-block">
                                <span class="price-subtext">Investasi / Tarif</span>
                                <span class="service-price-val">${escapeHtml(srv.price || 'Hubungi Kami')}</span>
                            </div>
                            <a href="https://wa.me/${waNum}?text=${encodeURIComponent('Halo ' + (profile.name || 'Ibrahim') + ', saya berminat dengan layanan: ' + srv.title)}" target="_blank" rel="noopener noreferrer" class="btn-service-action">
                                <i class="fa-brands fa-whatsapp"></i> Pesan / Konsultasi
                            </a>
                        </div>
                    </div>
                `;
            }).join('');
        }

        if (footerList) {
            footerList.innerHTML = services.slice(0, 6).map(srv => `
                <li><a href="#layanan-section"><i class="fa-solid fa-angle-right"></i> ${escapeHtml(srv.title)}</a></li>
            `).join('');
        }
    }

    function renderProjects(projects) {
        const grid = document.getElementById('projects-grid');
        if (!grid) return;

        grid.innerHTML = projects.map(p => {
            const techs = (p.techStack || '').split(',').map(t => t.trim()).filter(Boolean);
            return `
                <div class="doc-card">
                    <div class="doc-card-thumb-wrap">
                        <img src="${escapeHtml(p.imageUrl || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80')}" alt="${escapeHtml(p.title)}" class="doc-card-thumb" loading="lazy">
                        <span class="doc-card-category-badge">${escapeHtml(p.category)}</span>
                        ${p.client ? `<span class="doc-card-client-tag"><i class="fa-solid fa-user-check"></i> ${escapeHtml(p.client)}</span>` : ''}
                    </div>
                    <div class="doc-card-body">
                        <h3 class="doc-card-title">${escapeHtml(p.title)}</h3>
                        <p class="doc-card-desc">${escapeHtml(p.description)}</p>
                        <div class="doc-tech-stack-row">
                            ${techs.map(t => `<span class="doc-tech-pill">${escapeHtml(t)}</span>`).join('')}
                        </div>
                        <div class="doc-card-actions">
                            ${p.demoUrl ? `<a href="${escapeHtml(p.demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-doc-demo"><i class="fa-solid fa-arrow-up-right-from-square"></i> Demo Live</a>` : ''}
                            ${p.githubUrl ? `<a href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn-doc-github"><i class="fa-brands fa-github"></i> Source Code</a>` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderVideos(videos, profile) {
        const grid = document.getElementById('videos-grid');
        if (!grid) return;

        grid.innerHTML = videos.map(v => `
            <div class="video-item-card">
                <div class="video-player-wrapper">
                    <iframe src="${escapeHtml(v.videoUrl)}" title="${escapeHtml(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
                    ${v.category ? `<span class="video-category-tag"><i class="fa-solid fa-tag"></i> ${escapeHtml(v.category)}</span>` : ''}
                    ${v.duration ? `<span class="video-duration-badge"><i class="fa-solid fa-clock"></i> ${escapeHtml(v.duration)}</span>` : ''}
                </div>
                <div class="video-card-body">
                    <h3 class="video-card-title">${escapeHtml(v.title)}</h3>
                    <p class="video-card-desc">${escapeHtml(v.description)}</p>
                    <div class="video-card-footer">
                        <div class="video-badge-author">
                            <img src="${escapeHtml(profile.avatarUrl || './assets/avatar.jpg')}" alt="${escapeHtml(profile.name)}">
                            <span>Oleh ${escapeHtml(profile.name)}</span>
                        </div>
                        <a href="${escapeHtml(v.channelUrl || profile.youtubeUrl || '#video-section')}" target="_blank" rel="noopener noreferrer" class="btn-video-watch">
                            <i class="fa-brands fa-youtube" style="color: #ef4444;"></i> Buka Channel
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function renderTestimonials(testimonials) {
        const grid = document.getElementById('testimonials-grid');
        if (!grid) return;

        grid.innerHTML = testimonials.map(t => {
            const rating = Math.min(5, Math.max(1, Number(t.rating) || 5));
            const stars = Array.from({ length: 5 }, (_, i) =>
                i < rating
                    ? '<i class="fa-solid fa-star"></i>'
                    : '<i class="fa-regular fa-star" style="color:#cbd5e1;"></i>'
            ).join('');
            return `
                <div class="testi-card">
                    <i class="fa-solid fa-quote-right testi-quote-watermark"></i>
                    <div>
                        <div class="testi-rating-stars">${stars}</div>
                        <p class="testi-quote-text">"${escapeHtml(t.content)}"</p>
                    </div>
                    <div class="testi-client-profile">
                        <img src="${escapeHtml(t.avatarUrl || './assets/avatar.jpg')}" alt="${escapeHtml(t.name)}" class="testi-avatar-img">
                        <div>
                            <h4 class="testi-client-name">${escapeHtml(t.name)}</h4>
                            <div class="testi-client-role">${escapeHtml(t.role)}${t.company ? ' • ' + escapeHtml(t.company) : ''}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function initInteractions(profile) {
        // 1. Mobile Sidebar Toggle
        const toggleBtn = document.getElementById('sidebar-toggle-btn');
        const sidebar = document.getElementById('left-sidebar');
        if (toggleBtn && sidebar) {
            toggleBtn.addEventListener('click', () => sidebar.classList.toggle('show-sidebar'));
            document.addEventListener('click', e => {
                if (window.innerWidth <= 992 && !sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
                    sidebar.classList.remove('show-sidebar');
                }
            });
        }

        // 2. Active Sidebar Link
        const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
        document.querySelectorAll('.sidebar-menu .menu-item a[href^="#"]').forEach(link => {
            link.addEventListener('click', function () {
                menuItems.forEach(i => i.classList.remove('active'));
                this.parentElement.classList.add('active');
                if (window.innerWidth <= 992 && sidebar) sidebar.classList.remove('show-sidebar');
            });
        });

        // 3. Carousel
        const slides = document.querySelectorAll('.carousel-slide');
        const dots = document.querySelectorAll('.indicator-dot');
        const prevBtn = document.getElementById('carousel-prev-btn');
        const nextBtn = document.getElementById('carousel-next-btn');
        const wrapper = document.getElementById('carousel-banner-wrapper');
        let currentSlide = 0;
        let slideTimer = null;

        if (slides.length > 1) {
            const showSlide = idx => {
                slides.forEach(s => s.classList.remove('active'));
                dots.forEach(d => d.classList.remove('active'));
                currentSlide = (idx + slides.length) % slides.length;
                slides[currentSlide].classList.add('active');
                if (dots[currentSlide]) dots[currentSlide].classList.add('active');
            };
            const startAuto = () => {
                if (!slideTimer) slideTimer = setInterval(() => showSlide(currentSlide + 1), 5500);
            };
            const stopAuto = () => {
                if (slideTimer) { clearInterval(slideTimer); slideTimer = null; }
            };
            if (nextBtn) nextBtn.addEventListener('click', () => { showSlide(currentSlide + 1); stopAuto(); startAuto(); });
            if (prevBtn) prevBtn.addEventListener('click', () => { showSlide(currentSlide - 1); stopAuto(); startAuto(); });
            dots.forEach(dot => dot.addEventListener('click', function () {
                showSlide(parseInt(this.getAttribute('data-target'), 10));
                stopAuto();
                startAuto();
            }));
            if (wrapper) {
                wrapper.addEventListener('mouseenter', stopAuto);
                wrapper.addEventListener('mouseleave', startAuto);
            }
            startAuto();
        } else {
            if (prevBtn) prevBtn.style.display = 'none';
            if (nextBtn) nextBtn.style.display = 'none';
        }

        // 4. Service Filter
        const filterBtns = document.querySelectorAll('.service-tab-btn');
        const serviceCards = document.querySelectorAll('.service-item-card');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const val = this.getAttribute('data-filter');
                serviceCards.forEach(card => {
                    card.style.display = (val === 'all' || card.getAttribute('data-category') === val) ? 'flex' : 'none';
                });
            });
        });

        // 5. WhatsApp Contact Form
        const contactForm = document.getElementById('static-contact-form');
        const alertEl = document.getElementById('form-success-alert');
        if (contactForm) {
            contactForm.addEventListener('submit', function (e) {
                e.preventDefault();
                const nama = document.getElementById('contact-name').value.trim();
                const email = document.getElementById('contact-email').value.trim();
                const telepon = document.getElementById('contact-phone').value.trim();
                const layanan = document.getElementById('contact-service').value;
                const pesan = document.getElementById('contact-message').value.trim();
                if (!nama || !email || !pesan) return;

                const waNum = (profile.whatsappNumber || '6287799107735').replace(/[^0-9]/g, '');
                const waText = `Halo ${profile.name || 'Ibrahim'}, saya ${nama} (${email}${telepon ? ', ' + telepon : ''}).\nLayanan: ${layanan}\n\nPesan:\n${pesan}`;
                window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`, '_blank', 'noopener,noreferrer');

                if (alertEl) {
                    alertEl.style.display = 'flex';
                    setTimeout(() => { alertEl.style.display = 'none'; }, 6000);
                }
                contactForm.reset();
            });
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        const data = getPortfolioData();
        applyTheme(data.theme);
        renderProfile(data.profile);
        renderSlides(data.slides);
        renderCVSections(data);
        renderServices(data.services, data.profile);
        renderProjects(data.projects);
        renderVideos(data.videos, data.profile);
        renderTestimonials(data.testimonials);
        initInteractions(data.profile);
    });
})();
