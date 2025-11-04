import cv2
import numpy as np
from PIL import Image
import io


class PetImageClassifier:
    """
    Computer vision model using OpenCV to classify pet images
    """
    
    # Common pet breeds/templates for classification
    PET_TYPES = ['dog', 'cat', 'bird', 'rabbit']
    
    @staticmethod
    def preprocess_image(image_file):
        """Preprocess image for classification"""
        # Read image
        image_bytes = image_file.read()
        image_file.seek(0)  # Reset file pointer
        
        # Convert to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            return None
        
        # Resize for consistency
        img = cv2.resize(img, (224, 224))
        return img
    
    @staticmethod
    def extract_features(image):
        """Extract features from image using OpenCV"""
        if image is None:
            return None
        
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Calculate histogram features
        hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
        hist = hist.flatten()
        
        # Calculate texture features using LBP (Local Binary Pattern)
        # Simple implementation using edge detection
        edges = cv2.Canny(gray, 100, 200)
        edge_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
        
        # Calculate color features
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        color_hist = cv2.calcHist([hsv], [0, 1, 2], None, [50, 60, 60], [0, 180, 0, 256, 0, 256])
        color_hist = color_hist.flatten()
        
        return {
            'histogram': hist.tolist()[:50],  # First 50 bins
            'edge_density': float(edge_density),
            'color_features': color_hist.tolist()[:100],  # First 100 features
        }
    
    @staticmethod
    def classify_pet_type(image):
        """
        Classify pet type based on image features
        This is a simplified classification - in production, use trained ML models
        """
        if image is None:
            return None
        
        features = PetImageClassifier.extract_features(image)
        if features is None:
            return None
        
        # Simple rule-based classification
        # In production, this would use a trained model (e.g., TensorFlow, PyTorch)
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Calculate aspect ratio
        height, width = gray.shape
        aspect_ratio = width / height
        
        # Calculate edge density
        edges = cv2.Canny(gray, 100, 200)
        edge_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
        
        # Simple heuristics for classification
        # Dogs: typically have more edges, varied aspect ratios
        # Cats: similar to dogs but often more compact
        # Birds: often have wings, different body structure
        # Rabbits: typically have longer ears
        
        # Calculate color variance
        color_variance = np.var(image)
        
        # Classification logic (simplified)
        if aspect_ratio > 1.3:
            predicted_type = 'dog'
        elif edge_density > 0.15:
            if color_variance > 5000:
                predicted_type = 'cat'
            else:
                predicted_type = 'dog'
        elif aspect_ratio < 0.8:
            predicted_type = 'bird'
        else:
            predicted_type = 'rabbit'
        
        confidence = min(0.85, 0.5 + edge_density * 2)  # Simple confidence calculation
        
        return {
            'predicted_type': predicted_type,
            'confidence': round(confidence, 2),
            'features': features,
        }
    
    @staticmethod
    def classify_image(image_file):
        """Main method to classify a pet image"""
        try:
            image = PetImageClassifier.preprocess_image(image_file)
            if image is None:
                return {'error': 'Could not process image'}
            
            result = PetImageClassifier.classify_pet_type(image)
            return result
        except Exception as e:
            return {'error': str(e)}

