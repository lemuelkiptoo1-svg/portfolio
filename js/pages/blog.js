// Blog Page JavaScript

class BlogPage {
    constructor() {
        this.featuredPost = document.getElementById('featuredPost');
        this.postsGrid = document.getElementById('postsGrid');
        this.categoriesFilter = document.getElementById('categoriesFilter');
        this.blogSearch = document.getElementById('blogSearch');
        this.loadMoreBtn = document.getElementById('loadMore');
        this.tagsCloud = document.getElementById('tagsCloud');
        this.subscribeForm = document.getElementById('subscribeForm');
        this.ctaForm = document.getElementById('ctaForm');
        
        this.posts = [];
        this.filteredPosts = [];
        this.categories = new Set();
        this.tags = new Map(); // tag -> count
        this.currentPage = 1;
        this.postsPerPage = 6;
        this.currentCategory = 'all';
        this.currentSearch = '';
        
        if (this.postsGrid) {
            this.init();
        }
    }
    
    async init() {
        await this.loadPosts();
        this.setupEventListeners();
        this.renderFeaturedPost();
        this.renderPosts();
        this.renderCategories();
        this.renderTagsCloud();
    }
    
    async loadPosts() {
        try {
            const response = await fetch('../data/blog-posts.json');
            this.posts = await response.json();
            this.filteredPosts = [...this.posts];
            
            // Extract categories and tags
            this.posts.forEach(post => {
                // Categories
                if (post.category) {
                    this.categories.add(post.category);
                }
                
                // Tags with count
                post.tags?.forEach(tag => {
                    this.tags.set(tag, (this.tags.get(tag) || 0) + 1);
                });
            });
            
        } catch (error) {
            console.error('Error loading blog posts:', error);
            this.showErrorMessage();
        }
    }
    
    setupEventListeners() {
        // Search input
        if (this.blogSearch) {
            this.blogSearch.addEventListener('input', 
                this.debounce(() => this.handleSearch(), 300)
            );
        }
        
        // Categories filter
        if (this.categoriesFilter) {
            this.categoriesFilter.addEventListener('click', (e) => {
                if (e.target.classList.contains('category-btn')) {
                    this.handleCategoryClick(e.target);
                }
            });
        }
        
        // Load more button
        if (this.loadMoreBtn) {
            this.loadMoreBtn.addEventListener('click', () => this.loadMorePosts());
        }
        
        // Tags cloud
        if (this.tagsCloud) {
            this.tagsCloud.addEventListener('click', (e) => {
                if (e.target.classList.contains('tag')) {
                    this.handleTagClick(e.target);
                }
            });
        }
        
        // Subscribe forms
        if (this.subscribeForm) {
            this.subscribeForm.addEventListener('submit', (e) => this.handleSubscribe(e));
        }
        
        if (this.ctaForm) {
            this.ctaForm.addEventListener('submit', (e) => this.handleCtaSubscribe(e));
        }
    }
    
    handleSearch() {
        this.currentSearch = this.blogSearch.value.toLowerCase().trim();
        this.currentPage = 1;
        this.applyFilters();
        this.renderPosts();
        this.updateLoadMoreButton();
    }
    
    handleCategoryClick(clickedCategory) {
        // Update active state
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        clickedCategory.classList.add('active');
        
        // Update filter
        this.currentCategory = clickedCategory.dataset.category;
        this.currentPage = 1;
        this.applyFilters();
        this.renderPosts();
        this.updateLoadMoreButton();
    }
    
    handleTagClick(clickedTag) {
        const tag = clickedTag.dataset.tag;
        
        // Set search to tag
        if (this.blogSearch) {
            this.blogSearch.value = tag;
        }
        
        this.currentSearch = tag;
        this.currentCategory = 'all';
        this.currentPage = 1;
        
        // Update active states
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector('.category-btn[data-category="all"]')?.classList.add('active');
        
        this.applyFilters();
        this.renderPosts();
        this.updateLoadMoreButton();
    }
    
    applyFilters() {
        this.filteredPosts = this.posts.filter(post => {
            // Apply category filter
            if (this.currentCategory !== 'all' && post.category !== this.currentCategory) {
                return false;
            }
            
            // Apply search filter
            if (this.currentSearch) {
                const searchString = `${post.title} ${post.excerpt} ${post.tags?.join(' ') || ''}`.toLowerCase();
                return searchString.includes(this.currentSearch);
            }
            
            return true;
        });
    }
    
    renderFeaturedPost() {
        if (!this.featuredPost || this.posts.length === 0) return;
        
        const featured = this.posts[0]; // First post as featured
        
        this.featuredPost.innerHTML = `
            <div class="featured-content">
                <div class="featured-image">
                    <img src="${featured.image}" alt="${featured.title}" loading="lazy">
                </div>
                <div class="featured-body">
                    <span class="featured-badge">Featured</span>
                    <h2 class="featured-title">${featured.title}</h2>
                    <p class="featured-excerpt">${featured.excerpt}</p>
                    
                    <div class="featured-meta">
                        <div class="meta-item">
                            <i class="far fa-calendar"></i>
                            <span>${this.formatDate(featured.date)}</span>
                        </div>
                        <div class="meta-item">
                            <i class="far fa-clock"></i>
                            <span>${featured.readTime} read</span>
                        </div>
                        <div class="meta-item">
                            <i class="far fa-folder"></i>
                            <span>${this.capitalize(featured.category)}</span>
                        </div>
                    </div>
                    
                    <a href="${featured.url}" class="btn btn-primary">
                        <i class="fas fa-book-open"></i> Read Article
                    </a>
                </div>
            </div>
        `;
    }
    
    renderPosts() {
        if (!this.postsGrid) return;
        
        // Calculate pagination
        const startIndex = 0; // Always start from 0 for blog
        const endIndex = this.currentPage * this.postsPerPage;
        const paginatedPosts = this.filteredPosts.slice(startIndex, endIndex);
        
        if (paginatedPosts.length === 0) {
            this.postsGrid.innerHTML = `
                <div class="no-posts">
                    <i class="fas fa-search fa-3x"></i>
                    <h3>No articles found</h3>
                    <p>Try adjusting your search or filter</p>
                </div>
            `;
            this.loadMoreBtn.style.display = 'none';
            return;
        }
        
        this.postsGrid.innerHTML = paginatedPosts.map((post, index) => {
            // Skip first post if it's the featured one
            if (index === 0 && this.currentPage === 1 && !this.currentSearch && this.currentCategory === 'all') {
                return '';
            }
            
            return `
                <article class="blog-card card">
                    <div class="project-image">
                        <img src="${post.image}" alt="${post.title}" loading="lazy">
                    </div>
                    <div class="blog-content">
                        <div class="blog-meta">
                            <span class="meta-item">
                                <i class="far fa-calendar"></i>
                                ${this.formatDate(post.date)}
                            </span>
                            <span class="meta-item">
                                <i class="far fa-folder"></i>
                                ${this.capitalize(post.category)}
                            </span>
                        </div>
                        <h3 class="blog-title">
                            <a href="${post.url}">${post.title}</a>
                        </h3>
                        <p class="blog-excerpt">${post.excerpt}</p>
                        <div class="blog-footer">
                            <div class="blog-tags">
                                ${post.tags?.slice(0, 3).map(tag => `
                                    <span class="blog-tag">${tag}</span>
                                `).join('') || ''}
                            </div>
                            <div class="read-time">
                                <i class="far fa-clock"></i>
                                ${post.readTime}
                            </div>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
        
        this.updateLoadMoreButton();
    }
    
    renderCategories() {
        if (!this.categoriesFilter) return;
        
        let categoriesHTML = `
            <button class="category-btn active" data-category="all">
                All Articles
            </button>
        `;
        
        Array.from(this.categories).forEach(category => {
            const count = this.posts.filter(p => p.category === category).length;
            categoriesHTML += `
                <button class="category-btn" data-category="${category}">
                    ${this.capitalize(category)} (${count})
                </button>
            `;
        });
        
        this.categoriesFilter.innerHTML = categoriesHTML;
    }
    
    renderTagsCloud() {
        if (!this.tagsCloud || this.tags.size === 0) return;
        
        // Sort tags by count
        const sortedTags = Array.from(this.tags.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 15); // Top 15 tags
        
        // Calculate size ranges
        const counts = sortedTags.map(([_, count]) => count);
        const minCount = Math.min(...counts);
        const maxCount = Math.max(...counts);
        const range = maxCount - minCount;
        
        let tagsHTML = '';
        
        sortedTags.forEach(([tag, count]) => {
            // Calculate font size based on count (1-5)
            let size = 1;
            if (range > 0) {
                size = 1 + Math.floor((count - minCount) / (range / 4));
            }
            
            tagsHTML += `
                <a href="#" class="tag tag-size-${size}" data-tag="${tag}">
                    ${tag} <span class="tag-count">(${count})</span>
                </a>
            `;
        });
        
        this.tagsCloud.innerHTML = tagsHTML;
    }
    
    loadMorePosts() {
        this.currentPage++;
        this.renderPosts();
    }
    
    updateLoadMoreButton() {
        if (!this.loadMoreBtn) return;
        
        const totalPosts = this.filteredPosts.length;
        const loadedPosts = this.currentPage * this.postsPerPage;
        
        if (loadedPosts >= totalPosts) {
            this.loadMoreBtn.style.display = 'none';
        } else {
            this.loadMoreBtn.style.display = 'block';
            this.loadMoreBtn.innerHTML = `
                <i class="fas fa-plus"></i> 
                Load More (${totalPosts - loadedPosts} more)
            `;
        }
    }
    
    async handleSubscribe(e) {
        e.preventDefault();
        
        const form = e.target;
        const email = form.querySelector('input[type="email"]').value;
        
        if (!this.validateEmail(email)) {
            this.showFormMessage(form, 'Please enter a valid email address', 'error');
            return;
        }
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        submitBtn.disabled = true;
        
        try {
            // Simulate API call
            await this.simulateSubscription(email);
            
            this.showFormMessage(form, 'Successfully subscribed! Check your email for confirmation.', 'success');
            form.reset();
            
        } catch (error) {
            this.showFormMessage(form, 'Subscription failed. Please try again.', 'error');
            
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    handleCtaSubscribe(e) {
        e.preventDefault();
        this.handleSubscribe(e);
    }
    
    simulateSubscription(email) {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Subscribed:', email);
                resolve({ success: true });
            }, 1500);
        });
    }
    
    showFormMessage(form, message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `form-message ${type}`;
        messageDiv.textContent = message;
        
        // Remove existing message
        const existingMessage = form.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        form.appendChild(messageDiv);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
    
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
    
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
    
    showErrorMessage() {
        if (this.postsGrid) {
            this.postsGrid.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle fa-3x"></i>
                    <h3>Failed to Load Articles</h3>
                    <p>Please check your internet connection and try again.</p>
                    <button class="btn btn-primary" onclick="location.reload()">
                        <i class="fas fa-redo"></i> Retry
                    </button>
                </div>
            `;
        }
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

// Initialize blog page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const blogPage = new BlogPage();
    window.blogPage = blogPage;
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BlogPage;
}