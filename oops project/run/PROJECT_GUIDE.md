# PayFlow - Payroll Management System

## 🚀 Quick Start Guide

### Prerequisites
- **Java 17+** installed
- **Node.js 18+** and npm/bun installed
- **Maven** (comes with the project via `mvnw`)

---

## 📦 Backend Setup (Spring Boot)

### 1. Navigate to Backend Directory
```bash
cd backendPayroll
```

### 2. Start the Backend Server

**Windows:**
```bash
mvnw.cmd spring-boot:run
```

**Mac/Linux:**
```bash
./mvnw spring-boot:run
```

### 3. Verify Backend is Running
- You should see: `Started DemoApplication in X seconds`
- Backend runs on: `http://localhost:8080`
- Test endpoint: `http://localhost:8080/api/employees`

---

## 🎨 Frontend Setup (React + Vite)

### 1. Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Dependencies (First Time Only)
```bash
npm install
```

### 3. Start the Development Server
```bash
npm run dev
```

### 4. Access the Application
- Frontend runs on: `http://localhost:5173`
- Open in browser: `http://localhost:5173`

---

## 🔐 Login Credentials

### Employee Account
- **Email:** `john.doe@company.com`
- **Password:** `emp001123`
- **Role:** Employee
- **Access:** View personal details and payroll history

### HR Account
- **Email:** `hr@company.com`
- **Password:** `admin123`
- **Role:** HR Manager
- **Access:** Manage employees, run payroll, view credentials

---

## 📊 Features

### Employee Dashboard
- View personal details (designation, salary, joining date, email)
- View payroll history (month, year, basic salary, allowances, deductions, net salary)
- Filter payroll records by year
- Real-time connection status indicator
- Automatic data refresh

### HR Dashboard
- View all employees in a table
- Add new employees with auto-generated credentials
- Edit employee details
- Delete employees
- **Run Payroll:** Generate payroll records for employees
- View employee login credentials
- Summary cards: Total Employees, Average Salary, Total Payroll
- Current month display

---

## 🔄 How to Run Payroll (HR)

1. **Login as HR** (`hr@company.com` / `admin123`)
2. Navigate to the **All Employees** table
3. Find the employee you want to run payroll for
4. Click the **"Run Payroll"** button (💵 icon)
5. System will:
   - Generate a payroll record for the current month and year
   - Calculate allowances (10% of salary) and deductions (15% of salary)
   - Calculate net salary automatically
   - **Skip if payroll already exists** for that month/year (prevents duplicates)
6. You'll see a success message: `"Payroll run successfully! Generated X payroll record(s)."`
   - **0 records** = Payroll already exists for this month
   - **1 record** = New payroll successfully created

7. **View the result:**
   - Logout from HR
   - Login as the employee
   - See the new payroll entry in their dashboard

---

## 🗄️ Database (H2 In-Memory)

### Important Notes
- **Database resets on every backend restart**
- **Seeded data** is automatically created on startup:
  - 1 Employee (John Doe)
  - 2 User accounts (Employee + HR)
  - 3 Payroll records (March, April, May 2024)

### Access H2 Console (Optional)
- URL: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:testdb`
- Username: `sa`
- Password: `password`

---

## ❓ Troubleshooting

### "Network Error: Cannot connect to backend server"
**Problem:** Frontend can't reach backend
**Solution:**
1. Make sure backend is running (`mvnw spring-boot:run`)
2. Check backend console for errors
3. Verify port 8080 is not blocked by firewall
4. Test: Open `http://localhost:8080/api/employees` in browser

### "Payroll run successfully! Generated 0 payroll record(s)."
**Problem:** Payroll already exists for that month/year
**Solution:**
- This is **normal behavior** (prevents duplicates)
- To generate new payroll:
  - Change system date, OR
  - Restart backend (database resets), OR
  - Manually delete the payroll record from H2 console

### Backend Won't Start
**Problem:** Port 8080 already in use
**Solution:**
1. Kill any other process using port 8080
2. Or change port in `application.properties`:
   ```properties
   server.port=8081
   ```
3. Update frontend `apiService.ts` to match new port

### Frontend Shows "Disconnected"
**Problem:** Backend not accessible
**Solution:**
1. Restart backend
2. Wait for "Started DemoApplication" message
3. Refresh frontend page

### No Payroll Records for Employee
**Problem:** Employee has no payroll history
**Solution:**
1. Login as HR
2. Run payroll for that employee
3. Logout and login as employee to see records

---

## 🏗️ Project Structure

```
Project/
├── backendPayroll/          # Spring Boot Backend
│   ├── src/main/java/
│   │   └── com/example/demo/
│   │       ├── controller/  # REST API endpoints
│   │       ├── service/     # Business logic
│   │       ├── model/       # JPA entities
│   │       ├── repository/  # Database access
│   │       ├── dto/         # Data transfer objects
│   │       └── TestDataSeeder.java  # Auto-seed data on startup
│   ├── src/main/resources/
│   │   └── application.properties   # Database config
│   └── pom.xml             # Maven dependencies
│
└── frontend/               # React + TypeScript Frontend
    ├── src/
    │   ├── components/     # Reusable UI components
    │   ├── pages/          # Main pages (Login, Employee, HR dashboards)
    │   ├── services/       # API calls (apiService, authService)
    │   └── hooks/          # Custom React hooks
    ├── package.json        # npm dependencies
    └── vite.config.ts      # Vite configuration
```

---

## 🔧 Tech Stack

### Backend
- **Spring Boot 3.5.7**
- **H2 Database** (in-memory)
- **JPA/Hibernate** (ORM)
- **Lombok** (boilerplate reduction)
- **Maven** (build tool)

### Frontend
- **React 18.3**
- **TypeScript**
- **Vite** (build tool)
- **Tailwind CSS** (styling)
- **shadcn/ui** (component library)
- **Axios** (HTTP client)
- **React Router** (routing)

---

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - Login

### Employees
- `GET /api/employees` - Get all employees
- `GET /api/employees/{id}` - Get employee by ID
- `POST /api/employees` - Create employee
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Delete employee
- `GET /api/employees/{id}/credentials` - Get employee credentials

### Payroll
- `GET /api/payroll/employee/{employeeId}` - Get payroll history for employee
- `POST /api/payroll/run` - Run payroll for employees
  ```json
  {
    "employeeIds": [1, 2, 3],
    "month": 10,
    "year": 2025
  }
  ```

---

## 🎯 Future Enhancements

- [ ] Persistent database (PostgreSQL/MySQL)
- [ ] Real JWT authentication
- [ ] Password hashing (BCrypt)
- [ ] Email notifications for payroll
- [ ] PDF payroll slip generation
- [ ] Advanced payroll calculations (tax brackets, benefits)
- [ ] Employee self-service (update profile, download payslips)
- [ ] Admin role with advanced permissions
- [ ] Payroll history reports and analytics
- [ ] Multi-company support

---

## 📄 License

This is a college project for educational purposes.

---

## 👨‍💻 Author

**B.Tech SEM 3 - OOPS Project**

---

## 🆘 Need Help?

If you encounter any issues:
1. Check the troubleshooting section above
2. Review backend console logs for errors
3. Check frontend browser console (F12) for errors
4. Ensure both backend AND frontend are running simultaneously
5. Try restarting both servers

**Remember:** Backend MUST be running before frontend can work!

