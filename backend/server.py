"""Markaz Al Salam Academy CMS — Backend API
Mock data service backed by MongoDB seeded on startup.
"""
from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Any, Dict
from datetime import datetime, timezone, timedelta
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Markaz Al Salam Academy API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(name)s: %(message)s')
logger = logging.getLogger(__name__)


# ====== Sample data (seeded into MongoDB on startup) ======
COMMUNITIES_SEED = [
    {
        "id": "c-new-muslims",
        "name": "New Muslims",
        "name_ar": "المسلمون الجدد",
        "language": "English",
        "gender": "Mixed",
        "icon": "mosque",
        "color": "green",
        "teachers_count": 12,
        "courses_count": 28,
        "description": "Anyone who is a new Muslim.",
        "approval_required": False,
        "invite_link": "https://markazalsalam.academy/join/newmuslims",
        "banner": "/img/community-green.jpg",
    },
    {
        "id": "c-hindi-urdu",
        "name": "Hindi Urdu",
        "name_ar": "الهندية الأردية",
        "language": "Hindi / Urdu",
        "gender": "Mixed",
        "icon": "language",
        "color": "pink",
        "teachers_count": 8,
        "courses_count": 16,
        "description": "Hindi/Urdu speaking community.",
        "approval_required": True,
        "invite_link": "https://markazalsalam.academy/join/hindi-urdu",
    },
    {
        "id": "c-women",
        "name": "Women",
        "name_ar": "النساء",
        "language": "English",
        "gender": "Women Only",
        "icon": "users",
        "color": "blue",
        "teachers_count": 15,
        "courses_count": 22,
        "description": "Women only learning community.",
        "approval_required": True,
        "invite_link": "https://markazalsalam.academy/join/women",
    },
    {
        "id": "c-student-knowledge",
        "name": "Student of Knowledge",
        "name_ar": "طالب علم",
        "language": "English",
        "gender": "Mixed",
        "icon": "book",
        "color": "orange",
        "teachers_count": 18,
        "courses_count": 35,
        "description": "Advanced students seeking deeper knowledge.",
        "approval_required": True,
        "invite_link": "https://markazalsalam.academy/join/sok",
    },
]

COURSES_SEED = [
    {"id": "co-seerah", "community_id": "c-new-muslims", "name": "Seerah of the Prophet ﷺ", "description": "Learn about the life and character of our beloved Prophet ﷺ.", "color": "green", "status": "Published", "icon": "book-open", "teacher_id": "t-aisha", "chapters_count": 12, "lessons_count": 42, "students_count": 128, "pass_mark": 70, "order": 1},
    {"id": "co-aqeedah", "community_id": "c-new-muslims", "name": "Aqeedah Fundamentals", "description": "Build a strong foundation in Islamic belief.", "color": "pink", "status": "Published", "icon": "hand-holding-heart", "teacher_id": "t-omar", "chapters_count": 9, "lessons_count": 36, "students_count": 96, "pass_mark": 70, "order": 2},
    {"id": "co-duas", "community_id": "c-new-muslims", "name": "Daily Duas", "description": "Essential duas for everyday life with meanings.", "color": "blue", "status": "Draft", "icon": "mosque", "teacher_id": "t-fatima", "chapters_count": 10, "lessons_count": 28, "students_count": 210, "pass_mark": 60, "order": 3},
    {"id": "co-fiqh", "community_id": "c-new-muslims", "name": "Fiqh of Worship", "description": "Understand the rulings of worship in Islam.", "color": "orange", "status": "Published", "icon": "fan", "teacher_id": "t-bilal", "chapters_count": 14, "lessons_count": 50, "students_count": 142, "pass_mark": 70, "order": 4},
    {"id": "co-manners", "community_id": "c-new-muslims", "name": "Islamic Manners", "description": "Adab and akhlaq for daily life.", "color": "green", "status": "Review", "icon": "smile", "teacher_id": "t-sara", "chapters_count": 8, "lessons_count": 24, "students_count": 84, "pass_mark": 60, "order": 5},
    {"id": "co-prayer-basics", "community_id": "c-new-muslims", "name": "Prayer Basics", "description": "A beginner-friendly course to learn the essentials of Salah step by step.", "color": "green", "status": "Published", "icon": "praying-hands", "teacher_id": "t-aisha", "chapters_count": 3, "lessons_count": 27, "students_count": 312, "pass_mark": 70, "order": 6},
    {"id": "co-quran-basics", "community_id": "c-women", "name": "Quran Basics", "description": "Learn to read and understand the Quran.", "color": "pink", "status": "Published", "icon": "book", "teacher_id": "t-mariam", "chapters_count": 12, "lessons_count": 40, "students_count": 156, "pass_mark": 70, "order": 1},
    {"id": "co-tajweed", "community_id": "c-student-knowledge", "name": "Tajweed Fundamentals", "description": "Master the rules of Quran recitation.", "color": "teal", "status": "Published", "icon": "music", "teacher_id": "t-yusuf", "chapters_count": 10, "lessons_count": 32, "students_count": 88, "pass_mark": 75, "order": 1},
]

CHAPTERS_SEED = [
    {"id": "ch-prayer-1", "course_id": "co-prayer-basics", "name": "Before Prayer", "description": "Understanding the importance of Salah and preparing for it.", "color": "green", "order": 1, "status": "Published", "lessons_count": 4, "test_attached": True, "test_id": "test-prayer-1"},
    {"id": "ch-wudu", "course_id": "co-prayer-basics", "name": "Wudu", "description": "Step-by-step guide to performing Wudu correctly.", "color": "pink", "order": 2, "status": "Published", "lessons_count": 6, "test_attached": True, "test_id": "test-wudu"},
    {"id": "ch-prayer-3", "course_id": "co-prayer-basics", "name": "The Prayer", "description": "Learn how to perform Salah properly.", "color": "blue", "order": 3, "status": "Draft", "lessons_count": 8, "test_attached": False},
    {"id": "ch-daily-practice", "course_id": "co-prayer-basics", "name": "Daily Practice", "description": "Make Salah a consistent and meaningful habit.", "color": "orange", "order": 4, "status": "Published", "lessons_count": 5, "test_attached": True, "test_id": "test-prayer-final"},
]

LESSONS_SEED = [
    {"id": "l-1", "chapter_id": "ch-wudu", "name": "Introduction to Wudu", "type": "Video", "order": 1, "duration": "04:32", "status": "Published", "youtube": "https://youtu.be/abc123", "description": "Welcome to wudu."},
    {"id": "l-2", "chapter_id": "ch-wudu", "name": "Intention (Niyyah)", "type": "Text", "order": 2, "duration": "02:15", "status": "Published", "description": "Importance of intention."},
    {"id": "l-3", "chapter_id": "ch-wudu", "name": "Conditions of Wudu", "type": "PDF", "order": 3, "duration": None, "status": "Published"},
    {"id": "l-4", "chapter_id": "ch-wudu", "name": "Washing the Hands", "type": "Video", "order": 4, "duration": "03:18", "status": "Published", "youtube": "https://youtu.be/abc123Example", "description": "Learn the correct way to wash the hands during Wudu with intention and Sunnah."},
    {"id": "l-5", "chapter_id": "ch-wudu", "name": "Rinsing the Mouth", "type": "Video", "order": 5, "duration": "02:45", "status": "Published"},
    {"id": "l-6", "chapter_id": "ch-wudu", "name": "Washing the Face", "type": "Video", "order": 6, "duration": "03:02", "status": "Published"},
]

STUDENTS_SEED = [
    {"id": "s-amina", "name": "Amina Khan", "email": "amina.khan@example.com", "phone": "+971 50 123 4567", "country": "United Arab Emirates", "language": "English", "gender": "Female", "dob": "Jan 12, 2008", "parent": "Shabana Khan", "community_id": "c-new-muslims", "course_id": "co-prayer-basics", "progress": 65, "status": "Active", "last_active": "Today, 9:35 AM", "joined": "Apr 10, 2024", "access_code": "ABCD-1234", "code_type": "Permanent", "code_expires": None, "avatar_color": "pink", "initials": "AK"},
    {"id": "s-aisha", "name": "Aisha Ahmad", "email": "aisha.ahmad@example.com", "phone": "+971 50 555 1234", "country": "UAE", "language": "English", "gender": "Female", "community_id": "c-new-muslims", "course_id": "co-prayer-basics", "progress": 65, "status": "Active", "last_active": "Today, 10:15 AM", "joined": "Apr 12, 2024", "access_code": None, "avatar_color": "green", "initials": "AA"},
    {"id": "s-muhammad", "name": "Muhammad Usman", "email": "m.usman@example.com", "phone": "+92 300 111 2222", "country": "Pakistan", "language": "Urdu", "gender": "Male", "community_id": "c-hindi-urdu", "course_id": "co-seerah", "progress": 40, "status": "Active", "last_active": "Yesterday, 8:45 PM", "joined": "Mar 22, 2024", "access_code": None, "avatar_color": "orange", "initials": "MU"},
    {"id": "s-fatima", "name": "Fatima Khan", "email": "fatima.khan@example.com", "phone": "+1 555 333 4444", "country": "USA", "language": "English", "gender": "Female", "community_id": "c-women", "course_id": "co-quran-basics", "progress": 90, "status": "Active", "last_active": "Today, 9:00 AM", "joined": "Feb 5, 2024", "access_code": None, "avatar_color": "blue", "initials": "FK"},
    {"id": "s-zain", "name": "Zain Ali", "email": "zain.ali@example.com", "phone": "+92 301 444 5555", "country": "Pakistan", "language": "English", "gender": "Male", "community_id": "c-new-muslims", "course_id": "co-prayer-basics", "progress": 25, "status": "Inactive", "last_active": "7 days ago", "joined": "Mar 1, 2024", "access_code": "ABCD-1234", "code_type": "Temporary", "avatar_color": "orange", "initials": "ZA"},
    {"id": "s-sara", "name": "Sara Rahman", "email": "sara.rahman@example.com", "phone": "+92 302 112 2334", "country": "Pakistan", "language": "English", "gender": "Female", "community_id": "c-women", "course_id": "co-aqeedah", "progress": 75, "status": "Active", "last_active": "2 days ago", "joined": "Feb 15, 2024", "access_code": None, "avatar_color": "pink", "initials": "SR"},
    {"id": "s-imran", "name": "Imran Malik", "email": "imran.malik@example.com", "phone": "+92 303 555 6666", "country": "Pakistan", "language": "English", "gender": "Male", "community_id": "c-student-knowledge", "course_id": "co-tajweed", "progress": 10, "status": "Inactive", "last_active": "14 days ago", "joined": "Jan 20, 2024", "access_code": "WXYZ-5678", "code_type": "Temporary", "avatar_color": "teal", "initials": "IM"},
    {"id": "s-yusuf-m", "name": "Yusuf Malik", "email": "yusuf.malik@example.com", "phone": "+92 301 765 4321", "country": "Pakistan", "language": "English", "gender": "Male", "community_id": "c-new-muslims", "course_id": "co-prayer-basics", "progress": 50, "status": "Active", "last_active": "Today, 9:15 AM", "joined": "Mar 10, 2024", "avatar_color": "blue", "initials": "YM"},
    {"id": "s-hassan", "name": "Hassan Ahmed", "email": "hassan.ahmed@example.com", "phone": "+92 310 998 8776", "country": "Pakistan", "language": "English", "gender": "Male", "community_id": "c-new-muslims", "course_id": "co-prayer-basics", "progress": 30, "status": "Active", "last_active": "1 day ago", "joined": "Feb 28, 2024", "avatar_color": "pink", "initials": "HA"},
    {"id": "s-fatima-ali", "name": "Fatima Ali", "email": "fatima.ali@example.com", "phone": "+92 305 667 7889", "country": "Pakistan", "language": "English", "gender": "Female", "community_id": "c-new-muslims", "course_id": "co-prayer-basics", "progress": 80, "status": "Active", "last_active": "Yesterday", "joined": "Jan 30, 2024", "avatar_color": "pink", "initials": "FA"},
]

TEACHERS_SEED = [
    {"id": "t-aisha", "name": "Aisha Khan", "email": "aisha@markazalsalam.com", "phone": "+971 50 111 2222", "permission": "Teacher", "status": "Active", "since": "Apr 1, 2024", "avatar_color": "pink", "initials": "AK", "communities": ["c-new-muslims"], "courses": ["co-prayer-basics", "co-seerah"], "lessons_created": 42, "students_taught": 312, "live_classes": 18},
    {"id": "t-ahmad", "name": "Ustadh Ahmad", "email": "ahmad@markazalsalam.com", "phone": "+971 50 123 4567", "permission": "Teacher", "status": "Active", "since": "May 10, 2024", "avatar_color": "green", "initials": "UA", "communities": ["c-new-muslims"], "courses": ["co-prayer-basics", "co-seerah"], "lessons_created": 36, "students_taught": 245, "live_classes": 12},
    {"id": "t-mariam", "name": "Ustadha Mariam", "email": "mariam@markazalsalam.com", "phone": "+971 50 987 6543", "permission": "Teacher", "status": "Active", "since": "Apr 2, 2024", "avatar_color": "pink", "initials": "UM", "communities": ["c-women"], "courses": ["co-quran-basics", "co-aqeedah"], "lessons_created": 28, "students_taught": 198, "live_classes": 16},
    {"id": "t-yusuf", "name": "Sheikh Yusuf", "email": "yusuf@markazalsalam.com", "phone": "+971 55 246 8101", "permission": "Lead Teacher", "status": "Active", "since": "Feb 12, 2024", "avatar_color": "teal", "initials": "SY", "communities": ["c-student-knowledge"], "courses": ["co-aqeedah", "co-tajweed"], "lessons_created": 64, "students_taught": 412, "live_classes": 28},
    {"id": "t-omar", "name": "Omar Ali", "email": "omar@markazalsalam.com", "phone": "+92 300 111 2222", "permission": "Teacher", "status": "Active", "since": "Mar 1, 2024", "avatar_color": "blue", "initials": "OA", "communities": ["c-new-muslims"], "courses": ["co-aqeedah"], "lessons_created": 24, "students_taught": 96, "live_classes": 8},
    {"id": "t-fatima", "name": "Fatima Noor", "email": "fatima@markazalsalam.com", "phone": "+92 301 222 3333", "permission": "Teacher", "status": "Active", "since": "Mar 15, 2024", "avatar_color": "pink", "initials": "FN", "communities": ["c-new-muslims"], "courses": ["co-duas"], "lessons_created": 18, "students_taught": 210, "live_classes": 6},
    {"id": "t-bilal", "name": "Bilal Ahmed", "email": "bilal@markazalsalam.com", "phone": "+92 302 333 4444", "permission": "Teacher", "status": "Active", "since": "Mar 22, 2024", "avatar_color": "orange", "initials": "BA", "communities": ["c-new-muslims"], "courses": ["co-fiqh"], "lessons_created": 50, "students_taught": 142, "live_classes": 10},
    {"id": "t-sara", "name": "Sara Rahman", "email": "sara@markazalsalam.com", "phone": "+92 303 444 5555", "permission": "Teacher", "status": "Active", "since": "Apr 10, 2024", "avatar_color": "blue", "initials": "SR", "communities": ["c-new-muslims"], "courses": ["co-manners"], "lessons_created": 24, "students_taught": 84, "live_classes": 4},
]

INVITES_SEED = [
    {"id": "inv-1", "type": "student", "target_type": "community", "community_id": "c-new-muslims", "course_id": None, "expires": "May 31, 2024", "days_left": 20, "uses": 25, "max_uses": 100, "status": "Active"},
    {"id": "inv-2", "type": "student", "target_type": "course", "community_id": "c-new-muslims", "course_id": "co-prayer-basics", "expires": "Jun 15, 2024", "days_left": 35, "uses": 12, "max_uses": 50, "status": "Active"},
    {"id": "inv-3", "type": "student", "target_type": "community", "community_id": "c-women", "course_id": None, "expires": "May 20, 2024", "days_left": 9, "uses": 48, "max_uses": 100, "status": "Active"},
    {"id": "inv-4", "type": "student", "target_type": "course", "community_id": "c-women", "course_id": "co-quran-basics", "expires": "Apr 30, 2024", "days_left": -10, "uses": 50, "max_uses": 50, "status": "Expired"},
    {"id": "inv-5", "type": "student", "target_type": "community", "community_id": "c-student-knowledge", "course_id": None, "expires": "Jun 30, 2024", "days_left": 50, "uses": 5, "max_uses": 100, "status": "Active"},
    {"id": "inv-t1", "type": "teacher", "target_type": "community", "community_id": "c-new-muslims", "expires": "Jun 10, 2024", "days_left": 30, "uses": 3, "max_uses": 10, "status": "Active"},
    {"id": "inv-t2", "type": "teacher", "target_type": "course", "community_id": "c-women", "course_id": "co-quran-basics", "expires": "May 28, 2024", "days_left": 17, "uses": 1, "max_uses": 5, "status": "Active"},
]

LIVE_CLASSES_SEED = [
    {"id": "lc-1", "title": "The Virtues of Patience", "teacher_id": "t-ahmad", "community_id": "c-new-muslims", "course_id": "co-aqeedah", "chapter_id": None, "date": "Tue, May 21, 2024", "start": "7:00 PM", "end": "8:00 PM", "tz": "GST", "platform": "Zoom", "meeting_link": "https://zoom.us/j/12345", "status": "Scheduled", "color": "orange", "description": "Faith Foundations - Chapter 2: Iman"},
    {"id": "lc-2", "title": "Quran Recitation Practice", "teacher_id": "t-mariam", "community_id": "c-women", "course_id": "co-quran-basics", "chapter_id": None, "date": "Thu, May 23, 2024", "start": "6:30 PM", "end": "7:15 PM", "tz": "GST", "platform": "Zoom", "meeting_link": "https://zoom.us/j/67890", "status": "Scheduled", "color": "teal", "description": "Quran Basics - Chapter 4: Surah Al-Kawthar"},
    {"id": "lc-3", "title": "Tafseer of Surah Al-Fatiha", "teacher_id": "t-yusuf", "community_id": "c-student-knowledge", "course_id": "co-tajweed", "chapter_id": None, "date": "Today", "start": "7:05 PM", "end": "8:00 PM", "tz": "GST", "platform": "Zoom", "meeting_link": "https://zoom.us/j/11111", "status": "Live", "color": "green", "description": "Tafseer Basics - Chapter 1: Al-Fatiha"},
    {"id": "lc-4", "title": "Understanding Tawheed", "teacher_id": "t-ahmad", "community_id": "c-new-muslims", "course_id": "co-aqeedah", "chapter_id": None, "date": "Sun, May 19, 2024", "start": "7:00 PM", "end": "8:00 PM", "tz": "GST", "platform": "Zoom", "meeting_link": "https://zoom.us/j/22222", "status": "Completed", "recording_available": True, "color": "purple", "description": "Faith Foundations - Chapter 1: Tawheed"},
    {"id": "lc-5", "title": "Quran Memorization Tips", "teacher_id": "t-mariam", "community_id": "c-women", "course_id": "co-quran-basics", "chapter_id": None, "date": "Sat, May 18, 2024", "start": "6:30 PM", "end": "7:15 PM", "tz": "GST", "platform": "Zoom", "meeting_link": "https://zoom.us/j/33333", "status": "Completed", "recording_available": True, "color": "orange", "description": "Quran Basics - Chapter 3: Daily Practice"},
    {"id": "lc-weekly", "title": "Weekly Prayer Practice", "teacher_id": "t-ahmad", "community_id": "c-new-muslims", "course_id": "co-prayer-basics", "chapter_id": "ch-prayer-3", "date": "Tue, May 21, 2024", "start": "07:00 PM", "end": "08:00 PM", "tz": "PKT", "platform": "Zoom", "meeting_link": "https://zoom.us/j/12345", "status": "Scheduled", "color": "pink", "description": "A weekly live session to practice and improve our prayers together."},
]

TESTS_SEED = [
    {"id": "test-prayer-1", "name": "Prayer Check", "description": "Quick check on the steps and essentials of salah.", "attach_target": "Lesson: The Prayer", "course": "Prayer Basics", "community": "New Muslims", "grading_type": "Auto-graded", "status": "Published", "pass_mark": 70, "created": "May 10, 2024", "questions_count": 12, "color": "pink"},
    {"id": "test-wudu", "name": "Wudu Quiz", "description": "Understanding the steps and conditions of wudu.", "attach_target": "Chapter: Wudu", "course": "Prayer Basics", "community": "New Muslims", "grading_type": "Manual", "status": "Published", "pass_mark": 80, "created": "Apr 28, 2024", "questions_count": 15, "color": "blue"},
    {"id": "test-basics", "name": "Basics Reflection", "description": "Short reflection on what you learnt in this chapter.", "attach_target": "Chapter: Before Prayer", "course": "Prayer Basics", "community": "New Muslims", "grading_type": "Auto-graded", "status": "Draft", "pass_mark": 60, "created": "May 18, 2024", "questions_count": 5, "color": "green"},
]

TEST_QUESTIONS = {
    "test-wudu": [
        {"id": "q1", "type": "Multiple Choice", "text": "What is the first step before making wudu?", "points": 2, "required": True, "options": [
            {"id": "a", "text": "Make the intention (Niyyah)", "correct": True},
            {"id": "b", "text": "Wash the face"},
            {"id": "c", "text": "Wash the hands"},
            {"id": "d", "text": "Wash the feet"},
        ]},
        {"id": "q2", "type": "Short Answer", "text": "List the three things that break wudu.", "points": 3, "required": True, "expected": "Using the toilet, passing wind, deep sleep, touching private parts, loss of consciousness."},
        {"id": "q3", "type": "Matching", "text": "Match the pillars of wudu with the correct action.", "points": 2, "required": True},
    ]
}

SUBMISSIONS_SEED = [
    {"id": "sub-1", "student_id": "s-amina", "test_id": "test-wudu", "status": "Pending Manual Grading", "submitted": "Today, 10:35 AM", "ago": "1 hour ago", "grading_type": "Manual", "attached_text": "Prayer Basics • Ch. 2 Wudu",
     "answers": [
        {"question_id": "q1", "student_answer": "Make the intention (Niyyah)", "awarded": 2, "max": 2, "result": "Correct"},
        {"question_id": "q2", "student_answer": "Using the toilet, deep sleep, and eating.", "awarded": 2, "max": 3, "result": "Partial"},
        {"question_id": "q3", "student_answer": "Partial match", "awarded": 1, "max": 2, "result": "Partial"},
     ],
     "total": 5, "max_total": 7, "percentage": 71, "retakes_remaining": 2,
    },
    {"id": "sub-2", "student_id": "s-yusuf-m", "test_id": "test-prayer-1", "status": "Pending", "submitted": "Today, 9:15 AM", "ago": "2 hours ago", "grading_type": "Manual", "attached_text": "Prayer Basics • Ch. 3 The Prayer"},
    {"id": "sub-3", "student_id": "s-sara", "test_id": "test-prayer-1", "status": "Overdue", "submitted": "Yesterday, 11:40 PM", "ago": "12 hours ago", "grading_type": "Manual", "attached_text": "Prayer Basics • Ch. 4 Daily Practice"},
    {"id": "sub-4", "student_id": "s-fatima-ali", "test_id": "test-wudu", "status": "Pending", "submitted": "Yesterday, 8:05 PM", "ago": "15 hours ago", "grading_type": "Auto-graded", "attached_text": "Prayer Basics • Ch. 2 Wudu"},
    {"id": "sub-5", "student_id": "s-hassan", "test_id": "test-prayer-1", "status": "Overdue", "submitted": "May 12, 7:10 PM", "ago": "1 day ago", "grading_type": "Manual", "attached_text": "Prayer Basics • Ch. 3 The Prayer"},
]

MEDIA_SEED = [
    {"id": "m-1", "name": "New Muslims Community Banner", "type": "Image", "format": "JPG", "size": "1.2 MB", "uploaded": "May 5, 2024", "dimensions": "1920 × 720", "thumb": "https://images.unsplash.com/photo-1564769625392-651b2c244c34?w=400"},
    {"id": "m-2", "name": "Prayer Basics Course Card", "type": "Image", "format": "JPG", "size": "842 KB", "uploaded": "Apr 28, 2024", "dimensions": "1200 × 800", "thumb": "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=400"},
    {"id": "m-3", "name": "How to Perform Wudu", "type": "Video", "format": "MP4", "size": "28.4 MB", "uploaded": "Apr 20, 2024", "duration": "03:18", "thumb": "https://images.unsplash.com/photo-1591631025689-b22f95ab53b6?w=400"},
    {"id": "m-4", "name": "Wudu Step by Step Guide", "type": "PDF", "format": "PDF", "size": "1.8 MB", "uploaded": "Apr 18, 2024"},
    {"id": "m-5", "name": "Mosque Interior", "type": "Image", "format": "JPG", "size": "1.1 MB", "uploaded": "Apr 10, 2024", "thumb": "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=400"},
    {"id": "m-6", "name": "The Prayer (Salah)", "type": "Video", "format": "MP4", "size": "35.6 MB", "uploaded": "Apr 8, 2024", "duration": "04:27", "thumb": "https://images.unsplash.com/photo-1591631025689-b22f95ab53b6?w=400"},
    {"id": "m-7", "name": "Dua After Wudu", "type": "Audio", "format": "MP3", "size": "5.3 MB", "uploaded": "Apr 5, 2024", "duration": "05:12"},
    {"id": "m-8", "name": "Prayer Quick Reference", "type": "PDF", "format": "PDF", "size": "1.2 MB", "uploaded": "Mar 30, 2024"},
]

OVERVIEW_STATS = {
    "total_students": 1248, "students_this_week": 86,
    "active_courses": 24, "courses_this_week": 2,
    "pending_grading": 56,
    "upcoming_classes": 8,
    "completion_pct": 68,
    "progress_chart": [
        {"day": "Mon", "value": 12}, {"day": "Tue", "value": 19}, {"day": "Wed", "value": 24},
        {"day": "Thu", "value": 18}, {"day": "Fri", "value": 31}, {"day": "Sat", "value": 27}, {"day": "Sun", "value": 35},
    ],
    "completion_segments": [
        {"name": "Completed", "value": 68, "color": "#54643B"},
        {"name": "In Progress", "value": 22, "color": "#E63B6A"},
        {"name": "Not Started", "value": 10, "color": "#DCEEF8"},
    ],
    "recent_failures": [
        {"id": "f1", "title": "Login failed", "when": "May 18, 2025 • 9:21 AM"},
        {"id": "f2", "title": "Lesson update failed", "when": "May 17, 2025 • 4:33 PM"},
        {"id": "f3", "title": "Live class ended unexpectedly", "when": "May 16, 2025 • 7:12 PM"},
    ],
    "recent_activity": [
        {"id": "a1", "icon": "book", "color": "green", "text": "Course \"Seerah Foundations\" was published", "by": "Aisha Khan", "when": "2h ago"},
        {"id": "a2", "icon": "user-plus", "color": "blue", "text": "Student Omar Ali was invited", "by": "Markaz Admin", "when": "5h ago"},
        {"id": "a3", "icon": "clipboard", "color": "pink", "text": "22 tests were graded", "by": "Fatima Noor", "when": "1d ago"},
    ],
}

SETTINGS_SEED = {
    "academy_defaults": {
        "new_student_approval": True,
        "auto_enroll": True,
        "teacher_approval": True,
        "lesson_preview": False,
    },
    "language": {"primary": "English", "direction": "LTR", "dates_format": "English (United States)"},
    "roles": {"new_student_role": "Student", "new_teacher_role": "Teacher", "teacher_default_perm": "Standard Teacher"},
    "integrations": [
        {"name": "Sentry", "status": "Connected", "desc": "Error monitoring active"},
        {"name": "WhatsApp", "status": "Connected", "desc": "Alerts and messages enabled"},
        {"name": "YouTube", "status": "Connected", "desc": "Video embedding active"},
        {"name": "Dropbox", "status": "Connected", "desc": "Media storage active"},
    ],
    "recent_failures": [
        {"id": "rf1", "issue": "WhatsApp message delivery failed", "desc": "Failed to send message to user", "env": "Production", "when": "Today, 10:32 AM"},
        {"id": "rf2", "issue": "YouTube video not available", "desc": "Video ID not found or removed", "env": "Production", "when": "Yesterday, 6:15 PM"},
        {"id": "rf3", "issue": "Dropbox upload timeout", "desc": "File upload took longer than expected", "env": "Production", "when": "Yesterday, 2:41 PM"},
    ],
    "last_saved": "Today, 10:35 AM",
}


def _scrub(d: dict) -> dict:
    d = dict(d)
    d.pop('_id', None)
    return d


@app.on_event("startup")
async def seed_db():
    pairs = [
        ("communities", COMMUNITIES_SEED),
        ("courses", COURSES_SEED),
        ("chapters", CHAPTERS_SEED),
        ("lessons", LESSONS_SEED),
        ("students", STUDENTS_SEED),
        ("teachers", TEACHERS_SEED),
        ("invites", INVITES_SEED),
        ("live_classes", LIVE_CLASSES_SEED),
        ("tests", TESTS_SEED),
        ("submissions", SUBMISSIONS_SEED),
        ("media", MEDIA_SEED),
    ]
    for coll_name, docs in pairs:
        coll = db[coll_name]
        await coll.delete_many({})
        if docs:
            await coll.insert_many([dict(d) for d in docs])
    # singletons
    await db.singletons.delete_many({})
    await db.singletons.insert_one({"key": "overview", "data": OVERVIEW_STATS})
    await db.singletons.insert_one({"key": "settings", "data": SETTINGS_SEED})
    await db.singletons.insert_one({"key": "test_questions", "data": TEST_QUESTIONS})
    logger.info("Seed complete")


# ====== Endpoints ======
@api_router.get("/")
async def root():
    return {"message": "Markaz Al Salam Academy API"}


@api_router.get("/communities")
async def list_communities():
    docs = await db.communities.find({}, {"_id": 0}).to_list(100)
    return docs


@api_router.get("/communities/{community_id}")
async def get_community(community_id: str):
    doc = await db.communities.find_one({"id": community_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Community not found")
    # attach courses + teachers
    courses = await db.courses.find({"community_id": community_id}, {"_id": 0}).to_list(100)
    teacher_ids = list({c.get("teacher_id") for c in courses if c.get("teacher_id")})
    teachers = await db.teachers.find({"id": {"$in": teacher_ids}}, {"_id": 0}).to_list(100)
    return {**doc, "courses": courses, "teachers": teachers}


@api_router.get("/courses")
async def list_courses(community_id: Optional[str] = Query(None)):
    q = {"community_id": community_id} if community_id else {}
    docs = await db.courses.find(q, {"_id": 0}).to_list(200)
    # enrich with teacher
    for d in docs:
        if d.get("teacher_id"):
            t = await db.teachers.find_one({"id": d["teacher_id"]}, {"_id": 0})
            d["teacher"] = t
    return docs


@api_router.get("/courses/{course_id}")
async def get_course(course_id: str):
    doc = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Course not found")
    chapters = await db.chapters.find({"course_id": course_id}, {"_id": 0}).sort("order", 1).to_list(100)
    if doc.get("teacher_id"):
        t = await db.teachers.find_one({"id": doc["teacher_id"]}, {"_id": 0})
        doc["teacher"] = t
    return {**doc, "chapters": chapters}


@api_router.get("/chapters")
async def list_chapters(course_id: Optional[str] = Query(None)):
    q = {"course_id": course_id} if course_id else {}
    return await db.chapters.find(q, {"_id": 0}).sort("order", 1).to_list(200)


@api_router.get("/chapters/{chapter_id}")
async def get_chapter(chapter_id: str):
    doc = await db.chapters.find_one({"id": chapter_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Chapter not found")
    lessons = await db.lessons.find({"chapter_id": chapter_id}, {"_id": 0}).sort("order", 1).to_list(100)
    test = None
    if doc.get("test_id"):
        test = await db.tests.find_one({"id": doc["test_id"]}, {"_id": 0})
    return {**doc, "lessons": lessons, "test": test}


@api_router.get("/lessons")
async def list_lessons(chapter_id: Optional[str] = Query(None)):
    q = {"chapter_id": chapter_id} if chapter_id else {}
    return await db.lessons.find(q, {"_id": 0}).sort("order", 1).to_list(200)


@api_router.get("/lessons/{lesson_id}")
async def get_lesson(lesson_id: str):
    doc = await db.lessons.find_one({"id": lesson_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Lesson not found")
    return doc


@api_router.get("/students")
async def list_students():
    docs = await db.students.find({}, {"_id": 0}).to_list(500)
    # enrich with community
    for d in docs:
        if d.get("community_id"):
            c = await db.communities.find_one({"id": d["community_id"]}, {"_id": 0})
            d["community"] = c
        if d.get("course_id"):
            c = await db.courses.find_one({"id": d["course_id"]}, {"_id": 0})
            d["course"] = c
    return docs


@api_router.get("/students/{student_id}")
async def get_student(student_id: str):
    doc = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Student not found")
    return doc


@api_router.get("/teachers")
async def list_teachers():
    return await db.teachers.find({}, {"_id": 0}).to_list(500)


@api_router.get("/teachers/{teacher_id}")
async def get_teacher(teacher_id: str):
    doc = await db.teachers.find_one({"id": teacher_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Teacher not found")
    return doc


@api_router.get("/invites")
async def list_invites(type: Optional[str] = Query(None)):
    q = {"type": type} if type else {}
    docs = await db.invites.find(q, {"_id": 0}).to_list(200)
    for d in docs:
        if d.get("community_id"):
            c = await db.communities.find_one({"id": d["community_id"]}, {"_id": 0})
            d["community"] = c
        if d.get("course_id"):
            c = await db.courses.find_one({"id": d["course_id"]}, {"_id": 0})
            d["course"] = c
    return docs


@api_router.get("/live-classes")
async def list_live_classes():
    docs = await db.live_classes.find({}, {"_id": 0}).to_list(200)
    for d in docs:
        if d.get("teacher_id"):
            t = await db.teachers.find_one({"id": d["teacher_id"]}, {"_id": 0})
            d["teacher"] = t
        if d.get("community_id"):
            c = await db.communities.find_one({"id": d["community_id"]}, {"_id": 0})
            d["community"] = c
        if d.get("course_id"):
            c = await db.courses.find_one({"id": d["course_id"]}, {"_id": 0})
            d["course"] = c
    return docs


@api_router.get("/live-classes/{class_id}")
async def get_live_class(class_id: str):
    doc = await db.live_classes.find_one({"id": class_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Class not found")
    if doc.get("teacher_id"):
        doc["teacher"] = await db.teachers.find_one({"id": doc["teacher_id"]}, {"_id": 0})
    if doc.get("community_id"):
        doc["community"] = await db.communities.find_one({"id": doc["community_id"]}, {"_id": 0})
    if doc.get("course_id"):
        doc["course"] = await db.courses.find_one({"id": doc["course_id"]}, {"_id": 0})
    if doc.get("chapter_id"):
        doc["chapter"] = await db.chapters.find_one({"id": doc["chapter_id"]}, {"_id": 0})
    return doc


@api_router.get("/tests")
async def list_tests():
    return await db.tests.find({}, {"_id": 0}).to_list(200)


@api_router.get("/tests/{test_id}")
async def get_test(test_id: str):
    doc = await db.tests.find_one({"id": test_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Test not found")
    qs = await db.singletons.find_one({"key": "test_questions"}, {"_id": 0})
    questions = qs.get("data", {}).get(test_id, []) if qs else []
    return {**doc, "questions": questions}


@api_router.get("/grading/pending")
async def list_pending_grading():
    docs = await db.submissions.find({}, {"_id": 0}).to_list(200)
    for d in docs:
        if d.get("student_id"):
            d["student"] = await db.students.find_one({"id": d["student_id"]}, {"_id": 0})
        if d.get("test_id"):
            d["test"] = await db.tests.find_one({"id": d["test_id"]}, {"_id": 0})
    return docs


@api_router.get("/grading/{submission_id}")
async def get_submission(submission_id: str):
    doc = await db.submissions.find_one({"id": submission_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Submission not found")
    if doc.get("student_id"):
        doc["student"] = await db.students.find_one({"id": doc["student_id"]}, {"_id": 0})
    if doc.get("test_id"):
        test = await db.tests.find_one({"id": doc["test_id"]}, {"_id": 0})
        qs = await db.singletons.find_one({"key": "test_questions"}, {"_id": 0})
        questions = qs.get("data", {}).get(doc["test_id"], []) if qs else []
        doc["test"] = {**test, "questions": questions} if test else None
    return doc


@api_router.get("/overview/stats")
async def overview_stats():
    doc = await db.singletons.find_one({"key": "overview"}, {"_id": 0})
    return doc.get("data", {}) if doc else {}


@api_router.get("/settings")
async def get_settings():
    doc = await db.singletons.find_one({"key": "settings"}, {"_id": 0})
    return doc.get("data", {}) if doc else {}


@api_router.get("/media")
async def list_media():
    return await db.media.find({}, {"_id": 0}).to_list(200)


# Mount router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
