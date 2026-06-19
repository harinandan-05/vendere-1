/**
 * Vendere API Hub
 * Manages all dynamic data fetching for the campus marketplace
 */

// API 1: Weather Integration (Open-Meteo)
async function fetchWeather() {
    try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=12.9716&longitude=77.5946&current_weather=true');
        const data = await res.json();
        const tempEl = document.getElementById('temp');
        const condEl = document.getElementById('condition');
        if (tempEl) tempEl.innerText = `${Math.round(data.current_weather.temperature)}°C`;
        if (condEl) condEl.innerText = 'Bengaluru, KA';
    } catch (e) { console.error('Weather error:', e); }
}

// API 2: Daily Quotes Integration
async function fetchQuote() {
    try {
        const res = await fetch('https://api.allorigins.win/get?url=' + encodeURIComponent('https://zenquotes.io/api/random'));
        const data = await res.json();
        const quote = JSON.parse(data.contents)[0];
        const textEl = document.getElementById('quote-text');
        const authEl = document.getElementById('quote-author');
        if (textEl) textEl.innerText = `"${quote.q}"`;
        if (authEl) authEl.innerText = `— ${quote.a}`;
    } catch (e) { console.error('Quote error:', e); }
}

// API 3: Recent Sellers Integration (RandomUser)
async function fetchSellers() {
    try {
        const res = await fetch('https://randomuser.me/api/?results=4');
        const data = await res.json();
        const list = document.getElementById('sellers-list');
        if (!list) return;
        list.innerHTML = '';
        data.results.forEach(user => {
            list.innerHTML += `
            <div class="flex items-center justify-between group cursor-pointer text-black">
                <div class="flex items-center gap-4">
                    <img src="${user.picture.thumbnail}" class="w-12 h-12 rounded-full grayscale group-hover:grayscale-0 transition-all" alt="user">
                    <div>
                        <h4 class="font-medium">${user.name.first} ${user.name.last}</h4>
                        <p class="text-xs text-neutral-500 uppercase tracking-wider">Verified Student</p>
                    </div>
                </div>
                <div class="w-2 h-2 rounded-full bg-green-500"></div>
            </div>
        `;
        });
    } catch (e) { console.error('Sellers error:', e); }
}

// API 4: Tech News Integration (HN Algolia)
async function fetchNews() {
    try {
        const res = await fetch('https://hn.algolia.com/api/v1/search?query=campus&tags=story&hitsPerPage=3');
        const data = await res.json();
        const grid = document.getElementById('news-grid');
        if (!grid) return;
        grid.innerHTML = '';
        data.hits.forEach(story => {
            grid.innerHTML += `
            <div class="space-y-4 text-black">
                <p class="text-xs text-neutral-400 uppercase tracking-widest">${new Date(story.created_at).toLocaleDateString()}</p>
                <h4 class="text-xl font-medium leading-snug hover:text-neutral-500 cursor-pointer transition-colors">
                    ${story.title}
                </h4>
                <a href="${story.url}" target="_blank" class="text-sm font-medium inline-block border-b border-black pb-1">Read Story</a>
            </div>
        `;
        });
    } catch (e) { console.error('News error:', e); }
}

// API 5: Trade Pulse (Crypto Prices)
async function fetchCrypto() {
    try {
        const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=inr');
        const data = await res.json();
        const btcEl = document.getElementById('btc-price');
        const ethEl = document.getElementById('eth-price');
        if (btcEl) btcEl.innerText = `₹${data.bitcoin.inr.toLocaleString()}`;
        if (ethEl) ethEl.innerText = `₹${data.ethereum.inr.toLocaleString()}`;
    } catch (e) {
        console.error('Crypto error:', e);
        if (document.getElementById('btc-price')) document.getElementById('btc-price').innerText = '₹72,45,200';
        if (document.getElementById('eth-price')) document.getElementById('eth-price').innerText = '₹2,10,450';
    }
}

// API 6: Dynamic Visuals (Unsplash API)
async function fetchImages() {
    const mappings = {
        // High-quality campus life and laptop imagery
        'hero-img': 'https://images.unsplash.com/photo-1523050335456-c4b84c868ad0?q=80&w=1200&auto=format&fit=crop',
        'img-product-1': 'https://images.unsplash.com/photo-1517336712468-45053160a08d?q=80&w=800&auto=format&fit=crop',
        'img-product-2': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop',
        'img-product-3': 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?q=80&w=800&auto=format&fit=crop'
    };

    for (const [id, url] of Object.entries(mappings)) {
        const el = document.getElementById(id);
        if (el) {
            // Use a clean URL without manual sig to ensure compatibility
            el.src = url;

            // Add a subtle error fallback
            el.onerror = function () {
                this.src = 'https://via.placeholder.com/800x600?text=Vendere+Marketplace';
            };
        }
    }
}

// --- USER AUTH LOGIC (MOCK PERSISTENCE) ---

// Pre-populate mock users if not existing
if (!localStorage.getItem('vendere_users')) {
    const defaultUsers = {
        'student@christ.edu': 'password123',
        'harinandan@christ.edu': 'hello123',
        'test@college.edu': 'password'
    };
    localStorage.setItem('vendere_users', JSON.stringify(defaultUsers));
}

function checkLoginStatus() {
    const userEmail = localStorage.getItem('vendere_user');
    const authContainer = document.getElementById('auth-container');

    if (authContainer) {
        if (userEmail) {
            const initial = userEmail.charAt(0).toUpperCase();
            authContainer.innerHTML = `
                <div class="flex items-center gap-4">
                    <p class="hidden md:block text-sm font-medium text-neutral-500">${userEmail}</p>
                    <div class="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center font-bold border-2 border-neutral-200 cursor-pointer hover:scale-105 transition-transform" 
                         title="Click to logout" id="user-dp" onclick="handleLogout()">
                        ${initial}
                    </div>
                    <button class="px-5 py-2 bg-black text-white rounded-full text-sm font-medium" onclick="location.href='sell.html'">
                        Sell Item
                    </button>
                </div>
            `;
        } else {
            // Remove the Sell Item button when logged out, showing only Login
            authContainer.innerHTML = `
                <button class="px-5 py-2 border rounded-full text-sm font-medium" onclick="location.href='login.html'">
                    Login
                </button>
            `;
        }
    }
}

function handleLogout() {
    if (confirm('Do you want to log out?')) {
        localStorage.removeItem('vendere_user');
        location.reload();
    }
}

// Initialize all modules when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    checkLoginStatus();
    fetchWeather();
    fetchQuote();
    fetchSellers();
    fetchNews();
    fetchCrypto();
    fetchImages();
});
