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
    if (typeof renderCategoryBreakdown === 'function') {
        renderCategoryBreakdown();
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
    const speed = 200;

    if (counters.length > 0) {
        const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = +counter.getAttribute('data-target');
                    counter.innerText = '0';
                    const updateCount = () => {
                        const count = +counter.innerText;
                        const inc = target / speed;
                        if (count < target) {
                            counter.innerText = Math.ceil(count + inc);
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
        counters.forEach(counter => counterObserver.observe(counter));
    }
});

/**
 * ============================================================================
 * Utility Functions
 * ============================================================================
 */
function showAlert(container, message, type = 'danger') {
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
    container.innerHTML = alertHTML;
}

function validateForm(name, email, description) {
    let errors = [];
    if (!name || name.trim() === '') errors.push("Name cannot be empty.");
    if (!email || email.trim() === '' || !email.includes('@')) errors.push("Please provide a valid email address containing '@'.");
    if (!description || description.trim().length < 10) errors.push("Description must be at least 10 characters long.");
    return errors;
}

/**
 * ============================================================================
 * Toast Notification System
 * ============================================================================
 */
function showToast(message, type = 'success') {
    let container = document.getElementById('cc-toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'cc-toast-container';
        container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
    }
    const icons = {
        success: 'bi-check-circle-fill text-success',
        danger: 'bi-exclamation-circle-fill text-danger',
        warning: 'bi-exclamation-triangle-fill text-warning',
        info: 'bi-info-circle-fill text-primary'
    };
    const toastId = 'toast-' + Date.now();
    const toastHTML = `
        <div id="${toastId}" class="toast cc-toast align-items-center border-0 shadow-lg" role="alert">
            <div class="d-flex align-items-center p-3">
                <i class="bi ${icons[type] || icons.info} fs-4 me-3"></i>
                <div class="toast-body fw-medium p-0">${message}</div>
                <button type="button" class="btn-close ms-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>`;
    container.insertAdjacentHTML('beforeend', toastHTML);
    const toastEl = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
    toast.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

/**
 * ============================================================================
 * Issues Data Layer
 * ============================================================================
 */
const dummyIssues = [
    { id: 1, title: 'Massive Pothole on 5th Ave', category: 'Infrastructure', location: '5th Ave & 42nd St', status: 'Pending', date: 'Oct 12, 2026', votes: 5, name: 'John Smith', email: 'john@email.com', description: 'Large pothole approximately 2 feet wide on the main road. Multiple vehicles have been damaged.' },
    { id: 2, title: 'Garbage not collected for a week', category: 'Garbage', location: 'Sunset Blvd, Block 4', status: 'In Progress', date: 'Oct 10, 2026', votes: 12, name: 'Sarah Johnson', email: 'sarah@email.com', description: 'The garbage bins in Block 4 have not been emptied for over a week. The area smells and attracts pests.' },
    { id: 3, title: 'Streetlight out in park', category: 'Electricity', location: 'Central Park South', status: 'Resolved', date: 'Oct 05, 2026', votes: 3, name: 'Mike Davis', email: 'mike@email.com', description: 'The main streetlight near the south entrance has been out for three days. Very dark at night.' },
    { id: 4, title: 'Burst water pipe flooding street', category: 'Water', location: 'Elm Street, Corner 12', status: 'Pending', date: 'Oct 14, 2026', votes: 20, name: 'Emily Chen', email: 'emily@email.com', description: 'A water pipe has burst near corner 12, flooding the entire intersection. Road is unusable.' },
    { id: 5, title: 'Fallen tree blocking sidewalk', category: 'Infrastructure', location: 'Maple Drive', status: 'Resolved', date: 'Oct 01, 2026', votes: 7, name: 'David Brown', email: 'david@email.com', description: 'A large tree has fallen across the sidewalk after the storm, completely blocking pedestrian access.' },
    { id: 6, title: 'Overflowing public bins', category: 'Garbage', location: 'Downtown Square', status: 'Pending', date: 'Oct 13, 2026', votes: 15, name: 'Lisa Wilson', email: 'lisa@email.com', description: 'All public bins in the downtown square are overflowing. Trash is scattered around the area.' },
    { id: 7, title: 'Exposed wiring near bus stop', category: 'Electricity', location: 'Station Road', status: 'In Progress', date: 'Oct 11, 2026', votes: 25, name: 'Alex Turner', email: 'alex@email.com', description: 'Exposed electrical wiring near the bus stop shelter. Extremely dangerous in wet weather.' },
    { id: 8, title: 'Leaking fire hydrant', category: 'Water', location: 'Pine Ave', status: 'Resolved', date: 'Sep 28, 2026', votes: 2, name: 'Rachel Green', email: 'rachel@email.com', description: 'Fire hydrant on Pine Ave has been leaking steadily for the past week, wasting water.' }
];

function getIssues() {
    const data = localStorage.getItem('cc-issues');
    if (data) {
        return JSON.parse(data);
    }
    localStorage.setItem('cc-issues', JSON.stringify(dummyIssues));
    return [...dummyIssues];
}

function saveIssue(issue) {
    const issues = getIssues();
    issues.unshift(issue);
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

/**
 * ============================================================================
 * Upvote System
 * ============================================================================
 */
function getVotedIssues() {
    return JSON.parse(localStorage.getItem('cc-voted') || '{}');
}

function hasVoted(issueId) {
    return !!getVotedIssues()[issueId];
}

function toggleVote(issueId) {
    const voted = getVotedIssues();
    const issues = getIssues();
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    if (voted[issueId]) {
        delete voted[issueId];
        issue.votes = Math.max(0, (issue.votes || 0) - 1);
        showToast('Vote removed', 'info');
    } else {
        voted[issueId] = true;
        issue.votes = (issue.votes || 0) + 1;
        showToast('Vote registered! 👍', 'success');
    }

    localStorage.setItem('cc-voted', JSON.stringify(voted));
    localStorage.setItem('cc-issues', JSON.stringify(issues));

    if (typeof window.refreshCurrentView === 'function') window.refreshCurrentView();
    renderRecentIssues();
    renderCategoryBreakdown();
}

/**
 * ============================================================================
 * Issue Detail Modal
 * ============================================================================
 */
function showIssueDetail(issueId) {
    const issues = getIssues();
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    const modal = document.getElementById('issueDetailModal');
    if (!modal) return;

    modal.querySelector('#detailTitle').textContent = issue.title;
    modal.querySelector('#detailCategory').innerHTML = '<i class="bi ' + getCategoryIcon(issue.category) + ' me-2"></i>' + issue.category;
    modal.querySelector('#detailLocation').innerHTML = '<i class="bi bi-geo-alt-fill me-2"></i>' + issue.location;
    modal.querySelector('#detailDate').innerHTML = '<i class="bi bi-calendar3 me-2"></i>' + issue.date;
    modal.querySelector('#detailStatus').innerHTML = '<span class="badge ' + getStatusBadgeClass(issue.status) + ' rounded-pill px-3 py-2">' + issue.status + '</span>';
    modal.querySelector('#detailDescription').textContent = issue.description || 'No description provided.';
    modal.querySelector('#detailSubmitter').textContent = issue.name || 'Anonymous';

    const statusSelect = modal.querySelector('#detailStatusSelect');
    if (statusSelect) statusSelect.value = issue.status;

    modal.setAttribute('data-issue-id', issueId);

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

/**
 * ============================================================================
 * Status Update & Delete
 * ============================================================================
 */
function updateIssueStatus(issueId, newStatus) {
    const issues = getIssues();
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    issue.status = newStatus;
    localStorage.setItem('cc-issues', JSON.stringify(issues));

    showToast('Status updated to "' + newStatus + '"', 'success');

    if (typeof window.refreshCurrentView === 'function') window.refreshCurrentView();
    renderRecentIssues();
    updateHomepageStats();
    renderCategoryBreakdown();
}

function deleteIssue(issueId) {
    let issues = getIssues();
    issues = issues.filter(i => i.id !== issueId);
    localStorage.setItem('cc-issues', JSON.stringify(issues));

    const voted = getVotedIssues();
    delete voted[issueId];
    localStorage.setItem('cc-voted', JSON.stringify(voted));

    showToast('Issue deleted successfully', 'danger');

    const modal = document.getElementById('issueDetailModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }

    if (typeof window.refreshCurrentView === 'function') window.refreshCurrentView();
    renderRecentIssues();
    updateHomepageStats();
    renderCategoryBreakdown();
}

/**
 * ============================================================================
 * Export to CSV
 * ============================================================================
 */
function exportToCSV() {
    const issues = getIssues();
    if (issues.length === 0) {
        showToast('No issues to export', 'warning');
        return;
    }

    const headers = ['ID', 'Title', 'Category', 'Location', 'Status', 'Date', 'Votes', 'Submitter', 'Description'];
    const rows = issues.map(i => [
        i.id,
        '"' + (i.title || '').replace(/"/g, '""') + '"',
        i.category,
        '"' + (i.location || '').replace(/"/g, '""') + '"',
        i.status, i.date, i.votes || 0,
        '"' + (i.name || 'Anonymous').replace(/"/g, '""') + '"',
        '"' + (i.description || '').replace(/"/g, '""') + '"'
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'community-connect-issues-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    URL.revokeObjectURL(url);

    showToast('Exported ' + issues.length + ' issues to CSV', 'success');
}

/**
 * ============================================================================
 * Category Breakdown Analytics
 * ============================================================================
 */
function renderCategoryBreakdown() {
    const container = document.getElementById('categoryBreakdownContainer');
    if (!container) return;

    const issues = getIssues();
    const categories = ['Garbage', 'Water', 'Infrastructure', 'Electricity', 'Other'];
    const colors = { 'Garbage': 'bg-success', 'Water': 'bg-primary', 'Infrastructure': 'bg-warning', 'Electricity': 'bg-danger', 'Other': 'bg-secondary' };
    const textColors = { 'Garbage': 'text-success', 'Water': 'text-primary', 'Infrastructure': 'text-warning', 'Electricity': 'text-danger', 'Other': 'text-secondary' };
    const total = issues.length || 1;

    container.innerHTML = '';
    categories.forEach(cat => {
        const count = issues.filter(i => i.category === cat).length;
        const pct = Math.round((count / total) * 100);
        if (count === 0) return;

        const html = '<div class="mb-3">' +
            '<div class="d-flex justify-content-between align-items-center mb-1">' +
            '<span class="fw-medium small"><i class="bi ' + getCategoryIcon(cat) + ' me-2 ' + (textColors[cat] || 'text-secondary') + '"></i>' + cat + '</span>' +
            '<span class="text-muted small fw-bold">' + count + ' issues (' + pct + '%)</span></div>' +
            '<div class="progress rounded-pill" style="height: 10px;">' +
            '<div class="progress-bar ' + (colors[cat] || 'bg-secondary') + ' rounded-pill cc-analytics-bar" role="progressbar" style="width: 0%" data-target-width="' + pct + '%"></div>' +
            '</div></div>';
        container.insertAdjacentHTML('beforeend', html);
    });

    setTimeout(() => {
        container.querySelectorAll('.cc-analytics-bar').forEach(bar => {
            bar.style.width = bar.getAttribute('data-target-width');
        });
    }, 300);
}

/**
 * ============================================================================
 * Rendering Functions
 * ============================================================================
 */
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

function buildIssueCard(issue) {
    const voted = hasVoted(issue.id);
    return '<div class="col-md-6 col-lg-4">' +
        '<div class="card border-0 shadow-sm rounded-4 h-100 cc-stat-card cc-issue-card transition-all" onclick="showIssueDetail(' + issue.id + ')" role="button">' +
        '<div class="card-body p-4 d-flex flex-column">' +
        '<div class="d-flex justify-content-between align-items-start mb-3">' +
        '<span class="badge ' + getStatusBadgeClass(issue.status) + ' rounded-pill px-3 py-2 fw-medium">' + issue.status + '</span>' +
        '<small class="text-muted fw-medium">' + issue.date + '</small></div>' +
        '<h5 class="fw-bold mb-3 flex-grow-1">' + issue.title + '</h5>' +
        '<div class="d-flex align-items-center mb-2 text-muted small">' +
        '<i class="bi ' + getCategoryIcon(issue.category) + ' me-2"></i>' +
        '<span class="fw-medium">' + issue.category + '</span></div>' +
        '<div class="d-flex align-items-center mb-3 text-muted small">' +
        '<i class="bi bi-geo-alt-fill me-2"></i><span>' + issue.location + '</span></div>' +
        '<div class="d-flex align-items-center justify-content-between mt-auto pt-2 border-top">' +
        '<button class="btn btn-sm cc-vote-btn ' + (voted ? 'voted' : '') + ' rounded-pill px-3" onclick="event.stopPropagation(); toggleVote(' + issue.id + ')">' +
        '<i class="bi ' + (voted ? 'bi-heart-fill' : 'bi-heart') + ' me-1"></i><span>' + (issue.votes || 0) + '</span></button>' +
        '<small class="text-muted"><i class="bi bi-eye me-1"></i>View Details</small>' +
        '</div></div></div></div>';
}

function renderRecentIssues() {
    const container = document.getElementById('recentIssuesContainer');
    if (!container) return;

    const issues = getIssues().slice(0, 3);
    container.innerHTML = '';

    if (issues.length === 0) {
        container.innerHTML = '<div class="col-12 text-center text-muted py-4">No recent issues reported.</div>';
        return;
    }

    issues.forEach(issue => {
        container.insertAdjacentHTML('beforeend', buildIssueCard(issue));
    });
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
            container.insertAdjacentHTML('beforeend', buildIssueCard(issue));
        });
    }
}

/**
 * ============================================================================
 * Issues Page: Filtering, Sorting, and Actions
 * ============================================================================
 */
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortSelect = document.getElementById('sortSelect');
    const statusFilters = document.querySelectorAll('.filter-status');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    const exportBtn = document.getElementById('exportCSVBtn');

    let currentStatus = 'All';
    let currentSort = 'newest';

    if (searchInput && categoryFilter) {
        let allIssues = getIssues();
        renderIssues(allIssues);

        const filterIssues = () => {
            allIssues = getIssues();
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;

            let filtered = allIssues.filter(issue => {
                const matchesSearch = issue.title.toLowerCase().includes(searchTerm) ||
                    issue.location.toLowerCase().includes(searchTerm);
                const matchesCategory = category === 'All' || issue.category === category;
                const matchesStatus = currentStatus === 'All' || issue.status === currentStatus;
                return matchesSearch && matchesCategory && matchesStatus;
            });

            // Sort
            if (currentSort === 'newest') filtered.sort((a, b) => b.id - a.id);
            else if (currentSort === 'oldest') filtered.sort((a, b) => a.id - b.id);
            else if (currentSort === 'most-voted') filtered.sort((a, b) => (b.votes || 0) - (a.votes || 0));

            renderIssues(filtered);
        };

        window.refreshCurrentView = filterIssues;

        searchInput.addEventListener('input', filterIssues);
        categoryFilter.addEventListener('change', filterIssues);

        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                currentSort = sortSelect.value;
                filterIssues();
            });
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', exportToCSV);
        }

        if (statusFilters.length > 0) {
            statusFilters.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    statusFilters.forEach(b => b.classList.remove('active', 'shadow-sm'));
                    const target = e.currentTarget;
                    target.classList.add('active', 'shadow-sm');
                    currentStatus = target.getAttribute('data-status');
                    filterIssues();
                });
            });
        }

        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                searchInput.value = '';
                categoryFilter.value = 'All';
                if (sortSelect) { sortSelect.value = 'newest'; currentSort = 'newest'; }

                if (statusFilters.length > 0) {
                    statusFilters.forEach(b => b.classList.remove('active', 'shadow-sm'));
                    statusFilters[0].classList.add('active', 'shadow-sm');
                }

                currentStatus = 'All';
                filterIssues();

                const emptyStateClearBtn = document.getElementById('emptyStateClearFiltersBtn');
                clearFiltersBtn.classList.add('animating-fill');
                if (emptyStateClearBtn) emptyStateClearBtn.classList.add('animating-fill');
                setTimeout(() => {
                    clearFiltersBtn.classList.remove('animating-fill');
                    if (emptyStateClearBtn) emptyStateClearBtn.classList.remove('animating-fill');
                }, 800);
            });
        }
    }

    // Detail Modal Save & Delete Actions
    const detailSaveBtn = document.getElementById('detailSaveStatus');
    const detailDeleteBtn = document.getElementById('detailDeleteBtn');

    if (detailSaveBtn) {
        detailSaveBtn.addEventListener('click', () => {
            const modal = document.getElementById('issueDetailModal');
            const issueId = parseInt(modal.getAttribute('data-issue-id'));
            const newStatus = document.getElementById('detailStatusSelect').value;
            updateIssueStatus(issueId, newStatus);
            modal.querySelector('#detailStatus').innerHTML = '<span class="badge ' + getStatusBadgeClass(newStatus) + ' rounded-pill px-3 py-2">' + newStatus + '</span>';
        });
    }

    if (detailDeleteBtn) {
        detailDeleteBtn.addEventListener('click', () => {
            const modal = document.getElementById('issueDetailModal');
            const issueId = parseInt(modal.getAttribute('data-issue-id'));
            if (confirm('Are you sure you want to delete this issue? This cannot be undone.')) {
                deleteIssue(issueId);
            }
        });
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

validateTheme();

document.addEventListener('DOMContentLoaded', () => {
    validateTheme();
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

    const currentActiveLink = document.querySelector('.cc-navbar .nav-link.active');
    if (currentActiveLink) currentActiveLink.classList.remove('active');

    const prevPath = localStorage.getItem('cc-prev-nav-path') || '';
    const currentPath = window.location.pathname;

    let previousLinkNode = null;
    let targetLinkNode = null;

    navLinks.forEach(link => {
        const linkPath = new URL(link.href).pathname;
        if (prevPath && linkPath === prevPath) previousLinkNode = link;
        if (link.href === window.location.href || linkPath === currentPath) targetLinkNode = link;

        link.addEventListener('click', (e) => {
            if (link.href === window.location.href) return;
            localStorage.setItem('cc-prev-nav-path', currentPath);
            const activeLink = document.querySelector('.cc-navbar .nav-link.active');
            if (activeLink && activeLink !== link) activeLink.classList.remove('active');
            link.classList.add('active');
        });
    });

    requestAnimationFrame(() => {
        if (previousLinkNode && previousLinkNode !== targetLinkNode) {
            previousLinkNode.classList.add('no-transition', 'animating-out');
            void previousLinkNode.offsetWidth;
            previousLinkNode.classList.remove('no-transition', 'animating-out');
        }
        if (targetLinkNode) {
            setTimeout(() => targetLinkNode.classList.add('active'), 50);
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
        const revealOptions = { root: null, rootMargin: '0px 0px -50px 0px', threshold: 0.1 };
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, revealOptions);
        reveals.forEach(reveal => revealObserver.observe(reveal));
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

    requestAnimationFrame(() => wrapper.classList.add('active'));

    const links = document.querySelectorAll('a[href]:not([target="_blank"]):not([href^="#"]):not([href^="mailto:"]):not([href^="tel:"])');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const url = new URL(link.href, window.location.href);
            if (url.origin === window.location.origin) {
                if (link.hasAttribute('data-bs-toggle') || link.classList.contains('cc-modal-close') || link.closest('.modal')) return;
                if (url.pathname === window.location.pathname && url.hash !== '') return;

                e.preventDefault();
                wrapper.classList.remove('active');
                wrapper.classList.add('exit');
                setTimeout(() => { window.location.href = link.href; }, 200);
            }
        });
    });
});
