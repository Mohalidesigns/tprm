<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\DueDiligenceQuestionnaire;
use App\Models\Tprm\QuestionnaireQuestion;
use App\Models\Tprm\Vendor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DueDiligenceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DueDiligenceQuestionnaire::with('vendor');

        if ($vendorId = $request->input('vendor_id')) {
            $vendor = Vendor::where('ulid', $vendorId)->firstOrFail();
            $query->where('vendor_id', $vendor->id);
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        if ($framework = $request->input('framework')) {
            $query->where('framework', $framework);
        }

        $questionnaires = $query->latest()
            ->paginate($request->input('per_page', 15));

        return response()->json([
            'data' => $questionnaires->items(),
            'meta' => [
                'current_page' => $questionnaires->currentPage(),
                'per_page' => $questionnaires->perPage(),
                'total' => $questionnaires->total(),
                'last_page' => $questionnaires->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'vendor_id' => ['required', 'exists:vendors,ulid'],
            'title' => ['required', 'string', 'max:255'],
            'framework' => ['required', 'string', 'in:cbn,iso27001,soc2,pci_dss,ndpa,nist,custom'],
            'due_date' => ['nullable', 'date'],
        ]);

        $vendor = Vendor::where('ulid', $validated['vendor_id'])->firstOrFail();
        $validated['vendor_id'] = $vendor->id;
        $validated['created_by'] = $request->user()?->id;
        $validated['status'] = 'draft';

        $questionnaire = DueDiligenceQuestionnaire::create($validated);

        // Auto-generate framework questions
        $this->generateFrameworkQuestions($questionnaire, $validated['framework']);

        return response()->json([
            'data' => $questionnaire->load('questions'),
        ], 201);
    }

    public function show(DueDiligenceQuestionnaire $questionnaire): JsonResponse
    {
        $questionnaire->load(['vendor', 'questions.responses']);

        return response()->json(['data' => $questionnaire]);
    }

    public function update(Request $request, DueDiligenceQuestionnaire $questionnaire): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'status' => ['sometimes', 'in:draft,in_progress,submitted,reviewed,completed'],
            'due_date' => ['nullable', 'date'],
        ]);

        if (isset($validated['status']) && $validated['status'] === 'completed') {
            $validated['completed_at'] = now();
        }

        $questionnaire->update($validated);

        return response()->json(['data' => $questionnaire->fresh()]);
    }

    public function addQuestion(Request $request, DueDiligenceQuestionnaire $questionnaire): JsonResponse
    {
        $validated = $request->validate([
            'question_text' => ['required', 'string'],
            'category' => ['required', 'string', 'max:100'],
            'question_type' => ['required', 'in:text,yes_no,multiple_choice,file_upload,rating'],
            'is_required' => ['boolean'],
            'weight' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'options' => ['nullable', 'array'],
        ]);

        $validated['questionnaire_id'] = $questionnaire->id;
        $validated['sort_order'] = $questionnaire->questions()->count() + 1;

        $question = QuestionnaireQuestion::create($validated);

        return response()->json(['data' => $question], 201);
    }

    public function submitResponse(Request $request, DueDiligenceQuestionnaire $questionnaire): JsonResponse
    {
        $validated = $request->validate([
            'responses' => ['required', 'array'],
            'responses.*.question_id' => ['required', 'exists:questionnaire_questions,id'],
            'responses.*.response_text' => ['nullable', 'string'],
            'responses.*.selected_option' => ['nullable', 'string'],
            'responses.*.file_path' => ['nullable', 'string'],
        ]);

        foreach ($validated['responses'] as $response) {
            $questionnaire->questions()
                ->find($response['question_id'])
                ?->responses()
                ->updateOrCreate(
                    ['questionnaire_id' => $questionnaire->id],
                    [
                        'questionnaire_id' => $questionnaire->id,
                        'response_text' => $response['response_text'] ?? null,
                        'selected_option' => $response['selected_option'] ?? null,
                        'file_path' => $response['file_path'] ?? null,
                        'responded_by' => $request->user()?->id,
                        'responded_at' => now(),
                    ]
                );
        }

        $questionnaire->update(['status' => 'submitted']);

        return response()->json(['message' => 'Responses submitted successfully']);
    }

    private function generateFrameworkQuestions(DueDiligenceQuestionnaire $questionnaire, string $framework): void
    {
        $templates = $this->getFrameworkTemplates($framework);

        foreach ($templates as $i => $template) {
            QuestionnaireQuestion::create([
                'questionnaire_id' => $questionnaire->id,
                'question_text' => $template['question'],
                'category' => $template['category'],
                'question_type' => $template['type'],
                'is_required' => $template['required'] ?? true,
                'weight' => $template['weight'] ?? 1,
                'sort_order' => $i + 1,
            ]);
        }
    }

    private function getFrameworkTemplates(string $framework): array
    {
        $templates = [
            'cbn' => [
                ['question' => 'Does the vendor maintain a current CBN license or approval?', 'category' => 'Regulatory', 'type' => 'yes_no', 'required' => true, 'weight' => 10],
                ['question' => 'Describe the vendor\'s business continuity and disaster recovery plans.', 'category' => 'Operational', 'type' => 'text', 'required' => true, 'weight' => 8],
                ['question' => 'Does the vendor comply with CBN IT Standards Framework?', 'category' => 'IT Security', 'type' => 'yes_no', 'required' => true, 'weight' => 9],
                ['question' => 'Provide evidence of annual penetration testing results.', 'category' => 'IT Security', 'type' => 'file_upload', 'required' => true, 'weight' => 8],
                ['question' => 'Does the vendor have documented information security policies aligned with ISO 27001?', 'category' => 'IT Security', 'type' => 'yes_no', 'required' => true, 'weight' => 7],
                ['question' => 'Describe data handling and retention procedures.', 'category' => 'Data Protection', 'type' => 'text', 'required' => true, 'weight' => 7],
                ['question' => 'Has the vendor reported any data breaches in the past 24 months?', 'category' => 'Data Protection', 'type' => 'yes_no', 'required' => true, 'weight' => 9],
                ['question' => 'Does the vendor maintain adequate insurance coverage?', 'category' => 'Financial', 'type' => 'yes_no', 'required' => false, 'weight' => 5],
            ],
            'ndpa' => [
                ['question' => 'Is the vendor registered with NDPC as a data processor?', 'category' => 'Registration', 'type' => 'yes_no', 'required' => true, 'weight' => 10],
                ['question' => 'Provide a copy of the vendor\'s Data Protection Impact Assessment (DPIA).', 'category' => 'Compliance', 'type' => 'file_upload', 'required' => true, 'weight' => 9],
                ['question' => 'Describe the lawful basis for processing personal data.', 'category' => 'Legal Basis', 'type' => 'text', 'required' => true, 'weight' => 8],
                ['question' => 'Does the vendor transfer personal data outside Nigeria?', 'category' => 'Cross-Border', 'type' => 'yes_no', 'required' => true, 'weight' => 9],
                ['question' => 'If yes, describe adequacy measures for cross-border transfers.', 'category' => 'Cross-Border', 'type' => 'text', 'required' => false, 'weight' => 8],
                ['question' => 'Does the vendor have a designated Data Protection Officer?', 'category' => 'Governance', 'type' => 'yes_no', 'required' => true, 'weight' => 7],
                ['question' => 'Describe the vendor\'s data breach notification procedures.', 'category' => 'Incident Response', 'type' => 'text', 'required' => true, 'weight' => 8],
            ],
            'iso27001' => [
                ['question' => 'Does the vendor hold a current ISO 27001 certification?', 'category' => 'Certification', 'type' => 'yes_no', 'required' => true, 'weight' => 10],
                ['question' => 'Provide a copy of the ISO 27001 certificate and scope.', 'category' => 'Certification', 'type' => 'file_upload', 'required' => true, 'weight' => 9],
                ['question' => 'Describe the vendor\'s access control management procedures.', 'category' => 'Access Control', 'type' => 'text', 'required' => true, 'weight' => 8],
                ['question' => 'How does the vendor manage cryptographic controls?', 'category' => 'Cryptography', 'type' => 'text', 'required' => true, 'weight' => 7],
                ['question' => 'Describe physical and environmental security controls.', 'category' => 'Physical Security', 'type' => 'text', 'required' => true, 'weight' => 6],
                ['question' => 'How are security incidents detected, reported, and managed?', 'category' => 'Incident Management', 'type' => 'text', 'required' => true, 'weight' => 8],
            ],
            'soc2' => [
                ['question' => 'Does the vendor have a current SOC 2 Type II report?', 'category' => 'Audit', 'type' => 'yes_no', 'required' => true, 'weight' => 10],
                ['question' => 'Provide the SOC 2 report or bridge letter.', 'category' => 'Audit', 'type' => 'file_upload', 'required' => true, 'weight' => 9],
                ['question' => 'Were there any exceptions noted in the latest SOC 2 report?', 'category' => 'Findings', 'type' => 'yes_no', 'required' => true, 'weight' => 8],
                ['question' => 'Which Trust Services Criteria are covered?', 'category' => 'Scope', 'type' => 'text', 'required' => true, 'weight' => 7],
                ['question' => 'Describe complementary user entity controls (CUECs).', 'category' => 'Controls', 'type' => 'text', 'required' => false, 'weight' => 6],
            ],
            'pci_dss' => [
                ['question' => 'Is the vendor PCI DSS compliant?', 'category' => 'Compliance', 'type' => 'yes_no', 'required' => true, 'weight' => 10],
                ['question' => 'Provide the latest Attestation of Compliance (AOC).', 'category' => 'Documentation', 'type' => 'file_upload', 'required' => true, 'weight' => 9],
                ['question' => 'What is the vendor\'s PCI DSS level?', 'category' => 'Level', 'type' => 'text', 'required' => true, 'weight' => 8],
                ['question' => 'Describe cardholder data environment (CDE) segmentation.', 'category' => 'Network', 'type' => 'text', 'required' => true, 'weight' => 7],
                ['question' => 'How are encryption keys managed?', 'category' => 'Encryption', 'type' => 'text', 'required' => true, 'weight' => 7],
            ],
            'nist' => [
                ['question' => 'Does the vendor follow the NIST Cybersecurity Framework?', 'category' => 'Framework', 'type' => 'yes_no', 'required' => true, 'weight' => 8],
                ['question' => 'Describe asset identification and management processes.', 'category' => 'Identify', 'type' => 'text', 'required' => true, 'weight' => 7],
                ['question' => 'What protective technologies are deployed?', 'category' => 'Protect', 'type' => 'text', 'required' => true, 'weight' => 7],
                ['question' => 'Describe security monitoring and detection capabilities.', 'category' => 'Detect', 'type' => 'text', 'required' => true, 'weight' => 8],
                ['question' => 'Describe incident response plan and testing frequency.', 'category' => 'Respond', 'type' => 'text', 'required' => true, 'weight' => 8],
                ['question' => 'Describe recovery planning and improvement processes.', 'category' => 'Recover', 'type' => 'text', 'required' => true, 'weight' => 7],
            ],
        ];

        return $templates[$framework] ?? $templates['cbn'];
    }
}
