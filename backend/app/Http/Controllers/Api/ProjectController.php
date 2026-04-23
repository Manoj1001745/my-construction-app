<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    public function publicIndex(Request $request)
    {
        $query = Project::query()->select([
            'id', 'code', 'title', 'project_type', 'location', 'budget', 'status', 'progress_percent', 'description', 'design_file_path', 'created_at',
        ]);

        if ($search = $request->string('q')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('project_type', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%");
            });
        }

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }

        return response()->json($query->latest()->paginate(12));
    }

    public function publicShow(Project $project)
    {
        return response()->json($project->only([
            'id', 'code', 'title', 'project_type', 'location', 'budget', 'status', 'progress_percent', 'description', 'design_file_path', 'created_at',
        ]));
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Project::query()->with(['workers']);

        if ($search = $request->string('q')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('project_type', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%");
            });
        }

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }

        return response()->json($query->latest()->paginate(12));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProjectRequest $request)
    {
        $validated = $request->validated();

        $designFilePath = null;
        if ($request->hasFile('design_file')) {
            $designFilePath = $request->file('design_file')->store('designs', 'public');
        }

        $project = Project::create([
            'code' => 'PRJ-'.now()->format('Ymd').'-'.strtoupper(Str::random(5)),
            'title' => $validated['title'],
            'project_type' => $validated['project_type'] ?? null,
            'location' => $validated['location'] ?? null,
            'budget' => $validated['budget'] ?? null,
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'status' => $validated['status'] ?? 'planned',
            'progress_percent' => $validated['progress_percent'] ?? 0,
            'description' => $validated['description'] ?? null,
            'design_file_path' => $designFilePath,
            'created_by' => $request->user()->id,
        ]);

        return response()->json($project, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Project $project)
    {
        return response()->json($project->load(['workers', 'costs', 'reports']));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProjectRequest $request, Project $project)
    {
        $validated = $request->validated();

        if ($request->hasFile('design_file')) {
            $project->design_file_path = $request->file('design_file')->store('designs', 'public');
        }

        $project->fill(collect($validated)->except(['design_file'])->toArray());
        $project->save();

        return response()->json($project);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Project $project)
    {
        $project->delete();
        return response()->json(['message' => 'Deleted.']);
    }

    public function assignWorkers(Request $request, Project $project)
    {
        $validated = $request->validate([
            'workers' => ['required', 'array', 'min:1'],
            'workers.*.worker_id' => ['required', 'integer', 'exists:workers,id'],
            'workers.*.daily_wage_override' => ['nullable', 'numeric', 'min:0'],
            'workers.*.role_in_project' => ['nullable', 'string', 'max:120'],
        ]);

        $sync = [];
        foreach ($validated['workers'] as $assignment) {
            $sync[(int) $assignment['worker_id']] = [
                'assigned_by' => $request->user()->id,
                'daily_wage_override' => $assignment['daily_wage_override'] ?? null,
                'role_in_project' => $assignment['role_in_project'] ?? null,
                'assigned_at' => now(),
            ];
        }

        $project->workers()->syncWithoutDetaching($sync);
        return response()->json($project->load('workers'));
    }
}
