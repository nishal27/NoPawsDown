import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Adoption {
  id: number;
  pet: number;
  pet_details?: any;
  user: number;
  user_details?: any;
  status: string;
  application_date: string;
  approval_date?: string;
  notes?: string;
  reviewed_by?: number;
  reviewed_by_username?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdoptionService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAdoptions(): Observable<{ results: Adoption[] }> {
    return this.http.get<{ results: Adoption[] }>(`${this.apiUrl}/adoptions/`);
  }

  getAdoption(id: number): Observable<Adoption> {
    return this.http.get<Adoption>(`${this.apiUrl}/adoptions/${id}/`);
  }

  createAdoption(petId: number, notes?: string): Observable<Adoption> {
    return this.http.post<Adoption>(`${this.apiUrl}/adoptions/`, {
      pet: petId,
      notes: notes || ''
    });
  }

  approveAdoption(id: number): Observable<Adoption> {
    return this.http.post<Adoption>(`${this.apiUrl}/adoptions/${id}/approve/`, {});
  }

  rejectAdoption(id: number): Observable<Adoption> {
    return this.http.post<Adoption>(`${this.apiUrl}/adoptions/${id}/reject/`, {});
  }
}

