// Centralized Data Service for Module: Admission and Enrollment
// Standardized in Ghanaian Cedi (GH₵)
import { getActiveSchoolId } from "../Platform Administration/schoolAdminAuth";

export const INITIAL_APPLICANTS = [
  {
    id: "APP-2026-101",
    schoolId: "SCH-001",
    fullName: "Abena Mansa Prempeh",
    firstName: "Abena",
    lastName: "Prempeh",
    gender: "Female",
    dob: "2010-03-15",
    nationality: "Ghanaian",
    nationalId: "GHA-7892103-2",
    targetGrade: "Grade 10",
    stream: "General Science",
    academicYear: "2026/2027",
    boardingStatus: "Boarding Student",
    previousSchool: "Achimota Basic School, Accra",
    entryExamScore: 88,
    beceAggregate: 7, // 1 is best, 6-7 is stellar in Ghana
    guardianName: "Nana Osei Prempeh",
    guardianRelation: "Father",
    guardianPhone: "+233 24 551 2290",
    guardianEmail: "nana.prempeh@ghcorp.com",
    address: "Plot 14, Airport Residential Area, Accra",
    applicationFeePaid: true,
    applicationFeeAmount: "GH₵250.00",
    feeReceipt: "RCP-ADM-8810",
    submissionDate: "2026-11-04",
    status: "Accepted", // 'Pending Review', 'Under Review', 'Accepted', 'Waitlisted', 'Rejected'
    reviewScores: {
      academicScore: 36, // out of 40
      entranceExam: 37,  // out of 40
      interviewScore: 19, // out of 20
      compositeRating: 92, // out of 100
      reviewer: "Mrs. Gertrude Addo (Admissions Dean)",
      reviewDate: "2026-11-10",
      comments: "Exceptional mastery in mathematics and integrated science. Eloquent and poised during interview.",
    },
    admissionDecision: {
      decision: "Accepted",
      date: "2026-11-12",
      decidedBy: "Dame Eleanor Vance (Headmistress)",
      assignedClass: "Grade 10-A (Secondary Science)",
      house: "St. Patrick (Green House)",
      reportingDate: "2027-01-12",
      tuitionDeposit: "GH₵2,500.00",
      scholarshipAward: "GH₵500.00 (Merit Waiver)",
      letterGenerated: true,
    },
    enrollment: {
      status: "Enrolled", // 'Pending Confirmation', 'Enrolled', 'Declined'
      enrolledDate: "2026-11-16",
      generatedStudentId: "STU-SMIA-042",
      rollNumber: "10A-18",
      tuitionDepositPaid: true,
      medicalClearanceReceived: true,
      codeOfConductSigned: true,
    },
    documents: [
      { name: "Birth_Certificate_Prempeh.pdf", size: "1.4 MB", verified: true },
      { name: "BECE_Official_Result_Slip.pdf", size: "850 KB", verified: true },
      { name: "Passport_Photo_Abena.jpg", size: "320 KB", verified: true },
      { name: "Former_School_Testimonial.pdf", size: "1.1 MB", verified: true },
    ],
  },
  {
    id: "APP-2026-102",
    schoolId: "SCH-001",
    fullName: "Kofi Boateng Frimpong",
    firstName: "Kofi",
    lastName: "Frimpong",
    gender: "Male",
    dob: "2009-11-20",
    nationality: "Ghanaian",
    nationalId: "GHA-9912048-5",
    targetGrade: "Grade 11",
    stream: "General Science",
    academicYear: "2026/2027",
    boardingStatus: "Day Student",
    previousSchool: "Presbyterian Boys' Secondary School, Legon",
    entryExamScore: 94,
    beceAggregate: 6,
    guardianName: "Dr. Kwadwo Frimpong",
    guardianRelation: "Father",
    guardianPhone: "+233 20 882 1100",
    guardianEmail: "dr.kfrimpong@korlebu.org",
    address: "22 East Legon Hills, Accra",
    applicationFeePaid: true,
    applicationFeeAmount: "GH₵250.00",
    feeReceipt: "RCP-ADM-8811",
    submissionDate: "2026-11-08",
    status: "Accepted",
    reviewScores: {
      academicScore: 39,
      entranceExam: 38,
      interviewScore: 19,
      compositeRating: 96,
      reviewer: "Dr. Kwabena Asante (Academic Dean)",
      reviewDate: "2026-11-14",
      comments: "Outstanding aptitude in physics and robotics. Former national robotics olympiad participant.",
    },
    admissionDecision: {
      decision: "Accepted",
      date: "2026-11-15",
      decidedBy: "Dame Eleanor Vance (Headmistress)",
      assignedClass: "Grade 11-A (Advanced Science)",
      house: "St. George (Blue House)",
      reportingDate: "2027-01-12",
      tuitionDeposit: "GH₵2,500.00",
      scholarshipAward: "GH₵1,000.00 (STEM Presidential Waiver)",
      letterGenerated: true,
    },
    enrollment: {
      status: "Pending Confirmation",
      enrolledDate: null,
      generatedStudentId: null,
      rollNumber: null,
      tuitionDepositPaid: true,
      medicalClearanceReceived: true,
      codeOfConductSigned: false,
    },
    documents: [
      { name: "Birth_Cert_Kofi_Frimpong.pdf", size: "1.2 MB", verified: true },
      { name: "WASSCE_Elective_Mock_Transcript.pdf", size: "1.5 MB", verified: true },
      { name: "Passport_Photo_Kofi.png", size: "450 KB", verified: true },
    ],
  },
  {
    id: "APP-2026-103",
    schoolId: "SCH-001",
    fullName: "Miriam Esi Sutherland",
    firstName: "Miriam",
    lastName: "Sutherland",
    gender: "Female",
    dob: "2010-06-18",
    nationality: "Ghanaian",
    nationalId: "GHA-6641920-8",
    targetGrade: "Grade 10",
    stream: "General Arts & Literature",
    academicYear: "2026/2027",
    boardingStatus: "Boarding Student",
    previousSchool: "SOS Hermann Gmeiner International College, Tema",
    entryExamScore: 82,
    beceAggregate: 8,
    guardianName: "Evelyn Sutherland",
    guardianRelation: "Mother",
    guardianPhone: "+233 24 990 4422",
    guardianEmail: "e.sutherland@unicef.org",
    address: "Comm 6, Tema / Ridge, Accra",
    applicationFeePaid: true,
    applicationFeeAmount: "GH₵250.00",
    feeReceipt: "RCP-ADM-8812",
    submissionDate: "2026-11-12",
    status: "Under Review",
    reviewScores: {
      academicScore: 32,
      entranceExam: 33,
      interviewScore: 18,
      compositeRating: 83,
      reviewer: "Mrs. Clara Oswald (Faculty Lead)",
      reviewDate: "2026-11-17",
      comments: "Strong command of written English and creative literature. Very expressive.",
    },
    admissionDecision: null,
    enrollment: null,
    documents: [
      { name: "Birth_Certificate_Miriam.pdf", size: "1.1 MB", verified: true },
      { name: "Transcript_SOS_HGIC.pdf", size: "2.3 MB", verified: true },
      { name: "Passport_Photograph.jpg", size: "510 KB", verified: true },
    ],
  },
  {
    id: "APP-2026-104",
    schoolId: "SCH-001",
    fullName: "Kwesi Emmanuel Darko",
    firstName: "Kwesi",
    lastName: "Darko",
    gender: "Male",
    dob: "2012-09-02",
    nationality: "Ghanaian",
    nationalId: "GHA-5521094-1",
    targetGrade: "Grade 8",
    stream: "Middle School Division",
    academicYear: "2026/2027",
    boardingStatus: "Day Student",
    previousSchool: "Lincoln Community School, Accra",
    entryExamScore: 78,
    beceAggregate: null,
    guardianName: "Samuel Darko",
    guardianRelation: "Father",
    guardianPhone: "+233 20 441 9911",
    guardianEmail: "s.darko@telecom.gh",
    address: "Cantonments Road, Accra",
    applicationFeePaid: true,
    applicationFeeAmount: "GH₵250.00",
    feeReceipt: "RCP-ADM-8813",
    submissionDate: "2026-11-15",
    status: "Pending Review",
    reviewScores: null,
    admissionDecision: null,
    enrollment: null,
    documents: [
      { name: "Birth_Certificate_Kwesi.pdf", size: "980 KB", verified: false },
      { name: "Grade_7_Academic_Report.pdf", size: "1.8 MB", verified: true },
    ],
  },
  {
    id: "APP-2026-105",
    schoolId: "SCH-001",
    fullName: "Derrick Nii Armah Tagoe",
    firstName: "Derrick",
    lastName: "Tagoe",
    gender: "Male",
    dob: "2010-01-25",
    nationality: "Ghanaian",
    nationalId: "GHA-3310945-7",
    targetGrade: "Grade 10",
    stream: "Business & Accounting",
    academicYear: "2026/2027",
    boardingStatus: "Boarding Student",
    previousSchool: "Morning Star International School, Cantonments",
    entryExamScore: 68,
    beceAggregate: 14,
    guardianName: "Vida Tagoe",
    guardianRelation: "Mother",
    guardianPhone: "+233 24 330 8877",
    guardianEmail: "vida.tagoe@ghanaoil.com",
    address: "Osu Ringway Estate, Accra",
    applicationFeePaid: true,
    applicationFeeAmount: "GH₵250.00",
    feeReceipt: "RCP-ADM-8814",
    submissionDate: "2026-11-16",
    status: "Waitlisted",
    reviewScores: {
      academicScore: 26,
      entranceExam: 27,
      interviewScore: 15,
      compositeRating: 68,
      reviewer: "Mr. Harrison Sterling (Business Dept)",
      reviewDate: "2026-11-18",
      comments: "Shows enthusiasm for business economics, but math foundation requires remedial support.",
    },
    admissionDecision: {
      decision: "Waitlisted",
      date: "2026-11-18",
      decidedBy: "Admissions Selection Board",
      assignedClass: "Pending Seat Availability",
      house: "Unassigned",
      reportingDate: "—",
      tuitionDeposit: "—",
      scholarshipAward: "None",
      letterGenerated: false,
    },
    enrollment: null,
    documents: [
      { name: "Birth_Cert_Tagoe.pdf", size: "1.0 MB", verified: true },
      { name: "BECE_Slip_Derrick.pdf", size: "820 KB", verified: true },
    ],
  },
  {
    id: "APP-OHS-201",
    schoolId: "SCH-002",
    fullName: "Liam Bouchard",
    firstName: "Liam",
    lastName: "Bouchard",
    gender: "Male",
    dob: "2010-04-14",
    nationality: "Canadian",
    nationalId: "CAN-4910283-9",
    targetGrade: "Grade 10",
    stream: "AP Science & Math",
    academicYear: "2026/2027",
    boardingStatus: "Day Student",
    previousSchool: "Rosedale Junior Academy, Toronto",
    entryExamScore: 92,
    beceAggregate: null,
    guardianName: "Helene Bouchard",
    guardianRelation: "Mother",
    guardianPhone: "+1 (416) 555-3211",
    guardianEmail: "helene.b@bouchard.ca",
    address: "180 Avenue Rd, Toronto, ON",
    applicationFeePaid: true,
    applicationFeeAmount: "GH₵250.00",
    feeReceipt: "RCP-OHS-4401",
    submissionDate: "2026-11-10",
    status: "Accepted",
    reviewScores: {
      academicScore: 38,
      entranceExam: 36,
      interviewScore: 19,
      compositeRating: 93,
      reviewer: "Dr. Jonathan Hayes (Academic Director)",
      reviewDate: "2026-11-12",
      comments: "Exceptional calculus and physics aptitude.",
    },
    admissionDecision: {
      decision: "Accepted",
      date: "2026-11-14",
      decidedBy: "Dr. Jonathan Hayes",
      assignedClass: "Grade 10 Advanced AP",
      house: "Maple House",
      reportingDate: "2027-01-15",
      tuitionDeposit: "GH₵2,800.00",
      scholarshipAward: "None",
      letterGenerated: true,
    },
    enrollment: {
      status: "Enrolled",
      enrolledDate: "2026-11-18",
      generatedStudentId: "STU-OHS-004",
      rollNumber: "10-15",
      tuitionDepositPaid: true,
      medicalClearanceReceived: true,
      codeOfConductSigned: true,
    },
    documents: [
      { name: "Transcript_Liam_Bouchard.pdf", size: "1.2 MB", verified: true },
    ],
  },
  {
    id: "APP-OHS-202",
    schoolId: "SCH-002",
    fullName: "Seraphina Lin",
    firstName: "Seraphina",
    lastName: "Lin",
    gender: "Female",
    dob: "2010-09-19",
    nationality: "Canadian",
    nationalId: "CAN-8821904-2",
    targetGrade: "Grade 10",
    stream: "International Baccalaureate",
    academicYear: "2026/2027",
    boardingStatus: "Day Student",
    previousSchool: "Toronto French School",
    entryExamScore: 89,
    beceAggregate: null,
    guardianName: "Dr. Wei Lin",
    guardianRelation: "Father",
    guardianPhone: "+1 (416) 555-9088",
    guardianEmail: "wei.lin@uhn.ca",
    address: "92 Forest Hill Rd, Toronto, ON",
    applicationFeePaid: true,
    applicationFeeAmount: "GH₵250.00",
    feeReceipt: "RCP-OHS-4402",
    submissionDate: "2026-11-14",
    status: "Pending Review",
    reviewScores: null,
    admissionDecision: null,
    enrollment: null,
    documents: [
      { name: "Lin_Seraphina_Report.pdf", size: "940 KB", verified: true },
    ],
  },
  {
    id: "APP-GWP-301",
    schoolId: "SCH-003",
    fullName: "Jackson Miller",
    firstName: "Jackson",
    lastName: "Miller",
    gender: "Male",
    dob: "2011-02-11",
    nationality: "American",
    nationalId: "USA-5529104-TX",
    targetGrade: "Grade 9",
    stream: "Engineering & Robotics",
    academicYear: "2026/2027",
    boardingStatus: "Day Student",
    previousSchool: "Austin Ridge Academy",
    entryExamScore: 91,
    beceAggregate: null,
    guardianName: "Bradley Miller",
    guardianRelation: "Father",
    guardianPhone: "+1 (512) 555-7722",
    guardianEmail: "bmiller@austineng.com",
    address: "505 Barton Springs Rd, Austin, TX",
    applicationFeePaid: true,
    applicationFeeAmount: "GH₵250.00",
    feeReceipt: "RCP-GWP-5501",
    submissionDate: "2026-11-16",
    status: "Accepted",
    reviewScores: {
      academicScore: 37,
      entranceExam: 38,
      interviewScore: 18,
      compositeRating: 93,
      reviewer: "Harrison Sterling, M.Ed.",
      reviewDate: "2026-11-18",
      comments: "Outstanding builder and programmer.",
    },
    admissionDecision: {
      decision: "Accepted",
      date: "2026-11-19",
      decidedBy: "Harrison Sterling",
      assignedClass: "Freshman STEM-A",
      house: "Cedar House",
      reportingDate: "2027-01-10",
      tuitionDeposit: "GH₵2,400.00",
      scholarshipAward: "None",
      letterGenerated: true,
    },
    enrollment: {
      status: "Enrolled",
      enrolledDate: "2026-11-20",
      generatedStudentId: "STU-GWP-003",
      rollNumber: "09-12",
      tuitionDepositPaid: true,
      medicalClearanceReceived: true,
      codeOfConductSigned: true,
    },
    documents: [
      { name: "Miller_STEM_Certificate.pdf", size: "850 KB", verified: true },
    ],
  },
];

const STORAGE_KEY = "sms_admissions_applicants_storage";

export function getAllApplicantsRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    return INITIAL_APPLICANTS;
  } catch {
    return INITIAL_APPLICANTS;
  }
}

/**
 * Retrieve applicants, strictly scoped by schoolId.
 * If targetSchoolId is not provided, defaults to active school admin's schoolId.
 * Pass "ALL" to get all applicants across all schools (platform super admin only).
 */
export function getApplicants(targetSchoolId) {
  const all = getAllApplicantsRaw();
  if (targetSchoolId === "ALL") return all;
  const currentSchool = targetSchoolId || getActiveSchoolId() || "SCH-001";
  return all.filter((a) => (a.schoolId || "SCH-001") === currentSchool);
}

export function saveApplicants(data, targetSchoolId) {
  let listToPersist = data;
  if (targetSchoolId !== "ALL") {
    const currentSchool = targetSchoolId || getActiveSchoolId() || "SCH-001";
    const otherSchools = getAllApplicantsRaw().filter((a) => (a.schoolId || "SCH-001") !== currentSchool);
    const taggedCurrent = data.map((a) => ({ ...a, schoolId: a.schoolId || currentSchool }));
    listToPersist = [...taggedCurrent, ...otherSchools];
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(listToPersist));
  window.dispatchEvent(new CustomEvent("admissionsDataChanged", { detail: data }));
}

export function saveApplicant(applicant) {
  const all = getAllApplicantsRaw();
  const schoolId = applicant.schoolId || getActiveSchoolId() || "SCH-001";
  const updatedRecord = { ...applicant, schoolId };
  const idx = all.findIndex((a) => a.id === updatedRecord.id);
  const updatedList = idx >= 0 ? all.map((a, i) => (i === idx ? updatedRecord : a)) : [updatedRecord, ...all];
  saveApplicants(updatedList, "ALL");
  return updatedRecord;
}

export function getApplicantById(id, targetSchoolId) {
  const all = getAllApplicantsRaw();
  if (targetSchoolId === "ALL") {
    return all.find((a) => a.id === id) || null;
  }
  const currentSchool = targetSchoolId || getActiveSchoolId() || "SCH-001";
  return all.find((a) => a.id === id && (a.schoolId || "SCH-001") === currentSchool) || null;
}

/**
 * Sync with PostgreSQL Backend API when online (scoped by school)
 */
export async function syncWithPostgres() {
  try {
    const schoolId = getActiveSchoolId();
    const res = await fetch("http://localhost:5000/api/admissions", {
      headers: { "X-School-Id": schoolId }
    });
    if (!res.ok) return null;
    const remoteData = await res.json();
    if (Array.isArray(remoteData) && remoteData.length > 0) {
      // Merge remote school applicants with local store
      const all = getAllApplicantsRaw().filter(a => (a.schoolId || "SCH-001") !== schoolId);
      const merged = [...remoteData, ...all];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      window.dispatchEvent(new CustomEvent("admissionsDataChanged", { detail: remoteData }));
      return { synced: true, count: remoteData.length };
    }
  } catch (err) {
    return { synced: false, error: err.message };
  }
}

export function getAdmissionsStats(targetSchoolId) {
  const applicants = getApplicants(targetSchoolId);
  const total = applicants.length;
  const accepted = applicants.filter((a) => a.status === "Accepted").length;
  const underReview = applicants.filter((a) => a.status === "Under Review" || a.status === "Pending Review").length;
  const waitlisted = applicants.filter((a) => a.status === "Waitlisted").length;
  const enrolled = applicants.filter((a) => a.enrollment && a.enrollment.status === "Enrolled").length;
  const totalRevenueCedi = applicants.filter((a) => a.applicationFeePaid).length * 250;

  return {
    total,
    accepted,
    underReview,
    waitlisted,
    enrolled,
    totalRevenueCedi,
  };
}
