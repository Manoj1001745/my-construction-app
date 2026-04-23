<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Booking;
use App\Models\Cost;
use App\Models\Project;
use App\Models\Report;
use App\Models\User;
use App\Models\Worker;
use Illuminate\Database\Seeder;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        // Avoid duplicating demo data if the seeder is re-run.
        if (Project::query()->exists() || Worker::query()->exists() || Booking::query()->exists()) {
            return;
        }

        $admin = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            ['name' => 'Admin', 'password' => 'password', 'role' => 'admin']
        );

        $manager = User::firstOrCreate(
            ['email' => 'manager@example.com'],
            ['name' => 'Manager', 'password' => 'password', 'role' => 'manager']
        );

        $clients = User::factory()->count(12)->create([
            'role' => 'client',
        ]);

        $workers = Worker::factory()->count(26)->create();

        $projects = Project::factory()->count(14)->create([
            'created_by' => $manager->id,
        ]);

        // Assign 4-10 workers to each project.
        $roles = ['Foreman', 'Supervisor', 'Mason', 'Carpenter', 'Electrician', 'Plumber', 'Painter', 'Welder'];
        foreach ($projects as $project) {
            $assigned = $workers->shuffle()->take(fake()->numberBetween(4, 10));
            foreach ($assigned as $worker) {
                $project->workers()->syncWithoutDetaching([
                    $worker->id => [
                        'assigned_by' => $manager->id,
                        'daily_wage_override' => fake()->optional(0.25)->randomFloat(2, 10, 140),
                        'role_in_project' => fake()->randomElement($roles),
                        'assigned_at' => now()->subDays(fake()->numberBetween(1, 40)),
                    ],
                ]);
            }
        }

        // Create costs + reports per project.
        foreach ($projects as $project) {
            Cost::factory()->count(fake()->numberBetween(1, 4))->create([
                'project_id' => $project->id,
                'created_by' => fake()->randomElement([$admin->id, $manager->id]),
            ]);

            Report::factory()->count(fake()->numberBetween(1, 3))->create([
                'project_id' => $project->id,
                'created_by' => fake()->randomElement([$admin->id, $manager->id]),
            ]);
        }

        // Bookings: clients request work, some link to existing projects.
        foreach ($clients as $client) {
            Booking::factory()->count(fake()->numberBetween(0, 3))->create([
                'user_id' => $client->id,
                'project_id' => fake()->optional(0.35)->randomElement($projects->pluck('id')->all()),
            ]);
        }

        // Attendance: last 14 days for a subset of workers.
        $days = collect(range(0, 13))->map(fn ($i) => now()->subDays($i)->toDateString());
        foreach ($workers->shuffle()->take(18) as $worker) {
            foreach ($days as $day) {
                Attendance::factory()->create([
                    'worker_id' => $worker->id,
                    'date' => $day,
                ]);
            }
        }
    }
}
