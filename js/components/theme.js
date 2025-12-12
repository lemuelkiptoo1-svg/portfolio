// Theme Toggle Component

class ThemeManager {
    constructor() {
        this.themeToggle = document.getElementById('themeToggle');
        this.themeIcon = this.themeToggle?.querySelector('i');
        this.htmlElement = document.documentElement;
        
        this.init();
    }
    
    init() {
        this.loadTheme();
        this.setupEventListeners();
        this.setupSystemPreference();
    }
    
    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        let theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        
        this.htmlElement.setAttribute('data-theme', theme);
        this.updateIcon(theme);
    }
    
    setupEventListeners() {
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                const newTheme = e.matches ? 'dark' : 'light';
                this.htmlElement.setAttribute('data-theme', newTheme);
                this.updateIcon(newTheme);
            }
        });
    }
    
    setupSystemPreference() {
        // Add transition after page load to prevent flash
        setTimeout(() => {
            this.htmlElement.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        }, 100);
    }
    
    toggleTheme() {
        const currentTheme = this.htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        this.htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        this.updateIcon(newTheme);
        
        // Dispatch custom event for other components
        const event = new CustomEvent('themechange', { detail: { theme: newTheme } });
        document.dispatchEvent(event);
    }
    
    updateIcon(theme) {
        if (this.themeIcon) {
            this.themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
    
    getCurrentTheme() {
        return this.htmlElement.getAttribute('data-theme');
    }
    
    setTheme(theme) {
        if (['light', 'dark'].includes(theme)) {
            this.htmlElement.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
            this.updateIcon(theme);
            
            const event = new CustomEvent('themechange', { detail: { theme } });
            document.dispatchEvent(event);
        }
    }
}

// Initialize theme manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const themeManager = new ThemeManager();
    window.themeManager = themeManager;
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}