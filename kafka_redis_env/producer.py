import json 
from kafka import KafkaProducer 



producer = KafkaProducer(
    bootstrap_servers='localhost:9092',
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

def send_order(order_data: dict):
    """
    Send order data to Kafka 'orders' topic
    """
    producer.send("orders", order_data)
    producer.flush()