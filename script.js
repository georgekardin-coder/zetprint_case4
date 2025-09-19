let currentUser = null;
let userRole = null;

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
  initDatabase();
  const savedUser = localStorage.getItem('currentUser');
  const savedRole = localStorage.getItem('userRole');
  if (savedUser && savedRole) {
    currentUser = savedUser;
    userRole = savedRole;
    showInterface();
    loadFilters();
    renderBookList();
    renderRentals();
    if (userRole === 'admin') {
      renderAdminBookList();
      renderAdminRentals();
    }
  }
});

// Инициализация базы данных книг (если пусто)
function initDatabase() {
  if (!localStorage.getItem('books')) {
    const sampleBooks = [
      { id: 1, title: "1984", author: "Джордж Оруэлл", year: 1949, category: "Антиутопия", price: 150, available: true },
      { id: 2, title: "Мастер и Маргарита", author: "Михаил Булгаков", year: 1967, category: "Роман", price: 200, available: true },
      { id: 3, title: "Преступление и наказание", author: "Фёдор Достоевский", year: 1866, category: "Классика", price: 180, available: true },
      { id: 4, title: "Гарри Поттер и философский камень", author: "Дж. К. Роулинг", year: 1997, category: "Фэнтези", price: 250, available: true },
      { id: 5, title: "Алхимик", author: "Пауло Коэльо", year: 1988, category: "Роман", price: 120, available: false }
    ];
    localStorage.setItem('books', JSON.stringify(sampleBooks));
  }
  if (!localStorage.getItem('rentals')) {
    localStorage.setItem('rentals', JSON.stringify([]));
  }
}

// Вход
function login() {
  const username = document.getElementById('username').value.trim();
  const role = document.getElementById('user-role').value;

  if (!username) {
    alert('Введите имя пользователя.');
    return;
  }

  currentUser = username;
  userRole = role;

  localStorage.setItem('currentUser', username);
  localStorage.setItem('userRole', role);

  showInterface();
  loadFilters();
  renderBookList();
  renderRentals();

  if (role === 'admin') {
    renderAdminBookList();
    renderAdminRentals();
  }
}

// Выход
function logout() {
  currentUser = null;
  userRole = null;
  localStorage.removeItem('currentUser');
  localStorage.removeItem('userRole');
  document.getElementById('user-info').style.display = 'none';
  document.getElementById('login-form').style.display = 'block';
  document.getElementById('user-interface').style.display = 'none';
  document.getElementById('admin-interface').style.display = 'none';
}

// Отображение нужного интерфейса
function showInterface() {
  document.getElementById('current-user').textContent = currentUser;
  document.getElementById('user-role-display').textContent = userRole === 'admin' ? 'Администратор' : 'Пользователь';
  document.getElementById('user-info').style.display = 'block';
  document.getElementById('login-form').style.display = 'none';

  if (userRole === 'admin') {
    document.getElementById('admin-interface').style.display = 'block';
    document.getElementById('user-interface').style.display = 'none';
  } else {
    document.getElementById('user-interface').style.display = 'block';
    document.getElementById('admin-interface').style.display = 'none';
  }
}

// Загрузка фильтров
function loadFilters() {
  const books = JSON.parse(localStorage.getItem('books') || '[]');
  const categories = [...new Set(books.map(b => b.category))];
  const authors = [...new Set(books.map(b => b.author))];
  const years = [...new Set(books.map(b => b.year))].sort((a, b) => b - a);

  const categorySelect = document.getElementById('filter-category');
  const authorSelect = document.getElementById('filter-author');
  const yearSelect = document.getElementById('filter-year');

  categorySelect.innerHTML = '<option value="">Все категории</option>' + categories.map(c => `<option value="${c}">${c}</option>`).join('');
  authorSelect.innerHTML = '<option value="">Все авторы</option>' + authors.map(a => `<option value="${a}">${a}</option>`).join('');
  yearSelect.innerHTML = '<option value="">Все года</option>' + years.map(y => `<option value="${y}">${y}</option>`).join('');
}

// Отображение списка книг для пользователя
function renderBookList() {
  const books = JSON.parse(localStorage.getItem('books') || '[]');
  const categoryFilter = document.getElementById('filter-category').value;
  const authorFilter = document.getElementById('filter-author').value;
  const yearFilter = document.getElementById('filter-year').value;

  let filtered = books.filter(book => {
    return (!categoryFilter || book.category === categoryFilter) &&
           (!authorFilter || book.author === authorFilter) &&
           (!yearFilter || book.year == yearFilter);
  });

  const container = document.getElementById('book-list');
  container.innerHTML = filtered.length ? filtered.map(book => `
    <div class="book-card ${!book.available ? 'unavailable' : ''}">
      <h3>${book.title}</h3>
      <div class="book-meta">Автор: ${book.author}</div>
      <div class="book-meta">Год: ${book.year}</div>
      <div class="book-meta">Категория: ${book.category}</div>
      <div class="book-meta">Цена аренды: ${book.price} ₽</div>
      <div class="book-meta">${book.available ? '✅ Доступна для аренды' : '❌ Недоступна'}</div>
      ${book.available ? `
        <div class="book-actions">
          <button onclick="rentBook(${book.id}, 14)">Арендовать на 2 недели</button>
          <button onclick="rentBook(${book.id}, 30)">Арендовать на месяц</button>
          <button onclick="rentBook(${book.id}, 90)">Арендовать на 3 месяца</button>
        </div>
      ` : ''}
    </div>
  `).join('') : '<p>Книги не найдены по заданным фильтрам.</p>';
}

// Аренда книги
function rentBook(bookId, days) {
  if (!currentUser) {
    alert('Вы не вошли в систему.');
    return;
  }

  const books = JSON.parse(localStorage.getItem('books') || '[]');
  const book = books.find(b => b.id === bookId);
  if (!book || !book.available) {
    alert('Книга недоступна для аренды.');
    return;
  }

  const rentals = JSON.parse(localStorage.getItem('rentals') || '[]');
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + days);

  rentals.push({
    id: Date.now(),
    userId: currentUser,
    bookId: bookId,
    bookTitle: book.title,
    rentedAt: new Date().toLocaleDateString('ru-RU'),
    dueDate: dueDate.toLocaleDateString('ru-RU'),
    price: book.price,
    periodDays: days,
    notified: false
  });

  localStorage.setItem('rentals', JSON.stringify(rentals));
  alert(`Книга "${book.title}" арендована на ${days} дней. Вернуть до: ${dueDate.toLocaleDateString('ru-RU')}`);
  renderRentals();
  if (userRole === 'admin') renderAdminRentals();
}

// Отображение аренд пользователя
function renderRentals() {
  if (!currentUser) return;

  const rentals = JSON.parse(localStorage.getItem('rentals') || '[]');
  const userRentals = rentals.filter(r => r.userId === currentUser);

  const container = document.getElementById('rentals-list');
  container.innerHTML = userRentals.length ? userRentals.map(rental => {
    const dueDate = new Date(rental.dueDate.split('.').reverse().join('-'));
    const today = new Date();
    const isOverdue = dueDate < today;
    return `
      <div class="rental-item ${isOverdue ? 'warning' : ''}">
        <strong>${rental.bookTitle}</strong><br>
        Арендовано: ${rental.rentedAt}<br>
        Вернуть до: ${rental.dueDate} ${isOverdue ? '<span class="warning">(Просрочено!)</span>' : ''}
        <br>Срок: ${rental.periodDays} дней | Стоимость: ${rental.price} ₽
      </div>
    `;
  }).join('') : '<p>У вас нет активных аренд.</p>';
}

// ========== АДМИН-ИНТЕРФЕЙС ==========

// Отображение списка книг для администратора
function renderAdminBookList() {
  const books = JSON.parse(localStorage.getItem('books') || '[]');
  const container = document.getElementById('admin-book-list');
  container.innerHTML = books.map(book => `
    <div class="admin-book-card">
      <h3>${book.title}</h3>
      <div class="book-meta">Автор: ${book.author} | Год: ${book.year}</div>
      <div class="book-meta">Категория: ${book.category}</div>
      <div class="book-meta">Цена: ${book.price} ₽ | ${book.available ? '✅ Доступна' : '❌ Недоступна'}</div>
      <div class="book-actions">
        <button onclick="editBook(${book.id})">Редактировать</button>
        <button onclick="toggleAvailability(${book.id})">${book.available ? 'Сделать недоступной' : 'Сделать доступной'}</button>
      </div>
    </div>
  `).join('');
}

// Добавление новой книги
function addBook() {
  const title = document.getElementById('new-title').value.trim();
  const author = document.getElementById('new-author').value.trim();
  const year = parseInt(document.getElementById('new-year').value);
  const category = document.getElementById('new-category').value.trim();
  const price = parseFloat(document.getElementById('new-price').value);
  const available = document.getElementById('new-available').checked;

  if (!title || !author || !year || !category || isNaN(price)) {
    alert('Заполните все поля корректно.');
    return;
  }

  const books = JSON.parse(localStorage.getItem('books') || '[]');
  const newId = Math.max(...books.map(b => b.id), 0) + 1;

  books.push({ id: newId, title, author, year, category, price, available });
  localStorage.setItem('books', JSON.stringify(books));

  alert('Книга добавлена!');
  renderAdminBookList();
  loadFilters();
  renderBookList();

  // Сброс формы
  document.getElementById('new-title').value = '';
  document.getElementById('new-author').value = '';
  document.getElementById('new-year').value = '';
  document.getElementById('new-category').value = '';
  document.getElementById('new-price').value = '';
  document.getElementById('new-available').checked = true;
}

// Переключение доступности книги
function toggleAvailability(bookId) {
  const books = JSON.parse(localStorage.getItem('books') || '[]');
  const book = books.find(b => b.id === bookId);
  if (book) {
    book.available = !book.available;
    localStorage.setItem('books', JSON.stringify(books));
    alert(`Книга "${book.title}" теперь ${book.available ? 'доступна' : 'недоступна'} для аренды.`);
    renderAdminBookList();
    renderBookList();
    if (userRole === 'admin') renderAdminRentals();
  }
}

// Редактирование книги (упрощённо — только цена и категория)
function editBook(bookId) {
  const books = JSON.parse(localStorage.getItem('books') || '[]');
  const book = books.find(b => b.id === bookId);
  if (!book) return;

  const newPrice = prompt('Введите новую цену аренды:', book.price);
  if (newPrice === null) return;
  const newCategory = prompt('Введите новую категорию:', book.category);
  if (newCategory === null) return;

  book.price = parseFloat(newPrice) || book.price;
  book.category = newCategory || book.category;

  localStorage.setItem('books', JSON.stringify(books));
  alert('Книга обновлена.');
  renderAdminBookList();
  loadFilters();
  renderBookList();
}

// Отображение аренд для администратора
function renderAdminRentals() {
  const rentals = JSON.parse(localStorage.getItem('rentals') || '[]');
  const container = document.getElementById('admin-rentals');

  container.innerHTML = rentals.length ? rentals.map(rental => {
    const dueDate = new Date(rental.dueDate.split('.').reverse().join('-'));
    const today = new Date();
    const isOverdue = dueDate < today;
    return `
      <div class="admin-rental-item ${isOverdue ? 'warning' : ''}">
        <strong>Пользователь:</strong> ${rental.userId}<br>
        <strong>Книга:</strong> ${rental.bookTitle}<br>
        <strong>Арендована:</strong> ${rental.rentedAt}<br>
        <strong>Вернуть до:</strong> ${rental.dueDate} ${isOverdue ? '<span class="warning">(Просрочено!)</span>' : ''}<br>
        <strong>Статус уведомления:</strong> ${rental.notified ? '✅ Отправлено' : '❌ Не отправлено'}
      </div>
    `;
  }).join('') : '<p>Нет активных аренд.</p>';
}

// Отправка напоминаний (автоматически помечает, что уведомление отправлено)
function sendReminders() {
  const rentals = JSON.parse(localStorage.getItem('rentals') || '[]');
  const today = new Date();
  let notifiedCount = 0;

  for (let rental of rentals) {
    const dueDate = new Date(rental.dueDate.split('.').reverse().join('-'));
    const daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

    // Напоминаем, если до окончания аренды ≤ 3 дня и уведомление ещё не отправлено
    if (daysLeft <= 3 && daysLeft >= 0 && !rental.notified) {
      rental.notified = true;
      notifiedCount++;
      console.log(`[НАПОМИНАНИЕ] Пользователю ${rental.userId} о книге "${rental.bookTitle}" (вернуть до ${rental.dueDate})`);
    }
  }

  localStorage.setItem('rentals', JSON.stringify(rentals));
  alert(`Отправлено ${notifiedCount} напоминаний.`);
  renderAdminRentals();
}