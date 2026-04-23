<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBookingRequest;
use App\Http\Requests\UpdateBookingStatusRequest;
use App\Models\Booking;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Booking::query()->with(['user', 'project']);

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }

        return response()->json($query->latest()->paginate(12));
    }

    public function my(Request $request)
    {
        $query = Booking::query()
            ->where('user_id', $request->user()->id)
            ->with('project');

        return response()->json($query->latest()->paginate(12));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreBookingRequest $request)
    {
        $validated = $request->validated();

        $booking = Booking::create([
            ...$validated,
            'user_id' => $request->user()->id,
            'status' => 'pending',
        ]);

        return response()->json($booking, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Booking $booking)
    {
        $user = $request->user();

        if (in_array($user->role, ['admin', 'manager'], true) || $booking->user_id === $user->id) {
            return response()->json($booking->load(['user', 'project']));
        }

        return response()->json(['message' => 'Forbidden.'], 403);
    }

    /**
     * Update the specified resource in storage.
     */
    public function updateStatus(UpdateBookingStatusRequest $request, Booking $booking)
    {
        $booking->status = $request->validated()['status'];
        $booking->save();

        return response()->json($booking);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Booking $booking)
    {
        $booking->delete();
        return response()->json(['message' => 'Deleted.']);
    }
}
