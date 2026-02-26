from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class MetricComparison(BaseModel):
    current: int
    previous: int
    percentage_change: float


class DashboardSummary(BaseModel):
    active_jobs: MetricComparison
    new_applications: MetricComparison
    interviews_held: MetricComparison
    offers_provided: MetricComparison
    candidates_hired: MetricComparison


class RecentApplication(BaseModel):
    id: int
    candidate_name: str
    job_title: str
    applied_at: datetime


class TaskSummaryItem(BaseModel):
    id: int
    title: str
    status: str
    due_date: Optional[datetime] = None


class CalendarItem(BaseModel):
    id: int
    title: str
    type: str
    start_datetime: datetime
    end_datetime: datetime

