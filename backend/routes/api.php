<?php

use App\Http\Controllers\AdminCatalogController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AdminTemplateController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PositionController;
use App\Http\Controllers\ResumeController;
use App\Http\Controllers\SkillController;
use App\Http\Controllers\TemplateController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/positions', [PositionController::class, 'index']);
Route::get('/skills', [SkillController::class, 'index']);
Route::get('/templates', [TemplateController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/resume', [ResumeController::class, 'index']);
    Route::post('/resume', [ResumeController::class, 'store']);
    Route::get('/resume/{resume}/pdf', [ResumeController::class, 'download']);

    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/users', [AdminController::class, 'users']);
        Route::post('/users/{user}/login', [AdminController::class, 'loginAs']);
        Route::get('/resumes', [AdminController::class, 'resumes']);

        Route::get('/templates', [AdminTemplateController::class, 'index']);
        Route::post('/templates', [AdminTemplateController::class, 'store']);
        Route::post('/templates/preview', [AdminTemplateController::class, 'preview']);
        Route::get('/templates/{template}', [AdminTemplateController::class, 'show']);
        Route::patch('/templates/{template}', [AdminTemplateController::class, 'update']);
        Route::delete('/templates/{template}', [AdminTemplateController::class, 'destroy']);

        Route::get('/positions', [AdminCatalogController::class, 'positions']);
        Route::post('/positions', [AdminCatalogController::class, 'storePosition']);
        Route::patch('/positions/{position}', [AdminCatalogController::class, 'updatePosition']);
        Route::delete('/positions/{position}', [AdminCatalogController::class, 'destroyPosition']);

        Route::get('/skills', [AdminCatalogController::class, 'skills']);
        Route::post('/skills', [AdminCatalogController::class, 'storeSkill']);
        Route::patch('/skills/{skill}', [AdminCatalogController::class, 'updateSkill']);
        Route::delete('/skills/{skill}', [AdminCatalogController::class, 'destroySkill']);
    });
});
