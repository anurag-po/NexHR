# NexHR - Modern HR Management System

NexHR is a premium, high-performance Human Resources Management System designed with a stunning glassmorphic dark-mode aesthetic. It features a complete end-to-end workflow for employees, managers, and HR administrators.

## 🚀 Key Features

### 🔐 Identity & Access
- **Role-Based Access Control**: Distinct flows for HR Admins, Managers, and Employees.
- **Secure Authentication**: Power by Supabase Auth with custom `employees` table integration.
- **Invite System**: HR can generate unique Employee IDs and invite members via email.

### 👥 Human Resources
- **Employee Directory**: Full searchable master list of all staff.
- **Custom ID Generation**: Automatic formatting: `[Year][Dept][Initials][RollNumber]`.
- **Profile Management**: HR can update roles, departments, and compensation.

### ⏱️ Time & Attendance
- **Clock-In/Out**: Real-time attendance tracking with persistence.
- **HR Overview**: Real-time dashboard widget showing present/absent counts for the entire company.

### 📅 Leave Management
- **Request Flow**: Employees can request Sick, Casual, or Earned leaves.
- **AMS (Approval Management System)**: Unified inbox for managers to approve or reject requests with comments.

### 💰 Payroll & Compensation
- **Secure Salaries**: Compensation data is stored in a separate, restricted table accessible only by the individual and HR Admins.
- **Payslip Generation**: Automatic calculation of Basic, HRA, and Allowances with PDF-ready views.

### 🚧 Future Modules (Placeholders)
- **Recruitment (ATS)**: Job posting and candidate pipeline management.
- **Asset Management**: Tracking company hardware and equipment.
- **Performance Management**: OKRs and annual reviews.
- **Expenses**: Reimbursement tracking and management.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Vanilla CSS (Glassmorphism), Lucide Icons.
- **Backend**: Python 3.x, FastAPI, Uvicorn.
- **Database/Auth**: Supabase (PostgreSQL), Row Level Security (RLS).
- **Email**: SMTP (via Gmail App Passwords).

---

## 📦 Installation & Setup

### Prerequisites
- Node.js & npm
- Python 3.10+
- Supabase Project

### 1. Database Setup
Run the following SQL scripts in your Supabase SQL Editor in order:
1. `schema.sql` (Initial structure)
2. `database_fixes.sql` (RLS policies and Signup logic)
3. `database_fixes_2.sql` (Secure Salary table)

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
# Configure your .env file with Supabase and SMTP keys
python -m uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📄 Environment Configuration

Create a `.env` file in the `backend/` directory:
```env
SUPABASE_URL=...
SUPABASE_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SMTP_EMAIL=hrmsservice2@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
```

---

## 🎨 Design Principles
- **Glassmorphism**: Subtle blurs and translucent borders for a premium feel.
- **Micro-animations**: Smooth fade-ins and hover states.
- **Accessibility**: High-contrast text on dark backgrounds.
- **Responsiveness**: Flexible grid layouts for desktop and tablet views.
