from pymongo import MongoClient
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

# MongoDB client singleton
_mongodb_client = None
_mongodb_db = None


def get_mongodb_client():
    """Get MongoDB client instance"""
    global _mongodb_client, _mongodb_db
    
    if _mongodb_client is None:
        try:
            mongodb_settings = settings.MONGODB_SETTINGS
            _mongodb_client = MongoClient(mongodb_settings['host'])
            _mongodb_db = _mongodb_client[mongodb_settings['db']]
            logger.info("MongoDB connection established")
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            return None, None
    
    return _mongodb_client, _mongodb_db


def log_transaction(transaction_data):
    """Log transaction to MongoDB"""
    client, db = get_mongodb_client()
    
    if db is None:
        logger.error("MongoDB not available for transaction logging")
        return False
    
    try:
        transactions_collection = db['transactions']
        result = transactions_collection.insert_one(transaction_data)
        logger.info(f"Transaction logged to MongoDB: {result.inserted_id}")
        return True
    except Exception as e:
        logger.error(f"Failed to log transaction to MongoDB: {e}")
        return False


def get_transaction_logs(filters=None, limit=100):
    """Retrieve transaction logs from MongoDB"""
    client, db = get_mongodb_client()
    
    if db is None:
        return []
    
    try:
        transactions_collection = db['transactions']
        query = filters or {}
        logs = list(transactions_collection.find(query).sort('timestamp', -1).limit(limit))
        # Convert ObjectId to string for JSON serialization
        for log in logs:
            log['_id'] = str(log['_id'])
        return logs
    except Exception as e:
        logger.error(f"Failed to retrieve transaction logs: {e}")
        return []

