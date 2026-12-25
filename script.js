
// ======================================
// AUTODRIVE - CAR MARKETPLACE
// ======================================

// DEFAULT CARS

const defaultCars = [
    {
        id: 1,
        name: "BMW 320d",
        brand: "BMW",
        year: 2020,
        price: 22000,
        fuel: "Diesel",
        mileage: "85000 km",
        image: "assets/images/bmw.jpg"
    },
    {
        id: 2,
        name: "Mercedes C220",
        brand: "Mercedes",
        year: 2019,
        price: 25000,
        fuel: "Diesel",
        mileage: "90000 km",
        image: "assets/images/mercedes.jpg"
    },
    {
        id: 3,
        name: "Volkswagen Golf 8",
        brand: "Volkswagen",
        year: 2021,
        price: 20000,
        fuel: "Diesel",
        mileage: "65000 km",
        image: "assets/images/golf.jpg"
    },
    {
        id: 4,
        name: "Audi A4",
        brand: "Audi",
        year: 2020,
        price: 23000,
        fuel: "Diesel",
        mileage: "75000 km",
        image: "assets/images/audi.jpg"
    },
    {
        id: 5,
        name: "Toyota Corolla",
        brand: "Toyota",
        year: 2022,
        price: 24000,
        fuel: "Hybrid",
        mileage: "40000 km",
        image: "assets/images/toyota.jpg"
    },
    {
        id: 6,
        name: "Porsche Cayenne",
        brand: "Porsche",
        year: 2021,
        price: 45000,
        fuel: "Diesel",
        mileage: "60000 km",
        image: "assets/images/porsche.jpg"
    }
];

// ======================================
// LOCAL STORAGE
// ======================================

function loadData(key, fallback) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return saved ?? fallback;
    } catch {
        return fallback;
    }
}

let savedCars = loadData("autodriveCars", []);

let cars = [
    ...defaultCars.map(defaultCar => {
        const savedCar = savedCars.find(
            car => car.id === defaultCar.id
        );

        return {
            ...defaultCar,
            ...(savedCar || {}),
            image: defaultCar.image
        };
    }),

    ...savedCars.filter(car =>
        !defaultCars.some(defaultCar => defaultCar.id === car.id)
    )
];

let favorites = loadData("autodriveFavorites", []);
let history = loadData("autodriveHistory", []);

function saveData() {
    localStorage.setItem("autodriveCars", JSON.stringify(cars));
    localStorage.setItem("autodriveFavorites", JSON.stringify(favorites));
    localStorage.setItem("autodriveHistory", JSON.stringify(history));
}

// ======================================
// ELEMENTS
// ======================================

const carsContainer = document.getElementById("carsContainer");
const favoritesContainer = document.getElementById("favoritesContainer");
const historyContainer = document.getElementById("historyContainer");

const searchInput = document.getElementById("searchInput");
const brandFilter = document.getElementById("brandFilter");
const sortFilter = document.getElementById("sortFilter");

const sellForm = document.getElementById("sellForm");

const carModal = document.getElementById("carModal");
const modalContent = document.getElementById("modalContent");
const closeModal = document.getElementById("closeModal");

// ======================================
// CREATE CAR CARD
// ======================================

function createCard(car) {
    const card = document.createElement("div");
    card.className = "car-card";

    const isFavorite = favorites.includes(car.id);

    const image = document.createElement("img");
    image.src = car.image;
    image.alt = car.name;

    image.onerror = function () {
        this.alt = "Image not found";
        this.style.objectFit = "contain";
    };

    const info = document.createElement("div");
    info.className = "car-info";

    const name = document.createElement("h3");
    name.textContent = car.name;

    const year = document.createElement("p");
    year.textContent = "Year: " + car.year;

    const fuel = document.createElement("p");
    fuel.textContent = "Fuel: " + car.fuel;

    const mileage = document.createElement("p");
    mileage.textContent = "Mileage: " + car.mileage;

    const price = document.createElement("div");
    price.className = "car-price";
    price.textContent = Number(car.price).toLocaleString("en-US") + " €";

    const buttons = document.createElement("div");
    buttons.className = "card-buttons";

    const detailsButton = document.createElement("button");
    detailsButton.textContent = "Details";
    detailsButton.addEventListener("click", () => {
        showDetails(car.id);
    });

    const favoriteButton = document.createElement("button");
    favoriteButton.className = "favorite-btn";
    favoriteButton.textContent = isFavorite ? "♥ Favorite" : "♡ Favorite";

    favoriteButton.addEventListener("click", () => {
        toggleFavorite(car.id);
    });

    buttons.append(detailsButton, favoriteButton);

    info.append(name, year, fuel, mileage, price, buttons);
    card.append(image, info);

    return card;
}

// ======================================
// DISPLAY CARS
// ======================================

function displayCars(list = cars) {
    carsContainer.innerHTML = "";

    if (list.length === 0) {
        carsContainer.innerHTML = "<p>No cars found.</p>";
        return;
    }

    list.forEach(car => {
        carsContainer.appendChild(createCard(car));
    });
}

// ======================================
// SEARCH AND FILTER
// ======================================

function filterCars() {
    const search = searchInput.value.toLowerCase();
    const brand = brandFilter.value;
    const sort = sortFilter.value;

    let filtered = cars.filter(car => {
        const matchesSearch =
            car.name.toLowerCase().includes(search) ||
            car.brand.toLowerCase().includes(search);

        const matchesBrand =
            brand === "all" || car.brand === brand;

        return matchesSearch && matchesBrand;
    });

    if (sort === "low") {
        filtered.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
        filtered.sort((a, b) => b.price - a.price);
    }

    if (sort === "new") {
        filtered.sort((a, b) => b.year - a.year);
    }

    displayCars(filtered);
}

searchInput.addEventListener("input", filterCars);
brandFilter.addEventListener("change", filterCars);
sortFilter.addEventListener("change", filterCars);

// ======================================
// FAVORITES
// ======================================

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(carId => carId !== id);
    } else {
        favorites.push(id);
    }

    saveData();
    displayCars();
    displayFavorites();
}

function displayFavorites() {
    favoritesContainer.innerHTML = "";

    const favoriteCars = cars.filter(car =>
        favorites.includes(car.id)
    );

    if (favoriteCars.length === 0) {
        favoritesContainer.innerHTML =
            "<p>You have no favorite cars yet.</p>";
        return;
    }

    favoriteCars.forEach(car => {
        favoritesContainer.appendChild(createCard(car));
    });
}

// ======================================
// CAR DETAILS
// ======================================

function showDetails(id) {
    const car = cars.find(item => item.id === id);

    if (!car) return;

    history = [
        id,
        ...history.filter(carId => carId !== id)
    ].slice(0, 6);

    saveData();
    displayHistory();

    modalContent.innerHTML = `
        <img src="${car.image}" alt="Car">
        <h2>${car.name}</h2>
        <p><strong>Brand:</strong> ${car.brand}</p>
        <p><strong>Year:</strong> ${car.year}</p>
        <p><strong>Fuel:</strong> ${car.fuel}</p>
        <p><strong>Mileage:</strong> ${car.mileage}</p>
        <p class="car-price">${Number(car.price).toLocaleString("en-US")} €</p>
    `;

    carModal.style.display = "flex";
}

closeModal.addEventListener("click", () => {
    carModal.style.display = "none";
});

carModal.addEventListener("click", event => {
    if (event.target === carModal) {
        carModal.style.display = "none";
    }
});

// ======================================
// RECENT HISTORY
// ======================================

function displayHistory() {
    historyContainer.innerHTML = "";

    const recentCars = history
        .map(id => cars.find(car => car.id === id))
        .filter(Boolean);

    if (recentCars.length === 0) {
        historyContainer.innerHTML =
            "<p>No recently viewed cars.</p>";
        return;
    }

    recentCars.forEach(car => {
        historyContainer.appendChild(createCard(car));
    });
}

// ======================================
// ADD NEW CAR
// ======================================

sellForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("carName").value.trim();
    const brand = document.getElementById("carBrand").value.trim();
    const year = Number(document.getElementById("carYear").value);
    const price = Number(document.getElementById("carPrice").value);
    const fuel = document.getElementById("carFuel").value.trim();
    const mileage = document.getElementById("carMileage").value.trim();
    const imageFile = document.getElementById("carImage").files[0];

    if (!imageFile || !imageFile.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    if (imageFile.size > 2 * 1024 * 1024) {
        alert("Image must be smaller than 2 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        const newCar = {
            id: Date.now(),
            name,
            brand,
            year,
            price,
            fuel,
            mileage,
            image: reader.result
        };

        cars.push(newCar);

        saveData();

        displayCars();
        displayFavorites();

        sellForm.reset();

        alert("Your car was added successfully!");
    };

    reader.onerror = function () {
        alert("Could not read the selected image.");
    };

    reader.readAsDataURL(imageFile);
});

// ======================================
// INITIALIZE PROJECT
// ======================================

saveData();
displayCars();
displayFavorites();
displayHistory();
