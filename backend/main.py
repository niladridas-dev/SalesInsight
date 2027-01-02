from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


from database import engine, Base
import models
from routers import sales, analytics, upload, authentication

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SalesInsight API",
    description="Business Sales Analytics Dashboard API",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(sales.router)
app.include_router(analytics.router)
app.include_router(upload.router)
app.include_router(authentication.router)

@app.get("/")
def home():
    return {
        "message": "Welcome to SalesInsight API",
        "status": "Backend is running successfully",
        "database": "Connected successfully"
    }