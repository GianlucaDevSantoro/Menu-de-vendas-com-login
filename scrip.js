// --- Funciones de Almacenamiento y Cuentas ---
function saveDataToLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function loadDataFromLocalStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function saveCustomer(newCustomer) {
    const customerDatabase = loadDataFromLocalStorage('customerDatabase');
    const exists = customerDatabase.some(customer => customer.fullName.toLowerCase() === newCustomer.fullName.toLowerCase());
    if (!exists) {
        customerDatabase.push(newCustomer);
        saveDataToLocalStorage('customerDatabase', customerDatabase);
        console.log('Cliente guardado. Base de datos actualizada:', customerDatabase);
    }
}

function saveUser(newUser) {
    const userAccounts = loadDataFromLocalStorage('userAccounts');
    // Prevenir que un usuario se registre con un nombre de admin
    const isAdminUsername = ADMIN_ACCOUNTS.some(admin => admin.username.toLowerCase() === newUser.username.toLowerCase());
    if (isAdminUsername) {
        return false;
    }

    const exists = userAccounts.some(user => user.username.toLowerCase() === newUser.username.toLowerCase());
    if (exists) {
        return false; // El usuario ya existe
    }
    userAccounts.push(newUser);
    saveDataToLocalStorage('userAccounts', userAccounts);
    return true; // Usuario guardado con éxito
}

function authenticateUser(username, password) {
    const userAccounts = loadDataFromLocalStorage('userAccounts');
    const user = userAccounts.find(u => u.username.toLowerCase() === username.toLowerCase());
    return user && user.password === password;
}

function deleteOrder(orderId) {
    let orders = loadDataFromLocalStorage('orders');
    orders = orders.filter(order => order.orderId !== orderId);
    saveDataToLocalStorage('orders', orders);
}

// Lista de cuentas de administrador. Puedes añadir más aquí.
const ADMIN_ACCOUNTS = [
    { username: 'admin', password: 'Elpepe123..siragonxxElpepe123..' },
    { username: 'gianluca', password: 'supersecretpassword' } // Ejemplo de un segundo admin
];

function isAdmin(username, password) {
    // En una aplicación real, esto vendría de una base de datos o un archivo de configuración seguro.
    return ADMIN_ACCOUNTS.some(admin => admin.username.toLowerCase() === username.toLowerCase() && admin.password === password);
}

function getAllUsers() {
    return loadDataFromLocalStorage('userAccounts');
}

function updateUserBanStatus(username, banInfo) {
    let userAccounts = loadDataFromLocalStorage('userAccounts');
    const userIndex = userAccounts.findIndex(u => u.username.toLowerCase() === username.toLowerCase());
    if (userIndex !== -1) {
        userAccounts[userIndex].ban = banInfo;
        saveDataToLocalStorage('userAccounts', userAccounts);
    }
}

function getUser(username) {
    const userAccounts = loadDataFromLocalStorage('userAccounts');
    return userAccounts.find(u => u.username.toLowerCase() === username.toLowerCase());
}

document.addEventListener('DOMContentLoaded', () => {
    // --- Base de Datos de la Tienda ---
    const products = [
        // PC Armado
        { id: 1, name: 'PC Gamer Inicial', price: 3500.00, category: 'pc-armado', stock: 5 },
        { id: 2, name: 'PC Gamer Avanzado', price: 7500.00, category: 'pc-armado', stock: 3 },
        // Componentes
        { id: 3, name: 'NVIDIA RTX 4070', price: 4800.00, category: 'componentes', stock: 10 },
        { id: 4, name: 'CPU AMD Ryzen 7', price: 2100.00, category: 'componentes', stock: 8 },
        { id: 5, name: 'RAM DDR5 32GB', price: 950.00, category: 'componentes', stock: 15 },
        // Periféricos
        { id: 6, name: 'Webcam Logitech C920', price: 450.00, category: 'perifericos', stock: 20 },
        { id: 7, name: 'Micrófono HyperX Quadcast', price: 800.00, category: 'perifericos', stock: 12 },
        // Mouses
        { id: 8, name: 'Mouse Logitech G502', price: 350.00, category: 'mouses', stock: 30 },
        // Teclados
        { id: 9, name: 'Teclado Mecánico Redragon', price: 400.00, category: 'teclados', stock: 25 },
        // Audifonos
        { id: 10, name: 'Audífonos Astro A50', price: 1500.00, category: 'audifonos', stock: 10 },
    ];

    const faqData = [
        { question: '¿Mi PC no enciende, qué hago?', answer: 'Verifique que todos los cables estén bien conectados, especialmente el de la fuente de poder. Asegúrese de que el interruptor de la fuente esté en la posición "I". Si el problema persiste, podría ser un fallo de la fuente o la placa base.' },
        { question: '¿Por qué mi juego funciona lento?', answer: 'La lentitud en los juegos puede deberse a drivers de la tarjeta gráfica desactualizados, poca memoria RAM o un procesador que no cumple los requisitos. Intente actualizar sus drivers y cerrar programas en segundo plano.' },
        { question: '¿Cómo sé qué componentes son compatibles?', answer: 'La compatibilidad depende principalmente de la placa base. Verifique el socket del procesador (ej. AM4, LGA1700) y el tipo de memoria RAM (ej. DDR4, DDR5) que soporta su placa base antes de comprar nuevos componentes.' },
    ];

    const categories = {
        'pc-armado': 'PC Armado',
        'componentes': 'Componentes',
        'perifericos': 'Periféricos',
        'mouses': 'Mouses',
        'teclados': 'Teclados',
        'audifonos': 'Audífonos'
    };

    let cart = [];
    let userProducts = [];

    // --- Selectores del DOM ---
    const authContainer = document.getElementById('auth-container');
    const adminContainer = document.getElementById('admin-container');
    const storeContainer = document.getElementById('store-container');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');
    const welcomeMessage = document.getElementById('welcome-message');
    const adminLogoutButton = document.getElementById('admin-logout-button');
    const logoutButton = document.getElementById('logout-button');

    const themeToggle = document.getElementById('theme-toggle');
    const navButtons = document.querySelectorAll('.main-nav button');
    const sections = document.querySelectorAll('.store-section');
    const productListContainer = document.getElementById('product-list');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPriceElement = document.getElementById('cart-total-price');
    const venderSection = document.getElementById('vender-section');
    const soporteSection = document.getElementById('soporte-section');
    const categoryFiltersContainer = document.getElementById('category-filters');
    const checkoutButton = document.getElementById('checkout-button');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const paymentForm = document.getElementById('payment-form');
    const banModal = document.getElementById('ban-modal');
    const closeBanModalBtn = document.getElementById('close-ban-modal-btn');
    const banForm = document.getElementById('ban-form');
    const adminNav = document.getElementById('admin-nav');
    const adminContentView = document.getElementById('admin-content-view');


    // --- Lógica de Autenticación y Sesión ---
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;
        const newUser = { username, password };

        if (saveUser(newUser)) {
            showNotification('¡Cuenta creada con éxito! Por favor, inicia sesión.');
            showLoginLink.click(); // Cambia al formulario de login
            registerForm.reset();
        } else {
            showNotification('El nombre de usuario ya existe. Por favor, elige otro.');
        }
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        if (isAdmin(username, password)) {
            showAdminDashboard();
            return;
        }

        const user = getUser(username);

        if (user && user.ban) {
            if (user.ban.expires === null) { // Baneo permanente
                showNotification(`Has sido baneado permanentemente. Motivo: ${user.ban.reason}`);
                return;
            }
            if (Date.now() < user.ban.expires) { // Baneo temporal activo
                const remainingTime = new Date(user.ban.expires - Date.now()).toISOString().substr(11, 8);
                showNotification(`Cuenta suspendida. Tiempo restante: ${remainingTime}. Motivo: ${user.ban.reason}`);
                return;
            }
        }

        if (authenticateUser(username, password)) {
            localStorage.setItem('currentUser', username);
            showApp(username);
        } else {
            showNotification('Nombre de usuario o contraseña incorrectos.');
        }
    });

    adminLogoutButton.addEventListener('click', () => {
        authContainer.classList.remove('hidden');
        adminContainer.classList.add('hidden');
    });

    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        authContainer.classList.remove('hidden');
        storeContainer.classList.add('hidden');
    });

    function checkSession() {
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
            showApp(currentUser);
        } else {
            authContainer.classList.remove('hidden');
            storeContainer.classList.add('hidden');
            adminContainer.classList.add('hidden');
        }
    }

    function showApp(username) {
        authContainer.classList.add('hidden');
        storeContainer.classList.remove('hidden');
        welcomeMessage.textContent = `Bienvenido, ${username}`;
        initStore(); // Inicializa la tienda solo después de iniciar sesión
    }

    function showAdminDashboard() {
        authContainer.classList.add('hidden');
        storeContainer.classList.add('hidden');
        adminContainer.classList.remove('hidden');
        // Por defecto, mostrar la lista de usuarios
        adminNav.querySelector('[data-view="users"]').classList.add('active');
        adminNav.querySelector('[data-view="orders"]').classList.remove('active');
        renderUserListView();
    }

    // --- Lógica de Cambio de Tema ---
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const icon = themeToggle.querySelector('i');
        if (document.body.classList.contains('dark-mode')) {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        } else {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
    });

    // --- Lógica de Navegación Principal ---
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetSectionId = button.dataset.section;

            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            sections.forEach(section => {
                if (section.id === `${targetSectionId}-section`) {
                    section.classList.remove('hidden');
                } else {
                    section.classList.add('hidden');
                }
            });
        });
    });

    // --- Lógica de la Tienda (Comprar) ---
    function showNotification(message) {
        // Eliminar notificaciones viejas si existen
        const oldNotification = document.querySelector('.notification');
        if (oldNotification) {
            oldNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        // Forzar reflow para que la animación funcione
        void notification.offsetWidth;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
            // Eliminar el elemento del DOM después de que termine la transición de salida
            notification.addEventListener('transitionend', () => notification.remove());
        }, 3000);
    }

    function formatCurrency(value) {
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function renderProducts(filterCategory = 'all') {
        productListContainer.innerHTML = '';
        const allProducts = [...products, ...userProducts].sort((a, b) => a.id - b.id);

        const filteredProducts = filterCategory === 'all'
            ? allProducts
            : allProducts.filter(p => p.category === filterCategory);

        if (filteredProducts.length === 0) {
            productListContainer.innerHTML = '<p class="empty-cart">No hay productos en esta categoría.</p>';
            return;
        }

        filteredProducts.forEach(product => {
            const isOutOfStock = product.stock === 0;
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            if (isOutOfStock) {
                productCard.classList.add('out-of-stock');
            }
            productCard.innerHTML = `
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p class="price">${formatCurrency(product.price)}</p>
                    <button class="add-to-cart-btn" data-id="${product.id}" ${isOutOfStock ? 'disabled' : ''}>
                        ${isOutOfStock ? 'Sin Stock' : 'Adicionar'}
                    </button>
                </div>
            `;
            productListContainer.appendChild(productCard);
        });

        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.dataset.id, 10);
                addToCart(productId);
            });
        });
    }

    function addToCart(productId) {
        const allProducts = [...products, ...userProducts];
        const product = allProducts.find(p => p.id === productId);
        if (!product) return;

        const existingCartItem = cart.find(item => item.id === productId);
        const currentQuantityInCart = existingCartItem ? existingCartItem.quantity : 0;

        if (currentQuantityInCart >= product.stock) {
            showNotification('No hay más stock disponible para este producto.');
            return;
        }

        if (existingCartItem) {
            existingCartItem.quantity++;
        } else {
            // Añadir el producto al carrito con cantidad 1
            cart.push({ ...product, quantity: 1 });
        }
        renderCart();
        showNotification(`Item adicionado ao carrinho!`);
    }

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<li class="empty-cart">Tu carrito está vacío.</li>';
        } else {
            cart.forEach(item => {
                const cartItem = document.createElement('li');
                cartItem.innerHTML = `
                    <div class="cart-item-info">
                        <span>${item.name}</span>
                        <span class="price-per-unit">${formatCurrency(item.price)} / unidad</span>
                    </div>
                    <div class="cart-item-actions">
                        <div class="quantity-controls">
                            <button class="quantity-btn" data-id="${item.id}" data-action="decrease" title="Disminuir">-</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-btn" data-id="${item.id}" data-action="increase" title="Aumentar">+</button>
                        </div>
                        <strong>${formatCurrency(item.price * item.quantity)}</strong>
                        <button class="remove-from-cart-btn" data-id="${item.id}" title="Eliminar item">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                `;
                cartItemsContainer.appendChild(cartItem);
            });
        }
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalPriceElement.textContent = formatCurrency(total);
    }

    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        renderCart();
    }

    cartItemsContainer.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.remove-from-cart-btn');
        if (removeBtn) {
            const productId = parseInt(removeBtn.dataset.id, 10);
            removeFromCart(productId);
        }

        const quantityBtn = e.target.closest('.quantity-btn');
        if (quantityBtn) {
            const productId = parseInt(quantityBtn.dataset.id, 10);
            const action = quantityBtn.dataset.action;
            const item = cart.find(i => i.id === productId);
            if (item) {
                if (action === 'increase') {
                    const allProducts = [...products, ...userProducts];
                    const productInStock = allProducts.find(p => p.id === productId);
                    if (item.quantity < productInStock.stock) {
                        item.quantity++;
                    } else {
                        showNotification('No hay más stock disponible.');
                    }
                } else if (action === 'decrease') {
                    if (item.quantity > 1) {
                        item.quantity--;
                    } else {
                        removeFromCart(productId); // Si la cantidad es 1, eliminar el producto
                    }
                }
                renderCart();
            }
        }
    });

    // --- Lógica del Modal de Pago ---
    checkoutButton.addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Tu carrito está vacío.');
            return;
        }
        checkoutModal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => {
        checkoutModal.classList.add('hidden');
    });

    checkoutModal.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            checkoutModal.classList.add('hidden');
        }
    });

    paymentForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // 1. Disminuir el stock
        for (const cartItem of cart) {
            // Buscar primero en productos de usuario
            let productInDb = userProducts.find(p => p.id === cartItem.id);
            if (productInDb) {
                productInDb.stock -= cartItem.quantity;
            } else {
                // Si no, buscar en productos principales
                productInDb = products.find(p => p.id === cartItem.id);
                if (productInDb) {
                    productInDb.stock -= cartItem.quantity;
                }
            }
        }
        saveDataToLocalStorage('userProducts', userProducts); // Guardar stock actualizado de productos de usuario

        // 2. Crear y guardar el pedido
        const newOrder = {
            orderId: Date.now(),
            username: localStorage.getItem('currentUser'),
            items: [...cart],
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            date: new Date().toISOString()
        };
        const allOrders = loadDataFromLocalStorage('orders');
        allOrders.push(newOrder);
        saveDataToLocalStorage('orders', allOrders);

        // 3. Guardar información del cliente
        const customerData = {
            fullName: document.getElementById('full-name').value,
            address: document.getElementById('address').value,
        };
        saveCustomer(customerData);

        // 4. Limpiar el carrito y la UI
        cart = [];
        renderCart();
        renderProducts(); // Re-renderizar productos para mostrar stock actualizado
        checkoutModal.classList.add('hidden');
        showNotification('¡Pago procesado con éxito!');
    });

    // --- Lógica de Vender ---
    function renderVenderForm() {
        let categoryOptions = '';
        for (const key in categories) {
            categoryOptions += `<option value="${key}">${categories[key]}</option>`;
        }

        venderSection.innerHTML = `
            <div class="form-container">
                <h2>Vende tu Producto</h2>
                <form id="sell-form">
                    <div class="form-group">
                        <label for="product-name">Nombre del Producto</label>
                        <input type="text" id="product-name" required>
                    </div>
                    <div class="form-group">
                        <label for="product-category">Categoría</label>
                        <select id="product-category" required>
                            <option value="">Selecciona una categoría</option>
                            ${categoryOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="product-price">Precio Sugerido (R$)</label>
                        <input type="number" id="product-price" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="product-description">Descripción</label>
                        <textarea id="product-description" rows="4"></textarea>
                    </div>
                    <button type="submit">Publicar Producto</button>
                </form>
            </div>
        `;

        document.getElementById('sell-form').addEventListener('submit', (e) => {
            e.preventDefault();
            if (userProducts.length >= 5) {
                showNotification('Límite de publicaciones alcanzado (5 máx).');
                return;
            }

            const newUserProduct = {
                id: Date.now(),
                name: document.getElementById('product-name').value,
                price: parseFloat(document.getElementById('product-price').value),
                category: document.getElementById('product-category').value,
                stock: 1, // Los productos de usuario empiezan con 1 de stock
                owner: localStorage.getItem('currentUser') // Registrar quién es el vendedor
            };

            userProducts.push(newUserProduct);
            saveDataToLocalStorage('userProducts', userProducts);
            renderProducts();
            showNotification(`¡Tu producto "${newUserProduct.name}" ha sido publicado!`);
            e.target.reset();
        });
    }

    // --- Lógica de Soporte Técnico ---
    function renderSoporte() {
        let faqHTML = '<div class="faq-container"><h2>Preguntas Frecuentes</h2>';
        faqData.forEach(item => {
            faqHTML += `
                <div class="faq-item">
                    <button class="faq-question">
                        ${item.question}
                        <i class="fas fa-chevron-down"></i>
                    </button>
                    <div class="faq-answer">
                        <p>${item.answer}</p>
                    </div>
                </div>
            `;
        });
        faqHTML += '</div>';
        soporteSection.innerHTML = faqHTML;

        document.querySelectorAll('.faq-question').forEach(button => {
            button.addEventListener('click', () => {
                const answer = button.nextElementSibling;
                answer.classList.toggle('open');
                const icon = button.querySelector('i');
                icon.style.transform = answer.classList.contains('open') ? 'rotate(180deg)' : 'rotate(0deg)';
            });
        });
    }

    // --- Lógica del Panel de Administrador ---
    adminNav.addEventListener('click', (e) => {
        if (e.target.tagName !== 'BUTTON') return;
        
        const view = e.target.dataset.view;
        
        adminNav.querySelectorAll('button').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        if (view === 'users') {
            renderUserListView();
        } else if (view === 'orders') {
            renderOrderListView();
        }
    });

    function renderUserListView() {
        adminContentView.innerHTML = '<h2>Cuentas de Usuario</h2>';
        const allUsers = getAllUsers();
        const adminUsernames = ADMIN_ACCOUNTS.map(admin => admin.username.toLowerCase());
        const regularUsers = allUsers.filter(user => !adminUsernames.includes(user.username.toLowerCase()));

        if (regularUsers.length === 0) {
            adminContentView.innerHTML += '<p>No hay usuarios registrados.</p>';
            return;
        }

        regularUsers.forEach(user => {
            const userItem = document.createElement('div');
            userItem.className = 'admin-list-item';
            let banStatusHTML = '';
            if (user.ban) {
                const status = user.ban.expires === null ? 'Permanente' : `Temporal hasta ${new Date(user.ban.expires).toLocaleString()}`;
                banStatusHTML = `<span class="ban-status">(Baneado: ${status})</span>`;
            }
            userItem.innerHTML = `
                <div class="user-info">
                    <span>${user.username}</span>
                    ${banStatusHTML}
                </div>
                <div class="admin-actions">
                    <button class="details-btn" data-username="${user.username}">Ver Detalles</button>
                    ${user.ban ? 
                        `<button class="unban-btn" data-username="${user.username}">Desbanear</button>` :
                        `<button class="ban-btn" data-username="${user.username}">Banear</button>`
                    }
                </div>
            `;
            adminContentView.appendChild(userItem);
        });
    }

    function renderOrderListView() {
        adminContentView.innerHTML = '<h2>Todos los Pedidos</h2>';
        const orders = loadDataFromLocalStorage('orders').sort((a, b) => b.orderId - a.orderId);

        if (orders.length === 0) {
            adminContentView.innerHTML += '<p>No hay pedidos registrados.</p>';
            return;
        }

        orders.forEach(order => {
            const orderItem = document.createElement('div');
            orderItem.className = 'admin-list-item';
            orderItem.innerHTML = `
                <div class="order-info">
                    <span>Pedido #${order.orderId} por <strong>${order.username}</strong></span><br>
                    <small>Total: ${formatCurrency(order.total)} - Fecha: ${new Date(order.date).toLocaleString()}</small>
                </div>
                <div class="admin-actions">
                    <button class="delete-btn" data-order-id="${order.orderId}">Eliminar</button>
                </div>
            `;
            adminContentView.appendChild(orderItem);
        });
    }

    function renderUserDetailView(username) {
        adminContentView.innerHTML = '';
        const userPurchases = loadDataFromLocalStorage('orders').filter(order => order.username === username);
        const userSales = loadDataFromLocalStorage('userProducts').filter(product => product.owner === username);

        let html = `
            <button class="back-btn" id="back-to-users-btn">&larr; Volver a la lista</button>
            <h3>Detalles de ${username}</h3>
            <h4>Compras Realizadas (${userPurchases.length})</h4>
        `;
        if (userPurchases.length > 0) {
            html += '<ul>';
            userPurchases.forEach(order => {
                html += `<li>Pedido #${order.orderId} - Total: ${formatCurrency(order.total)} - Fecha: ${new Date(order.date).toLocaleString()}</li>`;
            });
            html += '</ul>';
        } else {
            html += '<p>Este usuario no ha realizado ninguna compra.</p>';
        }

        html += `<h4>Productos a la Venta (${userSales.length})</h4>`;
        if (userSales.length > 0) {
            html += '<ul>';
            userSales.forEach(product => {
                html += `<li>${product.name} - Precio: ${formatCurrency(product.price)} - Stock: ${product.stock}</li>`;
            });
            html += '</ul>';
        } else {
            html += '<p>Este usuario no ha publicado ningún producto.</p>';
        }
        adminContentView.innerHTML = html;
    }

    adminContentView.addEventListener('click', (e) => {
        const target = e.target;
        if (target.id === 'back-to-users-btn') {
            renderUserListView();
        } else if (target.matches('.details-btn')) {
            renderUserDetailView(target.dataset.username);
        } else if (target.matches('.ban-btn')) {
            document.getElementById('ban-username').value = target.dataset.username;
            banModal.classList.remove('hidden');
        } else if (target.matches('.unban-btn')) {
            updateUserBanStatus(target.dataset.username, null);
            renderUserListView();
            showNotification(`Usuario ${target.dataset.username} ha sido desbaneado.`);
        } else if (target.matches('.delete-btn')) {
            const orderId = parseInt(target.dataset.orderId, 10);
            if (confirm(`¿Estás seguro de que quieres eliminar el pedido #${orderId}?`)) {
                deleteOrder(orderId);
                renderOrderListView();
                showNotification('Pedido eliminado con éxito.');
            }
        }
    });

    closeBanModalBtn.addEventListener('click', () => banModal.classList.add('hidden'));
    banForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('ban-username').value;
        const reason = document.getElementById('ban-reason').value;
        const duration = document.getElementById('ban-duration').value;
        let expires = (duration === 'permanent') ? null : Date.now() + (parseInt(duration) * 24 * 60 * 60 * 1000);
        updateUserBanStatus(username, { reason, expires });
        banModal.classList.add('hidden');
        renderUserListView();
        showNotification(`El baneo ha sido aplicado a ${username}.`);
    });

    // --- Lógica de Categorías ---
    function renderCategoryFilters() {
        categoryFiltersContainer.innerHTML = '<button class="active" data-category="all">Todos</button>';
        for (const key in categories) {
            const button = document.createElement('button');
            button.dataset.category = key;
            button.textContent = categories[key];
            categoryFiltersContainer.appendChild(button);
        }

        categoryFiltersContainer.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON') {
                const category = e.target.dataset.category;
                renderProducts(category);
                categoryFiltersContainer.querySelectorAll('button').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
            }
        });
    }

    // --- Inicialización de la Aplicación ---
    function initStore() {
        userProducts = loadDataFromLocalStorage('userProducts');
        const customerDatabase = loadDataFromLocalStorage('customerDatabase');
        const allOrders = loadDataFromLocalStorage('orders');
        console.log("Clientes cargados desde la base de datos:", customerDatabase);
        console.log("Pedidos cargados:", allOrders);

        renderCategoryFilters();
        renderProducts();
        renderCart();
        renderVenderForm();
        renderSoporte();
    }

    checkSession();
});
