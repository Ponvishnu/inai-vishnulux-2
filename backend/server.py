from fastapi import FastAPI, HTTPException, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta
import uuid
import random
import hashlib
import boto3
import os
from passlib.context import CryptContext
from databases import Database
from sqlalchemy import create_engine, MetaData, Table, Column, String, DateTime, Boolean, Integer, Text
from sqlalchemy.sql import select, insert, update, delete
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="Inai Mobile API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# PostgreSQL Connection (using asyncpg driver)
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://inaiuser:Inai@20K5@localhost:5432/inaidb")
database = Database(DATABASE_URL)
metadata = MetaData()

# Define Tables
users_table = Table(
    "users",
    metadata,
    Column("user_id", String, primary_key=True),
    Column("email", String, unique=True, nullable=False),
    Column("mobile", String),
    Column("country_code", String),
    Column("username", String),
    Column("dob", String),
    Column("profile_photo_url", Text),
    Column("partner_code", String, unique=True),
    Column("partner_id", String),
    Column("created_at", DateTime, default=datetime.utcnow),
    Column("mobile_verified_at", DateTime),
    Column("connected_at", DateTime),
    Column("is_profile_complete", Boolean, default=False),
)

otps_table = Table(
    "otps",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("email", String, nullable=False),
    Column("otp", String, nullable=False),
    Column("created_at", DateTime, default=datetime.utcnow),
    Column("expires_at", DateTime),
)

todos_table = Table(
    "todos",
    metadata,
    Column("todo_id", String, primary_key=True),
    Column("user_id", String, nullable=False),
    Column("title", String, nullable=False),
    Column("description", Text),
    Column("date", String, nullable=False),
    Column("time", String),
    Column("emoji", String, default="🌸"),
    Column("remind_before_days", Integer, default=1),
    Column("completed", Boolean, default=False),
    Column("created_at", DateTime, default=datetime.utcnow),
)

events_table = Table(
    "events",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("user_id", String, nullable=False),
    Column("type", String, nullable=False),
    Column("title", String, nullable=False),
    Column("date", String),
    Column("created_at", DateTime, default=datetime.utcnow),
)

# Create tables (sync operation with psycopg2)
sync_engine = create_engine(DATABASE_URL.replace('+asyncpg', ''))
try:
    metadata.create_all(sync_engine)
    print("✅ Database tables created successfully")
except Exception as e:
    print(f"⚠️  Error creating tables: {e}")

# AWS S3 Configuration
s3_client = boto3.client(
    's3',
    aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID', 'DO801UQ4KYX2ABVYJT4L'),
    aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY', 'AWHAZ0GjOBFZY1jtK4vJle+6y7yzna2mmmZWypZ0b0k'),
    region_name=os.getenv('AWS_REGION', 'ap-southeast-1')
)
S3_BUCKET = os.getenv('S3_BUCKET_NAME', 'inai-blob-storage')

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Models
class EmailVerifyRequest(BaseModel):
    email: EmailStr

class OTPVerifyRequest(BaseModel):
    email: EmailStr
    otp: str

class MobileVerifyRequest(BaseModel):
    email: EmailStr
    mobile: str
    country_code: str

class ProfileCreateRequest(BaseModel):
    email: EmailStr
    username: str
    dob: str
    profile_photo_url: Optional[str] = None

class PartnerConnectRequest(BaseModel):
    user_id: str
    partner_code: str

class CountdownUpdateRequest(BaseModel):
    user_id: str
    countdown_type: str
    custom_date: Optional[str] = None
    custom_title: Optional[str] = None

class TodoCreateRequest(BaseModel):
    user_id: str
    title: str
    description: Optional[str] = None
    date: str
    time: Optional[str] = None
    remind_before_days: int = 1
    emoji: Optional[str] = "🌸"

# Helper Functions
def generate_otp():
    return str(random.randint(10000, 99999))

def generate_partner_code():
    return ''.join(random.choices('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', k=8))

async def send_otp_email(email: str, otp: str):
    print(f"OTP {otp} sent to {email}")
    return True

# Startup/Shutdown
@app.on_event("startup")
async def startup():
    await database.connect()
    print("✅ Connected to PostgreSQL database")

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

# API Endpoints
@app.get("/")
async def root():
    return {"message": "Inai Mobile API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "database": "postgresql", "timestamp": datetime.utcnow().isoformat()}

# 1. Email Verification
@app.post("/api/auth/verify-email")
async def verify_email(request: EmailVerifyRequest):
    try:
        otp = generate_otp()
        
        # Delete old OTPs for this email
        query = delete(otps_table).where(otps_table.c.email == request.email)
        await database.execute(query)
        
        # Insert new OTP
        query = insert(otps_table).values(
            email=request.email,
            otp=otp,
            created_at=datetime.utcnow(),
            expires_at=datetime.utcnow() + timedelta(minutes=10)
        )
        await database.execute(query)
        
        await send_otp_email(request.email, otp)
        
        return {
            "success": True,
            "message": "OTP sent to your email",
            "otp": otp  # For testing
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 2. OTP Verification
@app.post("/api/auth/verify-otp")
async def verify_otp(request: OTPVerifyRequest):
    try:
        query = select(otps_table).where(otps_table.c.email == request.email)
        otp_record = await database.fetch_one(query)
        
        if not otp_record:
            raise HTTPException(status_code=404, detail="OTP not found")
        
        if datetime.utcnow() > otp_record['expires_at']:
            raise HTTPException(status_code=400, detail="OTP expired")
        
        if otp_record['otp'] != request.otp:
            raise HTTPException(status_code=400, detail="Invalid OTP")
        
        # Delete OTP
        query = delete(otps_table).where(otps_table.c.email == request.email)
        await database.execute(query)
        
        return {"success": True, "message": "Email verified successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 3. Mobile Verification
@app.post("/api/auth/verify-mobile")
async def verify_mobile(request: MobileVerifyRequest):
    try:
        # Check if user exists
        query = select(users_table).where(users_table.c.email == request.email)
        user = await database.fetch_one(query)
        
        if user:
            # Update existing user
            query = update(users_table).where(users_table.c.email == request.email).values(
                mobile=request.mobile,
                country_code=request.country_code,
                mobile_verified_at=datetime.utcnow()
            )
            await database.execute(query)
        else:
            # Create new user
            query = insert(users_table).values(
                user_id=str(uuid.uuid4()),
                email=request.email,
                mobile=request.mobile,
                country_code=request.country_code,
                mobile_verified_at=datetime.utcnow()
            )
            await database.execute(query)
        
        return {"success": True, "message": "Mobile number verified"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 4. Create Profile
@app.post("/api/auth/create-profile")
async def create_profile(request: ProfileCreateRequest):
    try:
        user_id = str(uuid.uuid4())
        partner_code = generate_partner_code()
        
        # Check if user exists
        query = select(users_table).where(users_table.c.email == request.email)
        user = await database.fetch_one(query)
        
        if user:
            # Update existing user
            query = update(users_table).where(users_table.c.email == request.email).values(
                user_id=user_id,
                username=request.username,
                dob=request.dob,
                profile_photo_url=request.profile_photo_url,
                partner_code=partner_code,
                is_profile_complete=True
            )
            await database.execute(query)
        else:
            # Create new user
            query = insert(users_table).values(
                user_id=user_id,
                email=request.email,
                username=request.username,
                dob=request.dob,
                profile_photo_url=request.profile_photo_url,
                partner_code=partner_code,
                is_profile_complete=True,
                created_at=datetime.utcnow()
            )
            await database.execute(query)
        
        return {
            "success": True,
            "message": "Profile created successfully",
            "user_id": user_id,
            "partner_code": partner_code
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 5. Upload Profile Photo
@app.post("/api/upload/profile-photo")
async def upload_profile_photo(file: UploadFile = File(...), user_id: str = None):
    try:
        file_extension = file.filename.split('.')[-1]
        filename = f"profiles/{user_id}_{uuid.uuid4()}.{file_extension}"
        
        s3_client.upload_fileobj(
            file.file,
            S3_BUCKET,
            filename,
            ExtraArgs={'ContentType': file.content_type}
        )
        
        photo_url = f"https://{S3_BUCKET}.s3.ap-southeast-1.amazonaws.com/{filename}"
        
        return {"success": True, "photo_url": photo_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 6. Connect Partner
@app.post("/api/partner/connect")
async def connect_partner(request: PartnerConnectRequest):
    try:
        # Find partner by code
        query = select(users_table).where(users_table.c.partner_code == request.partner_code)
        partner = await database.fetch_one(query)
        
        if not partner:
            raise HTTPException(status_code=404, detail="Invalid partner code")
        
        if partner['partner_id']:
            raise HTTPException(status_code=400, detail="Partner already connected")
        
        # Update both users
        query = update(users_table).where(users_table.c.user_id == request.user_id).values(
            partner_id=partner['user_id'],
            connected_at=datetime.utcnow()
        )
        await database.execute(query)
        
        query = update(users_table).where(users_table.c.user_id == partner['user_id']).values(
            partner_id=request.user_id,
            connected_at=datetime.utcnow()
        )
        await database.execute(query)
        
        return {
            "success": True,
            "message": "Partner connected successfully",
            "partner": {
                "user_id": partner['user_id'],
                "username": partner['username'],
                "profile_photo_url": partner['profile_photo_url'],
                "dob": partner['dob']
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 7. Get User Profile
@app.get("/api/user/{user_id}")
async def get_user_profile(user_id: str):
    try:
        query = select(users_table).where(users_table.c.user_id == user_id)
        user = await database.fetch_one(query)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        partner_info = None
        if user['partner_id']:
            query = select(users_table).where(users_table.c.user_id == user['partner_id'])
            partner = await database.fetch_one(query)
            if partner:
                partner_info = {
                    "user_id": partner['user_id'],
                    "username": partner['username'],
                    "profile_photo_url": partner['profile_photo_url'],
                    "dob": partner['dob']
                }
        
        return {
            "success": True,
            "user": dict(user),
            "partner": partner_info
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 8. Get Countdown
@app.get("/api/countdown/{user_id}")
async def get_countdown(user_id: str):
    try:
        query = select(users_table).where(users_table.c.user_id == user_id)
        user = await database.fetch_one(query)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        partner = None
        if user['partner_id']:
            query = select(users_table).where(users_table.c.user_id == user['partner_id'])
            partner = await database.fetch_one(query)
        
        today = datetime.utcnow().date()
        nearest_event = None
        min_days = float('inf')
        
        # Partner's birthday
        if partner and partner['dob']:
            partner_dob = datetime.strptime(partner['dob'], "%Y-%m-%d").date()
            next_birthday = partner_dob.replace(year=today.year)
            if next_birthday < today:
                next_birthday = next_birthday.replace(year=today.year + 1)
            days_until = (next_birthday - today).days
            
            if days_until < min_days:
                min_days = days_until
                nearest_event = {
                    "type": "birthday",
                    "title": f"{partner['username']}'s Birthday",
                    "date": next_birthday.isoformat(),
                    "days_until": days_until
                }
        
        # Check custom events
        query = select(events_table).where(events_table.c.user_id == user_id)
        custom_events = await database.fetch_all(query)
        
        for event in custom_events:
            if event['date']:
                event_date = datetime.strptime(event['date'], "%Y-%m-%d").date()
                if event_date >= today:
                    days_until = (event_date - today).days
                    if days_until < min_days:
                        min_days = days_until
                        nearest_event = {
                            "type": event['type'],
                            "title": event['title'],
                            "date": event_date.isoformat(),
                            "days_until": days_until
                        }
        
        return {"success": True, "countdown": nearest_event}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 9. Create Todo
@app.post("/api/todos/create")
async def create_todo(request: TodoCreateRequest):
    try:
        todo_id = str(uuid.uuid4())
        
        query = insert(todos_table).values(
            todo_id=todo_id,
            user_id=request.user_id,
            title=request.title,
            description=request.description,
            date=request.date,
            time=request.time,
            emoji=request.emoji,
            remind_before_days=request.remind_before_days,
            completed=False,
            created_at=datetime.utcnow()
        )
        await database.execute(query)
        
        return {
            "success": True,
            "message": "Todo created successfully",
            "todo_id": todo_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 10. Get All Todos
@app.get("/api/todos/{user_id}")
async def get_todos(user_id: str):
    try:
        query = select(todos_table).where(todos_table.c.user_id == user_id).order_by(todos_table.c.date)
        todos = await database.fetch_all(query)
        
        return {
            "success": True,
            "todos": [dict(todo) for todo in todos]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 11. Update Countdown
@app.post("/api/events/update-countdown")
async def update_countdown(request: CountdownUpdateRequest):
    try:
        query = insert(events_table).values(
            user_id=request.user_id,
            type=request.countdown_type,
            title=request.custom_title or request.countdown_type.replace('_', ' ').title(),
            date=request.custom_date,
            created_at=datetime.utcnow()
        )
        await database.execute(query)
        
        return {"success": True, "message": "Countdown event updated"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
