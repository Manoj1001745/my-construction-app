<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    protected $model = Project::class;

    public function definition(): array
    {
        $status = fake()->randomElement(['planned', 'active', 'done']);
        $progress = $status === 'planned' ? fake()->numberBetween(0, 20) : ($status === 'active' ? fake()->numberBetween(15, 90) : 100);

        return [
            'code' => 'PRJ-'.fake()->unique()->numerify('######'),
            'title' => fake()->randomElement([
                'Villa Foundation & Structure',
                'Apartment Renovation',
                'Retail Fit-Out',
                'Office Expansion',
                'Warehouse Flooring',
                'Roadside Drainage Upgrade',
                'School Block Extension',
                'Community Center Build',
                'Roof Replacement Project',
                'Interior Finishing Package',
            ]).': '.fake()->city(),
            'project_type' => fake()->randomElement(['Residential', 'Commercial', 'Industrial', 'Infrastructure']),
            'location' => fake()->city().', '.fake()->state(),
            'budget' => fake()->randomFloat(2, 15000, 450000),
            'start_date' => fake()->optional(0.8)->dateTimeBetween('-5 months', '+1 month'),
            'end_date' => fake()->optional(0.6)->dateTimeBetween('+1 month', '+10 months'),
            'status' => $status,
            'progress_percent' => $progress,
            'description' => fake()->optional(0.8)->paragraphs(fake()->numberBetween(2, 4), true),
            'design_file_path' => null,
            'created_by' => User::query()->inRandomOrder()->value('id') ?? User::factory(),
        ];
    }
}
