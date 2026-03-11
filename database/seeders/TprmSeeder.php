<?php

namespace Database\Seeders;

use App\Models\Tprm\DueDiligenceQuestionnaire;
use App\Models\Tprm\FourthPartyRelationship;
use App\Models\Tprm\RegulatoryReport;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorContract;
use App\Models\Tprm\VendorIssue;
use App\Models\Tprm\VendorMonitoringAlert;
use App\Models\Tprm\VendorRiskAssessment;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class TprmSeeder extends Seeder
{
    public function run(): void
    {
        // Create permissions
        $permissions = [
            'tprm.vendors.index', 'tprm.vendors.create', 'tprm.vendors.view',
            'tprm.vendors.update', 'tprm.vendors.delete', 'tprm.vendors.verify',
            'tprm.vendors.screen', 'tprm.vendors.risk', 'tprm.vendors.review',
            'tprm.vendors.export', 'tprm.assessments.index', 'tprm.assessments.create',
            'tprm.assessments.view', 'tprm.assessments.approve', 'tprm.contracts.index',
            'tprm.contracts.create', 'tprm.contracts.view', 'tprm.contracts.update',
            'tprm.issues.index', 'tprm.issues.create', 'tprm.issues.update',
            'tprm.alerts.index', 'tprm.alerts.manage', 'tprm.reports.index',
            'tprm.reports.generate', 'tprm.dashboard.view', 'tprm.audit.view',
            'tprm.ai.query', 'tprm.ai.score',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        // Create roles
        $admin = Role::firstOrCreate(['name' => 'tprm_admin', 'guard_name' => 'web']);
        $admin->syncPermissions($permissions);

        $analyst = Role::firstOrCreate(['name' => 'tprm_analyst', 'guard_name' => 'web']);
        $analyst->syncPermissions(array_filter($permissions, fn ($p) => ! str_contains($p, 'delete') && ! str_contains($p, 'approve')));

        $manager = Role::firstOrCreate(['name' => 'tprm_manager', 'guard_name' => 'web']);
        $manager->syncPermissions($permissions);

        $viewer = Role::firstOrCreate(['name' => 'tprm_viewer', 'guard_name' => 'web']);
        $viewer->syncPermissions(array_filter($permissions, fn ($p) => str_contains($p, 'index') || str_contains($p, 'view')));

        // Create demo user
        $user = User::firstOrCreate(
            ['email' => 'adaeze.usman@auditpro.ng'],
            [
                'name' => 'Adaeze Kunle Usman',
                'password' => bcrypt('password'),
            ]
        );
        $user->assignRole('tprm_admin');

        // Create demo vendors
        $vendors = [
            [
                'legal_name' => 'Interswitch Group',
                'trading_name' => 'Interswitch',
                'vendor_type' => 'payment',
                'criticality_tier' => 'critical',
                'lifecycle_status' => 'active',
                'cac_registration_no' => 'RC456789',
                'country_of_incorporation' => 'NG',
                'is_material_outsourcing' => true,
                'ai_risk_score' => 72.50,
                'ai_risk_tier' => 'high',
                'website' => 'https://www.interswitchgroup.com',
                'primary_contact_name' => 'Chika Okonkwo',
                'primary_contact_email' => 'chika@interswitch.com',
                'description' => 'Payment processing and switching infrastructure provider.',
                'onboarded_at' => '2024-03-15',
                'next_review_due' => '2026-03-15',
            ],
            [
                'legal_name' => 'MainOne Cable Company',
                'trading_name' => 'MainOne',
                'vendor_type' => 'critical_infra',
                'criticality_tier' => 'critical',
                'lifecycle_status' => 'active',
                'cac_registration_no' => 'RC789012',
                'country_of_incorporation' => 'NG',
                'is_material_outsourcing' => true,
                'ai_risk_score' => 45.30,
                'ai_risk_tier' => 'medium',
                'website' => 'https://www.mainone.net',
                'primary_contact_name' => 'Funke Adeyemi',
                'primary_contact_email' => 'funke@mainone.net',
                'description' => 'Submarine cable and data centre services provider.',
                'onboarded_at' => '2023-06-01',
                'next_review_due' => '2026-06-01',
            ],
            [
                'legal_name' => 'Flutterwave Inc.',
                'trading_name' => 'Flutterwave',
                'vendor_type' => 'payment',
                'criticality_tier' => 'high',
                'lifecycle_status' => 'active',
                'cac_registration_no' => 'RC345678',
                'country_of_incorporation' => 'NG',
                'is_ndpa_data_processor' => true,
                'ai_risk_score' => 58.20,
                'ai_risk_tier' => 'medium',
                'website' => 'https://flutterwave.com',
                'primary_contact_name' => 'Yemi Bankole',
                'primary_contact_email' => 'yemi@flutterwave.com',
                'description' => 'Digital payments infrastructure and API provider.',
                'onboarded_at' => '2024-01-10',
                'next_review_due' => '2026-01-10',
            ],
            [
                'legal_name' => 'KPMG Professional Services',
                'trading_name' => 'KPMG Nigeria',
                'vendor_type' => 'professional',
                'criticality_tier' => 'medium',
                'lifecycle_status' => 'active',
                'cac_registration_no' => 'RC112233',
                'country_of_incorporation' => 'NG',
                'ai_risk_score' => 25.00,
                'ai_risk_tier' => 'low',
                'primary_contact_name' => 'Bola Ajayi',
                'primary_contact_email' => 'bajayi@kpmg.com',
                'description' => 'Professional audit, tax and advisory services.',
                'onboarded_at' => '2023-01-01',
                'next_review_due' => '2026-07-01',
            ],
            [
                'legal_name' => 'Microsoft Nigeria Ltd',
                'trading_name' => 'Microsoft',
                'vendor_type' => 'it_cloud',
                'criticality_tier' => 'high',
                'lifecycle_status' => 'active',
                'country_of_incorporation' => 'US',
                'operational_countries' => ['US', 'NG', 'ZA', 'GB'],
                'is_ndpa_data_processor' => true,
                'ai_risk_score' => 35.80,
                'ai_risk_tier' => 'low',
                'website' => 'https://www.microsoft.com',
                'primary_contact_name' => 'Emeka Obi',
                'primary_contact_email' => 'emeka.obi@microsoft.com',
                'description' => 'Cloud services (Azure), Office 365, enterprise software.',
                'onboarded_at' => '2022-09-01',
                'next_review_due' => '2026-09-01',
            ],
            [
                'legal_name' => 'Rack Centre Limited',
                'trading_name' => 'Rack Centre',
                'vendor_type' => 'critical_infra',
                'criticality_tier' => 'critical',
                'lifecycle_status' => 'active',
                'cac_registration_no' => 'RC556677',
                'country_of_incorporation' => 'NG',
                'is_material_outsourcing' => true,
                'ai_risk_score' => 88.50,
                'ai_risk_tier' => 'critical',
                'primary_contact_name' => 'Tunde Dosumu',
                'primary_contact_email' => 'tunde@rackcentre.com',
                'description' => 'Tier III data centre and colocation services in Lagos.',
                'onboarded_at' => '2023-04-01',
                'next_review_due' => '2026-04-01',
            ],
            [
                'legal_name' => 'Paystack Payments Ltd',
                'trading_name' => 'Paystack',
                'vendor_type' => 'payment',
                'criticality_tier' => 'high',
                'lifecycle_status' => 'under_review',
                'cac_registration_no' => 'RC887766',
                'country_of_incorporation' => 'NG',
                'is_ndpa_data_processor' => true,
                'ai_risk_score' => 67.40,
                'ai_risk_tier' => 'high',
                'website' => 'https://paystack.com',
                'primary_contact_name' => 'Ngozi Eze',
                'primary_contact_email' => 'ngozi@paystack.com',
                'description' => 'Online payment gateway and merchant services.',
                'onboarded_at' => '2024-06-15',
                'next_review_due' => '2026-02-15',
            ],
            [
                'legal_name' => 'Andela Inc.',
                'trading_name' => 'Andela',
                'vendor_type' => 'outsourcing',
                'criticality_tier' => 'medium',
                'lifecycle_status' => 'active',
                'country_of_incorporation' => 'US',
                'operational_countries' => ['US', 'NG', 'KE', 'GH'],
                'ai_risk_score' => 42.10,
                'ai_risk_tier' => 'medium',
                'primary_contact_name' => 'Ade Lawal',
                'primary_contact_email' => 'ade@andela.com',
                'description' => 'Technology talent outsourcing and software development.',
                'onboarded_at' => '2025-01-01',
                'next_review_due' => '2026-07-01',
            ],
            [
                'legal_name' => 'CWG Plc',
                'trading_name' => 'CWG',
                'vendor_type' => 'it_cloud',
                'criticality_tier' => 'medium',
                'lifecycle_status' => 'prospect',
                'cac_registration_no' => 'RC334455',
                'country_of_incorporation' => 'NG',
                'ai_risk_score' => null,
                'ai_risk_tier' => null,
                'primary_contact_name' => 'Ibrahim Musa',
                'primary_contact_email' => 'ibrahim@cwg-plc.com',
                'description' => 'IT infrastructure, cloud hosting and managed services.',
            ],
            [
                'legal_name' => 'SystemSpecs Technology Ltd',
                'trading_name' => 'SystemSpecs (Remita)',
                'vendor_type' => 'payment',
                'criticality_tier' => 'high',
                'lifecycle_status' => 'due_diligence',
                'cac_registration_no' => 'RC667788',
                'country_of_incorporation' => 'NG',
                'is_amlcft_obligated' => true,
                'ai_risk_score' => 55.00,
                'ai_risk_tier' => 'medium',
                'primary_contact_name' => 'Halima Bello',
                'primary_contact_email' => 'halima@systemspecs.com.ng',
                'description' => 'Payment platform (Remita) for government and enterprise.',
                'next_review_due' => '2026-05-01',
            ],
        ];

        $createdVendors = [];
        foreach ($vendors as $data) {
            $data['ulid'] = (string) Str::ulid();
            $data['owner_user_id'] = $user->id;
            $data['ai_last_scored_at'] = isset($data['ai_risk_score']) ? now()->subDays(rand(1, 30)) : null;
            $createdVendors[] = Vendor::create($data);
        }

        // Create risk assessments for active vendors
        foreach ($createdVendors as $vendor) {
            if ($vendor->ai_risk_score === null) continue;

            VendorRiskAssessment::create([
                'ulid' => (string) Str::ulid(),
                'vendor_id' => $vendor->id,
                'assessment_type' => 'periodic',
                'assessment_period' => '2026-Q1',
                'infosec_score' => rand(20, 95),
                'operational_score' => rand(20, 95),
                'financial_score' => rand(20, 95),
                'compliance_score' => rand(20, 95),
                'strategic_score' => rand(20, 95),
                'composite_score' => $vendor->ai_risk_score,
                'risk_tier' => $vendor->ai_risk_tier ?? 'low',
                'status' => 'approved',
                'assessed_by' => $user->id,
                'approved_by' => $user->id,
                'approved_at' => now()->subDays(rand(1, 15)),
            ]);
        }

        // Create contracts
        $contractTypes = ['Master Services Agreement', 'SLA Agreement', 'Data Processing Agreement', 'NDA', 'Outsourcing Agreement'];
        foreach (array_slice($createdVendors, 0, 7) as $vendor) {
            VendorContract::create([
                'ulid' => (string) Str::ulid(),
                'vendor_id' => $vendor->id,
                'contract_type' => $contractTypes[array_rand($contractTypes)],
                'title' => $contractTypes[array_rand($contractTypes)] . ' - ' . $vendor->legal_name,
                'start_date' => now()->subMonths(rand(6, 24)),
                'end_date' => now()->addMonths(rand(3, 24)),
                'value_kobo' => rand(500000000, 50000000000),
                'currency' => 'NGN',
                'status' => 'active',
                'cbn_clauses_verified' => (bool) rand(0, 1),
                'ndpa_dpa_attached' => (bool) $vendor->is_ndpa_data_processor,
            ]);
        }

        // Create monitoring alerts
        $alertTitles = [
            'Regulatory action reported against vendor',
            'Negative media coverage detected',
            'Financial rating downgrade alert',
            'Data breach reported in vendor systems',
            'SLA performance below threshold',
            'Vendor staff turnover spike detected',
            'New sanctions listing detected',
        ];
        foreach (array_slice($createdVendors, 0, 5) as $vendor) {
            VendorMonitoringAlert::create([
                'ulid' => (string) Str::ulid(),
                'vendor_id' => $vendor->id,
                'source' => ['news', 'regulatory', 'financial', 'internal', 'cyber'][array_rand(['news', 'regulatory', 'financial', 'internal', 'cyber'])],
                'title' => $alertTitles[array_rand($alertTitles)],
                'summary' => 'Automated monitoring detected a potential risk event requiring review.',
                'severity' => ['critical', 'high', 'medium', 'low'][array_rand(['critical', 'high', 'medium', 'low'])],
                'ai_confidence_score' => rand(60, 98),
                'status' => 'new',
            ]);
        }

        // Create issues
        $issueTitles = [
            'Missing BCP documentation',
            'Expired ISO 27001 certification',
            'Incomplete NDPA compliance assessment',
            'SLA breach - response time exceeded',
            'Unresolved audit finding on access controls',
            'Overdue vendor risk reassessment',
        ];
        foreach (array_slice($createdVendors, 0, 4) as $vendor) {
            VendorIssue::create([
                'ulid' => (string) Str::ulid(),
                'vendor_id' => $vendor->id,
                'source_module' => ['due_diligence', 'monitoring', 'audit', 'contract'][array_rand(['due_diligence', 'monitoring', 'audit', 'contract'])],
                'title' => $issueTitles[array_rand($issueTitles)],
                'description' => 'This issue requires immediate attention and remediation.',
                'severity' => ['critical', 'high', 'medium', 'low'][array_rand(['critical', 'high', 'medium', 'low'])],
                'status' => ['open', 'in_progress', 'pending_vendor'][array_rand(['open', 'in_progress', 'pending_vendor'])],
                'due_date' => now()->addDays(rand(7, 60)),
                'owner_id' => $user->id,
            ]);
        }

        // Create fourth-party relationships
        $subVendors = ['AWS', 'Google Cloud', 'Cloudflare', 'Datadog', 'PagerDuty', 'Twilio', 'SendGrid'];
        foreach (array_slice($createdVendors, 0, 5) as $vendor) {
            for ($i = 0; $i < rand(1, 3); $i++) {
                FourthPartyRelationship::create([
                    'ulid' => (string) Str::ulid(),
                    'vendor_id' => $vendor->id,
                    'sub_vendor_name' => $subVendors[array_rand($subVendors)],
                    'sub_vendor_type' => 'it_cloud',
                    'services_provided' => 'Cloud infrastructure and hosting services',
                    'is_material' => (bool) rand(0, 1),
                    'country_code' => ['US', 'IE', 'NG'][array_rand(['US', 'IE', 'NG'])],
                    'ndpa_compliant' => (bool) rand(0, 1),
                ]);
            }
        }

        // Create due diligence questionnaires
        foreach (array_slice($createdVendors, 0, 5) as $vendor) {
            DueDiligenceQuestionnaire::create([
                'ulid' => (string) Str::ulid(),
                'vendor_id' => $vendor->id,
                'title' => 'CBN TPRM Annual Assessment - ' . $vendor->legal_name,
                'framework' => ['cbn', 'iso27001', 'ndpa'][array_rand(['cbn', 'iso27001', 'ndpa'])],
                'status' => ['draft', 'in_progress', 'completed', 'reviewed'][array_rand(['draft', 'in_progress', 'completed', 'reviewed'])],
                'due_date' => now()->addDays(rand(14, 90)),
                'completion_pct' => rand(0, 100),
                'created_by' => $user->id,
            ]);
        }

        // Create regulatory reports
        $reportTypes = [
            ['type' => 'Material Outsourcing Notification', 'regulator' => 'CBN Banking Supervision'],
            ['type' => 'Third-Party Risk Report', 'regulator' => 'CBN (OSRMD)'],
            ['type' => 'Vendor Data Processing Register', 'regulator' => 'NDPC (NDPA 2023)'],
        ];
        foreach ($reportTypes as $rt) {
            RegulatoryReport::create([
                'ulid' => (string) Str::ulid(),
                'report_type' => $rt['type'],
                'regulator' => $rt['regulator'],
                'period' => '2026-Q1',
                'status' => ['draft', 'in_review', 'submitted'][array_rand(['draft', 'in_review', 'submitted'])],
            ]);
        }
    }
}
