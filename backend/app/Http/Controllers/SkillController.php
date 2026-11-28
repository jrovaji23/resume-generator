<?php

namespace App\Http\Controllers;

use App\Models\Skill;
use Illuminate\Http\Request;

class SkillController extends Controller
{
    public function index(Request $request)
    {
        return Skill::query()
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn(Skill $skill) => [
                'value' => $skill->id,
                'label' => $skill->name,
            ]);
    }
}
