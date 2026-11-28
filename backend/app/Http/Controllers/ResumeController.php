<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreResumeRequest;
use App\Http\Resources\ResumeResource;
use App\Models\Resume;
use App\Services\ResumePdfService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ResumeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Resume::query()
            ->with(['position', 'template'])
            ->where('user_id', $request->user()->id)
            ->latest();

        // Пагинация (по умолчанию 15 записей на страницу)
        $perPage = $request->get('per_page', 15);
        $resumes = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Список резюме получен',
            'data' => ResumeResource::collection($resumes->items())->resolve(),
            'meta' => collect($resumes->toArray())
                ->except(['data', 'links'])
                ->all(),
        ], 200);
    }

    public function store(StoreResumeRequest $request, ResumePdfService $pdf): JsonResponse
    {
        $data = $request->validated();
        $photo = $data['photo'] ?? null;
        unset($data['photo']);
        $data['experience'] = $data['experience'] ?: null;
        $data['education'] = $data['education'] ?: null;
        $data['user_id'] = $request->user()->id;

        $resume = Resume::query()->create($data);
        $resume->load(['position', 'template']);

        try {
            if (is_string($photo) && $photo !== '') {
                $resume->forceFill([
                    'photo_path' => $this->storePhoto($resume, $photo),
                ])->save();
            }

            $pdf->generate($resume);
        } catch (\Throwable $exception) {
            if ($resume->photo_path) {
                Storage::disk('local')->delete($resume->photo_path);
            }
            $resume->delete();

            return response()->json([
                'message' => 'Не удалось собрать PDF. Резюме не сохранено.',
            ], 500);
        }

        $resume->refresh()->load(['position', 'template']);

        return response()->json([
            'success' => true,
            'message' => 'Резюме создано',
            'data' => new ResumeResource($resume),
        ], 201);
    }

    public function download(Request $request, Resume $resume, ResumePdfService $pdf): StreamedResponse|JsonResponse
    {
        $actor = $request->user();
        $ownsResume = $resume->user_id !== null && $resume->user_id === $actor->id;

        if (! $ownsResume && $actor->role !== 'admin') {
            abort(403, 'Это резюме принадлежит другому аккаунту.');
        }

        if (! $resume->template_id) {
            return response()->json([
                'message' => 'Для этого резюме не выбран шаблон.',
            ], 422);
        }

        try {
            $pdf->generate($resume);
        } catch (\Throwable) {
            return response()->json([
                'message' => 'Не удалось собрать PDF.',
            ], 500);
        }

        return Storage::disk('local')->download(
            $resume->pdf_path,
            'resume-'.$resume->id.'.pdf',
            ['Content-Type' => 'application/pdf'],
        );
    }

    private function storePhoto(Resume $resume, string $dataUrl): string
    {
        [$meta, $encoded] = explode(',', $dataUrl, 2);
        preg_match('#image/(jpeg|jpg|png|webp)#', $meta, $match);
        $extension = ($match[1] ?? 'jpg') === 'jpeg' ? 'jpg' : ($match[1] ?? 'jpg');
        $path = 'resumes/photos/'.$resume->id.'.'.$extension;
        Storage::disk('local')->put($path, base64_decode($encoded, true));

        return $path;
    }
}
