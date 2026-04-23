<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();
        $events = Event::where('organizer_id', $user->id)->with('tickets')->get();
        
        $performance = $events->map(function ($event) {
            $totalTickets = $event->tickets->sum('quantity');
            $soldTickets = $event->tickets->sum('sold_count');
            $revenue = $event->tickets->sum(function ($ticket) {
                return $ticket->sold_count * $ticket->price;
            });
            
            return [
                'id' => $event->id,
                'title' => $event->title,
                'revenue' => (float)$revenue,
                'tickets_sold' => (int)$soldTickets,
                'capacity' => (int)$totalTickets,
            ];
        });

        // Real sales trends for the last 30 days
        $startDate = now()->subDays(30);
        $trends = DB::table('order_items')
            ->join('tickets', 'order_items.ticket_id', '=', 'tickets.id')
            ->join('events', 'tickets.event_id', '=', 'events.id')
            ->where('events.organizer_id', $user->id)
            ->where('order_items.created_at', '>=', $startDate)
            ->select(
                DB::raw('DATE(order_items.created_at) as date'),
                DB::raw('SUM(order_items.price * order_items.quantity) as revenue')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $labels = [];
        $data = [];
        
        // Fill dates with 0 revenue if no sales occurred
        for ($i = 29; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $labels[] = now()->subDays($i)->format('M d');
            $match = $trends->firstWhere('date', $date);
            $data[] = $match ? (float)$match->revenue : 0;
        }
        
        return response()->json([
            'total_revenue' => (float)$performance->sum('revenue'),
            'total_sales' => (int)$performance->sum('tickets_sold'),
            'event_performance' => $performance,
            'revenue_chart' => [
                'labels' => $labels,
                'data' => $data
            ]
        ]);
    }

    public function getSystemAnalytics()
    {
        $totalUsers = \App\Models\User::count();
        $totalEvents = \App\Models\Event::count();
        $totalRevenue = \App\Models\Ticket::all()->sum(function($t) { return $t->sold_count * $t->price; });
        $totalTicketsSold = \App\Models\Ticket::sum('sold_count');

        return response()->json([
            'total_users' => $totalUsers,
            'total_events' => $totalEvents,
            'total_revenue' => $totalRevenue,
            'total_tickets_sold' => $totalTicketsSold,
        ]);
    }
}
