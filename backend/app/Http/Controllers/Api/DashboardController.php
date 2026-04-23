<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Cost;
use App\Models\Project;
use App\Models\Worker;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $projectsCount = Project::count();
        $workersCount = Worker::count();
        $bookingsCount = Booking::count();
        $totalCost = (float) Cost::sum('total_cost');

        $recentBookings = Booking::with(['user', 'project'])->latest()->take(5)->get();
        $recentProjects = Project::latest()->take(5)->get();

        $months = collect(range(0, 5))
            ->map(fn ($i) => Carbon::now()->subMonths($i)->startOfMonth())
            ->reverse()
            ->values();

        $bookingsByMonth = $months->map(function ($month) {
            $count = Booking::whereBetween('created_at', [$month, $month->copy()->endOfMonth()])->count();

            return [
                'month' => $month->format('M Y'),
                'count' => $count,
            ];
        });

        return response()->json([
            'stats' => [
                'projects' => (int) $projectsCount,
                'workers' => (int) $workersCount,
                'bookings' => (int) $bookingsCount,
                'totalCost' => $totalCost,
            ],
            'charts' => [
                'bookingsByMonth' => $bookingsByMonth,
            ],
            'recent' => [
                'bookings' => $recentBookings,
                'projects' => $recentProjects,
            ],
        ]);
    }
}
