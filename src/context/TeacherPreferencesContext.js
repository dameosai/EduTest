"use client";

import { createContext, useContext, useState, useEffect, useCallback, useSyncExternalStore } from "react";

const TeacherPreferencesContext = createContext({
  theme: "system", // 'light' | 'dark' | 'system'
  resolvedTheme: "light", // 'light' | 'dark'
  toggleTheme: () => {},
  setTheme: () => {},
  language: "en", // 'en' | 'ur'
  setLanguage: () => {},
  t: (key) => key,
  translateSubject: (sub) => sub,
  translateClass: (cls) => cls,
  translateExamType: (type) => type,
  translateMonth: (m) => m,
  isRTL: false,
  mounted: false,
});

export const translations = {
  en: {
    // Navigation & Common
    main_menu: "Main Menu",
    teacher_portal: "Teacher Portal",
    teacher_account: "Teacher Account",
    active_educator: "Active Educator",
    dashboard: "Dashboard",
    profile: "Profile",
    my_exams: "My Exams",
    generate_exam: "Generate Exam",
    settings: "Settings",
    logs: "Logs",
    support: "Help & Support",
    sign_out: "Sign Out",
    back: "Back",
    next: "Next",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    view: "View",
    download: "Download",
    print: "Print",
    actions: "Actions",
    status: "Status",
    loading: "Loading...",
    success: "Success",
    error: "Error",
    search: "Search",
    all: "All",
    filter: "Filter",
    auto: "Auto",
    change_language: "Change Language",
    role_teacher: "Teacher",

    // Header
    search_placeholder: "Search exams, questions, subjects...",
    notifications: "Notifications",
    view_all_logs: "View all activity logs",
    new_badge: "New",
    exam_generated_notif: "Class 10 Physics Exam Generated",
    time_10_mins_ago: "10 mins ago",
    sec_active_notif: "Account security verification active",
    time_1_hour_ago: "1 hour ago",
    syllabus_update_notif: "Term 1 Syllabus Updated for Grade 9",
    time_1_day_ago: "1 day ago",

    // Dashboard
    welcome_back: "Welcome back",
    ai_assessment_suite: "AI Automated Assessment Suite",
    banner_desc: "Create chapterwise, half-book, and comprehensive full-syllabus test papers in seconds with professional answer keys.",
    generate_new_exam: "Generate New Exam",
    total_exams_generated: "Total Exams Generated",
    active_across_grades: "Active across all grades",
    active_question_bank: "Active Question Bank",
    mcqs_short_long_qs: "MCQs, Short & Long Qs",
    active_classes_subjects: "Active Classes & Subjects",
    grades_count_label: "Grades",
    subjects_count_label: "Subj",
    syllabus_coverage_desc: "Class 9, 10, 11 & 12 Syllabus",
    overview_tests_created: "Overview of Tests Created",
    monthly_trend_subtitle: "Monthly assessment generation volume & syllabus pacing",
    academic_year_2026: "2026 Academic Year",
    tests: "Tests",
    regular_class_assessments: "Regular Class Assessments",
    average_tests_per_month: "Average: 18 tests / month",
    recent_activities: "Recent Activities",
    view_all: "View all",
    audit_history: "Audit Activity History",
    no_recent_activities: "No recent activities recorded yet.",
    recently_created_exams: "Recently Created Exams",
    recently_created_exams_desc: "Instant access to your recently generated test papers & answer keys",
    view_all_my_exams: "View All My Exams",
    exam_title: "Exam Title",
    class_subject: "Class & Subject",
    type: "Type",
    marks: "Marks",
    download_view: "Download / View",
    no_exams_generated: "No exams generated yet",
    no_exams_generated_desc: "Start by generating your first chapterwise or full syllabus exam paper using the step wizard.",

    // Profile
    teacher_profile: "Teacher Profile",
    profile_subtitle: "Manage your educator credentials, school information, and security settings",
    edit_profile: "Edit Profile",
    save_changes: "Save Changes",
    saving: "Saving...",
    personal_school_details: "Personal & School Details",
    first_name: "First Name",
    last_name: "Last Name",
    email_address: "Email Address",
    mobile_number: "Mobile Number",
    school_name: "School / Institution Name",
    residential_address: "Residential Address",
    permanent_address: "Permanent Address",
    user_id: "User ID",
    account_status: "Account Status",
    school_affiliation: "School Affiliation",
    requires_dual_verification: "Requires Dual-Verification",
    email_change_notice: "Notice: Changing email will dispatch verification codes to both",
    enter_first_name: "Enter first name",
    enter_last_name: "Enter last name",
    enter_email: "name@school.edu",
    enter_mobile: "+92 300 1234567",
    enter_school: "e.g. Oxford Grammar School",
    enter_res_addr: "House / Street / City",
    enter_perm_addr: "Permanent home town / District / Province",
    dual_email_verification: "Dual Email Verification",
    security_check_email_desc: "Security Check: We sent 6-digit confirmation codes to both addresses to authenticate email change.",
    code_to_current_email: "Code sent to current email",
    code_to_new_email: "Code sent to new email",
    enter_6_digit_code: "6-digit code",
    resend_codes_in: "Resend codes in",
    resend_verification_codes: "Resend Verification Codes",
    verify_update_email: "Verify & Update Email",
    verifying: "Verifying...",
    profile_updated_success: "Profile updated successfully!",
    image_size_error: "Image size must be under 2MB.",

    // My Exams
    my_generated_exams: "My Generated Exams",
    exams_subtitle: "View, download print-ready test papers with answer keys, or edit questions and school branding",
    search_exams_placeholder: "Search by exam title, subject, or school...",
    all_grades: "All Grades",
    cards_view: "Cards",
    table_view: "Table",
    topic: "Topic",
    download_paper: "Download Paper",
    print_pdf: "Print / Save PDF",
    edit_exam: "Edit Exam",
    delete_exam: "Delete Exam",
    confirm_delete_exam: "Are you sure you want to delete this exam?",
    no_matching_exams: "No matching exams found",
    adjust_filter_or_search: "Try changing your search keywords or clearing the grade filter.",
    exam_preview_modal_title: "Exam Paper & Official Answer Key Preview",
    print_exam_button: "Print Paper",
    edit_exam_modal_title: "Edit Exam Details & Questions",
    apply_changes: "Apply Changes",
    school_logo: "School Logo",
    upload_school_logo: "Upload School Logo",
    mcqs: "Multiple Choice Questions (MCQs)",
    short_questions: "Short Questions",
    long_questions: "Long Questions",
    add_mcq: "+ Add MCQ",
    add_short_question: "+ Add Short Question",
    add_long_question: "+ Add Long Question",

    // Generate Exam
    exam_generator_title: "Exam Paper Generator",
    step_wizard: "Step-by-Step",
    generator_subtitle: "Create high-standard academic papers tailored by class, syllabus pacing, and custom question ratios",
    create_another_exam: "+ Create Another Exam",
    step_1: "Class",
    step_2: "Subject",
    step_3: "Exam Type",
    step_4: "Configuration",
    step_5: "Generated Paper",
    step_1_class: "Step 1: Select Target Academic Class",
    select_class_desc: "Select the grade or secondary level for this assessment",
    official_board_curriculum: "Official Board Curriculum",
    next_select_subject: "Next: Select Subject",
    step_2_subject: "Step 2: Select Subject",
    select_subject_desc: "Select the subject to load the question repository",
    back_to_classes: "Back to Classes",
    next_choose_exam_type: "Next: Choose Exam Scope",
    step_3_scope: "Step 3: Select Exam Scope & Type",
    select_scope_desc: "Determine whether to assess a specific chapter, half syllabus, or full curriculum",
    chapterwise: "Chapterwise",
    chapterwise_desc: "Focus on 1 specific chapter at a time for weekly tests, homework assessments, and topical evaluations.",
    half_book: "Half Book",
    half_book_desc: "Target 1st Half or 2nd Half syllabus for mid-term evaluations, quarterly examinations, and revision rounds.",
    full_book: "Full Book",
    full_book_desc: "Directly generates a comprehensive pre-board or annual final examination spanning the complete course book.",
    first_half: "First Half Syllabus (Chapters 1 - 3)",
    second_half: "Second Half Syllabus (Chapters 4 - 6)",
    back_to_subjects: "Back to Subjects",
    next_configure_questions: "Next: Configure Questions",
    generate_full_syllabus_exam_directly: "Generate Full Syllabus Exam Directly",
    step_4_config: "Step 4: Examination Configuration & Details",
    config_subtitle: "Select chapter, brand with your school name/logo, and balance the question distribution",
    choose_target_chapter: "Choose Target Chapter (1 at a time)",
    school_branding: "School & Institution Branding",
    school_name_label: "School / Academy Name",
    upload_school_logo_optional: "Upload School Logo (Optional)",
    questions_structure_pacing: "Questions Structure & Pacing",
    mcqs_label: "Multiple Choice Questions (MCQs)",
    one_mark_each: "1 Mark each",
    short_questions_label: "Short Questions",
    three_marks_each: "3 Marks each",
    long_questions_label: "Long / Theory Questions",
    five_marks_each: "5 Marks each",
    back_to_scope: "Back to Exam Scope",
    generate_exam_paper: "Generate Exam Paper",
    generating_paper: "Generating Exam Paper...",
    save_to_my_exams: "Save to My Exams",
    saved_in_my_exams: "Saved in My Exams",
    official_exam_paper: "Official Examination Paper",
    time_allowed: "Time Allowed",
    two_hours: "2 Hours",
    maximum_marks: "Maximum Marks",
    roll_number: "Roll No",
    student_name: "Student Name",
    date_label: "Date",
    section_a: "Section A — Multiple Choice Questions",
    section_b: "Section B — Short Answer Questions",
    section_c: "Section C — Long / Theory Questions",
    official_answer_key: "Official Answer Key & Scoring Guide",
    correct_option: "Correct Option",
    rubric: "Marking Scheme Rubric",
    print_answer_key: "Print Answer Key",

    // Settings
    account_settings: "Account Settings",
    settings_subtitle: "Manage your security preferences, notification alerts, password, theme, and language",
    notification_preference: "Notification Preference",
    privacy_security: "Privacy & Security",
    password: "Password",
    active_devices: "Active Devices",
    donation: "Donation",
    theme_appearance: "Theme & Display",
    language_region: "Language & Region",
    theme_light: "Light Mode",
    theme_dark: "Dark Mode",
    theme_system: "System Default",
    theme_description_light: "Crisp, high-contrast light aesthetic tailored for daytime exam paper creation.",
    theme_description_dark: "Deep slate palette designed to minimize glare and eye strain during evening grading.",
    theme_description_system: "Automatically synchronizes with your device operating system display mode.",
    select_language: "Select Platform Language",
    email_notifications: "Email Notifications",
    email_notifications_desc: "Receive email notifications when tests are generated and on security events",
    exam_generation_alerts: "Exam Generation Alerts",
    exam_generation_alerts_desc: "Instant notifications when your exam generation is completed and ready to download",
    weekly_digest: "Weekly Assessment Digest",
    weekly_digest_desc: "Weekly summary of created exams, questions bank updates, and syllabus pacing",
    security_2fa: "Security & Dual Authentication",
    code_on_email: "Verification Code on Email",
    code_on_email_desc: "Send a one-time verification code to your verified email for sensitive profile changes",
    code_on_whatsapp: "Verification Code on WhatsApp (Disabled)",
    code_on_whatsapp_desc: "WhatsApp integration is currently controlled and configured via the central administration portal",
    code_on_mobile: "Verification Code on Mobile SMS (Disabled)",
    code_on_mobile_desc: "Direct cellular SMS gateway is currently offline for this tier",
    two_step_auth: "2-Step Authentication (2FA)",
    two_step_auth_desc: "Require email confirmation passcode when signing in from an unrecognized device",
    current_password: "Current Password",
    new_password: "New Password",
    confirm_new_password: "Confirm New Password",
    update_password: "Update Password",
    updating: "Updating...",
    logout_all_devices: "Log Out All Other Devices",
    this_device: "This Device",
    revoke: "Revoke",
    donation_title: "Institutional Grants & Donations",
    donation_desc: "EduTest AI infrastructure, computational capacity, and public teacher access are funded via institutional sponsorships managed directly through the platform administrator console.",
    contact_admin_portal: "Contact Administration Portal",
    notification_sub: "Choose how and when you receive automated updates and student alerts",
    notif_saved_success: "Notification preferences updated successfully!",
    notif_receipts: "Exam Generation Receipts",
    notif_receipts_desc: "Receive email confirmation and copy whenever a new test paper is generated.",
    notif_weekly_digest: "Weekly Assessment Digest",
    notif_weekly_digest_desc: "Summary of tests created, syllabus progress, and test activity logs.",
    notif_syllabus: "Board Syllabus Revisions",
    notif_syllabus_desc: "Instant notices whenever textbook chapters or learning standards are modified.",
    notif_platform: "Edutest Platform Announcements",
    notif_platform_desc: "Occasional feature rollouts, maintenance alerts, and educator workshops.",
    save_preferences: "Save Preferences",
    privacy_sub: "Configure multi-channel verification and two-factor credentials",
    privacy_saved_success: "Privacy settings updated successfully!",
    active_badge: "Active",
    disabled_badge: "Disabled",
    not_available: "Not available",
    recommended_badge: "Recommended",
    save_privacy_settings: "Save Privacy Settings",
    password_sub: "Ensure your account uses a secure password of at least 6 characters",
    pwd_match_error: "New password and confirmation do not match.",
    pwd_length_error: "New password must be at least 6 characters long.",
    pwd_success: "Password changed successfully!",
    devices_sub: "Review and revoke unauthorized web or mobile sessions",
    devices_terminated_msg: "✓ All other device sessions successfully signed out.",
    current_session: "Current Session",
    active_now: "Active Now",
    theme_sub: "Select your interface theme for comfortable day and night paper generation",
    lang_sub: "Choose your language preference for dashboard headings, menus, and academic buttons",
    donation_sub: "Support open-access educational initiatives and question bank development",
    donation_admin_panel: "Donations are Handled Through the Admin Panel",
    donation_admin_desc: "All endowment grants, charitable sponsorships, hardware donations, and educational subsidies are processed and verified through the Central Admin Panel to ensure academic transparency and institutional receipts.",
    donation_how_to: "To submit or register a donation:",
    donation_step_1: "1. Reach out to your Campus Academic Dean or Principal office.",
    donation_step_2: "2. Submit an administrative ticket using the Support section with subject Grant/Donation Inquiry.",
    donation_step_3: "3. The authorized Edutest Finance Administrator will review and approve institutional receipts.",
    loading_logs: "Loading activity log entries...",
    no_logs_found_title: "No log entries found",
    no_logs_found_hint_search: "Try clearing your search query",
    no_logs_found_hint_default: "Activities will appear here as you use the portal",
    ticket_tracking_hint: "Generates an official tracking ticket (TIK-XXXXXX)",
    teacher_name_auto: "Teacher Name (Auto-selected)",
    account_email_auto: "Account Email (Auto-selected)",
    priority_level: "Priority Level",
    subject_placeholder: "e.g. Question bank typo in Class 10 Physics Chapter 3",
    message_placeholder: "Describe your issue or query in detail...",
    attach_screenshot: "Attach Screenshot (Optional)",
    choose_image: "Choose Image",
    attached: "Attached",
    remove: "Remove",
    generating_ticket: "Generating Ticket...",
    generate_ticket_btn: "Generate Support Ticket",
    track_tickets_sub: "Track status and resolutions of submitted tickets",
    loading_tickets: "Loading your tickets...",
    no_tickets_submitted: "No support tickets submitted yet",
    no_tickets_desc: "Use the form on the left to submit a ticket if you need any assistance",

    // Logs & Support
    activity_security_logs: "Activity & Security Logs",
    logs_subtitle: "Comprehensive audit trail of authentications, exams generated, profile updates, and settings changes",
    refresh_logs: "Refresh Logs",
    all_activities: "All Activities",
    search_logs_placeholder: "Filter activities by action, category, or detail...",
    action_col: "Action",
    category_col: "Category",
    details_col: "Details",
    timestamp_col: "Timestamp",
    status_col: "Status",
    no_logs_found: "No activity logs recorded yet.",
    auth: "Auth",
    profile_cat: "Profile",
    my_exams_cat: "My Exams",
    generate_exam_cat: "Generate Exam",
    settings_cat: "Settings",
    support_cat: "Support",
    help_support_desk: "Help & Support Desk",
    support_subtitle: "Have questions, need help with question bank, or facing any issue? Submit a ticket directly to support.",
    submit_ticket: "Submit Support Ticket",
    ticket_submitted_success: "Support ticket submitted successfully! Our educational support team will respond shortly.",
    priority: "Priority",
    low: "Low",
    medium: "Medium",
    high: "High",
    category: "Category",
    subject: "Subject",
    message: "Message",
    submitting: "Submitting...",
    send_ticket: "Submit Ticket",
    my_support_tickets: "My Support Tickets",
    no_tickets_yet: "No support tickets submitted yet.",
    submitted_by: "Submitted by",
    ticket_open: "Open",
    ticket_in_progress: "In Progress",
    ticket_resolved: "Resolved",
  },
  ur: {
    // Navigation & Common
    main_menu: "مرکزی مینو",
    teacher_portal: "اساتذہ پورٹل",
    teacher_account: "استاد کا اکاؤنٹ",
    active_educator: "فعال استاد",
    dashboard: "ڈیش بورڈ",
    profile: "پروفائل",
    my_exams: "میرے امتحانات",
    generate_exam: "امتحان بنائیں",
    settings: "ترتیبات",
    logs: "لاگز اور سرگرمیاں",
    support: "مدد اور معاونت",
    sign_out: "لاگ آؤٹ",
    back: "پیچھے",
    next: "آگے",
    save: "محفوظ کریں",
    cancel: "منسوخ کریں",
    delete: "حذف کریں",
    edit: "ترمیم کریں",
    view: "دیکھیں",
    download: "ڈاؤن لوڈ",
    print: "پرنٹ کریں",
    actions: "اقدامات",
    status: "حیثیت",
    loading: "لوڈ ہو رہا ہے...",
    success: "کامیابی",
    error: "خرابی",
    search: "تلاش کریں",
    all: "تمام",
    filter: "فلٹر",
    auto: "خودکار",
    change_language: "زبان تبدیل کریں",
    role_teacher: "استاد",

    // Header
    search_placeholder: "امتحانات، سوالات، مضامین تلاش کریں...",
    notifications: "اطلاعات",
    view_all_logs: "تمام سرگرمی لاگز دیکھیں",
    new_badge: "نیا",
    exam_generated_notif: "کلاس 10 فزکس کا امتحان تیار ہو گیا",
    time_10_mins_ago: "10 منٹ پہلے",
    sec_active_notif: "اکاؤنٹ سیکیورٹی تصدیق فعال ہے",
    time_1_hour_ago: "1 گھنٹہ پہلے",
    syllabus_update_notif: "جماعت نہم کا پہلی سہ ماہی کا نصاب اپ ڈیٹ ہو گیا",
    time_1_day_ago: "1 دن پہلے",

    // Dashboard
    welcome_back: "خوش آمدید",
    ai_assessment_suite: "اے آئی خودکار امتحانی نظام",
    banner_desc: "چند سیکنڈ میں باب وار، ہاف بک اور مکمل نصاب کے ٹیسٹ پیپرز پیشہ ورانہ جوابی کلید کے ساتھ تیار کریں۔",
    generate_new_exam: "نیا امتحان بنائیں",
    total_exams_generated: "کل تیار کردہ امتحانات",
    active_across_grades: "تمام جماعتوں میں فعال",
    active_question_bank: "فعال سوالات کا بینک",
    mcqs_short_long_qs: "کثیر الانتخابی، مختصر اور تفصیلی سوالات",
    active_classes_subjects: "فعال جماعتیں اور مضامین",
    grades_count_label: "جماعتیں",
    subjects_count_label: "مضامین",
    syllabus_coverage_desc: "نہم، دہم، گیارہویں اور بارہویں کا نصاب",
    overview_tests_created: "تیار کردہ ٹیسٹوں کا جائزہ",
    monthly_trend_subtitle: "ماہانہ ٹیسٹ بنانے کا تناسب اور نصابی رفتار",
    academic_year_2026: "تعلیمی سال 2026",
    tests: "ٹیسٹ",
    regular_class_assessments: "کلاس کے باقاعدہ جائزے",
    average_tests_per_month: "اوسط: 18 ٹیسٹ ماہانہ",
    recent_activities: "حالیہ سرگرمیاں",
    view_all: "سب دیکھیں",
    audit_history: "سرگرمی کی مکمل تاریخ",
    no_recent_activities: "ابھی تک کوئی حالیہ سرگرمی ریکارڈ نہیں ہوئی۔",
    recently_created_exams: "حال ہی میں بنائے گئے امتحانات",
    recently_created_exams_desc: "اپنے حالیہ تیار کردہ امتحانی پرچوں اور جوابی کلیدوں تک فوری رسائی",
    view_all_my_exams: "میرے تمام امتحانات دیکھیں",
    exam_title: "امتحان کا عنوان",
    class_subject: "کلاس اور مضمون",
    type: "قسم",
    marks: "نمبر",
    download_view: "ڈاؤن لوڈ / دیکھیں",
    no_exams_generated: "ابھی تک کوئی امتحان نہیں بنایا گیا",
    no_exams_generated_desc: "مرحلہ وار طریقہ استعمال کر کے اپنا پہلا باب وار یا مکمل کتاب کا امتحانی پرچہ بنائیں۔",

    // Profile
    teacher_profile: "استاد کا پروفائل",
    profile_subtitle: "اپنے کوائف، اسکول کی معلومات اور سیکیورٹی سیٹنگز کا انتظام کریں",
    edit_profile: "پروفائل میں ترمیم کریں",
    save_changes: "تبدیلیاں محفوظ کریں",
    saving: "محفوظ ہو رہا ہے...",
    personal_school_details: "ذاتی اور اسکول کی تفصیلات",
    first_name: "پہلا نام",
    last_name: "آخری نام",
    email_address: "ای میل ایڈریس",
    mobile_number: "موبائل نمبر",
    school_name: "اسکول / ادارے کا نام",
    residential_address: "رہائشی پتہ",
    permanent_address: "مستقل پتہ",
    user_id: "صارف آئی ڈی",
    account_status: "اکاؤنٹ کی حیثیت",
    school_affiliation: "اسکول کا الحاق",
    requires_dual_verification: "دوہری تصدیق درکار ہے",
    email_change_notice: "نوٹس: ای میل تبدیل کرنے کے لیے تصدیقی کوڈ پرانی اور نئی دونوں ای میلز پر بھیجا جائے گا:",
    enter_first_name: "پہلا نام درج کریں",
    enter_last_name: "آخری نام درج کریں",
    enter_email: "name@school.edu",
    enter_mobile: "+92 300 1234567",
    enter_school: "مثلاً آکسفورڈ گرائمر اسکول",
    enter_res_addr: "مکان نمبر / گلی / شہر",
    enter_perm_addr: "آبائی شہر / ضلع / صوبہ",
    dual_email_verification: "دوہری ای میل کی تصدیق",
    security_check_email_desc: "سیکیورٹی جانچ: ہم نے تصدیق کے لیے 6 ہندسوں کا کوڈ درج ذیل دونوں ای میل پتوں پر روانہ کیا ہے:",
    code_to_current_email: "موجودہ ای میل پر بھیجا گیا کوڈ",
    code_to_new_email: "نئی ای میل پر بھیجا گیا کوڈ",
    enter_6_digit_code: "6 ہندسوں کا کوڈ درج کریں",
    resend_codes_in: "دوبارہ کوڈ بھیجیں",
    resend_verification_codes: "تصدیقی کوڈ دوبارہ بھیجیں",
    verify_update_email: "تصدیق کریں اور ای میل تبدیل کریں",
    verifying: "تصدیق ہو رہی ہے...",
    profile_updated_success: "پروفائل کامیابی سے اپ ڈیٹ ہو گیا!",
    image_size_error: "تصویر کا سائز 2MB سے کم ہونا چاہیے۔",

    // My Exams
    my_generated_exams: "میرے تیار کردہ امتحانات",
    exams_subtitle: "پرنٹ کے لیے تیار پیپرز دیکھیں، ڈاؤن لوڈ کریں یا سوالات اور اسکول کے لوگو میں ترمیم کریں",
    search_exams_placeholder: "عنوان، مضمون، یا اسکول سے امتحان تلاش کریں...",
    all_grades: "تمام جماعتیں",
    cards_view: "کارڈز",
    table_view: "جدول (ٹیبل)",
    topic: "موضوع / باب",
    download_paper: "پیپر ڈاؤن لوڈ کریں",
    print_pdf: "پرنٹ / پی ڈی ایف محفوظ کریں",
    edit_exam: "امتحان میں ترمیم کریں",
    delete_exam: "امتحان حذف کریں",
    confirm_delete_exam: "کیا آپ واقعی یہ امتحان حذف کرنا چاہتے ہیں؟",
    no_matching_exams: "کوئی مماثل امتحان نہیں ملا",
    adjust_filter_or_search: "اپنی تلاش کے الفاظ تبدیل کریں یا کلاس کا فلٹر صاف کریں۔",
    exam_preview_modal_title: "امتحانی پرچہ اور سرکاری جوابی کلید کا جائزہ",
    print_exam_button: "پرچہ پرنٹ کریں",
    edit_exam_modal_title: "امتحان کی تفصیلات اور سوالات میں ترمیم کریں",
    apply_changes: "تبدیلیاں لاگو کریں",
    school_logo: "اسکول کا لوگو",
    upload_school_logo: "اسکول کا لوگو اپ لوڈ کریں",
    mcqs: "کثیر الانتخابی سوالات (MCQs)",
    short_questions: "مختصر سوالات",
    long_questions: "تفصیلی سوالات",
    add_mcq: "+ نیا کثیر الانتخابی سوال شامل کریں",
    add_short_question: "+ نیا مختصر سوال شامل کریں",
    add_long_question: "+ نیا تفصیلی سوال شامل کریں",

    // Generate Exam
    exam_generator_title: "امتحانی پیپر جنریٹر",
    step_wizard: "مرحلہ وار طریقہ",
    generator_subtitle: "کلاس، نصابی رفتار اور مرضی کے تناسب کے مطابق معیاری تعلیمی پرچے تیار کریں",
    create_another_exam: "+ نیا امتحان بنائیں",
    step_1: "کلاس",
    step_2: "مضمون",
    step_3: "امتحانی قسم",
    step_4: "ترتیبات",
    step_5: "تیار شدہ پرچہ",
    step_1_class: "مرحلہ 1: مطلوبہ تعلیمی کلاس منتخب کریں",
    select_class_desc: "اس امتحان کے لیے مطلوبہ جماعت یا سیکنڈری لیول منتخب کریں",
    official_board_curriculum: "آفیشل بورڈ کا نصاب",
    next_select_subject: "آگے: مضمون منتخب کریں",
    step_2_subject: "مرحلہ 2: مضمون منتخب کریں",
    select_subject_desc: "سوالات کا ذخیرہ لوڈ کرنے کے لیے مضمون کا انتخاب کریں",
    back_to_classes: "واپس: کلاسیں",
    next_choose_exam_type: "آگے: امتحانی دائرہ کار منتخب کریں",
    step_3_scope: "مرحلہ 3: امتحانی دائرہ کار اور قسم منتخب کریں",
    select_scope_desc: "طے کریں کہ امتحان باب وار ہوگا، ہاف بک ہوگا یا مکمل سالانہ نصاب پر مشتمل ہوگا",
    chapterwise: "باب وار (چیپٹر وائز)",
    chapterwise_desc: "ہفتہ وار ٹیسٹوں اور ہوم ورک جائزے کے لیے ایک وقت میں 1 مخصوص باب منتخب کریں۔",
    half_book: "ہاف بک (نصف نصاب)",
    half_book_desc: "سہ ماہی یا ششماہی امتحانات اور نظرثانی کے لیے نصف اول یا نصف دوم کا انتخاب کریں۔",
    full_book: "مکمل کتاب (فل بک)",
    full_book_desc: "مکمل درسی کتاب پر مشتمل سالانہ یا پری بورڈ جامع امتحانی پرچہ تیار کریں۔",
    first_half: "پہلا نصف نصاب (ابتدائی 50% ابواب)",
    second_half: "دوسرا نصف نصاب (آخری 50% ابواب)",
    back_to_subjects: "واپس: مضامین",
    next_configure_questions: "آگے: سوالات کی ترتیبات",
    generate_full_syllabus_exam_directly: "مکمل نصاب کا امتحان براہ راست تیار کریں",
    step_4_config: "مرحلہ 4: امتحانی ترتیبات اور تفصیلات",
    config_subtitle: "باب منتخب کریں، اسکول کی برانڈنگ شامل کریں اور سوالات کی تقسیم کا تناسب طے کریں",
    choose_target_chapter: "مطلوبہ باب منتخب کریں (ایک وقت میں 1)",
    school_branding: "اسکول اور ادارے کی برانڈنگ",
    school_name_label: "اسکول / اکیڈمی کا نام",
    upload_school_logo_optional: "اسکول کا لوگو اپ لوڈ کریں (اختیاری)",
    questions_structure_pacing: "سوالات کی ترتیب اور تناسب",
    mcqs_label: "کثیر الانتخابی سوالات (MCQs)",
    one_mark_each: "1 نمبر فی سوال",
    short_questions_label: "مختصر سوالات",
    three_marks_each: "3 نمبر فی سوال",
    long_questions_label: "تفصیلی / انشائیہ سوالات",
    five_marks_each: "5 نمبر فی سوال",
    back_to_scope: "واپس: امتحانی قسم",
    generate_exam_paper: "امتحانی پرچہ تیار کریں",
    generating_paper: "پرچہ تیار ہو رہا ہے...",
    save_to_my_exams: "میرے امتحانات میں محفوظ کریں",
    saved_in_my_exams: "میرے امتحانات میں محفوظ ہو گیا",
    official_exam_paper: "سرکاری امتحانی پرچہ",
    time_allowed: "وقت",
    two_hours: "2 گھنٹے",
    maximum_marks: "کل نمبر",
    roll_number: "رول نمبر",
    student_name: "طالب علم کا نام",
    date_label: "تاریخ",
    section_a: "حصہ اوّل — کثیر الانتخابی سوالات (MCQs)",
    section_b: "حصہ دوم — مختصر سوالات",
    section_c: "حصہ سوم — تفصیلی سوالات",
    official_answer_key: "سرکاری جوابی کلید اور مارکنگ اسکیم",
    correct_option: "درست جواب",
    rubric: "مارکنگ معیار",
    print_answer_key: "جوابی کلید پرنٹ کریں",

    // Settings
    account_settings: "اکاؤنٹ کی ترتیبات",
    settings_subtitle: "اپنی سیکیورٹی ترجیحات، نوٹیفیکیشن، پاس ورڈ، تھیم اور زبان کا انتظام کریں",
    notification_preference: "اطلاعات کی ترجیحات",
    privacy_security: "رازداری اور سیکیورٹی",
    password: "پاس ورڈ تبدیل کریں",
    active_devices: "فعال ڈیوائسز",
    donation: "عطیات اور فنڈنگ",
    theme_appearance: "تھیم اور ڈسپلے",
    language_region: "زبان اور علاقہ",
    theme_light: "لائٹ موڈ",
    theme_dark: "ڈارک موڈ",
    theme_system: "سسٹم ڈیفالٹ",
    theme_description_light: "دن کے وقت امتحانی پرچے بنانے کے لیے واضح اور پرکشش لائٹ موڈ۔",
    theme_description_dark: "شام کے اوقات میں آنکھوں کی آسائش کے لیے آرام دہ گہرا ڈارک موڈ۔",
    theme_description_system: "آپ کی ڈیوائس کے آپریٹنگ سسٹم کی سیٹنگز کے مطابق خودکار تھیم۔",
    select_language: "پورٹل کی زبان منتخب کریں",
    email_notifications: "ای میل اطلاعات",
    email_notifications_desc: "امتحان بننے اور سیکیورٹی لاگ ان پر ای میل الرٹس وصول کریں",
    exam_generation_alerts: "امتحانی الرٹس",
    exam_generation_alerts_desc: "نیا پرچہ تیار ہونے اور ڈاؤن لوڈ کے لیے دستیاب ہونے پر فوری اطلاع",
    weekly_digest: "ہفتہ وار امتحانی سمری",
    weekly_digest_desc: "تیار کردہ ٹیسٹوں اور سوالاتی بینک کی ہفتہ وار رپورٹ",
    security_2fa: "سیکیورٹی اور دو مرحلہ تصدیق",
    code_on_email: "ای میل پر تصدیقی کوڈ",
    code_on_email_desc: "اہم کوائف اور ای میل تبدیلی کے لیے تصدیقی کوڈ ای میل پر بھیجا جائے",
    code_on_whatsapp: "واٹس ایپ پر کوڈ (غیر فعال)",
    code_on_whatsapp_desc: "واٹس ایپ او ٹی پی سروس ایڈمن پینل کے ذریعے سنبھالی جاتی ہے",
    code_on_mobile: "موبائل ایس ایم ایس کوڈ (غیر فعال)",
    code_on_mobile_desc: "ٹیلی کام ایس ایم ایس گیٹ وے فی الوقت غیر فعال ہے",
    two_step_auth: "2 مرحلہ تصدیق (2FA)",
    two_step_auth_desc: "نئی یا نامعلوم ڈیوائس سے لاگ ان کے وقت پاس کوڈ لازمی قرار دیں",
    current_password: "موجودہ پاس ورڈ",
    new_password: "نیا پاس ورڈ",
    confirm_new_password: "نئے پاس ورڈ کی تصدیق",
    update_password: "پاس ورڈ تبدیل کریں",
    updating: "تبدیل ہو رہا ہے...",
    logout_all_devices: "تمام دیگر ڈیوائسز سے لاگ آؤٹ کریں",
    this_device: "یہ ڈیوائس",
    revoke: "لاگ آؤٹ کریں",
    donation_title: "ادارہ جاتی فنڈ اور عطیات",
    donation_desc: "ایڈو ٹیسٹ کے اے آئی ماڈل اور کمپیوٹنگ اخراجات ادارہ جاتی گرانٹس اور اسپانسرشپ کے ذریعے سنبھالے جاتے ہیں جس کا انتظام ایڈمنسٹریٹر کے پاس ہے۔",
    contact_admin_portal: "ایڈمن پورٹل سے رابطہ کریں",
    notification_sub: "خودکار اپ ڈیٹس اور الرٹس موصول کرنے کے طریقے کا انتخاب کریں",
    notif_saved_success: "اطلاعات کی ترجیحات کامیابی سے محفوظ ہو گئیں!",
    notif_receipts: "امتحان کی تیاری کی رسیدیں",
    notif_receipts_desc: "نیا امتحانی پرچہ تیار ہونے پر ای میل پر تصدیقی کاپی موصول کریں۔",
    notif_weekly_digest: "ہفتہ وار امتحانی خلاصہ",
    notif_weekly_digest_desc: "تیار کردہ ٹیسٹوں، نصابی پیش رفت اور سرگرمیوں کا خلاصہ۔",
    notif_syllabus: "بورڈ نصاب کی ترامیم",
    notif_syllabus_desc: "درسی کتاب کے ابواب یا تعلیمی معیار میں تبدیلی پر فوری نوٹس۔",
    notif_platform: "ایڈو ٹیسٹ پلیٹ فارم کے اعلانات",
    notif_platform_desc: "نئی خصوصیات، مینٹیننس الرٹس اور اساتذہ کی ورکشاپس کے اعلانات۔",
    save_preferences: "ترجیحات محفوظ کریں",
    privacy_sub: "ملٹی چینل تصدیق اور دو مرحلہ اسناد کی ترتیبات بنائیں",
    privacy_saved_success: "رازداری کی ترتیبات کامیابی سے محفوظ ہو گئیں!",
    active_badge: "فعال",
    disabled_badge: "غیر فعال",
    not_available: "دستیاب نہیں",
    recommended_badge: "تجویز کردہ",
    save_privacy_settings: "رازداری کی ترتیبات محفوظ کریں",
    password_sub: "یقینی بنائیں کہ آپ کا اکاؤنٹ کم از کم 6 حروف پر مشتمل محفوظ پاس ورڈ استعمال کرتا ہے",
    pwd_match_error: "نیا پاس ورڈ اور تصدیقی پاس ورڈ مماثل نہیں ہیں۔",
    pwd_length_error: "نیا پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔",
    pwd_success: "پاس ورڈ کامیابی سے تبدیل ہو گیا!",
    devices_sub: "غیر مجاز ویب یا موبائل سیشنز کا جائزہ لیں اور لاگ آؤٹ کریں",
    devices_terminated_msg: "✓ دیگر تمام ڈیوائسز کے سیشنز کامیابی سے لاگ آؤٹ ہو گئے۔",
    current_session: "موجودہ سیشن",
    active_now: "ابھی فعال",
    theme_sub: "دن اور رات میں پرچہ سازی کی آسانی کے لیے موزوں تھیم منتخب کریں",
    lang_sub: "ڈیش بورڈ، مینو اور بٹنوں کے لیے اپنی پسندیدہ زبان کا انتخاب کریں",
    donation_sub: "تعلیمی اقدامات اور سوالاتی بینک کی ترقی میں تعاون کریں",
    donation_admin_panel: "عطیات اور فنڈنگ کا انتظام ایڈمن پینل کے ذریعے ہوتا ہے",
    donation_admin_desc: "تمام تعلیمی گرانٹس، کفالتیں، ہارڈویئر عطیات اور تعلیمی سبسڈیز کا انتظام مرکزی ایڈمن پینل کے ذریعے کیا جاتا ہے تاکہ شفافیت اور رسیدیں یقینی بنائی جا سکیں۔",
    donation_how_to: "عطیہ یا گرانٹ درج کروانے کا طریقہ:",
    donation_step_1: "1. اپنے کیمپس کے پرنسپل یا اکیڈمک ڈین کے دفتر سے رابطہ کریں۔",
    donation_step_2: "2. سپورٹ سیکشن میں 'عطیات / گرانٹ سے متعلق معلومات' کے عنوان کے تحت ٹکٹ جمع کروائیں۔",
    donation_step_3: "3. ایڈو ٹیسٹ کے مجاز فنانس ایڈمنسٹریٹر رسیدوں اور دستاویزات کی منظوری دیں گے۔",
    loading_logs: "سرگرمی لاگز لوڈ ہو رہے ہیں...",
    no_logs_found_title: "کوئی لاگ ریکارڈ نہیں ملا",
    no_logs_found_hint_search: "تلاش کے الفاظ ہٹا کر دوبارہ کوشش کریں",
    no_logs_found_hint_default: "جیسے جیسے آپ پورٹل استعمال کریں گے سرگرمیاں یہاں ظاہر ہوں گی",
    ticket_tracking_hint: "سرکاری ٹریکنگ ٹکٹ نمبر جاری کیا جائے گا (TIK-XXXXXX)",
    teacher_name_auto: "استاد کا نام (خودکار)",
    account_email_auto: "اکاؤنٹ ای میل (خودکار)",
    priority_level: "ترجیحی سطح",
    subject_placeholder: "مثلاً دہم فزکس باب 3 کے کثیر الانتخابی سوال میں غلطی",
    message_placeholder: "اپنے مسئلے یا استفسار کی مکمل تفصیل لکھیں...",
    attach_screenshot: "اسکرین شاٹ منسلک کریں (اختیاری)",
    choose_image: "تصویر منتخب کریں",
    attached: "منسلک ہو گیا",
    remove: "ہٹائیں",
    generating_ticket: "ٹکٹ تیار ہو رہا ہے...",
    generate_ticket_btn: "سپورٹ ٹکٹ بنائیں",
    track_tickets_sub: "جمع کروائے گئے ٹکٹس کی موجودہ حیثیت اور پیش رفت دیکھیں",
    loading_tickets: "آپ کے ٹکٹس لوڈ ہو رہے ہیں...",
    no_tickets_submitted: "ابھی تک کوئی سپورٹ ٹکٹ جمع نہیں کروایا گیا",
    no_tickets_desc: "اگر کوئی مدد درکار ہو تو بائیں جانب موجود فارم کے ذریعے ٹکٹ بنائیں",

    // Logs & Support
    activity_security_logs: "سرگرمی اور سیکیورٹی لاگز",
    logs_subtitle: "اپنے اکاؤنٹ کی تمام سیکیورٹی، امتحانی اور پروفائل سرگرمیوں کا مکمل ریکارڈ دیکھیں",
    refresh_logs: "لاگز تازہ کریں",
    all_activities: "تمام سرگرمیاں",
    search_logs_placeholder: "کارروائی، زمرہ یا تفصیل سے تلاش کریں...",
    action_col: "کارروائی",
    category_col: "زمرہ",
    details_col: "تفصیلات",
    timestamp_col: "وقت اور تاریخ",
    status_col: "حیثیت",
    no_logs_found: "ابھی تک کوئی سرگرمی ریکارڈ نہیں ہوئی۔",
    auth: "توثیق",
    profile_cat: "پروفائل",
    my_exams_cat: "میرے امتحانات",
    generate_exam_cat: "امتحان جنریٹر",
    settings_cat: "ترتیبات",
    support_cat: "معاونت",
    help_support_desk: "ہیلپ اور سپورٹ ڈیسک",
    support_subtitle: "کوئی سوال ہو، مدد درکار ہو یا مسئلہ پیش آئے تو براہ راست سپورٹ ٹکٹ جمع کروائیں",
    submit_ticket: "نیا سپورٹ ٹکٹ بنائیں",
    ticket_submitted_success: "سپورٹ ٹکٹ کامیابی سے جمع ہو گیا! ہماری تعلیمی سپورٹ ٹیم جلد رابطہ کرے گی۔",
    priority: "ترجیح",
    low: "معمولی",
    medium: "درمیانہ",
    high: "اہم / فوری",
    category: "زمرہ",
    subject: "موضوع",
    message: "تفصیلی پیغام",
    submitting: "جمع ہو رہا ہے...",
    send_ticket: "سپورٹ ٹکٹ بھیجیں",
    my_support_tickets: "میرے سپورٹ ٹکٹس",
    no_tickets_yet: "ابھی تک کوئی سپورٹ ٹکٹ نہیں بنایا گیا",
    submitted_by: "ارسال کنندہ",
    ticket_open: "اوپن (زیر کارروائی)",
    ticket_in_progress: "جاری ہے",
    ticket_resolved: "حل شدہ",
  },
};

const SUBJECT_URDU_MAP = {
  Physics: "طبیعیات (Physics)",
  Chemistry: "کیمیا (Chemistry)",
  Biology: "حیاتیات (Biology)",
  Mathematics: "ریاضی (Mathematics)",
  English: "انگریزی (English)",
  Urdu: "اردو (Urdu)",
  "Computer Science": "کمپیوٹر سائنس (CS)",
  Islamiat: "اسلامیات (Islamiat)",
  "Pak Studies": "مطالعہ پاکستان (Pak Studies)",
};

const CLASS_URDU_MAP = {
  "Class 9": "کلاس 9 (نہم)",
  "Class 10": "کلاس 10 (دہم)",
  "Class 11": "فرسٹ ایئر (گیارہویں)",
  "Class 12": "سیکنڈ ایئر (بارہویں)",
};

const EXAM_TYPE_URDU_MAP = {
  chapterwise: "باب وار (چیپٹر وائز)",
  half_book: "ہاف بک (نصف نصاب)",
  full_book: "مکمل کتاب (فل بک)",
};

const MONTH_URDU_MAP = {
  Jan: "جنوری",
  Feb: "فروری",
  Mar: "مارچ",
  Apr: "اپریل",
  May: "مئی",
  Jun: "جون",
  Jul: "جولائی",
  Aug: "اگست",
  Sep: "ستمبر",
  Oct: "اکتوبر",
  Nov: "نومبر",
  Dec: "دسمبر",
};

const subscribeNoop = () => () => {};

export function TeacherPreferencesProvider({ children }) {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [theme, setThemeState] = useState("system");
  const [resolvedTheme, setResolvedTheme] = useState("light");
  const [language, setLanguageState] = useState("en");

  // Determine system dark preference
  const getSystemTheme = useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  }, []);

  // Apply theme to DOM (pure DOM side-effect)
  const applyThemeDOM = useCallback((targetTheme) => {
    if (typeof document === "undefined") return "light";

    const root = document.documentElement;
    const body = document.body;
    let actualTheme = targetTheme;

    if (targetTheme === "system") {
      actualTheme = getSystemTheme();
    }

    if (actualTheme === "dark") {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
      root.style.colorScheme = "dark";
      if (body) {
        body.classList.add("dark");
        body.setAttribute("data-theme", "dark");
      }
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
      root.style.colorScheme = "light";
      if (body) {
        body.classList.remove("dark");
        body.setAttribute("data-theme", "light");
      }
    }

    return actualTheme;
  }, [getSystemTheme]);

  // Initial load on client
  useEffect(() => {
    const savedTheme = localStorage.getItem("teacher_theme") || "system";
    const savedLang = localStorage.getItem("teacher_language") || "en";

    const actualTheme = applyThemeDOM(savedTheme);

    if (typeof document !== "undefined") {
      document.documentElement.lang = savedLang;
      document.documentElement.dir = savedLang === "ur" ? "rtl" : "ltr";
      if (savedLang === "ur") {
        document.documentElement.setAttribute("data-lang", "ur");
      } else {
        document.documentElement.removeAttribute("data-lang");
      }
    }

    queueMicrotask(() => {
      setThemeState(savedTheme);
      setResolvedTheme(actualTheme);
      setLanguageState(savedLang);
    });
  }, [applyThemeDOM]);

  // Listen to OS dark mode changes when theme === 'system'
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      if (theme === "system") {
        const actualTheme = applyThemeDOM("system");
        setResolvedTheme(actualTheme);
      }
    };

    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, [theme, applyThemeDOM]);

  const setTheme = (newTheme) => {
    setThemeState(newTheme);
    localStorage.setItem("teacher_theme", newTheme);
    const actualTheme = applyThemeDOM(newTheme);
    setResolvedTheme(actualTheme);
  };

  const toggleTheme = () => {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  };

  const setLanguage = (newLang) => {
    setLanguageState(newLang);
    localStorage.setItem("teacher_language", newLang);
    if (typeof document !== "undefined") {
      document.documentElement.lang = newLang;
      document.documentElement.dir = newLang === "ur" ? "rtl" : "ltr";
      if (newLang === "ur") {
        document.documentElement.setAttribute("data-lang", "ur");
      } else {
        document.documentElement.removeAttribute("data-lang");
      }
    }
  };

  // During SSR or pre-mount initial hydration, use 'en' to guarantee 100% server/client HTML match
  const activeLang = mounted ? language : "en";

  const t = (key) => {
    const langDict = translations[activeLang] || translations.en;
    return langDict[key] || translations.en[key] || key;
  };

  const translateSubject = (sub) => {
    if (activeLang === "ur") {
      return SUBJECT_URDU_MAP[sub] || sub;
    }
    return sub;
  };

  const translateClass = (cls) => {
    if (activeLang === "ur") {
      return CLASS_URDU_MAP[cls] || cls;
    }
    return cls;
  };

  const translateExamType = (type) => {
    if (activeLang === "ur") {
      return EXAM_TYPE_URDU_MAP[type] || type;
    }
    return type;
  };

  const translateMonth = (monthStr) => {
    if (activeLang === "ur") {
      return MONTH_URDU_MAP[monthStr] || monthStr;
    }
    return monthStr;
  };

  return (
    <TeacherPreferencesContext.Provider
      value={{
        theme,
        resolvedTheme,
        toggleTheme,
        setTheme,
        language: activeLang,
        setLanguage,
        t,
        translateSubject,
        translateClass,
        translateExamType,
        translateMonth,
        isRTL: activeLang === "ur",
        mounted,
      }}
    >
      {children}
    </TeacherPreferencesContext.Provider>
  );
}

export function useTeacherPreferences() {
  return useContext(TeacherPreferencesContext);
}