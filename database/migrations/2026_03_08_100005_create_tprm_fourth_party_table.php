<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fourth_party_relationships', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->foreignId('vendor_id')->constrained('vendors')->cascadeOnDelete();
            $table->unsignedBigInteger('institution_id')->default(1)->index();
            $table->string('sub_vendor_name');
            $table->string('sub_vendor_type')->nullable();
            $table->text('services_provided')->nullable();
            $table->boolean('is_material')->default(false);
            $table->char('country_code', 2)->default('NG');
            $table->boolean('ndpa_compliant')->default(false);
            $table->timestamp('notified_cbn_at')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fourth_party_relationships');
    }
};
