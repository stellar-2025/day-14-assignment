const API = "https://dummyjson.com/products?limit=8";
const productGrid = document.getElementById("productGrid");
const statusBox = document.getElementById("status");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const resultCount = document.getElementById("resultCount");
const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");
const modalElement = document.getElementById("productModal");
const productModal = new bootstrap.Modal(modalElement);
let products = [];
async function loadProducts() {

    statusBox.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-primary"
                 role="status">
                <span class="visually-hidden">
                    Loading...
                </span>
            </div>
            <p class="mt-3 text-secondary">
                Loading products...
            </p>
        </div>
    `;

    try {

        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Unable to fetch products");
        }

        const data = await response.json();

        products = data.products;

        if (!products || products.length === 0) {
            statusBox.textContent = "No products available.";
            return;
        }

        statusBox.innerHTML = "";

        loadCategories();

        displayProducts(products);

    }

    catch (error) {

        statusBox.innerHTML = `
            <div class="alert alert-danger" role="alert">
                Failed to load products.
                Please check your internet connection.
                <button class="btn btn-sm btn-outline-danger ms-2"
                        id="retryButton">
                    Try Again
                </button>
            </div>
        `;

        document.getElementById("retryButton")
            .addEventListener("click", loadProducts);

        console.error(error);
    }
}

function loadCategories() {

    const categories = [
        ...new Set(products.map(product => product.category))
    ];

    categories.sort();

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);

    });

}


function displayProducts(list) {

    productGrid.replaceChildren();

    if (list.length === 0) {

        statusBox.innerHTML = `
            <div class="alert alert-warning text-center">
                No products found. Try another search.
            </div>
        `;

        resultCount.textContent = "0 products found.";

        return;
    }

    statusBox.replaceChildren();

    resultCount.textContent =
        `Showing ${list.length} products`;

    list.forEach(product => {

        const column = document.createElement("div");
        column.className = "col";

        const card = document.createElement("div");
        card.className = "card product-card h-100 shadow-sm";

        const image = document.createElement("img");

        image.src = product.thumbnail;
        image.alt = product.title;
        image.className = "product-image";
        const body = document.createElement("div");
        body.className =
            "card-body d-flex flex-column";

        const category = document.createElement("span");

        category.className =
            "product-category align-self-start mb-3";

        category.textContent = product.category;

        const title = document.createElement("h5");

        title.className = "card-title";
        title.textContent = product.title;

        const price = document.createElement("p");

        price.className = "product-price mb-3";
        price.textContent = `$${product.price}`;

        const button = document.createElement("button");

        button.className =
            "btn btn-brand rounded-pill mt-auto";

        button.textContent = "View Details";

        button.dataset.id = product.id;

        body.append(category, title, price, button);

        card.append(image, body);

        column.appendChild(card);

        productGrid.appendChild(column);

    });

}


function filterProducts() {

    const searchText =
        searchInput.value.toLowerCase().trim();

    const selectedCategory = categoryFilter.value;
    const filteredProducts = products.filter(product => {

        const matchesSearch =
            product.title.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    displayProducts(filteredProducts);

}


searchInput.addEventListener("input", filterProducts);

categoryFilter.addEventListener("change", filterProducts);

productGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-id]");

    if (!button) return;

    const selectedProduct = products.find(
        product => product.id === Number(button.dataset.id)
    );

    if (!selectedProduct) return;

    document.getElementById("modalTitle").textContent =
        selectedProduct.title;

    const modalBody = document.getElementById("modalBody");

    modalBody.replaceChildren();

    const description = document.createElement("p");
    description.textContent = selectedProduct.description;

    const category = document.createElement("p");
    category.textContent =
        `Category: ${selectedProduct.category}`;

    const price = document.createElement("p");
    price.textContent = `Price: $${selectedProduct.price}`;

    const rating = document.createElement("p");
    rating.textContent = `Rating: ${selectedProduct.rating}/5`;

    modalBody.append(description, category, price, rating);
    productModal.show();

});


contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!contactForm.checkValidity()) {

        contactForm.reportValidity();

        return;
    }

    const name = document.getElementById("name").value.trim();

    formMessage.innerHTML = `
        <div class="alert alert-success alert-dismissible fade show"
             role="alert">

            Thank you, ${name}!
            Your message has been submitted successfully.

            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="alert">
            </button>

        </div>
    `;

    contactForm.reset();

});
loadProducts();
