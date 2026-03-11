<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vendor_risk_assessments', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->foreignId('vendor_id')->constrained('vendors')->cascadeOnDelete();
            $table->unsignedBigInteger('institution_id')->default(1)->index();
            $table->string('assessment_type');
            $table->string('assessment_period', 7);
            $table->decimal('infosec_score', 5, 2)->default(0);
            $table->decimal('operational_score', 5, 2)->default(0);
            $table->decimal('financial_score', 5, 2)->default(0);
            $table->decimal('compliance_score', 5, 2)->default(0);
            $table->decimal('strategic_score', 5, 2)->default(0);
            $table->decimal('composite_score', 5, 2)->default(0);
            $table->string('risk_tier')->default('low');
            $table->decimal('ai_score_adjustment', 5, 2)->nullable();
            $table->text('ai_justification')->nullable();
            $table->string('status')->default('draft');
            $table->unsignedBigInteger('assessed_by')->nullable();
            $table->unsignedBigInteger('approved_by')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->date('next_assessment_date')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('assessed_by')->references('id')->on('users')->nullOnDelete();
            $table->foreign('approved_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vendor_risk_assessments');
    }
};
