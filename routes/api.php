<?php

use App\Http\Controllers\Api\V1\Tprm\AiIntelligenceController;
use App\Http\Controllers\Api\V1\Tprm\ContractController;
use App\Http\Controllers\Api\V1\Tprm\DashboardController;
use App\Http\Controllers\Api\V1\Tprm\DueDiligenceController;
use App\Http\Controllers\Api\V1\Tprm\FourthPartyController;
use App\Http\Controllers\Api\V1\Tprm\IssueController;
use App\Http\Controllers\Api\V1\Tprm\MonitoringAlertController;
use App\Http\Controllers\Api\V1\Tprm\RegulatoryReportController;
use App\Http\Controllers\Api\V1\Tprm\RiskAssessmentController;
use App\Http\Controllers\Api\V1\Tprm\VendorContactController;
use App\Http\Controllers\Api\V1\Tprm\VendorController;
use App\Http\Controllers\Api\V1\Tprm\VendorDocumentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// TPRM API v1 routes
Route::prefix('v1/tprm')->group(function () {
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Vendor Registry
    Route::get('/vendors/stats', [VendorController::class, 'stats']);
    Route::apiResource('vendors', VendorController::class);
    Route::get('/vendors/{vendor}/risk-score', [VendorController::class, 'riskScore']);

    // Vendor Documents (Phase 2)
    Route::get('/vendors/{vendor}/documents', [VendorDocumentController::class, 'index']);
    Route::post('/vendors/{vendor}/documents', [VendorDocumentController::class, 'store']);
    Route::delete('/vendors/{vendor}/documents/{document}', [VendorDocumentController::class, 'destroy']);

    // Vendor Contacts (Phase 2)
    Route::get('/vendors/{vendor}/contacts', [VendorContactController::class, 'index']);
    Route::post('/vendors/{vendor}/contacts', [VendorContactController::class, 'store']);
    Route::put('/vendors/{vendor}/contacts/{contact}', [VendorContactController::class, 'update']);
    Route::delete('/vendors/{vendor}/contacts/{contact}', [VendorContactController::class, 'destroy']);

    // Risk Assessments
    Route::apiResource('assessments', RiskAssessmentController::class)->only(['index', 'store', 'show']);
    Route::post('/assessments/{assessment}/approve', [RiskAssessmentController::class, 'approve']);

    // Due Diligence (Phase 3)
    Route::get('/questionnaires', [DueDiligenceController::class, 'index']);
    Route::post('/questionnaires', [DueDiligenceController::class, 'store']);
    Route::get('/questionnaires/{questionnaire}', [DueDiligenceController::class, 'show']);
    Route::put('/questionnaires/{questionnaire}', [DueDiligenceController::class, 'update']);
    Route::post('/questionnaires/{questionnaire}/questions', [DueDiligenceController::class, 'addQuestion']);
    Route::post('/questionnaires/{questionnaire}/responses', [DueDiligenceController::class, 'submitResponse']);

    // Contracts
    Route::apiResource('contracts', ContractController::class);

    // Issues
    Route::apiResource('issues', IssueController::class)->except('destroy');

    // Monitoring Alerts
    Route::apiResource('alerts', MonitoringAlertController::class)->only(['index', 'store', 'update']);

    // Fourth Party
    Route::apiResource('fourth-parties', FourthPartyController::class)->except('show');

    // Regulatory Reports (Phase 5)
    Route::get('/reports', [RegulatoryReportController::class, 'index']);
    Route::post('/reports', [RegulatoryReportController::class, 'store']);
    Route::get('/reports/{report}', [RegulatoryReportController::class, 'show']);
    Route::put('/reports/{report}', [RegulatoryReportController::class, 'update']);
    Route::post('/reports/{report}/ai-draft', [RegulatoryReportController::class, 'generateAiDraft']);

    // AI Intelligence (Phase 5)
    Route::post('/ai/query', [AiIntelligenceController::class, 'query']);
    Route::post('/ai/score-vendor/{vendor}', [AiIntelligenceController::class, 'scoreVendor']);
    Route::post('/ai/review-contract/{contract}', [AiIntelligenceController::class, 'reviewContract']);
    Route::get('/ai/predictive-alerts', [AiIntelligenceController::class, 'predictiveAlerts']);
    Route::get('/ai/portfolio-analytics', [AiIntelligenceController::class, 'portfolioAnalytics']);
});
