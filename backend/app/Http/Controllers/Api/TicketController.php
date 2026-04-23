<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TicketInstance;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class TicketController extends Controller
{
    /**
     * Download the ticket as PDF.
     */
    public function download(TicketInstance $instance, Request $request)
    {
        // Ensure the user owns this ticket instance
        if ($request->user()->id !== $instance->order->user_id && $request->user()->role !== 'admin') {
            abort(403);
        }

        $pdf = Pdf::loadView('emails.ticket_pdf', [
            'ticketInstance' => $instance,
            'event' => $instance->ticket->event,
            'user' => $request->user()
        ]);

        return $pdf->download('ticket-' . $instance->qr_code . '.pdf');
    }
}
