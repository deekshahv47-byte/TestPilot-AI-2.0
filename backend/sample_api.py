from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Literal
app = FastAPI(title="ShopDemo API", version="1.0.0")
class Login(BaseModel): email: str; password: str
class Product(BaseModel): id: int; name: str; price: float
class OrderIn(BaseModel): product_id: int; quantity: int = Field(gt=0, le=20)
products = {1: Product(id=1, name="Wireless Mouse", price=799.0), 2: Product(id=2, name="USB-C Hub", price=1499.0)}
orders = []
@app.get("/health")
def health(): return {"status": "ok"}
@app.get("/products", response_model=list[Product])
def get_products(): return list(products.values())
@app.get("/products/{product_id}", response_model=Product)
def get_product(product_id: int):
    if product_id not in products: raise HTTPException(404, "Product not found")
    return products[product_id]
@app.post("/login")
def login(payload: Login):
    if payload.email == "demo@example.com" and payload.password == "demo-pass": return {"access_token": "demo-token", "token_type": "bearer"}
    raise HTTPException(401, "Invalid credentials")
@app.post("/orders", status_code=201)
def create_order(payload: OrderIn):
    if payload.product_id not in products: raise HTTPException(404, "Product not found")
    order = {"order_id": len(orders)+1, "product_id": payload.product_id, "quantity": payload.quantity, "status": "created"}; orders.append(order); return order
