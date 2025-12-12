// Projects Page JavaScript

class ProjectsPage {
    constructor() {
        this.projectsContainer = document.getElementById('projectsContainer');
        this.filterTags = document.getElementById('filterTags');
        this.projectSearch = document.getElementById('projectSearch');
        this.projectsEmpty = document.getElementById('projectsEmpty');
        this.resetFiltersBtn = document.getElementById('resetFilters');
        this.pagination = document.getElementById('pagination');
        this.projectModal = document.getElementById('projectModal');
        this.modalClose = document.getElementById('modalClose');
        this.modalBody = document.getElementById('modalBody');
        
        this.projects = [];
        this.filteredProjects = [];
        this.currentPage = 1;
        this.projectsPerPage = 6;
        this.currentFilter = 'all';
        this.currentSearch = '';
        this.tags = new Set();
        
        if (this.projectsContainer) {
            this.init();
        }
    }
    
    async init() {
        await this.loadProjects();
        this.setupEventListeners();
        this.renderProjects();
        this.renderFilterTags();
        this.renderPagination();
    }
    
    async loadProjects() {
        try {
            const response = await fetch('../data/projects.json');
            this.projects = await response.json();
            this.filteredProjects = [...this.projects];
            
            // Extract unique tags
            this.projects.forEach(project => {
                project.tags.forEach(tag => this.tags.add(tag));
            });
            
        } catch (error) {
            console.error('Error loading projects:', error);
            this.showErrorMessage();
        }
    }
    
    setupEventListeners() {
        // Filter tags
        if (this.filterTags) {
            this.filterTags.addEventListener('click', (e) => {
                if (e.target.classList.contains('filter-tag')) {
                    this.handleFilterClick(e.target);
                }
            });
        }
        
        // Search input
        if (this.projectSearch) {
            this.projectSearch.addEventListener('input', 
                this.debounce(() => this.handleSearch(), 300)
            );
        }
        
        // Reset filters
        if (this.resetFiltersBtn) {
            this.resetFiltersBtn.addEventListener('click', () => this.resetFilters());
        }
        
        // Modal close
        if (this.modalClose) {
            this.modalClose.addEventListener('click', () => this.closeModal());
        }
        
        // Close modal on outside click
        if (this.projectModal) {
            this.projectModal.addEventListener('click', (e) => {
                if (e.target === this.projectModal) {
                    this.closeModal();
                }
            });
        }
        
        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.projectModal.classList.contains('active')) {
                this.closeModal();
            }
        });
        
        // Project container events (delegation)
        if (this.projectsContainer) {
            this.projectsContainer.addEventListener('click', (e) => {
                // View project button
                if (e.target.closest('.view-project')) {
                    const btn = e.target.closest('.view-project');
                    const projectId = btn.dataset.id;
                    this.openProjectModal(projectId);
                }
                
                // Live demo button
                if (e.target.closest('.project-demo-btn')) {
                    const btn = e.target.closest('.project-demo-btn');
                    const url = btn.dataset.url;
                    window.open(url, '_blank');
                }
            });
        }
        
        // Pagination events (delegation)
        if (this.pagination) {
            this.pagination.addEventListener('click', (e) => {
                if (e.target.classList.contains('pagination-btn')) {
                    const page = parseInt(e.target.dataset.page);
                    if (page) {
                        this.goToPage(page);
                    }
                }
            });
        }
    }
    
    handleFilterClick(clickedTag) {
        // Update active state
        document.querySelectorAll('.filter-tag').forEach(tag => {
            tag.classList.remove('active');
        });
        clickedTag.classList.add('active');
        
        // Update filter
        this.currentFilter = clickedTag.dataset.filter;
        this.currentPage = 1;
        this.applyFilters();
        this.renderProjects();
        this.renderPagination();
    }
    
    handleSearch() {
        this.currentSearch = this.projectSearch.value.toLowerCase().trim();
        this.currentPage = 1;
        this.applyFilters();
        this.renderProjects();
        this.renderPagination();
    }
    
    applyFilters() {
        this.filteredProjects = this.projects.filter(project => {
            // Apply tag filter
            if (this.currentFilter !== 'all' && !project.tags.includes(this.currentFilter)) {
                return false;
            }
            
            // Apply search filter
            if (this.currentSearch) {
                const searchString = `${project.title} ${project.description} ${project.tags.join(' ')}`.toLowerCase();
                return searchString.includes(this.currentSearch);
            }
            
            return true;
        });
        
        // Show/hide empty state
        if (this.projectsEmpty) {
            if (this.filteredProjects.length === 0) {
                this.projectsEmpty.style.display = 'block';
            } else {
                this.projectsEmpty.style.display = 'none';
            }
        }
    }
    
    resetFilters() {
        // Reset search
        if (this.projectSearch) {
            this.projectSearch.value = '';
        }
        
        // Reset filter tags
        document.querySelectorAll('.filter-tag').forEach(tag => {
            tag.classList.remove('active');
        });
        
        // Reset to "all" filter
        const allTag = document.querySelector('.filter-tag[data-filter="all"]');
        if (allTag) {
            allTag.classList.add('active');
        }
        
        // Reset state
        this.currentFilter = 'all';
        this.currentSearch = '';
        this.currentPage = 1;
        
        // Re-apply filters
        this.applyFilters();
        this.renderProjects();
        this.renderPagination();
    }
    
    renderProjects() {
        if (!this.projectsContainer) return;
        
        // Calculate pagination
        const startIndex = (this.currentPage - 1) * this.projectsPerPage;
        const endIndex = startIndex + this.projectsPerPage;
        const paginatedProjects = this.filteredProjects.slice(startIndex, endIndex);
        
        if (paginatedProjects.length === 0) {
            this.projectsContainer.innerHTML = `
                <div class="no-projects">
                    <i class="fas fa-search fa-3x"></i>
                    <h3>No projects found</h3>
                    <p>Try adjusting your filters or search term</p>
                </div>
            `;
            return;
        }
        
        this.projectsContainer.innerHTML = paginatedProjects.map(project => `
            <div class="project-card" data-id="${project.id}">
                <div class="project-image">
                    <img src="${project.image}" alt="${project.title}" loading="lazy">
                    <div class="project-overlay">
                        <button class="overlay-btn view-project" data-id="${project.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                        <a href="${project.liveLink}" target="_blank" class="overlay-btn" title="Live Demo">
                            <i class="fas fa-external-link-alt"></i>
                        </a>
                    </div>
                </div>
                <div class="project-content">
                    <div class="project-header">
                        <h3 class="project-title">${project.title}</h3>
                        <span class="project-category">${project.category}</span>
                    </div>
                    <p class="project-description">${project.description}</p>
                    <div class="project-tags">
                        ${project.tags.slice(0, 4).map(tag => `
                            <span class="project-tag">${tag}</span>
                        `).join('')}
                    </div>
                    <div class="project-footer">
                        <div class="project-links">
                            <a href="${project.liveLink}" target="_blank" class="project-link">
                                <i class="fas fa-external-link-alt"></i> Live Demo
                            </a>
                            <a href="${project.codeLink}" target="_blank" class="project-link">
                                <i class="fab fa-github"></i> View Code
                            </a>
                        </div>
                        <button class="btn btn-outline btn-small view-details" data-id="${project.id}">
                            <i class="fas fa-info-circle"></i> Details
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    renderFilterTags() {
        if (!this.filterTags) return;
        
        // Start with "all" tag
        let tagsHTML = `
            <button class="filter-tag active" data-filter="all">
                All Projects
            </button>
        `;
        
        // Add category tags
        const categories = ['web', 'mobile', 'fullstack', 'design'];
        categories.forEach(category => {
            tagsHTML += `
                <button class="filter-tag" data-filter="${category}">
                    ${this.capitalize(category)}
                </button>
            `;
        });
        
        // Add popular tags (first 5 unique tags)
        Array.from(this.tags).slice(0, 5).forEach(tag => {
            tagsHTML += `
                <button class="filter-tag" data-filter="${tag}">
                    ${tag}
                </button>
            `;
        });
        
        this.filterTags.innerHTML = tagsHTML;
    }
    
    renderPagination() {
        if (!this.pagination) return;
        
        const totalPages = Math.ceil(this.filteredProjects.length / this.projectsPerPage);
        
        if (totalPages <= 1) {
            this.pagination.innerHTML = '';
            return;
        }
        
        let paginationHTML = '';
        
        // Previous button
        paginationHTML += `
            <button class="pagination-btn" data-page="${this.currentPage - 1}" 
                ${this.currentPage === 1 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
        `;
        
        // Page numbers
        const maxVisiblePages = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        if (startPage > 1) {
            paginationHTML += `<button class="pagination-btn" data-page="1">1</button>`;
            if (startPage > 2) {
                paginationHTML += `<span class="pagination-dots">...</span>`;
            }
        }
        
        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button class="pagination-btn ${i === this.currentPage ? 'active' : ''}" 
                    data-page="${i}">
                    ${i}
                </button>
            `;
        }
        
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHTML += `<span class="pagination-dots">...</span>`;
            }
            paginationHTML += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
        }
        
        // Next button
        paginationHTML += `
            <button class="pagination-btn" data-page="${this.currentPage + 1}" 
                ${this.currentPage === totalPages ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
        
        this.pagination.innerHTML = paginationHTML;
    }
    
    goToPage(page) {
        if (page < 1 || page > Math.ceil(this.filteredProjects.length / this.projectsPerPage)) {
            return;
        }
        
        this.currentPage = page;
        this.renderProjects();
        this.renderPagination();
        
        // Scroll to top of projects
        this.projectsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    async openProjectModal(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        
        if (!project) return;
        
        this.modalBody.innerHTML = `
            <div class="modal-header">
                <h2>${project.title}</h2>
                <span class="project-category">${project.category}</span>
            </div>
            
            <div class="modal-image">
                <img src="${project.image}" alt="${project.title}">
            </div>
            
            <div class="modal-description">
                <h3>Description</h3>
                <p>${project.description}</p>
            </div>
            
            <div class="modal-features">
                <h3>Features</h3>
                <ul class="features-list">
                    ${project.features?.map(feature => `
                        <li><i class="fas fa-check"></i> ${feature}</li>
                    `).join('') || '<li>No features listed</li>'}
                </ul>
            </div>
            
            <div class="modal-tech">
                <h3>Technologies</h3>
                <div class="tech-tags">
                    ${project.tags.map(tag => `
                        <span class="tech-tag">${tag}</span>
                    `).join('')}
                </div>
            </div>
            
            <div class="modal-links">
                <a href="${project.liveLink}" target="_blank" class="btn btn-primary">
                    <i class="fas fa-external-link-alt"></i> Live Demo
                </a>
                <a href="${project.codeLink}" target="_blank" class="btn btn-secondary">
                    <i class="fab fa-github"></i> View Code
                </a>
            </div>
        `;
        
        this.projectModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    closeModal() {
        this.projectModal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    showErrorMessage() {
        if (this.projectsContainer) {
            this.projectsContainer.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle fa-3x"></i>
                    <h3>Failed to Load Projects</h3>
                    <p>Please check your internet connection and try again.</p>
                    <button class="btn btn-primary" onclick="location.reload()">
                        <i class="fas fa-redo"></i> Retry
                    </button>
                </div>
            `;
        }
    }
    
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize projects page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const projectsPage = new ProjectsPage();
    window.projectsPage = projectsPage;
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProjectsPage;
}