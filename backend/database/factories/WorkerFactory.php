<?php

namespace Database\Factories;

use App\Models\Worker;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Worker>
 */
class WorkerFactory extends Factory
{
    protected $model = Worker::class;

    public function definition(): array
    {
        $name = fake()->name();

        return [
            'name' => $name,
            'email' => fake()->optional(0.7)->unique()->safeEmail(),
            'phone' => fake()->optional(0.8)->phoneNumber(),
            'trade' => fake()->randomElement([
                'Mason',
                'Carpenter',
                'Electrician',
                'Plumber',
                'Painter',
                'Welder',
                'Steel Fixer',
                'Tile Setter',
                'Foreman',
                'Survey Helper',
            ]),
            'daily_wage' => fake()->randomFloat(2, 15, 120),
            'status' => fake()->randomElement(['active', 'active', 'active', 'inactive']),
            'notes' => fake()->optional(0.35)->sentence(),
            'user_id' => null,
        ];
    }
}
