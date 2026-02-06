from kafka import KafkaConsumer 
import redis 
import json 


redis_client = redis.Redis(host = 'localhost',port = 8888,db=0)


consumer = KafkaConsumer(
    'orders',
    bootstrap_servers='localhost:9092',
    auto_offset_reset='earliest',
    group_id='order-group',
    value_deserializer=lambda v: json.loads(v.decode('utf-8'))
)


for message in consumer:
    order = message.value
    print(f"Consumed message order {order}")
    
    
    redis_client.hset(f"order:{order['order_id']}", "status", "Processed")