from datetime import datetime
from typing import Any, Literal, Optional
from pydantic import BaseModel, Field, field_validator, model_validator


# --- Auth ---
class UserRegister(BaseModel):
    email: str
    full_name: str
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    is_demo: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- ICP Management ---
class ICPCriterionIn(BaseModel):
    criterion_key: str
    label: str
    description: str = ""
    weight: int = Field(ge=0, le=100)


class ICPCriterionOut(BaseModel):
    id: int
    icp_profile_id: int
    criterion_key: str
    label: str
    description: str
    weight: int

    model_config = {"from_attributes": True}


DEFAULT_ICP_CRITERIA: list[dict[str, Any]] = [
    {
        "criterion_key": "industry_match",
        "label": "Industry match",
        "description": "Company operates in the founder's target industry or sector.",
        "weight": 25,
    },
    {
        "criterion_key": "company_size",
        "label": "Company size",
        "description": "Employee or student/customer scale falls within target min/max range.",
        "weight": 20,
    },
    {
        "criterion_key": "geographic_match",
        "label": "Geographic match",
        "description": "Company headquarters or operating market matches target geography.",
        "weight": 15,
    },
    {
        "criterion_key": "product_problem_relevance",
        "label": "Product/problem relevance",
        "description": "Public evidence shows relevant business problem or workflow fit.",
        "weight": 20,
    },
    {
        "criterion_key": "buying_signal_evidence",
        "label": "Buying-signal evidence",
        "description": "Observed initiatives, expansion, hiring, or digitization signals.",
        "weight": 15,
    },
    {
        "criterion_key": "decision_maker_relevance",
        "label": "Decision-maker relevance",
        "description": "Publicly documented relevant leadership or operational roles.",
        "weight": 5,
    },
]


class ICPCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    product_name: str = Field(min_length=2, max_length=255)
    product_description: str = Field(min_length=10)
    target_industry: str = Field(min_length=2)
    geography: str = Field(min_length=2)
    min_company_size: int = Field(ge=1, default=1)
    max_company_size: int = Field(ge=1, default=100000)
    target_customer_type: str = ""
    relevant_business_problem: str = ""
    preferred_characteristics: list[str] = []
    exclusion_criteria: list[str] = []
    target_decision_maker_roles: list[str] = []
    target_buying_signals: list[str] = []
    qualification_requirements: list[str] = []
    strong_fit_threshold: int = Field(ge=1, le=100, default=80)
    potential_fit_threshold: int = Field(ge=1, le=100, default=60)
    weak_fit_threshold: int = Field(ge=0, le=100, default=40)
    criteria: list[ICPCriterionIn] = []

    @model_validator(mode="after")
    def validate_weights_and_thresholds(self) -> "ICPCreate":
        if self.max_company_size < self.min_company_size:
            raise ValueError("max_company_size must be >= min_company_size")
        if not (self.weak_fit_threshold < self.potential_fit_threshold < self.strong_fit_threshold):
            raise ValueError("Thresholds must satisfy weak < potential < strong")
        if self.criteria:
            total_w = sum(c.weight for c in self.criteria)
            if total_w != 100:
                raise ValueError(f"ICP criteria weights must sum to 100 (got {total_w})")
        return self


class ICPOut(BaseModel):
    id: int
    user_id: int
    name: str
    product_name: str
    product_description: str
    target_industry: str
    geography: str
    min_company_size: int
    max_company_size: int
    target_customer_type: str
    relevant_business_problem: str
    preferred_characteristics: list[str] = []
    exclusion_criteria: list[str] = []
    target_decision_maker_roles: list[str] = []
    target_buying_signals: list[str] = []
    qualification_requirements: list[str] = []
    strong_fit_threshold: int
    potential_fit_threshold: int
    weak_fit_threshold: int
    is_active: bool
    criteria: list[ICPCriterionOut] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# --- Leads & Discovery ---
class LeadCreateManual(BaseModel):
    icp_profile_id: Optional[int] = None
    company_name: str = Field(min_length=2, max_length=255)
    website_url: str = ""
    industry: str = ""
    location: str = ""
    company_size: str = ""
    source_type: Literal["manual", "public_directory", "synthetic_demo"] = "manual"
    source_reference: str = "Founder manual entry"
    raw_source_text: str = ""
    is_synthetic: bool = False


class LeadImportURLRequest(BaseModel):
    icp_profile_id: Optional[int] = None
    website_url: str = Field(min_length=4)
    company_name: str = ""
    industry: str = ""
    location: str = ""


class LeadUpdate(BaseModel):
    company_name: Optional[str] = None
    website_url: Optional[str] = None
    industry: Optional[str] = None
    location: Optional[str] = None
    company_size: Optional[str] = None
    icp_profile_id: Optional[int] = None
    raw_source_text: Optional[str] = None


class LeadOut(BaseModel):
    id: int
    user_id: int
    icp_profile_id: Optional[int] = None
    company_name: str
    website_url: str
    domain: str
    industry: str
    location: str
    company_size: str
    source_type: str
    source_reference: str
    raw_source_text: str
    is_synthetic: bool
    workflow_stage: str
    ai_recommendation: str
    evidence_verification_status: str
    founder_review_status: str
    latest_score: Optional[float] = None
    evidence_coverage_pct: float
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# --- AI Research Extraction Schema ---
def _coerce_str_list(v: Any) -> list[str]:
    if v is None:
        return []
    if isinstance(v, list):
        return [str(x).strip() for x in v if str(x).strip()]
    if isinstance(v, str):
        return [v.strip()] if v.strip() else []
    return [str(v)]


def _coerce_str(v: Any, default: str = "Not found") -> str:
    if v is None:
        return default
    if isinstance(v, list):
        joined = "; ".join(str(x).strip() for x in v if str(x).strip())
        return joined or default
    s = str(v).strip()
    return s if s else default


class AIClaimQuote(BaseModel):
    claim: str
    exact_quotation: str = ""
    source_title: str = "Supplied Source"
    source_url: str = ""
    evidence_type: Literal["direct", "indirect", "contradictory", "absent"] = "direct"

    @field_validator("exact_quotation", "source_title", "source_url", mode="before")
    @classmethod
    def coerce_q(cls, v: Any) -> str:
        return "" if v is None else str(v)


class AICompanyResearchOutput(BaseModel):
    company_name: str
    official_website: str = "Not found"
    industry: str = "Not found"
    location: str = "Not found"
    company_size: str = "Not found"
    products_services: list[str] = []
    target_customers: str = "Not found"
    business_model: str = "Not found"
    relevant_business_problems: list[str] = []
    potential_use_case: str = "Not found"
    buying_signals: list[str] = []
    decision_maker_roles: list[str] = []
    research_summary: str = ""
    missing_fields: list[str] = []
    evidence_claims: list[AIClaimQuote] = []

    @field_validator(
        "official_website",
        "industry",
        "location",
        "company_size",
        "target_customers",
        "business_model",
        "potential_use_case",
        mode="before",
    )
    @classmethod
    def norm_str(cls, v: Any) -> str:
        return _coerce_str(v, "Not found")

    @field_validator(
        "products_services",
        "relevant_business_problems",
        "buying_signals",
        "decision_maker_roles",
        "missing_fields",
        mode="before",
    )
    @classmethod
    def norm_lists(cls, v: Any) -> list[str]:
        return _coerce_str_list(v)


class EvidenceRecordOut(BaseModel):
    id: int
    lead_id: int
    research_id: Optional[int] = None
    source_url: str
    source_title: str
    source_type: str
    retrieved_at: datetime
    excerpt: str
    exact_quotation: str
    claim_referenced: str
    evidence_type: str
    verification_status: str
    retrieval_score: float

    model_config = {"from_attributes": True}


class CompanyResearchOut(BaseModel):
    id: int
    lead_id: int
    company_name: str
    official_website: str
    industry: str
    location: str
    company_size: str
    products_services: list[str] = []
    target_customers: str
    business_model: str
    relevant_business_problems: list[str] = []
    potential_use_case: str
    buying_signals: list[str] = []
    decision_maker_roles: list[str] = []
    source_urls: list[str] = []
    research_summary: str
    research_model_used: str
    research_duration_seconds: float
    research_tokens: int
    is_complete: bool
    missing_fields: list[str] = []
    researched_at: datetime

    model_config = {"from_attributes": True}


class CriterionScoreOut(BaseModel):
    id: int
    criterion_key: str
    criterion_label: str
    weight: int
    raw_score: Optional[float] = None
    weighted_contribution: float
    evidence_status: str
    supporting_evidence_refs: list[dict[str, Any]] = []
    missing_info_indicator: bool
    explanation: str
    decider_confidence: Optional[float] = None

    model_config = {"from_attributes": True}


class QualificationResultOut(BaseModel):
    id: int
    lead_id: int
    icp_profile_id: int
    version: int
    decider_provider: str
    decider_model: str
    icp_match_decision: str
    lead_category: str
    evidence_sufficiency: str
    final_score: float
    fit_classification: str
    evidence_coverage_pct: float
    unknown_criteria_count: int
    contradictions: list[str] = []
    missing_information: list[str] = []
    ai_rationale: str
    recommended_next_action: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    duration_seconds: float
    is_current: bool
    criteria_scores: list[CriterionScoreOut] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class FounderReviewCreate(BaseModel):
    action: Literal[
        "Approve",
        "Reject",
        "Challenge",
        "Edit",
        "Request Research",
        "Re-evaluate",
    ]
    founder_comments: str = ""
    edited_company_name: Optional[str] = None
    edited_industry: Optional[str] = None
    edited_location: Optional[str] = None
    edited_company_size: Optional[str] = None
    edited_raw_source_text: Optional[str] = None
    review_duration_minutes: float = Field(default=0.0, ge=0.0)
    allow_local_fallback: Optional[bool] = None


class FounderReviewOut(BaseModel):
    id: int
    lead_id: int
    founder_identity: str
    qualification_result_id: Optional[int] = None
    action: str
    founder_comments: str
    edited_fields: Optional[dict[str, Any]] = None
    previous_review_status: str
    new_review_status: str
    evidence_status_snapshot: str
    review_duration_minutes: float
    created_at: datetime

    model_config = {"from_attributes": True}


class DecisionChallengeOut(BaseModel):
    id: int
    lead_id: int
    original_qualification_id: int
    revised_qualification_id: Optional[int] = None
    challenge_reason: str
    original_score: float
    revised_score: Optional[float] = None
    original_classification: str
    revised_classification: str
    what_changed: str
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class AIOutreachOutput(BaseModel):
    email_subject: str
    email_body: str
    linkedin_message: str
    reason_for_contacting: str
    supporting_evidence_used: list[str] = []
    suggested_cta: str

    @field_validator("supporting_evidence_used", mode="before")
    @classmethod
    def norm_ev(cls, v: Any) -> list[str]:
        return _coerce_str_list(v)


class OutreachDraftOut(BaseModel):
    id: int
    lead_id: int
    icp_profile_id: Optional[int] = None
    email_subject: str
    email_body: str
    linkedin_message: str
    reason_for_contacting: str
    supporting_evidence_used: list[str] = []
    suggested_cta: str
    model_used: str
    founder_approval_status: str
    approved_by_name: str
    approved_at: Optional[datetime] = None
    auto_send_enabled: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class OutreachDecisionRequest(BaseModel):
    action: Literal["Approve", "Reject", "Edit"]
    email_subject: Optional[str] = None
    email_body: Optional[str] = None
    linkedin_message: Optional[str] = None
    suggested_cta: Optional[str] = None


class WorkflowRunOut(BaseModel):
    id: int
    workflow_uid: str
    lead_id: Optional[int] = None
    icp_profile_id: Optional[int] = None
    current_stage: str
    stages_completed: list[str] = []
    stage_checkpoints: dict[str, Any] = {}
    status: str
    retry_count: int
    error_message: Optional[str] = None
    research_model: str
    decider_model: str
    total_duration_seconds: float
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class TimeMeasurementCreate(BaseModel):
    lead_id: Optional[int] = None
    workflow_uid: str = ""
    task_name: str
    dataset_size: int = Field(ge=1, default=1)
    manual_research_minutes: float = Field(ge=0.0, default=0.0)
    manual_qualification_minutes: float = Field(ge=0.0, default=0.0)
    manual_total_minutes: float = Field(gt=0.0)
    ai_research_minutes: float = Field(ge=0.0, default=0.0)
    ai_qualification_minutes: float = Field(ge=0.0, default=0.0)
    founder_review_minutes: float = Field(ge=0.0, default=0.0)
    correction_minutes: float = Field(ge=0.0, default=0.0)
    provenance_label: Literal["Measured", "User-reported", "Estimated"] = "User-reported"
    notes: str = ""


class TimeMeasurementOut(BaseModel):
    id: int
    user_id: int
    lead_id: Optional[int] = None
    workflow_uid: str
    task_name: str
    dataset_size: int
    manual_research_minutes: float
    manual_qualification_minutes: float
    manual_total_minutes: float
    ai_research_minutes: float
    ai_qualification_minutes: float
    founder_review_minutes: float
    correction_minutes: float
    total_elapsed_minutes: float
    time_saved_minutes: float
    saving_percentage: float
    provenance_label: str
    notes: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DemoRequestCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=255)
    work_email: str = Field(min_length=5, max_length=255)
    company_name: str = Field(default="", max_length=255)
    founder_role: str = Field(default="", max_length=150)
    industry: str = Field(default="", max_length=150)
    product_interest: str = Field(default="", max_length=150)
    startup_stage: str = Field(default="", max_length=150)
    problem_statement: str = Field(default="", max_length=4000)
    privacy_consent: bool
    website_honeypot: str = Field(default="", max_length=255)

    @field_validator("work_email")
    @classmethod
    def validate_email_shape(cls, v: str) -> str:
        val = v.strip()
        if "@" not in val or "." not in val.split("@")[-1]:
            raise ValueError("Please provide a valid work email address.")
        return val

    @field_validator("privacy_consent")
    @classmethod
    def must_consent(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Privacy consent is required before submitting.")
        return v


class DemoRequestOut(BaseModel):
    id: int
    full_name: str
    work_email: str
    company_name: str
    founder_role: str
    industry: str
    product_interest: str
    startup_stage: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
