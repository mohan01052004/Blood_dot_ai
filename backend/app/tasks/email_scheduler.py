import logging
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from app.db import SessionLocal
from app.routers.email import process_emails

logger = logging.getLogger(__name__)


def _job_wrapper():
    session = SessionLocal()
    try:
        logger.info("Email scheduler: running job to process emails")
        # call the router processing function with a DB session
        try:
            process_emails(db=session)
        except Exception as e:
            logger.exception("Error while processing emails in scheduled job: %s", e)
    finally:
        session.close()


def start_email_scheduler(interval_seconds: int = 20):
    """Start a background scheduler that runs `_job_wrapper` every `interval_seconds` seconds."""
    scheduler = BackgroundScheduler()
    scheduler.add_job(_job_wrapper, IntervalTrigger(seconds=interval_seconds), id="email_processor_job", replace_existing=True)
    scheduler.start()
    logger.info("Started email scheduler with interval %s seconds", interval_seconds)
    return scheduler


def shutdown_scheduler(scheduler: BackgroundScheduler):
    if scheduler:
        scheduler.shutdown(wait=False)
        logger.info("Email scheduler shut down")
