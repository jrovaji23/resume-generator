<?php

namespace App\Http\Controllers;

use App\Models\Position;
use App\Models\Skill;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminCatalogController extends Controller
{
    public function positions(): JsonResponse
    {
        return $this->list(Position::class);
    }

    public function storePosition(Request $request): JsonResponse
    {
        $position = Position::query()->create([
            'name' => $this->name($request, 'positions'),
        ]);

        return response()->json(['data' => $position->only(['id', 'name'])], 201);
    }

    public function updatePosition(Request $request, Position $position): JsonResponse
    {
        $position->update([
            'name' => $this->name($request, 'positions', $position->id),
        ]);

        return response()->json(['data' => $position->only(['id', 'name'])]);
    }

    public function destroyPosition(Position $position): JsonResponse
    {
        $position->delete();

        return response()->json(['message' => 'Должность удалена.']);
    }

    public function skills(): JsonResponse
    {
        return $this->list(Skill::class);
    }

    public function storeSkill(Request $request): JsonResponse
    {
        $skill = Skill::query()->create([
            'name' => $this->name($request, 'skills'),
        ]);

        return response()->json(['data' => $skill->only(['id', 'name'])], 201);
    }

    public function updateSkill(Request $request, Skill $skill): JsonResponse
    {
        $skill->update([
            'name' => $this->name($request, 'skills', $skill->id),
        ]);

        return response()->json(['data' => $skill->only(['id', 'name'])]);
    }

    public function destroySkill(Skill $skill): JsonResponse
    {
        $skill->delete();

        return response()->json(['message' => 'Навык удалён.']);
    }

    /**
     * @param  class-string<Model>  $model
     */
    private function list(string $model): JsonResponse
    {
        return response()->json([
            'data' => $model::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    private function name(Request $request, string $table, ?int $ignoreId = null): string
    {
        $unique = 'unique:'.$table.',name';

        if ($ignoreId !== null) {
            $unique .= ','.$ignoreId;
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255', $unique],
        ], [
            'name.required' => 'Введите название.',
            'name.unique' => 'Такое название уже есть.',
            'name.max' => 'Название не длиннее 255 символов.',
        ], [
            'name' => 'название',
        ]);

        return trim($data['name']);
    }
}
