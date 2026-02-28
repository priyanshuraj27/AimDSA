const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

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
            
            // Check if response is JSON
            const contentType = response.headers.get("content-type");
            const isJson = contentType && contentType.includes("application/json");

            let data;
            if (isJson) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {
                let errorMessage = 'API request failed';
                if (isJson && data.message) {
                    errorMessage = data.message;
                } else if (typeof data === 'string' && data.length < 200) {
                     // If text response is short, it might be the error message
                     errorMessage = data;
                } else {
                     errorMessage = `Request failed with status ${response.status}`;
                }
                throw new Error(errorMessage);
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth APIs
    async register(userData) {
        // Just initiates registration, returns activation token
        const response = await this.request('/users/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
        return response;
    }

    async verifyOtp(payload) {
        // payload: { email, otp } OR { otp, activationToken }
        const response = await this.request('/users/verify-otp', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
        if (response.data?.accessToken) {
            this.setToken(response.data.accessToken);
        }
        return response;
    }

    async resendActivation(activationToken) {
        return await this.request('/users/resend-activation', {
            method: 'POST',
            body: JSON.stringify({ activationToken }),
        });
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

    async clerkLogin(clerkUserData) {
        const response = await this.request('/users/clerk-login', {
            method: 'POST',
            body: JSON.stringify(clerkUserData),
        });
        if (response.data?.accessToken) {
            this.setToken(response.data.accessToken);
        }
        return response;
    }

    async updateLeetcodeUsername(leetcodeUsername) {
        return await this.request('/users/leetcode-username', {
            method: 'PATCH',
            body: JSON.stringify({ leetcodeUsername }),
        });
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
        if (filters.page) {
            params.append('page', filters.page);
        }
        if (filters.limit) {
            params.append('limit', filters.limit);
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

    async getActivityLog() {
        return await this.request('/status/activity');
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

    async fetchQuestionDescription({ questionId, difficulty, targetCompany, interviewMode, count, signal }) {
        const params = new URLSearchParams();
        if (questionId) params.append('questionId', questionId);
        if (difficulty) params.append('difficulty', difficulty);
        if (targetCompany) params.append('targetCompany', targetCompany);
        if (interviewMode) params.append('interviewMode', 'true');
        if (count) params.append('count', count.toString());

        return await this.request(`/questions/description?${params.toString()}`, { signal });
    }

    async forgotPassword({ email }) {
        return await this.request('/users/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
    }

    async resetPassword({ email, resetToken, newPassword }) {
        return await this.request('/users/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, resetToken, newPassword })
        });
    }

    // LeetCode Verification APIs
    async verifyQuestionCompletion(titleSlug, username = null) {
        return await this.request('/verification/verify', {
            method: 'POST',
            body: JSON.stringify({ titleSlug, username }),
        });
    }

    async getLeetCodeProfile(username) {
        return await this.request(`/verification/profile?username=${encodeURIComponent(username)}`, {
            method: 'GET',
        });
    }

    async updateLeetCodeUsername(leetcodeUsername) {
        return await this.request('/users/leetcode-username', {
            method: 'PATCH',
            body: JSON.stringify({ leetcodeUsername }),
        });
    }

    async getUserByEmail(email) {
        return await this.request('/users/get-by-email', {
            method: 'POST',
            body: JSON.stringify({ email }),
        });
    }

    
    // TargetTrack APIs
    async createPlan(planData) {
        return await this.request('/targettrack/plans', {
            method: 'POST',
            body: JSON.stringify(planData)
        });
    }

    async getAllPlans() {
        return await this.request('/targettrack/plans');
    }

    async getPlanById(planId) {
        return await this.request(`/targettrack/plans/${planId}`);
    }
     
    async deletePlan(planId) {
        return await this.request(`/targettrack/plans/${planId}`, {
            method: 'DELETE'
        });
    }

    async updateTargetProgress(targetId, currentProgress) {
        return await this.request(`/targettrack/targets/${targetId}`, {
            method: 'PATCH',
            body: JSON.stringify({ currentProgress })
        });
    }

    // Premade Sheets APIs
    async getAllSheets() {
        return await this.request('/sheets');
    }

    async getSheetById(sheetId) {
        return await this.request(`/sheets/${sheetId}`);
    }

    async getUserSheetsProgress() {
        return await this.request('/sheets/user-progress/all');
    }

    // Interview History
    async addInterview(data) {
        return await this.request('/interviews', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getInterviews() {
        return await this.request('/interviews');
    }

    async getInterview(id) {
        return await this.request(`/interviews/${id}`);
    }

    async updateInterview(id, data) {
        return await this.request(`/interviews/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
}

export default new ApiService();
