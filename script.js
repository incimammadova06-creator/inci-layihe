//  İŞLƏYƏN API-LAR
const FOOD_API = 'https://dummyjson.com/products'; // 100+ məhsul
const DRINKS_API = 'https://www.thecocktaildb.com/api/json/v1/1/search.php?s=margarita'; // İçkilər

//  DƏYİŞƏNLƏR 
let cart = JSON.parse(localStorage.getItem('velvetBeetCart')) || [];

//  ƏSAS FUNKSİYALAR 
async function fetchAndDisplayMenu() {
    console.log('API-lərdən məlumat alınır...');
    
    showAPIMessage('API-lərdən məlumatlar yüklənir...');
    
    try {
        // 1. Yeməkləri al (DummyJSON API)
        const foodResponse = await fetch(FOOD_API);
        const foodData = await foodResponse.json();
        
        // 2. İçkiləri al (TheCocktailDB API)
        let drinksData = { drinks: [] };
        try {
            const drinksResponse = await fetch(DRINKS_API);
            drinksData = await drinksResponse.json();
        } catch (drinkError) {
            console.log('İçkilər API-si işləmədi, alternativ içkilər istifadə ediləcək');
        }
        
        // 3. API məlumatlarını göstər
        displayAPIData(foodData, drinksData);
        
        // 4. Restoran menyusunu yarat
        const menuCategories = createMenuCategories(foodData, drinksData);
        
        // 5. Menyunu göstər
        renderMenuCategories(menuCategories);
        
        showAPIMessage(`API-dan ${foodData.products?.length || 0} məhsul yükləndi!`);
        
    } catch (error) {
        console.error('API xətası:', error);
        showAPIMessage('API xətası. Fallback məlumatlar göstərilir.');
        showFallbackData();
    }
}

// API məlumatlarını göstər
function displayAPIData(foodData, drinksData) {
    const container = document.getElementById('apiDataContainer');
    if (!container) return;
    
    let html = '<div class="api-data">';
    html += '<h3><i class="fas fa-database"></i> API Məlumatları (Real):</h3>';
    
    // Yemək məlumatları
    if (foodData.products) {
        html += `<p><strong>Yeməklər:</strong> ${foodData.products.length} məhsul</p>`;
        html += '<div class="api-categories">';
        
        // Kateqoriyaları göstər
        const categories = [...new Set(foodData.products.map(p => p.category))];
        categories.slice(0, 8).forEach(cat => {
            const count = foodData.products.filter(p => p.category === cat).length;
            html += `<span class="api-category">${cat} (${count})</span>`;
        });
        
        html += '</div>';
    }
    
    // İçki məlumatları
    if (drinksData.drinks) {
        html += `<p><strong>İçkilər:</strong> ${drinksData.drinks.length} növ</p>`;
    }
    
    html += '<p class="api-note"><small>DummyJSON API + TheCocktailDB API istifadə olunur</small></p>';
    html += '</div>';
    
    container.innerHTML = html;
}

// Restoran menyusu yarat
function createMenuCategories(foodData, drinksData) {
    const categories = [
        {
            id: 'breakfast',
            name: 'Səhər yeməkləri',
            description: 'Səhər enerjinizi artıracaq dadlı seçimlər',
            items: []
        },
        {
            id: 'soups',
            name: 'Şorbalar',
            description: 'İstiliklə dolu dadlı şorbalar',
            items: []
        },
        {
            id: 'main-courses',
            name: 'Əsas yeməklər',
            description: 'Ən yaxşı ət və toyuq yeməkləri',
            items: []
        },
        {
            id: 'desserts',
            name: 'Şirniyyatlar',
            description: 'Şirin istəkləriniz üçün xüsusi hazırlanmış desertlər',
            items: []
        },
        {
            id: 'drinks',
            name: 'İçkilər',
            description: 'Sərinlədirici və enerji verən içkilər',
            items: []
        }
    ];
    
    // API-dan gələn məlumatları kateqoriyalara payla
    if (foodData.products) {
        const products = foodData.products;
        
        // Səhər yeməkləri
        const breakfastItems = products
            .filter(p => p.category.toLowerCase().includes('breakfast') || p.title.toLowerCase().includes('egg'))
            .slice(0, 4)
            .map(productToFoodItem);
        
        if (breakfastItems.length > 0) {
            categories[0].items = breakfastItems;
        }
        
        // Şorbalar
        const soupItems = products
            .filter(p => p.category.toLowerCase().includes('soup') || p.title.toLowerCase().includes('soup'))
            .slice(0, 4)
            .map(productToFoodItem);
        
        if (soupItems.length > 0) {
            categories[1].items = soupItems;
        } else {
            // Əgər API-dan şorba yoxdursa, default əlavə et
            categories[1].items = getDefaultSoups();
        }
        
        // Əsas yeməklər
        const mainItems = products
            .filter(p => p.category.toLowerCase().includes('meat') || 
                        p.category.toLowerCase().includes('beef') || 
                        p.category.toLowerCase().includes('chicken'))
            .slice(0, 6)
            .map(productToFoodItem);
        
        if (mainItems.length > 0) {
            categories[2].items = mainItems;
        } else {
            categories[2].items = getDefaultMainCourses();
        }
        
        // Şirniyyatlar
        const dessertItems = products
            .filter(p => p.category.toLowerCase().includes('dessert') || 
                        p.category.toLowerCase().includes('sweet') ||
                        p.title.toLowerCase().includes('cake') ||
                        p.title.toLowerCase().includes('chocolate'))
            .slice(0, 4)
            .map(productToFoodItem);
        
        if (dessertItems.length > 0) {
            categories[3].items = dessertItems;
        } else {
            categories[3].items = getDefaultDesserts();
        }
    }
    
    // İçkilər
    if (drinksData.drinks && drinksData.drinks.length > 0) {
        const drinkItems = drinksData.drinks
            .slice(0, 5)
            .map(drink => ({
                id: drink.idDrink,
                name: drink.strDrink,
                price: (Math.random() * 5 + 3).toFixed(2),
                volume: '400 ml',
                ingredients: getDrinkIngredients(drink),
                description: drink.strInstructions ? drink.strInstructions.substring(0, 100) + '...' : 'Xüsusi hazırlanmış içki',
                image: drink.strDrinkThumb,
                category: 'İçkilər'
            }));
        
        categories[4].items = drinkItems;
    } else {
        categories[4].items = getDefaultDrinks();
    }
    
    // Boş kateqoriyaları sil
    return categories.filter(cat => cat.items.length > 0);
}

// API məhsulunu yemək elementinə çevir
function productToFoodItem(product) {
    return {
        id: product.id,
        name: product.title,
        price: (product.price * 0.5).toFixed(2), // USD-dən AZN-ə təxmini
        volume: product.weight ? `${product.weight}g` : '250 qr',
        ingredients: product.description.substring(0, 100) + '...',
        description: product.description || `Xüsusi hazırlanmış ${product.title}`,
        image: product.thumbnail || 'https://images.unsplash.com/photo-1565958011703-44f9829ba187',
        category: product.category
    };
}

// İçki inqrediyentlərini al
function getDrinkIngredients(drink) {
    const ingredients = [];
    for (let i = 1; i <= 5; i++) {
        const ing = drink[`strIngredient${i}`];
        if (ing) ingredients.push(ing);
    }
    return ingredients.join(', ');
}

// Default yeməklər (API işləməzsə)
function getDefaultSoups() {
    return [
        {
            id: 'soup1',
            name: 'Toyuq şorbası',
            price: '5.90',
            volume: '300 ml',
            ingredients: 'Toyuq ətii, tərəvəzlər, düyü, ədviyyatlar',
            description: 'Təndirdə saatlarla bişirilmiş ənənəvi toyuq şorbası',
            image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            category: 'Şorbalar'
        },
        {
            id: 'soup2',
            name: 'Mərcimək şorbası',
            price: '4.80',
            volume: '300 ml',
            ingredients: 'Qırmızı mərcimək, soğan, kök, ədviyyatlar',
            description: 'Dadlı və qidalı mərcimək şorbası',
            image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            category: 'Şorbalar'
        }
    ];
}

function getDefaultMainCourses() {
    return [
        {
            id: 'main1',
            name: 'Klassik burger',
            price: '12.50',
            volume: '280 qr',
            ingredients: 'Mal ətii, pendir, pomidor, salat, xüsusi sous',
            description: 'Ənənəvi Amerika burgeri',
            image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            category: 'Əsas yeməklər'
        },
        {
            id: 'main2',
            name: 'Toyuq file',
            price: '10.90',
            volume: '250 qr',
            ingredients: 'Toyuq file, sous, tərəvəzlər, düyü',
            description: 'Qızardılmış toyuq file xüsusi sousla',
            image: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            category: 'Əsas yeməklər'
        }
    ];
}

function getDefaultDesserts() {
    return [
        {
            id: 'dessert1',
            name: 'Çizkeyk',
            price: '5.90',
            volume: '1 dilim',
            ingredients: 'Kakao, un, şəkər, yumurta, qaymaq',
            description: 'Rəngarəng bəzəkləri olan dadlı çizkeyk',
            image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            category: 'Şirniyyatlar'
        },
        {
            id: 'dessert2',
            name: 'Tiramisu',
            price: '6.50',
            volume: '150 qr',
            ingredients: 'Pendir, biskvit, kofe, kakao',
            description: 'İtalyan desertı tiramisu',
            image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            category: 'Şirniyyatlar'
        }
    ];
}

function getDefaultDrinks() {
    return [
        {
            id: 'drink1',
            name: 'Latte',
            price: '4.50',
            volume: '300 ml',
            ingredients: 'Espresso, süd, köpük',
            description: 'Qəhvəsevərlər üçün ideal latte',
            image: 'https://images.unsplash.com/photo-1561047029-3000c68339ca?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            category: 'İçkilər'
        },
        {
            id: 'drink2',
            name: 'Mohito',
            price: '6.50',
            volume: '500 ml',
            ingredients: 'Rum, nanə, limon, soda, şəkər, buz',
            description: 'Klassik sərinlədirici mohito',
            image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            category: 'İçkilər'
        }
    ];
}

// Fallback məlumatları göstər
function showFallbackData() {
    const categories = [
        {
            id: 'breakfast',
            name: 'Səhər yeməkləri',
            description: 'Səhər enerjinizi artıracaq dadlı seçimlər',
            items: getDefaultSoups()
        },
        {
            id: 'main-courses',
            name: 'Əsas yeməklər',
            description: 'Ən yaxşı ət və toyuq yeməkləri',
            items: getDefaultMainCourses()
        },
        {
            id: 'desserts',
            name: 'Şirniyyatlar',
            description: 'Şirin istəkləriniz üçün xüsusi hazırlanmış desertlər',
            items: getDefaultDesserts()
        },
        {
            id: 'drinks',
            name: 'İçkilər',
            description: 'Sərinlədirici və enerji verən içkilər',
            items: getDefaultDrinks()
        }
    ];
    
    renderMenuCategories(categories);
}

// API mesajını göstər
function showAPIMessage(message) {
    const container = document.getElementById('apiDataContainer');
    if (!container) return;
    
    container.innerHTML = `<div class="api-message">${message}</div>`;
}

// UI FUNKSİYALARI 

// Menyu kateqoriyalarını göstər
function renderMenuCategories(categories) {
    const container = document.getElementById('menuCategories');
    if (!container) return;
    
    container.innerHTML = '';
    
    categories.forEach((category, index) => {
        const categoryElement = document.createElement('div');
        categoryElement.className = 'category-card';
        categoryElement.innerHTML = `
            <div class="category-header" onclick="toggleCategory(${index})">
                <h3>${category.name}</h3>
                <i class="fas fa-chevron-down"></i>
            </div>
            <div class="category-content" id="category-${index}">
                <p class="category-description">${category.description}</p>
                <div class="foods-grid">
                    ${category.items.map(item => `
                        <div class="food-card" onclick="showFoodDetails(${JSON.stringify(item).replace(/"/g, '&quot;')})">
                            <div class="food-image" style="background-image: url('${item.image}')">
                                ${!item.image ? '<span>Şəkil yoxdur</span>' : ''}
                            </div>
                            <div class="food-info">
                                <h4 class="food-name">${item.name}</h4>
                                <div class="food-price">${item.price} AZN</div>
                                <p class="food-description">${item.description.substring(0, 80)}...</p>
                                <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${JSON.stringify(item).replace(/"/g, '&quot;')})">
                                    <i class="fas fa-cart-plus"></i> Səbətə əlavə et
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        container.appendChild(categoryElement);
    });
    
    // İlk kateqoriyanı aç
    setTimeout(() => toggleCategory(0), 1000);
}

// Kateqoriya aç/bağla
function toggleCategory(index) {
    const content = document.getElementById(`category-${index}`);
    if (!content) return;
    
    const header = content.previousElementSibling;
    
    // Digər kateqoriyaları bağla
    document.querySelectorAll('.category-content').forEach((c, i) => {
        if (i !== index) {
            c.style.maxHeight = '0';
            c.previousElementSibling.classList.remove('active');
        }
    });
    
    // Bu kateqoriyanı aç/bağla
    if (content.style.maxHeight && content.style.maxHeight !== '0px') {
        content.style.maxHeight = '0';
        header.classList.remove('active');
    } else {
        content.style.maxHeight = content.scrollHeight + 'px';
        header.classList.add('active');
    }
}

// Yemək detallarını göstər
function showFoodDetails(food) {
    const modal = document.getElementById('foodModal');
    const modalBody = document.getElementById('modalBody');
    
    if (!modal || !modalBody) return;
    
    modalBody.innerHTML = `
        <div class="modal-image" style="background-image: url('${food.image}')"></div>
        <div class="modal-details">
            <h3 class="food-detail-name">${food.name}</h3>
            <div class="food-detail-price">${food.price} AZN</div>
            
            <div class="detail-section">
                <h4>Həcmi:</h4>
                <p>${food.volume}</p>
            </div>
            
            <div class="detail-section">
                <h4>Tərkibi:</h4>
                <p>${food.ingredients}</p>
            </div>
            
            <div class="detail-section">
                <h4>Təsvir:</h4>
                <p>${food.description}</p>
            </div>
            
            <button class="modal-add-to-cart" onclick="addToCart(${JSON.stringify(food).replace(/"/g, '&quot;')}); closeModal();">
                <i class="fas fa-cart-plus"></i> Səbətə əlavə et - ${food.price} AZN
            </button>
        </div>
    `;
    
    modal.classList.add('active');
}

// SƏBƏT FUNKSİYALARI 

function addToCart(item) {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: parseFloat(item.price),
            image: item.image,
            quantity: 1
        });
    }
    
    updateCart();
    showNotification(`${item.name} səbətə əlavə edildi!`);
}

function updateCart() {
    localStorage.setItem('velvetBeetCart', JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
}

function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

function updateCartDisplay() {
    const cartItems = document.querySelector('.cart-items');
    const totalPrice = document.querySelector('.total-price');
    
    if (!cartItems || !totalPrice) return;
    
    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.price.toFixed(2)} AZN</p>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn minus" onclick="updateCartItem(${index}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn plus" onclick="updateCartItem(${index}, 1)">+</button>
                <button class="remove-item" onclick="removeCartItem(${index})">&times;</button>
            </div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    totalPrice.textContent = total.toFixed(2);
}

function updateCartItem(index, change) {
    if (cart[index]) {
        cart[index].quantity += change;
        
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        
        updateCart();
    }
}

function removeCartItem(index) {
    if (cart[index]) {
        cart.splice(index, 1);
        updateCart();
    }
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
        updateCartDisplay();
    }
}

function checkout() {
    if (cart.length === 0) {
        showNotification('Səbətiniz boşdur!');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    alert(`Sifarişiniz qəbul edildi!\n\nÜmumi məbləğ: ${total.toFixed(2)} AZN\n\nTəşəkkür edirik!`);
    
    cart = [];
    updateCart();
    toggleCart();
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2c1810;
        color: white;
        padding: 12px 20px;
        border-radius: 4px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

function closeModal() {
    const modal = document.getElementById('foodModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// SAYT BAŞLADIĞINDA 

document.addEventListener('DOMContentLoaded', function() {
    console.log('The Velvet Beet saytı başladı...');
    
    // Event listeners
    document.querySelector('.close-modal')?.addEventListener('click', closeModal);
    document.getElementById('foodModal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModal();
    });
    
    document.getElementById('cartIcon')?.addEventListener('click', toggleCart);
    document.querySelector('.close-cart')?.addEventListener('click', toggleCart);
    document.querySelector('.checkout-btn')?.addEventListener('click', checkout);
    
    document.querySelector('.cta-button')?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
    });
    
    // Escape klavişi
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
    
    // Səbəti yüklə
    updateCartCount();
    
    // API-dan məlumatları al
    fetchAndDisplayMenu();
    
    // Notification styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        .api-message {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 5px;
            padding: 15px;
            margin: 15px 0;
            text-align: center;
            font-weight: 600;
        }
        .api-data {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .api-data h3 {
            margin-top: 0;
            color: #2c1810;
            font-family: 'Cormorant Garamond', serif;
            font-size: 1.5rem;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .api-categories {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin: 10px 0;
        }
        .api-category {
            background: #d4a762;
            color: #2c1810;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 0.85rem;
            font-weight: 600;
        }
        .api-note {
            margin-top: 15px;
            color: #666;
            font-size: 0.9rem;
            border-top: 1px dashed #ddd;
            padding-top: 10px;
        }
    `;
    document.head.appendChild(style);
});