/**
 * Vendere - Sell Form Logic
 * Manages live-preview rendering and LocalStorage form submission.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    const userEmail = localStorage.getItem('vendere_user');
    if (!userEmail) {
        alert('You must be logged in to sell an item on the marketplace.');
        window.location.href = 'login.html?redirect=sell.html';
        return;
    }

    // Select elements
    const sellForm = document.getElementById('sellForm');
    const itemNameInput = document.getElementById('itemName');
    const itemCategorySelect = document.getElementById('itemCategory');
    const itemPriceInput = document.getElementById('itemPrice');
    const itemDescriptionTextarea = document.getElementById('itemDescription');
    const itemImageInput = document.getElementById('itemImage');
    const imageUploadArea = document.getElementById('imageUploadArea');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const uploadFeedback = document.getElementById('uploadFeedback');

    // Select preview card elements
    const previewTitle = document.getElementById('previewTitle');
    const previewCategory = document.getElementById('previewCategory');
    const previewPrice = document.getElementById('previewPrice');
    const previewDesc = document.getElementById('previewDesc');
    const previewImage = document.getElementById('previewImage');

    // Default values
    const defaultImage = 'https://images.unsplash.com/photo-1523240715630-34a02c91a38a?auto=format&fit=crop&w=1200';

    // 1. LIVE PREVIEW UPDATE LOGIC
    function updatePreview() {
        previewTitle.textContent = itemNameInput.value.trim() || 'Item Title';
        previewCategory.textContent = itemCategorySelect.value;
        previewDesc.textContent = itemDescriptionTextarea.value.trim() || 'Description will appear here as you type...';

        const price = parseFloat(itemPriceInput.value);
        if (!isNaN(price) && price >= 0) {
            previewPrice.textContent = `₹${price.toLocaleString()}`;
        } else {
            previewPrice.textContent = '₹0';
        }
    }

    // Attach event listeners for real-time changes
    itemNameInput.addEventListener('input', updatePreview);
    itemCategorySelect.addEventListener('change', updatePreview);
    itemPriceInput.addEventListener('input', updatePreview);
    itemDescriptionTextarea.addEventListener('input', updatePreview);

    // 2. IMAGE UPLOAD & PREVIEW LOGIC
    imageUploadArea.addEventListener('click', () => {
        itemImageInput.click();
    });

    itemImageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('File size exceeds 5MB limit.');
                itemImageInput.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = function (event) {
                // Update live card image src
                previewImage.src = event.target.result;

                // Show feedback UI inside the dropzone
                uploadPlaceholder.classList.add('hidden');
                uploadFeedback.classList.remove('hidden');
                uploadFeedback.textContent = `✓ Selected: ${file.name}`;
            };
            reader.readAsDataURL(file);
        }
    });

    // Support Drag and Drop
    imageUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        imageUploadArea.classList.add('bg-neutral-100');
    });

    imageUploadArea.addEventListener('dragleave', () => {
        imageUploadArea.classList.remove('bg-neutral-100');
    });

    imageUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        imageUploadArea.classList.remove('bg-neutral-100');

        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            itemImageInput.files = e.dataTransfer.files;

            const reader = new FileReader();
            reader.onload = function (event) {
                previewImage.src = event.target.result;
                uploadPlaceholder.classList.add('hidden');
                uploadFeedback.classList.remove('hidden');
                uploadFeedback.textContent = `✓ Dropped: ${file.name}`;
            };
            reader.readAsDataURL(file);
        }
    });

    // 3. FORM SUBMISSION (LOCAL STORAGE SAVE)
    sellForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Check if user is logged in
        const userEmail = localStorage.getItem('vendere_user') || 'anonymous@christ.edu';

        // Prepare new listing object
        const newListing = {
            id: 'listing-' + Date.now(),
            title: itemNameInput.value.trim(),
            category: itemCategorySelect.value,
            price: parseFloat(itemPriceInput.value),
            description: itemDescriptionTextarea.value.trim(),
            image: previewImage.src || defaultImage,
            seller: userEmail,
            date: new Date().toLocaleDateString()
        };

        // Fetch existing listings from LocalStorage
        let listings = [];
        const savedListings = localStorage.getItem('vendere_listings');
        if (savedListings) {
            try {
                listings = JSON.parse(savedListings);
            } catch (err) {
                console.error('Error parsing listings from localStorage', err);
                listings = [];
            }
        }

        // Add to listings array
        listings.unshift(newListing);

        // Save back to LocalStorage
        localStorage.setItem('vendere_listings', JSON.stringify(listings));

        // Show confirmation and redirect
        alert('Success! Your listing has been published to the campus board.');
        window.location.href = 'browse.html';
    });

    // Run initial preview call
    updatePreview();
});
