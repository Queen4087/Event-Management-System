<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Ticket;
use App\Models\TicketInstance;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TicketService
{
    /**
     * Handle purchasing a ticket using atomic DB transactions.
     * Prevents race conditions and overselling.
     */
    public function purchaseTickets(Order $order, array $ticketSelections)
    {
        DB::beginTransaction();
        $instances = [];

        try {
            foreach ($ticketSelections as $selection) {
                // Lock the ticket row for update to prevent concurrent purchases from overselling
                $ticket = Ticket::where('id', $selection['ticket_id'])->lockForUpdate()->firstOrFail();

                if ($ticket->quantity - $ticket->sold_count < $selection['quantity']) {
                    throw new \Exception("Not enough tickets available for '{$ticket->name}'.");
                }

                // Create Order Item
                $order->items()->create([
                    'ticket_id' => $ticket->id,
                    'quantity' => $selection['quantity'],
                    'price' => $ticket->price,
                ]);

                // Increment sold count
                $ticket->increment('sold_count', $selection['quantity']);

                // Generate individual ticket instances with secure unique token QR code
                for ($i = 0; $i < $selection['quantity']; $i++) {
                    $instances[] = TicketInstance::create([
                        'ticket_id' => $ticket->id,
                        'order_id' => $order->id,
                        'qr_code' => $this->generateSecureToken(),
                    ]);
                }
            }

            DB::commit();
            return $instances;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Generate a cryptographic token for QR code.
     */
    private function generateSecureToken(): string
    {
        // A unique hash combining random hash, timestamp, and a random uniqid.
        return hash('sha256', Str::random(40) . microtime() . uniqid());
    }

    /**
     * Validate and mark QR code as used.
     * Also prevents double scanning atomically.
     */
    public function validateAndUseQr(string $qrCode)
    {
        DB::beginTransaction();

        try {
            $ticketInstance = TicketInstance::where('qr_code', $qrCode)->lockForUpdate()->first();

            if (!$ticketInstance) {
                DB::rollBack();
                return ['status' => 'invalid', 'message' => 'Ticket not found'];
            }

            if ($ticketInstance->is_used) {
                DB::rollBack();
                return ['status' => 'already_used', 'message' => 'Ticket has already been used', 'used_at' => $ticketInstance->used_at];
            }

            $ticketInstance->update([
                'is_used' => true,
                'used_at' => now(),
            ]);

            DB::commit();
            return ['status' => 'success', 'message' => 'Ticket successfully validated'];

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}
