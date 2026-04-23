<?php

namespace Database\Factories;

use App\Models\Attendance;
use App\Models\Worker;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Attendance>
 */
class AttendanceFactory extends Factory
{
    protected $model = Attendance::class;

    public function definition(): array
    {
        $status = fake()->randomElement(['present', 'present', 'present', 'late', 'half_day', 'absent']);
        $checkIn = null;
        $checkOut = null;

        if ($status !== 'absent') {
            $checkIn = fake()->dateTimeBetween('today 08:00', 'today 10:30')->format('H:i');
            $checkOut = fake()->dateTimeBetween('today 16:30', 'today 19:00')->format('H:i');
        }

        return [
            'worker_id' => Worker::query()->inRandomOrder()->value('id') ?? Worker::factory(),
            'date' => fake()->dateTimeBetween('-30 days', 'now'),
            'status' => $status,
            'check_in' => $checkIn,
            'check_out' => $checkOut,
            'notes' => fake()->optional(0.25)->sentence(),
        ];
    }
}
