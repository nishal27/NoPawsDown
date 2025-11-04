import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PetService } from '../../../services/pet.service';

@Component({
  selector: 'app-image-classify',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="classify-card">
        <h1>Pet Image Classification</h1>
        <p>Upload a pet image and our AI will classify the pet type using computer vision.</p>

        <div class="form-group">
          <label>Select Pet Image</label>
          <input type="file" (change)="onFileSelected($event)" accept="image/*">
        </div>

        <div *ngIf="selectedImage" class="image-preview">
          <img [src]="imagePreview" alt="Preview" class="preview-image">
          <button (click)="classifyImage()" class="btn btn-primary" [disabled]="classifying">
            {{ classifying ? 'Classifying...' : 'Classify Image' }}
          </button>
        </div>

        <div *ngIf="classificationResult" class="classification-result">
          <h3>Classification Results</h3>
          <div class="result-card">
            <p><strong>Predicted Type:</strong> {{ classificationResult.predicted_type }}</p>
            <p><strong>Confidence:</strong> {{ (classificationResult.confidence * 100).toFixed(2) }}%</p>
          </div>
        </div>

        <div *ngIf="error" class="alert alert-error">{{ error }}</div>
      </div>
    </div>
  `,
  styles: [`
    .classify-card {
      max-width: 800px;
      margin: 50px auto;
    }
    .image-preview {
      margin: 20px 0;
      text-align: center;
    }
    .preview-image {
      max-width: 100%;
      max-height: 400px;
      border-radius: 10px;
      margin-bottom: 20px;
    }
    .classification-result {
      margin-top: 30px;
    }
    .result-card {
      background-color: #e8f5e9;
      padding: 20px;
      border-radius: 10px;
      margin-top: 15px;
    }
    .result-card p {
      font-size: 18px;
      margin: 10px 0;
    }
  `]
})
export class ImageClassifyComponent {
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  classificationResult: any = null;
  classifying = false;
  error = '';

  constructor(private petService: PetService) {}

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;
      this.classificationResult = null;
      this.error = '';

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  classifyImage(): void {
    if (!this.selectedImage) return;

    this.classifying = true;
    this.error = '';

    this.petService.classifyImage(this.selectedImage).subscribe({
      next: (result) => {
        this.classificationResult = result;
        this.classifying = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'Classification failed';
        this.classifying = false;
      }
    });
  }
}

