// API base URL
const API_BASE_URL = '/api';

// Authentication functions
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in and redirect if on login/register page
    const token = localStorage.getItem('token');
    const currentPage = window.location.pathname;
    
    if (token && (currentPage.includes('login.html') || currentPage.includes('register.html'))) {
        window.location.href = 'chat.html';
        return;
    }
    
    // Setup form listeners
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        showMessage('Vui lòng nhập đầy đủ thông tin!', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/signin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store token and user info
            localStorage.setItem('token', data.accessToken);
            localStorage.setItem('username', data.username);
            localStorage.setItem('email', data.email);
            
            showMessage('Đăng nhập thành công! Đang chuyển hướng...', 'success');
            
            // Redirect to chat page
            setTimeout(() => {
                window.location.href = 'chat.html';
            }, 1500);
            
        } else {
            showMessage(data.message || 'Đăng nhập thất bại!', 'error');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Có lỗi xảy ra khi đăng nhập. Vui lòng thử lại!', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validation
    if (!username || !email || !password || !confirmPassword) {
        showMessage('Vui lòng nhập đầy đủ thông tin!', 'error');
        return;
    }
    
    if (username.length < 3) {
        showMessage('Tên đăng nhập phải có ít nhất 3 ký tự!', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Mật khẩu phải có ít nhất 6 ký tự!', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('Mật khẩu xác nhận không khớp!', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.', 'success');
            
            // Clear form
            document.getElementById('registerForm').reset();
            
            // Redirect to login page after 2 seconds
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            
        } else {
            showMessage(data.message || 'Đăng ký thất bại!', 'error');
        }
        
    } catch (error) {
        console.error('Register error:', error);
        showMessage('Có lỗi xảy ra khi đăng ký. Vui lòng thử lại!', 'error');
    }
}

function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = `message ${type}`;
        messageDiv.classList.remove('hidden');
        
        // Hide message after 5 seconds
        setTimeout(() => {
            messageDiv.classList.add('hidden');
        }, 5000);
    }
}

// Check authentication for protected pages
function checkAuth() {
    const token = localStorage.getItem('token');
    const protectedPages = ['chat.html'];
    const currentPage = window.location.pathname;
    
    const isProtectedPage = protectedPages.some(page => currentPage.includes(page));
    
    if (isProtectedPage && !token) {
        window.location.href = 'login.html';
        return false;
    }
    
    return true;
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    window.location.href = 'index.html';
}

// Get auth headers for API requests
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
}
