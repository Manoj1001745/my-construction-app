<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreReportRequest;
use App\Models\Report;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Report::query()->with(['project', 'creator']);

        if ($projectId = $request->integer('project_id')) {
            $query->where('project_id', $projectId);
        }

        if ($period = $request->string('period')->toString()) {
            $query->where('period', $period);
        }

        return response()->json($query->latest('report_date')->paginate(12));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreReportRequest $request)
    {
        $validated = $request->validated();

        $attachmentPath = null;
        if ($request->hasFile('attachment')) {
            $attachmentPath = $request->file('attachment')->store('reports', 'public');
        }

        $report = Report::create([
            'project_id' => $validated['project_id'] ?? null,
            'created_by' => $request->user()->id,
            'period' => $validated['period'],
            'report_date' => $validated['report_date'],
            'title' => $validated['title'],
            'body' => $validated['body'],
            'attachment_path' => $attachmentPath,
        ]);

        return response()->json($report, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Report $report)
    {
        return response()->json($report->load(['project', 'creator']));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Report $report)
    {
        $validated = $request->validate([
            'period' => ['sometimes', 'required', 'string', 'in:daily,weekly,monthly'],
            'report_date' => ['sometimes', 'required', 'date'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'body' => ['sometimes', 'required', 'string'],
            'attachment' => ['sometimes', 'nullable', 'file', 'max:10240'],
        ]);

        if ($request->hasFile('attachment')) {
            $report->attachment_path = $request->file('attachment')->store('reports', 'public');
        }

        $report->fill(collect($validated)->except(['attachment'])->toArray());
        $report->save();

        return response()->json($report);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Report $report)
    {
        $report->delete();
        return response()->json(['message' => 'Deleted.']);
    }
}
