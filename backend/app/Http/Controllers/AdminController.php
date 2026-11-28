<?php

namespace App\Http\Controllers;

use App\Http\Resources\ResumeResource;
use App\Models\Resume;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function users(): JsonResponse
    {
        $users = User::query()
            ->select(['id', 'name', 'email', 'role', 'created_at'])
            ->orderBy('id')
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'created_at' => $user->created_at?->format('d.m.Y H:i'),
            ]);

        return response()->json(['data' => $users]);
    }

    public function loginAs(User $user): JsonResponse
    {
        return response()->json([
            'token' => $user->createToken('impersonation')->plainTextToken,
            'user' => AuthController::payload($user),
        ]);
    }

    public function resumes(Request $request): JsonResponse
    {
        $query = Resume::query()
            ->with(['position', 'template', 'user'])
            ->latest();

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->integer('user_id'));
        }

        if ($request->filled('position_id')) {
            $query->where('position_id', $request->integer('position_id'));
        }

        $resumes = $query->paginate($request->integer('per_page', 50));

        return response()->json([
            'data' => ResumeResource::collection($resumes->items())->resolve(),
            'meta' => collect($resumes->toArray())->except(['data', 'links'])->all(),
        ]);
    }
}
