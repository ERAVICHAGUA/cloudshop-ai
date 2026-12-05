from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from app.api.products import router as products_router
from app.api.auth import router as auth_router
from app.api.chat import router as chat_router
from app.api.checkout import router as checkout_router

app = FastAPI(
    title="Voltrenia Tech API",
    version="0.1.0"
)

Instrumentator().instrument(app).expose(app)

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(products_router)
app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(checkout_router)

@app.get("/")
def root():
    return {
        "message": "Voltrenia Tech API"
    }


@app.get("/health")
def health():
    return {
        "status": "ok"
    }
