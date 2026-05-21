// REAL API SERVICE FOR UNICLUBS
// This replaces mock arrays with calls to Express backend.

const isLocalFrontend = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
const API_BASE = isLocalFrontend
  ? 'http://localhost:3000/api'
  : `${window.location.origin}/api`;

const AUTH_USER_KEY = 'uniclubs_user';
const AUTH_TOKEN_KEY = 'uniclubs_token';
const authStorage = window.sessionStorage;

localStorage.removeItem(AUTH_USER_KEY);
localStorage.removeItem(AUTH_TOKEN_KEY);

function readStoredUser() {
  try {
    return JSON.parse(authStorage.getItem(AUTH_USER_KEY) || 'null');
  } catch (error) {
    authStorage.removeItem(AUTH_USER_KEY);
    return null;
  }
}

let currentUser = readStoredUser();
let authToken = authStorage.getItem(AUTH_TOKEN_KEY) || '';

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'API request failed');
  return data;
}

function getResponseData(response) {
  return response.data || response;
}

function saveAuth(user, token) {
  currentUser = user;
  authToken = token;
  authStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
  authStorage.setItem(AUTH_TOKEN_KEY, authToken);
}

function clearAuth() {
  currentUser = null;
  authToken = '';
  authStorage.removeItem(AUTH_USER_KEY);
  authStorage.removeItem(AUTH_TOKEN_KEY);
}

const UniClubsAPI = {
  async login(email, password) {
    const response = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    const data = getResponseData(response);
    saveAuth(data.user, data.token);
    return currentUser;
  },

  async register(name, email, password) {
    const response = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    const data = getResponseData(response);
    saveAuth(data.user, data.token);
    return currentUser;
  },

  async logout() {
    await request('/auth/logout', { method: 'POST' }).catch(() => null);
    clearAuth();
    return { success: true };
  },

  async loadCurrentUser() {
    if (!authToken) return null;

    try {
      const response = await request('/auth/me');
      const data = getResponseData(response);
      currentUser = data.user;
      authStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
      return currentUser;
    } catch (error) {
      clearAuth();
      return null;
    }
  },

  getCurrentUser() {
    return currentUser;
  },

  getAuthToken() {
    return authToken;
  },

  getClubs() {
    return request('/clubs');
  },

  async joinClub(clubId) {
    const response = await request(`/clubs/${clubId}/join`, { method: 'POST' });
    const data = getResponseData(response);

    if (data?.email) {
      currentUser = data;
      authStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    }

    return response;
  },

  async unjoinClub(clubId) {
    const response = await request(`/clubs/${clubId}/unjoin`, { method: 'POST' });
    const data = getResponseData(response);

    if (data?.email) {
      currentUser = data;
      authStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    }

    return response;
  },

  requestNewClub(clubData) {
    return request('/clubs/request', {
      method: 'POST',
      body: JSON.stringify(clubData)
    });
  },

  getEvents() {
    return request('/events');
  },

  createAdminEvent(eventData) {
    return request('/admin/events', {
      method: 'POST',
      body: JSON.stringify(eventData)
    });
  },

  getAnnouncements() {
    return request('/announcements');
  },

  createAdminAnnouncement(formData) {
    return request('/admin/announcements', {
      method: 'POST',
      body: formData
    });
  },

  deleteAdminAnnouncement(announcementId) {
    return request(`/admin/announcements/${announcementId}`, { method: 'DELETE' });
  },

  async rsvpToEvent(eventId) {
    const response = await request(`/events/${eventId}/rsvp`, { method: 'POST' });
    const data = getResponseData(response);

    if (data?.email) {
      currentUser = data;
      authStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    }

    return response;
  },

  getTeams() {
    return request('/teams');
  },

  async addTeam(teamData) {
    const data = await request('/teams', {
      method: 'POST',
      body: JSON.stringify(teamData)
    });
    return data;
  },

  addTeamMember(teamId, memberData) {
    return request(`/teams/${teamId}/members`, {
      method: 'POST',
      body: JSON.stringify(memberData)
    });
  },

  markAttendance(eventId) {
    return request(`/attendance/${eventId}`, { method: 'POST' });
  },

  getMyAttendance() {
    return request('/attendance/me');
  },

  getAdminStats() {
    return request('/admin/stats');
  },

  getAdminApprovals() {
    return request('/admin/approvals');
  },

  approveAdminApproval(approvalId) {
    return request(`/admin/approvals/${approvalId}/approve`, { method: 'PATCH' });
  },

  rejectAdminApproval(approvalId, remarks = '') {
    return request(`/admin/approvals/${approvalId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ remarks })
    });
  },

  assignAdminEventVenue(eventId, venueName) {
    return request(`/admin/events/${eventId}/venue`, {
      method: 'POST',
      body: JSON.stringify({ venueName })
    });
  },

  getAdminLogs() {
    return request('/admin/logs');
  }
};

window.UniClubsAPI = UniClubsAPI;
