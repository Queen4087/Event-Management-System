<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\PaymentService;
use App\Services\TicketService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    private TicketService $ticketService;
    private PaymentService $paymentService;

    public function __construct(TicketService $ticketService, PaymentService $paymentService)
    {
        $this->ticketService = $ticketService;
        $this->paymentService = $paymentService;
    }

    public function index(Request $request)
    {
        return response()->json($request->user()->orders()->with(['items.ticket.event', 'ticketInstances.ticket.event'])->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.ticket_id' => 'required|exists:tickets,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        $user = $request->user();
        
        // Calculate total amount
        $totalAmount = 0;
        foreach ($request->items as $item) {
            $ticket = \App\Models\Ticket::find($item['ticket_id']);
            $totalAmount += $ticket->price * $item['quantity'];
        }

        return \Illuminate\Support\Facades\DB::transaction(function () use ($user, $request, $totalAmount) {
            // 1. Create Order
            $order = Order::create([
                'user_id' => $user->id,
                'total_price' => $totalAmount,
                'payment_status' => 'pending'
            ]);

            try {
                // 2. Process payment (mock)
                $payment = $this->paymentService->processPayment($order, $totalAmount);
                
                if ($payment->status !== 'success') {
                    return response()->json(['message' => 'Payment failed'], 402);
                }

                // 3. Reserve tickets and create instances
                $instances = $this->ticketService->purchaseTickets($order, $request->items);

                // 4. Send Notifications
                foreach ($instances as $instance) {
                    $user->notify(new \App\Notifications\TicketSent($instance));
                }

                return response()->json([
                    'message' => 'Order completed successfully and tickets sent to email.',
                    'order' => $order->load('items.ticket.event')
                ]);

            } catch (\Exception $e) {
                $order->update(['payment_status' => 'failed']);
                throw $e;
            }
        });
    }

    public function show(Order $order)
    {
        return response()->json($order->load('items.ticket', 'ticketInstances'));
    }
}
