
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcomeSection");
const chatContent = document.getElementById("chatContent");
const sendBtn = document.getElementById("sendBtn");

// Stores previous conversation messages
let chatHistory = [];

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

        // Save messages for conversation context
        chatHistory.push({
            role: "user",
            text: message
        });

        chatHistory.push({
            role: "model",
            text: data.reply
        });

        // Keep only the latest 10 messages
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

    // textContent prevents HTML injection from model responses
    bubble.textContent = text;

    content.appendChild(name);
    content.appendChild(bubble);

    row.appendChild(avatar);
    row.appendChild(content);

    messages.appendChild(row);

    chatContent.scrollTop = chatContent.scrollHeight;
}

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

    chatContent.scrollTop = chatContent.scrollHeight;
}

function removeTyping() {
    const typing = document.getElementById("typingIndicator");

    if (typing) {
        typing.remove();
    }
}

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

input.addEventListener("input", function () {
    this.style.height = "auto";

    this.style.height =
        Math.min(this.scrollHeight, 100) + "px";
});
