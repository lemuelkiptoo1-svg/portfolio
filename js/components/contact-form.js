// Contact Form Component

class ContactForm {
    constructor() {
        this.form = document.getElementById('contactForm');
        this.formStatus = document.getElementById('formStatus');
        this.scheduleCallBtn = document.getElementById('scheduleCall');
        
        if (this.form) {
            this.init();
        }
    }
    
    init() {
        this.setupEventListeners();
        this.setupValidation();
    }
    
    setupEventListeners() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }
        
        if (this.scheduleCallBtn) {
            this.scheduleCallBtn.addEventListener('click', (e) => this.handleScheduleCall(e));
        }
        
        // Real-time validation
        this.form?.querySelectorAll('input, textarea, select').forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
        });
    }
    
    setupValidation() {
        this.validationRules = {
            firstName: {
                required: true,
                minLength: 2,
                maxLength: 50,
                pattern: /^[A-Za-z\s]+$/
            },
            lastName: {
                required: true,
                minLength: 2,
                maxLength: 50,
                pattern: /^[A-Za-z\s]+$/
            },
            email: {
                required: true,
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            },
            subject: {
                required: true
            },
            message: {
                required: true,
                minLength: 10,
                maxLength: 1000
            }
        };
    }
    
    validateField(field) {
        const fieldName = field.name || field.id;
        const rules = this.validationRules[fieldName];
        
        if (!rules) return true;
        
        const value = field.value.trim();
        const errorElement = document.getElementById(`${fieldName}Error`);
        
        // Clear previous error
        if (errorElement) {
            errorElement.textContent = '';
            field.classList.remove('error');
        }
        
        // Check required
        if (rules.required && !value) {
            this.showError(field, errorElement, 'This field is required');
            return false;
        }
        
        // Check min length
        if (rules.minLength && value.length < rules.minLength) {
            this.showError(field, errorElement, `Minimum ${rules.minLength} characters required`);
            return false;
        }
        
        // Check max length
        if (rules.maxLength && value.length > rules.maxLength) {
            this.showError(field, errorElement, `Maximum ${rules.maxLength} characters allowed`);
            return false;
        }
        
        // Check pattern
        if (rules.pattern && !rules.pattern.test(value)) {
            this.showError(field, errorElement, 'Please enter a valid value');
            return false;
        }
        
        return true;
    }
    
    showError(field, errorElement, message) {
        field.classList.add('error');
        
        if (errorElement) {
            errorElement.textContent = message;
        }
    }
    
    clearError(field) {
        field.classList.remove('error');
        
        const fieldName = field.name || field.id;
        const errorElement = document.getElementById(`${fieldName}Error`);
        
        if (errorElement) {
            errorElement.textContent = '';
        }
    }
    
    validateForm() {
        let isValid = true;
        
        this.form?.querySelectorAll('input, textarea, select').forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    async handleSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            this.showFormStatus('Please fix the errors in the form', 'error');
            return;
        }
        
        // Get form data
        const formData = new FormData(this.form);
        const data = Object.fromEntries(formData.entries());
        
        // Show loading state
        const submitBtn = this.form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        try {
            // In a real application, you would send this to your server
            // For demo purposes, we'll simulate an API call
            await this.simulateApiCall(data);
            
            this.showFormStatus('Message sent successfully! I\'ll get back to you soon.', 'success');
            this.form.reset();
            
            // Track conversion (if you have analytics)
            this.trackConversion('contact_form_submission');
            
        } catch (error) {
            console.error('Error submitting form:', error);
            this.showFormStatus('Failed to send message. Please try again.', 'error');
            
        } finally {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    simulateApiCall(data) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate random success/failure for demo
                const isSuccess = Math.random() > 0.1; // 90% success rate
                
                if (isSuccess) {
                    console.log('Form data:', data);
                    resolve({ success: true });
                } else {
                    reject(new Error('Simulated API failure'));
                }
            }, 1500);
        });
    }
    
    showFormStatus(message, type) {
        if (!this.formStatus) return;
        
        this.formStatus.textContent = message;
        this.formStatus.className = `form-status ${type}`;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.formStatus.style.display = 'none';
        }, 5000);
    }
    
    handleScheduleCall(e) {
        e.preventDefault();
        
        // In a real application, this would open a scheduling modal
        // For demo, we'll show an alert
        alert('In a real application, this would open a scheduling calendar.\n\nFor now, please send me a message through the contact form and we can schedule a call!');
        
        // Track scheduling attempt
        this.trackConversion('schedule_call_click');
    }
    
    trackConversion(action) {
        // If you have Google Analytics or other tracking
        if (typeof gtag !== 'undefined') {
            gtag('event', 'conversion', {
                'send_to': 'AW-123456789/AbC-D_efG-h12',
                'event_callback': () => console.log('Conversion tracked:', action)
            });
        }
        
        // Log to console for demo
        console.log('Conversion tracked:', action);
    }
}

// Initialize contact form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = new ContactForm();
    window.contactForm = contactForm;
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ContactForm;
}