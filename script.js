function productImg(label, cat) {
    const colors = { kiyim: "e17055/fff", boshqa: "fdcb6e/2d3436" };
    const c = colors[cat] || "ff6b6b/fff";
    return `https://placehold.co/400x400/${c}?text=${encodeURIComponent(label)}&font=source-sans-pro`;
}

const products = [
    { id: 1, title: "Oq Kiyim", category: "kiyim", price: 299000, image: "https://images.uzum.uz/d7sudls9g1ktqmlk8390/original.jpg", badge: "Eng ko'p sotilgan", sizes: ["S","M","L","XL","XXL"] },
    { id: 2, title: "Attack on Titan Futbolka", category: "kiyim", price: 200000, image: "https://images.uzum.uz/d7rne9rsv8vo2t0bksv0/t_product_540_high.jpg", badge: "Yangi", sizes: ["S","M","L","XL","XXL"] },
    { id: 3, title: "Sukuna Futbolka", category: "kiyim", price: 200000, image: "https://images.uzum.uz/d7rnhjjsv8vo2t0bkvc0/t_product_540_high.jpg", badge: "Chegirma", sizes: ["S","M","L","XL","XXL"] },
    { id: 4, title: "Akaza Oq Futbolka", category: "kiyim", price: 200000, image: "https://images.uzum.uz/d7rn1t3sv8vo2t0bkmfg/t_product_540_high.jpg", sizes: ["S","M","L","XL","XXL"] },
    { id: 5, title: "Jujutsu Kaisen Futbolka", category: "kiyim", price: 200000, image: "https://images.uzum.uz/d04joitpb7f46s8866g0/t_product_540_high.jpg", badge: "Trend", sizes: ["S","M","L","XL","XXL"] },
    { id: 6, title: "Akaza Futbolka", category: "kiyim", price: 200000, image: "https://images.uzum.uz/d7rn4ua1146tv06t7vn0/t_product_540_high.jpg", sizes: ["S","M","L","XL","XXL"] },
    { id: 7, title: "Oq Butsa", category: "butsa", price: 299000, image: "https://images.uzum.uz/d6qqovgs9rf3ubr27ef0/t_product_540_high.jpg", badge: "Yangi", sizes: ["38","39","40","41","42","43","44"] },
    { id: 8, title: "One Piece Futbolka", category: "kiyim", price: 200000, image: "https://images.uzum.uz/d7rn7e49g1ktqmljnovg/t_product_540_high.jpg", badge: "Aksiya", sizes: ["S","M","L","XL","XXL"] },
    { id: 9, title: "F50 Butsa", category: "butsa", price: 250000, image: "https://images.uzum.uz/d8inkna1146tv075te5g/t_product_540_high.jpg", sizes: ["38","39","40","41","42","43","44"] },

    { id: 25, title: "Xolid ibn Valid: Yengilmas qo'mondon", category: "boshqa", price: 179000, image: "https://assets.asaxiy.uz/product/items/desktop/c74d97b01eae257e44aa9d5bade97baf20230108175522247502EuQfeUl8W.jpg.webp", badge: "Yangi" }
];

let cart = [];
let currentFilter = 'all';

function renderProducts(filter = 'all', search = '') {
    const grid = document.getElementById('productGrid');
    const filtered = products.filter(p => {
        const matchCategory = filter === 'all' || p.category === filter;
        const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
        return matchCategory && matchSearch;
    });
    if (filtered.length === 0) {
        grid.innerHTML = '<div class="no-results" style="text-align:center;padding:60px;color:#b2bec3;font-size:18px;">Mahsulot topilmadi</div>';
        return;
    }
    grid.innerHTML = filtered.map(p => `
        <div class="product-card">
            ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
            <img src="${p.image}" alt="${p.title}" class="product-image">
            <div class="product-info">
                <p class="product-category">${p.category === 'kiyim' ? 'Kiyim' : p.category === 'butsa' ? 'Butsalar' : 'Boshqa'}</p>
                <h3 class="product-title">${p.title}</h3>
                <p class="product-price">${p.price.toLocaleString()} so'm</p>
                ${p.sizes ? `
                <div class="size-selector">
                    <span>Razmer:</span>
                    <div class="size-options">
                        ${p.sizes.map(s => `<span class="size-btn" data-pid="${p.id}" data-size="${s}" onclick="selectSize(${p.id},'${s}')">${s}</span>`).join('')}
                    </div>
                </div>` : ''}
                <button class="add-to-cart" onclick="addToCart(${p.id})">
                    <i class="fas fa-cart-plus"></i> Savatga qo'shish
                </button>
            </div>
        </div>
    `).join('');
}

const selectedSizes = {};

function selectSize(id, size) {
    selectedSizes[id] = size;
    document.querySelectorAll(`.size-btn[data-pid="${id}"]`).forEach(el => {
        el.classList.toggle('active', el.dataset.size === size);
    });
}

function filterCategory(category) {
    currentFilter = category;
    document.querySelectorAll('nav ul li').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('nav ul li').forEach(el => {
        if (el.textContent.trim().toLowerCase().includes(category === 'all' ? 'barchasi' : category)) {
            el.classList.add('active');
        }
    });
    const search = document.getElementById('searchInput').value;
    renderProducts(category, search);
}

function searchProducts() {
    const search = document.getElementById('searchInput').value;
    const activeLi = document.querySelector('nav ul li.active');
    if (activeLi) {
        const text = activeLi.textContent.trim().toLowerCase();
        if (text.includes('butsa')) currentFilter = 'butsa';
        else if (text.includes('kiyim')) currentFilter = 'kiyim';
        else if (text.includes('boshqa')) currentFilter = 'boshqa';
        else currentFilter = 'all';
    }
    renderProducts(currentFilter, search);
}

document.getElementById('searchInput').addEventListener('keyup', function(e) {
    if (e.key === 'Enter') searchProducts();
});

function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (product.sizes && !selectedSizes[id]) {
        showToast('Iltimos, razmerni tanlang!');
        return;
    }
    const size = product.sizes ? selectedSizes[id] : null;
    const existing = cart.find(item => item.id === id && item.size === size);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1, size });
    }
    updateCartUI();
    showToast(`${product.title}${size ? ' ('+size+')' : ''} savatga qo'shildi!`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
        removeFromCart(id);
    }
    updateCartUI();
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cartCount').textContent = count;
    const itemsContainer = document.getElementById('cartItems');
    if (cart.length === 0) {
        itemsContainer.innerHTML = '<div style="text-align:center;padding:40px;color:#b2bec3;"><i class="fas fa-shopping-cart" style="font-size:60px;display:block;margin-bottom:15px;"></i>Savat bo\'sh</div>';
        document.getElementById('cartTotal').textContent = '0';
        return;
    }
    itemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.title}">
            <div class="cart-item-info">
                <p class="cart-item-title">${item.title}${item.size ? ` <span style="color:#ff6b6b;font-size:13px;">(${item.size})</span>` : ''}</p>
                <p class="cart-item-price">${item.price.toLocaleString()} so'm</p>
                <div class="cart-item-qty">
                    <button onclick="changeQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button onclick="changeQty(${item.id}, 1)">+</button>
                </div>
            </div>
            <span class="cart-item-remove" onclick="removeFromCart(${item.id})">&times;</span>
        </div>
    `).join('');
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    document.getElementById('cartTotal').textContent = total.toLocaleString();
}

function toggleCart() {
    document.getElementById('cartModal').classList.toggle('show');
}

function toggleSettings() {
    document.getElementById('settingsModal').classList.toggle('show');
    if (document.getElementById('settingsModal').classList.contains('show')) {
        checkBotStatus();
    }
}

async function checkBotStatus() {
    const el = document.getElementById('botStatus');
    try {
        const res = await fetch('/api/config');
        const data = await res.json();
        if (data.botActive && data.adminChatId) {
            el.innerHTML = '<span style="color:#00b894;"><i class="fas fa-check-circle"></i> Bot ulangan va ishlamoqda!</span>';
        } else if (data.hasToken) {
            el.innerHTML = '<span style="color:#fdcb6e;"><i class="fas fa-clock"></i> Token saqlangan. Telegramda botga <code>/start</code> buyrug\'ini yuboring.</span>';
        } else {
            el.innerHTML = '<span style="color:#636e72;"><i class="fas fa-info-circle"></i> Bot tokeni kiritilmagan. Yuqoridagi qo\'llanmaga qarang.</span>';
        }
    } catch (e) {
        el.innerHTML = '<span style="color:#ff6b6b;"><i class="fas fa-exclamation-triangle"></i> Serverga ulanib bo\'lmadi. <code>npm start</code> buyrug\'ini boshqaring.</span>';
    }
}

async function saveBotToken() {
    const token = document.getElementById('botToken').value.trim();
    if (!token) {
        showToast('Iltimos, bot tokenini kiriting!');
        return;
    }
    try {
        const res = await fetch('/api/bot/setup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
        });
        const data = await res.json();
        if (data.success) {
            showToast('Bot token saqlandi! Telegramda /start buyrug\'ini bosing.');
            checkBotStatus();
        } else {
            showToast('Xatolik: ' + (data.error || 'noma\'lum'));
        }
    } catch (e) {
        showToast('Serverga ulanib bo\'lmadi!');
    }
}

async function checkout() {
    if (cart.length === 0) {
        showToast('Savat bo\'sh!');
        return;
    }
    const name = document.getElementById('orderName').value.trim();
    const phone = document.getElementById('orderPhone').value.trim();
    const address = document.getElementById('orderAddress').value.trim();
    if (!name || !phone || !address) {
        showToast('Iltimos, barcha ma\'lumotlarni to\'ldiring!');
        return;
    }
    const order = {
        name,
        phone,
        address,
        items: cart.map(item => ({
            title: item.title,
            price: item.price,
            qty: item.qty,
            size: item.size
        }))
    };
    try {
        const res = await fetch('/api/order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });
        const data = await res.json();
        if (data.success) {
            const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
            showToast(`✅ Buyurtma qabul qilindi! Jami: ${total.toLocaleString()} so'm`);
            document.getElementById('orderName').value = '';
            document.getElementById('orderPhone').value = '';
            document.getElementById('orderAddress').value = '';
            cart = [];
            updateCartUI();
            toggleCart();
        }
    } catch (e) {
        showToast('Serverga ulanishda xatolik! Server ishlayotganiga ishonch hosil qiling.');
    }
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

const hour = new Date().getHours();
const hero = document.querySelector('.hero');
if (hero) {
    hero.style.backgroundImage = `url('${hour >= 6 && hour < 18 ? "https://i.ytimg.com/vi/kZdFh2Jq--c/maxresdefault.jpg" : "https://t3.ftcdn.net/jpg/08/76/41/58/360_F_876415820_X3UBrHfwXqVD7cgIMjdXA3TngKUKlG1l.jpg"}')`;
    hero.style.backgroundSize = 'cover';
    hero.style.backgroundPosition = 'center';
}

renderProducts();
checkBotStatus();

document.addEventListener('click', function(e) {
    const modals = ['cartModal', 'settingsModal'];
    modals.forEach(id => {
        const modal = document.getElementById(id);
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
});
