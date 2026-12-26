/* Gunpla Hangar & Build Telemetry Dashboard — Internal CSV Storage */

const STORAGE_KEYS = {
    KITS: 'gunpla-hangar-kits-v3',
    CSV_SOURCE: 'gunpla-hangar-csv-source-v3',
    THEME: 'gunpla-theme',
    OWNER_AUTH: 'gunpla-owner-auth-hash',
    GITHUB_PAT: 'gunpla-github-pat'
};

const GITHUB_CONFIG = {
    owner: 'MFitran',
    repo: 'gunpla-collection-dashboard',
    path: 'kits.csv',
    branch: 'main'
};

const CSV_HEADERS = [
    'id', 'name', 'grade', 'scale', 'series', 'product_number',
    'category', 'status', 'priority', 'panel_lined', 'decals_applied',
    'top_coated', 'custom_painted', 'action_base_attached',
    'price_idr', 'store_name', 'purchase_date', 'image_url', 'notes',
    'photos_json', 'issues_json', 'addons_json'
];

const DEFAULT_CATEGORIES = [
    'Main Protagonist Gundam',
    'Final Protagonist Gundam',
    'Main Villain Gundam',
    'Side Gundam'
];

const BOOLEAN_FIELDS = new Set([
    'panel_lined', 'decals_applied', 'top_coated', 'custom_painted', 'action_base_attached'
]);

const FALLBACK_CSV = `id,name,grade,scale,series,product_number,category,status,priority,panel_lined,decals_applied,top_coated,custom_painted,action_base_attached,price_idr,store_name,purchase_date,image_url,notes
kit-1,"ORX-005 Gaplant TR-5 [Hrairoo]",HG,1/144,Advance of Zeta,#073,,Completed,Medium,true,true,true,false,true,420000,HobbyLink Jakarta,2026-08-14,,"Parts-forming MA transformation, super imposing silhouette on Action Base 5. Tight shoulder binders."
kit-2,RX-93ff Nu Gundam,RG,1/144,Char's Counterattack,#SP,,Detailed,High,true,true,false,false,true,890000,Multi Toys Senayan,2026-09-02,,"Long Range Fin Funnel is rock solid. Water-slide decals applied, waiting for matte top coat."
kit-3,XXXG-00W0 Wing Gundam Zero EW Ver.Ka,MG,1/100,Gundam Wing,#215,Final Protagonist Gundam,In Progress,High,true,false,false,false,false,980000,Tokopedia - GunplaID,2026-10-18,,"Torso and twin buster rifle snapped. Need to panel line the individual wing feathers."
kit-4,ZGMF-X10A Freedom Gundam,MGSD,Non-Scale,Gundam SEED,#001,Main Protagonist Gundam,Snap-Built,Medium,false,false,false,false,false,650000,Gundam Base Pop-Up,2026-11-05,,"Crazy inner frame detail for an SD kit. Silver metallic parts look great out of the box."
kit-5,"MS-06S Char's Zaku II (The Origin)",HG,1/144,Gundam The Origin,#001,,Backlog,Medium,false,false,false,false,false,340000,Shopee - MechaVault,2026-11-22,,"Picked up for weekend build. Anti-ship rifle looks massive."
kit-6,HGCE ZGMF-X56S/α Force Impulse Gundam,HG,1/144,Gundam SEED Destiny,#198,Main Protagonist Gundam,Backlog,Medium,false,false,false,false,false,380000,Multi Toys Pluit,2026-12-12,assets/HGCE-Force-Impulse-Gundam-boxart.webp,"Purchased 12/12 at Multi Toys Pluit."
kit-7,HGCE ZGMF-X666S Legend Gundam,HG,1/144,Gundam SEED Destiny,,Side Gundam,Wishlist,Medium,false,false,false,false,false,0,,,assets/HGCE-Legend-Gundam-box.webp,
kit-8,HGAC XXXG-00W0 Wing Gundam Zero,HG,1/144,Gundam Wing,#174,Main Protagonist Gundam,Wishlist,Medium,false,false,false,false,false,0,,,assets/HGAC-Wing-Gundam-Zero-box.webp,
kit-9,HGGS GAT-X105E Strike Noir Gundam,HG,1/144,Gundam SEED Stargazer,#042,Side Gundam,Wishlist,Medium,false,false,false,false,false,0,,,assets/HG-Strike-Noir-Gundam-boxart.webp,
kit-10,HGUC MSZ-006 Zeta Gundam (2017),HG,1/144,Zeta Gundam,#203,Main Protagonist Gundam,Wishlist,Medium,false,false,false,false,false,0,,,assets/HGUC-Z-Gundam-29-box.webp,
kit-11,HGTWFM XVX-016RN Gundam Aerial Rebuild,HG,1/144,The Witch from Mercury,#019,Main Protagonist Gundam,Wishlist,Medium,false,false,false,false,false,0,,,assets/HGTWFM-Gundam-Aerial-Rebuild-box.webp,
kit-12,HGTWFM X-EX01 Gundam Calibarn,HG,1/144,The Witch from Mercury,#026,Final Protagonist Gundam,Wishlist,High,false,false,false,false,false,0,,,assets/HGTWFM-Gundam-Calibarn-box.webp,
kit-13,HGAW GX-9901-DX Gundam Double X,HG,1/144,After War Gundam X,#163,Final Protagonist Gundam,Wishlist,Medium,false,false,false,false,false,0,,,assets/HGAW-Gundam-Double-X-box.webp,
kit-14,RG XXXG-00W0 Wing Gundam Zero EW,RG,1/144,Gundam Wing: Endless Waltz,#017,Final Protagonist Gundam,Wishlist,High,false,false,false,false,false,0,,,assets/RG_Wing_Gundam_Zero_boxart.webp,`;

const STATUS_ORDER = {
    'In Progress': 1,
    'Detailed': 2,
    'Snap-Built': 3,
    'Backlog': 4,
    'Completed': 5,
    'Wishlist': 6
};

const WORK_FLAGS = [
    { key: 'panel_lined', short: 'PL', label: 'Panel Lined' },
    { key: 'decals_applied', short: 'DC', label: 'Decals Applied' },
    { key: 'top_coated', short: 'TC', label: 'Top Coated' },
    { key: 'custom_painted', short: 'PT', label: 'Custom Painted' },
    { key: 'action_base_attached', short: 'AB', label: 'Action Base' }
];

const state = {
    kits: [],
    view: 'all', // 'all' | 'owned' | 'wishlist' | 'analytics'
    inspectedKitId: null,
    isOwner: false,
    hasUnsavedChanges: false,
    gradeFilter: 'ALL',
    seriesFilter: 'ALL',
    categoryFilter: 'ALL',
    statusFilter: 'ALL',
    sortBy: 'newest',
    searchQuery: ''
};

// --- CSV PARSER & SERIALIZER ---
function parseCSV(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const next = text[i + 1];

        if (inQuotes) {
            if (ch === '"' && next === '"') {
                cell += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                cell += ch;
            }
        } else {
            if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                row.push(cell);
                cell = '';
            } else if (ch === '\r' && next === '\n') {
                row.push(cell);
                rows.push(row);
                row = [];
                cell = '';
                i++;
            } else if (ch === '\n' || ch === '\r') {
                row.push(cell);
                rows.push(row);
                row = [];
                cell = '';
            } else {
                cell += ch;
            }
        }
    }
    if (cell.length > 0 || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }

    if (rows.length < 2) return [];
    const headers = rows[0].map(h => h.trim());

    return rows.slice(1)
        .filter(r => r.some(val => val.trim() !== ''))
        .map(r => {
            const obj = {};
            headers.forEach((h, idx) => {
                const raw = (r[idx] ?? '').trim();
                if (BOOLEAN_FIELDS.has(h)) {
                    obj[h] = raw.toLowerCase() === 'true';
                } else if (h === 'price_idr') {
                    obj[h] = Number(raw) || 0;
                } else if (h === 'photos_json' || h === 'issues_json' || h === 'addons_json') {
                    const targetKey = h.replace('_json', '');
                    try {
                        const parsed = raw ? JSON.parse(raw) : [];
                        obj[targetKey] = Array.isArray(parsed) ? parsed : [];
                    } catch (e) {
                        obj[targetKey] = [];
                    }
                } else {
                    obj[h] = raw;
                }
            });
            if (!Array.isArray(obj.photos)) obj.photos = [];
            if (!Array.isArray(obj.issues)) obj.issues = [];
            if (!Array.isArray(obj.addons)) obj.addons = [];
            if (!obj.id) obj.id = generateId();
            return obj;
        });
}

function escapeCSVCell(val) {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function toCSV(kits) {
    const lines = [CSV_HEADERS.join(',')];
    kits.forEach(kit => {
        const line = CSV_HEADERS.map(h => {
            if (h === 'photos_json' || h === 'issues_json' || h === 'addons_json') {
                const key = h.replace('_json', '');
                const arr = Array.isArray(kit[key]) ? kit[key] : [];
                return escapeCSVCell(arr.length ? JSON.stringify(arr) : '');
            }
            return escapeCSVCell(kit[h]);
        }).join(',');
        lines.push(line);
    });
    return lines.join('\n');
}

// --- FORMATTERS & HELPERS ---
function formatIDR(amount) {
    const num = Number(amount) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function statusClass(status) {
    return 'status-' + String(status || 'backlog').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
    }
    return 'kit-' + Date.now() + '-' + Math.random().toString(16).slice(2, 8);
}

// --- STORAGE (INTERNAL CSV + LOCALSTORAGE) ---
function saveLocalKits(markDirty = false) {
    try {
        localStorage.setItem(STORAGE_KEYS.KITS, JSON.stringify(state.kits));
        if (markDirty) {
            state.hasUnsavedChanges = true;
            updateGithubSaveButton();
        }
    } catch (e) {
        console.warn('Unable to save kits to localStorage', e);
    }
}

async function fetchInternalCSVWithSource() {
    try {
        const res = await fetch(`kits.csv?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const text = await res.text();
        const parsed = parseCSV(text);
        if (parsed.length) return { kits: parsed, rawText: text };
    } catch (e) {
        // Fallback when opened directly via file:// or kits.csv missing
    }
    return { kits: parseCSV(FALLBACK_CSV), rawText: FALLBACK_CSV };
}

async function fetchInternalCSV() {
    const { kits } = await fetchInternalCSVWithSource();
    return kits;
}

async function initKits() {
    const { kits: freshKits, rawText } = await fetchInternalCSVWithSource();

    if (state.isOwner) {
        try {
            const savedSource = localStorage.getItem(STORAGE_KEYS.CSV_SOURCE);
            const raw = localStorage.getItem(STORAGE_KEYS.KITS);
            if (savedSource === rawText && raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length) {
                    state.kits = parsed;
                    return;
                }
            }
        } catch (e) {
            // Ignore parse error and fall back to fresh CSV
        }
    }

    state.kits = freshKits;
    try {
        localStorage.setItem(STORAGE_KEYS.CSV_SOURCE, rawText);
    } catch (e) {
        // Ignore quota errors
    }
    saveLocalKits();
}

function upsertKit(kit, isNew) {
    if (isNew) {
        state.kits.unshift(kit);
    } else {
        const idx = state.kits.findIndex(k => k.id === kit.id);
        if (idx >= 0) state.kits[idx] = kit;
    }
    saveLocalKits(true);
}

function deleteKit(kitId) {
    const kit = state.kits.find(k => k.id === kitId);
    if (!kit) return;
    kit.status = 'Deleted';
    saveLocalKits(true);
}

function getVisibleKits() {
    return state.kits.filter(k => k.status !== 'Deleted');
}

// --- FILTERING & SORTING ---
function getFilteredKits() {
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = getVisibleKits().filter(kit => {
        if (state.view === 'owned' && kit.status === 'Wishlist') return false;
        if (state.view === 'wishlist' && kit.status !== 'Wishlist') return false;

        if (state.gradeFilter !== 'ALL' && kit.grade !== state.gradeFilter) return false;
        if (state.seriesFilter !== 'ALL' && kit.series !== state.seriesFilter) return false;
        if (state.categoryFilter !== 'ALL') {
            const kitCat = kit.category || '';
            if (state.categoryFilter === 'UNCATEGORIZED') {
                if (kitCat) return false;
            } else if (kitCat !== state.categoryFilter) {
                return false;
            }
        }
        if (state.statusFilter !== 'ALL' && kit.status !== state.statusFilter) return false;

        if (q) {
            const haystack = [
                kit.name,
                kit.grade,
                kit.series,
                kit.category,
                kit.product_number,
                kit.store_name,
                kit.notes
            ].join(' ').toLowerCase();
            if (!haystack.includes(q)) return false;
        }
        return true;
    });

    filtered.sort((a, b) => {
        switch (state.sortBy) {
            case 'price-desc':
                return (Number(b.price_idr) || 0) - (Number(a.price_idr) || 0);
            case 'price-asc':
                return (Number(a.price_idr) || 0) - (Number(b.price_idr) || 0);
            case 'name-asc':
                return String(a.name).localeCompare(String(b.name));
            case 'status':
                return (STATUS_ORDER[a.status] || 99) - (STATUS_ORDER[b.status] || 99);
            case 'newest':
            default:
                return String(b.purchase_date || '').localeCompare(String(a.purchase_date || ''));
        }
    });

    return filtered;
}

// --- RENDERING ---
function renderAll() {
    populateSeriesDropdown();
    populateCategoryDropdown();
    renderKPIs();
    renderTabBadges();
    renderActiveView();
}

function renderActiveView() {
    const isInspecting = Boolean(
        state.inspectedKitId &&
        getVisibleKits().some(k => k.id === state.inspectedKitId)
    );
    const isAnalytics = !isInspecting && state.view === 'analytics';

    document.getElementById('kpi-bar').classList.toggle('hidden', isInspecting);
    document.querySelector('.toolbar-row').classList.toggle('hidden', isInspecting);
    document.getElementById('inspect-view').classList.toggle('hidden', !isInspecting);
    document.getElementById('hangar-view').classList.toggle('hidden', isInspecting || isAnalytics);
    document.getElementById('analytics-view').classList.toggle('hidden', !isAnalytics);
    document.getElementById('filter-controls').classList.toggle('hidden', isInspecting || isAnalytics);

    if (isInspecting) {
        closeCategorySideDrawer();
        updateCategorySideTab([]);
        renderInspectView();
    } else if (isAnalytics) {
        closeCategorySideDrawer();
        updateCategorySideTab([]);
        renderAnalyticsCharts();
    } else {
        renderHangarGrid();
    }
}

function populateSeriesDropdown() {
    const select = document.getElementById('filter-series');
    const prev = state.seriesFilter;
    const seriesSet = new Set(getVisibleKits().map(k => k.series).filter(Boolean));
    const sorted = Array.from(seriesSet).sort((a, b) => a.localeCompare(b));

    select.innerHTML = '<option value="ALL">All Series</option>';
    sorted.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        select.appendChild(opt);
    });

    select.value = seriesSet.has(prev) ? prev : 'ALL';
    state.seriesFilter = select.value;
}

function getOrderedCategories(extraSet = new Set()) {
    const ordered = [...DEFAULT_CATEGORIES];
    const extra = Array.from(extraSet)
        .filter(c => c && !DEFAULT_CATEGORIES.includes(c))
        .sort((a, b) => a.localeCompare(b));
    return ordered.concat(extra);
}

function populateCategoryDropdown() {
    const select = document.getElementById('filter-category');
    if (!select) return;
    const prev = state.categoryFilter;
    const visible = getVisibleKits();
    const catSet = new Set(visible.map(k => (k.category || '').trim()).filter(Boolean));
    const hasUncategorized = visible.some(k => !(k.category || '').trim());
    const ordered = getOrderedCategories(catSet);

    select.innerHTML = '<option value="ALL">All Categories</option>';
    ordered.forEach(c => {
        if (!catSet.has(c) && !DEFAULT_CATEGORIES.includes(c)) return;
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
    });
    if (hasUncategorized) {
        const opt = document.createElement('option');
        opt.value = 'UNCATEGORIZED';
        opt.textContent = 'Uncategorized';
        select.appendChild(opt);
    }

    const validValues = new Set(Array.from(select.options).map(o => o.value));
    select.value = validValues.has(prev) ? prev : 'ALL';
    state.categoryFilter = select.value;

    const datalist = document.getElementById('category-suggestions');
    if (datalist) {
        datalist.innerHTML = ordered
            .map(c => `<option value="${escapeHtml(c)}">`)
            .join('');
    }
}

function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

function renderKPIs() {
    const visible = getVisibleKits();
    const owned = visible.filter(k => k.status !== 'Wishlist');
    const wishlist = visible.filter(k => k.status === 'Wishlist');

    const built = owned.filter(k => ['Completed', 'Detailed', 'Snap-Built', 'In Progress'].includes(k.status));
    const backlog = owned.filter(k => k.status === 'Backlog');

    const totalSpent = owned.reduce((sum, k) => sum + (Number(k.price_idr) || 0), 0);
    const avgSpent = owned.length ? Math.round(totalSpent / owned.length) : 0;
    const completionRate = visible.length ? Math.round((owned.length / visible.length) * 100) : 0;

    setText('kpi-built-count', built.length);
    setText('kpi-backlog-count', backlog.length);
    setText('kpi-wishlist-mini-count', wishlist.length);

    setText('kpi-owned-total', owned.length);
    setText('kpi-owned-sub', `${wishlist.length} in Wishlist`);

    setText('kpi-total-spent', formatIDR(totalSpent));
    setText('kpi-avg-spent', `Avg ${formatIDR(avgSpent)} / kit`);

    setText('kpi-completion-rate', `${completionRate}%`);
    const completionBar = document.getElementById('kpi-completion-bar');
    if (completionBar) completionBar.style.width = `${completionRate}%`;

    const sortedOwned = [...owned].sort((a, b) =>
        String(b.purchase_date || '').localeCompare(String(a.purchase_date || ''))
    );
    const latest = sortedOwned[0] || null;
    const pickupCard = document.getElementById('kpi-pickup-card');
    const pickupThumb = document.getElementById('kpi-pickup-thumb');
    const pickupImg = document.getElementById('kpi-pickup-img');

    if (pickupCard && pickupThumb && pickupImg) {
        if (latest) {
            pickupCard.dataset.kitId = latest.id;
            setText('kpi-pickup-name', latest.name);
            setText('kpi-pickup-meta', [latest.purchase_date, latest.store_name].filter(Boolean).join(' • ') || latest.grade);
            if (latest.image_url) {
                pickupImg.src = latest.image_url;
                pickupImg.alt = latest.name;
                pickupThumb.classList.remove('hidden');
            } else {
                pickupImg.removeAttribute('src');
                pickupThumb.classList.add('hidden');
            }
        } else {
            delete pickupCard.dataset.kitId;
            setText('kpi-pickup-name', '—');
            setText('kpi-pickup-meta', 'No purchases yet');
            pickupImg.removeAttribute('src');
            pickupThumb.classList.add('hidden');
        }
    }

    syncKpiClones();
}

function syncKpiClones() {
    const track = document.getElementById('kpi-track');
    if (!track) return;
    track.querySelectorAll('.kpi-card-clone').forEach(el => el.remove());

    const originals = Array.from(track.querySelectorAll('.kpi-card'));
    originals.forEach(card => {
        const clone = card.cloneNode(true);
        clone.classList.add('kpi-card-clone');
        clone.removeAttribute('id');
        clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        track.appendChild(clone);
    });
}

function initKpiAutoScroll() {
    const kpiBar = document.getElementById('kpi-bar');
    const track = document.getElementById('kpi-track');
    if (!kpiBar || !track) return;

    const portraitMq = window.matchMedia('(max-aspect-ratio: 3/2)');
    let isInteracting = false;
    let resumeTimer = null;
    let carry = 0;

    const pauseAuto = () => {
        isInteracting = true;
        clearTimeout(resumeTimer);
    };
    const scheduleResume = () => {
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => {
            isInteracting = false;
        }, 1400);
    };

    kpiBar.addEventListener('pointerdown', pauseAuto);
    kpiBar.addEventListener('touchstart', pauseAuto, { passive: true });
    kpiBar.addEventListener('mouseenter', pauseAuto);
    kpiBar.addEventListener('pointerup', scheduleResume);
    kpiBar.addEventListener('touchend', scheduleResume, { passive: true });
    kpiBar.addEventListener('mouseleave', scheduleResume);

    kpiBar.addEventListener('click', e => {
        const pickup = e.target.closest('.kpi-card-pickup');
        if (pickup && pickup.dataset.kitId) {
            openInspectView(pickup.dataset.kitId);
        }
    });

    let lastTime = performance.now();
    const step = now => {
        const dt = Math.min(now - lastTime, 50);
        lastTime = now;

        if (portraitMq.matches && !isInteracting && !kpiBar.classList.contains('hidden')) {
            const halfWidth = track.scrollWidth / 2;
            if (halfWidth > kpiBar.clientWidth) {
                carry += (dt * 0.032); // ~32px/sec static right-to-left scroll
                if (carry >= 1) {
                    const px = Math.floor(carry);
                    carry -= px;
                    kpiBar.scrollLeft += px;
                    if (kpiBar.scrollLeft >= halfWidth) {
                        kpiBar.scrollLeft -= halfWidth;
                    }
                }
            }
        }
        requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

function renderTabBadges() {
    const visible = getVisibleKits();
    const ownedCount = visible.filter(k => k.status !== 'Wishlist').length;
    const wishlistCount = visible.filter(k => k.status === 'Wishlist').length;
    document.getElementById('badge-owned').textContent = ownedCount;
    document.getElementById('badge-wishlist').textContent = wishlistCount;
    document.getElementById('badge-all').textContent = visible.length;
}

function renderKitCard(kit) {
    const sClass = statusClass(kit.status);

    const mediaHtml = kit.image_url
        ? `<img src="${escapeHtml(kit.image_url)}" alt="${escapeHtml(kit.name)}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
           <div class="kit-placeholder-art" style="display:none;">
               <span class="kit-placeholder-grade">${escapeHtml(kit.grade)}</span>
               <span class="kit-placeholder-scale">${escapeHtml(kit.scale)} ${escapeHtml(kit.product_number)}</span>
           </div>`
        : `<div class="kit-placeholder-art">
               <span class="kit-placeholder-grade">${escapeHtml(kit.grade)}</span>
               <span class="kit-placeholder-scale">${escapeHtml(kit.scale)} ${escapeHtml(kit.product_number)}</span>
           </div>`;

    const isWishlist = kit.status === 'Wishlist';
    const flagsHtml = isWishlist
        ? ''
        : `<div class="kit-flags-row">${WORK_FLAGS.map(f => {
            const active = Boolean(kit[f.key]);
            return `<button type="button" class="flag-toggle-btn ${active ? 'active' : ''}" data-action="toggle-flag" data-kit-id="${escapeHtml(kit.id)}" data-flag="${f.key}" title="${f.label}">${f.short}</button>`;
        }).join('')}</div>`;

    const acquireBtn = isWishlist
        ? `<button type="button" class="btn-xs btn-xs-accent owner-only" data-action="acquire-kit" data-kit-id="${escapeHtml(kit.id)}" title="Mark as purchased and move to Backlog">Acquire</button>`
        : '';

    const footerPriceHtml = isWishlist
        ? `<div class="kit-price-block">
               <span class="kit-price">Hunting List</span>
               <span class="kit-store">${escapeHtml(kit.store_name || 'Target: Any Hobby Shop')}</span>
           </div>`
        : `<div class="kit-price-block">
               <span class="kit-price">${formatIDR(kit.price_idr)}</span>
               <span class="kit-store">${escapeHtml(kit.store_name || 'No store')} ${kit.purchase_date ? '&bull; ' + escapeHtml(kit.purchase_date) : ''}</span>
           </div>`;

    const primaryClickAction = isWishlist ? 'edit-kit' : 'inspect-kit';
    const inspectBtn = isWishlist
        ? ''
        : `<button type="button" class="btn-xs btn-xs-accent" data-action="inspect-kit" data-kit-id="${escapeHtml(kit.id)}">Inspect</button>`;

    return `
        <article class="kit-card" data-kit-id="${escapeHtml(kit.id)}">
            <div class="kit-card-media" data-action="${primaryClickAction}" data-kit-id="${escapeHtml(kit.id)}">
                ${mediaHtml}
                <div class="kit-media-badges-top">
                    <span class="grade-badge">${escapeHtml(kit.grade)} ${escapeHtml(kit.scale)}</span>
                    <span class="status-pill ${sClass}">${escapeHtml(kit.status)}</span>
                </div>
            </div>

            <div class="kit-card-body">
                <div class="kit-card-header" data-action="${primaryClickAction}" data-kit-id="${escapeHtml(kit.id)}">
                    <h3 class="kit-card-title">${escapeHtml(kit.name)}</h3>
                    <div class="kit-card-series">${escapeHtml(kit.series || 'Universal Century')} ${kit.product_number ? '&bull; ' + escapeHtml(kit.product_number) : ''}</div>
                </div>

                ${kit.notes ? `<p class="kit-notes-preview">${escapeHtml(kit.notes)}</p>` : ''}

                ${flagsHtml}
            </div>

            <div class="kit-card-footer">
                ${footerPriceHtml}
                <div class="kit-card-actions">
                    ${acquireBtn}
                    ${inspectBtn}
                    <button type="button" class="btn-xs owner-only" data-action="edit-kit" data-kit-id="${escapeHtml(kit.id)}">Edit</button>
                </div>
            </div>
        </article>
    `;
}

function renderHangarGrid() {
    const grid = document.getElementById('hangar-grid');
    const emptyState = document.getElementById('empty-state');
    const kits = getFilteredKits();

    if (!kits.length) {
        grid.innerHTML = '';
        emptyState.classList.remove('hidden');
        updateCategorySideTab([]);
        return;
    }

    emptyState.classList.add('hidden');

    const grouped = new Map();
    const extraCats = new Set();
    kits.forEach(kit => {
        const cat = (kit.category || '').trim();
        const key = cat || 'Uncategorized';
        if (cat && !DEFAULT_CATEGORIES.includes(cat)) extraCats.add(cat);
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(kit);
    });

    const orderedKeys = getOrderedCategories(extraCats).filter(k => grouped.has(k));
    if (grouped.has('Uncategorized')) orderedKeys.push('Uncategorized');

    grid.innerHTML = orderedKeys.map(categoryName => {
        const groupKits = grouped.get(categoryName);
        const countLabel = `${groupKits.length} ${groupKits.length === 1 ? 'kit' : 'kits'}`;
        return `
            <section class="category-group" data-category="${escapeHtml(categoryName)}">
                <div class="category-group-header">
                    <h2 class="category-group-title">${escapeHtml(categoryName)}</h2>
                    <span class="category-group-count">${countLabel}</span>
                    <span class="category-group-line" aria-hidden="true"></span>
                </div>
                <div class="category-cards-grid">
                    ${groupKits.map(renderKitCard).join('')}
                </div>
            </section>
        `;
    }).join('');

    updateCategorySideTab(orderedKeys.map(name => ({
        name,
        count: grouped.get(name).length
    })));
}

function updateCategorySideTab(entries) {
    const drawer = document.getElementById('category-side-drawer');
    const list = document.getElementById('category-side-list');
    if (!drawer || !list) return;

    if (!entries.length) {
        closeCategorySideDrawer();
        drawer.classList.add('hidden');
        list.innerHTML = '';
        return;
    }

    drawer.classList.remove('hidden');
    list.innerHTML = entries.map(item => `
        <button type="button" class="category-side-item" data-jump-category="${escapeHtml(item.name)}">
            <span class="category-side-item-label">${escapeHtml(item.name)}</span>
            <span class="category-side-item-count">${item.count}</span>
        </button>
    `).join('');
}

function openCategorySideDrawer() {
    const drawer = document.getElementById('category-side-drawer');
    const backdrop = document.getElementById('category-side-backdrop');
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-expanded', 'true');
    if (backdrop) backdrop.classList.remove('hidden');
}

function closeCategorySideDrawer() {
    const drawer = document.getElementById('category-side-drawer');
    const backdrop = document.getElementById('category-side-backdrop');
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-expanded', 'false');
    if (backdrop) backdrop.classList.add('hidden');
}

// --- ANALYTICS (PLOTLY) ---
function getThemePlotColors() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    return {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        text: isDark ? '#F4F4F5' : '#0F172A',
        grid: isDark ? '#2A2A30' : '#E2E8F0',
        accent: isDark ? '#6B9BD2' : '#2563EB',
        palette: ['#2563EB', '#059669', '#D97706', '#7C3AED', '#0891B2', '#DB2777', '#64748B']
    };
}

function renderAnalyticsCharts() {
    if (state.view !== 'analytics' || typeof Plotly === 'undefined') return;

    const colors = getThemePlotColors();
    const owned = getVisibleKits().filter(k => k.status !== 'Wishlist');
    const plotConfig = { displayModeBar: false, responsive: true };
    const baseFont = { family: 'Inter, sans-serif', size: 11, color: colors.text };

    // 1. Grade Distribution
    const gradeCounts = {};
    owned.forEach(k => {
        gradeCounts[k.grade] = (gradeCounts[k.grade] || 0) + 1;
    });
    const grades = Object.keys(gradeCounts);
    const gradeVals = grades.map(g => gradeCounts[g]);

    Plotly.react('chart-grade', [{
        type: 'pie',
        labels: grades.length ? grades : ['No Kits'],
        values: gradeVals.length ? gradeVals : [1],
        hole: 0.45,
        marker: { colors: colors.palette },
        textinfo: grades.length ? 'label+value' : 'none',
        textposition: 'inside',
        insidetextorientation: 'horizontal',
        textfont: { size: 11, color: '#FFFFFF' }
    }], {
        margin: { t: 12, b: 12, l: 12, r: 12 },
        paper_bgcolor: colors.paper_bgcolor,
        font: baseFont,
        showlegend: true,
        legend: { orientation: 'v', x: 1, y: 0.5 }
    }, plotConfig);

    // 2. Series Breakdown
    const seriesCounts = {};
    owned.forEach(k => {
        const s = k.series || 'Other';
        seriesCounts[s] = (seriesCounts[s] || 0) + 1;
    });
    const sortedSeries = Object.entries(seriesCounts).sort((a, b) => a[1] - b[1]).slice(-10);

    Plotly.react('chart-series', [{
        type: 'bar',
        orientation: 'h',
        x: sortedSeries.map(item => item[1]),
        y: sortedSeries.map(item => item[0]),
        marker: { color: colors.accent, opacity: 0.88 }
    }], {
        margin: { t: 10, b: 28, l: 130, r: 16 },
        paper_bgcolor: colors.paper_bgcolor,
        plot_bgcolor: colors.plot_bgcolor,
        font: baseFont,
        xaxis: { gridcolor: colors.grid, dtick: 1, zeroline: false },
        yaxis: { automargin: true }
    }, plotConfig);

    // 3. Monthly Spending (IDR)
    const monthly = {};
    owned.forEach(k => {
        if (!k.purchase_date) return;
        const ym = String(k.purchase_date).slice(0, 7);
        monthly[ym] = (monthly[ym] || 0) + (Number(k.price_idr) || 0);
    });
    const months = Object.keys(monthly).sort();
    const spendVals = months.map(m => monthly[m]);

    Plotly.react('chart-spending', [{
        type: 'bar',
        x: months,
        y: spendVals,
        marker: { color: '#059669', opacity: 0.88 },
        hovertemplate: '%{x}<br>Rp %{y:,.0f}<extra></extra>'
    }], {
        margin: { t: 12, b: 32, l: 65, r: 16 },
        paper_bgcolor: colors.paper_bgcolor,
        plot_bgcolor: colors.plot_bgcolor,
        font: baseFont,
        xaxis: { gridcolor: colors.grid },
        yaxis: { gridcolor: colors.grid, zeroline: false }
    }, plotConfig);
}

// --- IMAGE UPLOAD HELPER ---
function setModalImagePreview(src, labelText = '') {
    const hiddenInput = document.getElementById('kit-image');
    const preview = document.getElementById('kit-image-preview');
    const nameEl = document.getElementById('kit-image-name');
    const clearBtn = document.getElementById('kit-image-clear');

    hiddenInput.value = src || '';
    if (src) {
        preview.src = src;
        preview.classList.remove('hidden');
        clearBtn.classList.remove('hidden');
        nameEl.textContent = labelText || (src.startsWith('data:') ? 'Uploaded image ready' : src);
    } else {
        preview.removeAttribute('src');
        preview.classList.add('hidden');
        clearBtn.classList.add('hidden');
        nameEl.textContent = 'No picture selected';
    }
}

function readAndCompressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.onload = ev => {
            const dataUrl = ev.target.result;
            if (file.size <= 180 * 1024) {
                resolve(dataUrl);
                return;
            }
            const img = new Image();
            img.onerror = () => resolve(dataUrl);
            img.onload = () => {
                const maxW = 640;
                const scale = img.width > maxW ? maxW / img.width : 1;
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                const compressed = canvas.toDataURL('image/webp', 0.85);
                resolve(compressed || dataUrl);
            };
            img.src = dataUrl;
        };
        reader.readAsDataURL(file);
    });
}

// --- INSPECT VIEW (OWNED KIT DETAIL PAGE) ---
function openInspectView(kitId) {
    state.inspectedKitId = kitId;
    renderActiveView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeInspectView() {
    state.inspectedKitId = null;
    renderAll();
}

function renderInspectView() {
    const kit = state.kits.find(k => k.id === state.inspectedKitId);
    if (!kit) {
        closeInspectView();
        return;
    }

    if (!Array.isArray(kit.photos)) kit.photos = [];
    if (!Array.isArray(kit.issues)) kit.issues = [];
    if (!Array.isArray(kit.addons)) kit.addons = [];

    document.getElementById('inspect-status-select').value = kit.status === 'Wishlist' ? 'Backlog' : kit.status;
    document.getElementById('inspect-title').textContent = kit.name;
    document.getElementById('inspect-subtitle').textContent = `${kit.series || 'Universal Century'}${kit.product_number ? ' • ' + kit.product_number : ''}`;

    const heroMedia = document.getElementById('inspect-hero-media');
    heroMedia.innerHTML = kit.image_url
        ? `<img src="${escapeHtml(kit.image_url)}" alt="${escapeHtml(kit.name)}">`
        : `<div class="kit-placeholder-art">
               <span class="kit-placeholder-grade">${escapeHtml(kit.grade)}</span>
               <span class="kit-placeholder-scale">${escapeHtml(kit.scale)} ${escapeHtml(kit.product_number)}</span>
           </div>`;

    document.getElementById('inspect-badges').innerHTML = `
        <span class="grade-badge">${escapeHtml(kit.grade)} ${escapeHtml(kit.scale)}</span>
        <span class="status-pill ${statusClass(kit.status)}">${escapeHtml(kit.status)}</span>
        ${kit.category ? `<span class="category-badge">${escapeHtml(kit.category)}</span>` : ''}
    `;

    document.getElementById('inspect-meta').innerHTML = `
        <div class="inspect-meta-item">
            <span class="inspect-meta-label">Price</span>
            <span class="inspect-meta-val">${formatIDR(kit.price_idr)}</span>
        </div>
        <div class="inspect-meta-item">
            <span class="inspect-meta-label">Store</span>
            <span class="inspect-meta-val">${escapeHtml(kit.store_name || '—')}</span>
        </div>
        <div class="inspect-meta-item">
            <span class="inspect-meta-label">Purchased</span>
            <span class="inspect-meta-val">${escapeHtml(kit.purchase_date || '—')}</span>
        </div>
    `;

    document.getElementById('inspect-flags-row').innerHTML = WORK_FLAGS.map(f => {
        const active = Boolean(kit[f.key]);
        return `<button type="button" class="flag-toggle-btn ${active ? 'active' : ''}" data-inspect-flag="${f.key}" title="${f.label}">${f.label}</button>`;
    }).join('');

    document.getElementById('inspect-notes-input').value = kit.notes || '';
    document.getElementById('inspect-notes-saved').classList.add('hidden');

    renderInspectIssues(kit);
    renderInspectPhotos(kit);
    renderInspectAddons(kit);
}

function renderInspectIssues(kit) {
    const container = document.getElementById('inspect-issues-list');
    if (!kit.issues.length) {
        container.innerHTML = '<div class="inspect-list-empty">No damaged or missing parts logged.</div>';
        return;
    }
    container.innerHTML = kit.issues.map(item => {
        const tagClass = 'tag-' + String(item.type || 'other').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return `
            <div class="inspect-list-item ${item.resolved ? 'done' : ''}">
                <div class="inspect-item-left">
                    <input type="checkbox" data-issue-toggle="${escapeHtml(item.id)}" ${item.resolved ? 'checked' : ''} title="Mark resolved">
                    <span class="inspect-item-tag ${tagClass}">${escapeHtml(item.type || 'Other')}</span>
                    <span class="inspect-item-text">${escapeHtml(item.text)}</span>
                </div>
                <button type="button" class="btn-xs" data-issue-delete="${escapeHtml(item.id)}" title="Remove">&times;</button>
            </div>
        `;
    }).join('');
}

function renderInspectPhotos(kit) {
    const grid = document.getElementById('inspect-photos-grid');
    document.getElementById('inspect-photos-count').textContent = `${kit.photos.length} photo${kit.photos.length === 1 ? '' : 's'} uploaded`;
    if (!kit.photos.length) {
        grid.innerHTML = '<div class="inspect-list-empty" style="grid-column: 1 / -1;">No build photos yet. Upload pictures you took of this model.</div>';
        return;
    }
    grid.innerHTML = kit.photos.map(p => `
        <div class="inspect-photo-tile" data-photo-view="${escapeHtml(p.id)}">
            <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.name || kit.name)}">
            <button type="button" class="inspect-photo-del" data-photo-delete="${escapeHtml(p.id)}" title="Delete photo">&times;</button>
        </div>
    `).join('');
}

function renderInspectAddons(kit) {
    const container = document.getElementById('inspect-addons-list');
    const remaining = kit.addons.filter(a => !a.acquired).length;
    document.getElementById('inspect-addons-count').textContent = `${kit.addons.length} item${kit.addons.length === 1 ? '' : 's'} (${remaining} wanted)`;
    if (!kit.addons.length) {
        container.innerHTML = '<div class="inspect-list-empty">No add-ons or weapons in this kit\'s wishlist yet.</div>';
        return;
    }
    container.innerHTML = kit.addons.map(a => `
        <div class="inspect-list-item ${a.acquired ? 'done' : ''}">
            <div class="inspect-item-left">
                <input type="checkbox" data-addon-toggle="${escapeHtml(a.id)}" ${a.acquired ? 'checked' : ''} title="Mark acquired">
                <span class="inspect-item-tag">${escapeHtml(a.category || 'Option Parts')}</span>
                <span class="inspect-item-text">${escapeHtml(a.name)}</span>
            </div>
            <button type="button" class="btn-xs" data-addon-delete="${escapeHtml(a.id)}" title="Remove">&times;</button>
        </div>
    `).join('');
}

function openLightbox(src, caption = '') {
    document.getElementById('lightbox-img').src = src;
    document.getElementById('lightbox-caption').textContent = caption;
    document.getElementById('photo-lightbox').classList.remove('hidden');
}

// --- OWNER AUTH (SHA-256) ---
async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

function getExpectedAuthHash() {
    return String(window.OWNER_AUTH_HASH || '').trim().toLowerCase();
}

function applyOwnerMode() {
    document.body.classList.toggle('read-only', !state.isOwner);
    const btn = document.getElementById('owner-auth-btn');
    const label = document.getElementById('owner-auth-label');
    if (btn && label) {
        btn.classList.toggle('owner-unlocked', state.isOwner);
        label.textContent = state.isOwner ? 'Owner ✓' : 'Owner';
    }
    const mobileBtn = document.getElementById('mobile-owner-btn');
    const mobileLabel = document.getElementById('mobile-owner-label');
    if (mobileBtn && mobileLabel) {
        mobileBtn.classList.toggle('owner-unlocked', state.isOwner);
        mobileLabel.textContent = state.isOwner ? 'Owner ✓' : 'Owner';
    }
}

function initOwnerAuth() {
    const expected = getExpectedAuthHash();
    const saved = (localStorage.getItem(STORAGE_KEYS.OWNER_AUTH) || '').trim().toLowerCase();
    if (expected) {
        state.isOwner = saved === expected;
    } else {
        state.isOwner = saved === 'local-unlocked';
    }
    applyOwnerMode();
}

function updateGithubSaveButton() {
    const btn = document.getElementById('save-github-btn');
    const label = document.getElementById('save-github-label');
    const text = state.hasUnsavedChanges ? 'Save to GitHub *' : 'Save to GitHub';
    if (btn && label) {
        btn.classList.toggle('has-unsaved', state.hasUnsavedChanges);
        label.textContent = text;
    }
    const mBtn = document.getElementById('mobile-save-github-btn');
    const mLabel = document.getElementById('mobile-save-github-label');
    if (mBtn && mLabel) {
        mBtn.classList.toggle('has-unsaved', state.hasUnsavedChanges);
        mLabel.textContent = text;
    }
}

function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
}

async function saveToGitHub() {
    if (!state.isOwner) return;
    const pat = (localStorage.getItem(STORAGE_KEYS.GITHUB_PAT) || '').trim();
    if (!pat) {
        openAuthModal('Add your GitHub Fine-Grained PAT below to enable live saving to GitHub.');
        return;
    }

    const btn = document.getElementById('save-github-btn');
    const label = document.getElementById('save-github-label');
    btn.disabled = true;
    label.textContent = 'Saving...';

    const apiUrl = `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/contents/${GITHUB_CONFIG.path}`;
    const headers = {
        'Authorization': `Bearer ${pat}`,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
    };

    try {
        const getRes = await fetch(`${apiUrl}?ref=${GITHUB_CONFIG.branch}`, { headers });
        if (!getRes.ok) {
            const errBody = await getRes.json().catch(() => ({}));
            throw new Error(errBody.message || `GitHub GET failed (${getRes.status})`);
        }
        const fileMeta = await getRes.json();
        const csvText = toCSV(state.kits);

        const putRes = await fetch(apiUrl, {
            method: 'PUT',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: `Update kits.csv from Gunpla Hangar (${new Date().toISOString().slice(0, 10)})`,
                content: utf8ToBase64(csvText),
                sha: fileMeta.sha,
                branch: GITHUB_CONFIG.branch
            })
        });

        if (!putRes.ok) {
            const errBody = await putRes.json().catch(() => ({}));
            throw new Error(errBody.message || `GitHub PUT failed (${putRes.status})`);
        }

        localStorage.setItem(STORAGE_KEYS.CSV_SOURCE, csvText);
        state.hasUnsavedChanges = false;
        btn.classList.remove('has-unsaved');
        label.textContent = 'Saved ✓';
        setTimeout(() => updateGithubSaveButton(), 2500);
    } catch (err) {
        alert(`GitHub save failed: ${err.message}`);
        updateGithubSaveButton();
    } finally {
        btn.disabled = false;
    }
}

function openAuthModal(customHint = '') {
    const backdrop = document.getElementById('auth-modal-backdrop');
    const input = document.getElementById('auth-password-input');
    const patInput = document.getElementById('auth-pat-input');
    const fb = document.getElementById('auth-feedback');
    const lockBtn = document.getElementById('auth-lock-btn');
    const unlockBtn = document.getElementById('auth-unlock-btn');
    const savePatBtn = document.getElementById('auth-save-pat-btn');
    const pwGroup = document.getElementById('auth-password-group');
    const patGroup = document.getElementById('auth-pat-group');
    const hint = document.getElementById('auth-modal-hint');

    fb.classList.add('hidden');
    input.value = '';
    patInput.value = localStorage.getItem(STORAGE_KEYS.GITHUB_PAT) || '';
    lockBtn.classList.toggle('hidden', !state.isOwner);
    unlockBtn.classList.toggle('hidden', state.isOwner);
    savePatBtn.classList.toggle('hidden', !state.isOwner);
    pwGroup.classList.toggle('hidden', state.isOwner);
    patGroup.classList.toggle('hidden', !state.isOwner);

    if (customHint) {
        hint.textContent = customHint;
    } else if (state.isOwner) {
        hint.textContent = 'Owner edit access is unlocked. Paste your GitHub Fine-Grained PAT below to enable Save to GitHub.';
    } else if (!getExpectedAuthHash()) {
        hint.textContent = 'Local preview mode (no deployed password hash found). Click Unlock to enable editing locally.';
    } else {
        hint.textContent = 'Enter your owner password to unlock editing, photo uploads, and GitHub live save.';
    }

    backdrop.classList.remove('hidden');
    if (!state.isOwner) input.focus();
}

// --- MODAL HANDLERS ---
function syncModalFieldsForStatus() {
    const isWishlist = document.getElementById('kit-status').value === 'Wishlist';
    document.getElementById('owned-cost-row').classList.toggle('hidden', isWishlist);
    document.getElementById('work-log-section').classList.toggle('hidden', isWishlist);
    document.getElementById('sourcing-section-title').textContent = isWishlist ? 'Hunting & Sourcing' : 'Cost & Sourcing';
}

function openKitModal(kitId = null, forceStatus = null) {
    if (!state.isOwner) return;
    const backdrop = document.getElementById('kit-modal-backdrop');
    const form = document.getElementById('kit-form');
    const deleteBtn = document.getElementById('kit-delete-btn');
    const deleteConfirmBox = document.getElementById('delete-confirm-box');
    const deleteConfirmInput = document.getElementById('kit-delete-confirm-input');
    const deleteConfirmBtn = document.getElementById('kit-delete-confirm-btn');
    form.reset();
    deleteConfirmBox.classList.add('hidden');
    deleteConfirmInput.value = '';
    deleteConfirmBtn.disabled = true;

    if (kitId) {
        const kit = state.kits.find(k => k.id === kitId);
        if (!kit) return;
        const targetStatus = forceStatus || kit.status || 'Backlog';
        document.getElementById('kit-modal-title').textContent = forceStatus === 'Backlog'
            ? `Acquire Kit: ${kit.name}`
            : `Edit: ${kit.name}`;
        document.getElementById('kit-id').value = kit.id;
        document.getElementById('kit-name').value = kit.name || '';
        document.getElementById('kit-grade').value = kit.grade || 'HG';
        document.getElementById('kit-scale').value = kit.scale || '1/144';
        document.getElementById('kit-number').value = kit.product_number || '';
        document.getElementById('kit-series').value = kit.series || '';
        document.getElementById('kit-category').value = kit.category || '';
        document.getElementById('kit-status').value = targetStatus;
        document.getElementById('kit-price').value = kit.price_idr || '';
        document.getElementById('kit-date').value = kit.purchase_date || (forceStatus === 'Backlog' ? new Date().toISOString().slice(0, 10) : '');
        document.getElementById('kit-store').value = kit.store_name || '';
        setModalImagePreview(kit.image_url || '');
        document.getElementById('flag-panel-lined').checked = Boolean(kit.panel_lined);
        document.getElementById('flag-decals').checked = Boolean(kit.decals_applied);
        document.getElementById('flag-top-coated').checked = Boolean(kit.top_coated);
        document.getElementById('flag-custom-painted').checked = Boolean(kit.custom_painted);
        document.getElementById('flag-action-base').checked = Boolean(kit.action_base_attached);
        document.getElementById('kit-notes').value = kit.notes || '';
        deleteBtn.classList.remove('hidden');
    } else {
        const defaultStatus = forceStatus || (state.view === 'wishlist' ? 'Wishlist' : 'Backlog');
        document.getElementById('kit-modal-title').textContent = defaultStatus === 'Wishlist' ? 'Add to Wishlist' : 'Add Gunpla Kit';
        document.getElementById('kit-id').value = '';
        document.getElementById('kit-status').value = defaultStatus;
        document.getElementById('kit-date').value = defaultStatus === 'Wishlist' ? '' : new Date().toISOString().slice(0, 10);
        setModalImagePreview('');
        deleteBtn.classList.add('hidden');
    }

    syncModalFieldsForStatus();
    backdrop.classList.remove('hidden');
}

function closeKitModal() {
    document.getElementById('kit-modal-backdrop').classList.add('hidden');
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    document.getElementById('theme-toggle-label').textContent = theme === 'dark' ? 'Light' : 'Dark';
    renderAnalyticsCharts();
}

function showCsvFeedback(msg, isError = false) {
    const fb = document.getElementById('csv-feedback');
    fb.textContent = msg;
    fb.classList.toggle('error', isError);
    fb.classList.remove('hidden');
}

// --- INITIALIZATION & EVENT BINDING ---
document.addEventListener('DOMContentLoaded', async () => {
    initOwnerAuth();
    await initKits();

    const currentTheme = document.documentElement.dataset.theme || 'light';
    document.getElementById('theme-toggle-label').textContent = currentTheme === 'dark' ? 'Light' : 'Dark';

    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
    });

    document.getElementById('add-wishlist-header-btn').addEventListener('click', () => openKitModal(null, 'Wishlist'));
    document.getElementById('kit-status').addEventListener('change', syncModalFieldsForStatus);

    document.getElementById('kit-image-file').addEventListener('change', async e => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file (PNG, JPG, WEBP, GIF, AVIF).');
            e.target.value = '';
            return;
        }
        try {
            const dataUrl = await readAndCompressImage(file);
            setModalImagePreview(dataUrl, file.name);
        } catch (err) {
            alert('Could not load the selected image.');
        }
        e.target.value = '';
    });

    document.getElementById('kit-image-clear').addEventListener('click', () => {
        setModalImagePreview('');
    });

    // Portrait KPI Auto-Scroll (right-to-left + manual swipe)
    initKpiAutoScroll();

    // Portrait Collapsible Category Side Tab
    const catSideDrawer = document.getElementById('category-side-drawer');
    const catSideHandle = document.getElementById('category-side-handle');
    const catSideClose = document.getElementById('category-side-close');
    const catSideBackdrop = document.getElementById('category-side-backdrop');
    const catSideList = document.getElementById('category-side-list');
    const catSideTopBtn = document.getElementById('category-side-top-btn');

    if (catSideHandle && catSideDrawer) {
        catSideHandle.addEventListener('click', () => {
            if (catSideDrawer.classList.contains('open')) {
                closeCategorySideDrawer();
            } else {
                openCategorySideDrawer();
            }
        });
    }
    if (catSideClose) catSideClose.addEventListener('click', closeCategorySideDrawer);
    if (catSideBackdrop) catSideBackdrop.addEventListener('click', closeCategorySideDrawer);
    if (catSideTopBtn) {
        catSideTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            closeCategorySideDrawer();
        });
    }
    if (catSideList) {
        catSideList.addEventListener('click', e => {
            const btn = e.target.closest('[data-jump-category]');
            if (!btn) return;
            const targetName = btn.dataset.jumpCategory;
            const sections = Array.from(document.querySelectorAll('#hangar-grid .category-group'));
            const section = sections.find(el => el.dataset.category === targetName);
            if (section) {
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            catSideList.querySelectorAll('.category-side-item').forEach(el => {
                el.classList.toggle('active', el === btn);
            });
            closeCategorySideDrawer();
        });
    }

    // Mobile Header Menu Popover
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuPopover = document.getElementById('mobile-menu-popover');
    const closeMobileMenu = () => {
        if (mobileMenuPopover) mobileMenuPopover.classList.add('hidden');
        if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
    };
    if (mobileMenuBtn && mobileMenuPopover) {
        mobileMenuBtn.addEventListener('click', e => {
            e.stopPropagation();
            const isHidden = mobileMenuPopover.classList.toggle('hidden');
            mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
        });
        document.addEventListener('click', e => {
            if (!mobileMenuPopover.contains(e.target) && e.target !== mobileMenuBtn) {
                closeMobileMenu();
            }
        });
        document.getElementById('mobile-owner-btn').addEventListener('click', () => {
            closeMobileMenu();
            openAuthModal();
        });
        document.getElementById('mobile-save-github-btn').addEventListener('click', () => {
            closeMobileMenu();
            saveToGitHub();
        });
        document.getElementById('mobile-csv-btn').addEventListener('click', () => {
            closeMobileMenu();
            document.getElementById('csv-feedback').classList.add('hidden');
            document.getElementById('csv-modal-backdrop').classList.remove('hidden');
        });
    }

    // View tabs
    document.querySelectorAll('.view-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.view-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            state.view = tab.dataset.view;
            renderActiveView();
        });
    });

    // Filters & search
    document.getElementById('filter-grade').addEventListener('change', e => {
        state.gradeFilter = e.target.value;
        renderHangarGrid();
    });
    document.getElementById('filter-series').addEventListener('change', e => {
        state.seriesFilter = e.target.value;
        renderHangarGrid();
    });
    document.getElementById('filter-category').addEventListener('change', e => {
        state.categoryFilter = e.target.value;
        renderHangarGrid();
    });
    document.getElementById('filter-status').addEventListener('change', e => {
        state.statusFilter = e.target.value;
        renderHangarGrid();
    });
    document.getElementById('sort-by').addEventListener('change', e => {
        state.sortBy = e.target.value;
        renderHangarGrid();
    });
    document.getElementById('kit-search').addEventListener('input', e => {
        state.searchQuery = e.target.value;
        renderHangarGrid();
    });

    document.getElementById('empty-reset-btn').addEventListener('click', () => {
        state.searchQuery = '';
        state.gradeFilter = 'ALL';
        state.seriesFilter = 'ALL';
        state.categoryFilter = 'ALL';
        state.statusFilter = 'ALL';
        document.getElementById('kit-search').value = '';
        document.getElementById('filter-grade').value = 'ALL';
        document.getElementById('filter-series').value = 'ALL';
        document.getElementById('filter-category').value = 'ALL';
        document.getElementById('filter-status').value = 'ALL';
        renderHangarGrid();
    });

    // Hangar grid delegated clicks
    document.getElementById('hangar-grid').addEventListener('click', e => {
        const target = e.target.closest('[data-action]');
        if (!target) return;
        const action = target.dataset.action;
        const kitId = target.dataset.kitId;
        const kit = state.kits.find(k => k.id === kitId);
        if (!kit) return;

        if (action === 'toggle-flag') {
            if (!state.isOwner) return;
            const flag = target.dataset.flag;
            kit[flag] = !Boolean(kit[flag]);
            upsertKit(kit, false);
            renderAll();
        } else if (action === 'acquire-kit') {
            if (!state.isOwner) return;
            openKitModal(kitId, 'Backlog');
        } else if (action === 'inspect-kit') {
            openInspectView(kitId);
        } else if (action === 'edit-kit') {
            if (!state.isOwner) return;
            openKitModal(kitId);
        }
    });

    // Kit Modal form submit & delete
    document.getElementById('kit-form').addEventListener('submit', e => {
        e.preventDefault();
        const existingId = document.getElementById('kit-id').value;
        const isNew = !existingId;
        const status = document.getElementById('kit-status').value;
        const isWishlist = status === 'Wishlist';
        const existingKit = existingId ? state.kits.find(k => k.id === existingId) : null;
        const kit = {
            id: existingId || generateId(),
            name: document.getElementById('kit-name').value.trim(),
            grade: document.getElementById('kit-grade').value,
            scale: document.getElementById('kit-scale').value,
            product_number: document.getElementById('kit-number').value.trim(),
            series: document.getElementById('kit-series').value.trim() || 'Universal Century',
            category: document.getElementById('kit-category').value.trim(),
            status: status,
            priority: 'Medium',
            price_idr: isWishlist ? 0 : (Number(document.getElementById('kit-price').value) || 0),
            purchase_date: isWishlist ? '' : (document.getElementById('kit-date').value || ''),
            store_name: document.getElementById('kit-store').value.trim(),
            image_url: document.getElementById('kit-image').value.trim(),
            panel_lined: isWishlist ? false : document.getElementById('flag-panel-lined').checked,
            decals_applied: isWishlist ? false : document.getElementById('flag-decals').checked,
            top_coated: isWishlist ? false : document.getElementById('flag-top-coated').checked,
            custom_painted: isWishlist ? false : document.getElementById('flag-custom-painted').checked,
            action_base_attached: isWishlist ? false : document.getElementById('flag-action-base').checked,
            notes: document.getElementById('kit-notes').value.trim(),
            photos: existingKit && Array.isArray(existingKit.photos) ? existingKit.photos : [],
            issues: existingKit && Array.isArray(existingKit.issues) ? existingKit.issues : [],
            addons: existingKit && Array.isArray(existingKit.addons) ? existingKit.addons : []
        };

        upsertKit(kit, isNew);
        closeKitModal();
        renderAll();
    });

    document.getElementById('kit-delete-btn').addEventListener('click', () => {
        const id = document.getElementById('kit-id').value;
        const kit = state.kits.find(k => k.id === id);
        if (!kit) return;
        document.getElementById('delete-confirm-target-name').textContent = kit.name;
        document.getElementById('kit-delete-confirm-input').value = '';
        document.getElementById('kit-delete-confirm-btn').disabled = true;
        document.getElementById('delete-confirm-box').classList.remove('hidden');
        document.getElementById('kit-delete-confirm-input').focus();
    });

    document.getElementById('kit-delete-confirm-input').addEventListener('input', e => {
        const id = document.getElementById('kit-id').value;
        const kit = state.kits.find(k => k.id === id);
        const matches = Boolean(kit && e.target.value.trim() === kit.name);
        document.getElementById('kit-delete-confirm-btn').disabled = !matches;
    });

    document.getElementById('kit-delete-cancel-btn').addEventListener('click', () => {
        document.getElementById('delete-confirm-box').classList.add('hidden');
        document.getElementById('kit-delete-confirm-input').value = '';
        document.getElementById('kit-delete-confirm-btn').disabled = true;
    });

    document.getElementById('kit-delete-confirm-btn').addEventListener('click', () => {
        const id = document.getElementById('kit-id').value;
        const kit = state.kits.find(k => k.id === id);
        if (!kit) return;
        if (document.getElementById('kit-delete-confirm-input').value.trim() !== kit.name) return;
        deleteKit(id);
        if (state.inspectedKitId === id) state.inspectedKitId = null;
        closeKitModal();
        renderAll();
    });

    document.getElementById('kit-modal-close').addEventListener('click', closeKitModal);
    document.getElementById('kit-cancel-btn').addEventListener('click', closeKitModal);
    document.getElementById('kit-modal-backdrop').addEventListener('click', e => {
        if (e.target.id === 'kit-modal-backdrop') closeKitModal();
    });

    // CSV Data Modal
    const csvBackdrop = document.getElementById('csv-modal-backdrop');
    document.getElementById('open-csv-modal-btn').addEventListener('click', () => {
        document.getElementById('csv-feedback').classList.add('hidden');
        csvBackdrop.classList.remove('hidden');
    });
    document.getElementById('csv-modal-close').addEventListener('click', () => {
        csvBackdrop.classList.add('hidden');
    });
    csvBackdrop.addEventListener('click', e => {
        if (e.target.id === 'csv-modal-backdrop') csvBackdrop.classList.add('hidden');
    });

    document.getElementById('export-csv-btn').addEventListener('click', () => {
        const csvContent = toCSV(state.kits);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kits.csv';
        a.click();
        URL.revokeObjectURL(url);
        showCsvFeedback(`Exported ${state.kits.length} kits to kits.csv.`);
    });

    document.getElementById('import-csv-input').addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            const parsed = parseCSV(ev.target.result);
            if (!parsed.length) {
                showCsvFeedback('No valid rows found in CSV.', true);
                return;
            }
            state.kits = parsed;
            saveLocalKits();
            renderAll();
            showCsvFeedback(`Imported ${parsed.length} kits from ${file.name}.`);
        };
        reader.readAsText(file);
        e.target.value = '';
    });

    document.getElementById('reload-csv-btn').addEventListener('click', async () => {
        state.kits = await fetchInternalCSV();
        saveLocalKits();
        renderAll();
        showCsvFeedback(`Reloaded ${state.kits.length} kits from kits.csv.`);
    });

    // Inspect View Events
    document.getElementById('inspect-back-btn').addEventListener('click', closeInspectView);
    document.getElementById('inspect-edit-btn').addEventListener('click', () => {
        if (state.inspectedKitId) openKitModal(state.inspectedKitId);
    });
    document.getElementById('inspect-status-select').addEventListener('change', e => {
        if (!state.isOwner) return;
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit) return;
        kit.status = e.target.value;
        upsertKit(kit, false);
        renderAll();
    });
    document.getElementById('inspect-flags-row').addEventListener('click', e => {
        if (!state.isOwner) return;
        const btn = e.target.closest('[data-inspect-flag]');
        if (!btn) return;
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit) return;
        const flag = btn.dataset.inspectFlag;
        kit[flag] = !Boolean(kit[flag]);
        upsertKit(kit, false);
        renderAll();
    });

    // Inspect Issues (Damaged / Missing Parts)
    document.getElementById('inspect-issue-form').addEventListener('submit', e => {
        e.preventDefault();
        if (!state.isOwner) return;
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit) return;
        const text = document.getElementById('inspect-issue-text').value.trim();
        const type = document.getElementById('inspect-issue-type').value;
        if (!text) return;
        if (!Array.isArray(kit.issues)) kit.issues = [];
        kit.issues.unshift({ id: generateId(), text, type, resolved: false });
        document.getElementById('inspect-issue-text').value = '';
        upsertKit(kit, false);
        renderInspectIssues(kit);
    });

    document.getElementById('inspect-issues-list').addEventListener('click', e => {
        if (!state.isOwner) return;
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit) return;
        const toggleEl = e.target.closest('[data-issue-toggle]');
        const delEl = e.target.closest('[data-issue-delete]');
        if (toggleEl) {
            const issue = kit.issues.find(i => i.id === toggleEl.dataset.issueToggle);
            if (issue) {
                issue.resolved = !issue.resolved;
                upsertKit(kit, false);
                renderInspectIssues(kit);
            }
        } else if (delEl) {
            kit.issues = kit.issues.filter(i => i.id !== delEl.dataset.issueDelete);
            upsertKit(kit, false);
            renderInspectIssues(kit);
        }
    });

    // Inspect Build Notes
    document.getElementById('inspect-save-notes-btn').addEventListener('click', () => {
        if (!state.isOwner) return;
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit) return;
        kit.notes = document.getElementById('inspect-notes-input').value.trim();
        upsertKit(kit, false);
        const savedPill = document.getElementById('inspect-notes-saved');
        savedPill.classList.remove('hidden');
        setTimeout(() => savedPill.classList.add('hidden'), 1800);
    });

    // Inspect Build Photos
    document.getElementById('inspect-photo-input').addEventListener('change', async e => {
        if (!state.isOwner) return;
        const files = Array.from(e.target.files || []);
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit || !files.length) return;
        if (!Array.isArray(kit.photos)) kit.photos = [];

        for (const file of files) {
            if (!file.type.startsWith('image/')) continue;
            try {
                const src = await readAndCompressImage(file);
                kit.photos.unshift({ id: generateId(), src, name: file.name });
            } catch (err) {
                console.warn('Skipped photo:', file.name);
            }
        }
        upsertKit(kit, false);
        renderInspectPhotos(kit);
        e.target.value = '';
    });

    document.getElementById('inspect-photos-grid').addEventListener('click', e => {
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit) return;
        const delBtn = e.target.closest('[data-photo-delete]');
        if (delBtn) {
            if (!state.isOwner) return;
            e.stopPropagation();
            kit.photos = kit.photos.filter(p => p.id !== delBtn.dataset.photoDelete);
            upsertKit(kit, false);
            renderInspectPhotos(kit);
            return;
        }
        const tile = e.target.closest('[data-photo-view]');
        if (tile) {
            const photo = kit.photos.find(p => p.id === tile.dataset.photoView);
            if (photo) openLightbox(photo.src, photo.name || kit.name);
        }
    });

    // Inspect Add-Ons & Weapons Wishlist
    document.getElementById('inspect-addon-form').addEventListener('submit', e => {
        e.preventDefault();
        if (!state.isOwner) return;
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit) return;
        const name = document.getElementById('inspect-addon-name').value.trim();
        const category = document.getElementById('inspect-addon-category').value;
        if (!name) return;
        if (!Array.isArray(kit.addons)) kit.addons = [];
        kit.addons.unshift({ id: generateId(), name, category, acquired: false });
        document.getElementById('inspect-addon-name').value = '';
        upsertKit(kit, false);
        renderInspectAddons(kit);
    });

    document.getElementById('inspect-addons-list').addEventListener('click', e => {
        if (!state.isOwner) return;
        const kit = state.kits.find(k => k.id === state.inspectedKitId);
        if (!kit) return;
        const toggleEl = e.target.closest('[data-addon-toggle]');
        const delEl = e.target.closest('[data-addon-delete]');
        if (toggleEl) {
            const addon = kit.addons.find(a => a.id === toggleEl.dataset.addonToggle);
            if (addon) {
                addon.acquired = !addon.acquired;
                upsertKit(kit, false);
                renderInspectAddons(kit);
            }
        } else if (delEl) {
            kit.addons = kit.addons.filter(a => a.id !== delEl.dataset.addonDelete);
            upsertKit(kit, false);
            renderInspectAddons(kit);
        }
    });

    // Lightbox close
    document.getElementById('lightbox-close-btn').addEventListener('click', () => {
        document.getElementById('photo-lightbox').classList.add('hidden');
    });
    document.getElementById('photo-lightbox').addEventListener('click', e => {
        if (e.target.id === 'photo-lightbox') {
            document.getElementById('photo-lightbox').classList.add('hidden');
        }
    });

    // Owner Auth Modal & GitHub Live Save
    const authBackdrop = document.getElementById('auth-modal-backdrop');
    document.getElementById('save-github-btn').addEventListener('click', saveToGitHub);
    document.getElementById('owner-auth-btn').addEventListener('click', () => openAuthModal());
    document.getElementById('auth-modal-close').addEventListener('click', () => authBackdrop.classList.add('hidden'));
    document.getElementById('auth-cancel-btn').addEventListener('click', () => authBackdrop.classList.add('hidden'));
    authBackdrop.addEventListener('click', e => {
        if (e.target.id === 'auth-modal-backdrop') authBackdrop.classList.add('hidden');
    });

    document.getElementById('auth-save-pat-btn').addEventListener('click', () => {
        const pat = document.getElementById('auth-pat-input').value.trim();
        const fb = document.getElementById('auth-feedback');
        if (pat) {
            localStorage.setItem(STORAGE_KEYS.GITHUB_PAT, pat);
            fb.textContent = 'GitHub PAT saved in this browser. You can now use Save to GitHub.';
        } else {
            localStorage.removeItem(STORAGE_KEYS.GITHUB_PAT);
            fb.textContent = 'GitHub PAT cleared from this browser.';
        }
        fb.classList.remove('error', 'hidden');
    });

    document.getElementById('auth-lock-btn').addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEYS.OWNER_AUTH);
        state.isOwner = false;
        applyOwnerMode();
        authBackdrop.classList.add('hidden');
    });

    document.getElementById('auth-form').addEventListener('submit', async e => {
        e.preventDefault();
        const expected = getExpectedAuthHash();
        const fb = document.getElementById('auth-feedback');

        if (!expected) {
            localStorage.setItem(STORAGE_KEYS.OWNER_AUTH, 'local-unlocked');
            state.isOwner = true;
            applyOwnerMode();
            authBackdrop.classList.add('hidden');
            return;
        }

        const pw = document.getElementById('auth-password-input').value.trim();
        const hash = await sha256Hex(pw);
        if (hash === expected) {
            localStorage.setItem(STORAGE_KEYS.OWNER_AUTH, hash);
            state.isOwner = true;
            applyOwnerMode();
            authBackdrop.classList.add('hidden');
        } else {
            fb.textContent = 'Incorrect owner password.';
            fb.classList.add('error');
            fb.classList.remove('hidden');
        }
    });

    window.addEventListener('resize', () => renderAnalyticsCharts());
    window.addEventListener('orientationchange', () => setTimeout(renderAnalyticsCharts, 200));

    renderAll();
});
