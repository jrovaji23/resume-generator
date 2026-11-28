<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->integer('per_page', 15);

        $users = User::query()
            ->select(['id', 'name', 'email'])
            ->paginate($perPage);

        return response()->json([
            'data' => $users->items(),
            'meta' => collect($users->toArray())
                ->except(['data', 'links'])
                ->all(),
        ]);
    }
}
