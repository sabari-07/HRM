from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.models.job import Department, Education, Industry, JobTitle
from app.models.setup import (
    ApplicationFormQuestion,
    CareerPageSettings,
    EmailTemplate,
    HiringPipeline,
)
from app.models.user import OrgMembership, User
from app.schemas.setup import (
    ApplicationFormQuestionCreate,
    ApplicationFormQuestionRead,
    CareerPageSettingsCreate,
    CareerPageSettingsRead,
    EmailTemplateCreate,
    EmailTemplateRead,
    HiringPipelineCreate,
    HiringPipelineRead,
    NamedItemCreate,
    NamedItemRead,
)


router = APIRouter(prefix="/setup", tags=["setup"])


def _ensure_org_membership(db: Session, user_id: int, org_id: int) -> None:
    membership = (
        db.query(OrgMembership)
        .filter(OrgMembership.user_id == user_id, OrgMembership.org_id == org_id)
        .first()
    )
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User is not a member of this organization",
        )


def _create_named_item(model, payload: NamedItemCreate, db: Session) -> NamedItemRead:
    item = model(org_id=payload.org_id, name=payload.name, description=payload.description)
    db.add(item)
    db.commit()
    db.refresh(item)
    return NamedItemRead.from_orm(item)


def _list_named_items(model, org_id: int, db: Session) -> list[NamedItemRead]:
    items = db.query(model).filter(model.org_id == org_id).order_by(model.name.asc()).all()
    return [NamedItemRead.from_orm(i) for i in items]


@router.post("/job-titles", response_model=NamedItemRead)
def create_job_title(
    payload: NamedItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> NamedItemRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)
    return _create_named_item(JobTitle, payload, db)


@router.get("/job-titles", response_model=list[NamedItemRead])
def list_job_titles(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[NamedItemRead]:
    _ensure_org_membership(db, current_user.id, org_id)
    return _list_named_items(JobTitle, org_id, db)


@router.post("/departments", response_model=NamedItemRead)
def create_department(
    payload: NamedItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> NamedItemRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)
    return _create_named_item(Department, payload, db)


@router.get("/departments", response_model=list[NamedItemRead])
def list_departments(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[NamedItemRead]:
    _ensure_org_membership(db, current_user.id, org_id)
    return _list_named_items(Department, org_id, db)


@router.post("/education", response_model=NamedItemRead)
def create_education(
    payload: NamedItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> NamedItemRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)
    return _create_named_item(Education, payload, db)


@router.get("/education", response_model=list[NamedItemRead])
def list_education(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[NamedItemRead]:
    _ensure_org_membership(db, current_user.id, org_id)
    return _list_named_items(Education, org_id, db)


@router.post("/industries", response_model=NamedItemRead)
def create_industry(
    payload: NamedItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> NamedItemRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)
    return _create_named_item(Industry, payload, db)


@router.get("/industries", response_model=list[NamedItemRead])
def list_industries(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[NamedItemRead]:
    _ensure_org_membership(db, current_user.id, org_id)
    return _list_named_items(Industry, org_id, db)


@router.post("/application-form/questions", response_model=ApplicationFormQuestionRead)
def create_application_form_question(
    payload: ApplicationFormQuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ApplicationFormQuestionRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)
    question = ApplicationFormQuestion(
        org_id=payload.org_id,
        question=payload.question,
        type=payload.type,
        options=",".join(payload.options) if payload.options else None,
        group=payload.group,
        enabled=payload.enabled,
        required=payload.required,
    )
    db.add(question)
    db.commit()
    db.refresh(question)
    return ApplicationFormQuestionRead(
        id=question.id,
        org_id=question.org_id,
        question=question.question,
        type=question.type,
        options=question.options.split(",") if question.options else None,
        group=question.group,
        enabled=question.enabled,
        required=question.required,
    )


@router.get("/application-form/questions", response_model=list[ApplicationFormQuestionRead])
def list_application_form_questions(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ApplicationFormQuestionRead]:
    _ensure_org_membership(db, current_user.id, org_id)
    questions = (
        db.query(ApplicationFormQuestion)
        .filter(ApplicationFormQuestion.org_id == org_id)
        .order_by(ApplicationFormQuestion.group.asc(), ApplicationFormQuestion.id.asc())
        .all()
    )
    result: list[ApplicationFormQuestionRead] = []
    for q in questions:
        result.append(
            ApplicationFormQuestionRead(
                id=q.id,
                org_id=q.org_id,
                question=q.question,
                type=q.type,
                options=q.options.split(",") if q.options else None,
                group=q.group,
                enabled=q.enabled,
                required=q.required,
            )
        )
    return result


@router.post("/pipelines", response_model=HiringPipelineRead)
def create_pipeline(
    payload: HiringPipelineCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HiringPipelineRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)
    pipeline = HiringPipeline(
        org_id=payload.org_id,
        name=payload.name,
        config_json=payload.config_json,
    )
    db.add(pipeline)
    db.commit()
    db.refresh(pipeline)
    return HiringPipelineRead.from_orm(pipeline)


@router.get("/pipelines", response_model=list[HiringPipelineRead])
def list_pipelines(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[HiringPipelineRead]:
    _ensure_org_membership(db, current_user.id, org_id)
    pipelines = (
        db.query(HiringPipeline)
        .filter(HiringPipeline.org_id == org_id)
        .order_by(HiringPipeline.name.asc())
        .all()
    )
    return [HiringPipelineRead.from_orm(p) for p in pipelines]


@router.post("/email-templates", response_model=EmailTemplateRead)
def create_email_template(
    payload: EmailTemplateCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> EmailTemplateRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)
    template = EmailTemplate(
        org_id=payload.org_id,
        name=payload.name,
        action_type=payload.action_type,
        content=payload.content,
        active=payload.active,
    )
    db.add(template)
    db.commit()
    db.refresh(template)
    return EmailTemplateRead.from_orm(template)


@router.get("/email-templates", response_model=list[EmailTemplateRead])
def list_email_templates(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[EmailTemplateRead]:
    _ensure_org_membership(db, current_user.id, org_id)
    templates = (
        db.query(EmailTemplate)
        .filter(EmailTemplate.org_id == org_id)
        .order_by(EmailTemplate.name.asc())
        .all()
    )
    return [EmailTemplateRead.from_orm(t) for t in templates]


@router.post("/career-page", response_model=CareerPageSettingsRead)
def upsert_career_page_settings(
    payload: CareerPageSettingsCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CareerPageSettingsRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)
    settings = (
        db.query(CareerPageSettings)
        .filter(CareerPageSettings.org_id == payload.org_id)
        .first()
    )
    if settings is None:
        settings = CareerPageSettings(
            org_id=payload.org_id,
            site_banner_url=payload.site_banner_url,
            title=payload.title,
            description=payload.description,
            primary_color=payload.primary_color,
        )
        db.add(settings)
    else:
        settings.site_banner_url = payload.site_banner_url
        settings.title = payload.title
        settings.description = payload.description
        settings.primary_color = payload.primary_color
        db.add(settings)

    db.commit()
    db.refresh(settings)
    return CareerPageSettingsRead.from_orm(settings)


@router.get("/career-page", response_model=CareerPageSettingsRead | None)
def get_career_page_settings(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CareerPageSettingsRead | None:
    _ensure_org_membership(db, current_user.id, org_id)
    settings = (
        db.query(CareerPageSettings)
        .filter(CareerPageSettings.org_id == org_id)
        .first()
    )
    if settings is None:
        return None
    return CareerPageSettingsRead.from_orm(settings)

