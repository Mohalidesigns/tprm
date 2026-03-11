<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('due_diligence_questionnaires', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->foreignId('vendor_id')->constrained('vendors')->cascadeOnDelete();
            $table->unsignedBigInteger('institution_id')->default(1)->index();
            $table->string('title');
            $table->string('framework')->default('cbn');
            $table->string('status')->default('draft');
            $table->date('due_date')->nullable();
            $table->decimal('completion_pct', 5, 2)->default(0);
            $table->boolean('ai_generated')->default(false);
            $table->unsignedBigInteger('created_by')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
        });

        Schema::create('questionnaire_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('questionnaire_id')->constrained('due_diligence_questionnaires')->cascadeOnDelete();
            $table->string('section')->nullable();
            $table->text('question_text');
            $table->string('question_type')->default('text');
            $table->decimal('weight', 5, 2)->default(1);
            $table->boolean('is_required')->default(true);
            $table->string('cbn_reference')->nullable();
            $table->boolean('ai_generated')->default(false);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('questionnaire_responses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')->constrained('questionnaire_questions')->cascadeOnDelete();
            $table->foreignId('vendor_id')->constrained('vendors')->cascadeOnDelete();
            $table->text('response_text')->nullable();
            $table->json('response_json')->nullable();
            $table->decimal('score', 5, 2)->nullable();
            $table->decimal('ai_score', 5, 2)->nullable();
            $table->unsignedBigInteger('evidence_document_id')->nullable();
            $table->timestamp('responded_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('questionnaire_responses');
        Schema::dropIfExists('questionnaire_questions');
        Schema::dropIfExists('due_diligence_questionnaires');
    }
};
