<?php

namespace Database\Seeders;

use App\Models\Template;
use Illuminate\Database\Seeder;

class TemplateSeeder extends Seeder
{
    public function run(): void
    {
        $templates = [
            [
                'slug' => 'classic',
                'name' => 'Классический',
                'description' => 'Одна колонка: имя по центру, разделы друг под другом.',
                'margin_mm' => 14,
                'font' => 'dejavuserif',
                'band_top' => 7,
                'band_bottom' => 8,
            ],
            [
                'slug' => 'modern',
                'name' => 'Современный',
                'description' => 'Контакты и навыки в боковой колонке, основной текст справа.',
                'margin_mm' => 0,
                'font' => 'dejavusans',
                'sidebar_width' => 71.4,
                'sidebar_color' => '#1a4b8c',
            ],
            [
                'slug' => 'compact',
                'name' => 'Компактный',
                'description' => 'Плотная вёрстка, чтобы резюме поместилось на одну страницу.',
                'margin_mm' => 12,
                'font' => 'dejavusans',
                'band_top' => 24,
                'band_bottom' => 7,
            ],
        ];

        foreach ($templates as $template) {
            $path = database_path('seeders/stubs/'.$template['slug'].'.html');
            $html = is_file($path) ? (string) file_get_contents($path) : '';
            $record = Template::query()->firstOrNew(['slug' => $template['slug']]);

            if (! $record->exists) {
                $record->fill($template);
                $record->is_active = true;
            } else {
                $record->fill(array_intersect_key($template, array_flip([
                    'margin_mm',
                    'font',
                    'band_top',
                    'band_bottom',
                    'sidebar_width',
                    'sidebar_color',
                ])));
            }

            $record->html = $html;
            $record->save();
        }
    }
}
