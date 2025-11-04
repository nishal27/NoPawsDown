import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DonationService } from '../../../services/donation.service';

@Component({
  selector: 'app-donate',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="donate-card">
        <h1>Make a Donation</h1>
        <p>Your donation helps us rescue and care for pets in need. Thank you for your support!</p>

        <form (ngSubmit)="createDonation()" *ngIf="!orderCreated">
          <div class="form-group">
            <label>Donation Amount (₹)</label>
            <input type="number" [(ngModel)]="amount" name="amount" min="1" step="0.01" required>
          </div>
          <div *ngIf="error" class="alert alert-error">{{ error }}</div>
          <button type="submit" class="btn btn-primary" [disabled]="loading">
            {{ loading ? 'Processing...' : 'Donate Now' }}
          </button>
        </form>

        <div *ngIf="orderCreated && !paymentComplete" class="payment-info">
          <div class="alert alert-info">
            <p>Please complete the payment using Razorpay.</p>
            <p>If the payment window didn't open, <button class="btn btn-secondary" (click)="openPayment()">click here</button></p>
          </div>
        </div>

        <div *ngIf="paymentComplete" class="success-message">
          <div class="alert alert-success">
            <h3>Thank You!</h3>
            <p>Your donation has been processed successfully.</p>
            <p><strong>Transaction ID:</strong> {{ paymentId }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .donate-card {
      max-width: 600px;
      margin: 50px auto;
    }
    .payment-info {
      margin-top: 20px;
    }
    .success-message {
      margin-top: 20px;
    }
  `]
})
export class DonateComponent implements OnInit {
  amount = 100;
  loading = false;
  error = '';
  orderCreated = false;
  paymentComplete = false;
  donationId: number | null = null;
  orderData: any = null;
  paymentId = '';

  constructor(private donationService: DonationService) {}

  ngOnInit(): void {}

  createDonation(): void {
    if (this.amount < 1) {
      this.error = 'Amount must be at least ₹1';
      return;
    }

    this.loading = true;
    this.error = '';

    this.donationService.createDonationOrder(this.amount).subscribe({
      next: (order) => {
        this.donationId = order.donation_id;
        this.orderData = order;
        this.orderCreated = true;
        this.loading = false;
        this.openPayment();
      },
      error: (err) => {
        this.error = err.error?.error || 'Failed to create donation order';
        this.loading = false;
      }
    });
  }

  openPayment(): void {
    if (!this.orderData) return;

    this.donationService.initiateRazorpayPayment(this.orderData, (response: any) => {
      if (response.razorpay_payment_id && this.donationId) {
        this.verifyPayment(response.razorpay_payment_id, response.razorpay_signature);
      }
    });
  }

  verifyPayment(paymentId: string, signature: string): void {
    if (!this.donationId) return;

    this.loading = true;
    this.donationService.verifyPayment(this.donationId, paymentId, signature).subscribe({
      next: (response) => {
        this.paymentComplete = true;
        this.paymentId = paymentId;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'Payment verification failed';
        this.loading = false;
      }
    });
  }
}

