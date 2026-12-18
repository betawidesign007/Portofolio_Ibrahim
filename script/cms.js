(function () {
    const STORAGE_KEY = 'ibrahim_portfolio_data_v1';
    const PASS_HASH_KEY = 'ibrahim_cms_password_hash_v1';
    const DEFAULT_PASSWORD_HASH = '3c885c816d1db1b2a00e6f3f9ce4d903974c9f0c7eda3c2a5731effc60a0ee7d';
    const AUTH_KEY = 'ibrahim_cms_unlocked_v1';
    const GH_CFG_KEY = 'ibrahim_cms_gh_cfg_v1';

    let state = null;

    function cloneDefault() {
        return JSON.parse(JSON.stringify(window.DEFAULT_PORTFOLIO_DATA || {}));
    }

    function loadState() {
        const fallback = cloneDefault();
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return {
                theme: Object.assign({}, fallback.theme, parsed.theme || {}),
                profile: Object.assign({}, fallback.profile, parsed.profile || {}),
                slides: Array.isArray(parsed.slides) ? parsed.slides : fallback.slides,
                experiences: Array.isArray(parsed.experiences) ? parsed.experiences : fallback.experiences,
                educations: Array.isArray(parsed.educations) ? parsed.educations : fallback.educations,
                skills: Array.isArray(parsed.skills) ? parsed.skills : fallback.skills,
                certifications: Array.isArray(parsed.certifications) ? parsed.certifications : fallback.certifications,
                services: Array.isArray(parsed.services) ? parsed.services : fallback.services,
                projects: Array.isArray(parsed.projects) ? parsed.projects : fallback.projects,
                videos: Array.isArray(parsed.videos) ? parsed.videos : fallback.videos,
                testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : fallback.testimonials
            };
        } catch (err) {
            return fallback;
        }
    }

    function showToast(msg) {
        const toast = document.getElementById('cms-toast');
        const text = document.getElementById('cms-toast-text');
        if (!toast || !text) return;
        text.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3200);
    }

    function esc(val) {
        if (val === null || val === undefined) return '';
        return String(val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function compressImageFile(file, maxW, callback) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const scale = Math.min(1, maxW / img.width);
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                callback(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    function normalizeYoutubeEmbed(url) {
        if (!url) return '';
        const trimmed = url.trim();
        if (trimmed.includes('youtube.com/embed/')) return trimmed;
        const watchMatch = trimmed.match(/[?&]v=([^&]+)/);
        if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
        const shortMatch = trimmed.match(/youtu\.be\/([^?&]+)/);
        if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
        return trimmed;
    }

    async function sha256Hex(text) {
        const encoded = new TextEncoder().encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
        return Array.from(new Uint8Array(hashBuffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    // Auth / Lock Screen
    function initAuth() {
        const overlay = document.getElementById('cms-lock-overlay');
        const form = document.getElementById('cms-login-form');
        const passInput = document.getElementById('cms-password-input');
        const errEl = document.getElementById('cms-login-error');
        const logoutBtn = document.getElementById('cms-logout-btn');

        if (sessionStorage.getItem(AUTH_KEY) === '1' && overlay) {
            overlay.style.display = 'none';
        }

        if (form) {
            form.addEventListener('submit', async function (e) {
                e.preventDefault();
                const expectedHash = localStorage.getItem(PASS_HASH_KEY) || DEFAULT_PASSWORD_HASH;
                const inputHash = await sha256Hex(passInput.value);
                if (inputHash === expectedHash) {
                    sessionStorage.setItem(AUTH_KEY, '1');
                    overlay.style.display = 'none';
                    errEl.style.display = 'none';
                    passInput.value = '';
                } else {
                    errEl.style.display = 'block';
                }
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', function () {
                sessionStorage.removeItem(AUTH_KEY);
                overlay.style.display = 'flex';
            });
        }

        const changePassBtn = document.getElementById('btn-change-password');
        if (changePassBtn) {
            changePassBtn.addEventListener('click', async function () {
                const newPass = document.getElementById('cms-new-password').value.trim();
                if (newPass.length < 4) {
                    showToast('Password minimal 4 karakter.');
                    return;
                }
                const newHash = await sha256Hex(newPass);
                localStorage.setItem(PASS_HASH_KEY, newHash);
                document.getElementById('cms-new-password').value = '';
                showToast('Password CMS berhasil diperbarui!');
            });
        }
    }

    // Navigation Tabs
    function initTabs() {
        const btns = document.querySelectorAll('.cms-nav-btn');
        const panels = document.querySelectorAll('.cms-tab-panel');
        btns.forEach(btn => {
            btn.addEventListener('click', function () {
                btns.forEach(b => b.classList.remove('active'));
                panels.forEach(p => p.classList.remove('active'));
                this.classList.add('active');
                const target = document.getElementById(this.getAttribute('data-tab'));
                if (target) target.classList.add('active');
            });
        });
    }

    // Populate static fields (Theme + Profile)
    function bindThemeAndProfile() {
        const t = state.theme;
        document.getElementById('theme-primary').value = t.primaryColor || '#2563eb';
        document.getElementById('theme-accent').value = t.accentColor || '#0284c7';
        document.getElementById('theme-sidebar').value = t.sidebarBg || '#0f172a';
        document.getElementById('theme-header').value = t.headerBg || '#0f172a';

        document.getElementById('btn-reset-theme').onclick = () => {
            state.theme = Object.assign({}, cloneDefault().theme);
            bindThemeAndProfile();
            showToast('Warna tema dikembalikan ke default.');
        };

        const p = state.profile;
        document.getElementById('prof-name').value = p.name || '';
        document.getElementById('prof-brand').value = p.brandLabel || '';
        document.getElementById('prof-title').value = p.title || '';
        document.getElementById('prof-status').value = p.statusText || '';
        document.getElementById('prof-avatar-url').value = p.avatarUrl || '';
        document.getElementById('prof-avatar-preview').src = p.avatarUrl || './assets/avatar.jpg';
        document.getElementById('prof-bio').value = p.bioSummary || '';
        document.getElementById('prof-footer-about').value = p.footerAbout || '';
        document.getElementById('prof-cv-url').value = p.cvDownloadUrl || '';
        document.getElementById('prof-copyright').value = p.copyrightText || '';
        document.getElementById('prof-email').value = p.email || '';
        document.getElementById('prof-phone').value = p.phone || '';
        document.getElementById('prof-wa').value = p.whatsappNumber || '';
        document.getElementById('prof-location').value = p.location || '';
        document.getElementById('prof-hours').value = p.workingHours || '';
        document.getElementById('prof-github').value = p.githubUrl || '';
        document.getElementById('prof-linkedin').value = p.linkedinUrl || '';
        document.getElementById('prof-instagram').value = p.instagramUrl || '';
        document.getElementById('prof-youtube').value = p.youtubeUrl || '';
        document.getElementById('prof-maps').value = p.mapsEmbedUrl || '';

        const avatarUrlInput = document.getElementById('prof-avatar-url');
        avatarUrlInput.oninput = () => {
            document.getElementById('prof-avatar-preview').src = avatarUrlInput.value || './assets/avatar.jpg';
        };

        const avatarFileInput = document.getElementById('prof-avatar-file');
        avatarFileInput.onchange = function () {
            if (this.files && this.files[0]) {
                compressImageFile(this.files[0], 450, dataUrl => {
                    avatarUrlInput.value = dataUrl;
                    document.getElementById('prof-avatar-preview').src = dataUrl;
                    showToast('Foto profil berhasil dimuat!');
                });
            }
        };

        renderStatsEditor();
    }

    function collectThemeAndProfile() {
        state.theme = {
            primaryColor: document.getElementById('theme-primary').value,
            accentColor: document.getElementById('theme-accent').value,
            sidebarBg: document.getElementById('theme-sidebar').value,
            headerBg: document.getElementById('theme-header').value
        };

        state.profile.name = document.getElementById('prof-name').value.trim();
        state.profile.brandLabel = document.getElementById('prof-brand').value.trim();
        state.profile.title = document.getElementById('prof-title').value.trim();
        state.profile.statusText = document.getElementById('prof-status').value.trim();
        state.profile.avatarUrl = document.getElementById('prof-avatar-url').value.trim();
        state.profile.bioSummary = document.getElementById('prof-bio').value.trim();
        state.profile.footerAbout = document.getElementById('prof-footer-about').value.trim();
        state.profile.cvDownloadUrl = document.getElementById('prof-cv-url').value.trim();
        state.profile.copyrightText = document.getElementById('prof-copyright').value.trim();
        state.profile.email = document.getElementById('prof-email').value.trim();
        state.profile.phone = document.getElementById('prof-phone').value.trim();
        state.profile.whatsappNumber = document.getElementById('prof-wa').value.trim();
        state.profile.location = document.getElementById('prof-location').value.trim();
        state.profile.workingHours = document.getElementById('prof-hours').value.trim();
        state.profile.githubUrl = document.getElementById('prof-github').value.trim();
        state.profile.linkedinUrl = document.getElementById('prof-linkedin').value.trim();
        state.profile.instagramUrl = document.getElementById('prof-instagram').value.trim();
        state.profile.youtubeUrl = document.getElementById('prof-youtube').value.trim();
        state.profile.mapsEmbedUrl = document.getElementById('prof-maps').value.trim();
    }

    function renderStatsEditor() {
        const list = document.getElementById('stats-editor-list');
        if (!list) return;
        const stats = state.profile.stats || [];
        list.innerHTML = stats.map((st, i) => `
            <div class="cms-item-box">
                <div class="form-grid">
                    <div class="field"><label>Nilai Statistik #${i + 1}</label><input type="text" data-stat-idx="${i}" data-stat-key="value" value="${esc(st.value)}"></div>
                    <div class="field"><label>Label</label><input type="text" data-stat-idx="${i}" data-stat-key="label" value="${esc(st.label)}"></div>
                </div>
            </div>
        `).join('');

        list.querySelectorAll('input').forEach(inp => {
            inp.addEventListener('input', function () {
                const idx = Number(this.dataset.statIdx);
                const key = this.dataset.statKey;
                state.profile.stats[idx][key] = this.value;
            });
        });
    }

    function renderSlidesEditor() {
        const list = document.getElementById('slides-editor-list');
        list.innerHTML = state.slides.map((s, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Slide #${i + 1}: ${esc(s.title)}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-slide="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Badge</label><input type="text" data-slide="${i}" data-key="badgeText" value="${esc(s.badgeText)}"></div>
                    <div class="field"><label>Tema Gradient</label>
                        <select data-slide="${i}" data-key="bgGradient">
                            <option value="slide-bg-1" ${s.bgGradient === 'slide-bg-1' ? 'selected' : ''}>Biru Gelap (Slide 1)</option>
                            <option value="slide-bg-2" ${s.bgGradient === 'slide-bg-2' ? 'selected' : ''}>Indigo / Ungu (Slide 2)</option>
                            <option value="slide-bg-3" ${s.bgGradient === 'slide-bg-3' ? 'selected' : ''}>Teal / Hijau (Slide 3)</option>
                        </select>
                    </div>
                    <div class="field"><label>Judul Utama</label><input type="text" data-slide="${i}" data-key="title" value="${esc(s.title)}"></div>
                    <div class="field"><label>Teks Sorotan (Highlight)</label><input type="text" data-slide="${i}" data-key="highlightText" value="${esc(s.highlightText)}"></div>
                    <div class="field form-full"><label>Deskripsi</label><textarea rows="2" data-slide="${i}" data-key="description">${esc(s.description)}</textarea></div>
                    <div class="field"><label>Teks Tombol 1</label><input type="text" data-slide="${i}" data-key="button1Text" value="${esc(s.button1Text)}"></div>
                    <div class="field"><label>Link Tombol 1</label><input type="text" data-slide="${i}" data-key="button1Url" value="${esc(s.button1Url)}"></div>
                    <div class="field"><label>Teks Tombol 2</label><input type="text" data-slide="${i}" data-key="button2Text" value="${esc(s.button2Text)}"></div>
                    <div class="field"><label>Link Tombol 2</label><input type="text" data-slide="${i}" data-key="button2Url" value="${esc(s.button2Url)}"></div>
                    <div class="field"><label>Judul Mockup Kanan</label><input type="text" data-slide="${i}" data-key="mockupTitle" value="${esc(s.mockupTitle)}"></div>
                    <div class="field"><label>Deskripsi Mockup</label><input type="text" data-slide="${i}" data-key="mockupDesc" value="${esc(s.mockupDesc)}"></div>
                </div>
            </div>
        `).join('');

        list.querySelectorAll('[data-slide]').forEach(el => {
            el.addEventListener('input', function () {
                state.slides[Number(this.dataset.slide)][this.dataset.key] = this.value;
            });
        });
        list.querySelectorAll('[data-del-slide]').forEach(btn => {
            btn.addEventListener('click', function () {
                state.slides.splice(Number(this.dataset.delSlide), 1);
                renderSlidesEditor();
            });
        });
    }

    function renderCVEditors() {
        // Experiences
        const expList = document.getElementById('exp-editor-list');
        expList.innerHTML = state.experiences.map((e, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Pengalaman #${i + 1}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-exp="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Periode</label><input type="text" data-exp="${i}" data-key="period" value="${esc(e.period)}"></div>
                    <div class="field"><label>Posisi / Role</label><input type="text" data-exp="${i}" data-key="role" value="${esc(e.role)}"></div>
                    <div class="field form-full"><label>Perusahaan / Instansi</label><input type="text" data-exp="${i}" data-key="company" value="${esc(e.company)}"></div>
                    <div class="field form-full"><label>Deskripsi</label><textarea rows="2" data-exp="${i}" data-key="description">${esc(e.description)}</textarea></div>
                </div>
            </div>
        `).join('');
        expList.querySelectorAll('[data-exp]').forEach(el => {
            el.addEventListener('input', function () { state.experiences[Number(this.dataset.exp)][this.dataset.key] = this.value; });
        });
        expList.querySelectorAll('[data-del-exp]').forEach(btn => {
            btn.addEventListener('click', function () { state.experiences.splice(Number(this.dataset.delExp), 1); renderCVEditors(); });
        });

        // Educations
        const eduList = document.getElementById('edu-editor-list');
        eduList.innerHTML = state.educations.map((e, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Pendidikan #${i + 1}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-edu="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Jurusan / Gelar</label><input type="text" data-edu="${i}" data-key="degree" value="${esc(e.degree)}"></div>
                    <div class="field"><label>Institusi</label><input type="text" data-edu="${i}" data-key="institution" value="${esc(e.institution)}"></div>
                    <div class="field form-full"><label>Tahun / Status</label><input type="text" data-edu="${i}" data-key="yearGraduated" value="${esc(e.yearGraduated)}"></div>
                </div>
            </div>
        `).join('');
        eduList.querySelectorAll('[data-edu]').forEach(el => {
            el.addEventListener('input', function () { state.educations[Number(this.dataset.edu)][this.dataset.key] = this.value; });
        });
        eduList.querySelectorAll('[data-del-edu]').forEach(btn => {
            btn.addEventListener('click', function () { state.educations.splice(Number(this.dataset.delEdu), 1); renderCVEditors(); });
        });

        // Skills
        const skillList = document.getElementById('skill-editor-list');
        skillList.innerHTML = state.skills.map((s, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Skill #${i + 1}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-skill="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Nama Keahlian</label><input type="text" data-skill="${i}" data-key="name" value="${esc(s.name)}"></div>
                    <div class="field"><label>Persentase (0 - 100)</label><input type="number" min="0" max="100" data-skill="${i}" data-key="percentage" value="${Number(s.percentage) || 0}"></div>
                </div>
            </div>
        `).join('');
        skillList.querySelectorAll('[data-skill]').forEach(el => {
            el.addEventListener('input', function () {
                const val = this.dataset.key === 'percentage' ? Number(this.value) : this.value;
                state.skills[Number(this.dataset.skill)][this.dataset.key] = val;
            });
        });
        skillList.querySelectorAll('[data-del-skill]').forEach(btn => {
            btn.addEventListener('click', function () { state.skills.splice(Number(this.dataset.delSkill), 1); renderCVEditors(); });
        });

        // Certifications
        const certList = document.getElementById('cert-editor-list');
        certList.innerHTML = state.certifications.map((c, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Sertifikasi #${i + 1}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-cert="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Judul Sertifikat</label><input type="text" data-cert="${i}" data-key="title" value="${esc(c.title)}"></div>
                    <div class="field"><label>Penerbit</label><input type="text" data-cert="${i}" data-key="issuer" value="${esc(c.issuer)}"></div>
                    <div class="field"><label>Tahun</label><input type="text" data-cert="${i}" data-key="year" value="${esc(c.year)}"></div>
                </div>
            </div>
        `).join('');
        certList.querySelectorAll('[data-cert]').forEach(el => {
            el.addEventListener('input', function () { state.certifications[Number(this.dataset.cert)][this.dataset.key] = this.value; });
        });
        certList.querySelectorAll('[data-del-cert]').forEach(btn => {
            btn.addEventListener('click', function () { state.certifications.splice(Number(this.dataset.delCert), 1); renderCVEditors(); });
        });
    }

    function renderServicesEditor() {
        const list = document.getElementById('services-editor-list');
        list.innerHTML = state.services.map((srv, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Layanan #${i + 1}: ${esc(srv.title)}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-srv="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Judul Layanan</label><input type="text" data-srv="${i}" data-key="title" value="${esc(srv.title)}"></div>
                    <div class="field"><label>Kategori</label>
                        <select data-srv="${i}" data-key="category">
                            <option value="website" ${srv.category === 'website' ? 'selected' : ''}>Jasa Pembuatan Website</option>
                            <option value="training" ${srv.category === 'training' ? 'selected' : ''}>Training Pemrograman</option>
                        </select>
                    </div>
                    <div class="field"><label>Badge</label><input type="text" data-srv="${i}" data-key="badge" value="${esc(srv.badge)}"></div>
                    <div class="field"><label>Harga / Tarif</label><input type="text" data-srv="${i}" data-key="price" value="${esc(srv.price)}"></div>
                    <div class="field form-full"><label>Deskripsi Singkat</label><textarea rows="2" data-srv="${i}" data-key="shortDesc">${esc(srv.shortDesc)}</textarea></div>
                    <div class="field form-full"><label>Daftar Fitur (1 baris = 1 poin)</label><textarea rows="4" data-srv-features="${i}">${esc((srv.features || []).join('\n'))}</textarea></div>
                </div>
            </div>
        `).join('');

        list.querySelectorAll('[data-srv]').forEach(el => {
            el.addEventListener('input', function () { state.services[Number(this.dataset.srv)][this.dataset.key] = this.value; });
        });
        list.querySelectorAll('[data-srv-features]').forEach(el => {
            el.addEventListener('input', function () {
                state.services[Number(this.dataset.srvFeatures)].features = this.value.split('\n').map(v => v.trim()).filter(Boolean);
            });
        });
        list.querySelectorAll('[data-del-srv]').forEach(btn => {
            btn.addEventListener('click', function () { state.services.splice(Number(this.dataset.delSrv), 1); renderServicesEditor(); });
        });
    }

    function renderProjectsEditor() {
        const list = document.getElementById('projects-editor-list');
        list.innerHTML = state.projects.map((p, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Proyek #${i + 1}: ${esc(p.title)}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-proj="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Judul Proyek</label><input type="text" data-proj="${i}" data-key="title" value="${esc(p.title)}"></div>
                    <div class="field"><label>Kategori</label><input type="text" data-proj="${i}" data-key="category" value="${esc(p.category)}"></div>
                    <div class="field"><label>Klien / Instansi</label><input type="text" data-proj="${i}" data-key="client" value="${esc(p.client)}"></div>
                    <div class="field"><label>Tech Stack (pisahkan koma)</label><input type="text" data-proj="${i}" data-key="techStack" value="${esc(p.techStack)}"></div>
                    <div class="field form-full">
                        <label>Gambar Dokumentasi (URL atau Upload)</label>
                        <div class="avatar-preview-row">
                            <img src="${esc(p.imageUrl)}" id="proj-img-prev-${i}" class="avatar-preview-img" alt="Preview">
                            <div style="flex:1; min-width:200px; display:flex; flex-direction:column; gap:6px;">
                                <input type="text" data-proj="${i}" data-key="imageUrl" id="proj-img-url-${i}" value="${esc(p.imageUrl)}">
                                <input type="file" accept="image/*" data-proj-file="${i}">
                            </div>
                        </div>
                    </div>
                    <div class="field form-full"><label>Deskripsi Proyek</label><textarea rows="3" data-proj="${i}" data-key="description">${esc(p.description)}</textarea></div>
                    <div class="field"><label>Link Demo Live (opsional)</label><input type="url" data-proj="${i}" data-key="demoUrl" value="${esc(p.demoUrl)}"></div>
                    <div class="field"><label>Link GitHub</label><input type="url" data-proj="${i}" data-key="githubUrl" value="${esc(p.githubUrl)}"></div>
                </div>
            </div>
        `).join('');

        list.querySelectorAll('[data-proj]').forEach(el => {
            el.addEventListener('input', function () {
                const idx = Number(this.dataset.proj);
                state.projects[idx][this.dataset.key] = this.value;
                if (this.dataset.key === 'imageUrl') {
                    const prev = document.getElementById(`proj-img-prev-${idx}`);
                    if (prev) prev.src = this.value;
                }
            });
        });
        list.querySelectorAll('[data-proj-file]').forEach(el => {
            el.addEventListener('change', function () {
                const idx = Number(this.dataset.projFile);
                if (this.files && this.files[0]) {
                    compressImageFile(this.files[0], 800, dataUrl => {
                        state.projects[idx].imageUrl = dataUrl;
                        document.getElementById(`proj-img-url-${idx}`).value = dataUrl;
                        document.getElementById(`proj-img-prev-${idx}`).src = dataUrl;
                        showToast('Gambar proyek dimuat!');
                    });
                }
            });
        });
        list.querySelectorAll('[data-del-proj]').forEach(btn => {
            btn.addEventListener('click', function () { state.projects.splice(Number(this.dataset.delProj), 1); renderProjectsEditor(); });
        });
    }

    function renderVideosEditor() {
        const list = document.getElementById('videos-editor-list');
        list.innerHTML = state.videos.map((v, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Video #${i + 1}: ${esc(v.title)}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-vid="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Judul Video</label><input type="text" data-vid="${i}" data-key="title" value="${esc(v.title)}"></div>
                    <div class="field"><label>Kategori</label><input type="text" data-vid="${i}" data-key="category" value="${esc(v.category)}"></div>
                    <div class="field"><label>Link YouTube (Watch / Embed)</label><input type="url" data-vid="${i}" data-key="videoUrl" value="${esc(v.videoUrl)}"></div>
                    <div class="field"><label>Durasi (mis. 14:20)</label><input type="text" data-vid="${i}" data-key="duration" value="${esc(v.duration)}"></div>
                    <div class="field form-full"><label>Deskripsi</label><textarea rows="2" data-vid="${i}" data-key="description">${esc(v.description)}</textarea></div>
                    <div class="field form-full"><label>Link Channel YouTube</label><input type="url" data-vid="${i}" data-key="channelUrl" value="${esc(v.channelUrl)}"></div>
                </div>
            </div>
        `).join('');

        list.querySelectorAll('[data-vid]').forEach(el => {
            el.addEventListener('input', function () {
                const idx = Number(this.dataset.vid);
                const key = this.dataset.key;
                state.videos[idx][key] = key === 'videoUrl' ? normalizeYoutubeEmbed(this.value) : this.value;
            });
        });
        list.querySelectorAll('[data-del-vid]').forEach(btn => {
            btn.addEventListener('click', function () { state.videos.splice(Number(this.dataset.delVid), 1); renderVideosEditor(); });
        });
    }

    function renderTestimonialsEditor() {
        const list = document.getElementById('testimonials-editor-list');
        list.innerHTML = state.testimonials.map((t, i) => `
            <div class="cms-item-box">
                <div class="cms-item-head">
                    <strong>Testimoni #${i + 1}: ${esc(t.name)}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-testi="${i}"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
                <div class="form-grid">
                    <div class="field"><label>Nama Klien / Alumni</label><input type="text" data-testi="${i}" data-key="name" value="${esc(t.name)}"></div>
                    <div class="field"><label>Jabatan / Peran</label><input type="text" data-testi="${i}" data-key="role" value="${esc(t.role)}"></div>
                    <div class="field"><label>Perusahaan / Instansi</label><input type="text" data-testi="${i}" data-key="company" value="${esc(t.company)}"></div>
                    <div class="field"><label>Rating (1 - 5)</label><input type="number" min="1" max="5" data-testi="${i}" data-key="rating" value="${Number(t.rating) || 5}"></div>
                    <div class="field form-full"><label>URL Foto Avatar</label><input type="text" data-testi="${i}" data-key="avatarUrl" value="${esc(t.avatarUrl)}"></div>
                    <div class="field form-full"><label>Isi Testimoni</label><textarea rows="2" data-testi="${i}" data-key="content">${esc(t.content)}</textarea></div>
                </div>
            </div>
        `).join('');

        list.querySelectorAll('[data-testi]').forEach(el => {
            el.addEventListener('input', function () {
                const val = this.dataset.key === 'rating' ? Number(this.value) : this.value;
                state.testimonials[Number(this.dataset.testi)][this.dataset.key] = val;
            });
        });
        list.querySelectorAll('[data-del-testi]').forEach(btn => {
            btn.addEventListener('click', function () { state.testimonials.splice(Number(this.dataset.delTesti), 1); renderTestimonialsEditor(); });
        });
    }

    function buildPortfolioDataJsString() {
        collectThemeAndProfile();
        return `window.DEFAULT_PORTFOLIO_DATA = ${JSON.stringify(state, null, 4)};\n`;
    }

    function updateSyncBadge() {
        const badge = document.getElementById('gh-sync-badge');
        if (!badge) return;
        const owner = document.getElementById('gh-owner').value.trim();
        const repo = document.getElementById('gh-repo').value.trim();
        const token = document.getElementById('gh-token').value.trim();
        if (owner && repo && token) {
            badge.innerHTML = `<span style="color:#059669; font-weight:600;"><i class="fa-solid fa-circle-check"></i> Auto-Sync GitHub Aktif (${esc(owner)}/${esc(repo)})</span> — Klik Simpan untuk memperbarui semua perangkat.`;
        } else {
            badge.innerHTML = `<span style="color:#d97706; font-weight:600;"><i class="fa-solid fa-triangle-exclamation"></i> Mode Preview Lokal</span> — Isi Token di tab <strong>Publish ke GitHub</strong> agar perubahan otomatis tampil di HP &amp; perangkat lain.`;
        }
    }

    function detectGitHubRepoFromLocation() {
        const host = window.location.hostname || '';
        if (host.endsWith('.github.io')) {
            const owner = host.split('.')[0];
            const pathParts = window.location.pathname.split('/').filter(Boolean);
            const repo = pathParts.length > 0 && !pathParts[0].includes('.') ? pathParts[0] : host;
            return { owner, repo };
        }
        return null;
    }

    function savePreview() {
        collectThemeAndProfile();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        showToast('Preview tersimpan! Buka index.html untuk melihat hasilnya.');
    }

    async function saveAndSync() {
        savePreview();
        const owner = document.getElementById('gh-owner').value.trim();
        const repo = document.getElementById('gh-repo').value.trim();
        const token = document.getElementById('gh-token').value.trim();
        if (owner && repo && token) {
            await publishToGitHub();
        } else {
            showToast('Tersimpan di laptop. Atur Token di tab Publish ke GitHub untuk sync ke HP.');
        }
    }

    function downloadPortfolioDataJs() {
        savePreview();
        const content = buildPortfolioDataJsString();
        const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'portfolio-data.js';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('File portfolio-data.js berhasil diunduh!');
    }

    async function publishToGitHub() {
        const owner = document.getElementById('gh-owner').value.trim();
        const repo = document.getElementById('gh-repo').value.trim();
        const branch = document.getElementById('gh-branch').value.trim() || 'main';
        const token = document.getElementById('gh-token').value.trim();
        const statusEl = document.getElementById('gh-publish-status');

        if (!owner || !repo || !token) {
            statusEl.textContent = 'Lengkapi Username GitHub, Nama Repository, dan Personal Access Token.';
            statusEl.style.color = '#dc2626';
            return;
        }

        const rememberToken = document.getElementById('gh-remember-token').checked;
        localStorage.setItem(GH_CFG_KEY, JSON.stringify({
            owner,
            repo,
            branch,
            token: rememberToken ? token : ''
        }));
        updateSyncBadge();
        savePreview();

        statusEl.textContent = 'Mengirim perubahan ke GitHub...';
        statusEl.style.color = '#2563eb';

        const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/data/portfolio-data.js`;
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json',
            'Content-Type': 'application/json'
        };

        try {
            let sha = null;
            const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
            if (getRes.ok) {
                const existing = await getRes.json();
                sha = existing.sha;
            }

            const rawText = buildPortfolioDataJsString();
            const encodedContent = btoa(unescape(encodeURIComponent(rawText)));

            const body = {
                message: 'Update konten portofolio via CMS Panel',
                content: encodedContent,
                branch: branch
            };
            if (sha) body.sha = sha;

            const putRes = await fetch(apiUrl, {
                method: 'PUT',
                headers,
                body: JSON.stringify(body)
            });

            if (!putRes.ok) {
                const errJson = await putRes.json().catch(() => ({}));
                throw new Error(errJson.message || `HTTP ${putRes.status}`);
            }

            statusEl.textContent = 'Berhasil dipublish ke GitHub! GitHub Pages akan terbarui dalam 1-2 menit.';
            statusEl.style.color = '#059669';
            showToast('Berhasil publish ke GitHub!');
        } catch (err) {
            statusEl.textContent = `Gagal publish ke GitHub: ${err.message}`;
            statusEl.style.color = '#dc2626';
        }
    }

    function initAddButtons() {
        document.getElementById('btn-add-slide').onclick = () => {
            state.slides.push({
                badgeText: 'Sorotan Baru',
                title: 'Judul Banner Baru',
                highlightText: 'Teks Highlight',
                description: 'Deskripsi singkat banner.',
                button1Text: 'Lihat Selengkapnya',
                button1Url: '#cv-section',
                button2Text: 'Hubungi Saya',
                button2Url: '#kontak-section',
                mockupIcon: 'fa-solid fa-code',
                mockupTitle: 'Highlight',
                mockupDesc: 'Deskripsi mockup.',
                mockupStat1Val: '100%',
                mockupStat1Label: 'Responsif',
                mockupStat2Val: 'Modern',
                mockupStat2Label: 'Desain',
                bgGradient: 'slide-bg-1'
            });
            renderSlidesEditor();
        };

        document.getElementById('btn-add-exp').onclick = () => {
            state.experiences.unshift({ period: '2025 - Sekarang', role: 'Posisi Baru', company: 'Nama Instansi', description: 'Deskripsi pekerjaan.' });
            renderCVEditors();
        };
        document.getElementById('btn-add-edu').onclick = () => {
            state.educations.push({ degree: 'Program Studi', institution: 'Nama Universitas', yearGraduated: '2026', icon: 'fa-solid fa-university' });
            renderCVEditors();
        };
        document.getElementById('btn-add-skill').onclick = () => {
            state.skills.push({ name: 'Keahlian Baru', percentage: 85, icon: 'fa-solid fa-code' });
            renderCVEditors();
        };
        document.getElementById('btn-add-cert').onclick = () => {
            state.certifications.push({ title: 'Nama Sertifikasi', issuer: 'Penerbit', year: '2026', icon: 'fa-solid fa-award', iconColor: '#f59e0b' });
            renderCVEditors();
        };
        document.getElementById('btn-add-service').onclick = () => {
            state.services.push({ title: 'Layanan Baru', category: 'website', icon: 'fa-solid fa-code', badge: 'Baru', shortDesc: 'Deskripsi layanan.', price: 'Hubungi Kami', features: ['Fitur 1', 'Fitur 2'] });
            renderServicesEditor();
        };
        document.getElementById('btn-add-project').onclick = () => {
            state.projects.unshift({
                title: 'Proyek Baru',
                category: 'Web App',
                client: 'Klien / Kampus',
                imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
                description: 'Deskripsi singkat proyek.',
                techStack: 'HTML, CSS, JavaScript',
                demoUrl: '',
                githubUrl: 'https://github.com/betawidesign007'
            });
            renderProjectsEditor();
        };
        document.getElementById('btn-add-video').onclick = () => {
            state.videos.unshift({
                title: 'Judul Video Baru',
                category: 'Demo Proyek',
                videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                duration: '10:00',
                description: 'Deskripsi singkat video.',
                channelUrl: 'https://youtube.com/belalang_aspal'
            });
            renderVideosEditor();
        };
        document.getElementById('btn-add-testi').onclick = () => {
            state.testimonials.push({
                name: 'Nama Klien',
                role: 'Jabatan',
                company: 'Perusahaan',
                avatarUrl: './assets/avatar.jpg',
                content: 'Ulasan positif terhadap hasil pekerjaan.',
                rating: 5
            });
            renderTestimonialsEditor();
        };
    }

    document.addEventListener('DOMContentLoaded', function () {
        state = loadState();
        initAuth();
        initTabs();
        bindThemeAndProfile();
        renderSlidesEditor();
        renderCVEditors();
        renderServicesEditor();
        renderProjectsEditor();
        renderVideosEditor();
        renderTestimonialsEditor();
        initAddButtons();

        document.getElementById('btn-save-preview').addEventListener('click', saveAndSync);
        document.getElementById('btn-download-data').addEventListener('click', downloadPortfolioDataJs);
        document.getElementById('btn-github-publish').addEventListener('click', publishToGitHub);
        document.getElementById('btn-reset-all').addEventListener('click', function () {
            if (confirm('Kembalikan seluruh data preview ke data awal?')) {
                localStorage.removeItem(STORAGE_KEY);
                state = cloneDefault();
                bindThemeAndProfile();
                renderSlidesEditor();
                renderCVEditors();
                renderServicesEditor();
                renderProjectsEditor();
                renderVideosEditor();
                renderTestimonialsEditor();
                showToast('Data dikembalikan ke default.');
            }
        });

        try {
            const ghCfg = JSON.parse(localStorage.getItem(GH_CFG_KEY) || '{}');
            const detected = detectGitHubRepoFromLocation();
            document.getElementById('gh-owner').value = ghCfg.owner || (detected ? detected.owner : '');
            document.getElementById('gh-repo').value = ghCfg.repo || (detected ? detected.repo : '');
            if (ghCfg.branch) document.getElementById('gh-branch').value = ghCfg.branch;
            if (ghCfg.token) document.getElementById('gh-token').value = ghCfg.token;
        } catch (err) { /* ignore */ }
        updateSyncBadge();
    });
})();
