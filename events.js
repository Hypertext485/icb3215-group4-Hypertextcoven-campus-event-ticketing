
// LOAD CAMPUS EVENTS FROM JSON

const eventsContainer = document.getElementById("eventsContainer");
const eventSearch = document.getElementById("eventSearch");
const categoryFilter = document.getElementById("categoryFilter");
let allEvents = [];

// DISPLAY EVENTS FUNCTION

function displayEvents(events) {

    eventsContainer.innerHTML = "";

    if (events.length === 0) {
        eventsContainer.innerHTML = "<p>No events found.</p>";
        return;
    }

    events.forEach(event => {

        const eventCard = document.createElement("div");

        eventCard.classList.add("event-card");

        eventCard.innerHTML = `
        <img src="${event.image}" alt="${event.name}" class="event-image">
            <h3>${event.name}</h3>
            <p><strong>Category:</strong> ${event.category}</p>
            <p><strong>Date:</strong> ${event.date}</p>
            <p><strong>Time:</strong> ${event.time}</p>
            <p><strong>Venue:</strong> ${event.venue}</p>
            <p><strong>Ticket Price:</strong> KSh ${event.price}</p>
           <p><strong>Available Tickets:</strong> ${
    (JSON.parse(localStorage.getItem("eventInventory")) || {})[event.id]
    ?? event.availableTickets
}</p>
            <p>${event.description}</p>
        `;

        eventsContainer.appendChild(eventCard);

    });
}

// FETCH EVENT DATA

fetch("data/events.json")
    .then(response => {

        if (!response.ok) {
            throw new Error("Unable to load campus events.");
        }

        return response.json();

    })
    .then(events => {

        allEvents = events;

        displayEvents(allEvents);

    })
    .catch(error => {

        eventsContainer.innerHTML =
            "<p>Sorry, campus events could not be loaded.</p>";

        console.error(error);

    });


// SEARCH AND FILTER CAMPUS EVENTS

function applyFilters() {

    const searchTerm = eventSearch.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredEvents = allEvents.filter(event => {

        const matchesSearch =
            event.name.toLowerCase().includes(searchTerm) ||
            event.category.toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            event.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    displayEvents(filteredEvents);
}

eventSearch.addEventListener("input", applyFilters);

categoryFilter.addEventListener("change", applyFilters);
