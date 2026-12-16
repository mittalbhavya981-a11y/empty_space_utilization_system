const spaces = [
  { id: 1, name: "Shop Basement", location: "Panipat", area: 300, type: "Storage", price: 2500, unit: "per month", icon: "📦", saved: true, booked: false },
  { id: 2, name: "Rooftop Area", location: "Mullana", area: 500, type: "Rooftop", price: 800, unit: "per day", icon: "🌿", saved: false, booked: false },
  { id: 3, name: "Storage Room", location: "Ambala", area: 200, type: "Storage", price: 3000, unit: "per month", icon: "📦", saved: false, booked: true },
  { id: 4, name: "Parking Space", location: "Chandigarh", area: 150, type: "Parking", price: 500, unit: "per day", icon: "🚗", saved: false, booked: false }
];

const cards = document.getElementById("spaceCards");
const search = document.getElementById("search");
const typeFilter = document.getElementById("typeFilter");
const sortFilter = document.getElementById("sortFilter");
const savedOnly = document.getElementById("savedOnly");
let showSaved = false;
let selectedSpace = null;

function renderSpaces() {
  let visible = spaces.filter(space => {
    const text = (space.name + " " + space.location).toLowerCase();
    return text.includes(search.value.toLowerCase()) &&
      (typeFilter.value === "all" || space.type === typeFilter.value) &&
      (!showSaved || space.saved);
  });

  if (sortFilter.value === "low") visible.sort((a,b) => a.price - b.price);
  if (sortFilter.value === "high") visible.sort((a,b) => b.price - a.price);

  cards.innerHTML = "";
  if (!visible.length) {
    cards.innerHTML = '<p class="empty">No spaces found. Try changing your search or filters.</p>';
    return;
  }

  visible.forEach(space => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-art" aria-hidden="true">${space.icon}</div>
      <div class="card-content">
        <h2>${space.name}</h2>
        <p class="meta">${space.location}, ${space.area} sq ft, ${space.type}</p>
        <p class="price">Rs. ${space.price} <small>${space.unit}</small></p>
        <div class="card-actions">
          <button class="primary" data-book="${space.id}">Book</button>
          <button class="saved ${space.saved ? "active" : ""}" data-save="${space.id}">${space.saved ? "♥ Saved" : "♡ Save"}</button>
        </div>
      </div>`;
    cards.appendChild(card);
  });
}

function openBooking(spaceId) {
  selectedSpace = spaces.find(space => space.id === spaceId);
  document.getElementById("modalTitle").textContent = "Book " + selectedSpace.name;
  const today = new Date().toISOString().slice(0, 10);
  document.getElementById("fromDate").value = today;
  document.getElementById("toDate").value = today;
  document.getElementById("fromDate").min = today;
  document.getElementById("toDate").min = today;
  document.getElementById("bookingMessage").textContent =
    selectedSpace.booked ? "Already booked for these dates. Pick other dates." : "Choose your booking dates.";
  document.getElementById("bookingOverlay").classList.add("show");
}

cards.addEventListener("click", event => {
  const bookId = event.target.dataset.book;
  const saveId = event.target.dataset.save;
  if (bookId) openBooking(Number(bookId));
  if (saveId) {
    const space = spaces.find(item => item.id === Number(saveId));
    space.saved = !space.saved;
    renderSpaces();
  }
});

["input", "change"].forEach(eventName => {
  search.addEventListener(eventName, renderSpaces);
  typeFilter.addEventListener(eventName, renderSpaces);
  sortFilter.addEventListener(eventName, renderSpaces);
});
savedOnly.addEventListener("click", () => {
  showSaved = !showSaved;
  savedOnly.textContent = showSaved ? "♥ Showing saved" : "♡ Saved only";
  renderSpaces();
});

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("bookingOverlay").classList.remove("show");
});
document.getElementById("bookingOverlay").addEventListener("click", event => {
  if (event.target.id === "bookingOverlay") event.currentTarget.classList.remove("show");
});
document.getElementById("confirmBooking").addEventListener("click", () => {
  const from = document.getElementById("fromDate").value;
  const to = document.getElementById("toDate").value;
  const message = document.getElementById("bookingMessage");

  if (!from || !to || to < from) {
    message.textContent = "Please select a valid date range.";
    return;
  }
  if (selectedSpace.booked) {
    message.textContent = "Already booked for these dates. Pick other dates.";
    return;
  }

  selectedSpace.booked = true;
  document.getElementById("bookingOverlay").classList.remove("show");
  document.getElementById("bookingCount").textContent =
    Number(document.getElementById("bookingCount").textContent) + 1;
  document.getElementById("freeCount").textContent =
    Math.max(0, Number(document.getElementById("freeCount").textContent) - 1);
  document.getElementById("usageCount").textContent =
    Math.round((Number(document.getElementById("bookingCount").textContent) / spaces.length) * 100) + "%";
  const toast = document.getElementById("toast");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
});

document.getElementById("themeToggle").addEventListener("click", event => {
  document.body.classList.toggle("light");
  event.currentTarget.textContent = document.body.classList.contains("light") ? "Dark mode" : "Light mode";
});
// document.getElementById("listSpace").addEventListener("click", () => {
//   alert("Space listing form can be connected here.");
// });


// Open the listing form
const listingOverlay = document.getElementById("listingOverlay");
const listingForm = document.getElementById("listingForm");

document.getElementById("listSpace").addEventListener("click", () => {
  listingForm.reset();

  document.getElementById("listingMessage").textContent =
    "Fill every field with a value above zero.";

  listingOverlay.classList.add("show");
});

// Close the listing form
document.getElementById("closeListing").addEventListener("click", () => {
  listingOverlay.classList.remove("show");
});

// Close popup when clicking outside
listingOverlay.addEventListener("click", event => {
  if (event.target === listingOverlay) {
    listingOverlay.classList.remove("show");
  }
});

// Publish new space
listingForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("spaceName").value.trim();
  const location = document.getElementById("spaceLocation").value.trim();
  const type = document.getElementById("spaceType").value;
  const area = Number(document.getElementById("spaceArea").value);
  const price = Number(document.getElementById("spacePrice").value);
  const unit = document.getElementById("priceUnit").value;

  const message = document.getElementById("listingMessage");

  // Validate form
  if (!name || !location || area <= 0 || price <= 0) {
    message.textContent =
      "Please fill every field with a value above zero.";
    return;
  }

  // Set icon according to space type
  let icon = "📦";

  if (type === "Rooftop") {
    icon = "🌿";
  }

  if (type === "Parking") {
    icon = "🚗";
  }

  // Create new space
  const newSpace = {
    id: Date.now(),
    name: name,
    location: location,
    area: area,
    type: type,
    price: price,
    unit: unit,
    icon: icon,
    saved: false,
    booked: false
  };

  // Add space to the list
  spaces.unshift(newSpace);

  // Update total spaces
  document.getElementById("totalCount").textContent = spaces.length;

  // Update free spaces
  document.getElementById("freeCount").textContent =
    Number(document.getElementById("freeCount").textContent) + 1;

  // Reset filters to show new listing
  search.value = "";
  typeFilter.value = "all";
  sortFilter.value = "newest";
  showSaved = false;
  savedOnly.textContent = "♡ Saved only";

  // Display new space card
  renderSpaces();

  // Close form
  listingOverlay.classList.remove("show");
  listingForm.reset();

  // Show success message
  const toast = document.getElementById("toast");

  toast.textContent = "Your space has been published!";
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
    toast.textContent = "Booking confirmed";
  }, 2200);
});


renderSpaces();
