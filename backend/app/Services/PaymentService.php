<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Support\Str;

class PaymentService
{
    /**
     * Process a mock payment.
     * In the future, this class can connect to Stripe or Telebirr.
     */
    public function processPayment(Order $order, float $amount, string $method = 'mock'): Payment
    {
        // Simulate a successful payment 95% of the time, fail 5% of the time
        $isSuccess = rand(1, 100) <= 95;
        
        $status = $isSuccess ? 'success' : 'failed';
        $transactionId = $isSuccess ? 'txn_' . Str::random(16) : null;

        // Update the order status atomically
        $order->update(['payment_status' => $status]);

        return Payment::create([
            'order_id' => $order->id,
            'method' => $method,
            'transaction_id' => $transactionId,
            'amount' => $amount,
            'status' => $status,
        ]);
    }
}
