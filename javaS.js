// ============================================
// Funcionalidad Carrito y Popups - GasParts
// ============================================

// Estado del carrito
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Datos de productos
const products = {
    1: { name: "Kit de Conversion GNV", price: 8500, image: "IMEGENES/gnv.jpeg" },
    2: { name: "Kit de Conversion GLP", price: 7200, image: "IMEGENES/glp.jpeg" },
    3: { name: "Regulador de Presion GPL", price: 2800, image: "IMEGENES/media.webp" },
    4: { name: "Tanque Toroidal GLP 60L", price: 12500, image: "IMEGENES/tanqueG.jpg" },
    5: { name: "Multivalvula para Tanque", price: 1850, image: "IMEGENES/multivalvula.webp" },
    6: { name: "Juego de Inyectores GPL", price: 3200, image: "IMEGENES/InyectorGLP.webp" },
    7: { name: "Filtro de Gasolina/Gas", price: 650, image: "IMEGENES/filtro.jpg" },
    8: { name: "ECU de Control GPL", price: 4500, image: "IMEGENES/control.webp" },
    9: { name: "Kit de Conexiones y Mangueras", price: 1200, image: "IMEGENES/mangueras.jpg" },
    10: { name: "Selector Gasolina/Gas", price: 890, image: "IMEGENES/selector.webp" }
};

// ============================================
// Funciones del Carrito
// ============================================

function addToCart(productId) {
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            quantity: 1,
            ...products[productId]
        });
    }
    saveCart();
    showNotification(products[productId].name + " agregado al carrito");
    updateCartBadge();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartBadge();
    if (window.location.pathname.includes('carrito.html')) {
        renderCart();
    }
}

function updateQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartBadge();
            if (window.location.pathname.includes('carrito.html')) {
                renderCart();
            }
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function getCartCount() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        badge.textContent = getCartCount();
        badge.style.display = getCartCount() > 0 ? 'flex' : 'none';
    }
}

function showNotification(message) {
    const notification = document.getElementById('notification');
    if (notification) {
        notification.querySelector('.notification-text').textContent = message;
        notification.classList.add('show');
        setTimeout(() => notification.classList.remove('show'), 3000);
    } else {
        createNotification(message);
    }
}

function createNotification(message) {
    const notif = document.createElement('div');
    notif.id = 'notification';
    notif.className = 'notification show';
    notif.innerHTML = `
        <span class="notification-text">${message}</span>
        <span class="notification-close">&times;</span>
    `;
    notif.querySelector('.notification-close').onclick = () => notif.classList.remove('show');
    document.body.appendChild(notif);
    setTimeout(() => notif.classList.remove('show'), 3000);
}

// ============================================
// Renderizar Carrito
// ============================================

function renderCart() {
    const cartItems = document.getElementById('cart-items');
    const cartEmpty = document.getElementById('cart-empty');
    const cartSummary = document.getElementById('cart-summary');
    
    if (!cartItems || !cartEmpty || !cartSummary) return;

    if (cart.length === 0) {
        cartItems.style.display = 'none';
        cartEmpty.style.display = 'block';
        cartSummary.style.display = 'none';
    } else {
        cartItems.style.display = 'block';
        cartEmpty.style.display = 'none';
        cartSummary.style.display = 'block';

        document.getElementById('cart-items-list').innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-image" style="background-image: url('${item.image}')"></div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toLocaleString()}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <div class="cart-item-total">$${(item.price * item.quantity).toLocaleString()}</div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">✕</button>
            </div>
        `).join('');

        document.getElementById('cart-total').textContent = getCartTotal().toLocaleString();
    }
    updateCartBadge();
}

// ============================================
// metodos de pago
// ============================================

function openPayment(method) {
    const total = getCartTotal();
    let content = '';
    
    if (method === 'tarjeta') {
        content = `
            <div class="payment-form">
                <p style="color:#64748b;margin-bottom:20px;">Total a pagar: <strong>$${total.toLocaleString()}</strong></p>
                <form onsubmit="processPayment(event,'tarjeta')" class="popup-form">
                    <input type="text" placeholder="Nombre del titular" required>
                    <input type="text" placeholder="Numero de tarjeta (XXXX XXXX XXXX XXXX)" required>
                    <div class="form-row">
                        <input type="text" placeholder="MM/AA" style="flex:1" required>
                        <input type="text" placeholder="CVV" style="flex:1" required>
                    </div>
                    <button type="submit" class="popup-submit">Procesar Pago</button>
                </form>
                <p style="font-size:12px;color:#888;margin-top:15px;">* Tus datos estan seguros. Usamos encriptacion SSL.</p>
            </div>
        `;
    } else if (method === 'spei') {
        content = `
            <div class="payment-form">
                <p style="color:#64748b;margin-bottom:20px;">Total a pagar: <strong>$${total.toLocaleString()}</strong></p>
                <div style="background:#f8fafc;padding:20px;border-radius:10px;margin-bottom:20px;">
                    <h4 style="color:#0077b6;margin-bottom:10px;">Datos para transferencia SPEI:</h4>
                    <p style="font-size:14px;color:#475569;">Banco: BBVA</p>
                    <p style="font-size:14px;color:#475569;">Cuenta: 1234 5678 90</p>
                    <p style="font-size:14px;color:#475569;">CLABE: 012345678901234567</p>
                    <p style="font-size:14px;color:#475569;">A nombre de: GasParts Refaccionaria</p>
                </div>
                <form onsubmit="processPayment(event,'spei')" class="popup-form">
                    <input type="text" placeholder="Nombre del depositante" required>
                    <input type="text" placeholder="Referencia del pago" required>
                    <input type="date" required>
                    <button type="submit" class="popup-submit">Confirmar Transferencia</button>
                </form>
            </div>
        `;
    } else if (method === 'efectivo') {
        content = `
            <div class="payment-form">
                <p style="color:#64748b;margin-bottom:20px;">Total a pagar: <strong>$${total.toLocaleString()}</strong></p>
                <div style="background:#f0f9ff;padding:20px;border-radius:10px;margin-bottom:20px;border:1px solid #00b4d8;">
                    <p style="color:#0077b6;font-weight:600;">📍 Puedes pagar en nuestra sucursal:</p>
                    <p style="font-size:14px;color:#475569;">Blvd. Diaz Ordaz #1234</p>
                    <p style="font-size:14px;color:#475569;">Monterrey, Nuevo Leon</p>
                    <p style="font-size:14px;color:#475569;">Lunes a Viernes: 8am - 7pm</p>
                    <p style="font-size:14px;color:#475569;">Sabados: 9am - 3pm</p>
                </div>
                <form onsubmit="processPayment(event,'efectivo')" class="popup-form">
                    <input type="text" placeholder="Tu nombre completo" required>
                    <input type="tel" placeholder="Tu telefono" required>
                    <textarea placeholder="Notas adicionales" rows="3"></textarea>
                    <button type="submit" class="popup-submit">Reservar Productos</button>
                </form>
            </div>
        `;
    }
    
    const overlay = document.getElementById('popup-overlay');
    const modal = document.getElementById('popup-modal');
    overlay.classList.add('show');
    modal.classList.add('show');
    modal.innerHTML = `
        <div class="popup-header">
            <h3>Pagar Pedido</h3>
            <button class="popup-close" onclick="closePopup()">&times;</button>
        </div>
        <div class="popup-body">
            ${content}
        </div>
    `;
}

function processPayment(e, method) {
    e.preventDefault();
    showNotification('Pago procesado - Te contactaremos pronto');
    closePopup();
    cart = [];
    saveCart();
    updateCartBadge();
    if (window.location.pathname.includes('carrito.html')) {
        renderCart();
    }
}

// ============================================
// Popups / Modals
// ============================================

function openPopup(type) {
    const overlay = document.getElementById('popup-overlay');
    const modal = document.getElementById('popup-modal');
    if (!overlay || !modal) return;

    overlay.classList.add('show');
    modal.classList.add('show');

    if (type === 'contact') {
        modal.innerHTML = getContactForm();
    } else if (type === 'confirm-cart') {
        modal.innerHTML = getCartConfirm();
    } else if (type === 'product-detail') {
        modal.innerHTML = getProductDetail();
    }
}

function closePopup() {
    const overlay = document.getElementById('popup-overlay');
    const modal = document.getElementById('popup-modal');
    if (overlay) overlay.classList.remove('show');
    if (modal) modal.classList.remove('show');
}

function getContactForm() {
    return `
        <div class="popup-header">
            <h3>Solicitar Informacion</h3>
            <button class="popup-close" onclick="closePopup()">&times;</button>
        </div>
        <div class="popup-body">
            <form onsubmit="submitContact(event)" class="popup-form">
                <input type="text" placeholder="Nombre completo" required>
                <input type="tel" placeholder="Telefono" required>
                <input type="email" placeholder="Correo electronico">
                <textarea placeholder="Mensaje / Pregunta" rows="4" required></textarea>
                <button type="submit" class="popup-submit">Enviar Solicitud</button>
            </form>
        </div>
    `;
}

function getCartConfirm() {
    const total = getCartTotal();
    return `
        <div class="popup-header">
            <h3>Resumen del Carrito</h3>
            <button class="popup-close" onclick="closePopup()">&times;</button>
        </div>
        <div class="popup-body">
            <div class="cart-confirm-summary">
                ${cart.map(item => `
                    <div class="confirm-item">
                        <span>${item.name} x ${item.quantity}</span>
                        <span>$${(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                `).join('')}
                <div class="confirm-total">
                    <strong>Total: $${total.toLocaleString()}</strong>
                </div>
            </div>
            <div style="display:flex;gap:10px;margin-top:15px;">
                <button class="popup-submit" onclick="window.location.href='carrito.html'" style="flex:1;">Ver Detalles</button>
                <button class="btn-secondary" onclick="closePopup()" style="flex:1;">Seguir Comprando</button>
            </div>
        </div>
    `;
}

function getProductDetail() {
    return `
        <div class="popup-header">
            <h3>Filtro de Productos</h3>
            <button class="popup-close" onclick="closePopup()">&times;</button>
        </div>
        <div class="popup-body">
            <p style="color:#666;margin-bottom:15px;">Selecciona la categoria de productos que deseas ver:</p>
            <div class="popup-categories">
                <button onclick="filterProducts('all')" class="cat-btn active">Todos</button>
                <button onclick="filterProducts('GNV')" class="cat-btn">GNV</button>
                <button onclick="filterProducts('GLP')" class="cat-btn">GLP</button>
                <button onclick="filterProducts('tanque')" class="cat-btn">Tanques</button>
                <button onclick="filterProducts('valvula')" class="cat-btn">Valvulas</button>
                <button onclick="filterProducts('inyector')" class="cat-btn">Inyectores</button>
                <button onclick="filterProducts('filtro')" class="cat-btn">Filtros</button>
                <button onclick="filterProducts('elect')" class="cat-btn">Electronica</button>
            </div>
        </div>
    `;
}

function filterProducts(category) {
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
        const categoryEl = card.querySelector('.product-category');
        if (category === 'all' || !categoryEl || categoryEl.textContent.toLowerCase().includes(category.toLowerCase())) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function submitContact(e) {
    e.preventDefault();
    showNotification('Solicitud enviada - Te contactaremos pronto');
    closePopup();
}

function confirmOrder() {
    cart = [];
    saveCart();
    showNotification('Pedido confirmado - Gracias por tu compra');
    closePopup();
    updateCartBadge();
    if (window.location.pathname.includes('carrito.html')) {
        renderCart();
    }
}

// ============================================
// Funciones para comentarios
// ============================================

let comments = JSON.parse(localStorage.getItem('comments')) || [];

function submitComment(event) {
    event.preventDefault();
    const form = event.target;
    const name = form.querySelector('[name="name"]').value;
    const email = form.querySelector('[name="email"]').value;
    const rating = form.querySelector('[name="rating"]').value;
    const comment = form.querySelector('[name="comment"]').value;
    
    const newComment = {
        id: Date.now(),
        name,
        email,
        rating: parseInt(rating),
        comment,
        date: new Date().toLocaleDateString('es-ES')
    };
    
    comments.unshift(newComment);
    localStorage.setItem('comments', JSON.stringify(comments));
    
    showNotification('Comentario publicado - Gracias por tu opinion');
    form.reset();
    renderComments();
    updateRatingStats();
}

function renderComments() {
    const container = document.getElementById('comments-container');
    if (!container) return;

    if (comments.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;color:#888;">No hay comentarios todavia. Se el primero en compartir tu experiencia.</p>';
        return;
    }

    container.innerHTML = comments.map(c => `
        <div class="comment-card">
            <div class="comment-header">
                <div>
                    <strong>${c.name}</strong>
                    <span class="comment-date">${c.date}</span>
                </div>
                <div class="comment-rating">
                    ${'★'.repeat(c.rating)}${'☆'.repeat(5-c.rating)}
                </div>
            </div>
            <p class="comment-text">${c.comment}</p>
        </div>
    `).join('');
}

function updateRatingStats() {
    const avgEl = document.getElementById('avg-rating');
    const countEl = document.getElementById('rating-count');
    if (!avgEl || !countEl) return;

    if (comments.length === 0) {
        avgEl.textContent = '0.0';
        countEl.textContent = '0';
    } else {
        const avg = comments.reduce((sum, c) => sum + c.rating, 0) / comments.length;
        avgEl.textContent = avg.toFixed(1);
        countEl.textContent = comments.length;
    }
}

// ============================================
// Inicializacion
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    updateCartBadge();
    
    // Renderizar carrito si estamos en la pagina
    if (window.location.pathname.includes('carrito.html')) {
        renderCart();
    }
    
    // Renderizar comentarios si estamos en la pagina
    if (window.location.pathname.includes('comentarios.html')) {
        renderComments();
        updateRatingStats();
    }

    // Cerrar popup al hacer click fuera
    const overlay = document.getElementById('popup-overlay');
    if (overlay) {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) closePopup();
        });
    }

    // Agregar productos al carrito desde botones
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            addToCart(id);
        });
    });
});