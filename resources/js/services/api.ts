const BASE_URL = '/api/v1/tprm';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    const headers: Record<string, string> = {
        'Accept': 'application/json',
        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
        ...((options.headers as Record<string, string>) || {}),
    };

    // Don't set Content-Type for FormData (browser sets multipart boundary)
    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${BASE_URL}${url}`, { headers, ...options });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
}

// Dashboard
export const dashboardApi = {
    getStats: () => request<any>('/dashboard'),
};

// Vendors
export const vendorApi = {
    list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<any>(`/vendors${query}`);
    },
    get: (ulid: string) => request<any>(`/vendors/${ulid}`),
    create: (data: any) => request<any>('/vendors', { method: 'POST', body: JSON.stringify(data) }),
    update: (ulid: string, data: any) => request<any>(`/vendors/${ulid}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (ulid: string) => request<any>(`/vendors/${ulid}`, { method: 'DELETE' }),
    stats: () => request<any>('/vendors/stats'),
    riskScore: (ulid: string) => request<any>(`/vendors/${ulid}/risk-score`),
    // Documents (with file upload)
    documents: (ulid: string) => request<any>(`/vendors/${ulid}/documents`),
    uploadDocument: (ulid: string, formData: FormData) =>
        request<any>(`/vendors/${ulid}/documents`, { method: 'POST', body: formData }),
    deleteDocument: (ulid: string, docId: number) => request<any>(`/vendors/${ulid}/documents/${docId}`, { method: 'DELETE' }),
    // Contacts
    contacts: (ulid: string) => request<any>(`/vendors/${ulid}/contacts`),
    addContact: (ulid: string, data: any) => request<any>(`/vendors/${ulid}/contacts`, { method: 'POST', body: JSON.stringify(data) }),
    updateContact: (ulid: string, contactId: number, data: any) => request<any>(`/vendors/${ulid}/contacts/${contactId}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteContact: (ulid: string, contactId: number) => request<any>(`/vendors/${ulid}/contacts/${contactId}`, { method: 'DELETE' }),
};

// Risk Assessments
export const assessmentApi = {
    list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<any>(`/assessments${query}`);
    },
    get: (id: string) => request<any>(`/assessments/${id}`),
    create: (data: any) => request<any>('/assessments', { method: 'POST', body: JSON.stringify(data) }),
    approve: (id: string) => request<any>(`/assessments/${id}/approve`, { method: 'POST' }),
};

// Due Diligence
export const dueDiligenceApi = {
    list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<any>(`/questionnaires${query}`);
    },
    get: (id: string) => request<any>(`/questionnaires/${id}`),
    create: (data: any) => request<any>('/questionnaires', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/questionnaires/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    addQuestion: (id: string, data: any) => request<any>(`/questionnaires/${id}/questions`, { method: 'POST', body: JSON.stringify(data) }),
    submitResponse: (id: string, data: any) => request<any>(`/questionnaires/${id}/responses`, { method: 'POST', body: JSON.stringify(data) }),
};

// Contracts
export const contractApi = {
    list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<any>(`/contracts${query}`);
    },
    get: (id: string) => request<any>(`/contracts/${id}`),
    create: (data: any) => request<any>('/contracts', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/contracts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/contracts/${id}`, { method: 'DELETE' }),
};

// Issues
export const issueApi = {
    list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<any>(`/issues${query}`);
    },
    get: (id: string) => request<any>(`/issues/${id}`),
    create: (data: any) => request<any>('/issues', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/issues/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Monitoring Alerts
export const alertApi = {
    list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<any>(`/alerts${query}`);
    },
    create: (data: any) => request<any>('/alerts', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/alerts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Fourth Parties
export const fourthPartyApi = {
    list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<any>(`/fourth-parties${query}`);
    },
    create: (data: any) => request<any>('/fourth-parties', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/fourth-parties/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/fourth-parties/${id}`, { method: 'DELETE' }),
};

// Regulatory Reports
export const reportApi = {
    list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<any>(`/reports${query}`);
    },
    get: (id: string) => request<any>(`/reports/${id}`),
    create: (data: any) => request<any>('/reports', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/reports/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    generateAiDraft: (id: string) => request<any>(`/reports/${id}/ai-draft`, { method: 'POST' }),
};

// AI Intelligence
export const aiApi = {
    query: (query: string) => request<any>('/ai/query', { method: 'POST', body: JSON.stringify({ query }) }),
    scoreVendor: (ulid: string) => request<any>(`/ai/score-vendor/${ulid}`, { method: 'POST' }),
    reviewContract: (id: string) => request<any>(`/ai/review-contract/${id}`, { method: 'POST' }),
    predictiveAlerts: () => request<any>('/ai/predictive-alerts'),
    portfolioAnalytics: () => request<any>('/ai/portfolio-analytics'),
};
