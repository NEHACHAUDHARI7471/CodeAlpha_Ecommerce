let cart = JSON.parse(localStorage.getItem("myCart")) || [];

// ADD TO CART
function addToCart(name, price) {
    cart.push({
        productName: name,
        productPrice: price
    });

    localStorage.setItem("myCart", JSON.stringify(cart));
    updateCartCount();

    alert(name + " added to cart!");
}

// CART COUNT
function updateCartCount() {
    let count = document.getElementById("cart-count");

    if (count) {
        count.innerText = cart.length;
    }
}

// DISPLAY CART
function displayCart() {
    let cartItems = document.getElementById("cart-items");

    if (!cartItems) return;

    let total = 0;
    cartItems.innerHTML = "";

    cart.forEach(function(item, index) {
        cartItems.innerHTML += `
            <div class="product-card">
                <h3>${item.productName}</h3>
                <p>Price: ₹${item.productPrice}</p>
                <button onclick="removeProduct(${index})">Remove</button>
            </div>
        `;

        total += Number(item.productPrice);
    });

    let totalPrice = document.getElementById("total-price");

    if (totalPrice) {
        totalPrice.innerText = "Total: ₹" + total;
    }
}

// REMOVE PRODUCT
function removeProduct(index) {
    cart.splice(index, 1);

    localStorage.setItem("myCart", JSON.stringify(cart));

    displayCart();
    updateCartCount();
}

// CLEAR CART
function clearCart() {
    cart = [];

    localStorage.removeItem("myCart");

    displayCart();
    updateCartCount();
}

// LOAD PRODUCTS FROM DJANGO
async function loadProducts() {
    let productList = document.getElementById("product-list");

    if (!productList) return;

    try {
        let response = await fetch("http://127.0.0.1:8000/api/products/");

        if (!response.ok) {
            throw new Error("Products load failed");
        }

        let products = await response.json();

        productList.innerHTML = "";

        if (products.length === 0) {
            productList.innerHTML = "No Products Available";
            return;
        }

        products.forEach(function(product) {

            let image = "";

            if (product.name.toLowerCase().includes("mobile")) {
                image = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400";
            }
            else if (product.name.toLowerCase().includes("headphone")) {
                image = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400";
            }
            else if (product.name.toLowerCase().includes("watch")) {
                image = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400";
            }

            productList.innerHTML += `
                <div class="product-card">

                    <img src="${image}"
                    alt="${product.name}"
                    style="width:100%; height:180px; object-fit:contain;"
                    onerror="this.style.display='none';">

                    <h3>${product.name}</h3>

                    <p>Price: ₹${product.price}</p>

                    <p>${product.description}</p>

                    <button onclick="addToCart('${product.name}', ${product.price})">
                        Add to Cart
                    </button>

                </div>
            `;
        });

    } catch (error) {
        productList.innerHTML = "Products load nahi hue. Backend check karein.";
        console.log("Product Error:", error);
    }
}

// CHECKOUT
let checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        let customer = {
            name: document.getElementById("customer-name").value,
            email: document.getElementById("customer-email").value,
            phone: document.getElementById("customer-phone").value,
            address: document.getElementById("customer-address").value,
            total: cart.reduce((sum, item) => sum + Number(item.productPrice), 0),
            products: cart
        };

        try {

            let response = await fetch("http://127.0.0.1:8000/api/orders/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(customer)
            });

            let result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Order failed");
            }

            alert("Order placed successfully! Order ID: " + result.order_id);

            cart = [];

            localStorage.removeItem("myCart");

            window.location.href = "index.html";

        } catch (error) {
            alert("Error: " + error.message);
        }

    });
}

// USER REGISTRATION
let registerForm = document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        let username = document.getElementById("register-username").value;
        let email = document.getElementById("register-email").value;
        let password = document.getElementById("register-password").value;
        let confirmPassword = document.getElementById("confirm-password").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {

            let response = await fetch("http://127.0.0.1:8000/api/register/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                })
            });

            let result = await response.json();

            if (!response.ok) {
                throw new Error(result.error);
            }

            alert("Registration Successful!");

            window.location.href = "login.html";

        } catch (error) {
            alert("Registration Error: " + error.message);
        }

    });
}

// USER LOGIN
let loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        let username = document.getElementById("login-username").value;
        let password = document.getElementById("login-password").value;

        try {

            let response = await fetch("http://127.0.0.1:8000/api/login/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            let result = await response.json();

            if (!response.ok) {
                throw new Error(result.error);
            }

            alert("Login Successful! Welcome " + result.username);

            window.location.href = "index.html";

        } catch (error) {
            alert("Login Error: " + error.message);
        }

    });
}

// USER LOGOUT
let logoutButton = document.getElementById("logout-btn");

if (logoutButton) {

    logoutButton.addEventListener("click", async function(event) {

        event.preventDefault();

        try {

            let response = await fetch("http://127.0.0.1:8000/api/logout/", {
                method: "POST"
            });

            let result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Logout failed");
            }

            alert("Logout Successful!");

            window.location.href = "login.html";

        } catch (error) {
            alert("Logout Error: " + error.message);
        }

    });
}

// RUN FUNCTIONS
updateCartCount();
displayCart();
loadProducts();