// Centralized Data Service for Module 18: Communication and Notifications
// Standardized in Ghanaian Cedi (GH₵)
import { getActiveSchoolId } from "../Platform Administration/schoolAdminAuth";

export const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ANN-2026-001",
    title: "Mid-Term Examination Timetable & Revision Guidelines Published",
    content: "The official academic timetable for the First Semester Mid-Term Examinations is now available. All Senior High School students (Grades 10 - 12) are advised to review examination hall allocations and adhere strictly to exam protocols. Morning sessions commence at 08:30 AM prompt.",
    targetAudience: "All (Students, Parents, Teachers)",
    category: "Academic",
    priority: "High",
    publishDate: "2026-11-20",
    expiresAt: "2026-12-05",
    authorName: "Dr. Kwame Nkrumah-Boateng (Academic Director)",
    isPinned: true,
    viewsCount: 642,
    status: "Published",
  },
  {
    id: "ANN-2026-002",
    title: "Annual Inter-House Athletics & Sports Festival 2026",
    content: "We are pleased to announce the 2026 Inter-House Track and Field Competition scheduled for Friday, December 4th at the El-Wak Sports Stadium. Parents, alumni, and guardians are cordially invited to cheer for Aggrey, Gbewaa, Nana Yaa Asantewaa, and Casely-Hayford Houses. Bus shuttles depart campus at 07:30 AM.",
    targetAudience: "All (Students, Parents, Teachers)",
    category: "Extracurricular",
    priority: "Normal",
    publishDate: "2026-11-22",
    expiresAt: "2026-12-04",
    authorName: "Coach Emmanuel Darko (Sports Master)",
    isPinned: true,
    viewsCount: 489,
    status: "Published",
  },
  {
    id: "ANN-2026-003",
    title: "Term 1 School Fees Clearance Notice & Payment Deadline",
    content: "All parents and guardians are kindly reminded that the deadline for clearing the second tranche of Term 1 tuition and boarding fees is Friday, November 28, 2026. Electronic receipts are generated automatically upon settlement via MTN Mobile Money or Bank Visa card.",
    targetAudience: "Parents and Guardians",
    category: "Finance & Fees",
    priority: "Urgent",
    publishDate: "2026-11-15",
    expiresAt: "2026-11-30",
    authorName: "Mr. Kwadwo Agyeman (Bursar)",
    isPinned: false,
    viewsCount: 820,
    status: "Published",
  },
  {
    id: "ANN-2026-004",
    title: "Senior Science Laboratory Practical Safety Protocols",
    content: "All Chemistry, Biology, and Physics students are required to wear compliant lab coats, safety goggles, and closed-toe footwear during afternoon practical assessments. No unauthorized reagents may leave Prep Room C.",
    targetAudience: "Senior High Students & Faculty",
    category: "Academic",
    priority: "Normal",
    publishDate: "2026-11-18",
    expiresAt: "2026-12-15",
    authorName: "Mrs. Evelyn Tetteh (Chief Lab Technologist)",
    isPinned: false,
    viewsCount: 310,
    status: "Published",
  },
];

export const INITIAL_MESSAGES = [
  {
    id: "MSG-2026-041",
    senderId: "USR-TCH-002",
    senderName: "Mrs. Grace Annan (Head of Mathematics)",
    senderRole: "Teacher",
    recipientType: "Class Group",
    recipientName: "Grade 10 Science (Grade 10-A)",
    recipientCount: 35,
    subject: "Calculus & Quadratic Functions Homework Clarification",
    body: "Dear Grade 10-A students, please note that question 4b on page 142 requires using the quadratic formula rather than factoring by grouping. Ensure your step-by-step working is uploaded to the portal by 6:00 PM Thursday.",
    priority: "Normal",
    channels: ["In-App", "Email"],
    sentAt: "2026-11-25 14:15",
    status: "Sent",
  },
  {
    id: "MSG-2026-042",
    senderId: "USR-ADM-001",
    senderName: "Vice Principal Academic Affairs",
    senderRole: "Administrator",
    recipientType: "Individual Parent",
    recipientName: "Nana Osei Prempeh (Guardian of Abena Mansa)",
    recipientEmail: "nana.prempeh@ghcorp.com",
    recipientPhone: "+233 24 551 2290",
    subject: "Commendation: Outstanding Performance in Inter-School Debate",
    body: "Dear Mr. Prempeh, we are proud to inform you that your daughter Abena Mansa Prempeh led the St. Mary debate delegation to victory at the Greater Accra Invitational Championship today. Her leadership and oratory skills were exemplary.",
    priority: "High",
    channels: ["In-App", "Email", "SMS"],
    sentAt: "2026-11-26 10:30",
    status: "Delivered",
  },
  {
    id: "MSG-2026-043",
    senderId: "USR-BUR-001",
    senderName: "School Bursary Accounts",
    senderRole: "Bursar",
    recipientType: "Role Group",
    recipientName: "All Grade 11 Parents",
    recipientCount: 68,
    subject: "Term 1 Field Trip Logistics & Insurance Fee Receipt",
    body: "Dear Grade 11 Parents, payment receipts for the Akosombo Hydroelectric Power Plant geographical study excursion have been verified. Departure is slated for Saturday 06:45 AM from Kensington Gate 1.",
    priority: "Normal",
    channels: ["Email", "SMS"],
    sentAt: "2026-11-24 09:00",
    status: "Delivered",
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: "NTF-2026-101",
    title: "Assignment Graded: WASSCE Physics Mock Trial",
    message: "Mr. Isaac Osei has graded your Elective Physics mechanics assignment. Your score: 94/100 (A1).",
    category: "Academic",
    priority: "Normal",
    timeAgo: "25 minutes ago",
    date: "2026-11-26 09:45",
    isRead: false,
    actionUrl: "/student-portal/assignments",
  },
  {
    id: "NTF-2026-102",
    title: "Official Receipt: School Fees Payment Confirmed",
    message: "A payment of GH₵2,500.00 via MTN MoMo for invoice INV-2026-001 has been credited to your account.",
    category: "Finance",
    priority: "Normal",
    timeAgo: "2 hours ago",
    date: "2026-11-26 08:10",
    isRead: false,
    actionUrl: "/student-portal/fees",
  },
  {
    id: "NTF-2026-103",
    title: "Attendance Check-In Logged",
    message: "Morning gate check-in confirmed at 07:42 AM today at Kensington Central Gate.",
    category: "Attendance",
    priority: "Low",
    timeAgo: "3 hours ago",
    date: "2026-11-26 07:42",
    isRead: true,
    actionUrl: "/student-portal/attendance",
  },
  {
    id: "NTF-2026-104",
    title: "Urgent: Parent-Teacher Academic Conference",
    message: "Academic performance review for Term 1 scheduled for Saturday, Dec 6th. Confirm your attendance slot.",
    category: "Urgent",
    priority: "Urgent",
    timeAgo: "1 day ago",
    date: "2026-11-25 15:00",
    isRead: true,
    actionUrl: "/parent-portal/calendar",
  },
  {
    id: "NTF-2026-105",
    title: "System Maintenance Scheduled",
    message: "Cloud database backup will take place at 11:30 PM tonight. System response will be momentarily throttled for 10 minutes.",
    category: "System",
    priority: "Normal",
    timeAgo: "1 day ago",
    date: "2026-11-25 12:00",
    isRead: true,
    actionUrl: "#",
  },
];

export const INITIAL_EMAIL_LOGS = [
  {
    id: "EML-2026-801",
    recipientEmail: "nana.prempeh@ghcorp.com",
    recipientName: "Nana Osei Prempeh",
    studentName: "Abena Mansa Prempeh",
    subject: "St. Mary Academy: Admission Confirmation & Term 1 Orientation Letter",
    template: "Admission Acceptance Letter",
    status: "Delivered",
    sentAt: "2026-11-24 11:15:22",
    deliveredAt: "2026-11-24 11:15:28",
    openStatus: "Opened (2026-11-24 11:22)",
    clicks: 3,
    type: "Automated System Email",
  },
  {
    id: "EML-2026-802",
    recipientEmail: "dr.kfrimpong@korlebu.org",
    recipientName: "Dr. Kwadwo Frimpong",
    studentName: "Kofi Boateng Frimpong",
    subject: "St. Mary Academy: Term 1 Official Fee Invoice Statement (GH₵1,800.00)",
    template: "School Fee Invoice Statement",
    status: "Delivered",
    sentAt: "2026-11-20 08:30:10",
    deliveredAt: "2026-11-20 08:30:16",
    openStatus: "Opened (2026-11-20 09:05)",
    clicks: 1,
    type: "Bursary Notification",
  },
  {
    id: "EML-2026-803",
    recipientEmail: "all-parents@stmary-academy.edu.gh",
    recipientName: "SHS 1 & 2 Parents Broadcast",
    studentName: "General Broadcast",
    subject: "Important: Revised Cambridge & WASSCE Academic Calendar Term 1",
    template: "School Newsletter & Calendar Update",
    status: "Delivered",
    sentAt: "2026-11-18 16:45:00",
    deliveredAt: "2026-11-18 16:45:12",
    openStatus: "84% Open Rate (192/228)",
    clicks: 145,
    type: "Broadcast Campaign",
  },
  {
    id: "EML-2026-804",
    recipientEmail: "kwame.mensah@ghana-mail.com",
    recipientName: "Kwame Mensah",
    studentName: "Kwesi Mensah",
    subject: "Reminder: Unexcused Absence Alert for 2026-11-19",
    template: "Student Absence Alert",
    status: "Bounced",
    sentAt: "2026-11-19 10:00:15",
    deliveredAt: "Failed (Mailbox full)",
    openStatus: "Unopened",
    clicks: 0,
    type: "Automated Attendance Alert",
  },
];

export const INITIAL_SMS_LOGS = [
  {
    id: "SMS-2026-901",
    recipientPhone: "+233 24 551 2290",
    recipientName: "Nana Osei Prempeh",
    studentName: "Abena Mansa Prempeh",
    messageText: "ST. MARY ACADEMY: Abena Mansa arrived safely and checked in at Kensington Gate at 07:42 AM. Have a productive day!",
    characterCount: 114,
    smsUnits: 1,
    costCedi: 0.08,
    costFormatted: "GH₵0.08",
    gateway: "MTN Ghana SMS Gateway",
    status: "Delivered",
    sentAt: "2026-11-26 07:43:02",
  },
  {
    id: "SMS-2026-902",
    recipientPhone: "+233 20 882 1100",
    recipientName: "Dr. Kwadwo Frimpong",
    studentName: "Kofi Boateng Frimpong",
    messageText: "ST. MARY BURSARY: Official Receipt #RCP-2026-8802. GH₵1,800.00 received via Visa card for Kofi Boateng. Term 1 Balance: GH₵0.00. Thank you.",
    characterCount: 148,
    smsUnits: 1,
    costCedi: 0.08,
    costFormatted: "GH₵0.08",
    gateway: "Telecel Ghana SMS Gateway",
    status: "Delivered",
    sentAt: "2026-11-25 14:20:19",
  },
  {
    id: "SMS-2026-903",
    recipientPhone: "+233 54 119 4433",
    recipientName: "Mrs. Cynthia Sutherland",
    studentName: "Miriam Sutherland",
    messageText: "ST. MARY ALERT: Reminder - Parent-Teacher Consultation Day is Saturday 6th Dec. Please book your teacher slot in the Parent Portal.",
    characterCount: 136,
    smsUnits: 1,
    costCedi: 0.08,
    costFormatted: "GH₵0.08",
    gateway: "AT Ghana Gateway",
    status: "Delivered",
    sentAt: "2026-11-24 16:00:05",
  },
  {
    id: "SMS-2026-904",
    recipientPhone: "+233 27 700 8812",
    recipientName: "Mr. Emmanuel K. Darko",
    studentName: "Kwame Darko",
    messageText: "ST. MARY ATTENDANCE: Kwame was marked absent today 2026-11-26 without prior notice. Please contact administration on +233 30 277 8899.",
    characterCount: 144,
    smsUnits: 1,
    costCedi: 0.08,
    costFormatted: "GH₵0.08",
    gateway: "MTN Ghana SMS Gateway",
    status: "Delivered",
    sentAt: "2026-11-26 09:15:30",
  },
];

export const INITIAL_TEMPLATES = [
  {
    id: "TMP-001",
    name: "Tuition Fee Due Reminder",
    category: "Finance",
    channel: "SMS & Email",
    subject: "St. Mary Academy: Tuition Fee Due Reminder for {{student_name}}",
    body: "Dear {{guardian_name}}, this is a friendly reminder that the Term {{term}} school fee balance of {{amount_due}} for {{student_name}} is due on {{due_date}}. Payments can be settled via MTN MoMo (*170#) or the online portal.",
    variables: ["{{guardian_name}}", "{{student_name}}", "{{term}}", "{{amount_due}}", "{{due_date}}"],
    isActive: true,
    lastUsed: "2026-11-25",
  },
  {
    id: "TMP-002",
    name: "Student Absence Alert",
    category: "Attendance",
    channel: "SMS",
    subject: "St. Mary Academy: Absence Notification",
    body: "ST. MARY ALERT: {{student_name}} was marked absent today {{attendance_date}} for morning roll call. If this absence is excused, please notify the class teacher.",
    variables: ["{{student_name}}", "{{attendance_date}}"],
    isActive: true,
    lastUsed: "2026-11-26",
  },
  {
    id: "TMP-003",
    name: "Examination Results Publication Notice",
    category: "Academic",
    channel: "Email & In-App",
    subject: "Official Academic Report Card Published: {{term}} - {{student_name}}",
    body: "Dear {{guardian_name}}, the official terminal examination report card for {{student_name}} (Grade {{grade_level}}) is now published on the St. Mary portal. Your ward attained GPA {{gpa}}.",
    variables: ["{{guardian_name}}", "{{student_name}}", "{{grade_level}}", "{{term}}", "{{gpa}}"],
    isActive: true,
    lastUsed: "2026-11-15",
  },
  {
    id: "TMP-004",
    name: "Emergency School Closure or Weather Advisory",
    category: "Emergency",
    channel: "SMS Broadcast & In-App",
    subject: "ST. MARY URGENT NOTICE: {{advisory_title}}",
    body: "URGENT ADVISORY: Due to {{reason}}, school campus will remain closed on {{date_affected}}. Online Zoom lectures will proceed per normal timetable.",
    variables: ["{{advisory_title}}", "{{reason}}", "{{date_affected}}"],
    isActive: true,
    lastUsed: "2026-09-22",
  },
  {
    id: "TMP-005",
    name: "Admission Offer & Acceptance Letter",
    category: "Admissions",
    channel: "Email",
    subject: "Offer of Admission to St. Mary International Academy: {{student_name}}",
    body: "Dear {{guardian_name}}, on behalf of the Board of Governors, we are delighted to offer {{student_name}} admission into {{grade_level}} ({{stream}}) for the 2026/2027 academic year.",
    variables: ["{{guardian_name}}", "{{student_name}}", "{{grade_level}}", "{{stream}}"],
    isActive: true,
    lastUsed: "2026-11-22",
  },
];

export const INITIAL_COMMUNICATION_HISTORY = [
  {
    id: "LOG-2026-1001",
    timestamp: "2026-11-26 10:30:15",
    channel: "In-App & Email",
    recipient: "Nana Osei Prempeh (nana.prempeh@ghcorp.com)",
    type: "Individual Commendation",
    title: "Commendation: Outstanding Performance in Inter-School Debate",
    sender: "Vice Principal Academic Affairs",
    status: "Delivered",
    cost: "GH₵0.00",
  },
  {
    id: "LOG-2026-1002",
    timestamp: "2026-11-26 09:15:30",
    channel: "SMS",
    recipient: "+233 27 700 8812 (Mr. Emmanuel K. Darko)",
    type: "Absence Alert",
    title: "Unexcused Absence Alert for Kwame Darko",
    sender: "Automated Attendance System",
    status: "Delivered",
    cost: "GH₵0.08",
  },
  {
    id: "LOG-2026-1003",
    timestamp: "2026-11-26 07:43:02",
    channel: "SMS",
    recipient: "+233 24 551 2290 (Nana Osei Prempeh)",
    type: "Gate Check-In Notice",
    title: "Morning Arrival Confirmation - Abena Mansa",
    sender: "Gate Access Security Terminal",
    status: "Delivered",
    cost: "GH₵0.08",
  },
  {
    id: "LOG-2026-1004",
    timestamp: "2026-11-25 14:15:00",
    channel: "Email & In-App",
    recipient: "Grade 10 Science (35 Recipients)",
    type: "Class Homework Clarification",
    title: "Calculus & Quadratic Functions Homework Clarification",
    sender: "Mrs. Grace Annan (Head of Mathematics)",
    status: "Delivered",
    cost: "GH₵0.00",
  },
  {
    id: "LOG-2026-1005",
    timestamp: "2026-11-24 11:15:22",
    channel: "Email",
    recipient: "nana.prempeh@ghcorp.com",
    type: "Admission Letter",
    title: "Admission Confirmation & Term 1 Orientation Letter",
    sender: "Admissions Directorate",
    status: "Delivered",
    cost: "GH₵0.00",
  },
  {
    id: "LOG-2026-1006",
    timestamp: "2026-11-22 09:00:00",
    channel: "Announcement",
    recipient: "Entire School Community (1,240 Users)",
    type: "School Notice",
    title: "Annual Inter-House Athletics & Sports Festival 2026",
    sender: "Coach Emmanuel Darko (Sports Master)",
    status: "Published",
    cost: "GH₵0.00",
  },
];

export const SMS_GATEWAY_METRICS = {
  accountBalanceCedi: 450.0,
  balanceFormatted: "GH₵450.00",
  smsRemaining: 5625,
  ratePerSmsCedi: 0.08,
  rateFormatted: "GH₵0.08 / SMS",
  connectedGateway: "Hubtel & MTN Ghana SMS API",
  gatewayStatus: "Operational (Latency: 42ms)",
  messagesSentToday: 64,
  messagesSentThisMonth: 1840,
  deliverySuccessRate: "99.4%",
};

// Storage keys
const STORAGE_KEYS = {
  ANNOUNCEMENTS: "school_announcements_db",
  MESSAGES: "school_messages_db",
  NOTIFICATIONS: "school_notifications_db",
  EMAIL_LOGS: "school_email_logs_db",
  SMS_LOGS: "school_sms_logs_db",
  TEMPLATES: "school_templates_db",
  COMM_HISTORY: "school_comm_history_db",
  SMS_GATEWAY: "school_sms_gateway_db",
};

// Initialization and helper functions - Scoped by active school tenant
export function getStoredAnnouncements(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.ANNOUNCEMENTS}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_ANNOUNCEMENTS.filter((a) => !a.schoolId || a.schoolId === targetId);
  } catch (e) {
    return INITIAL_ANNOUNCEMENTS.filter((a) => !a.schoolId || a.schoolId === targetId);
  }
}

export function saveAnnouncements(list, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    localStorage.setItem(`${STORAGE_KEYS.ANNOUNCEMENTS}_${targetId}`, JSON.stringify(list));
    window.dispatchEvent(new Event("schoolsystem_announcements_updated"));
  } catch (e) {
    console.error("Failed to save announcements", e);
  }
}

export function getStoredMessages(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.MESSAGES}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_MESSAGES.filter((m) => !m.schoolId || m.schoolId === targetId);
  } catch (e) {
    return INITIAL_MESSAGES.filter((m) => !m.schoolId || m.schoolId === targetId);
  }
}

export function saveMessages(list, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    localStorage.setItem(`${STORAGE_KEYS.MESSAGES}_${targetId}`, JSON.stringify(list));
    window.dispatchEvent(new Event("schoolsystem_messages_updated"));
  } catch (e) {
    console.error("Failed to save messages", e);
  }
}

export function getStoredNotifications(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.NOTIFICATIONS}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_NOTIFICATIONS.filter((n) => !n.schoolId || n.schoolId === targetId);
  } catch (e) {
    return INITIAL_NOTIFICATIONS.filter((n) => !n.schoolId || n.schoolId === targetId);
  }
}

export function saveNotifications(list, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    localStorage.setItem(`${STORAGE_KEYS.NOTIFICATIONS}_${targetId}`, JSON.stringify(list));
    window.dispatchEvent(new Event("schoolsystem_notifications_updated"));
  } catch (e) {
    console.error("Failed to save notifications", e);
  }
}

export function getStoredEmailLogs(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.EMAIL_LOGS}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_EMAIL_LOGS.filter((e) => !e.schoolId || e.schoolId === targetId);
  } catch (e) {
    return INITIAL_EMAIL_LOGS.filter((e) => !e.schoolId || e.schoolId === targetId);
  }
}

export function saveEmailLogs(list, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    localStorage.setItem(`${STORAGE_KEYS.EMAIL_LOGS}_${targetId}`, JSON.stringify(list));
    window.dispatchEvent(new Event("schoolsystem_emails_updated"));
  } catch (e) {
    console.error("Failed to save email logs", e);
  }
}

export function getStoredSmsLogs(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.SMS_LOGS}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_SMS_LOGS.filter((s) => !s.schoolId || s.schoolId === targetId);
  } catch (e) {
    return INITIAL_SMS_LOGS.filter((s) => !s.schoolId || s.schoolId === targetId);
  }
}

export function saveSmsLogs(list, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    localStorage.setItem(`${STORAGE_KEYS.SMS_LOGS}_${targetId}`, JSON.stringify(list));
    window.dispatchEvent(new Event("schoolsystem_sms_updated"));
  } catch (e) {
    console.error("Failed to save SMS logs", e);
  }
}

export function getStoredTemplates(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.TEMPLATES}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_TEMPLATES.filter((t) => !t.schoolId || t.schoolId === targetId);
  } catch (e) {
    return INITIAL_TEMPLATES.filter((t) => !t.schoolId || t.schoolId === targetId);
  }
}

export function saveTemplates(list, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    localStorage.setItem(`${STORAGE_KEYS.TEMPLATES}_${targetId}`, JSON.stringify(list));
    window.dispatchEvent(new Event("schoolsystem_templates_updated"));
  } catch (e) {
    console.error("Failed to save templates", e);
  }
}

export function getStoredCommHistory(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.COMM_HISTORY}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_COMMUNICATION_HISTORY.filter((c) => !c.schoolId || c.schoolId === targetId);
  } catch (e) {
    return INITIAL_COMMUNICATION_HISTORY.filter((c) => !c.schoolId || c.schoolId === targetId);
  }
}

export function saveCommHistory(list, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    localStorage.setItem(`${STORAGE_KEYS.COMM_HISTORY}_${targetId}`, JSON.stringify(list));
    window.dispatchEvent(new Event("schoolsystem_comm_history_updated"));
  } catch (e) {
    console.error("Failed to save comm history", e);
  }
}
