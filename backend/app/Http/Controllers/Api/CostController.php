<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCostRequest;
use App\Models\Cost;
use Illuminate\Http\Request;

class CostController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Cost::query()->with('project');

        if ($projectId = $request->integer('project_id')) {
            $query->where('project_id', $projectId);
        }

        return response()->json($query->latest()->paginate(12));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCostRequest $request)
    {
        $v = $request->validated();
        $material = (float) ($v['material_cost'] ?? 0);
        $labor = (float) ($v['labor_cost'] ?? 0);
        $extra = (float) ($v['additional_charges'] ?? 0);
        $total = $material + $labor + $extra;

        $cost = Cost::create([
            'project_id' => $v['project_id'],
            'material_cost' => $material,
            'labor_cost' => $labor,
            'additional_charges' => $extra,
            'total_cost' => $total,
            'notes' => $v['notes'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        return response()->json($cost, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Cost $cost)
    {
        return response()->json($cost->load('project'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Cost $cost)
    {
        return response()->json(['message' => 'Not implemented.'], 501);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Cost $cost)
    {
        $cost->delete();
        return response()->json(['message' => 'Deleted.']);
    }
}
