<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->string('position_custom')->nullable()->after('position_id');
        });

        Schema::table('resumes', function (Blueprint $table) {
            $table->dropForeign(['position_id']);
        });

        Schema::table('resumes', function (Blueprint $table) {
            $table->unsignedBigInteger('position_id')->nullable()->change();
            $table->foreign('position_id')->references('id')->on('positions')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->dropForeign(['position_id']);
        });

        Schema::table('resumes', function (Blueprint $table) {
            $table->unsignedBigInteger('position_id')->nullable(false)->change();
            $table->foreign('position_id')->references('id')->on('positions')->cascadeOnDelete();
            $table->dropColumn('position_custom');
        });
    }
};
