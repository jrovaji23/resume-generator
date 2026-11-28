<?php

namespace App\Http\Controllers;

use App\Models\Template;
use Illuminate\Http\JsonResponse;

class TemplateController extends Controller
{
    public function index(): JsonResponse
    {
        $templates = Template::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get(['id', 'slug', 'name', 'description']);

        return response()->json([
            'data' => $templates,
        ]);
    }
}
