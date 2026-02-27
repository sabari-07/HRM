from fastapi import APIRouter

from . import (
    activity_logs,
    ai,
    auth,
    candidates,
    career,
    dashboard_mongodb,
    jobs,
    jobs_extended,
    orgs,
    reports,
    setup,
    tasks,
    tasks_extended,
    uploads,
)

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(ai.router)
api_router.include_router(orgs.router)
api_router.include_router(tasks.router)
api_router.include_router(tasks_extended.router)
api_router.include_router(dashboard_mongodb.router)
api_router.include_router(jobs.router)
api_router.include_router(jobs_extended.router)
api_router.include_router(candidates.router)
api_router.include_router(career.router)
api_router.include_router(setup.router)
api_router.include_router(reports.router)
api_router.include_router(activity_logs.router)
api_router.include_router(uploads.router)
