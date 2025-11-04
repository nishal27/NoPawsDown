import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Pet {
  id: number;
  name: string;
  pet_type: string;
  breed: string;
  age: number;
  gender: string;
  description: string;
  image?: string;
  status: string;
  location: string;
  created_by_username?: string;
  created_at: string;
  classification_result?: any;
}

export interface PetClassification {
  predicted_type: string;
  confidence: number;
  features?: any;
}

@Injectable({
  providedIn: 'root'
})
export class PetService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getPets(params?: {
    pet_type?: string;
    status?: string;
    location?: string;
    search?: string;
  }): Observable<{ results: Pet[]; count: number; next?: string; previous?: string }> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params]) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!);
        }
      });
    }
    return this.http.get<{ results: Pet[]; count: number; next?: string; previous?: string }>(
      `${this.apiUrl}/pets/`,
      { params: httpParams }
    );
  }

  getPet(id: number): Observable<Pet> {
    return this.http.get<Pet>(`${this.apiUrl}/pets/${id}/`);
  }

  createPet(petData: FormData): Observable<Pet> {
    return this.http.post<Pet>(`${this.apiUrl}/pets/`, petData);
  }

  updatePet(id: number, petData: FormData): Observable<Pet> {
    return this.http.patch<Pet>(`${this.apiUrl}/pets/${id}/`, petData);
  }

  deletePet(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/pets/${id}/`);
  }

  classifyImage(image: File): Observable<PetClassification> {
    const formData = new FormData();
    formData.append('image', image);
    return this.http.post<PetClassification>(`${this.apiUrl}/pets/classify/`, formData);
  }

  classifyPetImage(petId: number, image: File): Observable<any> {
    const formData = new FormData();
    formData.append('image', image);
    return this.http.post(`${this.apiUrl}/pets/${petId}/classify_image/`, formData);
  }
}

