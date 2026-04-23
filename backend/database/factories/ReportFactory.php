<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\Report;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Report>
 */
class ReportFactory extends Factory
{
    protected $model = Report::class;

    public function definition(): array
    {
        $period = fake()->randomElement(['daily', 'weekly', 'monthly']);
        $reportDate = fake()->dateTimeBetween('-3 months', 'now');

        return [
            'project_id' => Project::query()->inRandomOrder()->value('id') ?? Project::factory(),
            'created_by' => User::query()->inRandomOrder()->value('id') ?? User::factory(),
            'period' => $period,
            'report_date' => $reportDate,
            'title' => ucfirst($period).' progress update',
            'body' => fake()->paragraphs(fake()->numberBetween(3, 6), true),
            'attachment_path' => null,
            'created_at' => $reportDate,
            'updated_at' => $reportDate,
        ];
    }
}
