// Chat functionality
let currentConversationId = null;
let conversations = [];

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!checkAuth()) {
        return;
    }
    
    // Initialize chat
    initializeChat();
    
    // Setup auto-resize for textarea
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('input', autoResize);
    }
});

async function initializeChat() {
    // Display username
    const username = localStorage.getItem('username');
    const usernameElement = document.getElementById('username');
    if (usernameElement) {
        usernameElement.textContent = username;
    }
    
    // Load conversations
    await loadConversations();
}

async function loadConversations() {
    try {
        const response = await fetch('/api/chat/conversations', {
            method: 'GET',
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            conversations = await response.json();
            displayConversations();
        } else if (response.status === 401) {
            logout();
        } else {
            console.error('Failed to load conversations');
        }
        
    } catch (error) {
        console.error('Error loading conversations:', error);
    }
}

function displayConversations() {
    const conversationsList = document.getElementById('conversationsList');
    if (!conversationsList) return;
    
    conversationsList.innerHTML = '';
    
    conversations.forEach(conversation => {
        const conversationElement = createConversationElement(conversation);
        conversationsList.appendChild(conversationElement);
    });
}

function createConversationElement(conversation) {
    const div = document.createElement('div');
    div.className = 'conversation-item';
    div.onclick = () => loadConversation(conversation.id);
    
    if (conversation.id === currentConversationId) {
        div.classList.add('active');
    }
    
    div.innerHTML = `
        <div class="conversation-title">${conversation.title}</div>
        <div class="conversation-time">${formatDateTime(conversation.updatedAt)}</div>
    `;
    
    return div;
}

async function loadConversation(conversationId) {
    try {
        currentConversationId = conversationId;
        
        // Update active conversation in sidebar
        document.querySelectorAll('.conversation-item').forEach(item => {
            item.classList.remove('active');
        });
        event.currentTarget.classList.add('active');
        
        // Load messages
        const response = await fetch(`/api/chat/conversations/${conversationId}/messages`, {
            method: 'GET',
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const messages = await response.json();
            displayMessages(messages);
        } else {
            console.error('Failed to load messages');
        }
        
    } catch (error) {
        console.error('Error loading conversation:', error);
    }
}

function displayMessages(messages) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    chatMessages.innerHTML = '';
    
    messages.forEach(message => {
        const messageElement = createMessageElement(message);
        chatMessages.appendChild(messageElement);
    });
    
    // Scroll to bottom
    scrollToBottom();
}

function createMessageElement(message) {
    const div = document.createElement('div');
    div.className = `message ${message.messageType.toLowerCase()}-message`;
    
    div.innerHTML = `
        <div class="message-content">
            <p>${escapeHtml(message.content)}</p>
        </div>
        <div class="message-time">${formatDateTime(message.createdAt)}</div>
    `;
    
    return div;
}

async function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    
    if (!messageInput || !sendButton) return;
    
    const messageText = messageInput.value.trim();
    if (!messageText) return;
    
    // Disable input and button
    messageInput.disabled = true;
    sendButton.disabled = true;
    
    // Add user message to chat immediately
    addMessageToChat(messageText, 'user');
    
    // Clear input
    messageInput.value = '';
    autoResize({ target: messageInput });
    
    // Show typing indicator
    const typingIndicator = addTypingIndicator();
    
    try {
        const response = await fetch('/api/chat/send', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                message: messageText,
                conversationId: currentConversationId
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            
            // Remove typing indicator
            removeTypingIndicator(typingIndicator);
            
            // Add bot response
            addMessageToChat(data.response, 'bot');
            
            // Update current conversation ID if it's a new conversation
            if (!currentConversationId && data.conversationId) {
                currentConversationId = data.conversationId;
                await loadConversations(); // Reload conversations to show the new one
            }
            
        } else if (response.status === 401) {
            logout();
        } else {
            removeTypingIndicator(typingIndicator);
            addMessageToChat('Xin lỗi, có lỗi xảy ra khi gửi tin nhắn. Vui lòng thử lại!', 'bot');
        }
        
    } catch (error) {
        console.error('Error sending message:', error);
        removeTypingIndicator(typingIndicator);
        addMessageToChat('Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng!', 'bot');
    } finally {
        // Re-enable input and button
        messageInput.disabled = false;
        sendButton.disabled = false;
        messageInput.focus();
    }
}

function addMessageToChat(content, type) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const message = {
        content: content,
        messageType: type.toUpperCase(),
        createdAt: new Date().toISOString()
    };
    
    const messageElement = createMessageElement(message);
    chatMessages.appendChild(messageElement);
    
    scrollToBottom();
}

function addTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return null;
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-message';
    typingDiv.innerHTML = `
        <div class="typing-indicator">
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
    
    return typingDiv;
}

function removeTypingIndicator(typingIndicator) {
    if (typingIndicator && typingIndicator.parentNode) {
        typingIndicator.parentNode.removeChild(typingIndicator);
    }
}

function startNewConversation() {
    currentConversationId = null;
    
    // Clear active conversation
    document.querySelectorAll('.conversation-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show welcome message
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.innerHTML = `
            <div class="welcome-message">
                <div class="message bot-message">
                    <div class="message-content">
                        <p>🤖 Xin chào! Tôi là chatbot AI. Tôi có thể giúp bạn trả lời các câu hỏi. Hãy bắt đầu cuộc trò chuyện mới!</p>
                    </div>
                    <div class="message-time">Bây giờ</div>
                </div>
            </div>
        `;
    }
    
    // Focus on input
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.focus();
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function autoResize(event) {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

function scrollToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 100);
    }
}

function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    const now = new Date();
    
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        // Today - show time
        return date.toLocaleTimeString('vi-VN', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    } else if (diffDays === 1) {
        // Yesterday
        return 'Hôm qua';
    } else if (diffDays < 7) {
        // This week - show day of week
        return date.toLocaleDateString('vi-VN', { weekday: 'long' });
    } else {
        // Older - show date
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit'
        });
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Include auth functions from auth.js
// (This would normally be handled by including both scripts in HTML)
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    window.location.href = 'index.html';
}
