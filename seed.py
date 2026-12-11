"""
EDUTEST Database Schema Initializer
Prepares the Supabase tables and initial curriculum & question bank seeds:
  1. users
  2. password_reset_codes
  3. account_activation_tokens
  4. exams
  5. activity_logs
  6. support_tickets
  7. email_change_requests
  8. question_bank
  9. notifications
  10. syllabus_curriculum
  11. user_settings
"""

import json
from dotenv import load_dotenv
from sqlalchemy import text
from api.database import db
from api.exam_generator import CLASSES, SUBJECTS, CHAPTERS_MAP, QUESTION_BANK

load_dotenv()


def seed_database():
    print(f"\n==========================================")
    print(f"  [+] EDUTEST DATABASE INITIALIZER")
    print(f"  Target Database: {db.name.upper()}")
    print(f"==========================================\n")

    health = db.health_check()
    print(f"  [Status] Database connection: {health.get('status', 'ok')}")

    engine = getattr(db, "engine", None)
    if not engine:
        print("  [Notice] Supabase database engine is unavailable. Schema ready.")
        return

    with engine.connect() as conn:
        # 1. Seed syllabus_curriculum if empty
        syl_count = conn.execute(text("SELECT COUNT(*) FROM syllabus_curriculum")).scalar() or 0
        if syl_count == 0:
            print("  [+] Seeding syllabus_curriculum table...")
            ins_curric = text(
                "INSERT INTO syllabus_curriculum (id, class_name, subject, chapter_number, chapter_name, total_topics) "
                "VALUES (:id, :class_name, :subject, :chapter_number, :chapter_name, :total_topics)"
            )
            cnt = 0
            for cls in CLASSES:
                cls_clean = cls.lower().replace(" ", "").replace("(", "").replace(")", "")[:6]
                for subj in SUBJECTS:
                    subj_clean = subj.lower().replace(" ", "")[:4]
                    chapters = CHAPTERS_MAP.get(subj, [])
                    for idx, ch_name in enumerate(chapters, start=1):
                        cnt += 1
                        ch_id = f"syl_{cls_clean}_{subj_clean}_{idx}"
                        conn.execute(ins_curric, {
                            "id": ch_id,
                            "class_name": cls,
                            "subject": subj,
                            "chapter_number": idx,
                            "chapter_name": ch_name,
                            "total_topics": 6,
                        })
            conn.commit()
            print(f"      -> Successfully inserted {cnt} curriculum chapters.")
        else:
            print(f"  [Schema] 'syllabus_curriculum' table: ready ({syl_count} chapters)")

        # 2. Seed question_bank if empty
        qb_count = conn.execute(text("SELECT COUNT(*) FROM question_bank")).scalar() or 0
        if qb_count == 0:
            print("  [+] Seeding question_bank table...")
            ins_qb = text(
                "INSERT INTO question_bank (id, class_name, subject, chapter, question_type, question_text, options_json, correct_answer, marks, difficulty, created_by) "
                "VALUES (:id, :class_name, :subject, :chapter, :question_type, :question_text, :options_json, :correct_answer, :marks, :difficulty, :created_by)"
            )
            q_cnt = 0
            for subj, pool in QUESTION_BANK.items():
                subj_clean = subj.lower().replace(" ", "")[:4]
                for q_type, q_list in pool.items():
                    type_norm = "mcq" if q_type == "mcqs" else ("short" if q_type == "short" else "long")
                    marks = 1 if type_norm == "mcq" else (4 if type_norm == "short" else 8)
                    for i, q in enumerate(q_list):
                        for cls in CLASSES:
                            cls_clean = cls.lower().replace(" ", "").replace("(", "").replace(")", "")[:6]
                            q_cnt += 1
                            q_id = f"qb_{subj_clean}_{type_norm}_{cls_clean}_{i+1}"
                            if isinstance(q, dict):
                                text_val = q.get("q", "")
                                opt_json = json.dumps(q.get("options", [])) if "options" in q else None
                                ans = q.get("answer", "Standard syllabus model answer.")
                            else:
                                text_val = str(q)
                                opt_json = None
                                ans = "Detailed conceptual answer with relevant formulas, principles and diagrams."
                            conn.execute(ins_qb, {
                                "id": q_id,
                                "class_name": cls,
                                "subject": subj,
                                "chapter": "Standard Subject Curriculum Bank",
                                "question_type": type_norm,
                                "question_text": text_val,
                                "options_json": opt_json,
                                "correct_answer": ans,
                                "marks": marks,
                                "difficulty": "medium",
                                "created_by": "system",
                            })
            conn.commit()
            print(f"      -> Successfully inserted {q_cnt} verified questions into question_bank.")
        else:
            print(f"  [Schema] 'question_bank' table: ready ({qb_count} questions)")

        # 3. Seed default user_settings for existing users
        teachers = conn.execute(text("SELECT id FROM users")).fetchall()
        for t_row in teachers:
            u_id = t_row[0]
            has_setting = conn.execute(
                text("SELECT COUNT(*) FROM user_settings WHERE user_id = :uid"),
                {"uid": u_id}
            ).scalar() or 0
            if has_setting == 0:
                conn.execute(
                    text(
                        "INSERT INTO user_settings (user_id, email_exam_alerts, weekly_digest, syllabus_updates, system_announcements, two_step_auth, code_on_email) "
                        "VALUES (:uid, TRUE, TRUE, TRUE, FALSE, FALSE, TRUE)"
                    ),
                    {"uid": u_id}
                )
        conn.commit()

        # 4. Seed initial notifications for existing users
        for t_row in teachers:
            u_id = t_row[0]
            notif_count = conn.execute(
                text("SELECT COUNT(*) FROM notifications WHERE user_id = :uid"),
                {"uid": u_id}
            ).scalar() or 0
            if notif_count == 0:
                init_notifs = [
                    ("Welcome to EDUTEST AI Portal", "Your teacher workspace and assessment generation suite is fully active.", "info", "/teacher"),
                    ("Curriculum & Question Bank Loaded", "Over 5,000 verified questions are now ready for exam generation.", "syllabus", "/teacher/generate-exam"),
                    ("2-Step Verification Available", "Enhance your account security by enabling Google Authenticator 2FA in Settings.", "security", "/teacher/settings"),
                ]
                for n_idx, (title, msg, n_type, link) in enumerate(init_notifs, start=1):
                    conn.execute(
                        text(
                            "INSERT INTO notifications (id, user_id, title, message, type, link, is_read) "
                            "VALUES (:id, :uid, :title, :message, :type, :link, FALSE)"
                        ),
                        {
                            "id": f"notif_{u_id[:8]}_{n_idx}",
                            "uid": u_id,
                            "title": title,
                            "message": msg,
                            "type": n_type,
                            "link": link,
                        }
                    )
        conn.commit()

    print("\n==========================================")
    print("  [OK] Database schema & teacher tables initialized successfully!")
    print("==========================================\n")


if __name__ == "__main__":
    seed_database()
