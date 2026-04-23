<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    protected $model = Booking::class;

    public function definition(): array
    {
        $createdAt = fake()->dateTimeBetween('-6 months', 'now');
        $projectId = fake()->boolean(45) ? Project::query()->inRandomOrder()->value('id') : null;

        return [
            'user_id' => User::query()->inRandomOrder()->value('id') ?? User::factory(),
            'project_id' => $projectId,
            'project_type' => fake()->randomElement(['Residential', 'Commercial', 'Industrial', 'Infrastructure']),
            'budget' => fake()->optional(0.7)->randomFloat(2, 5000, 250000),
            'location' => fake()->city().', '.fake()->state(),
            'description' => fake()->optional(0.8)->paragraph(),
            'requested_start_date' => fake()->optional(0.6)->dateTimeBetween('now', '+3 months'),
            'status' => fake()->randomElement(['pending', 'approved', 'rejected', 'in_progress', 'completed']),
            'created_at' => $createdAt,
            'updated_at' => $createdAt,
        ];
    }
}
