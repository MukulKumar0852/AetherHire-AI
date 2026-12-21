
import logging


from app.database.db import SessionLocal
from app.models.analytics_event_model import AnalyticsEvent


logger = logging.getLogger(__name__)


def record_analytics_event(
    user_id: int | None,
    event_type: str,
    event_data: dict | None = None
):
    """
    Record an analytics event independently.

    Analytics failures should not interrupt
    the application's existing features.
    """

    db = SessionLocal()

    try:
        event = AnalyticsEvent(
            user_id=user_id,
            event_type=event_type,
            event_data=event_data
        )

        db.add(event)
        db.commit()

    except Exception:
        db.rollback()

        logger.exception(
            "Failed to record analytics event."
        )

    finally:
        db.close()
