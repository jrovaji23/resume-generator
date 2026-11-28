<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('templates', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('description');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('resumes', function (Blueprint $table) {
            $table->foreignId('template_id')->nullable()->after('position_id')->constrained()->nullOnDelete();
            $table->string('pdf_path')->nullable()->after('education');
        });
    }

    public function down(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->dropConstrainedForeignId('template_id');
            $table->dropColumn('pdf_path');
        });

        Schema::dropIfExists('templates');
    }
};
