const CORRECT_PASSWORD = '2001';
const SESSION_DURATION = 60 * 60 * 1000;
let passInput = '';
let isUnlocked = false;

function checkSession() {
    const saved = localStorage.getItem('adminUnlockTime');
    if (saved) {
        const elapsed = Date.now() - parseInt(saved);
        if (elapsed < SESSION_DURATION) {
            isUnlocked = true;
            showAdminBar();
            return true;
        } else {
            localStorage.removeItem('adminUnlockTime');
        }
    }
    return false;
}

let birthdayModels = [];

function loadModels() {
    const saved = localStorage.getItem('birthdayModels');
    if (saved) {
        birthdayModels = JSON.parse(saved);
    } else {
        birthdayModels = [];
        saveModels();
    }
}

function saveModels() {
    localStorage.setItem('birthdayModels', JSON.stringify(birthdayModels));
}

function getNextId() {
    if (birthdayModels.length === 0) return 1;
    return Math.max(...birthdayModels.map(m => m.id)) + 1;
}

function escapeAttr(str) {
    return str.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function createCard(model) {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.id = model.id;

    const actionsHTML = isUnlocked ? `
        <div class="card-actions">
            <button class="card-action-btn btn-edit" onclick="openEditModal(${model.id})">
                <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                تعديل
            </button>
            <button class="card-action-btn btn-delete" onclick="deleteModel(${model.id})">
                <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                حذف
            </button>
        </div>
    ` : '';

    card.innerHTML = `
        <div class="card-badge">نموذج رقم ${model.id}</div>
        <div class="card-image-wrapper" onclick="openLightbox('${escapeAttr(model.image)}', '${escapeAttr(model.title)}', '${escapeAttr(model.description)}', '${escapeAttr(model.price)}')">
            <img class="card-image" src="${model.image}" alt="${model.title}" loading="lazy" onerror="this.style.display='none'">
            <div class="card-zoom-icon">
                <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
            </div>
        </div>
        <div class="card-body">
            <h3 class="card-name">${model.title}</h3>
            <p class="card-description">${model.description}</p>
            <div class="card-price-wrapper">
                <span class="card-price">${model.price}</span>
                <span class="card-price-label">السعر</span>
            </div>
        </div>
        ${actionsHTML}
    `;

    return card;
}

function renderCards() {
    const grid = document.getElementById('cards-grid');
    grid.innerHTML = '';
    const sorted = [...birthdayModels].sort((a, b) => a.id - b.id);

    sorted.forEach((model, index) => {
        const card = createCard(model);
        card.style.animationDelay = `${index * 0.08}s`;
        grid.appendChild(card);
    });
}

function openLightbox(image, title, description, price) {
    const lightbox = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    const info = document.getElementById('lightbox-info');

    img.src = image;
    img.alt = title;
    info.innerHTML = `
        <h3>${title}</h3>
        <p>${description}</p>
        <div class="lightbox-price">${price}</div>
    `;

    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

/* ===== Password ===== */
function openPassModal() {
    passInput = '';
    updateDots();
    document.getElementById('pass-error').textContent = '';
    document.getElementById('pass-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closePassModal() {
    document.getElementById('pass-modal').classList.remove('active');
    document.body.style.overflow = '';
    passInput = '';
    updateDots();
}

function updateDots() {
    const dots = document.querySelectorAll('#pass-dots .dot');
    dots.forEach((dot, i) => {
        dot.classList.remove('filled', 'error');
        if (i < passInput.length) dot.classList.add('filled');
    });
}

function handleKeyPress(key) {
    if (key === 'clear') {
        passInput = passInput.slice(0, -1);
        updateDots();
        return;
    }

    if (key === 'ok') {
        checkPassword();
        return;
    }

    if (passInput.length >= 4) return;
    passInput += key;
    updateDots();

    if (passInput.length === 4) {
        setTimeout(checkPassword, 200);
    }
}

function checkPassword() {
    if (passInput === CORRECT_PASSWORD) {
        isUnlocked = true;
        localStorage.setItem('adminUnlockTime', Date.now().toString());
        closePassModal();
        renderCards();
        showAdminBar();
    } else {
        const dots = document.querySelectorAll('#pass-dots .dot');
        dots.forEach(d => d.classList.add('error'));
        document.getElementById('pass-error').textContent = 'كلمة المرور خاطئة، حاول مرة أخرى';
        setTimeout(() => {
            passInput = '';
            updateDots();
        }, 600);
    }
}

function showAdminBar() {
    const existing = document.getElementById('admin-bar');
    if (existing) return;
    const bar = document.createElement('div');
    bar.id = 'admin-bar';
    bar.innerHTML = `
        <div class="admin-bar-inner">
            <span>وضع الإدارة مفعّل</span>
            <button onclick="lockAdmin()">قفل لوحة التحكم</button>
        </div>
    `;
    document.body.prepend(bar);

    const style = document.createElement('style');
    style.textContent = `
        .admin-bar{background:linear-gradient(90deg,var(--primary),var(--accent));padding:10px 20px;text-align:center;color:#fff;font-size:0.85rem;font-weight:600;position:sticky;top:0;z-index:800}
        .admin-bar-inner{max-width:1400px;margin:0 auto;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap}
        .admin-bar button{font-family:'Cairo',sans-serif;font-size:0.8rem;padding:6px 16px;border:none;border-radius:20px;background:rgba(255,255,255,0.2);color:#fff;cursor:pointer;transition:0.25s}
        .admin-bar button:hover{background:rgba(255,255,255,0.35)}
    `;
    document.head.appendChild(style);

    document.getElementById('add-birthday-btn').style.display = 'flex';
}

function lockAdmin() {
    isUnlocked = false;
    localStorage.removeItem('adminUnlockTime');
    const bar = document.getElementById('admin-bar');
    if (bar) bar.remove();
    document.getElementById('add-birthday-btn').style.display = 'none';
    renderCards();
}

function deleteModel(id) {
    if (!isUnlocked) return;
    if (!confirm('هل أنت متأكد من حذف هذا النموذج؟')) return;
    birthdayModels = birthdayModels.filter(m => m.id !== id);
    saveModels();
    renderCards();
}

function openEditModal(id) {
    if (!isUnlocked) return;
    const model = birthdayModels.find(m => m.id === id);
    if (!model) return;

    document.getElementById('modal-form-title').textContent = 'تعديل النموذج رقم ' + model.id;
    document.getElementById('form-submit-btn').textContent = 'حفظ التعديلات';
    document.getElementById('f-edit-id').value = model.id;
    document.getElementById('f-title').value = model.title;
    document.getElementById('f-desc').value = model.description;
    document.getElementById('f-price').value = model.price;

    const preview = document.getElementById('f-preview');
    if (model.image && !model.image.startsWith('images/')) {
        preview.src = model.image;
        preview.classList.add('show');
    } else {
        preview.src = '';
        preview.classList.remove('show');
    }

    document.getElementById('add-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function openAddModal() {
    if (!isUnlocked) return;
    document.getElementById('modal-form-title').textContent = 'إضافة نموذج جديد';
    document.getElementById('form-submit-btn').textContent = 'إضافة النموذج';
    document.getElementById('f-edit-id').value = '';
    document.getElementById('add-form').reset();
    document.getElementById('f-preview').classList.remove('show');
    document.getElementById('f-preview').src = '';
    document.getElementById('add-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeAddModal() {
    const modal = document.getElementById('add-modal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
    document.getElementById('add-form').reset();
    document.getElementById('f-preview').classList.remove('show');
    document.getElementById('f-preview').src = '';
}

function handleAddModel(e) {
    e.preventDefault();

    const editId = document.getElementById('f-edit-id').value;
    const title = document.getElementById('f-title').value.trim();
    const desc = document.getElementById('f-desc').value.trim();
    const price = document.getElementById('f-price').value.trim();
    const fileInput = document.getElementById('f-image');
    const preview = document.getElementById('f-preview');

    if (!title || !desc || !price) {
        alert('يرجى ملء جميع الحقول');
        return;
    }

    const processSave = (imageData) => {
        if (editId) {
            const model = birthdayModels.find(m => m.id === parseInt(editId));
            if (model) {
                model.title = title;
                model.description = desc;
                model.price = price;
                if (imageData) model.image = imageData;
            }
        } else {
            const newModel = {
                id: getNextId(),
                title: title,
                description: desc,
                price: price,
                image: imageData || 'images/placeholder.jpg'
            };
            birthdayModels.push(newModel);
        }
        saveModels();
        renderCards();
        closeAddModal();
    };

    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function (ev) {
            processSave(ev.target.result);
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        processSave('');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadModels();
    checkSession();
    renderCards();

    document.querySelector('.add-btn').addEventListener('click', openPassModal);
    document.getElementById('add-birthday-btn').addEventListener('click', openAddModal);

    document.querySelectorAll('#keypad .key').forEach(btn => {
        btn.addEventListener('click', () => handleKeyPress(btn.dataset.key));
    });

    document.getElementById('pass-cancel').addEventListener('click', closePassModal);
    document.querySelector('#pass-modal .modal-overlay').addEventListener('click', closePassModal);

    document.querySelector('#add-modal .modal-close').addEventListener('click', closeAddModal);
    document.querySelector('#add-modal .modal-overlay').addEventListener('click', closeAddModal);
    document.getElementById('add-form').addEventListener('submit', handleAddModel);

    document.getElementById('f-image').addEventListener('change', function () {
        const preview = document.getElementById('f-preview');
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = function (ev) {
                preview.src = ev.target.result;
                preview.classList.add('show');
            };
            reader.readAsDataURL(this.files[0]);
        }
    });

    const lightbox = document.getElementById('lightbox');
    document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
            closePassModal();
            closeAddModal();
        }
    });
});
