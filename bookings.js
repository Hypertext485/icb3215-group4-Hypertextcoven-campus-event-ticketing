
// LOAD EVENTS INTO THE BOOKING FORM

const selectedEvent = document.getElementById("selectedEvent");
const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");

let availableEvents = [];

fetch("data/events.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Unable to load events.");
        }
        return response.json();
    })
    .then(events => {
        availableEvents = events;

        events.forEach(event => {
            const option = document.createElement("option");
            option.value = event.id;
            option.textContent = event.name;
            selectedEvent.appendChild(option);
        });
    })
    .catch(error => {
        console.error("Error loading events:", error);
        selectedEvent.innerHTML =
            '<option value="">Unable to load events</option>';
    });


// BOOKING FORM VALIDATION AND PROCESSING

bookingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const email = document.getElementById("studentEmail").value.trim();
    const eventId = selectedEvent.value;
    const quantity = Number(
        document.getElementById("ticketQuantity").value
    );

    if (!name || !email || !eventId) {
        alert("Please fill in all required fields.");
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        alert("Please enter a valid number of tickets.");
        return;
    }

    const eventDetails = availableEvents.find(
        item => item.id === Number(eventId)
    );

    if (!eventDetails) {
        alert("Please select a valid event.");
        return;
    }

    // CHECK TICKET AVAILABILITY

    const inventory = JSON.parse(
        localStorage.getItem("eventInventory")
    ) || {};

    const remainingTickets =
        inventory[eventId] ?? eventDetails.availableTickets;

    if (quantity > remainingTickets) {
        alert(
            "Sorry! Only " + remainingTickets +
            " tickets are available for this event."
        );
        return;
    }

    // UPDATE REMAINING TICKETS

    inventory[eventId] = remainingTickets - quantity;

    localStorage.setItem(
        "eventInventory",
        JSON.stringify(inventory)
    );

    // GENERATE BOOKING REFERENCE

    const bookingReference =
        "HTC-" + Date.now().toString().slice(-8);

    // CREATE BOOKING RECORD

    const booking = {
        reference: bookingReference,
        name: name,
        email: email,
        event: eventDetails.name,
        quantity: quantity,
        dateBooked: new Date().toLocaleString()
    };

    // SAVE BOOKING

    const savedBookings = JSON.parse(
        localStorage.getItem("campusBookings")
    ) || [];

    savedBookings.push(booking);

    localStorage.setItem(
        "campusBookings",
        JSON.stringify(savedBookings)
    );

    // DISPLAY CONFIRMATION

    bookingMessage.textContent =
        "Booking successful! Your reference is: " +
        bookingReference;

    bookingForm.reset();

});

 // DISPLAY SAVED BOOKINGS

const bookingsContainer =
    document.getElementById("bookingsContainer");

function displaySavedBookings() {

    const savedBookings = JSON.parse(
        localStorage.getItem("campusBookings")
    ) || [];

    bookingsContainer.innerHTML = "";

    if (savedBookings.length === 0) {
        bookingsContainer.innerHTML =
            "<p>You have no bookings yet.</p>";
        return;
    }

    savedBookings.forEach(booking => {

        const bookingCard = document.createElement("div");

        bookingCard.classList.add("event-card");

        bookingCard.innerHTML = `
            <h3>${booking.event}</h3>
            <p><strong>Booking Reference:</strong> ${booking.reference}</p>
            <p><strong>Student Name:</strong> ${booking.name}</p>
            <p><strong>Email:</strong> ${booking.email}</p>
            <p><strong>Number of Tickets:</strong> ${booking.quantity}</p>
            <p><strong>Date Booked:</strong> ${booking.dateBooked}</p>
        `;

        bookingsContainer.appendChild(bookingCard);

    });
}

displaySavedBookings();
