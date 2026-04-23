<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAttendanceRequest;
use App\Models\Attendance;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Attendance::query()->with('worker');

        if ($workerId = $request->integer('worker_id')) {
            $query->where('worker_id', $workerId);
        }

        if ($from = $request->string('from')->toString()) {
            $query->whereDate('date', '>=', $from);
        }

        if ($to = $request->string('to')->toString()) {
            $query->whereDate('date', '<=', $to);
        }

        return response()->json($query->latest('date')->paginate(31));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreAttendanceRequest $request)
    {
        $attendance = Attendance::updateOrCreate(
            [
                'worker_id' => $request->validated()['worker_id'],
                'date' => $request->validated()['date'],
            ],
            collect($request->validated())->except(['worker_id', 'date'])->toArray()
        );

        return response()->json($attendance, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Attendance $attendance)
    {
        return response()->json($attendance->load('worker'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Attendance $attendance)
    {
        return response()->json(['message' => 'Not implemented.'], 501);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Attendance $attendance)
    {
        $attendance->delete();
        return response()->json(['message' => 'Deleted.']);
    }
}
