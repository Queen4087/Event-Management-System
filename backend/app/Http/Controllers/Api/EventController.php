<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Category;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function categories()
    {
        return response()->json(Category::all());
    }

    public function index()
    {
        return response()->json(Event::where('status', 'active')->with(['category', 'tickets'])->get());
    }

    public function show(Event $event)
    {
        return response()->json($event->load(['category', 'organizer', 'tickets']));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string',
            'description' => 'required|string',
            'date' => 'required|date',
            'location' => 'required|string',
            'category_id' => 'required|exists:categories,id',
            'image' => 'nullable|image|max:2048',
            'tickets' => 'required|array|min:1',
            'tickets.*.name' => 'required|string',
            'tickets.*.price' => 'required|numeric|min:0',
            'tickets.*.quantity' => 'required|integer|min:1',
        ]);

        return \Illuminate\Support\Facades\DB::transaction(function () use ($request, $data) {
            if ($request->hasFile('image')) {
                $data['image'] = $request->file('image')->store('events', 'public');
            }

            $data['organizer_id'] = $request->user()->id;
            $event = Event::create($data);

            // Create tickets
            foreach ($data['tickets'] as $ticketData) {
                $event->tickets()->create($ticketData);
            }

            return response()->json($event->load('tickets'), 201);
        });
    }

    public function update(Request $request, Event $event)
    {
        if ($request->user()->id !== $event->organizer_id && $request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $data = $request->validate([
            'title' => 'sometimes|required|string',
            'description' => 'sometimes|required|string',
            'date' => 'sometimes|required|date',
            'location' => 'sometimes|required|string',
            'category_id' => 'sometimes|required|exists:categories,id',
            'image' => 'nullable|image|max:2048',
            'tickets' => 'sometimes|required|array|min:1',
            'tickets.*.id' => 'nullable|integer|exists:tickets,id',
            'tickets.*.name' => 'required|string',
            'tickets.*.price' => 'required|numeric|min:0',
            'tickets.*.quantity' => 'required|integer|min:1',
        ]);

        return \Illuminate\Support\Facades\DB::transaction(function () use ($request, $data, $event) {
            if ($request->hasFile('image')) {
                // Delete old image if exists
                if ($event->image) {
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($event->image);
                }
                $data['image'] = $request->file('image')->store('events', 'public');
            }

            $event->update($data);

            if (isset($data['tickets'])) {
                // Keep track of IDs we keep
                $keepIds = [];
                foreach ($data['tickets'] as $ticketData) {
                    if (isset($ticketData['id'])) {
                        $ticket = \App\Models\Ticket::find($ticketData['id']);
                        $ticket->update($ticketData);
                        $keepIds[] = $ticket->id;
                    } else {
                        $newTicket = $event->tickets()->create($ticketData);
                        $keepIds[] = $newTicket->id;
                    }
                }
                // Delete tickets not in the list
                $event->tickets()->whereNotIn('id', $keepIds)->delete();
            }

            return response()->json($event->load('tickets'));
        });
    }

    public function destroy(Request $request, Event $event)
    {
        if ($request->user()->id !== $event->organizer_id && $request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($event->image) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($event->image);
        }

        $event->delete();

        return response()->json(['message' => 'Event deleted']);
    }

    public function allEvents()
    {
        return response()->json(Event::with(['category', 'organizer', 'tickets'])->get());
    }

    public function getOrganizerEvents(Request $request)
    {
        return response()->json(Event::where('organizer_id', $request->user()->id)->with(['category', 'tickets'])->get());
    }

    public function toggleStatus(Request $request, Event $event)
    {
        $data = $request->validate([
            'status' => 'required|in:pending,active,rejected',
        ]);

        $event->update(['status' => $data['status']]);

        return response()->json($event);
    }
}
