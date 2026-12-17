// ========================================
 // STANDARD FRUIT PRODUCTS
 // MAIN JAVASCRIPT
 // ========================================


// ========================================
// 1. GLOBAL VARIABLES
// ========================================

const products = [];

const productList = document.getElementById("product-list");

const cartDisplay = document.getElementById("cart-count");
const cartItemsDisplay = document.getElementById("cart-items");

const checkoutButton = document.getElementById("checkout-btn");
const checkoutArea = document.getElementById("checkout-area");

const contactForm = document.getElementById("contact-form");

const productDetails = document.getElementById("product-details");

const whatsappNumber = "923005980901";

let cart = [];
let selectedProduct = null;
let isOrderSubmitting = false;


// ========================================
// 2. PRODUCT DISPLAY ORDER
// ========================================

const productOrder = [
    "Apple-Cider",
    "Grapes-Viniger",
    "Jaman-Cider",
    "Arq-e-Mehzil",
    "Rose-Water",
    "Rose Water Spray",
    "Chahar Arq",
    "Arq-e-Sonf"
];


// ========================================
// 3. HELPER FUNCTION
// SAFE HTML TEXT
// ========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];

    });

}


// ========================================
// 4. LOAD PRODUCTS FROM FIREBASE
// ========================================

async function loadAdminProducts() {

    if (!productList) {
        console.error("Product list element not found.");
        return;
    }

    productList.textContent = "Loading products...";

    try {

        const snapshot = await db.collection("products").get();

        const firebaseProducts = [];

        snapshot.forEach(function(doc) {

            const data = doc.data();

            if (!data.name || !data.image) {

                console.warn("Product missing name or image:", doc.id);

                return;

            }

            const price = Number(data.price);

            firebaseProducts.push({

                id: doc.id,

                name: data.name,

                image: data.image,

                bottlePrice: Number.isFinite(price) ? price : 0,

                descriptionEnglish: data.description || "",

                descriptionUrdu: data.descriptionUrdu || "",

                uploadTime: data.createdAt || null

            });

        });


        // SORT PRODUCTS

        firebaseProducts.sort(function(a, b) {

            const indexA = productOrder.indexOf(a.name);

            const indexB = productOrder.indexOf(b.name);

            const orderA = indexA === -1 ? 999 : indexA;

            const orderB = indexB === -1 ? 999 : indexB;


            if (orderA !== orderB) {

                return orderA - orderB;

            }


            // NEW PRODUCTS: OLDEST FIRST

            const timeA = a.uploadTime &&
                typeof a.uploadTime.toMillis === "function"
                ? a.uploadTime.toMillis()
                : 0;

            const timeB = b.uploadTime &&
                typeof b.uploadTime.toMillis === "function"
                ? b.uploadTime.toMillis()
                : 0;

            return timeA - timeB;

        });


        // ADD PRODUCTS TO GLOBAL ARRAY

        products.length = 0;

        firebaseProducts.forEach(function(product) {

            products.push(product);

        });


        // DISPLAY PRODUCTS

        renderProducts();


    } catch (error) {

        console.error("Product Loading Error:", error);

        productList.textContent =
            "Products could not be loaded. Please try again later.";

    }

}


// ========================================
// 5. DISPLAY PRODUCTS
// ========================================

function renderProducts() {

    if (!productList) return;

    productList.innerHTML = "";

    if (products.length === 0) {

        productList.textContent = "No products available.";

        return;

    }


    products.forEach(function(product, index) {

        const productCard = document.createElement("div");

        productCard.className = "product-card";

        productCard.dataset.index = index;


        const image = document.createElement("img");

        image.src = product.image;

        image.alt = product.name;

        image.loading = "lazy";


        const heading = document.createElement("h3");

        heading.textContent = product.name;


        const addButton = document.createElement("button");

        addButton.type = "button";

        addButton.className = "add-to-cart";

        addButton.dataset.index = index;

        addButton.textContent = "Add to Cart";


        const buyButton = document.createElement("button");

        buyButton.type = "button";

        buyButton.className = "buy-now";

        buyButton.dataset.index = index;

        buyButton.textContent = "Buy Now";


        productCard.appendChild(image);

        productCard.appendChild(heading);

        productCard.appendChild(addButton);

        productCard.appendChild(buyButton);

        productList.appendChild(productCard);

    });

    // JAMAN CIDER REMAINS INSIDE PRODUCT GRID

}


// ========================================
// 6. RENDER SHOPPING CART
// ========================================

function renderCart() {

    if (!cartItemsDisplay) return;

    cartCounterUpdate();

    cartItemsDisplay.innerHTML = "";


    if (cart.length === 0) {

        cartItemsDisplay.textContent = "Your cart is empty.";

        return;

    }


    cart.forEach(function(item, index) {

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";


        const productName = document.createElement("p");

        productName.textContent = item.name;


        const removeButton = document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-cart-item";

        removeButton.dataset.index = index;

        removeButton.textContent = "Remove";


        cartItem.appendChild(productName);

        cartItem.appendChild(removeButton);

        cartItemsDisplay.appendChild(cartItem);

    });

}


// ========================================
// 7. UPDATE CART COUNTER
// ========================================

function cartCounterUpdate() {

    if (!cartDisplay) return;

    cartDisplay.textContent = cart.length;

}


// ========================================
// 8. REMOVE PRODUCT FROM CART
// ========================================

function removeFromCart(index) {

    if (index < 0 || index >= cart.length) {
        return;
    }

    cart.splice(index, 1);

    renderCart();

    showCheckout();

}

// ========================================
 // FLYING PRODUCT IMAGE TO SHOPPING CART
 // ========================================

function flyProductToCart(productImage) {

    const cartButton = document.getElementById("cart-toggle");

    if (!productImage || !cartButton) return;

    // Accessibility: reduced motion setting
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        cartButton.classList.remove("cart-bounce");
        void cartButton.offsetWidth;
        cartButton.classList.add("cart-bounce");
        return;
    }

    const imageRect = productImage.getBoundingClientRect();
    const cartRect = cartButton.getBoundingClientRect();

    // Create temporary image copy
    const flyingImage = productImage.cloneNode(true);

    flyingImage.removeAttribute("id");

    flyingImage.style.position = "fixed";
    flyingImage.style.left = imageRect.left + "px";
    flyingImage.style.top = imageRect.top + "px";
    flyingImage.style.width = imageRect.width + "px";
    flyingImage.style.height = imageRect.height + "px";
    flyingImage.style.objectFit = "cover";
    flyingImage.style.borderRadius = "12px";
    flyingImage.style.zIndex = "99999";
    flyingImage.style.pointerEvents = "none";
    flyingImage.style.margin = "0";
    flyingImage.style.boxShadow = "0 8px 25px rgba(0,0,0,0.35)";

    document.body.appendChild(flyingImage);

    // Calculate cart position
    const moveX =
        (cartRect.left + cartRect.width / 2) -
        (imageRect.left + imageRect.width / 2);

    const moveY =
        (cartRect.top + cartRect.height / 2) -
        (imageRect.top + imageRect.height / 2);

    // Animate image towards cart
    const animation = flyingImage.animate(
        [
            {
                transform: "translate(0, 0) scale(1) rotate(0deg)",
                opacity: 1
            },
            {
                transform: `translate(${moveX}px, ${moveY}px) scale(0.15) rotate(15deg)`,
                opacity: 0.2
            }
        ],
        {
            duration: 850,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards"
        }
    );

    animation.onfinish = function() {
        flyingImage.remove();

        // Cart bounce effect
        cartButton.classList.remove("cart-bounce");

        void cartButton.offsetWidth;

        cartButton.classList.add("cart-bounce");
    };

    animation.oncancel = function() {
        flyingImage.remove();
    };

}
// ========================================
// 9. ALL PRODUCT BUTTONS
// ADD TO CART + BUY NOW
// ========================================

document.addEventListener("click", function(event) {

    const button = event.target.closest(".add-to-cart, .buy-now");

    if (!button) return;

    const index = Number(button.dataset.index);

    const product = products[index];

    if (!product) return;


    // ADD TO CART

    if (button.classList.contains("add-to-cart")) {
        const productCard =
        button.closest(".product-card");

        const productImage = productCard
        ? productCard.querySelector("img")
        : null;
        flyProductToCart(productImage)

        cart.push({

            id: product.id,

            name: product.name,

            image: product.image,

            bottlePrice: product.bottlePrice,

            bottles: 0

        });

        renderCart();

        alert("Product Added Successfully!");

    }


    // BUY NOW

    if (button.classList.contains("buy-now")) {

        const message = `I want to buy: ${product.name}`;

        const url =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        window.location.href = url;

    }

});


// ========================================
// 10. REMOVE BUTTON EVENT
// ========================================

if (cartItemsDisplay) {

    cartItemsDisplay.addEventListener("click", function(event) {

        const button = event.target.closest(".remove-cart-item");

        if (!button) return;

        const index = Number(button.dataset.index);

        removeFromCart(index);

    });

}


// ========================================
// 11. CONTACT FORM
// ========================================

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = contactForm.querySelector("input").value.trim();

        const message = contactForm.querySelector("textarea").value.trim();


        if (!name || !message) {

            alert("Please fill all contact information!");

            return;

        }


        const whatsappMessage =
            `Name: ${name}\nMessage: ${message}`;

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

        window.location.href = whatsappURL;

    });

}


// ========================================
// 12. CHECKOUT BUTTON
// ========================================

if (checkoutButton) {

    checkoutButton.addEventListener("click", function() {

        if (cart.length === 0) {

            alert("Your cart is empty!");

            return;

        }

        showCheckout();

    });

}


// ========================================
// 13. SHOW CHECKOUT
// ========================================

function showCheckout() {

    if (!checkoutArea) return;

    checkoutArea.innerHTML = "";


    if (cart.length === 0) {

        checkoutArea.textContent = "Your cart is empty.";

        return;

    }


    const heading = document.createElement("h2");

    heading.textContent = "Checkout";

    checkoutArea.appendChild(heading);


    let grandTotal = 0;


    cart.forEach(function(item, index) {

        const bottleTotal = item.bottles * item.bottlePrice;

        grandTotal += bottleTotal;


        const checkoutItem = document.createElement("div");

        checkoutItem.className = "checkout-item";


        checkoutItem.innerHTML = `

            <h3>${escapeHTML(item.name)}</h3>

            <p>Bottle Rs. ${item.bottlePrice}</p>

            <button
                type="button"
                data-index="${index}"
                data-change="-1"
                aria-label="Decrease bottle quantity"
            >−</button>

            <span>${item.bottles}</span>

            <button
                type="button"
                data-index="${index}"
                data-change="1"
                aria-label="Increase bottle quantity"
            >+</button>

            <h4>Product Total: Rs. ${bottleTotal}</h4>

        `;


        checkoutArea.appendChild(checkoutItem);

    });


    const totalHeading = document.createElement("h2");

    totalHeading.textContent = `Grand Total: Rs. ${grandTotal}`;

    checkoutArea.appendChild(totalHeading);


    // CUSTOMER INFORMATION FORM

    const customerForm = document.createElement("div");

    customerForm.className = "customer-form";


    customerForm.innerHTML = `

        <h2>Customer Information</h2>

        <input
            type="text"
            id="customer-name"
            placeholder="Full Name"
            aria-label="Full Name"
            required
        >

        <input
            type="tel"
            id="customer-phone"
            placeholder="Phone Number"
            aria-label="Phone Number"
            required
        >

        <textarea
            id="customer-address"
            placeholder="Complete Address"
            aria-label="Complete Address"
            required
        ></textarea>

        <button type="button" id="place-order">
            Place Order
        </button>

    `;


    checkoutArea.appendChild(customerForm);

}


// ========================================
// 14. BOTTLE QUANTITY PLUS / MINUS
// ========================================

if (checkoutArea) {

    checkoutArea.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-change]");

        if (!button) return;


        const index = Number(button.dataset.index);

        const change = Number(button.dataset.change);


        if (!cart[index]) return;


        cart[index].bottles = Math.max(

            0,

            cart[index].bottles + change

        );


        showCheckout();

    });

}
// ========================================
// 15. PLACE ORDER
// DIRECT WHATSAPP ORDER
// ========================================

if (checkoutArea) {

    checkoutArea.addEventListener("click", function(event) {

        const placeOrderButton = event.target.closest("#place-order");

        if (!placeOrderButton) return;

        if (isOrderSubmitting) return;


        const customerName =
            document.getElementById("customer-name").value.trim();

        const customerPhone =
            document.getElementById("customer-phone").value.trim();

        const customerAddress =
            document.getElementById("customer-address").value.trim();


        if (!customerName || !customerPhone || !customerAddress) {

            alert("Please fill all customer information!");

            return;

        }


        const selectedItems = cart.filter(function(item) {

            return item.bottles > 0;

        });


        if (selectedItems.length === 0) {

            alert("Please select at least one bottle!");

            return;

        }


        let grandTotal = 0;

        let orderMessage = "NEW ORDER\n\n";

        orderMessage += `Name: ${customerName}\n`;

        orderMessage += `Phone: ${customerPhone}\n`;

        orderMessage += `Address: ${customerAddress}\n\n`;

        orderMessage += "ORDER DETAILS:\n";


        selectedItems.forEach(function(item) {

            const bottleTotal = item.bottles * item.bottlePrice;

            grandTotal += bottleTotal;


            orderMessage += `\n${item.name}\n`;

            orderMessage += `Bottles: ${item.bottles}\n`;

            orderMessage += `Bottle Price: Rs. ${item.bottlePrice}\n`;

            orderMessage += `Total: Rs. ${bottleTotal}\n`;

        });


        orderMessage += `\nGRAND TOTAL: Rs. ${grandTotal}`;


        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderMessage)}`;


        isOrderSubmitting = true;

        placeOrderButton.disabled = true;

        placeOrderButton.textContent = "Opening WhatsApp...";


        // CLEAR CART

        cart = [];

        renderCart();

        checkoutArea.innerHTML = "";


        // OPEN WHATSAPP

        window.location.href = whatsappURL;

    });

}
// ========================================
// 16. PRODUCT DETAILS POPUP
// LOAD CUSTOMER REVIEWS
// ========================================

async function loadReviews(productName) {

    const reviewsContainer =
        document.getElementById("customer-reviews");

    if (!reviewsContainer) return;

    reviewsContainer.textContent = "Loading reviews...";


    try {

        const snapshot = await db.collection("reviews")
            .where("productName", "==", productName)
            .get();


        reviewsContainer.innerHTML = "";


        if (snapshot.empty) {

            reviewsContainer.textContent = "No reviews yet.";

            return;

        }


        snapshot.forEach(function(doc) {

            const review = doc.data();

            const reviewBox = document.createElement("div");

            reviewBox.className = "review-item";


            const customerName = document.createElement("h4");

            customerName.textContent = review.customerName || "Customer";


            const customerReview = document.createElement("p");

            customerReview.textContent = review.reviewText || "";


            reviewBox.appendChild(customerName);

            reviewBox.appendChild(customerReview);

            reviewsContainer.appendChild(reviewBox);

        });


    } catch (error) {

        console.error("Loading Reviews Error:", error);

        reviewsContainer.textContent = "Could not load reviews.";

    }

}


// ========================================
// 17. OPEN PRODUCT DETAILS
// ========================================

document.addEventListener("click", function(event) {

    const clickedElement = event.target;


    if (!clickedElement.matches(".product-card img, .product-card h3")) {
        return;
    }


    const productCard = clickedElement.closest(".product-card");

    if (!productCard) return;


    const productIndex = Number(productCard.dataset.index);

    const product = products[productIndex];

    if (!product) return;


    selectedProduct = product;


    document.getElementById("details-name").textContent =
        product.name;

    document.getElementById("details-price").textContent =
        "Bottle Price: Rs. " + product.bottlePrice;

    document.getElementById("details-image").src =
        product.image;

    document.getElementById("details-english").textContent =
        product.descriptionEnglish || "";

    document.getElementById("details-urdu").textContent =
        product.descriptionUrdu || "";


    document.getElementById("review-name").value = "";

    document.getElementById("review-text").value = "";


    loadReviews(product.name);

    productDetails.hidden = false;

});


// ========================================
// 18. CLOSE PRODUCT DETAILS
// ========================================

const closeDetailsButton =
    document.getElementById("close-details");


if (closeDetailsButton && productDetails) {

    closeDetailsButton.addEventListener("click", function() {

        productDetails.hidden = true;

    });


    // CLOSE WHEN CLICKING OUTSIDE

    productDetails.addEventListener("click", function(event) {

        if (event.target === productDetails) {

            productDetails.hidden = true;

        }

    });

}


// CLOSE WITH ESCAPE KEY

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape" && productDetails) {

        productDetails.hidden = true;

    }

});


// ========================================
// 19. SUBMIT CUSTOMER REVIEW
// ========================================

const submitReviewButton =
    document.getElementById("submit-review");


if (submitReviewButton) {

    submitReviewButton.addEventListener("click", async function() {

        const name =
            document.getElementById("review-name").value.trim();

        const review =
            document.getElementById("review-text").value.trim();


        if (!selectedProduct) {

            alert("Please select a product first!");

            return;

        }


        if (!name || !review) {

            alert("Please enter your name and review!");

            return;

        }


        try {

            await db.collection("reviews").add({

                customerName: name,

                reviewText: review,

                productName: selectedProduct.name,

                createdAt: firebase.firestore.FieldValue.serverTimestamp()

            });


            alert("Thank you! Your review has been submitted.");


            document.getElementById("review-name").value = "";

            document.getElementById("review-text").value = "";


            loadReviews(selectedProduct.name);


        } catch (error) {

            console.error("Review Save Error:", error);

            alert("Review could not be submitted. Please try again.");

        }

    });

}


// ========================================
// 20. SHOPPING CART OPEN / CLOSE
// ========================================

(() => {

    const cartToggleButton =
        document.getElementById("cart-toggle");

    const shoppingCartBox =
        document.getElementById("shopping-cart");


    if (!cartToggleButton || !shoppingCartBox) {
        return;
    }


    // OPEN / CLOSE CART BUTTON

    cartToggleButton.addEventListener("click", function(event) {

        event.stopPropagation();

        shoppingCartBox.hidden = !shoppingCartBox.hidden;

    });


    // CLOSE ONLY WHEN CLICKING OUTSIDE CART

    document.addEventListener("click", function(event) {

        const clickedInsideCart =
            event.composedPath().includes(shoppingCartBox);

        const clickedCartButton =
            event.composedPath().includes(cartToggleButton);


        if (!clickedInsideCart && !clickedCartButton) {

            shoppingCartBox.hidden = true;

        }

    });

})();


// ========================================
// 21. START WEBSITE
// ========================================

console.log("Standard Fruit Products JavaScript Loaded Successfully.");

loadAdminProducts();
// ========================================
// 22. PREMIUM RESPONSIVE MOBILE NAVIGATION
// ========================================

(() => {

    const menuToggle = document.getElementById("menu-toggle");
    const mainNav = document.getElementById("main-nav");

    if (!menuToggle || !mainNav) {
        console.warn("Mobile navigation elements not found.");
        return;
    }

    const nav = menuToggle.closest("nav");

    if (!nav) return;

    // OPEN / CLOSE MENU

    menuToggle.addEventListener("click", function(event) {

        event.stopPropagation();

        const isOpen = nav.classList.toggle("menu-open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });

    // CLOSE MENU AFTER CLICKING A NAVIGATION LINK

    mainNav.querySelectorAll("a").forEach(function(link) {

        link.addEventListener("click", function() {

            nav.classList.remove("menu-open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );

        });

    });

    // CLOSE MENU WHEN CLICKING OUTSIDE

    document.addEventListener("click", function(event) {

        if (!nav.contains(event.target)) {

            nav.classList.remove("menu-open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );

        }

    });

    // CLOSE MENU WITH ESCAPE KEY

    document.addEventListener("keydown", function(event) {

        if (event.key === "Escape") {

            nav.classList.remove("menu-open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );

        }

    });

})();