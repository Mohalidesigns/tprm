<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vendor_contracts', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->foreignId('vendor_id')->constrained('vendors')->cascadeOnDelete();
            $table->unsignedBigInteger('institution_id')->default(1)->index();
            $table->string('contract_type');
            $table->string('title');
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->bigInteger('value_kobo')->default(0);
            $table->string('currency', 3)->default('NGN');
            $table->boolean('auto_renew')->default(false);
            $table->boolean('cbn_clauses_verified')->default(false);
            $table->boolean('ndpa_dpa_attached')->default(false);
            $table->string('status')->default('draft');
            $table->text('ai_review_summary')->nullable();
            $table->string('file_path')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('contract_sla_metrics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained('vendor_contracts')->cascadeOnDelete();
            $table->string('metric_name');
            $table->decimal('target_value', 10, 2);
            $table->decimal('actual_value', 10, 2)->nullable();
            $table->string('measurement_period', 7)->nullable();
            $table->boolean('breach_detected')->default(false);
            $table->timestamp('breach_notified_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contract_sla_metrics');
        Schema::dropIfExists('vendor_contracts');
    }
};
