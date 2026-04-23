<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QRController extends Controller
{
    private TicketService $ticketService;

    public function __construct(TicketService $ticketService)
    {
        $this->ticketService = $ticketService;
    }

    /**
     * Validate a QR code token.
     * Organizers and Admins use this to scan tickets.
     */
    public function scan(Request $request): JsonResponse
    {
        $request->validate([
            'qr_code' => 'required|string',
        ]);

        try {
            $result = $this->ticketService->validateAndUseQr($request->qr_code);

            if ($result['status'] === 'invalid') {
                return response()->json($result, 404);
            }

            if ($result['status'] === 'already_used') {
                return response()->json($result, 400);
            }

            return response()->json($result, 200);

        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to process QR code.'], 500);
        }
    }
}
