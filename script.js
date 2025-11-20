document.addEventListener("DOMContentLoaded", function () {
  // ---------- SELECT ELEMENTS ----------
  const addToCartButtons = document.querySelectorAll(".add-to-cart-btn");
  const orderNowButtons = document.querySelectorAll(".order-now-btn");

  const cartItemsTbody = document.getElementById("cart-items");
  const cartTotalSpan = document.getElementById("cart-total");
  const clearCartBtn = document.getElementById("clear-cart");
  const placeOrderBtn = document.getElementById("place-order");

  const modal = document.getElementById("order-modal");
  const closeModalBtn = document.querySelector(".close-modal");
  const orderForm = document.getElementById("order-form");
  const orderItemInput = document.getElementById("order-item");
  const orderQtyInput = document.getElementById("order-qty");
  const customerNameInput = document.getElementById("customer-name");
  const customerPhoneInput = document.getElementById("customer-phone");
  const customerAddressInput = document.getElementById("customer-address");

  const popup = document.getElementById("order-popup");
  const popupMessage = document.getElementById("popup-message");

  // Category filter elements
  const foodTypeCards = document.querySelectorAll(".food-type");
  const menuCategories = document.querySelectorAll(".menu-category");

  // Cart data (in-memory)
  const cart = [];

  // Flag to know if we are ordering a single item or whole cart
  let isCartOrder = false;

  // ---------- HELPER FUNCTIONS ----------

  function showPopup(message) {
    popupMessage.textContent = message;
    popup.classList.remove("hidden");
    setTimeout(() => {
      popup.classList.add("hidden");
    }, 3000);
  }

  function renderCart() {
    cartItemsTbody.innerHTML = "";
    let total = 0;

    cart.forEach((item, index) => {
      const tr = document.createElement("tr");
      const subtotal = item.price * item.qty;
      total += subtotal;

      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${item.name}</td>
        <td>${item.qty}</td>
        <td>${item.price.toFixed(2)}</td>
        <td>${subtotal.toFixed(2)}</td>
        <td>
          <button class="qty-btn decrease-btn" data-index="${index}">-1</button>
          <button class="remove-btn" data-index="${index}">Remove</button>
        </td>
      `;

      cartItemsTbody.appendChild(tr);
    });

    cartTotalSpan.textContent = total.toFixed(2);

    // Remove entire item
    const removeButtons = document.querySelectorAll(".remove-btn");
    removeButtons.forEach((btn) => {
      btn.addEventListener("click", function () {
        const index = parseInt(this.getAttribute("data-index"), 10);
        const removedItem = cart[index];
        cart.splice(index, 1);
        renderCart();
        showPopup(`${removedItem.name} removed from cart.`);
      });
    });

    // Decrease quantity by 1
    const decreaseButtons = document.querySelectorAll(".decrease-btn");
    decreaseButtons.forEach((btn) => {
      btn.addEventListener("click", function () {
        const index = parseInt(this.getAttribute("data-index"), 10);
        const item = cart[index];
        if (!item) return;

        item.qty -= 1;
        if (item.qty <= 0) {
          cart.splice(index, 1);
          showPopup(`${item.name} removed from cart.`);
        } else {
          showPopup(`Reduced quantity of ${item.name} to ${item.qty}.`);
        }
        renderCart();
      });
    });
  }

  function openModalForItem(name, price) {
    isCartOrder = false; // single item mode
    orderItemInput.value = name;
    orderQtyInput.value = 1;
    customerNameInput.value = "";
    customerPhoneInput.value = "";
    customerAddressInput.value = "";
    modal.classList.remove("hidden");
  }

  function openModalForCart() {
    if (cart.length === 0) {
      showPopup("Your cart is empty.");
      return;
    }

    isCartOrder = true; // cart mode

    // Total quantity from all items
    let totalQty = 0;
    cart.forEach((item) => {
      totalQty += item.qty;
    });

    orderItemInput.value = `All cart items (${cart.length} items)`;
    orderQtyInput.value = totalQty;
    customerNameInput.value = "";
    customerPhoneInput.value = "";
    customerAddressInput.value = "";
    modal.classList.remove("hidden");
  }

  function closeModal() {
    modal.classList.add("hidden");
  }

  // ---------- ADD TO CART ----------

  addToCartButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const name = this.getAttribute("data-name");
      const price = parseFloat(this.getAttribute("data-price"));

      const existingItem = cart.find((item) => item.name === name);
      if (existingItem) {
        existingItem.qty += 1;
      } else {
        cart.push({ name, price, qty: 1 });
      }

      renderCart();
      showPopup(`${name} added to cart.`);
    });
  });

  // ---------- ORDER NOW (single item) ----------

  orderNowButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const name = this.getAttribute("data-name");
      const price = parseFloat(this.getAttribute("data-price"));
      openModalForItem(name, price);
    });
  });

  // ---------- PLACE ORDER FOR CART ----------

  if (placeOrderBtn) {
    placeOrderBtn.addEventListener("click", function () {
      openModalForCart();
    });
  }

  // Close modal on X click
  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
  }

  // Close modal on outside click
  window.addEventListener("click", function (e) {
    if (e.target === modal) {
      closeModal();
    }
  });

  // ---------- ORDER FORM SUBMIT ----------

  if (orderForm) {
    orderForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const itemName = orderItemInput.value.trim();
      const qty = parseInt(orderQtyInput.value, 10) || 1;
      const customerName = customerNameInput.value.trim();
      const phone = customerPhoneInput.value.trim();
      const address = customerAddressInput.value.trim();

      if (!customerName || !phone || !address) {
        showPopup("Please fill all the details.");
        return;
      }

      closeModal();

      if (isCartOrder) {
        // Order all items in cart
        if (cart.length === 0) {
          showPopup("Your cart is empty.");
          return;
        }

        let totalQty = 0;
        let totalAmount = 0;
        const parts = [];

        cart.forEach((item) => {
          totalQty += item.qty;
          const sub = item.qty * item.price;
          totalAmount += sub;
          parts.push(`${item.name} x ${item.qty}`);
        });

        const itemsList = parts.join(", ");

        showPopup(
          `Thank you, ${customerName}! Your order has been placed for ${totalQty} items (${itemsList}) totaling ₹${totalAmount.toFixed(
            2
          )}.`
        );

        // Clear cart after order
        cart.length = 0;
        renderCart();
        isCartOrder = false;
      } else {
        // Single item order
        showPopup(
          `Thank you, ${customerName}! Your order for ${qty} x ${itemName} has been received.`
        );
      }
    });
  }

  // ---------- CLEAR CART BUTTON ----------

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", function () {
      if (cart.length === 0) {
        showPopup("Cart is already empty.");
        return;
      }
      cart.length = 0; // clear array
      renderCart();
      showPopup("Cart cleared.");
    });
  }

  // ---------- SMOOTH SCROLL FOR NAV LINKS ----------

  const navLinks = document.querySelectorAll(".menu-items a[href^='#']");
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href").substring(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        const yOffset = -60; // account for fixed navbar
        const y =
          targetEl.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
      // Close mobile menu after click
      const menuToggle = document.getElementById("menu-toggle");
      if (menuToggle && menuToggle.checked) {
        menuToggle.checked = false;
      }
    });
  });

  // ---------- FILTER MENU BY TYPE OF FOOD ----------

  function filterMenu(category) {
    menuCategories.forEach((catDiv) => {
      const group = catDiv.getAttribute("data-category-group");
      if (category === group) {
        catDiv.style.display = "block";
      } else {
        catDiv.style.display = "none";
      }
    });

    // Scroll to food-menu
    const foodMenuSection = document.getElementById("food-menu");
    if (foodMenuSection) {
      const yOffset = -60;
      const y =
        foodMenuSection.getBoundingClientRect().top +
        window.pageYOffset +
        yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  foodTypeCards.forEach((card) => {
    card.addEventListener("click", function () {
      const cat = this.getAttribute("data-filter");
      filterMenu(cat);
    });
  });

  // Initial render of cart (empty)
  renderCart();
});
