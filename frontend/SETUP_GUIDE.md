# 🚀 Frontend Setup & Quick Start Guide

## Prerequisites

Before starting the frontend, make sure:

1. ✅ Backend is running on `http://localhost:5000`
2. ✅ Database is set up with sample data
3. ✅ Modern web browser installed (Chrome, Firefox, Safari, Edge)

## 🎯 Quick Start (2 minutes)

### Option 1: Open Directly in Browser
```bash
# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

### Option 2: Run Local Server
```bash
# Python 3 (recommended)
python -m http.server 8000
# Then visit: http://localhost:8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (requires installation)
npx http-server
# Then visit: http://localhost:8080

# Ruby
ruby -run -ehttpd . -p8000
# Then visit: http://localhost:8000
```

### Option 3: Use VS Code Live Server
1. Install "Live Server" extension in VS Code
2. Right-click `index.html`
3. Click "Open with Live Server"

## 📖 Usage Flow

### 1. Login
```
Visit frontend → Enter credentials → Click "Sign In"
```

**Test Credentials:**
- Admin: `admin` / `admin123`
- HR: `hr_user` / `hr123`
- Employee: `emp_user` / `emp123`

### 2. Dashboard
```
View your role → Click navigation cards
```

### 3. View Employees (Admin & HR)
```
Click "View Employees" → See table → Click email to contact
```

### 4. Add Employee (Admin Only)
```
Click "Add Employee" → Fill form → Submit → Redirect to list
```

### 5. Logout
```
Click "Logout" button → Redirect to login
```

## 🎨 File Organization

```
frontend/
├── index.html          # 📄 Login page
├── dashboard.html      # 📄 Main dashboard
├── employees.html      # 📄 Employee list
├── add-employee.html   # 📄 Add employee form
├── style.css           # 🎨 All styles
├── script.js           # ⚙️ All JavaScript
└── README.md           # 📖 Full documentation
```

## 🔧 Configuration

### Change Backend URL
If backend is on different host/port:

**In `script.js`, change line 15:**
```javascript
const API_BASE_URL = 'http://localhost:5000'; // Change this
```

### Change Colors
**In `style.css`, edit `:root` section:**
```css
:root {
    --color-primary: #C97B36;      /* Change these */
    --bg-primary: #F5E9D7;
    /* ... more colors ... */
}
```

### Change Fonts
**In `style.css`, update `@import`:**
```css
@import url('https://fonts.googleapis.com/...');
```

## ✨ Features Overview

| Feature | Location | Access |
|---------|----------|--------|
| Login | index.html | Anyone |
| Dashboard | dashboard.html | Authenticated |
| Employees | employees.html | Admin, HR |
| Add Employee | add-employee.html | Admin only |

## 🔐 Authentication Flow

```
1. User enters credentials on login page
2. Frontend sends POST /api/auth/login
3. Backend validates and returns JWT token
4. Frontend stores token in localStorage
5. Token sent with every request in Authorization header
6. Backend validates token on protected routes
7. If token expires (401), user redirected to login
8. Logout clears token and redirects to login
```

## 🐛 Troubleshooting

### Problem: "Backend Connection Failed"
**Solution:**
1. Check if backend is running: `npm start` in backend folder
2. Check backend URL in `script.js` (should be `http://localhost:5000`)
3. Check browser console for error messages
4. Verify CORS is enabled in backend

### Problem: "Login Not Working"
**Solution:**
1. Check network tab in DevTools (F12)
2. Verify username/password are correct
3. Check backend is running and database has users
4. Check browser console for error details

### Problem: "Can't View Employees"
**Solution:**
1. Verify you're logged in with correct role (Admin or HR)
2. Check browser console for errors
3. Verify token is in localStorage: `localStorage.getItem('token')`
4. Check backend `/api/employees` endpoint works

### Problem: "Add Employee Fails"
**Solution:**
1. Verify you're logged in as Admin
2. Check all required fields are filled
3. Verify User ID (if provided) is a number
4. Check backend response in DevTools
5. Check backend database for constraints

### Problem: "Styling Looks Broken"
**Solution:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh page (Ctrl+Shift+R)
3. Check `style.css` is loaded (DevTools → Network tab)
4. Check for console errors

### Problem: "Responsive Design Not Working"
**Solution:**
1. Add viewport meta tag in HTML (already included)
2. Check browser zoom is 100%
3. Resize browser window manually
4. Test on actual mobile device

## 📱 Testing on Different Devices

### Mobile (Chrome DevTools)
1. Press F12
2. Click device icon (top left)
3. Choose device or drag to resize
4. Test navigation and forms

### Tablet
1. Resize window to 600-900px width
2. Check 2-column layouts work
3. Verify touch areas are large enough

### Desktop
1. Test at 1200px+ width
2. Check hover effects work
3. Verify animations are smooth

## 🔍 Browser DevTools Tips

### Check Network Requests
1. Open DevTools (F12)
2. Go to Network tab
3. Perform action (login, add employee)
4. Look for requests and responses
5. Check for 200 OK or error status

### Check localStorage
1. Open DevTools (F12)
2. Go to Application tab
3. Click localStorage
4. View stored token and user data

### Check Console
1. Open DevTools (F12)
2. Go to Console tab
3. Check for error messages
4. Run: `getCurrentUser()` to see logged-in user

### Debug JavaScript
1. Set breakpoints by clicking line number
2. Reload page
3. Step through code
4. Inspect variables

## 🎓 Learning Tips

### Understand the Code
1. Start with `index.html` (simplest)
2. Read `style.css` color palette section
3. Check `script.js` function comments
4. Trace flow: Login → API Call → Update UI

### Modify Features
1. Add new button → Add HTML + CSS + JavaScript
2. Change styling → Edit `style.css`
3. Add new page → Copy existing page + modify
4. Change API call → Use `apiGet()` or `apiPost()`

### Test Thoroughly
1. Test all roles (Admin, HR, Employee)
2. Test on mobile and desktop
3. Test error scenarios (wrong password)
4. Test permission boundaries

## 🚀 Deployment

### For Production

1. **Update Backend URL**
   - Change `API_BASE_URL` in `script.js` to production URL
   - Example: `const API_BASE_URL = 'https://api.example.com'`

2. **Minify Code**
   - Compress `style.css` and `script.js`
   - Use online tools like minifier.org

3. **Enable HTTPS**
   - Get SSL certificate
   - Update URLs to use `https://`
   - Set secure cookies

4. **Setup CDN**
   - Host static files on CDN
   - Use image optimization
   - Enable gzip compression

5. **Security Headers**
   - Add Content-Security-Policy
   - Add X-Frame-Options
   - Add X-Content-Type-Options

### Deployment Options

**GitHub Pages** (Free, simple)
```bash
1. Push to GitHub
2. Enable GitHub Pages in settings
3. Set custom domain (optional)
```

**Netlify** (Free, fast)
```bash
1. Connect GitHub repo
2. Deploy automatically
3. Custom domain included
```

**Vercel** (Free, optimized)
```bash
1. Import project
2. Deploy one-click
3. Auto-updates on push
```

**Traditional Hosting**
1. Upload files via FTP
2. Update backend URL
3. Ensure HTTPS enabled

## 📞 Support & Help

### Check These First
1. ✅ Backend is running?
2. ✅ Correct backend URL in `script.js`?
3. ✅ Database has test data?
4. ✅ Browser cache cleared?
5. ✅ Console errors checked?

### Debug Steps
1. Open DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Run `debugUser()` in console
5. Check localStorage has token

### Common Errors

**CORS Error:**
→ Backend not running or wrong URL

**401 Unauthorized:**
→ Token expired or invalid, try logging in again

**404 Not Found:**
→ Backend endpoint doesn't exist, check URL

**Network Error:**
→ Backend down or unreachable, check connection

## ✅ Verification Checklist

Before considering frontend ready:

```
□ Login page loads successfully
□ Can login with test credentials
□ Dashboard displays user role
□ Navigation buttons work
□ Employee list loads (for Admin/HR)
□ Add employee form works (for Admin)
□ Logout works and redirects to login
□ Styling looks good on desktop
□ Styling responsive on mobile
□ All colors match design
□ No console errors
□ Token stored in localStorage
□ Backend URL correct
□ All pages have navbar
□ All pages have footer
```

## 🎉 You're Ready!

The frontend is fully functional and ready to use:

✅ Beautiful, responsive UI
✅ Secure JWT authentication
✅ Role-based access control
✅ Complete CRUD operations
✅ Production-ready code
✅ Full documentation

**Enjoy your Employee Management System! 🚀**

---

**Need help?** Check the full README.md in this folder for detailed documentation.
