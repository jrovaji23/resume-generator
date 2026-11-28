<?php

namespace App\Http\Controllers;

use App\Models\Template;
use App\Services\ResumePdfService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Blade;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminTemplateController extends Controller
{
    public function index(): JsonResponse
    {
        $templates = Template::query()
            ->orderBy('id')
            ->get(['id', 'slug', 'name', 'description', 'is_active', 'updated_at']);

        return response()->json([
            'data' => $templates->map(fn (Template $template) => [
                'id' => $template->id,
                'slug' => $template->slug,
                'name' => $template->name,
                'description' => $template->description,
                'is_active' => $template->is_active,
                'updated_at' => $template->updated_at?->format('d.m.Y H:i'),
            ]),
        ]);
    }

    public function show(Template $template): JsonResponse
    {
        return response()->json(['data' => $this->payload($template)]);
    }

    public function store(Request $request, ResumePdfService $pdf): JsonResponse
    {
        $template = Template::query()->create($this->fields($request, $pdf));
        $template->refresh();

        return response()->json(['data' => $this->payload($template)], 201);
    }

    public function update(Request $request, Template $template, ResumePdfService $pdf): JsonResponse
    {
        $template->fill($this->fields($request, $pdf, $template));
        $template->save();

        return response()->json(['data' => $this->payload($template)]);
    }

    public function destroy(Template $template): JsonResponse
    {
        $template->delete();

        return response()->json(['message' => 'Шаблон удалён.']);
    }

    public function preview(Request $request, ResumePdfService $pdf): Response|JsonResponse
    {
        $data = $request->validate([
            'html' => ['required', 'string', 'max:200000'],
            'margin_mm' => ['sometimes', 'integer', 'between:0,40'],
            'font' => ['sometimes', 'in:dejavusans,dejavuserif'],
            'band_top' => ['sometimes', 'integer', 'between:0,80'],
            'band_bottom' => ['sometimes', 'integer', 'between:0,80'],
            'sidebar_width' => ['nullable', 'numeric', 'between:1,120'],
            'sidebar_color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        $template = new Template([
            'slug' => 'preview',
            'margin_mm' => $data['margin_mm'] ?? 14,
            'font' => $data['font'] ?? 'dejavusans',
            'band_top' => $data['band_top'] ?? 0,
            'band_bottom' => $data['band_bottom'] ?? 0,
            'sidebar_width' => $data['sidebar_width'] ?? null,
            'sidebar_color' => $data['sidebar_color'] ?? null,
        ]);

        try {
            $binary = $pdf->renderPdf($template, ResumePdfService::previewData(), $data['html']);
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            return response()->json([
                'message' => 'Не удалось собрать предпросмотр. '.mb_substr($exception->getMessage(), 0, 300),
            ], 422);
        }

        return response($binary, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="preview.pdf"',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function fields(Request $request, ResumePdfService $pdf, ?Template $template = null): array
    {
        if ($request->filled('slug')) {
            $request->merge([
                'slug' => strtolower($request->string('slug')->toString()),
            ]);
        }

        $creating = $template === null;
        $data = $request->validate([
            'name' => [$creating ? 'required' : 'sometimes', 'string', 'max:255'],
            'slug' => [
                $creating ? 'required' : 'sometimes',
                'string',
                'max:50',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('templates', 'slug')->ignore($template?->id),
            ],
            'description' => [$creating ? 'required' : 'sometimes', 'string', 'max:255'],
            'html' => [$creating ? 'required' : 'sometimes', 'string', 'max:200000'],
            'is_active' => ['sometimes', 'boolean'],
            'margin_mm' => ['sometimes', 'integer', 'between:0,40'],
            'font' => ['sometimes', 'in:dejavusans,dejavuserif'],
            'band_top' => ['sometimes', 'integer', 'between:0,80'],
            'band_bottom' => ['sometimes', 'integer', 'between:0,80'],
            'sidebar_width' => ['sometimes', 'nullable', 'numeric', 'between:1,120'],
            'sidebar_color' => ['sometimes', 'nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ], [
            'slug.regex' => 'Код может содержать только строчные латинские буквы, цифры и дефис.',
            'slug.unique' => 'Шаблон с таким кодом уже есть.',
        ]);

        if (array_key_exists('html', $data)) {
            $pdf->assertHtmlIsSafe($data['html']);

            try {
                Blade::compileString($data['html']);
            } catch (\Throwable $exception) {
                throw ValidationException::withMessages([
                    'html' => 'Шаблон не разбирается: '.$exception->getMessage(),
                ]);
            }
        }

        if (array_key_exists('sidebar_width', $data) && empty($data['sidebar_width'])) {
            $data['sidebar_width'] = null;
            $data['sidebar_color'] = null;
        }

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Template $template): array
    {
        return [
            'id' => $template->id,
            'slug' => $template->slug,
            'name' => $template->name,
            'description' => $template->description,
            'is_active' => $template->is_active,
            'html' => $template->html ?? '',
            'margin_mm' => $template->margin_mm,
            'font' => $template->font,
            'band_top' => $template->band_top,
            'band_bottom' => $template->band_bottom,
            'sidebar_width' => $template->sidebar_width,
            'sidebar_color' => $template->sidebar_color,
            'updated_at' => $template->updated_at?->format('d.m.Y H:i'),
        ];
    }
}
