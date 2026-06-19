/**
 * Vendere - Browse Listings Logic
 * Manages local storage listing injection, search, filtering, and interactive details modal.
 */

document.addEventListener('DOMContentLoaded', () => {
    const listingsContainer = document.getElementById('listings-container');
    const searchInput = document.getElementById('searchInput');
    const filterContainer = document.getElementById('filterContainer');

    // 1. INJECT CUSTOM LOCALSTORAGE LISTINGS
    function loadLocalStorageListings() {
        const savedListings = localStorage.getItem('vendere_listings');
        if (!savedListings) return;

        const currentUser = localStorage.getItem('vendere_user');

        try {
            const listings = JSON.parse(savedListings);
            listings.forEach(item => {
                const card = document.createElement('div');
                card.className = 'product-card bg-white border rounded-[36px] p-6 dynamic-listing';
                card.setAttribute('data-category', item.category);
                
                const isOwnListing = currentUser && item.seller === currentUser;
                const buttonsHtml = isOwnListing ? `
                    <div class="flex gap-2">
                        <button class="delete-btn px-3 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-full text-xs font-semibold transition-colors">Delete</button>
                        <button class="view-details-btn px-4 py-2 bg-black text-white rounded-full text-xs">View Details</button>
                    </div>
                ` : `
                    <button class="view-details-btn px-4 py-2 bg-black text-white rounded-full text-xs">View Details</button>
                `;

                card.innerHTML = `
                    <div class="image-box h-64 bg-neutral-100 mb-6 rounded-2xl overflow-hidden">
                        <img src="${item.image}" class="w-full h-full object-cover">
                    </div>
                    <span class="text-xs uppercase font-semibold tracking-wider text-neutral-400">${item.category}</span>
                    <h3 class="text-xl font-medium mt-2">${item.title}</h3>
                    <p class="text-neutral-500 text-sm mt-2 line-clamp-2">${item.description}</p>
                    <div class="flex justify-between items-center mt-6">
                        <span class="text-2xl font-semibold">₹${parseFloat(item.price).toLocaleString()}</span>
                        ${buttonsHtml}
                    </div>
                `;
                
                // Add click event for details modal on dynamic card
                const viewBtn = card.querySelector('.view-details-btn');
                viewBtn.addEventListener('click', () => {
                    showProductDetails(item);
                });

                // Add delete event if it's user's own listing
                if (isOwnListing) {
                    const deleteBtn = card.querySelector('.delete-btn');
                    deleteBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        if (confirm(`Are you sure you want to delete your listing "${item.title}"?`)) {
                            let listingsList = [];
                            const stored = localStorage.getItem('vendere_listings');
                            if (stored) {
                                try {
                                    listingsList = JSON.parse(stored);
                                } catch (e) {}
                            }
                            listingsList = listingsList.filter(l => l.id !== item.id);
                            localStorage.setItem('vendere_listings', JSON.stringify(listingsList));
                            card.remove();
                        }
                    });
                }

                // Prepend to top of listings
                listingsContainer.insertBefore(card, listingsContainer.firstChild);
            });
        } catch (err) {
            console.error('Error loading custom listings', err);
        }
    }

    // 2. CLIENT-SIDE DETAIL MODAL LOGIC
    function showProductDetails(product) {
        // Remove existing modal if any
        const existingModal = document.getElementById('product-detail-modal');
        if (existingModal) existingModal.remove();

        const currentUser = localStorage.getItem('vendere_user');
        const isOwnListing = currentUser && product.seller === currentUser;

        const actionBtnHtml = isOwnListing ? `
            <button id="modal-delete-btn" class="px-6 py-4 bg-red-600 hover:bg-red-700 text-white rounded-full text-sm font-semibold hover:scale-105 transition-transform text-center inline-block w-full sm:w-auto">
                Delete Listing
            </button>
        ` : `
            <a href="https://wa.me/919999999999?text=${encodeURIComponent(`Hi! I'm interested in your "${product.title}" listed on Vendere for ₹${product.price}. Is it still available?`)}" 
               target="_blank" 
               class="px-8 py-4 bg-black text-white rounded-full text-sm font-semibold hover:scale-105 transition-transform text-center inline-block w-full sm:w-auto">
                Chat with Seller
            </a>
        `;

        const modalHtml = `
            <div id="product-detail-modal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div class="bg-white max-w-[550px] w-full rounded-[36px] p-8 relative max-h-[90vh] overflow-y-auto shadow-2xl border text-black transition-all">
                    <!-- Close Button -->
                    <button id="close-modal-btn" class="absolute top-6 right-6 w-10 h-10 border rounded-full flex items-center justify-center hover:bg-neutral-100 transition-colors text-2xl font-light">×</button>
                    
                    <div class="h-64 bg-neutral-100 mb-6 rounded-2xl overflow-hidden mt-4">
                        <img src="${product.image}" class="w-full h-full object-cover">
                    </div>
                    
                    <span class="text-xs uppercase font-semibold tracking-wider text-neutral-400">${product.category}</span>
                    <h2 class="text-3xl font-bold mt-2 leading-tight">${product.title}</h2>
                    
                    <p class="text-neutral-500 text-sm mt-4 leading-relaxed whitespace-pre-wrap">${product.description}</p>
                    
                    <div class="mt-8 pt-6 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <span class="text-xs uppercase text-neutral-400 block">Asking Price</span>
                            <span class="text-3xl font-bold">₹${parseFloat(product.price).toLocaleString()}</span>
                        </div>
                        
                        ${actionBtnHtml}
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        const modal = document.getElementById('product-detail-modal');
        const closeBtn = document.getElementById('close-modal-btn');
        
        const closeModal = () => {
            modal.classList.add('opacity-0');
            setTimeout(() => modal.remove(), 200);
        };
        
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        // Add action button listeners
        if (isOwnListing) {
            const modalDeleteBtn = document.getElementById('modal-delete-btn');
            if (modalDeleteBtn) {
                modalDeleteBtn.addEventListener('click', () => {
                    if (confirm(`Are you sure you want to delete your listing "${product.title}"?`)) {
                        let listingsList = [];
                        const stored = localStorage.getItem('vendere_listings');
                        if (stored) {
                            try {
                                listingsList = JSON.parse(stored);
                            } catch (e) {}
                        }
                        listingsList = listingsList.filter(l => l.id !== product.id);
                        localStorage.setItem('vendere_listings', JSON.stringify(listingsList));
                        closeModal();
                        location.reload(); // Reload to refresh grid
                    }
                });
            }
        }
    }

    // 3. ATTACH DETAILS CLICK EVENT TO STATIC CARDS
    function initStaticCardsDetails() {
        const cards = listingsContainer.querySelectorAll('.product-card:not(.dynamic-listing)');
        cards.forEach(card => {
            const viewBtn = card.querySelector('button');
            if (viewBtn) {
                viewBtn.addEventListener('click', () => {
                    const title = card.querySelector('h3').textContent.trim();
                    const category = card.getAttribute('data-category') || 'Other';
                    const description = card.querySelector('p').textContent.trim();
                    const priceText = card.querySelector('.text-2xl').textContent.replace('₹', '').replace(/,/g, '').trim();
                    const price = parseFloat(priceText) || 0;
                    const image = card.querySelector('img').src;

                    showProductDetails({
                        title,
                        category,
                        description,
                        price,
                        image
                    });
                });
            }
        });
    }

    // 4. INSTANT SEARCH & FILTERING LOGIC
    function filterProducts() {
        const searchQuery = searchInput.value.toLowerCase().trim();
        const activeFilterBtn = filterContainer.querySelector('.filter-btn.active');
        const selectedCategory = activeFilterBtn ? activeFilterBtn.getAttribute('data-category') : 'All';

        const cards = listingsContainer.querySelectorAll('.product-card');
        cards.forEach(card => {
            const title = card.querySelector('h3').textContent.toLowerCase();
            const description = card.querySelector('p').textContent.toLowerCase();
            const category = card.getAttribute('data-category');

            const matchesSearch = title.includes(searchQuery) || description.includes(searchQuery);
            const matchesCategory = selectedCategory === 'All' || category === selectedCategory;

            if (matchesSearch && matchesCategory) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    }

    // Category button toggling
    filterContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-btn')) {
            // Remove active class from all
            filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
                btn.classList.remove('bg-black');
                btn.classList.remove('text-white');
                btn.classList.remove('border-black');
            });

            // Set active classes
            e.target.classList.add('active');
            e.target.classList.add('bg-black');
            e.target.classList.add('text-white');
            e.target.classList.add('border-black');

            // Apply filters
            filterProducts();
        }
    });

    // Search input typing
    searchInput.addEventListener('input', filterProducts);

    // Initializations
    loadLocalStorageListings();
    initStaticCardsDetails();
});
