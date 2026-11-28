<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('templates', function (Blueprint $table) {
            $table->unsignedTinyInteger('margin_mm')->default(14)->after('html');
            $table->string('font', 32)->default('dejavusans')->after('margin_mm');
            $table->unsignedTinyInteger('band_top')->default(0)->after('font');
            $table->unsignedTinyInteger('band_bottom')->default(0)->after('band_top');
            $table->decimal('sidebar_width', 4, 1)->nullable()->after('band_bottom');
            $table->string('sidebar_color', 7)->nullable()->after('sidebar_width');
        });

        $presets = [
            'classic' => [
                'margin_mm' => 14,
                'font' => 'dejavuserif',
                'band_top' => 7,
                'band_bottom' => 8,
            ],
            'compact' => [
                'margin_mm' => 12,
                'font' => 'dejavusans',
                'band_top' => 24,
                'band_bottom' => 7,
            ],
            'modern' => [
                'margin_mm' => 0,
                'font' => 'dejavusans',
                'band_top' => 0,
                'band_bottom' => 0,
                'sidebar_width' => 71.4,
                'sidebar_color' => '#1a4b8c',
            ],
        ];

        foreach (DB::table('templates')->get() as $row) {
            $updates = $presets[$row->slug] ?? [];

            if (! filled($row->html)) {
                $html = $this->markup($row->slug);
                if ($html !== null) {
                    $updates['html'] = $html;
                }
            }

            if ($updates !== []) {
                DB::table('templates')->where('id', $row->id)->update($updates);
            }
        }
    }

    public function down(): void
    {
        Schema::table('templates', function (Blueprint $table) {
            $table->dropColumn([
                'margin_mm',
                'font',
                'band_top',
                'band_bottom',
                'sidebar_width',
                'sidebar_color',
            ]);
        });
    }

    private function markup(string $slug): ?string
    {
        foreach ([
            resource_path('views/resumes/pdf/'.$slug.'.blade.php'),
            database_path('seeders/stubs/'.$slug.'.html'),
        ] as $path) {
            if (is_file($path)) {
                return (string) file_get_contents($path);
            }
        }

        return null;
    }
};
