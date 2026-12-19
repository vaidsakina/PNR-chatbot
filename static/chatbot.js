const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcomeSection");
const chatContent = document.getElementById("chatContent");
const sendBtn = document.getElementById("sendBtn");

let chatHistory = [];

// --------------------------------------------------
// SAMPLE DEMONSTRATION DATA
// --------------------------------------------------

const rooms = [
    {
        name: "Hall Booking",
        icon: "fa-building",
        price: 5000,
        unit: "per day",
        capacity: "200 people",
        facilities: "Seating, lighting and basic sound system",
        availability: "Available"
    },
    {
        name: "Conference Booking",
        icon: "fa-handshake",
        price: 2500,
        unit: "per session",
        capacity: "30 people",
        facilities: "Conference table, projector and Wi-Fi",
        availability: "Available"
    },
    {
        name: "Auditorium Booking",
        icon: "fa-landmark",
        price: 8000,
        unit: "per day",
        capacity: "500 people",
        facilities: "Stage, seating and sound system",
        availability: "Limited slots"
    },
    {
        name: "Dining Hall Booking",
        icon: "fa-utensils",
        price: 3500,
        unit: "per session",
        capacity: "150 people",
        facilities: "Dining tables and seating",
        availability: "Available"
    }
];

const doctors = [
    {
        name: "Dr. Aditi Shah",
        specialty: "General Physician",
        timing: "10:00 AM - 1:00 PM"
    },
    {
        name: "Dr. Rahul Mehta",
        specialty: "Neurologist",
        timing: "2:00 PM - 5:00 PM"
    },
    {
        name: "Dr. Neha Patel",
        specialty: "Pediatrician",
        timing: "11:00 AM - 2:00 PM"
    }
];

const academicInfo = {
    doctor: {
        title: "Doctor Information",
        description: "Explore professional and academic information related to doctors.",
        details: [
            "Doctor profiles and qualifications",
            "Professional specializations",
            "Clinical and professional experience",
            "Consultation-related information"
        ]
    },

    beneficiary: {
        title: "Beneficiary Information",
        description: "Learn about beneficiary support and available assistance.",
        details: [
            "Beneficiary registration information",
            "Support and rehabilitation services",
            "Eligibility information",
            "Available assistance programmes"
        ]
    },

    classes: {
        title: "Classes Information",
        description: "Explore educational and learning activities.",
        details: [
            "Class and learning programmes",
            "Learning schedules",
            "Educational activities",
            "Student progress and development"
        ]
    },

    education: {
        title: "Education Information",
        description: "Explore educational opportunities and programmes.",
        details: [
            "Educational programmes",
            "Courses and training",
            "Learning facilities",
            "Admission-related information"
        ]
    }
};


// --------------------------------------------------
// GENERAL GEMINI CHAT
// --------------------------------------------------

async function sendMessage() {

    const message = input.value.trim();

    if (!message || sendBtn.disabled) return;

    welcome.style.display = "none";

    addMessage(message, "user");

    input.value = "";
    input.style.height = "auto";

    sendBtn.disabled = true;
    showTyping();

    try {

        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message,
                history: chatHistory
            })
        });

        const data = await response.json();

        removeTyping();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Request failed");
        }

        addMessage(data.reply, "bot");

        chatHistory.push({
            role: "user",
            text: message
        });

        chatHistory.push({
            role: "model",
            text: data.reply
        });

        chatHistory = chatHistory.slice(-10);

    } catch (error) {

        removeTyping();

        addMessage(
            "Sorry, I couldn't connect to the assistant. Please try again.",
            "bot"
        );

        console.error("Chat error:", error);

    } finally {

        sendBtn.disabled = false;
        input.focus();

    }
}


// --------------------------------------------------
// MESSAGE DISPLAY
// --------------------------------------------------

function addMessage(text, sender) {

    const row = document.createElement("div");
    row.className = `message-row ${sender}`;

    const avatar = document.createElement("div");
    avatar.className = "avatar";

    const avatarIcon = document.createElement("i");

    avatarIcon.className = sender === "user"
        ? "fa-solid fa-user"
        : "fa-solid fa-robot";

    avatar.appendChild(avatarIcon);

    const content = document.createElement("div");
    content.className = "message-content";

    const name = document.createElement("div");
    name.className = "message-name";

    name.textContent = sender === "user"
        ? "You"
        : "PNR Assistant";

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;

    content.appendChild(name);
    content.appendChild(bubble);

    row.appendChild(avatar);
    row.appendChild(content);

    messages.appendChild(row);

    scrollToBottom();
}


// Used only for locally generated workflow templates.
// Do not put user-provided text directly into this HTML.
function addWorkflow(html) {

    welcome.style.display = "none";

    const row = document.createElement("div");
    row.className = "message-row";

    const avatar = document.createElement("div");
    avatar.className = "avatar";

    avatar.innerHTML = '<i class="fa-solid fa-robot"></i>';

    const content = document.createElement("div");
    content.className = "message-content";

    const name = document.createElement("div");
    name.className = "message-name";
    name.textContent = "PNR Assistant";

    const bubble = document.createElement("div");
    bubble.className = "bubble";

    bubble.innerHTML = html;

    content.appendChild(name);
    content.appendChild(bubble);

    row.appendChild(avatar);
    row.appendChild(content);

    messages.appendChild(row);

    scrollToBottom();

    return bubble;
}


function scrollToBottom() {
    chatContent.scrollTop = chatContent.scrollHeight;
}


// --------------------------------------------------
// WORKFLOW MAIN MENU
// --------------------------------------------------

function openWorkflow(type) {

    welcome.style.display = "none";

    if (type === "rooms") {
        showRoomMenu();
    }

    if (type === "doctors") {
        showDoctorMenu();
    }

    if (type === "academic") {
        showAcademicMenu();
    }
}


// --------------------------------------------------
// ROOM BOOKING
// --------------------------------------------------

function showRoomMenu() {

    const html = `
        <div class="workflow-card">

            <div class="workflow-title">Room Booking</div>

            <div class="workflow-description">
                Choose the facility you would like to book.
            </div>

            <div class="workflow-options">

                ${rooms.map((room, index) => `
                    <button class="workflow-option"
                        onclick="showRoomDetails(${index})">

                        <i class="fa-solid ${room.icon}"></i>

                        <strong>${room.name}</strong>

                        <small>View price and details</small>

                    </button>
                `).join("")}

            </div>

            <div class="workflow-notice">
                Demonstration data: prices and availability are illustrative,
                not confirmed PNR Society rates.
            </div>

        </div>
    `;

    addWorkflow(html);
}


function showRoomDetails(index) {

    const room = rooms[index];

    if (!room) return;

    addWorkflow(`
        <div class="workflow-card">

            <div class="workflow-title">${room.name}</div>

            <div class="workflow-description">
                Here are the sample facility details.
            </div>

            <div class="workflow-detail">

                <div class="workflow-detail-row">
                    <span>Rental price</span>
                    <strong class="workflow-price">
                        ₹${room.price.toLocaleString("en-IN")} ${room.unit}
                    </strong>
                </div>

                <div class="workflow-detail-row">
                    <span>Capacity</span>
                    <strong>${room.capacity}</strong>
                </div>

                <div class="workflow-detail-row">
                    <span>Availability</span>
                    <strong>${room.availability}</strong>
                </div>

                <div class="workflow-detail-row">
                    <span>Facilities</span>
                    <strong>${room.facilities}</strong>
                </div>

            </div>

            <div class="workflow-notice">
                Sample pricing and availability for demonstration only.
                Actual booking requires confirmation.
            </div>

            <button class="workflow-button"
                onclick="showRoomForm(${index})">
                Request Booking
            </button>

            <button class="workflow-secondary"
                onclick="showRoomMenu()">
                Back to booking categories
            </button>

        </div>
    `);
}


function showRoomForm(index) {

    const room = rooms[index];

    const bubble = addWorkflow(`
        <div class="workflow-card">

            <div class="workflow-title">Booking Request</div>

            <div class="workflow-description">
                Enter your details for ${room.name}.
            </div>

            <form class="workflow-form" id="roomForm">

                <label>
                    Your Name
                    <input name="name" type="text"
                        placeholder="Enter your name" required>
                </label>

                <label>
                    Contact Number
                    <input name="phone" type="tel"
                        pattern="[0-9+() -]{7,18}"
                        placeholder="Enter contact number" required>
                </label>

                <label>
                    Booking Date
                    <input name="date" type="date"
                        min="${getToday()}" required>
                </label>

                <label>
                    Number of Guests
                    <input name="guests" type="number"
                        min="1" max="500"
                        placeholder="Enter guest count" required>
                </label>

                <button class="workflow-button" type="submit">
                    Submit Demo Request
                </button>

            </form>

            <div class="workflow-notice">
                Demo only. This request is not sent to PNR Society
                and does not reserve the facility.
            </div>

        </div>
    `);

    const form = bubble.querySelector("#roomForm");

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const formData = new FormData(form);

        const name = formData.get("name").trim();
        const date = formData.get("date");
        const guests = Number(formData.get("guests"));

        if (!name || !date || guests < 1 || guests > 500) {
            return;
        }

        showDemoConfirmation(
            "Booking Request Submitted!",
            `Thank you, ${name}. Your demo request for ${room.name} on ${date} has been recorded in this demonstration. No actual reservation has been made.`,
            `Sample price: ₹${room.price.toLocaleString("en-IN")} ${room.unit}`
        );

    });
}


// --------------------------------------------------
// DOCTOR AVAILABILITY
// --------------------------------------------------

function showDoctorMenu() {

    const html = `
        <div class="workflow-card">

            <div class="workflow-title">Doctor Availability</div>

            <div class="workflow-description">
                Select a doctor to view sample availability
                and request an appointment.
            </div>

            ${doctors.map((doctor, index) => `
                <div class="workflow-doctor">

                    <div class="workflow-doctor-icon">
                        <i class="fa-solid fa-user-doctor"></i>
                    </div>

                    <div class="workflow-doctor-info">

                        <strong>${doctor.name}</strong>

                        <small>${doctor.specialty}</small>

                        <small>${doctor.timing}</small>

                    </div>

                    <span class="workflow-status">
                        Available*
                    </span>

                </div>

                <button class="workflow-button"
                    onclick="showDoctorForm(${index})">
                    Request Appointment
                </button>

            `).join("")}

            <div class="workflow-notice">
                *All doctor names, specializations and timings are fictional
                sample data for demonstration only.
            </div>

        </div>
    `;

    addWorkflow(html);
}


function showDoctorForm(index) {

    const doctor = doctors[index];

    const bubble = addWorkflow(`
        <div class="workflow-card">

            <div class="workflow-title">Appointment Request</div>

            <div class="workflow-description">
                Selected: ${doctor.name} (${doctor.specialty})
            </div>

            <form class="workflow-form" id="doctorForm">

                <label>
                    Patient Name
                    <input name="name" type="text"
                        placeholder="Enter patient name" required>
                </label>

                <label>
                    Contact Number
                    <input name="phone" type="tel"
                        pattern="[0-9+() -]{7,18}"
                        placeholder="Enter contact number" required>
                </label>

                <label>
                    Preferred Appointment Date
                    <input name="date" type="date"
                        min="${getToday()}" required>
                </label>

                <label>
                    Preferred Time
                    <select name="time" required>
                        <option value="">Select a time</option>
                        <option value="${doctor.timing}">
                            ${doctor.timing}
                        </option>
                    </select>
                </label>

                <button type="submit" class="workflow-button">
                    Submit Demo Appointment
                </button>

            </form>

            <div class="workflow-notice">
                This is a demonstration request only. No real appointment
                is created or confirmed.
            </div>

        </div>
    `);

    const form = bubble.querySelector("#doctorForm");

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const formData = new FormData(form);

        const name = formData.get("name").trim();
        const date = formData.get("date");
        const time = formData.get("time");

        if (!name || !date || !time) {
            return;
        }

        showDemoConfirmation(
            "Appointment Request Submitted!",
            `Thank you, ${name}. Your demo appointment request with ${doctor.name} for ${date} has been recorded in this demonstration. No actual appointment has been booked.`,
            `Selected time: ${time}`
        );

    });
}


// --------------------------------------------------
// ACADEMIC INFORMATION
// --------------------------------------------------

function showAcademicMenu() {

    const html = `
        <div class="workflow-card">

            <div class="workflow-title">Academic Information</div>

            <div class="workflow-description">
                What information would you like to explore?
            </div>

            <button class="workflow-academic"
                onclick="showAcademicDetails('doctor')">

                <i class="fa-solid fa-user-doctor"></i>
                <strong>Doctor</strong>

            </button>

            <button class="workflow-academic"
                onclick="showAcademicDetails('beneficiary')">

                <i class="fa-solid fa-users"></i>
                <strong>Beneficiary</strong>

            </button>

            <button class="workflow-academic"
                onclick="showAcademicDetails('classes')">

                <i class="fa-solid fa-book-open"></i>
                <strong>Classes</strong>

            </button>

            <button class="workflow-academic"
                onclick="showAcademicDetails('education')">

                <i class="fa-solid fa-graduation-cap"></i>
                <strong>Education</strong>

            </button>

        </div>
    `;

    addWorkflow(html);
}


function showAcademicDetails(type) {

    const item = academicInfo[type];

    if (!item) return;

    const html = `
        <div class="workflow-card">

            <div class="workflow-title">${item.title}</div>

            <div class="workflow-description">
                ${item.description}
            </div>

            <div class="workflow-detail">

                ${item.details.map(detail => `
                    <div class="workflow-detail-row">
                        <span>• ${detail}</span>
                    </div>
                `).join("")}

            </div>

            <div class="workflow-notice">
                These are illustrative information categories.
                Actual programme details should be verified with PNR Society.
            </div>

            <button class="workflow-secondary"
                onclick="showAcademicMenu()">
                Back to Academic Information
            </button>

        </div>
    `;

    addWorkflow(html);
}


// --------------------------------------------------
// DEMO CONFIRMATION
// --------------------------------------------------

function showDemoConfirmation(title, description, extra) {

    addWorkflow(`
        <div class="workflow-success">

            <i class="fa-solid fa-circle-check"></i>

            <strong>${title}</strong>

            <p>${description}</p>

            <p style="margin-top:8px;">
                ${extra}
            </p>

            <p style="margin-top:10px; font-weight:600;">
                DEMONSTRATION ONLY — NOT A REAL CONFIRMATION.
            </p>

            <button class="workflow-secondary"
                style="margin-top:12px;"
                onclick="newChat()">
                Back to Home
            </button>

        </div>
    `);
}


function getToday() {

    const date = new Date();

    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().split("T")[0];
}


// --------------------------------------------------
// TYPING INDICATOR
// --------------------------------------------------

function showTyping() {

    const row = document.createElement("div");

    row.className = "message-row";
    row.id = "typingIndicator";

    row.innerHTML = `
        <div class="avatar">
            <i class="fa-solid fa-robot"></i>
        </div>

        <div class="message-content">

            <div class="message-name">PNR Assistant</div>

            <div class="bubble typing">
                <span></span>
                <span></span>
                <span></span>
            </div>

        </div>
    `;

    messages.appendChild(row);

    scrollToBottom();
}


function removeTyping() {

    const typing = document.getElementById("typingIndicator");

    if (typing) {
        typing.remove();
    }
}


// --------------------------------------------------
// EXISTING CHAT CONTROLS
// --------------------------------------------------

function sendSuggested(text) {

    input.value = text;

    sendMessage();
}


function handleKey(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }
}


function newChat() {

    messages.innerHTML = "";

    chatHistory = [];

    welcome.style.display = "block";

    input.value = "";
    input.focus();

    chatContent.scrollTop = 0;
}


function toggleSidebar() {

    document.getElementById("sidebar").classList.toggle("show");

}


input.addEventListener("input", function() {

    this.style.height = "auto";

    this.style.height =
        Math.min(this.scrollHeight, 100) + "px";

});
