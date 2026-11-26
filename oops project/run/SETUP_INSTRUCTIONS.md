# 🚀 PayFlow Setup Instructions

## One-Time Setup

### Prerequisites Check
- [ ] Java 17 or higher installed
- [ ] Node.js 18+ installed
- [ ] Maven (included via `mvnw`)

### Verify Installations
```bash
java -version      # Should show Java 17+
node -version      # Should show v18+
npm -version       # Should show 9+
```

---

## 🎯 Quick Start (Recommended)

### Option 1: Using Startup Scripts (Windows)

**Terminal 1 - Backend:**
```cmd
start-backend.bat
```

**Terminal 2 - Frontend:**
```cmd
start-frontend.bat
```

### Option 2: Using Startup Scripts (Mac/Linux)

**Terminal 1 - Backend:**
```bash
./start-backend.sh
```

**Terminal 2 - Frontend:**
```bash
./start-frontend.sh
```

### Option 3: Manual Start

**Terminal 1 - Backend:**
```bash
cd backendPayroll
./mvnw spring-boot:run          # Mac/Linux
# OR
mvnw.cmd spring-boot:run        # Windows
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install                     # First time only
npm run dev
```

---

## ✅ Verification Steps

### 1. Check Backend is Running
- Look for: `Started DemoApplication in X seconds (JVM running for Y)`
- Backend URL: http://localhost:8080
- Test: Open http://localhost:8080/api/employees in browser
- Should see: JSON response (might be empty array `[]` or employee data)

### 2. Check Frontend is Running
- Look for: `VITE v5.x.x  ready in X ms`
- Frontend URL: http://localhost:5173
- Should see: `➜  Local:   http://localhost:5173/`

### 3. Open Application
- Open browser: http://localhost:5173
- You should see the Login page

---

## 🔐 Test the Application

### Step 1: Login as Employee
1. Go to http://localhost:5173
2. Enter credentials:
   - Email: `john.doe@company.com`
   - Password: `emp001123`
3. Click **Login**
4. You should see:
   - Employee Dashboard
   - Personal details cards (Designation, Salary, Joining Date, Email)
   - **Payroll History with 3 records** (March, April, May 2024)
   - Status: "Connected" (green dot)

### Step 2: Login as HR
1. Logout (top-right corner)
2. Enter credentials:
   - Email: `hr@company.com`
   - Password: `admin123`
3. Click **Login**
4. You should see:
   - HR Dashboard
   - Summary cards (Total Employees: 1, Average Salary, Total Payroll)
   - Employee table with John Doe
   - Actions: Run Payroll, Credentials, Edit, Delete

### Step 3: Run Payroll (HR)
1. In HR Dashboard, find "John Doe" in the table
2. Click **"Run Payroll"** button (💵 icon)
3. First time: Success message with "Generated 1 payroll record(s)"
4. Second time (same month): "Already Exists" message - **This is correct!**
5. Logout
6. Login as employee (`john.doe@company.com`)
7. You should now see the NEW payroll record for October 2025

---

## 🛑 Troubleshooting

### Backend Issues

#### Port 8080 Already in Use
```
Error: Port 8080 is already in use
```
**Solution:**
- Kill the process using port 8080
- Windows: `netstat -ano | findstr :8080` then `taskkill /PID <PID> /F`
- Mac/Linux: `lsof -ti:8080 | xargs kill -9`

#### Maven Build Fails
```
Error: JAVA_HOME not set
```
**Solution:**
- Set JAVA_HOME environment variable
- Windows: `set JAVA_HOME=C:\Program Files\Java\jdk-17`
- Mac/Linux: `export JAVA_HOME=/usr/lib/jvm/java-17-openjdk`

### Frontend Issues

#### npm install fails
```
Error: Cannot find module 'X'
```
**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### Port 5173 Already in Use
```
Error: Port 5173 is already in use
```
**Solution:**
- The Vite dev server will automatically try port 5174, 5175, etc.
- Or kill the process: `lsof -ti:5173 | xargs kill -9` (Mac/Linux)

### Application Issues

#### "Network Error: Cannot connect to backend"
**Symptoms:**
- Red "Disconnected" indicator
- Error toast message

**Solution:**
1. Check if backend is running (Terminal 1)
2. Look for "Started DemoApplication" message
3. Test backend: http://localhost:8080/api/employees
4. If backend not running, restart it
5. Refresh frontend page

#### "No payroll records found"
**This might be normal if:**
- You're a newly created employee (no payroll run yet)
- Database was reset (backend restarted)

**Solution:**
1. Login as HR
2. Run payroll for the employee
3. Logout and login as employee
4. Payroll records should now appear

#### "Generated 0 payroll records"
**This is NORMAL!**
- Means payroll already exists for current month
- System prevents duplicates
- Not an error - working correctly

---

## 🔄 Restart Instructions

### When to Restart

**Restart Backend When:**
- You modified Java code
- You want to reset the database
- Backend crashed or shows errors

**Restart Frontend When:**
- You modified React/TypeScript code (usually auto-reloads)
- Frontend is frozen or not responding
- You see build errors

### How to Restart

**Backend:**
1. Stop: Press `Ctrl+C` in backend terminal
2. Wait for shutdown message
3. Start again: `./mvnw spring-boot:run`

**Frontend:**
1. Stop: Press `Ctrl+C` in frontend terminal
2. Confirm stop: Press `Y` if asked
3. Start again: `npm run dev`

---

## 📊 Data Reset Info

**Important:** Database resets EVERY time backend restarts!

### What Gets Reset:
- All employees (except seeded John Doe)
- All payroll records (except 3 seeded records for John Doe)
- All login credentials (except seeded accounts)

### What Stays:
- Seeded employee: John Doe (EMP001)
- Seeded payroll: March, April, May 2024
- Seeded credentials:
  - Employee: john.doe@company.com / emp001123
  - HR: hr@company.com / admin123

---

## 🎓 Next Steps

After successful setup:

1. **Explore Employee Dashboard**
   - View payroll history
   - Filter by year
   - Check connection status

2. **Explore HR Dashboard**
   - Add new employees
   - Edit employee details
   - Run payroll for employees
   - View employee credentials

3. **Test Workflows**
   - Create a new employee as HR
   - Run payroll for new employee
   - Login as new employee
   - View payroll records

---

## 📝 Common Commands Reference

### Backend (from project root)
```bash
cd backendPayroll
./mvnw clean install          # Build project
./mvnw spring-boot:run        # Run application
./mvnw test                   # Run tests
```

### Frontend (from project root)
```bash
cd frontend
npm install                   # Install dependencies
npm run dev                   # Start dev server
npm run build                 # Build for production
npm run preview               # Preview production build
```

---

## 🆘 Still Having Issues?

1. **Read the error messages carefully** - they usually tell you what's wrong
2. **Check both terminals** - Backend AND Frontend must be running
3. **Review console logs** - Browser console (F12) and terminal outputs
4. **Restart everything** - Sometimes a fresh start helps
5. **Check prerequisites** - Java 17+, Node 18+ installed correctly

---

## ✅ Success Indicators

You know everything is working when:
- ✅ Backend terminal shows: "Started DemoApplication"
- ✅ Frontend terminal shows: "VITE ready"
- ✅ Login page loads at http://localhost:5173
- ✅ Can login as employee and see payroll records
- ✅ Can login as HR and run payroll
- ✅ Green "Connected" indicator in dashboard
- ✅ No error toasts appearing

---

**Ready to go? Start both servers and login! 🚀**

