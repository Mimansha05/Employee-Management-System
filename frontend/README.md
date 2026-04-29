# 🎨 Employee Management System - Frontend

A beautiful, minimal, and responsive frontend for the Employee Management System built with pure HTML, CSS, and JavaScript.

## 📋 Features

✅ **Beautiful Design**
- Warm, editorial almanac-style UI
- Custom color palette with beige backgrounds
- Smooth animations and transitions
- Responsive design for all devices

✅ **Authentication**
- Login page with form validation
- JWT token management
- Secure token storage in localStorage
- Automatic redirect on unauthorized access

✅ **Role-Based Access Control**
- Admin, HR, and Employee roles
- Role-specific page access
- Different permissions per role
- Visual role indicators throughout UI

✅ **Pages**
- Login page
- Dashboard (overview and navigation)
- Employee list (table with all employee info)
- Add employee form (admin only)

✅ **User Experience**
- Clean, intuitive navigation
- Loading states and spinners
- Success and error messages
- Empty states for better UX
- Smooth page transitions

## 🛠️ Tech Stack

- **HTML5** - Semantic structure
- **CSS3** - Modern styling with CSS variables
- **JavaScript (ES6+)** - Dynamic functionality
- **Fetch API** - Backend communication
- **localStorage** - Client-side storage

## 📁 File Structure

```
frontend/
├── index.html              # Login page
├── dashboard.html          # Dashboard/home page
├── employees.html          # Employee list page
├── add-employee.html       # Add employee form (admin only)
├── style.css               # All styles (color palette, layout, components)
├── script.js               # All JavaScript (auth, API, UI)
└── README.md               # This file
```

## 🎨 Design System

### Color Palette
```
Background:       #F5E9D7  (Warm beige)
Cards:            #FAF3E7  (Soft cream)
Primary Accent:   #C97B36  (Warm brown)
Secondary:        #8B6F47  (Muted brown)
Text Primary:     #2C241B  (Dark brown)
Text Secondary:   #6B5E4B  (Gray brown)
Border:           #E2D3B8  (Light beige)
Success:          #6BA787  (Muted green)
Error:            #C85A54  (Warm red)
```

### Typography
- **Headings:** Playfair Display (serif)
- **Body:** Inter (sans-serif)

### Spacing Scale
```
xs: 0.5rem
sm: 0.75rem
md: 1rem
lg: 1.5rem
xl: 2rem
2xl: 3rem
```

## 🚀 Quick Start

### 1. Prerequisites
- Backend running on `http://localhost:5000`
- Database with test data (see backend README)

### 2. Setup
```bash
# No installation needed! Just open in a browser:
open index.html
# or
start index.html
# or serve with your preferred server
```

### 3. Using a Local Server
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (with http-server)
npx http-server

# Then visit: http://localhost:8000
```

## 🔐 Test Credentials

```
Admin (Full Access):
  Username: admin
  Password: admin123

HR (View Employees):
  Username: hr_user
  Password: hr123

Employee (View Profile):
  Username: emp_user
  Password: emp123
```

## 📖 How to Use

### 1. Login Page (`index.html`)
- Enter username and password
- Demo credentials available on page
- Submit form to login
- Token stored in localStorage automatically

### 2. Dashboard (`dashboard.html`)
- View your role and permissions
- See system status
- Access navigation to other pages
- Only admins see "Add Employee" button

### 3. Employee List (`employees.html`)
- View all employees in table format
- Shows: Name, Email, Department, Job Title
- Only accessible to Admin and HR roles
- Loading state while fetching data
- Empty state if no employees

### 4. Add Employee (`add-employee.html`)
- Form to create new employee
- Admin only access
- Fields: Name, Email, Department, Job ID, User ID
- Success/error messages
- Auto-redirect after successful creation

## 🔌 API Integration

The frontend communicates with the backend via fetch API:

### Endpoints Used

```javascript
// Login
POST /api/auth/login
Body: { username, password }

// Get Employees
GET /api/employees
Headers: Authorization: Bearer <token>

// Add Employee
POST /api/employees
Headers: Authorization: Bearer <token>
Body: { name, email, department_id, job_id, user_id }

// Get Profile
GET /api/profile
Headers: Authorization: Bearer <token>
```

### Token Management

Tokens are stored in localStorage with key: `token`
Sent in Authorization header for all authenticated requests:
```javascript
Authorization: Bearer <token>
```

If token expires (401), user is automatically logged out and redirected to login.

## 🎯 JavaScript Functions

### Authentication
```javascript
checkAuth()                    // Verify user is logged in
checkRoleAccess(['Admin'])    // Check user role
logout()                      // Logout user
getCurrentUser()              // Get user info from localStorage
getToken()                    // Get JWT token
```

### API Calls
```javascript
apiGet(endpoint)              // GET request with auth
apiPost(endpoint, data)       // POST request with auth
apiRequest(endpoint, options) // Generic request with auth
```

### UI Helpers
```javascript
showSuccess(message)          // Display success alert
showError(message)            // Display error alert
showSpinner(id)              // Show loading spinner
hideSpinner(id)              // Hide loading spinner
clearMessages()              // Clear all alerts
```

### Utilities
```javascript
validateEmail(email)          // Email validation
hasPermission(action)         // Check user permission
formatDate(dateString)        // Format ISO date
escapeHtml(text)             // Prevent XSS
```

## 🎨 Component Examples

### Login Form
```html
<form id="loginForm">
  <input type="text" name="username" required>
  <input type="password" name="password" required>
  <button type="submit">Sign In</button>
</form>
```

### Navigation Card
```html
<a href="employees.html" class="nav-card">
  <div class="nav-card-icon">👥</div>
  <h4>View Employees</h4>
  <p>Browse and manage all employees</p>
</a>
```

### Employee Table
```html
<table class="employees-table">
  <thead>
    <tr>
      <th>Name</th>
      <th>Email</th>
      <th>Department</th>
      <th>Job Title</th>
    </tr>
  </thead>
  <tbody>
    <!-- Populated by JavaScript -->
  </tbody>
</table>
```

## 🎭 Responsive Design

All pages are fully responsive:
- Desktop: Full multi-column layouts
- Tablet: 2-column grid layouts
- Mobile: Single column with optimized spacing

### Breakpoints
- 1200px+ : Desktop (full features)
- 768px - 1199px : Tablet (2 columns)
- 480px - 767px : Mobile (1 column)
- < 480px : Small mobile (minimal spacing)

## 🔒 Security Considerations

✅ **Implemented**
- JWT token validation
- Authorization checks per page
- Input validation and sanitization
- XSS prevention (escapeHtml function)
- Secure token storage (localStorage)
- CORS headers from backend

⚠️ **Production Considerations**
- Use HTTPS in production
- Implement refresh tokens
- Add rate limiting
- Setup CSRF protection
- Use secure cookies for sensitive data
- Add content security policy headers

## 🐛 Debugging

### Check User Info
```javascript
// In browser console:
debugUser()
// or
console.log(getCurrentUser())
```

### Check API Requests
```javascript
// Browser DevTools → Network tab
// Watch XHR requests to backend
```

### Local Storage
```javascript
// View stored data:
localStorage.getItem('token')
localStorage.getItem('user')

// Clear data:
localStorage.clear()
```

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Android)

## 🚀 Customization

### Change Colors
Edit CSS variables in `style.css`:
```css
:root {
    --color-primary: #C97B36;
    --bg-primary: #F5E9D7;
    /* ... more variables */
}
```

### Change Fonts
Update `@import` in `style.css`:
```css
@import url('https://fonts.googleapis.com/...');
```

### Add Pages
1. Create new HTML file
2. Include `<link rel="stylesheet" href="style.css">`
3. Include `<script src="script.js"></script>`
4. Use existing functions for auth and API calls

## 🎯 Common Tasks

### Add New Role
1. Update backend role in database
2. Add credentials to login page
3. Add permissions in `hasPermission()` function
4. Update visibility in pages

### Add New Endpoint
1. Add endpoint to backend
2. Create function in `script.js` using `apiGet()` or `apiPost()`
3. Use function in appropriate page
4. Add error handling

### Change Form Fields
1. Update HTML in appropriate page
2. Update JavaScript validation
3. Update API payload
4. Update backend endpoint

## 📚 Documentation

- [Backend Documentation](../README.md)
- [API Reference](../README.md#-api-endpoints)
- [Architecture](../ARCHITECTURE.md)

## 🤝 Contributing

To improve the frontend:
1. Follow existing code style
2. Test across devices/browsers
3. Maintain color palette
4. Update documentation
5. Check accessibility

## ⚡ Performance Tips

- Minify CSS and JS in production
- Use CDN for fonts
- Cache API responses when possible
- Lazy load images
- Use service workers for offline support

## 🎓 Learning Resources

- [MDN Web Docs](https://developer.mozilla.org/)
- [CSS Variables Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/--*)
- [Fetch API Docs](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [Web Accessibility](https://www.w3.org/WAI/ARIA/apg/)

## 📞 Support

For issues or questions:
1. Check browser console for errors
2. Verify backend is running
3. Check network requests in DevTools
4. Review backend error responses
5. Check localStorage for token

## 📝 License

ISC

## ✨ Credits

Built with care for a college project.
Beautiful design inspired by modern editorial aesthetics.

---

**Made with ❤️ using HTML, CSS, and JavaScript**
