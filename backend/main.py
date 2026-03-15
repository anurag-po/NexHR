import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

# Initialize Supabase with Service Role Key for Admin privileges
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    print("Warning: Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) if SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY else None

# SMTP Config
SMTP_EMAIL = os.environ.get("SMTP_EMAIL", "")
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD", "")
SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", 587))

app = FastAPI(title="HRMS API")

# Allow CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "HRMS API is running"}

class AddEmployeeRequest(BaseModel):
    first_name: str
    last_name: str
    email: str
    department: str
    role: str
    emp_id: str
    temp_password: str
    email_content: str

def send_welcome_email(to_email: str, subject: str, body: str):
    if not SMTP_PASSWORD or SMTP_PASSWORD == "TODO_APP_PASSWORD_HERE":
        print(f"--- MOCK EMAIL TO {to_email} ---")
        print(body)
        print("--------------------------------")
        return True
        
    try:
        msg = MIMEMultipart()
        msg['From'] = SMTP_EMAIL
        msg['To'] = to_email
        msg['Subject'] = subject
        
        msg.attach(MIMEText(body, 'plain'))
        
        server = smtplib.SMTP(SMTP_HOST, SMTP_PORT)
        server.starttls()
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.send_message(msg)
        server.quit()
        return True
    except Exception as e:
        print(f"Failed to send email: {e}")
        return False

@app.post("/api/add-employee")
def add_employee(req: AddEmployeeRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase client not configured")
        
    try:
        # 1. Create Auth User securely using Service Role (Bypasses normal signup restrictions and auto-confirms)
        auth_response = supabase.auth.admin.create_user({
            "email": req.email,
            "password": req.temp_password,
            "email_confirm": True
        })
        
        new_user_id = auth_response.user.id
        
        # 2. Insert Employee Record using Service Role (Bypasses RLS)
        db_response = supabase.table('employees').insert({
            "id": new_user_id,
            "emp_id": req.emp_id,
            "first_name": req.first_name,
            "last_name": req.last_name,
            "email": req.email,
            "role": req.role,
            "department": req.department,
            "status": 'Active'
        }).execute()
        
        # 3. Send Email
        email_sent = send_welcome_email(
            to_email=req.email,
            subject="Welcome to NexHR - Login Credentials inside",
            body=req.email_content
        )
        
        return {
            "status": "success", 
            "message": "Employee added successfully",
            "user_id": new_user_id,
            "email_sent": email_sent
        }
        
    except Exception as e:
        print(f"Error adding employee: {e}")
        raise HTTPException(status_code=400, detail=str(e))
