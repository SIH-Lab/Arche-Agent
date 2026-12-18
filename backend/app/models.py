from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_demo = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    icp_profiles = relationship("ICPProfile", back_populates="owner", cascade="all, delete-orphan")
    leads = relationship("Lead", back_populates="owner", cascade="all, delete-orphan")


class ICPProfile(Base):
    __tablename__ = "icp_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    product_name = Column(String(255), nullable=False)
    product_description = Column(Text, nullable=False)
    target_industry = Column(String(255), nullable=False)
    geography = Column(String(255), nullable=False)
    min_company_size = Column(Integer, default=1)
    max_company_size = Column(Integer, default=100000)
    target_customer_type = Column(String(255), default="")
    relevant_business_problem = Column(Text, default="")
    preferred_characteristics = Column(JSON, default=list)
    exclusion_criteria = Column(JSON, default=list)
    target_decision_maker_roles = Column(JSON, default=list)
    target_buying_signals = Column(JSON, default=list)
    qualification_requirements = Column(JSON, default=list)
    strong_fit_threshold = Column(Integer, default=80)
    potential_fit_threshold = Column(Integer, default=60)
    weak_fit_threshold = Column(Integer, default=40)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    owner = relationship("User", back_populates="icp_profiles")
    criteria = relationship("ICPCriterion", back_populates="icp_profile", cascade="all, delete-orphan")
    leads = relationship("Lead", back_populates="icp_profile")


class ICPCriterion(Base):
    __tablename__ = "icp_criteria"

    id = Column(Integer, primary_key=True, index=True)
    icp_profile_id = Column(Integer, ForeignKey("icp_profiles.id"), nullable=False, index=True)
    criterion_key = Column(String(100), nullable=False)
    label = Column(String(255), nullable=False)
    description = Column(Text, default="")
    weight = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=utcnow)

    icp_profile = relationship("ICPProfile", back_populates="criteria")


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    icp_profile_id = Column(Integer, ForeignKey("icp_profiles.id"), nullable=True, index=True)
    company_name = Column(String(255), nullable=False, index=True)
    website_url = Column(String(500), default="")
    domain = Column(String(255), default="", index=True)
    industry = Column(String(255), default="")
    location = Column(String(255), default="")
    company_size = Column(String(100), default="")
    source_type = Column(String(100), default="manual")  # manual, csv_upload, public_url, public_directory, synthetic_demo
    source_reference = Column(String(500), default="")
    raw_source_text = Column(Text, default="")
    is_synthetic = Column(Boolean, default=False)

    # Strict separation of AI recommendation, evidence status, and founder review status
    workflow_stage = Column(String(50), default="Discovered")  # Discovered, Researched, Qualified, Reviewed, Outreach Ready
    ai_recommendation = Column(String(50), default="Pending")  # Pending, Strong fit, Potential fit, Weak fit, Poor fit
    evidence_verification_status = Column(String(50), default="Pending")  # Pending, Verified, Partially Verified, Unsupported, Conflicting
    founder_review_status = Column(String(50), default="Pending")  # Pending, Approved, Rejected, Challenged, Needs Research

    latest_score = Column(Float, nullable=True)
    evidence_coverage_pct = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    owner = relationship("User", back_populates="leads")
    icp_profile = relationship("ICPProfile", back_populates="leads")
    research_records = relationship("CompanyResearch", back_populates="lead", cascade="all, delete-orphan")
    evidence_records = relationship("EvidenceRecord", back_populates="lead", cascade="all, delete-orphan")
    qualification_results = relationship("QualificationResult", back_populates="lead", cascade="all, delete-orphan")
    founder_reviews = relationship("FounderReview", back_populates="lead", cascade="all, delete-orphan")
    decision_challenges = relationship("DecisionChallenge", back_populates="lead", cascade="all, delete-orphan")
    outreach_drafts = relationship("OutreachDraft", back_populates="lead", cascade="all, delete-orphan")
    workflow_runs = relationship("WorkflowRun", back_populates="lead", cascade="all, delete-orphan")


class CompanyResearch(Base):
    __tablename__ = "company_research"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    company_name = Column(String(255), nullable=False)
    official_website = Column(String(500), default="Not found")
    industry = Column(String(255), default="Not found")
    location = Column(String(255), default="Not found")
    company_size = Column(String(150), default="Not found")
    products_services = Column(JSON, default=list)
    target_customers = Column(Text, default="Not found")
    business_model = Column(Text, default="Not found")
    relevant_business_problems = Column(JSON, default=list)
    potential_use_case = Column(Text, default="Not found")
    buying_signals = Column(JSON, default=list)
    decision_maker_roles = Column(JSON, default=list)
    source_urls = Column(JSON, default=list)
    research_summary = Column(Text, default="")
    research_model_used = Column(String(150), default="")
    research_duration_seconds = Column(Float, default=0.0)
    research_tokens = Column(Integer, default=0)
    is_complete = Column(Boolean, default=True)
    missing_fields = Column(JSON, default=list)
    researched_at = Column(DateTime, default=utcnow)

    lead = relationship("Lead", back_populates="research_records")
    evidence_records = relationship("EvidenceRecord", back_populates="research", cascade="all, delete-orphan")


class EvidenceRecord(Base):
    __tablename__ = "evidence_records"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False, index=True)
    research_id = Column(Integer, ForeignKey("company_research.id"), nullable=True, index=True)
    source_url = Column(String(500), default="")
    source_title = Column(String(255), default="Supplied Source")
    source_type = Column(String(100), default="supplied_text")  # official_website, uploaded_document, csv_import, synthetic_demo
    retrieved_at = Column(DateTime, default=utcnow)
    excerpt = Column(Text, nullable=False)
    exact_quotation = Column(Text, default="")
    claim_referenced = Column(Text, default="")
    evidence_type = Column(String(50), default="direct")  # direct, indirect, contradictory, absent
    verification_status = Column(String(50), default="Unsupported")  # Verified, Unsupported, Conflicting, Outdated
    retrieval_score = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utcnow)

    lead = relationship("Lead", back_populates="evidence_records")
    research = relationship("CompanyResearch", back_populates="evidence_records")


class QualificationResult(Base):
    __tablename__ = "qualification_results"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False, index=True)
    icp_profile_id = Column(Integer, ForeignKey("icp_profiles.id"), nullable=False, index=True)
    version = Column(Integer, default=1)
    decider_provider = Column(String(100), default="openrouter_decisions")
    decider_model = Column(String(150), default="perplexity/pplx-decider-flash-v1.3:free")
    icp_match_decision = Column(String(50), default="Unknown")  # Supported, Partially supported, Unsupported, Unknown
    lead_category = Column(String(100), default="Needs Discovery")
    evidence_sufficiency = Column(String(50), default="Insufficient")  # Sufficient, Insufficient, Conflicting
    final_score = Column(Float, default=0.0)
    fit_classification = Column(String(50), default="Poor fit")  # Strong fit, Potential fit, Weak fit, Poor fit
    evidence_coverage_pct = Column(Float, default=0.0)
    unknown_criteria_count = Column(Integer, default=0)
    contradictions = Column(JSON, default=list)
    missing_information = Column(JSON, default=list)
    ai_rationale = Column(Text, default="")
    recommended_next_action = Column(String(255), default="")
    raw_decider_response = Column(JSON, default=dict)
    prompt_tokens = Column(Integer, default=0)
    completion_tokens = Column(Integer, default=0)
    total_tokens = Column(Integer, default=0)
    duration_seconds = Column(Float, default=0.0)
    is_current = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)

    lead = relationship("Lead", back_populates="qualification_results")
    criteria_scores = relationship("QualificationCriterionScore", back_populates="qualification_result", cascade="all, delete-orphan")


class QualificationCriterionScore(Base):
    __tablename__ = "qualification_criteria_scores"

    id = Column(Integer, primary_key=True, index=True)
    qualification_result_id = Column(Integer, ForeignKey("qualification_results.id"), nullable=False, index=True)
    criterion_key = Column(String(100), nullable=False)
    criterion_label = Column(String(255), nullable=False)
    weight = Column(Integer, nullable=False)
    raw_score = Column(Float, nullable=True)  # None when evidence is Unknown
    weighted_contribution = Column(Float, default=0.0)
    evidence_status = Column(String(50), default="Unknown")  # Supported, Partially supported, Unsupported, Unknown
    supporting_evidence_refs = Column(JSON, default=list)
    missing_info_indicator = Column(Boolean, default=False)
    explanation = Column(Text, default="")
    decider_confidence = Column(Float, nullable=True)

    qualification_result = relationship("QualificationResult", back_populates="criteria_scores")


class FounderReview(Base):
    __tablename__ = "founder_reviews"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    founder_identity = Column(String(255), default="")
    qualification_result_id = Column(Integer, ForeignKey("qualification_results.id"), nullable=True)
    action = Column(String(50), nullable=False)  # Approve, Reject, Challenge, Edit, Request Research, Re-evaluate
    founder_comments = Column(Text, default="")
    edited_fields = Column(JSON, nullable=True)
    previous_review_status = Column(String(50), default="Pending")
    new_review_status = Column(String(50), default="Pending")
    evidence_status_snapshot = Column(String(50), default="Pending")
    review_duration_minutes = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utcnow)

    lead = relationship("Lead", back_populates="founder_reviews")


class DecisionChallenge(Base):
    __tablename__ = "decision_challenges"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    original_qualification_id = Column(Integer, ForeignKey("qualification_results.id"), nullable=False)
    revised_qualification_id = Column(Integer, ForeignKey("qualification_results.id"), nullable=True)
    challenge_reason = Column(Text, nullable=False)
    original_score = Column(Float, default=0.0)
    revised_score = Column(Float, nullable=True)
    original_classification = Column(String(50), default="")
    revised_classification = Column(String(50), default="")
    what_changed = Column(Text, default="")
    status = Column(String(50), default="Completed")
    created_at = Column(DateTime, default=utcnow)
    completed_at = Column(DateTime, nullable=True)

    lead = relationship("Lead", back_populates="decision_challenges")


class WorkflowRun(Base):
    __tablename__ = "workflow_runs"

    id = Column(Integer, primary_key=True, index=True)
    workflow_uid = Column(String(64), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=True, index=True)
    icp_profile_id = Column(Integer, ForeignKey("icp_profiles.id"), nullable=True)
    current_stage = Column(String(100), default="Initialized")
    stages_completed = Column(JSON, default=list)
    stage_checkpoints = Column(JSON, default=dict)
    status = Column(String(50), default="Running")  # Running, Completed, Failed
    retry_count = Column(Integer, default=0)
    error_message = Column(Text, nullable=True)
    research_model = Column(String(150), default="")
    decider_model = Column(String(150), default="")
    total_duration_seconds = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utcnow)
    completed_at = Column(DateTime, nullable=True)

    lead = relationship("Lead", back_populates="workflow_runs")


class OutreachDraft(Base):
    __tablename__ = "outreach_drafts"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    icp_profile_id = Column(Integer, ForeignKey("icp_profiles.id"), nullable=True)
    email_subject = Column(String(500), nullable=False)
    email_body = Column(Text, nullable=False)
    linkedin_message = Column(Text, nullable=False)
    reason_for_contacting = Column(Text, default="")
    supporting_evidence_used = Column(JSON, default=list)
    suggested_cta = Column(Text, default="")
    model_used = Column(String(150), default="")
    founder_approval_status = Column(String(50), default="Pending Approval")  # Pending Approval, Approved, Rejected, Edited
    approved_by_name = Column(String(255), default="")
    approved_at = Column(DateTime, nullable=True)
    auto_send_enabled = Column(Boolean, default=False)  # Permanently False in compliance mode
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    lead = relationship("Lead", back_populates="outreach_drafts")


class TimeMeasurement(Base):
    __tablename__ = "time_measurements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=True, index=True)
    workflow_uid = Column(String(64), default="")
    task_name = Column(String(255), nullable=False)
    dataset_size = Column(Integer, default=1)
    manual_research_minutes = Column(Float, default=0.0)
    manual_qualification_minutes = Column(Float, default=0.0)
    manual_total_minutes = Column(Float, nullable=False)
    ai_research_minutes = Column(Float, default=0.0)
    ai_qualification_minutes = Column(Float, default=0.0)
    founder_review_minutes = Column(Float, default=0.0)
    correction_minutes = Column(Float, default=0.0)
    total_elapsed_minutes = Column(Float, default=0.0)
    time_saved_minutes = Column(Float, default=0.0)
    saving_percentage = Column(Float, default=0.0)
    provenance_label = Column(String(50), default="Estimated")  # Measured, User-reported, Estimated
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    actor = Column(String(255), default="system")
    action_type = Column(String(100), nullable=False)
    entity_type = Column(String(100), nullable=False)
    entity_id = Column(Integer, nullable=True)
    details = Column(JSON, default=dict)
    created_at = Column(DateTime, default=utcnow)


class DemoRequest(Base):
    __tablename__ = "demo_requests"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), nullable=False)
    work_email = Column(String(255), nullable=False, index=True)
    company_name = Column(String(255), default="")
    founder_role = Column(String(150), default="")
    industry = Column(String(150), default="")
    product_interest = Column(String(150), default="")
    startup_stage = Column(String(150), default="")
    problem_statement = Column(Text, default="")
    privacy_consent = Column(Boolean, default=False, nullable=False)
    status = Column(String(50), default="Received")
    created_at = Column(DateTime, default=utcnow)
