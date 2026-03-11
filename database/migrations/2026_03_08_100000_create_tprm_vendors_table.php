<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vendors', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->unsignedBigInteger('institution_id')->default(1)->index();
            $table->string('legal_name');
            $table->string('trading_name')->nullable();
            $table->string('cac_registration_no', 20)->nullable()->index();
            $table->string('cbn_vendor_code', 30)->nullable()->index();
            $table->string('tin', 15)->nullable();
            $table->string('vendor_type');
            $table->string('criticality_tier')->default('low');
            $table->string('lifecycle_status')->default('prospect');
            $table->boolean('is_material_outsourcing')->default(false);
            $table->boolean('is_ndpa_data_processor')->default(false);
            $table->boolean('is_amlcft_obligated')->default(false);
            $table->char('country_of_incorporation', 2)->default('NG');
            $table->json('operational_countries')->nullable();
            $table->unsignedBigInteger('parent_vendor_id')->nullable();
            $table->decimal('ai_risk_score', 5, 2)->nullable();
            $table->string('ai_risk_tier')->nullable();
            $table->timestamp('ai_last_scored_at')->nullable();
            $table->date('onboarded_at')->nullable();
            $table->date('next_review_due')->nullable();
            $table->unsignedBigInteger('owner_user_id')->nullable();
            $table->string('website')->nullable();
            $table->string('primary_contact_name')->nullable();
            $table->string('primary_contact_email')->nullable();
            $table->string('primary_contact_phone')->nullable();
            $table->text('description')->nullable();
            $table->string('logo_path')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('parent_vendor_id')->references('id')->on('vendors')->nullOnDelete();
            $table->foreign('owner_user_id')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vendors');
    }
};
