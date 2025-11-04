import razorpay
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

# Razorpay client singleton
_razorpay_client = None


def get_razorpay_client():
    """Get Razorpay client instance"""
    global _razorpay_client
    
    if _razorpay_client is None:
        try:
            key_id = settings.RAZORPAY_KEY_ID
            key_secret = settings.RAZORPAY_KEY_SECRET
            
            if not key_id or not key_secret:
                logger.warning("Razorpay keys not configured")
                return None
            
            _razorpay_client = razorpay.Client(auth=(key_id, key_secret))
            logger.info("Razorpay client initialized")
        except Exception as e:
            logger.error(f"Failed to initialize Razorpay client: {e}")
            return None
    
    return _razorpay_client


def create_order(amount, currency='INR', receipt=None):
    """Create a Razorpay order"""
    client = get_razorpay_client()
    
    if client is None:
        return None
    
    try:
        order_data = {
            'amount': int(amount * 100),  # Convert to paise
            'currency': currency,
            'payment_capture': 1,
        }
        
        if receipt:
            order_data['receipt'] = receipt
        
        order = client.order.create(data=order_data)
        return order
    except Exception as e:
        logger.error(f"Failed to create Razorpay order: {e}")
        return None


def verify_payment(order_id, payment_id, signature):
    """Verify Razorpay payment signature"""
    client = get_razorpay_client()
    
    if client is None:
        return False
    
    try:
        params_dict = {
            'razorpay_order_id': order_id,
            'razorpay_payment_id': payment_id,
            'razorpay_signature': signature
        }
        
        client.utility.verify_payment_signature(params_dict)
        return True
    except razorpay.errors.SignatureVerificationError as e:
        logger.error(f"Payment signature verification failed: {e}")
        return False
    except Exception as e:
        logger.error(f"Error verifying payment: {e}")
        return False


def fetch_payment(payment_id):
    """Fetch payment details from Razorpay"""
    client = get_razorpay_client()
    
    if client is None:
        return None
    
    try:
        payment = client.payment.fetch(payment_id)
        return payment
    except Exception as e:
        logger.error(f"Failed to fetch payment: {e}")
        return None

