from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class ImageGenerateRequest(BaseModel):
    message: str

class GeneratedImage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    message: str
    image_base64: str
    created_at: str

class GeneratedImageListItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    message: str
    image_base64: str
    created_at: str

# Routes
@api_router.get("/")
async def root():
    return {"message": "Inspirational Image Generator API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

@api_router.post("/images/generate", response_model=GeneratedImage)
async def generate_image(request: ImageGenerateRequest):
    """Generate an inspirational image based on user message"""
    from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
    
    api_key = os.environ.get('EMERGENT_LLM_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail="API key not configured")
    
    # Build the enhanced prompt for inspirational imagery
    # IMPORTANT: Do NOT include any text in the image - text will be overlaid programmatically
    enhanced_prompt = f"""Create a high-quality inspirational background image that visually represents the theme: "{request.message}"

Style: realistic professional photography.
Scene: calm, meaningful environment that reflects leadership, growth, or clarity.
Subject: real people in natural, static actions (thinking, walking forward, looking at horizon).
Mood: uplifting, trustworthy, calm, confident.
Lighting: soft, warm, natural.
Composition: clean, minimal, with large negative space in the center or bottom for text to be added later.
Aspect ratio: 16:9 optimized for social media.

CRITICAL: Do NOT include any text, words, letters, numbers, or typography in the image. The image should be purely visual with no text elements whatsoever. Leave clean empty space where text can be overlaid later."""

    try:
        image_gen = OpenAIImageGeneration(api_key=api_key)
        images = await image_gen.generate_images(
            prompt=enhanced_prompt,
            model="gpt-image-1",
            number_of_images=1
        )
        
        if not images or len(images) == 0:
            raise HTTPException(status_code=500, detail="No image was generated")
        
        image_base64 = base64.b64encode(images[0]).decode('utf-8')
        
        # Save to database
        image_id = str(uuid.uuid4())
        created_at = datetime.now(timezone.utc).isoformat()
        
        doc = {
            "id": image_id,
            "message": request.message,
            "image_base64": image_base64,
            "created_at": created_at
        }
        
        await db.generated_images.insert_one(doc)
        
        logger.info(f"Generated image {image_id} for message: {request.message[:50]}...")
        
        return GeneratedImage(
            id=image_id,
            message=request.message,
            image_base64=image_base64,
            created_at=created_at
        )
        
    except Exception as e:
        logger.error(f"Image generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")

@api_router.get("/images", response_model=List[GeneratedImageListItem])
async def get_all_images():
    """Get all generated images for gallery"""
    images = await db.generated_images.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return images

@api_router.get("/images/{image_id}", response_model=GeneratedImage)
async def get_image(image_id: str):
    """Get a single image by ID"""
    image = await db.generated_images.find_one({"id": image_id}, {"_id": 0})
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
    return image

@api_router.delete("/images/{image_id}")
async def delete_image(image_id: str):
    """Delete an image"""
    result = await db.generated_images.delete_one({"id": image_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Image not found")
    return {"message": "Image deleted successfully"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
