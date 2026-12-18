export interface ICPCriterion {
  id?: number;
  criterion_key: string;
  label: string;
  description: string;
  weight: number;
}

export interface ICPProfile {
  id: number;
  user_id: number;
  name: string;
  product_name: string;
  product_description: string;
  target_industry: string;
  geography: string;
  min_company_size: number;
  max_company_size: number;
  target_customer_type: string;
  relevant_business_problem: string;
  preferred_characteristics: string[];
  exclusion_criteria: string[];
  target_decision_maker_roles: string[];
  target_buying_signals: string[];
  qualification_requirements: string[];
  strong_fit_threshold: number;
  potential_fit_threshold: number;
  weak_fit_threshold: number;
  is_active: boolean;
  criteria: ICPCriterion[];
  created_at: string;
}

export interface Lead {
  id: number;
  user_id: number;
  icp_profile_id?: number | null;
  company_name: string;
  website_url: string;
  domain: string;
  industry: string;
  location: string;
  company_size: string;
  source_type: string;
  source_reference: string;
  raw_source_text: string;
  is_synthetic: boolean;
  workflow_stage: string;
  ai_recommendation: string;
  evidence_verification_status: string;
  founder_review_status: string;
  latest_score?: number | null;
  evidence_coverage_pct: number;
  created_at: string;
  updated_at: string;
}

export interface CompanyResearch {
  id: number;
  lead_id: number;
  company_name: string;
  official_website: string;
  industry: string;
  location: string;
  company_size: string;
  products_services: string[];
  target_customers: string;
  business_model: string;
  relevant_business_problems: string[];
  potential_use_case: string;
  buying_signals: string[];
  decision_maker_roles: string[];
  source_urls: string[];
  research_summary: string;
  research_model_used: string;
  research_duration_seconds: number;
  research_tokens: number;
  is_complete: boolean;
  missing_fields: string[];
  researched_at: string;
}

export interface EvidenceRecord {
  id: number;
  lead_id: number;
  source_url: string;
  source_title: string;
  source_type: string;
  retrieved_at: string;
  excerpt: string;
  exact_quotation: string;
  claim_referenced: string;
  evidence_type: string;
  verification_status: string;
  retrieval_score: number;
}

export interface CriterionScore {
  id: number;
  criterion_key: string;
  criterion_label: string;
  weight: number;
  raw_score?: number | null;
  weighted_contribution: number;
  evidence_status: string;
  supporting_evidence_refs: Array<Record<string, unknown>>;
  missing_info_indicator: boolean;
  explanation: string;
  decider_confidence?: number | null;
}

export interface QualificationResult {
  id: number;
  lead_id: number;
  icp_profile_id: number;
  version: number;
  decider_provider: string;
  decider_model: string;
  icp_match_decision: string;
  lead_category: string;
  evidence_sufficiency: string;
  final_score: number;
  fit_classification: string;
  evidence_coverage_pct: number;
  unknown_criteria_count: number;
  contradictions: string[];
  missing_information: string[];
  ai_rationale: string;
  recommended_next_action: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  duration_seconds: number;
  is_current: boolean;
  criteria_scores: CriterionScore[];
  created_at: string;
}

export interface FounderReview {
  id: number;
  lead_id: number;
  founder_identity: string;
  action: string;
  founder_comments: string;
  edited_fields?: Record<string, unknown> | null;
  previous_review_status: string;
  new_review_status: string;
  evidence_status_snapshot: string;
  review_duration_minutes: number;
  created_at: string;
}

export interface DecisionChallenge {
  id: number;
  lead_id: number;
  original_qualification_id: number;
  revised_qualification_id?: number | null;
  challenge_reason: string;
  original_score: number;
  revised_score?: number | null;
  original_classification: string;
  revised_classification: string;
  what_changed: string;
  status: string;
  created_at: string;
}

export interface OutreachDraft {
  id: number;
  lead_id: number;
  icp_profile_id?: number | null;
  email_subject: string;
  email_body: string;
  linkedin_message: string;
  reason_for_contacting: string;
  supporting_evidence_used: string[];
  suggested_cta: string;
  model_used: string;
  founder_approval_status: string;
  approved_by_name: string;
  approved_at?: string | null;
  auto_send_enabled: boolean;
  created_at: string;
}

export interface WorkflowRun {
  id: number;
  workflow_uid: string;
  lead_id?: number | null;
  current_stage: string;
  stages_completed: string[];
  stage_checkpoints: Record<string, unknown>;
  status: string;
  retry_count: number;
  error_message?: string | null;
  research_model: string;
  decider_model: string;
  total_duration_seconds: number;
  created_at: string;
}

export interface LeadDetailResponse {
  lead: Lead;
  research: CompanyResearch[];
  evidence_records: EvidenceRecord[];
  qualification_history: QualificationResult[];
  founder_reviews: FounderReview[];
  decision_challenges: DecisionChallenge[];
  outreach_drafts: OutreachDraft[];
  workflow_runs: WorkflowRun[];
}

export interface DashboardAnalytics {
  counts: {
    icp_profiles: number;
    total_leads_discovered: number;
    leads_researched: number;
    qualified_leads: number;
    strong_or_potential_fit: number;
    founder_approved_leads: number;
    rejected_leads: number;
    pending_reviews: number;
    outreach_drafts: number;
    approved_outreach_drafts: number;
    challenges_recorded: number;
    workflow_runs: number;
  };
  evidence_metrics: {
    average_evidence_coverage_pct: number;
    verified_quotations: number;
    unsupported_quotations: number;
    conflicting_quotations: number;
  };
  qualification_distribution: Array<{ classification: string; count: number }>;
  conversion_funnel: Array<{ stage: string; count: number }>;
  latency_metrics: {
    avg_research_seconds: number;
    median_research_seconds: number;
    avg_qualification_seconds: number;
    median_qualification_seconds: number;
  };
  founder_override_rate_pct: number;
  time_saved: {
    total_entries: number;
    total_leads_benchmarked: number;
    total_manual_minutes: number;
    total_elapsed_minutes: number;
    total_time_saved_minutes: number;
    average_saving_percentage: number;
    median_time_saved_minutes: number;
    median_saving_percentage: number;
    measured_count: number;
    user_reported_count: number;
    estimated_count: number;
    methodology_note: string;
  };
}

export interface TimeMeasurement {
  id: number;
  lead_id?: number | null;
  workflow_uid: string;
  task_name: string;
  dataset_size: number;
  manual_research_minutes: number;
  manual_qualification_minutes: number;
  manual_total_minutes: number;
  ai_research_minutes: number;
  ai_qualification_minutes: number;
  founder_review_minutes: number;
  correction_minutes: number;
  total_elapsed_minutes: number;
  time_saved_minutes: number;
  saving_percentage: number;
  provenance_label: string;
  notes: string;
  created_at: string;
}
