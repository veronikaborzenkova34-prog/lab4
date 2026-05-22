const API = {
    init() {
        if (!localStorage.getItem('users_db')) {
            const initialUsers = [
                { login: "admin", pass: "Admin123", role: "admin" }, // Адмін є завжди
                { login: "user1", pass: "User1234", role: "user" }
            ];
            localStorage.setItem('users_db', JSON.stringify(initialUsers));
        }
        if (!localStorage.getItem('products_db')) {
            const initialProducts = [
                { id: 1, name: "Смартфон Apple iPhone", price: 45000, popularity: 82 },
                { id: 2, name: "Ноутбук ASUS ROG", price: 62000, popularity: 45 },
                { id: 3, name: "Навушники Sony WH", price: 11000, popularity: 112 }
            ];
            localStorage.setItem('products_db', JSON.stringify(initialProducts));
        }
    },
    getProducts() { return JSON.parse(localStorage.getItem('products_db')); },
    setProducts(data) { localStorage.setItem('products_db', JSON.stringify(data)); },
    getUsers() { return JSON.parse(localStorage.getItem('users_db')); },
    setUsers(data) { localStorage.setItem('users_db', JSON.stringify(data)); }
};

API.init();

let currentUser = JSON.parse(sessionStorage.getItem('session_user')) || null;


const modal = document.getElementById('authModal');
const openAuthBtn = document.getElementById('openAuthBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userInfo = document.getElementById('userInfo');
const catalogGrid = document.getElementById('catalogGrid');
const adminPanel = document.getElementById('adminPanel');


openAuthBtn.addEventListener('click', () => modal.style.display = 'flex');
document.querySelector('.close-btn').addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', (e) => { if(e.target === modal) modal.style.display = 'none'; });


document.getElementById('registerForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const login = document.getElementById('regLogin').value.trim();
    const pass = document.getElementById('regPass').value;
    const passConfirm = document.getElementById('regPassConfirm').value;
    
    let isValid = true;
    
   
    document.getElementById('errLogin').innerText = '';
    document.getElementById('errPass').innerText = '';
    document.getElementById('errPassConfirm').innerText = '';
    const regMsg = document.getElementById('registerMessage');
    regMsg.className = 'message';

  
    if (login.length < 4) {
        document.getElementById('errLogin').innerText = "Обов'язкове поле. Мін. 4 символи.";
        isValid = false;
    }
    const passRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passRegex.test(pass)) {
        document.getElementById('errPass').innerText = "Пароль має мати від 8 знаків, включати 1 цифру та 1 ВЕЛИКУ літеру.";
        isValid = false;
    }
    if (pass !== passConfirm) {
        document.getElementById('errPassConfirm').innerText = "Паролі не збігаються!";
        isValid = false;
    }

    if (!isValid) return;

    const users = API.getUsers();
    if (users.some(u => u.login.toLowerCase() === login.toLowerCase())) {
        document.getElementById('errLogin').innerText = "Цей користувач вже існує.";
        return;
    }

    users.push({ login, pass, role: "user" });
    API.setUsers(users);
    
    regMsg.innerText = "Реєстрація успішна! Тепер увійдіть зліва.";
    regMsg.classList.add('success-bg');
    this.reset();
});

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const login = document.getElementById('loginUser').value.trim();
    const pass = document.getElementById('loginPass').value;
    const loginMsg = document.getElementById('loginMessage');
    loginMsg.className = 'message';

    const users = API.getUsers();
    const user = users.find(u => u.login === login && u.pass === pass);

    if (user) {
        sessionStorage.setItem('session_user', JSON.stringify(user));
        loginMsg.innerText = "Вхід успішний! Завантаження...";
        loginMsg.classList.add('success-bg');
        setTimeout(() => location.reload(), 1000);
    } else {
    
        loginMsg.innerText = "Невірна комбінація логіну або паролю.";
        loginMsg.classList.add('error-bg');
    }
});

logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('session_user');
    location.reload();
});


function updateUI() {
    if (currentUser) {
        userInfo.innerText = `Вітаємо, ${currentUser.login} [${currentUser.role}]`;
        openAuthBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');
        
        if (currentUser.role === 'admin') {
            adminPanel.classList.remove('hidden');
            renderCharts();
        }
    }
}

function renderCatalog() {
    const products = API.getProducts();
    catalogGrid.innerHTML = '';

    products.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div>
                <h4>${p.name}</h4>
                <p>Ціна: <strong>${p.price} грн</strong></p>
                <p style="font-size:12px; color:#64748b;">Обрано користувачами: ${p.popularity} разів</p>
            </div>
            <div style="margin-top:15px; display:flex; gap:10px;">
                <button class="btn-select" style="background:#e2e8f0; flex:1;">Обрати (До кошика)</button>
                ${currentUser && currentUser.role === 'admin' ? `<button class="btn-delete" style="background:var(--error); color:white;">Видалити</button>` : ''}
            </div>
        `;

        card.querySelector('.btn-select').addEventListener('click', () => {
            p.popularity += 1;
            API.setProducts(products);
            renderCatalog();
            if(currentUser?.role === 'admin') renderCharts();
            alert(`Товар "${p.name}" додано до кошика!`);
        });

        const delBtn = card.querySelector('.btn-delete');
        if (delBtn) {
            delBtn.addEventListener('click', () => {
                let allProds = API.getProducts();
                allProds = allProds.filter(prod => prod.id !== p.id);
                API.setProducts(allProds);
                renderCatalog();
                renderCharts();
            });
        }

        catalogGrid.appendChild(card);
    });
}
document.getElementById('addProductForm').addEventListener('submit', function(e) {
    e.preventDefault();
    if (!currentUser || currentUser.role !== 'admin') return;

    const name = document.getElementById('prodName').value.trim();
    const price = Number(document.getElementById('prodPrice').value);

    const products = API.getProducts();
    const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;

    products.push({ id: newId, name, price, popularity: 0 });
    API.setProducts(products);
    
    this.reset();
    renderCatalog();
    renderCharts();
});
function renderCharts() {
    const products = API.getProducts();
    const container = document.getElementById('chartContainer');
    container.innerHTML = '';

    const maxPopularity = Math.max(...products.map(p => p.popularity)) || 1;

    products.forEach(p => {
        const wrapper = document.createElement('div');
        wrapper.className = 'chart-bar-wrapper';
        
        const widthPercent = (p.popularity / maxPopularity) * 100;

        wrapper.innerHTML = `
            <div class="chart-label" title="${p.name}">${p.name}</div>
            <div class="chart-bar" style="width: ${widthPercent * 0.6}%"></div>
            <div><strong>${p.popularity}</strong></div>
        `;
        container.appendChild(wrapper);
    });
}
document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (!currentUser) {
        alert("Замовлення з кошика може відправляти лише зареєстровані користувачі! Перенаправляємо на авторизацію.");
        modal.style.display = 'flex';
    } else {
        alert(`Дякуємо, ${currentUser.login}! Ваше замовлення успішно надіслано на сервер.`);
    }
});

updateUI();
renderCatalog();