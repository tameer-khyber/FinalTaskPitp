/**
 * Community Connect - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Data Setup For Homepage
    if (typeof updateHomepageStats === 'function') {
        updateHomepageStats();
    }
    if (typeof renderRecentIssues === 'function') {
        renderRecentIssues();
    }

    // 2. Navbar Scroll Effect
    const navbar = document.querySelector('.cc-navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // 3. Animated Counter for Statistics (Homepage)
    const counters = document.querySelectorAll('.cc-counter');
    const speed = 200; // The lower the slower

    if (counters.length > 0) {
        // Intersection Observer to trigger animation when visible
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };

        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = +counter.getAttribute('data-target');
                    counter.innerText = '0'; // Reset counter text before animating

                    const updateCount = () => {
                        const count = +counter.innerText;

                        // Lower inc to slow and higher to speed up
                        const inc = target / speed;

                        // Check if target is reached
                        if (count < target) {
                            // Add inc to count and output in counter
                            counter.innerText = Math.ceil(count + inc);
                            // Call function every ms
                            setTimeout(updateCount, 10);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    updateCount();
                    observer.unobserve(counter);
                }
            });
        }, observerOptions);

        counters.forEach(counter => {
            counterObserver.observe(counter);
        });
    }
});

/**
 * Utility: Show Bootstrap Alert
 * @param {HTMLElement} container - DOM element to append the alert to
 * @param {string} message - Alert message
 * @param {string} type - Bootstrap alert type (success, danger, warning)
 */
function showAlert(container, message, type = 'danger') {
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    container.innerHTML = alertHTML;
}

/**
 * Validation logic shared between forms
 */
function validateForm(name, email, description) {
    let errors = [];

    if (!name || name.trim() === '') {
        errors.push("Name cannot be empty.");
    }

    if (!email || email.trim() === '' || !email.includes('@')) {
        errors.push("Please provide a valid email address containing '@'.");
    }

    if (!description || description.trim().length < 10) {
        errors.push("Description must be at least 10 characters long.");
    }

    return errors;
}

/**
 * ============================================================================
 * Issues Dynamic Rendering and Filtering Logic
 * ============================================================================
 */
const dummyIssues = [
    { id: 1, title: 'Massive Pothole on 5th Ave', category: 'Infrastructure', location: '5th Ave & 42nd St', status: 'Pending', date: 'Oct 12, 2026' },
    { id: 2, title: 'Garbage not collected for a week', category: 'Garbage', location: 'Sunset Blvd, Block 4', status: 'In Progress', date: 'Oct 10, 2026' },
    { id: 3, title: 'Streetlight out in park', category: 'Electricity', location: 'Central Park South', status: 'Resolved', date: 'Oct 05, 2026' },
    { id: 4, title: 'Burst water pipe flooding street', category: 'Water', location: 'Elm Street, Corner 12', status: 'Pending', date: 'Oct 14, 2026' },
    { id: 5, title: 'Fallen tree blocking sidewalk', category: 'Infrastructure', location: 'Maple Drive', status: 'Resolved', date: 'Oct 01, 2026' },
    { id: 6, title: 'Overflowing public bins', category: 'Garbage', location: 'Downtown Square', status: 'Pending', date: 'Oct 13, 2026' },
    { id: 7, title: 'Exposed wiring near bus stop', category: 'Electricity', location: 'Station Road', status: 'In Progress', date: 'Oct 11, 2026' },
    { id: 8, title: 'Leaking fire hydrant', category: 'Water', location: 'Pine Ave', status: 'Resolved', date: 'Sep 28, 2026' }
];

function getIssues() {
    const data = localStorage.getItem('cc-issues');
    if (data) {
        return JSON.parse(data);
    }
    // Fallback to dummy issues on first load to make it look active
    localStorage.setItem('cc-issues', JSON.stringify(dummyIssues));
    return dummyIssues;
}

function saveIssue(issue) {
    const issues = getIssues();
    issues.unshift(issue); // Add new issue to the top
    localStorage.setItem('cc-issues', JSON.stringify(issues));
}

function updateHomepageStats() {
    const issues = getIssues();
    const totalCount = issues.length;
    const pendingCount = issues.filter(i => i.status === 'Pending' || i.status === 'In Progress').length;
    const resolvedCount = issues.filter(i => i.status === 'Resolved').length;

    const statTotal = document.getElementById('stat-total');
    const statPending = document.getElementById('stat-pending');
    const statResolved = document.getElementById('stat-resolved');

    if (statTotal) statTotal.setAttribute('data-target', totalCount);
    if (statPending) statPending.setAttribute('data-target', pendingCount);
    if (statResolved) statResolved.setAttribute('data-target', resolvedCount);
}

function renderRecentIssues() {
    const container = document.getElementById('recentIssuesContainer');
    if (!container) return; // Only runs on pages with the recent container

    // Get latest 3 issues
    const issues = getIssues().slice(0, 3);
    container.innerHTML = '';

    if (issues.length === 0) {
        container.innerHTML = '<div class="col-12 text-center text-muted py-4">No recent issues reported.</div>';
        return;
    }

    issues.forEach(issue => {
        const cardHTML = `
            <div class="col-md-6 col-lg-4">
                <div class="card border-0 shadow-sm rounded-4 h-100 cc-stat-card transition-all">
                    <div class="card-body p-4 d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="badge ${getStatusBadgeClass(issue.status)} rounded-pill px-3 py-2 fw-medium">
                                ${issue.status}
                            </span>
                            <small class="text-muted fw-medium">${issue.date}</small>
                        </div>
                        <h5 class="fw-bold mb-3 flex-grow-1">${issue.title}</h5>
                        
                        <div class="d-flex align-items-center mb-2 text-muted small">
                            <i class="bi ${getCategoryIcon(issue.category)} me-2"></i>
                            <span class="fw-medium">${issue.category}</span>
                        </div>
                        
                        <div class="d-flex align-items-center text-muted small">
                            <i class="bi bi-geo-alt-fill me-2"></i>
                            <span>${issue.location}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', cardHTML);
    });
}

function getStatusBadgeClass(status) {
    switch (status) {
        case 'Pending': return 'bg-danger-subtle text-danger';
        case 'In Progress': return 'bg-warning-subtle text-warning';
        case 'Resolved': return 'bg-success-subtle text-success';
        default: return 'bg-secondary-subtle text-secondary';
    }
}

function getCategoryIcon(category) {
    switch (category) {
        case 'Garbage': return 'bi-trash3-fill';
        case 'Water': return 'bi-droplet-fill';
        case 'Infrastructure': return 'bi-cone-striped';
        case 'Electricity': return 'bi-lightning-charge-fill';
        default: return 'bi-clipboard-fill';
    }
}

function renderIssues(issues) {
    const container = document.getElementById('issuesContainer');
    const noIssues = document.getElementById('noIssuesMessage');

    if (!container) return;

    container.innerHTML = '';

    if (issues.length === 0) {
        noIssues.classList.remove('d-none');
    } else {
        noIssues.classList.add('d-none');
        issues.forEach(issue => {
            const cardHTML = `
                <div class="col-md-6 col-lg-4">
                    <div class="card border-0 shadow-sm rounded-4 h-100 cc-stat-card transition-all">
                        <div class="card-body p-4 d-flex flex-column">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <span class="badge ${getStatusBadgeClass(issue.status)} rounded-pill px-3 py-2 fw-medium">
                                    ${issue.status}
                                </span>
                                <small class="text-muted fw-medium">${issue.date}</small>
                            </div>
                            <h5 class="fw-bold mb-3 flex-grow-1">${issue.title}</h5>
                            
                            <div class="d-flex align-items-center mb-2 text-muted small">
                                <i class="bi ${getCategoryIcon(issue.category)} me-2"></i>
                                <span class="fw-medium">${issue.category}</span>
                            </div>
                            
                            <div class="d-flex align-items-center text-muted small">
                                <i class="bi bi-geo-alt-fill me-2"></i>
                                <span>${issue.location}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', cardHTML);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const statusFilters = document.querySelectorAll('.filter-status');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');

    let currentStatus = 'All';

    if (searchInput && categoryFilter) {
        // Initial Render dynamically getting issues
        let allIssues = getIssues();
        renderIssues(allIssues);

        // Filter logic
        const filterIssues = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;

            const filtered = allIssues.filter(issue => {
                const matchesSearch = issue.title.toLowerCase().includes(searchTerm) ||
                    issue.location.toLowerCase().includes(searchTerm);
                const matchesCategory = category === 'All' || issue.category === category;
                const matchesStatus = currentStatus === 'All' || issue.status === currentStatus;

                return matchesSearch && matchesCategory && matchesStatus;
            });

            renderIssues(filtered);
        };

        searchInput.addEventListener('input', filterIssues);
        categoryFilter.addEventListener('change', filterIssues);

        // Status Filter Logic
        if (statusFilters.length > 0) {
            statusFilters.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    // Update active state
                    statusFilters.forEach(b => {
                        b.classList.remove('active', 'shadow-sm');
                    });

                    const target = e.currentTarget;
                    target.classList.add('active', 'shadow-sm');

                    currentStatus = target.getAttribute('data-status');
                    filterIssues();
                });
            });
        }

        // Clear Filters Logic
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                searchInput.value = '';
                categoryFilter.value = 'All';

                if (statusFilters.length > 0) {
                    statusFilters.forEach(b => {
                        b.classList.remove('active', 'shadow-sm');
                    });
                    statusFilters[0].classList.add('active', 'shadow-sm');
                }

                currentStatus = 'All';
                filterIssues();

                // Trigger the fill-and-empty animation for Clear Filters buttons
                const emptyStateClearBtn = document.getElementById('emptyStateClearFiltersBtn');

                clearFiltersBtn.classList.add('animating-fill');
                if (emptyStateClearBtn) emptyStateClearBtn.classList.add('animating-fill');

                setTimeout(() => {
                    clearFiltersBtn.classList.remove('animating-fill');
                    if (emptyStateClearBtn) emptyStateClearBtn.classList.remove('animating-fill');
                }, 800); // 800ms matches the clip-path transition duration
            });
        }
    }
});

/**
 * ============================================================================
 * Dark Theme Switcher Logic
 * ============================================================================
 */
function validateTheme() {
    const htmlElement = document.documentElement;
    const savedTheme = localStorage.getItem('cc-theme') || 'light';
    htmlElement.setAttribute('data-bs-theme', savedTheme);
}

// Initial set to prevent flash
validateTheme();

document.addEventListener('DOMContentLoaded', () => {
    // Re-verify on load just in case
    validateTheme();

    // Bind button
    const themeToggles = document.querySelectorAll('.cc-theme-toggle');
    themeToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const htmlElement = document.documentElement;
            const currentTheme = htmlElement.getAttribute('data-bs-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            htmlElement.setAttribute('data-bs-theme', newTheme);
            localStorage.setItem('cc-theme', newTheme);
        });
    });
});

/**
 * ============================================================================
 * Cross-Page Navbar Fill Animation
 * ============================================================================
 */
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.cc-navbar .nav-link');
    if (!navLinks.length) return;

    // Remove active class initially so we can animate it IN
    const currentActiveLink = document.querySelector('.cc-navbar .nav-link.active');
    if (currentActiveLink) {
        currentActiveLink.classList.remove('active');
    }

    // Get the previous page path from localStorage or document referrer
    const prevPath = localStorage.getItem('cc-prev-nav-path') || '';
    const currentPath = window.location.pathname;

    let previousLinkNode = null;
    let targetLinkNode = null;

    navLinks.forEach(link => {
        const linkPath = new URL(link.href).pathname;

        // Find which link matches the previous page
        if (prevPath && linkPath === prevPath) {
            previousLinkNode = link;
        }

        // Find which link matches the current page
        if (link.href === window.location.href || linkPath === currentPath) {
            targetLinkNode = link;
        }

        // On Click, store this as our "previous" path for the next page load
        link.addEventListener('click', (e) => {
            // If we're just clicking the same page, do nothing special
            if (link.href === window.location.href) return;

            localStorage.setItem('cc-prev-nav-path', currentPath);

            // Provide instant visual feedback on the current page while the browser navigates
            const activeLink = document.querySelector('.cc-navbar .nav-link.active');
            if (activeLink && activeLink !== link) {
                activeLink.classList.remove('active');
            }
            link.classList.add('active');
        });
    });

    // Animate logic on brand new page load
    requestAnimationFrame(() => {
        // Force the previous link to instantly show as filled (no transition),
        if (previousLinkNode && previousLinkNode !== targetLinkNode) {
            previousLinkNode.classList.add('no-transition', 'animating-out');

            // Force browser layout reflow so the 150% clip-path applies instantly
            void previousLinkNode.offsetWidth;

            // Remove classes so it smoothly transitions backwards from 150% to 0%
            previousLinkNode.classList.remove('no-transition', 'animating-out');
        }

        // Trigger the slow fill animation on the current page's actual target link
        if (targetLinkNode) {
            setTimeout(() => {
                targetLinkNode.classList.add('active');
            }, 50);
        }
    });
});

/**
 * ============================================================================
 * Scroll Reveal Animations Logic
 * ============================================================================
 */
document.addEventListener('DOMContentLoaded', () => {
    const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

    if (reveals.length > 0) {
        const revealOptions = {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0.1
        };

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Optional: Unobserve if you only want it to animate once
                    observer.unobserve(entry.target);
                }
            });
        }, revealOptions);

        reveals.forEach(reveal => {
            revealObserver.observe(reveal);
        });
    }
});

/**
 * ============================================================================
 * Page Transition Animations
 * ============================================================================
 */
document.addEventListener('DOMContentLoaded', () => {
    const wrapper = document.getElementById('cc-page-transition-wrapper');
    if (!wrapper) return;

    // Trigger Enter Animation smoothly right after paint
    requestAnimationFrame(() => {
        wrapper.classList.add('active');
    });

    // Intercept generic links for Exit Animation
    const links = document.querySelectorAll('a[href]:not([target="_blank"]):not([href^="#"]):not([href^="mailto:"]):not([href^="tel:"])');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            // Check if it's an internal link
            const url = new URL(link.href, window.location.href);
            if (url.origin === window.location.origin) {
                // Ignore clicks if the link is meant to open a modal (like some Bootstrap buttons)
                if (link.hasAttribute('data-bs-toggle') || link.classList.contains('cc-modal-close') || link.closest('.modal')) {
                    return;
                }

                // Allow default if it's the exact same page path + hash (like simple anchor jumps)
                if (url.pathname === window.location.pathname && url.hash !== '') {
                    return;
                }

                e.preventDefault();

                // Trigger Exit Animation
                wrapper.classList.remove('active');
                wrapper.classList.add('exit');

                // Wait for the CSS transition (0.2s) before actually navigating
                setTimeout(() => {
                    window.location.href = link.href;
                }, 200);
            }
        });
    });
});
