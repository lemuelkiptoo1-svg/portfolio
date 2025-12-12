// Navigation Component

class Navigation {
    constructor() {
        this.navbar = document.querySelector('.navbar');
        this.navMenu = document.querySelector('.nav-menu');
        this.mobileMenuToggle = document.getElementById('mobileMenuToggle');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.header = document.getElementById('header');
        
        this.init();
    }
    
    init() {
        this.setupMobileMenu();
        this.setupScrollEffect();
        this.setupActiveLinks();
        this.setupClickOutside();
    }
    
    setupMobileMenu() {
        if (this.mobileMenuToggle && this.navMenu) {
            this.mobileMenuToggle.addEventListener('click', () => this.toggleMobileMenu());
            
            // Close menu when clicking a link
            this.navLinks.forEach(link => {
                link.addEventListener('click', () => this.closeMobileMenu());
            });
        }
    }
    
    setupScrollEffect() {
        if (this.header) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 100) {
                    this.header.classList.add('scrolled');
                } else {
                    this.header.classList.remove('scrolled');
                }
            });
        }
    }
    
    setupActiveLinks() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        this.navLinks.forEach(link => {
            const linkPage = link.getAttribute('href').split('/').pop();
            
            if (currentPage === linkPage || 
                (currentPage === '' && linkPage === 'index.html') ||
                (currentPage === 'index.html' && linkPage === '')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
    
    setupClickOutside() {
        document.addEventListener('click', (event) => {
            if (!event.target.closest('.navbar') && 
                this.navMenu.classList.contains('active')) {
                this.closeMobileMenu();
            }
        });
    }
    
    toggleMobileMenu() {
        this.mobileMenuToggle.classList.toggle('active');
        this.navMenu.classList.toggle('active');
        document.body.classList.toggle('menu-open');
    }
    
    closeMobileMenu() {
        this.mobileMenuToggle.classList.remove('active');
        this.navMenu.classList.remove('active');
        document.body.classList.remove('menu-open');
    }
    
    updateActiveLink(page) {
        this.navLinks.forEach(link => {
            link.classList.remove('active');
            
            const linkPage = link.getAttribute('href').split('/').pop();
            if (page === linkPage || 
                (page === 'index.html' && linkPage === '') ||
                (page === '' && linkPage === 'index.html')) {
                link.classList.add('active');
            }
        });
    }
}

// Initialize navigation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const navigation = new Navigation();
    window.portfolioNavigation = navigation;
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Navigation;
}