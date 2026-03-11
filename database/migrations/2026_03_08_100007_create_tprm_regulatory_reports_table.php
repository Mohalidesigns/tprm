<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('regulatory_reports', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->unsignedBigInteger('institution_id')->default(1)->index();
            $table->string('report_type');
            $table->string('regulator');
            $table->string('period', 7)->nullable();
            $table->string('status')->default('draft');
            $table->timestamp('ai_drafted_at')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->string('submission_reference')->nullable();
            $table->json('report_data_json')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('regulatory_reports');
    }
};
