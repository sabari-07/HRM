from app.core.database import Base  # noqa: F401

# Import models here so Alembic can discover them via Base.metadata
from .user import (  # noqa: F401
    User,
    Organization,
    OrgMembership,
    EmailVerificationToken,
    PasswordResetToken,
)
from .task import (  # noqa: F401
    Task,
    CalendarEvent,
)
from .job import (  # noqa: F401
    Application,
    Candidate,
    Department,
    Education,
    Industry,
    Job,
    JobTitle,
)
from .setup import (  # noqa: F401
    ApplicationFormQuestion,
    CareerPageSettings,
    EmailTemplate,
    HiringPipeline,
    QuestionBank,
)
from .activity import (  # noqa: F401
    ActivityLog,
    Notification,
)

