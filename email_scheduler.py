import sqlite3
import threading
import time

from pathlib import Path
from datetime import datetime

DB_PATH = Path(__file__).resolve().parent / "scheduled_email.db"


def create_scheduled_email_table():

    connection = sqlite3.connect(DB_PATH)

    try:
        cursor = connection.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS scheduled_email_jobs (
                EMAIL_ID INTEGER PRIMARY KEY AUTOINCREMENT,
                USER_ID INTEGER NOT NULL,
                CHAT_ID TEXT,
                ORIGINAL_QUESTION TEXT NOT NULL,
                ORIGINAL_ANSWER TEXT,
                EMAIL_TO TEXT NOT NULL,
                SCHEDULED_AT TEXT NOT NULL,
                STATUS TEXT NOT NULL DEFAULT 'PENDING',
                CREATED_AT TEXT NOT NULL,
                ERROR_MESSAGE TEXT
            )
        """)

        connection.commit()

    finally:
        connection.close()

def save_scheduled_email(user_id: int,chat_id: str,original_question: str,original_answer: str,email_to: str,scheduled_at: str):
    connection = sqlite3.connect(DB_PATH)

    try:
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO scheduled_email_jobs (
                USER_ID,
                CHAT_ID,
                ORIGINAL_QUESTION,
                ORIGINAL_ANSWER,
                EMAIL_TO,
                SCHEDULED_AT,
                STATUS,
                CREATED_AT
            )
            VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?)
        """, (
            user_id,
            chat_id,
            original_question,
            original_answer,
            email_to,
            scheduled_at,
            datetime.now().isoformat()
        ))

        connection.commit()

        return cursor.lastrowid

    finally:
        connection.close()


def claim_due_jobs():

    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row

    try:
        cursor = connection.cursor()

        cursor.execute("""
            SELECT * FROM scheduled_email_jobs
            WHERE STATUS = 'PENDING'
        """)

        jobs = cursor.fetchall()
        current_time = datetime.now().astimezone()
        due_jobs = []

        for job in jobs:
            scheduled_time = datetime.fromisoformat(
                job["SCHEDULED_AT"]
            )

            # Support timestamps without an explicit timezone
            if scheduled_time.tzinfo is None:
                scheduled_time = scheduled_time.astimezone()

            if scheduled_time <= current_time:

                cursor.execute("""
                    UPDATE scheduled_email_jobs
                    SET STATUS = 'PROCESSING'
                    WHERE EMAIL_ID = ?
                    AND STATUS = 'PENDING'
                """, (job["EMAIL_ID"],))

                if cursor.rowcount == 1:
                    due_jobs.append(dict(job))

        connection.commit()

        return due_jobs

    finally:
        connection.close()


def update_job_status(email_id, status, error_message=None):

    connection = sqlite3.connect(DB_PATH)

    try:
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE scheduled_email_jobs
            SET STATUS = ?,
                ERROR_MESSAGE = ?
            WHERE EMAIL_ID = ?
        """, (status, error_message, email_id))

        connection.commit()

    finally:
        connection.close()


# Background scheduler

_scheduler_stop_event = threading.Event()
_scheduler_thread = None


def scheduler_loop(job_handler, check_interval=10):

    while not _scheduler_stop_event.is_set():

        try:
            due_jobs = claim_due_jobs()

            for job in due_jobs:

                try:
                    job_handler(job)

                    update_job_status(
                        job["EMAIL_ID"],
                        "SENT"
                    )

                except Exception as error:

                    update_job_status(
                        job["EMAIL_ID"],
                        "FAILED",
                        str(error)
                    )

        except Exception as error:
            print("Scheduler error:", error)

        _scheduler_stop_event.wait(check_interval)


def start_scheduler(job_handler):

    global _scheduler_thread

    if _scheduler_thread and _scheduler_thread.is_alive():
        return

    _scheduler_stop_event.clear()

    _scheduler_thread = threading.Thread(
        target=scheduler_loop,
        args=(job_handler,),
        daemon=True
    )

    _scheduler_thread.start()

    print("Scheduled email background worker started.")


def stop_scheduler():

    _scheduler_stop_event.set()

    if _scheduler_thread and _scheduler_thread.is_alive():
        _scheduler_thread.join(timeout=15)

    print("Scheduled email background worker stopped.")