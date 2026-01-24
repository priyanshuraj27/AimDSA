const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://aimdsa.onrender.com/api/v1';

class ApiService {
    constructor() {
        this.token = localStorage.getItem('accessToken');
    }

    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('accessToken', token);
        } else {
            localStorage.removeItem('accessToken');
        }
    }

    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const config = {
            ...options,
            headers,
        };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth APIs
    async register(userData) {
        const response = await this.request('/users/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
        if (response.data?.accessToken) {
            this.setToken(response.data.accessToken);
        }
        return response;
    }

    async login(credentials) {
        const response = await this.request('/users/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
        if (response.data?.accessToken) {
            this.setToken(response.data.accessToken);
        }
        return response;
    }

    async logout() {
        const response = await this.request('/users/logout', {
            method: 'POST',
        });
        this.setToken(null);
        return response;
    }

    async getCurrentUser() {
        return await this.request('/users/current-user');
    }

    // Question APIs
    async getAllCompanies() {
        return await this.request('/questions/companies');
    }

    async getTrendingCompanies() {
        return await this.request('/questions/companies/trending');
    }

    async getQuestionsByCompany(company, filters = {}) {
        const params = new URLSearchParams();
        if (filters.difficulty && filters.difficulty !== 'all') {
            params.append('difficulty', filters.difficulty);
        }
        if (filters.timePeriod && filters.timePeriod !== 'all') {
            params.append('timePeriod', filters.timePeriod);
        }
        if (filters.search) {
            params.append('search', filters.search);
        }

        const query = params.toString() ? `?${params.toString()}` : '';
        return await this.request(`/questions/company/${company}${query}`);
    }

    async getQuestionById(questionId) {
        return await this.request(`/questions/${questionId}`);
    }

    // Question Status APIs
    async toggleQuestionStatus(questionId, company) {
        return await this.request('/status/toggle', {
            method: 'POST',
            body: JSON.stringify({ questionId, company }),
        });
    }

    async getUserQuestionStatuses(company) {
        return await this.request(`/status/company/${company}`);
    }

    async getCompletionStats(company) {
        return await this.request(`/status/stats/${company}`);
    }

    async getOverallStats() {
        return await this.request('/status/stats');
    }

    async getRandomIncompleteQuestion(company, filters = {}) {
        const params = new URLSearchParams({ company });
        if (filters.difficulty && filters.difficulty !== 'all') {
            params.append('difficulty', filters.difficulty);
        }
        if (filters.timePeriod && filters.timePeriod !== 'all') {
            params.append('timePeriod', filters.timePeriod);
        }

        return await this.request(`/status/random?${params.toString()}`);
    }
}

export default new ApiService();
