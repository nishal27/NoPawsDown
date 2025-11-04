import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

declare var Razorpay: any;

export interface Donation {
  id: number;
  user?: number;
  user_details?: any;
  amount: number;
  razorpay_order_id: string;
  razorpay_payment_id?: string;
  status: string;
  created_at: string;
}

export interface DonationOrder {
  donation_id: number;
  order_id: string;
  amount: number;
  key_id: string;
}

@Injectable({
  providedIn: 'root'
})
export class DonationService {
  private apiUrl = environment.apiUrl;
  private razorpayKeyId = environment.razorpayKeyId;

  constructor(private http: HttpClient) {}

  getDonations(): Observable<{ results: Donation[] }> {
    return this.http.get<{ results: Donation[] }>(`${this.apiUrl}/donations/`);
  }

  createDonationOrder(amount: number): Observable<DonationOrder> {
    return this.http.post<DonationOrder>(`${this.apiUrl}/donations/create_order/`, { amount });
  }

  verifyPayment(donationId: number, paymentId: string, signature: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/donations/${donationId}/verify_payment/`, {
      payment_id: paymentId,
      signature: signature
    });
  }

  initiateRazorpayPayment(orderData: DonationOrder, callback: (response: any) => void): void {
    const options = {
      key: this.razorpayKeyId,
      amount: orderData.amount * 100, // Convert to paise
      currency: 'INR',
      name: 'No Paws Down',
      description: 'Pet Adoption Donation',
      order_id: orderData.order_id,
      handler: callback,
      prefill: {
        name: '',
        email: '',
        contact: ''
      },
      theme: {
        color: '#4CAF50'
      },
      modal: {
        ondismiss: () => {
          console.log('Payment cancelled');
        }
      }
    };

    const razorpay = new Razorpay(options);
    razorpay.open();
  }
}

