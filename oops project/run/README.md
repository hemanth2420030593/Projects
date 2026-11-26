# 💼 PayFlow - Payroll Management System

A modern, full-stack payroll management application built with Spring Boot and React.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.7-brightgreen)
![React](https://img.shields.io/badge/React-18.3-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)

---

## ✨ Features

### 👤 Employee Portal
- View personal details and employment information
- Access complete payroll history
- Filter payroll records by year
- Real-time connection status
- Auto-refresh functionality

### 👔 HR Dashboard
- Employee management (CRUD operations)
- **One-click payroll generation**
- View employee credentials
- Interactive summary cards
- Real-time statistics

---

## 🚀 Quick Start

### 1️⃣ Start Backend (Spring Boot)

```bash
cd backendPayroll
./mvnw spring-boot:run          # Mac/Linux
# OR
mvnw.cmd spring-boot:run        # Windows
```

**Backend will run on:** `http://localhost:8080`

### 2️⃣ Start Frontend (React)

```bash
cd frontend
npm install                     # First time only
npm run dev
```

**Frontend will run on:** `http://localhost:5173`

---

## 🔐 Demo Accounts

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Employee** | `john.doe@company.com` | `emp001123` | View personal payroll |
| **HR** | `hr@company.com` | `admin123` | Manage all employees |

---

## 🎯 How It Works

### Running Payroll (HR)
1. Login as HR
2. Click **"Run Payroll"** button next to any employee
3. System generates payroll for current month automatically
4. Calculates:
   - Basic Salary (from employee record)
   - Allowances (10% of salary)
   - Deductions (15% of salary)
   - Net Salary (automatic calculation)

### Why "Generated 0 payroll records"?
✅ **This is NORMAL!** It means:
- Payroll already exists for this month/year
- System prevents duplicate payroll records
- No action needed - payroll is already complete

To create new payroll:
- Wait for next month, OR
- Restart backend (resets database)

---

## 📁 Project Structure

```
Project/
├── backendPayroll/         # Spring Boot API
│   ├── src/main/java/
│   │   └── com/example/demo/
│   │       ├── controller/   # REST endpoints
│   │       ├── service/      # Business logic
│   │       ├── model/        # Database entities
│   │       └── repository/   # Data access
│   └── pom.xml
│
├── frontend/              # React SPA
│   ├── src/
│   │   ├── pages/        # Main views
│   │   ├── services/     # API integration
│   │   └── components/   # UI components
│   └── package.json
│
└── PROJECT_GUIDE.md      # Detailed documentation
```

---

## 🛠️ Tech Stack

**Backend:**
- Spring Boot 3.5.7
- H2 Database (in-memory)
- JPA/Hibernate
- Maven

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS + shadcn/ui
- Axios (API calls)

---

## 🗄️ Database

- **Type:** H2 (in-memory)
- **Reset:** Every backend restart
- **Auto-Seed:** Employee + HR users + 3 sample payroll records

---

## 📖 Documentation

For complete setup instructions, troubleshooting, and API reference, see:
👉 **[PROJECT_GUIDE.md](./PROJECT_GUIDE.md)**

---

## ❗ Common Issues

### "Network Error"
- ✅ Ensure backend is running on port 8080
- ✅ Check: `http://localhost:8080/api/employees`

### "0 payroll records generated"
- ✅ This is normal! Payroll already exists for this month
- ✅ No error - system working correctly

### Backend won't start
- ✅ Port 8080 might be in use
- ✅ Kill other processes or change port

---

## 🎓 Project Info

**Course:** Object-Oriented Programming (OOPS)  
**Semester:** 3  
**Degree:** B.Tech  

---

## 📝 License

Educational project for academic purposes.

---

## 🚀 Getting Help

1. Read [PROJECT_GUIDE.md](./PROJECT_GUIDE.md)
2. Check backend console for errors
3. Check browser console (F12) for frontend errors
4. Ensure both servers are running

---

**Made with ❤️ for learning Spring Boot + React**

