from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import redis
from producer import send_order  

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

r = redis.Redis(host='localhost', port=6379, db=0)


r.hset("inventory", mapping={"Laptop": 10, "Phone": 20})

class Order(BaseModel):
    order_id: int
    product: str
    quantity: int

@app.post("/order")
def place_order(order: Order):
    stock = int(r.hget("inventory", order.product) or 0)
    if stock < order.quantity:
        return {"status": "failed", "reason": "Insufficient stock"}


    r.hincrby("inventory", order.product, -order.quantity)


    r.hset(
        f"order:{order.order_id}",
        mapping={"product": order.product, "quantity": order.quantity, "status": "Placed"}
    )


    send_order(order.model_dump()) 

    return {"status": "success", "order": order.model_dump()}

@app.get("/order/{order_id}")
def get_order(order_id: int):
    order = r.hgetall(f"order:{order_id}")
    if not order:
        return {"status": "not found"}
    return {k.decode(): v.decode() for k, v in order.items()}

@app.get("/snake")
def snake_game():
    return FileResponse("static/snake/index.html")
