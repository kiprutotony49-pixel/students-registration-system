// frontend/js/api.js
const API_BASE_URL = 'http://localhost:3000/api';

async function apiFetch(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Check if 401 Unauthorized
    if (response.status === 401) {
      console.warn('Unauthorized, clearing storage and redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('name');
      localStorage.removeItem('userId');
      window.location.href = '/login.html';
      throw { status: 401, message: 'Unauthorized' };
    }

    const data = await response.json();

    if (!response.ok) {
      throw { status: response.status, message: data.message || 'Error occurred' };
    }

    return data;
  } catch (err) {
    if (err.status) throw err; // re-throw formatted error
    throw { status: 500, message: err.message || 'Network error' };
  }
}

function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}
