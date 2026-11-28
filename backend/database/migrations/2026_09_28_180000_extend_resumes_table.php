<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->string('email')->nullable()->after('name');
            $table->string('phone', 32)->nullable()->after('email');
            $table->string('city', 120)->nullable()->after('phone');
            $table->text('summary')->nullable()->after('city');
            $table->json('education')->nullable()->after('additional_info');
        });

        Schema::table('resumes', function (Blueprint $table) {
            $table->dropColumn('additional_info');
        });
    }

    public function down(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->dropColumn(['email', 'phone', 'city', 'summary', 'education']);
            $table->text('additional_info')->nullable();
        });
    }
};
