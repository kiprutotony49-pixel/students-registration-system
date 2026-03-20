// frontend/js/auth.js

async function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  // Get active role tab or radio. If not present, default to checking after login
  const roleSelect = document.querySelector('input[name="role"]:checked');
  const expectedRole = roleSelect ? roleSelect.value : null;

  const errorDiv = document.getElementById('error-message');
  if (errorDiv) errorDiv.style.display = 'none';

  try {
    const data = await apiFetch('/users/login', 'POST', { email, password });
    
    // Check if expected role matches assigned actual role
    if (expectedRole && data.role !== expectedRole) {
      // It's possible admin is logging in through a student portal, handle strictly:
      if (expectedRole === 'admin' && data.role !== 'admin') {
        throw { message: 'You do not have admin access' };
      }
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('name', data.name);
    localStorage.setItem('userId', data.userId);

    // Redirect based on role
    if (data.role === 'admin') {
      window.location.href = '/admin/dashboard.html';
    } else {
      window.location.href = '/student/dashboard.html';
    }
  } catch (err) {
    if (errorDiv) {
      errorDiv.textContent = err.message || 'Login failed';
      errorDiv.style.display = 'block';
    } else {
      alert(err.message || 'Login failed');
    }
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('name');
  localStorage.removeItem('userId');
  window.location.href = '/index.html';
}

function requireAuth(allowedRole) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  if (allowedRole && role !== allowedRole) {
    window.location.href = '/login.html';
  }
}

function getUser() {
  return {
    token: localStorage.getItem('token'),
    role: localStorage.getItem('role'),
    name: localStorage.getItem('name'),
    userId: localStorage.getItem('userId')
  };
}

// Global hook for logout button and UI injection
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtns = document.querySelectorAll('.logout-btn');
  logoutBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  });

  // Inject user name into UI if placeholder exists
  const userNameDisplays = document.querySelectorAll('.display-user-name');
  if (userNameDisplays.length > 0) {
    const user = getUser();
    if (user.name) {
      userNameDisplays.forEach(el => el.textContent = user.name);
    }
  }
});
