const API_BASE_URL = 'http://localhost:5000/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  getAuthHeaders() {
    return this.token ? { 'Authorization': `Bearer ${this.token}` } : {};
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
        ...options.headers
      },
      ...options
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.msg || 'API request failed');
    }

    return data;
  }

  async register(userData) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    this.setToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  }

  async login(credentials) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    this.setToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  }

  async getHistory() {
    return this.request('/history');
  }

  async getDepositAddress(chain) {
    return this.request(`/deposits/address/${chain}`);
  }

  async createDeposit(depositData) {
    return this.request('/deposits', {
      method: 'POST',
      body: JSON.stringify(depositData)
    });
  }

  async createWithdrawal(withdrawalData) {
    return this.request('/withdrawals', {
      method: 'POST',
      body: JSON.stringify(withdrawalData)
    });
  }

  // Add more methods as needed for other endpoints
}

const api = new ApiClient();
