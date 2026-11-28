<?php

namespace App\Services;

use App\Models\Resume;
use App\Models\Skill;
use App\Models\Template;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Mpdf\Mpdf;
use Mpdf\Output\Destination;
use RuntimeException;

class ResumePdfService
{
    public function generate(Resume $resume): string
    {
        $resume->loadMissing(['position', 'template']);

        if (!$resume->template) {
            throw new RuntimeException('Шаблон резюме не найден.');
        }

        try {
            $binary = $this->renderPdf($resume->template, $this->viewData($resume));
        } catch (\Throwable $exception) {
            Log::error('Не удалось собрать PDF резюме', [
                'resume_id' => $resume->id,
                'template' => $resume->template->slug,
                'error' => $exception->getMessage(),
            ]);

            throw $exception;
        }

        $path = 'resumes/' . $resume->id . '.pdf';
        Storage::disk('local')->put($path, $binary);
        $resume->forceFill(['pdf_path' => $path])->save();

        return $path;
    }

    /**
     * @param array<string, mixed> $viewData
     */
    public function renderPdf(Template $template, array $viewData, ?string $html = null): string
    {
        $source = $html ?? $this->source($template);
        $this->assertHtmlIsSafe($source);

        $tempDir = storage_path('app/mpdf');
        if (!is_dir($tempDir)) {
            mkdir($tempDir, 0755, true);
        }

        $margin = (int)$template->margin_mm;
        $sheet = 297 - ($margin * 2);
        $top = (int)$template->band_top;
        $bottom = (int)$template->band_bottom;

        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4',
            'default_font' => $template->font === 'dejavuserif' ? 'dejavuserif' : 'dejavusans',
            'tempDir' => $tempDir,
            'margin_left' => $margin,
            'margin_right' => $margin,
            'margin_top' => $margin,
            'margin_bottom' => $margin + $bottom,
            'margin_header' => 0,
            'margin_footer' => $margin,
        ]);
        $mpdf->shrink_tables_to_fit = 0;

        if ($template->sidebar_width && filled($template->sidebar_color)) {
            $rgb = sscanf($template->sidebar_color, '#%02x%02x%02x');
            if (is_array($rgb) && count($rgb) === 3) {
                $mpdf->SetFillColor(...$rgb);
                $mpdf->Rect(0, 0, (float)$template->sidebar_width, 297, 'F');
            }
        }

        $mpdf->WriteHTML(Blade::render($source, [
            'resume' => $viewData,
            'sheet' => $sheet,
            'top' => $top,
            'bottom' => $bottom,
            'middle' => max(40, $sheet - $top - $bottom),
        ]));

        return $mpdf->Output('', Destination::STRING_RETURN);
    }

    public function source(Template $template): string
    {
        if (!filled($template->html)) {
            throw new RuntimeException('У шаблона нет разметки.');
        }

        return $template->html;
    }

    public function assertHtmlIsSafe(string $html): void
    {
        if (preg_match('/<\?(?:php|=)?|@php\b|@include\b|@extends\b|@component\b|@inject\b/i', $html)) {
            throw ValidationException::withMessages([
                'html' => 'В шаблоне можно использовать HTML и директивы Blade для условий и циклов. PHP-код и подключение других файлов не подходят.',
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public static function previewData(): array
    {
        return [
            'name' => 'Юлия Юрова',
            'position' => 'Backend Developer',
            'email' => 'yulia@example.com',
            'phone' => '+375 (29) 123-45-67',
            'city' => 'Гродно',
            'summary' => 'Backend-разработчик с опытом проектирования и разработки REST API на Laravel. '
                . 'Специализируюсь на построении чистой архитектуры, оптимизации запросов к базе данных '
                . 'и написании тестов. Работала в команде из 5 человек по Scrum, участвовала в code review, '
                . 'настройке CI/CD и кодогенерации. Быстро разбираюсь в чужом коде и документации, '
                . 'умею декомпозировать задачи и доводить их до релиза.',
            'skills' => [
                'PHP 8.2', 'Laravel 10/11', 'MySQL', 'PostgreSQL', 'Redis', 'Eloquent ORM',
                'REST API', 'Docker', 'Git', 'PHPUnit', 'Pest', 'Composer',
                'Nginx', 'Linux', 'Postman', 'Swagger/OpenAPI', 'Scrum', 'CI/CD (GitHub Actions)',
            ],
            'experience' => [
                [
                    'role' => 'Backend Developer',
                    'company' => 'ООО «Цифровые решения», Гродно',
                    'period' => 'март 2025 — настоящее время',
                    'description' => 'Разрабатываю и поддерживаю REST API для B2B-платформы на Laravel 11. '
                        . 'Спроектировала и внедрила модуль биллинга с интеграцией платёжного шлюза (webhooks, идемпотентность). '
                        . 'Оптимизировала тяжёлые SQL-запросы: среднее время ответа ключевых эндпоинтов снизилось с 800 мс до 120 мс. '
                        . 'Покрыла критичные сценарии тестами (Pest), настроила GitHub Actions для автотестов и деплоя в staging. '
                        . 'Провожу code review, менторю стажёра.',
                ],
                [
                    'role' => 'Стажёр-разработчик',
                    'company' => 'Студия «Веб-Код», Гродно',
                    'period' => 'сентябрь 2024 — февраль 2025',
                    'description' => 'Писала API на Laravel для внутренних сервисов студии: CRUD-модули, аутентификация по токенам, '
                        . 'загрузка и обработка файлов, очереди на Redis. Участвовала в рефакторинге legacy-контроллеров, '
                        . 'чинила баги по трекеру, писала документацию к эндпоинтам в Swagger. '
                        . 'Разработала телеграм-бота для уведомлений клиентов о статусе заказов.',
                ],
            ],
            'education' => [
                [
                    'institution' => 'Гродненский государственный университет им. Янки Купалы',
                    'specialty' => 'Управление информационными ресурсами (бакалавр)',
                    'period' => '2022 — 2026',
                ],
                [
                    'institution' => 'Онлайн-школа «Otus»',
                    'specialty' => 'Backend-разработка на PHP: продвинутый курс (Laravel, архитектура, тестирование)',
                    'period' => '2024 — 2025',
                ],
            ],
            'photo' => 'https://edu.grsu.by/pluginfile.php/351617/user/icon/moove/f3',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function viewData(Resume $resume): array
    {
        $skillIds = $resume->skill_ids ?? [];

        return [
            'name' => $resume->name,
            'position' => $resume->position?->name ?: $resume->position_custom,
            'email' => $resume->email,
            'phone' => $resume->phone,
            'city' => $resume->city,
            'summary' => $resume->summary,
            'skills' => Skill::query()
                ->whereIn('id', $skillIds)
                ->orderBy('name')
                ->pluck('name')
                ->all(),
            'experience' => $resume->experience ?? [],
            'education' => $resume->education ?? [],
            'photo' => $resume->photo_path && Storage::disk('local')->exists($resume->photo_path)
                ? Storage::disk('local')->path($resume->photo_path)
                : null,
        ];
    }
}
