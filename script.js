// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
const profileBtn = document.querySelector('.profile-btn');
const dropdownMenu = document.querySelector('.dropdown-menu');
const dropdownItems = document.querySelectorAll('.dropdown-item');
const loginItem = document.querySelector('.login-item');
const loginModal = document.getElementById('login');
const modalClose = document.querySelector('.modal-close');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const clubRequestForm = document.getElementById('clubRequestForm');
const authTitle = document.getElementById('authTitle');
const authMessage = document.getElementById('authMessage');
const authTabs = document.querySelectorAll('.auth-tab');
const authSwitchLinks = document.querySelectorAll('[data-auth-switch]');
const heroButtons = document.querySelectorAll('.hero-buttons .btn');
const tiltCards = document.querySelectorAll('.tilt-card');
const rippleButtons = document.querySelectorAll('.ripple');
const statNumbers = document.querySelectorAll('.stat-number');

// Always use JavaScript-based navigation for SPA
const isSPAMode = true;

// Admin UI Section: preview helper only sets a frontend placeholder role.
function applyAdminPreviewRoleFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('adminPreview') !== '1') return;

    const existingUser = getStoredUserForAdmin() || {};
    sessionStorage.setItem('uniclubs_user', JSON.stringify({
        name: existingUser.name || 'Admin User',
        email: existingUser.email || 'admin@uniclubs.edu',
        ...existingUser,
        role: 'admin',
    }));
}

applyAdminPreviewRoleFromUrl();

function showNotification(message, type = 'success') {
    const existingToast = document.querySelector('.auth-toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `auth-toast ${type === 'error' ? 'error' : 'success'}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 250);
    }, 3000);
}

function setAuthMessage(message = '', type = '') {
    if (!authMessage) return;
    authMessage.textContent = message;
    authMessage.className = `auth-message ${type}`;
}

function setAuthMode(mode) {
    const isSignup = mode === 'signup';

    if (authTitle) authTitle.textContent = isSignup ? 'Create Account' : 'Welcome Back';
    if (loginForm) loginForm.classList.toggle('auth-form-hidden', isSignup);
    if (signupForm) signupForm.classList.toggle('auth-form-hidden', !isSignup);

    authTabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.authMode === mode);
    });

    setAuthMessage();
}

// Create custom cursor elements
const cursor = document.createElement('div');
const cursorInner = document.createElement('div');
cursor.classList.add('cursor');
cursorInner.classList.add('cursor-inner');
document.body.appendChild(cursor);
document.body.appendChild(cursorInner);

// Custom cursor functionality - Simplified for better performance
let mouseX = 0;
let mouseY = 0;

// Mouse move event - Direct positioning for better performance
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Position both cursors directly for better performance
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
    cursorInner.style.left = `${mouseX}px`;
    cursorInner.style.top = `${mouseY}px`;
});

// Add hover effect to interactive elements
const hoverElements = document.querySelectorAll(
    'a, button, .nav-link, .dropdown-item, .btn, .club-card, .event-card, .stat-card, .modal-close'
);

hoverElements.forEach(element => {
    element.addEventListener('mouseenter', () => {
        cursor.classList.add('cursor-hover');
    });
    
    element.addEventListener('mouseleave', () => {
        cursor.classList.remove('cursor-hover');
    });
});

// Navigation functionality for SPA mode
function showSection(targetSection) {
    if (targetSection === 'admin' && !isCurrentUserAdmin()) {
        updateAdminVisibility();
        showNotification('Admin dashboard is only available for admin users.', 'error');
        targetSection = 'home';
    }

    if (targetSection === 'attendance' && isCurrentUserAdmin()) {
        updateAdminVisibility();
        showNotification('Admin attendance marking is hidden. Use admin records and stats instead.', 'info');
        targetSection = 'admin';
    }

    // Show loader
    const loader = document.getElementById('pageLoader');
    if (loader) {
        loader.classList.add('active');
    }
    
    // Hide all sections
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    setTimeout(() => {
        // Show target section
        const target = document.getElementById(targetSection);
        if (target) {
            target.classList.add('active');
        }
        
        // Update active nav link
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${targetSection}`) {
                link.classList.add('active');
            }
        });
        
        // Close dropdown if open
        if (dropdownMenu) {
            dropdownMenu.classList.remove('active');
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Trigger scroll animations for newly visible section
        setTimeout(() => {
            revealElements();
            if (targetSection === 'home') {
                animateStats();
            } else if (targetSection === 'clubs') {
                loadClubs();
            } else if (targetSection === 'events') {
                loadEvents();
            } else if (targetSection === 'announcements') {
                loadAnnouncements();
            } else if (targetSection === 'profile') {
                loadProfile();
            } else if (targetSection === 'attendance') {
                loadAttendance();
            } else if (targetSection === 'admin') {
                loadAdminDashboard();
            } else if (targetSection === 'teams') {
                // Teams section loaded
                console.log('Teams section loaded');
            }
        }, 100);
        
        // Hide loader after a delay
        setTimeout(() => {
            if (loader) {
                loader.classList.remove('active');
            }
        }, 200); // Reduced to 200ms
    }, 100); // Reduced to 100ms
}

// Add click events to nav links
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        // Prevent default and handle with JavaScript
        e.preventDefault();
        const section = link.getAttribute('href').substring(1); // Remove #
        if (section) {
            showSection(section);
        }
    });
});

// Add click events to hero buttons
heroButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        const section = button.getAttribute('href').substring(1); // Remove #
        if (section) {
            showSection(section);
        }
    });
});

// Add click events to dropdown items
dropdownItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.getAttribute('href').substring(1); // Remove #
        if (section) {
            showSection(section);
        }
    });
});

// Profile dropdown functionality
if (profileBtn) {
    profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dropdownMenu) {
            dropdownMenu.classList.toggle('active');
        }
    });
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (profileBtn && dropdownMenu && 
        !profileBtn.contains(e.target) && 
        !dropdownMenu.contains(e.target)) {
        dropdownMenu.classList.remove('active');
    }
});

// Login/Logout functionality
if (loginItem) {
    loginItem.addEventListener('click', async (e) => {
        e.preventDefault();
        const currentUser = UniClubsAPI.getCurrentUser();
        
        if (currentUser) {
            // Logout
            try {
                await UniClubsAPI.logout();
                updateUserInterface();
                showNotification('Logged out successfully!', 'success');
            } catch (error) {
                showNotification(error.message, 'error');
            }
        } else {
            // Show login modal using hash navigation to trigger CSS :target
            setAuthMode('login');
            window.location.hash = 'login';
        }
        if (dropdownMenu) {
            dropdownMenu.classList.remove('active');
        }
    });
}

authTabs.forEach(tab => {
    tab.addEventListener('click', () => setAuthMode(tab.dataset.authMode));
});

authSwitchLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        setAuthMode(link.dataset.authSwitch);
    });
});

// Modal functionality - close when close button is clicked
if (modalClose) {
    modalClose.addEventListener('click', (e) => {
        e.preventDefault();
        setAuthMessage();
        window.location.hash = '';
    });
}

// Close modal when clicking outside
if (loginModal) {
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            setAuthMessage();
            window.location.hash = '';
        }
    });
}

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        setAuthMessage();
        window.location.hash = '';
    }
});

// Form validation and submission
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();
        const submitBtn = loginForm.querySelector('.btn-login');
        const originalText = submitBtn.textContent;
        
        try {
            setAuthMessage('Checking your account...', 'success');
            submitBtn.textContent = 'Signing In...';
            submitBtn.disabled = true;
            
            await UniClubsAPI.login(email, password);
            updateUserInterface();
            
            window.location.hash = '';
            loginForm.reset();
            setAuthMessage();
            showNotification('Login successful! Welcome back.', 'success');
        } catch (error) {
            setAuthMessage(error.message || 'Login failed. Please try again.', 'error');
            showNotification(error.message || 'Login failed. Please try again.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value.trim();
        const submitBtn = signupForm.querySelector('.btn-login');
        const originalText = submitBtn.textContent;

        try {
            setAuthMessage('Creating your account...', 'success');
            submitBtn.textContent = 'Creating...';
            submitBtn.disabled = true;

            await UniClubsAPI.register(name, email, password);
            updateUserInterface();

            window.location.hash = '';
            signupForm.reset();
            setAuthMessage();
            showNotification('Account created successfully. You are logged in.', 'success');
        } catch (error) {
            setAuthMessage(error.message || 'Signup failed. Please try again.', 'error');
            showNotification(error.message || 'Signup failed. Please try again.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

if (clubRequestForm) {
    clubRequestForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const currentUser = UniClubsAPI.getCurrentUser();
        const messageEl = document.getElementById('clubRequestMessage');
        const submitBtn = clubRequestForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        if (!currentUser) {
            if (messageEl) {
                messageEl.textContent = 'Please login before requesting a new club.';
                messageEl.className = 'auth-message error';
            }
            showNotification('Please login before requesting a new club.', 'error');
            window.location.hash = 'login';
            return;
        }

        const payload = {
            name: document.getElementById('clubRequestName').value.trim(),
            category: document.getElementById('clubRequestCategory').value.trim(),
            icon: document.getElementById('clubRequestIcon').value.trim(),
            description: document.getElementById('clubRequestDescription').value.trim(),
            reason: document.getElementById('clubRequestReason').value.trim(),
        };

        try {
            if (messageEl) {
                messageEl.textContent = 'Submitting request...';
                messageEl.className = 'auth-message success';
            }
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;

            await UniClubsAPI.requestNewClub(payload);

            clubRequestForm.reset();
            if (messageEl) {
                messageEl.textContent = 'Club request sent for admin approval';
                messageEl.className = 'auth-message success';
            }
            showNotification('Club request sent for admin approval', 'success');
        } catch (error) {
            if (messageEl) {
                messageEl.textContent = error.message || 'Club request failed. Please try again.';
                messageEl.className = 'auth-message error';
            }
            showNotification(error.message || 'Club request failed. Please try again.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// Update user interface based on login state
function updateUserInterface() {
    const currentUser = UniClubsAPI.getCurrentUser();
    const userName = document.querySelector('.user-name');
    const userEmail = document.querySelector('.user-email');
    const profileName = document.querySelector('.profile-name');
    const profileEmail = document.querySelector('.profile-email');
    const loginText = document.querySelector('.login-text');
    
    if (userName) userName.textContent = currentUser ? currentUser.name : 'Guest User';
    if (userEmail) userEmail.textContent = currentUser ? currentUser.email : 'guest@uniclubs.edu';
    if (profileName) profileName.textContent = currentUser ? currentUser.name : 'Guest User';
    if (profileEmail) profileEmail.textContent = currentUser ? currentUser.email : 'guest@uniclubs.edu';
    if (loginText) {
        loginText.textContent = currentUser ? 'Logout' : 'Login';
    }

    updateAdminVisibility();
}

updateUserInterface();

if (window.UniClubsAPI) {
    UniClubsAPI.loadCurrentUser().then(() => updateUserInterface());
}

// Admin UI visibility: frontend-only role check for this phase.
function getStoredUserForAdmin() {
    if (window.UniClubsAPI?.getCurrentUser) {
        const apiUser = window.UniClubsAPI.getCurrentUser();
        if (apiUser) return apiUser;
    }

    try {
        return JSON.parse(sessionStorage.getItem('uniclubs_user') || 'null');
    } catch (error) {
        return null;
    }
}

function isCurrentUserAdmin() {
    const storedUser = getStoredUserForAdmin();
    const role = String(storedUser?.role || '').toLowerCase();
    return role === 'admin';
}

function updateAdminVisibility() {
    const isAdmin = isCurrentUserAdmin();
    const adminSection = document.getElementById('admin');
    const adminOnlyItems = document.querySelectorAll('.admin-only');
    const studentAttendanceItems = document.querySelectorAll('.student-attendance-only');

    adminOnlyItems.forEach(item => {
        item.hidden = !isAdmin;
    });

    studentAttendanceItems.forEach(item => {
        item.hidden = isAdmin;
    });

    if (adminSection) {
        adminSection.hidden = !isAdmin;
        if (!isAdmin) {
            adminSection.classList.remove('active');
        } else {
            setupAdminTabs();
        }
    }
}

function formatAttendanceDate(value) {
    const date = value ? new Date(value) : new Date();
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function renderAttendanceHistory(logs = []) {
    const historyList = document.querySelector('.history-list');
    const statusText = document.querySelector('.status-text');
    if (!historyList) return;

    if (!logs.length) {
        historyList.innerHTML = `
            <div class="history-item glass-card">
                <div class="history-date">New</div>
                <div class="history-event">No attendance marked yet</div>
                <div class="history-status present">Ready</div>
            </div>
        `;
        if (statusText) statusText.textContent = 'Not marked today';
        return;
    }

    historyList.innerHTML = logs.map(log => {
        const eventTitle = log.event?.title || 'Campus Event';
        return `
            <div class="history-item glass-card">
                <div class="history-date">${formatAttendanceDate(log.markedAt)}</div>
                <div class="history-event">${eventTitle}</div>
                <div class="history-status present">${log.status || 'Present'}</div>
            </div>
        `;
    }).join('');

    const latest = logs[0];
    if (statusText && latest) {
        statusText.textContent = `${latest.status || 'Present'} for ${latest.event?.title || 'Campus Event'}`;
    }
}

window.refreshAttendanceHistory = async function refreshAttendanceHistory() {
    const currentUser = UniClubsAPI.getCurrentUser();
    if (!currentUser) {
        renderAttendanceHistory([]);
        return;
    }

    try {
        const response = await UniClubsAPI.getMyAttendance();
        const data = response.data || response;
        renderAttendanceHistory(data.logs || []);
    } catch (error) {
        renderAttendanceHistory([]);
    }
};

async function loadClubs() {
    const clubsGrid = document.querySelector('#clubs .clubs-grid');
    if (!clubsGrid || !window.UniClubsAPI?.getClubs) return;

    try {
        const response = await UniClubsAPI.getClubs();
        const data = response.data || response;
        const clubs = Array.isArray(data) ? data : data.clubs || [];

        if (!clubs.length) return;

        clubsGrid.innerHTML = clubs.map((club) => {
            const clubId = club._id || club.id;
            const memberCount = club.members ?? 0;
            return `
                <div class="club-card glass-card tilt-card">
                    <div class="club-icon">${escapeAdminText(club.icon || '🏆')}</div>
                    <h3>${escapeAdminText(club.name || 'University Club')}</h3>
                    <p>${escapeAdminText(club.description || 'Explore activities, events, and student collaboration.')}</p>
                    <div class="club-stats">
                        <span class="stat">👥 ${escapeAdminText(memberCount)} members</span>
                        <span class="stat">${escapeAdminText(club.category || 'General')}</span>
                    </div>
                    <button class="btn btn-join ripple" data-club-id="${escapeAdminText(clubId)}" onclick="window.App?.openJoinModal('${escapeAdminText(clubId)}')">Join Club</button>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Could not load clubs:', error);
    }
}

async function loadEvents() {
    const eventsTimeline = document.querySelector('#events .events-timeline');
    if (!eventsTimeline || !window.UniClubsAPI?.getEvents) return;

        eventsTimeline.innerHTML = '<div class="event-card glass-card"><div class="event-content"><h3>Loading events...</h3><p>Please wait while the latest campus events load.</p></div></div>';

    try {
        const response = await UniClubsAPI.getEvents();
        const payload = getResponsePayload(response);
        const events = Array.isArray(payload) ? payload : payload.events || [];
        renderStudentEvents(events);
    } catch (error) {
        eventsTimeline.innerHTML = '<div class="event-card glass-card"><div class="event-content"><h3>Events unavailable</h3><p>Please try again later.</p></div></div>';
    }
}

function renderStudentEvents(events = []) {
    const eventsTimeline = document.querySelector('#events .events-timeline');
    if (!eventsTimeline) return;

    if (!events.length) {
        eventsTimeline.innerHTML = '<div class="event-card glass-card"><div class="event-content"><h3>No events yet</h3><p>Events created by admins will appear here.</p></div></div>';
        return;
    }

    eventsTimeline.innerHTML = events.map((event) => {
        const eventId = event._id || event.id;
        const eventDate = new Date(event.date);
        const dateIsValid = !Number.isNaN(eventDate.getTime());
        const day = dateIsValid ? eventDate.toLocaleDateString(undefined, { day: '2-digit' }) : '--';
        const month = dateIsValid ? eventDate.toLocaleDateString(undefined, { month: 'short' }).toUpperCase() : 'TBA';
        const time = dateIsValid ? eventDate.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : 'Time TBA';
        const clubName = event.club?.name ? ` - ${event.club.name}` : '';

        return `
            <div class="event-card glass-card tilt-card">
                <div class="event-date">
                    <span class="day">${escapeAdminText(day)}</span>
                    <span class="month">${escapeAdminText(month)}</span>
                </div>
                <div class="event-content">
                    <h3>${escapeAdminText(event.title || 'Campus Event')}</h3>
                    <p>${escapeAdminText(event.description || 'Campus event details will be shared soon.')}</p>
                    <div class="event-meta">
                        <span class="time">&#9200; ${escapeAdminText(time)}</span>
                        <span class="location">&#128205; ${escapeAdminText(event.location || 'Campus')}${escapeAdminText(clubName)}</span>
                    </div>
                    <div class="rsvp-buttons-root" data-event-id="${escapeAdminText(eventId)}">
                        <button type="button" class="btn btn-rsvp ripple" data-event-id="${escapeAdminText(eventId)}">RSVP</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    window.dispatchEvent(new CustomEvent('uniclubs:events-rendered'));
}

document.addEventListener('click', async (event) => {
    const button = event.target.closest('.btn-rsvp[data-event-id]');
    if (!button) return;

    event.preventDefault();
    const eventId = button.dataset.eventId;
    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = 'Saving...';

    try {
        let isRsvpd = false;

        if (window.App?.toggleRSVP) {
            isRsvpd = await window.App.toggleRSVP(eventId);
        } else {
            if (!UniClubsAPI.getCurrentUser()) {
                showNotification('Please login before RSVP.', 'error');
                window.location.hash = 'login';
                return;
            }

            const response = await UniClubsAPI.rsvpToEvent(eventId);
            isRsvpd = Boolean(response.rsvpd);
            showNotification(response.message || (isRsvpd ? 'RSVP successful!' : 'RSVP cancelled.'), 'success');
        }

        button.classList.toggle('is-rsvpd', Boolean(isRsvpd));
        button.textContent = isRsvpd ? 'Joined' : 'RSVP';
    } catch (error) {
        button.textContent = originalText;
        showNotification(error.message || 'Could not update RSVP.', 'error');
    } finally {
        button.disabled = false;
    }
});

async function loadAnnouncements() {
    const announcementsList = document.getElementById('announcementsList');
    if (!announcementsList || !window.UniClubsAPI?.getAnnouncements) return;

    announcementsList.innerHTML = '<div class="announcement-card glass-card"><div class="announcement-content"><span class="announcement-date">Loading</span><h3>Fetching announcements...</h3><p>Please wait while the latest notices load.</p></div></div>';

    try {
        const response = await UniClubsAPI.getAnnouncements();
        const payload = getResponsePayload(response);
        const announcements = Array.isArray(payload) ? payload : [];

        renderAnnouncements(announcements);
    } catch (error) {
        announcementsList.innerHTML = '<div class="announcement-card glass-card"><div class="announcement-content"><span class="announcement-date">Unavailable</span><h3>Announcements could not be loaded</h3><p>Please try again later.</p></div></div>';
    }
}

function renderAnnouncements(announcements = []) {
    const announcementsList = document.getElementById('announcementsList');
    if (!announcementsList) return;

    if (!announcements.length) {
        announcementsList.innerHTML = '<div class="announcement-card glass-card"><div class="announcement-content"><span class="announcement-date">No notices</span><h3>No announcements yet</h3><p>Event notices shared by admins will appear here.</p></div></div>';
        return;
    }

    announcementsList.innerHTML = announcements.map(announcement => `
        <article class="announcement-card glass-card">
            <div class="announcement-content">
                <div class="announcement-copy">
                    <span class="announcement-date">${escapeAdminText(formatAdminLogDate(announcement.createdAt))}</span>
                    <h3>${escapeAdminText(announcement.title || 'Announcement')}</h3>
                    <p>${escapeAdminText(announcement.description || '')}</p>
                </div>
                <details class="announcement-poster-dropdown">
                    <summary>View poster</summary>
                    <div class="announcement-poster-frame">
                        <img src="${escapeAdminText(announcement.imageUrl)}" alt="${escapeAdminText(announcement.title || 'Announcement poster')}" class="announcement-image">
                    </div>
                </details>
            </div>
        </article>
    `).join('');
}

// Keep existing navigation functionality
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        // Prevent default and handle with JavaScript
        e.preventDefault();
        const section = link.getAttribute('href').substring(1); // Remove #
        if (section) {
            showSection(section);
        }
    });
});

// Add click events to hero buttons
heroButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        const section = button.getAttribute('href').substring(1); // Remove #
        if (section) {
            showSection(section);
        }
    });
});

// Add click events to dropdown items
dropdownItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.getAttribute('href').substring(1); // Remove #
        if (section) {
            showSection(section);
        }
    });
});

// Handle browser back/forward buttons
window.addEventListener('hashchange', function() {
    const sectionId = window.location.hash.substring(1) || 'home';
    showSection(sectionId);
});

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Hide loader on initial page load
    const loader = document.getElementById('pageLoader');
    if (loader) {
        loader.classList.add('active'); // Show initially
        setTimeout(() => {
            loader.classList.remove('active');
        }, 300); // Reduced to 300ms
    }
    
    // Show current hash section if present, otherwise home.
    const initialSection = window.location.hash.substring(1) || 'home';
    showSection(initialSection);
    
    // Animate stats on load
    animateStats();
    
    // Add scroll reveal animations
    setupScrollReveal();
    
    // Setup ripple effects
    setupRippleEffects();
});

// Animate stat numbers
function animateStats() {
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        if (!target) return;
        
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                stat.textContent = target;
                clearInterval(timer);
            } else {
                stat.textContent = Math.floor(current);
            }
        }, 30);
    });
}

// Setup scroll reveal animations
function setupScrollReveal() {
    const elements = document.querySelectorAll('.scroll-reveal');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, { threshold: 0.1 });
    
    elements.forEach(el => observer.observe(el));
}

// Setup ripple effects
function setupRippleEffects() {
    const rippleButtons = document.querySelectorAll('.ripple');
    
    rippleButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple-effect');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// Reveal elements when scrolled into view
function revealElements() {
    const reveals = document.querySelectorAll('.scroll-reveal');
    reveals.forEach(element => {
        const windowHeight = window.innerHeight;
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < windowHeight - elementVisible) {
            element.classList.add('revealed');
        }
    });
}

// Load profile data
function loadProfile() {
    // Profile data is handled by React
}

// Load attendance data
function loadAttendance() {
    window.refreshAttendanceHistory?.();
}

const adminFallbackState = {
    clubApprovalsHtml: '',
    recentEventsHtml: '',
    logsHtml: '',
    announcementsHtml: '',
};

let adminDataLoaded = false;
let adminActionInProgress = false;

// Admin UI Section: connects the existing admin panel to backend APIs.
function loadAdminDashboard() {
    setupAdminTabs();
    loadAdminData();
}

function setupAdminTabs() {
    const adminSection = document.getElementById('admin');
    if (!adminSection || adminSection.dataset.tabsReady === 'true') return;

    const tabs = adminSection.querySelectorAll('.admin-tab');
    const panels = adminSection.querySelectorAll('.admin-tab-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const selectedTab = tab.dataset.adminTab;

            tabs.forEach(item => {
                const isActive = item === tab;
                item.classList.toggle('active', isActive);
                item.setAttribute('aria-selected', String(isActive));
            });

            panels.forEach(panel => {
                const isActive = panel.dataset.adminPanel === selectedTab;
                panel.classList.toggle('active', isActive);
                panel.hidden = !isActive;
            });
        });
    });

    adminSection.dataset.tabsReady = 'true';
}

function getAdminMessageElement() {
    return document.getElementById('adminStatusMessage');
}

function setAdminMessage(message = '', type = '') {
    const messageElement = getAdminMessageElement();
    if (!messageElement) return;
    messageElement.textContent = message;
    messageElement.className = `auth-message admin-message ${type}`;
}

function getStoredAdminToken() {
    return window.UniClubsAPI?.getAuthToken?.() || sessionStorage.getItem('uniclubs_token') || '';
}

function getResponsePayload(response) {
    return response?.data || response || {};
}

function rememberAdminFallback() {
    const clubTable = document.getElementById('adminClubApprovalsTable');
    const recentEventsList = document.getElementById('adminRecentEventsList');
    const logsList = document.getElementById('adminLogsList');
    const announcementsList = document.getElementById('adminAnnouncementsList');

    if (clubTable && !adminFallbackState.clubApprovalsHtml) {
        adminFallbackState.clubApprovalsHtml = clubTable.innerHTML;
    }
    if (recentEventsList && !adminFallbackState.recentEventsHtml) {
        adminFallbackState.recentEventsHtml = recentEventsList.innerHTML;
    }
    if (logsList && !adminFallbackState.logsHtml) {
        adminFallbackState.logsHtml = logsList.innerHTML;
    }
    if (announcementsList && !adminFallbackState.announcementsHtml) {
        adminFallbackState.announcementsHtml = announcementsList.innerHTML;
    }
}

function restoreAdminFallback(reason = 'Admin API unavailable. Showing fallback sample data.') {
    const clubTable = document.getElementById('adminClubApprovalsTable');
    const recentEventsList = document.getElementById('adminRecentEventsList');
    const logsList = document.getElementById('adminLogsList');
    const announcementsList = document.getElementById('adminAnnouncementsList');

    if (clubTable && adminFallbackState.clubApprovalsHtml) {
        clubTable.innerHTML = adminFallbackState.clubApprovalsHtml;
        markAdminFallbackRows(clubTable);
    }
    if (recentEventsList && adminFallbackState.recentEventsHtml) {
        recentEventsList.innerHTML = adminFallbackState.recentEventsHtml;
    }
    if (logsList && adminFallbackState.logsHtml) {
        logsList.innerHTML = adminFallbackState.logsHtml;
    }
    if (announcementsList && adminFallbackState.announcementsHtml) {
        announcementsList.innerHTML = adminFallbackState.announcementsHtml;
    }

    setAdminMessage(reason, 'error');
}

function markAdminFallbackRows(container) {
    container.querySelectorAll('.admin-table-row:not(.admin-table-head)').forEach(row => {
        row.setAttribute('data-admin-fallback', 'true');
        const firstCell = row.querySelector('span');
        if (firstCell && !firstCell.textContent.includes('(fallback)')) {
            firstCell.textContent = `${firstCell.textContent} (fallback)`;
        }
        row.querySelectorAll('button').forEach(button => {
            button.disabled = true;
            button.title = 'Fallback data is not connected to backend';
        });
    });
}

function setAdminLoading(isLoading) {
    const clubTable = document.getElementById('adminClubApprovalsTable');
    const recentEventsList = document.getElementById('adminRecentEventsList');
    const logsList = document.getElementById('adminLogsList');
    const announcementsList = document.getElementById('adminAnnouncementsList');

    if (!isLoading) return;

    if (clubTable) {
        clubTable.innerHTML = `${getClubApprovalHeaderHtml()}${getAdminLoadingRowHtml('Loading club approvals...')}`;
    }
    if (recentEventsList) {
        recentEventsList.innerHTML = '<div class="admin-log-item"><span class="admin-log-time">Loading</span><span>Fetching recent events...</span></div>';
    }
    if (logsList) {
        logsList.innerHTML = '<div class="admin-log-item"><span class="admin-log-time">Loading</span><span>Fetching recent admin actions...</span></div>';
    }
    if (announcementsList) {
        announcementsList.innerHTML = '<div class="admin-log-item"><span class="admin-log-time">Loading</span><span>Fetching announcements...</span></div>';
    }
}

async function loadAdminData() {
    if (!isCurrentUserAdmin()) {
        setAdminMessage('Access denied. Admin only.', 'error');
        return;
    }

    const token = getStoredAdminToken();
    if (!token) {
        rememberAdminFallback();
        restoreAdminFallback('Login required. Admin token missing, so fallback sample data is shown.');
        return;
    }

    rememberAdminFallback();
    setAdminMessage('Loading admin data...', 'success');
    setAdminLoading(true);

    try {
        const [statsResponse, approvalsResponse, logsResponse, announcementsResponse, eventsResponse, clubsResponse] = await Promise.all([
            UniClubsAPI.getAdminStats(),
            UniClubsAPI.getAdminApprovals(),
            UniClubsAPI.getAdminLogs(),
            UniClubsAPI.getAnnouncements(),
            UniClubsAPI.getEvents(),
            UniClubsAPI.getClubs(),
        ]);

        const stats = getResponsePayload(statsResponse);
        const approvalsPayload = getResponsePayload(approvalsResponse);
        const logsPayload = getResponsePayload(logsResponse);
        const announcementsPayload = getResponsePayload(announcementsResponse);
        const eventsPayload = getResponsePayload(eventsResponse);
        const clubsPayload = getResponsePayload(clubsResponse);
        const approvals = Array.isArray(approvalsPayload) ? approvalsPayload : [];
        const logs = Array.isArray(logsPayload) ? logsPayload : [];
        const announcements = Array.isArray(announcementsPayload) ? announcementsPayload : [];
        const events = Array.isArray(eventsPayload) ? eventsPayload : eventsPayload.events || [];
        const clubs = Array.isArray(clubsPayload) ? clubsPayload : clubsPayload.clubs || [];

        renderAdminStats(stats);
        renderAdminApprovals(approvals);
        renderAdminLogs(logs);
        renderAdminAnnouncements(announcements);
        renderAdminEvents(events);
        populateAdminEventClubOptions(clubs);
        setAdminMessage();
        adminDataLoaded = true;
    } catch (error) {
        adminDataLoaded = false;
        restoreAdminFallback(error.message || 'Admin API failed. Showing fallback sample data.');
    }
}

function renderAdminStats(stats = {}) {
    const statMap = {
        totalClubs: stats.totalClubs,
        totalEvents: stats.totalEvents,
        pendingClubApprovals: stats.pendingClubApprovals,
        pendingEventApprovals: stats.pendingEventApprovals,
        totalUsers: stats.totalUsers,
    };

    Object.entries(statMap).forEach(([key, value]) => {
        const element = document.querySelector(`[data-admin-stat="${key}"]`);
        if (element && value !== undefined && value !== null) {
            element.textContent = value;
        }
    });
}

function renderAdminApprovals(approvals = []) {
    const clubApprovals = approvals.filter(approval => approval.type === 'CLUB' && approval.status === 'PENDING');
    const clubCount = document.getElementById('adminClubApprovalsCount');

    if (clubCount) clubCount.textContent = `${clubApprovals.length} pending`;

    renderClubApprovals(clubApprovals);
}

function getClubApprovalHeaderHtml() {
    return `
        <div class="admin-table-row admin-table-head">
            <span>Club Name</span>
            <span>Requested By</span>
            <span>Category</span>
            <span>Status</span>
            <span>Actions</span>
        </div>
    `;
}

function getAdminLoadingRowHtml(message) {
    return `
        <div class="admin-table-row">
            <span>${message}</span>
            <span>Please wait</span>
            <span class="admin-status-badge pending">Loading</span>
            <span></span>
            <span></span>
        </div>
    `;
}

function getAdminEmptyRowHtml(message, columns = 5) {
    const cells = Array.from({ length: columns }, (_, index) => `<span>${index === 0 ? message : ''}</span>`).join('');
    return `<div class="admin-table-row">${cells}</div>`;
}

function getApprovalLabel(approval, fallbackPrefix) {
    return approval.name || approval.title || approval.targetName || approval.targetId || fallbackPrefix;
}

function escapeAdminText(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function renderClubApprovals(clubApprovals = []) {
    const table = document.getElementById('adminClubApprovalsTable');
    if (!table) return;

    if (!clubApprovals.length) {
        table.innerHTML = `${getClubApprovalHeaderHtml()}${getAdminEmptyRowHtml('No club approvals found')}`;
        return;
    }

    table.innerHTML = getClubApprovalHeaderHtml() + clubApprovals.map(approval => `
        <div class="admin-table-row" data-approval-id="${escapeAdminText(approval.id)}">
            <span>${escapeAdminText(getApprovalLabel(approval, 'Club request'))}</span>
            <span>${escapeAdminText(approval.requestedByName || approval.requestedByEmail || approval.requestedBy || 'Unknown user')}</span>
            <span>${escapeAdminText(approval.category || approval.remarks || 'General')}</span>
            <span class="admin-status-badge pending">${escapeAdminText(approval.status || 'PENDING')}</span>
            <span class="admin-actions">
                <button type="button" class="btn admin-btn approve ripple" data-admin-action="approve" data-approval-id="${escapeAdminText(approval.id)}">Approve</button>
                <button type="button" class="btn admin-btn reject ripple" data-admin-action="reject" data-approval-id="${escapeAdminText(approval.id)}">Reject</button>
            </span>
        </div>
    `).join('');
}

function renderAdminLogs(logs = []) {
    const logsList = document.getElementById('adminLogsList');
    if (!logsList) return;

    if (!logs.length) {
        logsList.innerHTML = '<div class="admin-log-item"><span class="admin-log-time">No logs</span><span>No admin actions found yet.</span></div>';
        return;
    }

    logsList.innerHTML = logs.map(log => `
        <div class="admin-log-item">
            <span class="admin-log-time">${escapeAdminText(formatAdminLogDate(log.createdAt))}</span>
            <span>${escapeAdminText(log.action || 'Admin action')} ${log.targetType ? `(${escapeAdminText(log.targetType)})` : ''}</span>
        </div>
    `).join('');
}

function renderAdminAnnouncements(announcements = []) {
    const announcementsList = document.getElementById('adminAnnouncementsList');
    const announcementsCount = document.getElementById('adminAnnouncementsCount');
    if (!announcementsList) return;

    if (announcementsCount) {
        announcementsCount.textContent = `${announcements.length} notices`;
    }

    if (!announcements.length) {
        announcementsList.innerHTML = '<div class="admin-log-item"><span class="admin-log-time">No notices</span><span>No announcements have been created yet.</span></div>';
        return;
    }

    announcementsList.innerHTML = announcements.map(announcement => `
        <div class="admin-announcement-item">
            <img src="${escapeAdminText(announcement.imageUrl)}" alt="${escapeAdminText(announcement.title || 'Announcement poster')}" class="admin-announcement-thumb">
            <div>
                <span class="admin-log-time">${escapeAdminText(formatAdminLogDate(announcement.createdAt))}</span>
                <strong>${escapeAdminText(announcement.title || 'Announcement')}</strong>
                <p>${escapeAdminText(announcement.description || '')}</p>
            </div>
            <span class="admin-actions">
                <button type="button" class="btn admin-btn reject ripple" data-admin-action="delete-announcement" data-announcement-id="${escapeAdminText(announcement.id)}">Delete</button>
            </span>
        </div>
    `).join('');
}

function populateAdminEventClubOptions(clubs = []) {
    const select = document.getElementById('adminEventClub');
    if (!select) return;

    const currentValue = select.value;
    select.innerHTML = '<option value="">Select club</option>' + clubs.map(club => `
        <option value="${escapeAdminText(club._id || club.id)}">${escapeAdminText(club.name || 'Club')}</option>
    `).join('');

    if (currentValue && Array.from(select.options).some(option => option.value === currentValue)) {
        select.value = currentValue;
    }
}

function renderAdminEvents(events = []) {
    const eventsList = document.getElementById('adminRecentEventsList');
    const eventsCount = document.getElementById('adminEventsCount');
    if (!eventsList) return;

    if (eventsCount) {
        eventsCount.textContent = `${events.length} events`;
    }

    if (!events.length) {
        eventsList.innerHTML = '<div class="admin-log-item"><span class="admin-log-time">No events</span><span>Created events will appear on the student Events page.</span></div>';
        return;
    }

    eventsList.innerHTML = events.slice(0, 5).map(event => `
        <div class="admin-log-item">
            <span class="admin-log-time">${escapeAdminText(formatAdminApprovalDate(event.date) || 'Date TBA')}</span>
            <span>${escapeAdminText(event.title || 'Campus Event')} ${event.club?.name ? `(${escapeAdminText(event.club.name)})` : ''}</span>
        </div>
    `).join('');
}

function formatAdminLogDate(value) {
    if (!value) return 'Recent';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recent';
    return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function formatAdminApprovalDate(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

async function handleAdminApprovalAction(button) {
    if (adminActionInProgress) return;

    const action = button.dataset.adminAction;
    const approvalId = button.dataset.approvalId;
    const eventId = button.dataset.eventId;

    if (!approvalId || !action) return;

    adminActionInProgress = true;
    setAdminActionButtonsDisabled(true);
    setAdminMessage('Processing admin action...', 'success');

    try {
        if (action === 'approve-event') {
            const row = button.closest('.admin-table-row');
            const venueName = row?.querySelector('.admin-venue-input')?.value.trim();
            if (venueName && eventId) {
                await UniClubsAPI.assignAdminEventVenue(eventId, venueName);
            }
            await UniClubsAPI.approveAdminApproval(approvalId);
            showNotification('Event approval completed.', 'success');
        } else if (action === 'approve') {
            await UniClubsAPI.approveAdminApproval(approvalId);
            showNotification('Approval request approved.', 'success');
        } else if (action === 'reject') {
            await UniClubsAPI.rejectAdminApproval(approvalId);
            showNotification('Approval request rejected.', 'success');
        }

        setAdminMessage('Admin action completed. Refreshing data...', 'success');
        await loadAdminData();
    } catch (error) {
        setAdminMessage(error.message || 'Admin action failed.', 'error');
        showNotification(error.message || 'Admin action failed.', 'error');
    } finally {
        adminActionInProgress = false;
        setAdminActionButtonsDisabled(false);
    }
}

async function handleAdminAnnouncementSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    if (!form || !window.UniClubsAPI?.createAdminAnnouncement) return;

    const submitButton = document.getElementById('announcementSubmitButton');
    const formData = new FormData(form);

    try {
        if (submitButton) submitButton.disabled = true;
        setAdminMessage('Uploading announcement...', 'success');
        await UniClubsAPI.createAdminAnnouncement(formData);
        form.reset();
        showNotification('Announcement created successfully.', 'success');
        setAdminMessage('Announcement created. Refreshing list...', 'success');
        await loadAdminData();
        await loadAnnouncements();
    } catch (error) {
        setAdminMessage(error.message || 'Announcement upload failed.', 'error');
        showNotification(error.message || 'Announcement upload failed.', 'error');
    } finally {
        if (submitButton) submitButton.disabled = false;
    }
}

async function handleAdminEventSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    if (!form || !window.UniClubsAPI?.createAdminEvent) return;

    const submitButton = document.getElementById('adminEventSubmitButton');
    const formData = new FormData(form);
    const payload = {
        title: String(formData.get('title') || '').trim(),
        club: String(formData.get('club') || '').trim(),
        date: String(formData.get('date') || '').trim(),
        venue: String(formData.get('venue') || '').trim(),
        description: String(formData.get('description') || '').trim(),
    };

    try {
        if (submitButton) submitButton.disabled = true;
        setAdminMessage('Creating event...', 'success');
        await UniClubsAPI.createAdminEvent(payload);
        form.reset();
        showNotification('Event created successfully.', 'success');
        setAdminMessage('Event created. Refreshing events...', 'success');
        await loadAdminData();
        await loadEvents();
    } catch (error) {
        setAdminMessage(error.message || 'Event creation failed.', 'error');
        showNotification(error.message || 'Event creation failed.', 'error');
    } finally {
        if (submitButton) submitButton.disabled = false;
    }
}

async function handleDeleteAdminAnnouncement(button) {
    const announcementId = button.dataset.announcementId;
    if (!announcementId || !window.UniClubsAPI?.deleteAdminAnnouncement) return;

    try {
        button.disabled = true;
        setAdminMessage('Deleting announcement...', 'success');
        await UniClubsAPI.deleteAdminAnnouncement(announcementId);
        showNotification('Announcement deleted.', 'success');
        await loadAdminData();
        await loadAnnouncements();
    } catch (error) {
        button.disabled = false;
        setAdminMessage(error.message || 'Announcement delete failed.', 'error');
        showNotification(error.message || 'Announcement delete failed.', 'error');
    }
}

function setAdminActionButtonsDisabled(disabled) {
    document.querySelectorAll('#admin .admin-btn').forEach(button => {
        button.disabled = disabled;
    });
}

document.addEventListener('click', (event) => {
    const button = event.target.closest('#admin [data-admin-action]');
    if (!button) return;
    event.preventDefault();
    if (button.dataset.adminAction === 'delete-announcement') {
        handleDeleteAdminAnnouncement(button);
        return;
    }
    handleAdminApprovalAction(button);
});

const adminAnnouncementForm = document.getElementById('adminAnnouncementForm');
if (adminAnnouncementForm) {
    adminAnnouncementForm.addEventListener('submit', handleAdminAnnouncementSubmit);
}

const adminEventForm = document.getElementById('adminEventForm');
if (adminEventForm) {
    adminEventForm.addEventListener('submit', handleAdminEventSubmit);
}
