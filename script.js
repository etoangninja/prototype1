// Global variables
let bookings = JSON.parse(localStorage.getItem('itBookings')) || [];
let currentCustomer = JSON.parse(localStorage.getItem('currentCustomer')) || null;
let currentUserType = localStorage.getItem('userType') || null;

// Initialize based on page
document.addEventListener('DOMContentLoaded', function() {
    // Check if on login page
    if (document.getElementById('loginForm')) {
        initLogin();
    } 
    // Check if on customer dashboard
    else if (document.querySelector('.dashboard-container') && currentUserType === 'customer') {
        initCustomerDashboard();
    }
    // Redirect to login if no valid session
    else if (!currentCustomer || !currentUserType) {
        window.location.href = 'login.html';
    }
});

// Login initialization
function initLogin() {
    // User type selector
    const userTypeBtns = document.querySelectorAll('.user-type-btn');
    let selectedType = 'customer';
    
    userTypeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            userTypeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedType = this.getAttribute('data-type');
        });
    });
    
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        // Customer login
        if (selectedType === 'customer' && email === 'customer@email.com' && password === 'customer123') {
            currentCustomer = {
                id: Date.now(),
                name: 'Juan Dela Cruz',
                email: email,
                phone: '09123456789',
                company: 'ABC Corporation',
                defaultLocation: 'Makati City'
            };
            currentUserType = 'customer';
            localStorage.setItem('currentCustomer', JSON.stringify(currentCustomer));
            localStorage.setItem('userType', 'customer');
            window.location.href = 'customer-dashboard.html';
        } 
        // Admin login
        else if (selectedType === 'admin' && email === 'admin@itsupport.com' && password === 'admin123') {
            currentUserType = 'admin';
            localStorage.setItem('userType', 'admin');
            window.location.href = 'admin-dashboard.html';
        }
        else {
            alert('Invalid credentials!\n\nCustomer: customer@email.com / customer123\nAdmin: admin@itsupport.com / admin123');
        }
    });
}

// Customer Dashboard Initialization
function initCustomerDashboard() {
    // Set customer name
    document.getElementById('customerName').textContent = currentCustomer.name;
    
    // Load customer data in profile
    document.getElementById('fullName').value = currentCustomer.name || '';
    document.getElementById('profileEmail').value = currentCustomer.email || '';
    document.getElementById('phone').value = currentCustomer.phone || '';
    document.getElementById('company').value = currentCustomer.company || '';
    document.getElementById('defaultLocation').value = currentCustomer.defaultLocation || '';
    
    // Update stats
    updateCustomerStats();
    
    // Display upcoming appointments
    displayCustomerUpcoming();
    
    // Display appointments
    displayCustomerAppointments();
    
    // Display history
    displayCustomerHistory();
    
    // Navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            const page = this.getAttribute('data-page');
            document.querySelectorAll('.page').forEach(pageDiv => {
                pageDiv.classList.remove('active');
            });
            document.getElementById(`${page}Page`).classList.add('active');
        });
    });
    
    // Booking form submission
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const newBooking = {
                id: Date.now(),
                customerId: currentCustomer.id,
                customerName: currentCustomer.name,
                customerEmail: currentCustomer.email,
                customerPhone: document.getElementById('contactNumber').value || currentCustomer.phone,
                serviceType: document.getElementById('serviceType').value,
                priority: document.getElementById('priority').value,
                date: document.getElementById('preferredDate').value,
                time: document.getElementById('preferredTime').value,
                description: document.getElementById('description').value,
                location: document.getElementById('location').value,
                notes: document.getElementById('notes').value || '',
                status: 'pending',
                createdAt: new Date().toISOString()
            };
            
            bookings.push(newBooking);
            localStorage.setItem('itBookings', JSON.stringify(bookings));
            
            alert('✓ Booking request submitted successfully!\n\nYour reference number is: #' + newBooking.id + '\nYou will receive confirmation within 24 hours.');
            bookingForm.reset();
            
            updateCustomerStats();
            displayCustomerUpcoming();
            displayCustomerAppointments();
            displayCustomerHistory();
            
            // Switch to appointments page
            document.querySelector('[data-page="appointments"]').click();
        });
    }
    
    // Filter buttons for appointments
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayCustomerAppointments(this.getAttribute('data-filter'));
        });
    });
    
    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            currentCustomer.name = document.getElementById('fullName').value;
            currentCustomer.phone = document.getElementById('phone').value;
            currentCustomer.company = document.getElementById('company').value;
            currentCustomer.defaultLocation = document.getElementById('defaultLocation').value;
            localStorage.setItem('currentCustomer', JSON.stringify(currentCustomer));
            document.getElementById('customerName').textContent = currentCustomer.name;
            alert('Profile updated successfully!');
        });
    }
    
    // Set minimum date for booking (today)
    const dateInput = document.getElementById('preferredDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
}

// Customer Dashboard Functions
function updateCustomerStats() {
    const customerBookings = bookings.filter(b => b.customerId === currentCustomer.id);
    document.getElementById('totalBookings').textContent = customerBookings.length;
    document.getElementById('pendingBookings').textContent = customerBookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length;
    document.getElementById('completedBookings').textContent = customerBookings.filter(b => b.status === 'completed').length;
}

function displayCustomerUpcoming() {
    const upcomingList = document.getElementById('upcomingList');
    const customerBookings = bookings.filter(b => b.customerId === currentCustomer.id && b.status !== 'completed' && b.status !== 'cancelled');
    const upcoming = customerBookings.sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5);
    
    if (upcoming.length === 0) {
        upcomingList.innerHTML = '<div class="appointment-card"><p class="empty-state">📭 No upcoming appointments</p></div>';
        return;
    }
    
    upcomingList.innerHTML = upcoming.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>📍 ${booking.location}</p>
                <p>🆔 Reference: #${booking.id}</p>
            </div>
            <div class="appointment-status status-${booking.status}">
                ${getStatusText(booking.status)}
            </div>
        </div>
    `).join('');
}

function displayCustomerAppointments(filter = 'all') {
    const appointmentsList = document.getElementById('appointmentsList');
    let customerBookings = bookings.filter(b => b.customerId === currentCustomer.id);
    
    if (filter !== 'all') {
        customerBookings = customerBookings.filter(b => b.status === filter);
    }
    
    // Sort by date (newest first)
    customerBookings.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (customerBookings.length === 0) {
        appointmentsList.innerHTML = '<div class="appointment-card"><p class="empty-state">📭 No appointments found</p></div>';
        return;
    }
    
    appointmentsList.innerHTML = customerBookings.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>🔧 Priority: ${getPriorityText(booking.priority)}</p>
                <p>📝 ${booking.description.substring(0, 100)}${booking.description.length > 100 ? '...' : ''}</p>
                <p>📍 ${booking.location}</p>
                <p>🆔 Reference: #${booking.id}</p>
                <p>📅 Booked on: ${formatDate(booking.createdAt)}</p>
            </div>
            <div>
                <div class="appointment-status status-${booking.status}">
                    ${getStatusText(booking.status)}
                </div>
                ${booking.status === 'pending' ? 
                    `<button onclick="cancelCustomerBooking(${booking.id})" class="btn-cancel">Cancel Booking</button>` : 
                    ''}
                ${booking.status === 'confirmed' ? 
                    `<p style="font-size: 11px; margin-top: 8px; color: #28a745;">✓ Ready for service</p>` : 
                    ''}
                ${booking.status === 'in-progress' ? 
                    `<p style="font-size: 11px; margin-top: 8px; color: #007bff;">🔧 Technician is on the way</p>` : 
                    ''}
            </div>
        </div>
    `).join('');
}

function displayCustomerHistory() {
    const historyList = document.getElementById('historyList');
    const completed = bookings.filter(b => b.customerId === currentCustomer.id && b.status === 'completed');
    
    if (completed.length === 0) {
        historyList.innerHTML = '<div class="appointment-card"><p class="empty-state">📭 No completed bookings yet</p></div>';
        return;
    }
    
    historyList.innerHTML = completed.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>📍 ${booking.location}</p>
                <p>✅ Completed on: ${formatDate(booking.date)}</p>
                <p>🆔 Reference: #${booking.id}</p>
            </div>
            <div class="appointment-status status-completed">
                Completed
            </div>
        </div>
    `).join('');
}

function cancelCustomerBooking(id) {
    if (confirm('Are you sure you want to cancel this booking?\n\nThis action cannot be undone.')) {
        bookings = bookings.filter(b => b.id !== id);
        localStorage.setItem('itBookings', JSON.stringify(bookings));
        updateCustomerStats();
        displayCustomerAppointments();
        displayCustomerUpcoming();
        displayCustomerHistory();
        alert('✓ Booking cancelled successfully!');
    }
}

// Helper Functions
function getServiceName(service) {
    const services = {
        hardware: '💻 Hardware Repair',
        software: '📀 Software Installation',
        network: '🌐 Network Setup',
        virus: '🛡️ Virus/Malware Removal',
        maintenance: '🔧 Preventive Maintenance',
        data: '💾 Data Recovery'
    };
    return services[service] || service;
}

function getPriorityText(priority) {
    const priorities = {
        low: '🟢 Low (3 days)',
        medium: '🟡 Medium (2 days)',
        high: '🟠 High (24 hrs)',
        urgent: '🔴 Urgent (4 hrs)'
    };
    return priorities[priority] || priority;
}

function getStatusText(status) {
    const statuses = {
        pending: '⏳ Pending Approval',
        confirmed: '✅ Confirmed',
        'in-progress': '🔧 In Progress',
        completed: '✔️ Completed'
    };
    return statuses[status] || status;
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-PH', options);
}

// Quick action functions
function goToBooking() {
    document.querySelector('[data-page="booking"]')?.click();
}

function viewMyAppointments() {
    document.querySelector('[data-page="appointments"]')?.click();
}

function contactSupport() {
    alert('📞 IT Support Contact Information:\n\n' +
          'Hotline: (02) 8123-4567\n' +
          'Globe: 0917-123-4567\n' +
          'Smart: 0998-123-4567\n\n' +
          '📧 Email: support@itsupport.com\n\n' +
          '💬 Live Chat: Available 8:00 AM - 5:00 PM\n' +
          '📍 Office: 123 IT Park, Makati City\n\n' +
          'Emergency Support: 24/7 hotline available for urgent issues');
}