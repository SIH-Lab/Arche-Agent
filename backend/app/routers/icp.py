from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import ICPCriterion, ICPProfile, Lead, User
from app.schemas import DEFAULT_ICP_CRITERIA, ICPCreate, ICPOut
from app.services.audit import record_audit_log

router = APIRouter(prefix="/api/icp", tags=["ICP Management"])


@router.post("", response_model=ICPOut, status_code=status.HTTP_201_CREATED)
def create_icp(
    payload: ICPCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    icp = ICPProfile(
        user_id=current_user.id,
        name=payload.name,
        product_name=payload.product_name,
        product_description=payload.product_description,
        target_industry=payload.target_industry,
        geography=payload.geography,
        min_company_size=payload.min_company_size,
        max_company_size=payload.max_company_size,
        target_customer_type=payload.target_customer_type,
        relevant_business_problem=payload.relevant_business_problem,
        preferred_characteristics=payload.preferred_characteristics,
        exclusion_criteria=payload.exclusion_criteria,
        target_decision_maker_roles=payload.target_decision_maker_roles,
        target_buying_signals=payload.target_buying_signals,
        qualification_requirements=payload.qualification_requirements,
        strong_fit_threshold=payload.strong_fit_threshold,
        potential_fit_threshold=payload.potential_fit_threshold,
        weak_fit_threshold=payload.weak_fit_threshold,
        is_active=True,
    )
    db.add(icp)
    db.flush()

    criteria_src = (
        [c.model_dump() for c in payload.criteria]
        if payload.criteria
        else DEFAULT_ICP_CRITERIA
    )
    for c in criteria_src:
        db.add(
            ICPCriterion(
                icp_profile_id=icp.id,
                criterion_key=c["criterion_key"],
                label=c["label"],
                description=c.get("description", ""),
                weight=c["weight"],
            )
        )

    db.commit()
    db.refresh(icp)
    record_audit_log(
        db,
        current_user.id,
        current_user.email,
        "ICP_CREATED",
        "icp_profile",
        icp.id,
        {"name": icp.name, "product_name": icp.product_name},
    )
    return icp


@router.post("/demo-preset", response_model=ICPOut, status_code=status.HTTP_201_CREATED)
def create_synthetic_demo_icp(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create the Section 18 Synthetic Demo ICP: AI admissions & student-engagement platform."""
    preset = ICPCreate(
        name="Private Universities in India (>5,000 Students) [Synthetic Demo]",
        product_name="AdmitPulse AI",
        product_description=(
            "AI-assisted admissions inquiry routing, application completion nudges, and student-support operations platform "
            "designed for multi-campus higher-education admissions teams."
        ),
        target_industry="Higher Education / Private Universities",
        geography="India",
        min_company_size=5000,
        max_company_size=150000,
        target_customer_type="Private and Deemed Universities with centralized admissions & student-support teams",
        relevant_business_problem="High admissions inquiry drop-off, manual counselor follow-ups, and multi-channel student support backlog.",
        preferred_characteristics=[
            "Multi-program undergraduate and postgraduate admissions",
            "Online application portal and digital admissions counseling",
            "Active student support or career services office",
        ],
        exclusion_criteria=[
            "Small single-coaching institutes under 1,000 students",
            "K-12 primary schools",
            "Non-educational software vendors",
        ],
        target_decision_maker_roles=[
            "Director of Admissions",
            "Dean of Student Affairs",
            "Chief Information Officer / Head of EdTech",
            "Vice Chancellor / Registrar",
        ],
        target_buying_signals=[
            "Expanding new academic schools or online degree programs",
            "Hiring admissions counselors or digital marketing leads",
            "Launching scholarship or national entrance admission drives",
        ],
        qualification_requirements=[
            "Explicit student count > 5,000 or verified multi-campus scale",
            "Evidence of admissions or student-support operations",
        ],
    )
    return create_icp(preset, db=db, current_user=current_user)


@router.get("", response_model=list[ICPOut])
def list_icps(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(ICPProfile)
        .filter(ICPProfile.user_id == current_user.id)
        .order_by(ICPProfile.created_at.desc())
        .all()
    )


@router.get("/{icp_id}", response_model=ICPOut)
def get_icp(
    icp_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    icp = (
        db.query(ICPProfile)
        .filter(ICPProfile.id == icp_id, ICPProfile.user_id == current_user.id)
        .first()
    )
    if not icp:
        raise HTTPException(status_code=404, detail="ICP profile not found")
    return icp


@router.put("/{icp_id}", response_model=ICPOut)
def update_icp(
    icp_id: int,
    payload: ICPCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    icp = get_icp(icp_id, db=db, current_user=current_user)
    icp.name = payload.name
    icp.product_name = payload.product_name
    icp.product_description = payload.product_description
    icp.target_industry = payload.target_industry
    icp.geography = payload.geography
    icp.min_company_size = payload.min_company_size
    icp.max_company_size = payload.max_company_size
    icp.target_customer_type = payload.target_customer_type
    icp.relevant_business_problem = payload.relevant_business_problem
    icp.preferred_characteristics = payload.preferred_characteristics
    icp.exclusion_criteria = payload.exclusion_criteria
    icp.target_decision_maker_roles = payload.target_decision_maker_roles
    icp.target_buying_signals = payload.target_buying_signals
    icp.qualification_requirements = payload.qualification_requirements
    icp.strong_fit_threshold = payload.strong_fit_threshold
    icp.potential_fit_threshold = payload.potential_fit_threshold
    icp.weak_fit_threshold = payload.weak_fit_threshold

    if payload.criteria:
        db.query(ICPCriterion).filter(ICPCriterion.icp_profile_id == icp.id).delete()
        for c in payload.criteria:
            db.add(
                ICPCriterion(
                    icp_profile_id=icp.id,
                    criterion_key=c.criterion_key,
                    label=c.label,
                    description=c.description,
                    weight=c.weight,
                )
            )
    db.commit()
    db.refresh(icp)
    record_audit_log(db, current_user.id, current_user.email, "ICP_UPDATED", "icp_profile", icp.id)
    return icp


@router.delete("/{icp_id}")
def delete_icp(
    icp_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    icp = get_icp(icp_id, db=db, current_user=current_user)
    db.query(Lead).filter(Lead.icp_profile_id == icp.id).update({"icp_profile_id": None})
    db.delete(icp)
    db.commit()
    record_audit_log(db, current_user.id, current_user.email, "ICP_DELETED", "icp_profile", icp_id)
    return {"deleted": True, "icp_id": icp_id}
