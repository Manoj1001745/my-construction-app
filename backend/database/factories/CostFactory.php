<?php

namespace Database\Factories;

use App\Models\Cost;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Cost>
 */
class CostFactory extends Factory
{
    protected $model = Cost::class;

    public function definition(): array
    {
        $material = fake()->randomFloat(2, 0, 60000);
        $labor = fake()->randomFloat(2, 0, 50000);
        $additional = fake()->randomFloat(2, 0, 12000);

        return [
            'project_id' => Project::query()->inRandomOrder()->value('id') ?? Project::factory(),
            'material_cost' => $material,
            'labor_cost' => $labor,
            'additional_charges' => $additional,
            'total_cost' => $material + $labor + $additional,
            'notes' => fake()->optional(0.5)->sentence(),
            'created_by' => User::query()->inRandomOrder()->value('id'),
        ];
    }
}
