// Centralized Data Service for Module 17: Inventory and Asset Management
// Standardized in Ghanaian Cedi (GH₵)
import { getActiveSchoolId } from "../Platform Administration/schoolAdminAuth";

export const INITIAL_INVENTORY_ITEMS = [
  {
    id: "INV-ITEM-001",
    name: "A4 Ream Printing Paper (80gsm Superior)",
    category: "Classroom Stationery",
    sku: "STA-A4-80G",
    quantityOnHand: 145,
    unitOfMeasure: "Reams",
    reorderLevel: 40,
    unitCostCedi: 75.0,
    unitCostFormatted: "GH₵75.00",
    totalValueCedi: 10875.0,
    location: "Main Central Store - Bay 3A",
    supplierId: "SUP-001",
    supplierName: "Accra Stationers & Academic Supplies Ltd",
    status: "In Stock",
    lastRestocked: "2026-11-12",
    description: "Premium high-opacity paper for school exams, terminal report cards, and administrative briefs.",
  },
  {
    id: "INV-ITEM-002",
    name: "Whiteboard Dry-Erase Markers (Assorted 12-Pack)",
    category: "Classroom Stationery",
    sku: "STA-MRK-12PK",
    quantityOnHand: 28,
    unitOfMeasure: "Boxes",
    reorderLevel: 15,
    unitCostCedi: 65.0,
    unitCostFormatted: "GH₵65.00",
    totalValueCedi: 1820.0,
    location: "Main Central Store - Shelf 1B",
    supplierId: "SUP-001",
    supplierName: "Accra Stationers & Academic Supplies Ltd",
    status: "In Stock",
    lastRestocked: "2026-11-05",
    description: "Low-odor non-toxic dry erase markers in black, blue, red, and green for faculty classrooms.",
  },
  {
    id: "INV-ITEM-003",
    name: "Borosilicate Chemistry Beakers (Set of 6, 250ml-1000ml)",
    category: "Science & Lab Equipment",
    sku: "LAB-BEK-SET6",
    quantityOnHand: 18,
    unitOfMeasure: "Sets",
    reorderLevel: 10,
    unitCostCedi: 320.0,
    unitCostFormatted: "GH₵320.00",
    totalValueCedi: 5760.0,
    location: "Chemistry Lab Prep Room - Cabinet C",
    supplierId: "SUP-003",
    supplierName: "Tema Scientific & Lab Supplies",
    status: "In Stock",
    lastRestocked: "2026-10-24",
    description: "Heavy-duty heat-resistant borosilicate glassware for secondary chemistry practical examinations.",
  },
  {
    id: "INV-ITEM-004",
    name: "Graph & Mathematics Exercise Books (80 Pages)",
    category: "Classroom Stationery",
    sku: "STA-NBK-80P",
    quantityOnHand: 22,
    unitOfMeasure: "Bundles (50 ea)",
    reorderLevel: 30,
    unitCostCedi: 180.0,
    unitCostFormatted: "GH₵180.00",
    totalValueCedi: 3960.0,
    location: "Main Central Store - Bay 2",
    supplierId: "SUP-001",
    supplierName: "Accra Stationers & Academic Supplies Ltd",
    status: "Low Stock",
    lastRestocked: "2026-09-18",
    description: "Standardized ruled exercise books with official school crest insignia for student assignments.",
  },
  {
    id: "INV-ITEM-005",
    name: "FIFA Match Soccer / Football Balls (Size 5)",
    category: "Sports & Athletics",
    sku: "SPT-FTB-SZ5",
    quantityOnHand: 14,
    unitOfMeasure: "Pieces",
    reorderLevel: 6,
    unitCostCedi: 280.0,
    unitCostFormatted: "GH₵280.00",
    totalValueCedi: 3920.0,
    location: "Sports Pavilion Store Room",
    supplierId: "SUP-004",
    supplierName: "Decathlon Ghana Sports Equipment",
    status: "In Stock",
    lastRestocked: "2026-11-01",
    description: "Thermally bonded all-weather footballs for inter-house tournaments and PE syllabus.",
  },
  {
    id: "INV-ITEM-006",
    name: "Medical Grade Antiseptic Hand Sanitizer (5L Jerrycan)",
    category: "Health & Sanitation",
    sku: "SAN-DSF-5L",
    quantityOnHand: 4,
    unitOfMeasure: "Jerrycans",
    reorderLevel: 8,
    unitCostCedi: 150.0,
    unitCostFormatted: "GH₵150.00",
    totalValueCedi: 600.0,
    location: "Infirmary Stores - Rack 4",
    supplierId: "SUP-001",
    supplierName: "Accra Stationers & Academic Supplies Ltd",
    status: "Low Stock",
    lastRestocked: "2026-10-15",
    description: "75% isopropyl alcohol hospital-grade disinfectant for campus hygiene refill stations.",
  },
  {
    id: "INV-OAK-001",
    schoolId: "SCH-002",
    name: "IB Graph Paper & Scientific Answer Booklets",
    category: "Classroom Stationery",
    sku: "OAK-IB-ANS200",
    quantityOnHand: 220,
    unitOfMeasure: "Packs",
    reorderLevel: 50,
    unitCostCedi: 55.0,
    unitCostFormatted: "GH₵55.00",
    totalValueCedi: 12100.0,
    location: "Oakridge East Legon Store",
    supplierId: "SUP-OAK-01",
    supplierName: "Legon Lab & Stem Instruments Ltd",
    status: "In Stock",
    lastRestocked: "2026-11-10",
    description: "Official lined and graph booklets for IB Physics and Mathematics papers.",
  },
  {
    id: "INV-GW-001",
    schoolId: "SCH-003",
    name: "Greenwood Exercise Books (80-Page Ruled Carton)",
    category: "Classroom Stationery",
    sku: "GW-EX-80PG",
    quantityOnHand: 95,
    unitOfMeasure: "Cartons",
    reorderLevel: 25,
    unitCostCedi: 140.0,
    unitCostFormatted: "GH₵140.00",
    totalValueCedi: 13300.0,
    location: "Kumasi Campus Central Store",
    supplierId: "SUP-GW-01",
    supplierName: "Kumasi Central Bookshop & Press",
    status: "In Stock",
    lastRestocked: "2026-11-08",
    description: "Branded Greenwood High exercise books for JHS students.",
  },
];

export const INITIAL_ASSETS = [
  {
    id: "AST-SMIA-101",
    assetTag: "SMIA-IT-2026-001",
    name: "Dell OptiPlex 7090 Core i7 Desktop Workstation",
    category: "IT Hardware",
    serialNumber: "SN-DELL-8890123",
    purchaseDate: "2025-08-15",
    purchaseCostCedi: 8500.0,
    purchaseCostFormatted: "GH₵8,500.00",
    currentValueCedi: 7200.0,
    department: "Computer Science Lab 1",
    location: "Computer Lab 1 - Workstation 08",
    custodian: "Mr. Kofi Annan (Head of IT)",
    condition: "Good",
    status: "Active",
    warrantyExpiry: "2028-08-15",
    lastAudited: "2026-10-20",
  },
  {
    id: "AST-SMIA-102",
    assetTag: "SMIA-AV-2025-014",
    name: "Epson PowerLite 4K Laser Ceiling Projector",
    category: "Audio-Visual",
    serialNumber: "SN-EPSN-442019",
    purchaseDate: "2025-03-10",
    purchaseCostCedi: 6800.0,
    purchaseCostFormatted: "GH₵6,800.00",
    currentValueCedi: 5400.0,
    department: "Assembly Hall & Auditorium",
    location: "Main Auditorium - Center Truss",
    custodian: "Mrs. Gertrude Addo (Admissions Dean)",
    condition: "Excellent",
    status: "Active",
    warrantyExpiry: "2027-03-10",
    lastAudited: "2026-11-02",
  },
  {
    id: "AST-SMIA-103",
    assetTag: "SMIA-SCI-2024-008",
    name: "Olympus CX23 Binocular Biological Microscope",
    category: "Laboratory Instrumentation",
    serialNumber: "SN-OLYM-991204",
    purchaseDate: "2024-11-19",
    purchaseCostCedi: 12500.0,
    purchaseCostFormatted: "GH₵12,500.00",
    currentValueCedi: 10200.0,
    department: "Senior Biology Laboratory",
    location: "Biology Lab - Bench Station 4",
    custodian: "Mrs. Sarah Jenkins (Senior Science Faculty)",
    condition: "Good",
    status: "Active",
    warrantyExpiry: "2027-11-19",
    lastAudited: "2026-11-10",
  },
  {
    id: "AST-SMIA-104",
    assetTag: "SMIA-FURN-2025-050",
    name: "Dual Ergonomic Hardwood Student Desks & Chairs (Set of 20)",
    category: "School Furniture",
    serialNumber: "SN-FURN-DESK-2025",
    purchaseDate: "2025-01-20",
    purchaseCostCedi: 16000.0,
    purchaseCostFormatted: "GH₵16,000.00",
    currentValueCedi: 13500.0,
    department: "Secondary School Division",
    location: "Grade 10-A Classroom",
    custodian: "Mr. Marcus Brody (Form Master)",
    condition: "Good",
    status: "Active",
    warrantyExpiry: "2030-01-20",
    lastAudited: "2026-09-15",
  },
  {
    id: "AST-SMIA-105",
    assetTag: "SMIA-FLT-2023-002",
    name: "Toyota Coaster Air-Conditioned 32-Seater Campus Bus",
    category: "Transport Fleet",
    serialNumber: "JT7-COASTER-GH-4921",
    purchaseDate: "2023-06-12",
    purchaseCostCedi: 320000.0,
    purchaseCostFormatted: "GH₵320,000.00",
    currentValueCedi: 245000.0,
    department: "Campus Transport & Logistics",
    location: "Transport Bay 1 - Vehicle Yard",
    custodian: "Mr. Emmanuel Frimpong (Head of Transport)",
    condition: "Needs Servicing",
    status: "Under Maintenance",
    warrantyExpiry: "2026-06-12",
    lastAudited: "2026-11-14",
  },
  {
    id: "AST-OAK-001",
    schoolId: "SCH-002",
    assetTag: "OAK-LAB-2026-01",
    name: "Vernier Optical Physics Kit (20-Set)",
    category: "Laboratory Equipment",
    brandModel: "Vernier LabQuest 3",
    serialNumber: "VLQ-99210-GH",
    purchaseDate: "2026-02-15",
    purchaseCostCedi: 42000.0,
    currentValueCedi: 39500.0,
    department: "Oakridge Sciences & Engineering",
    location: "STEM Tower - Physics Lab 3",
    custodian: "Mr. Mensah",
    condition: "Good",
    status: "In Use",
    warrantyExpiry: "2028-02-15",
    lastAudited: "2026-11-10",
  },
  {
    id: "AST-GW-001",
    schoolId: "SCH-003",
    assetTag: "GW-ICT-2026-01",
    name: "HP ProBook 450 ICT Lab Fleet (25 Units)",
    category: "IT & Computers",
    brandModel: "HP ProBook 450 G10",
    serialNumber: "HP-GW-450-LOT1",
    purchaseDate: "2026-03-01",
    purchaseCostCedi: 112500.0,
    currentValueCedi: 105000.0,
    department: "Greenwood Core Studies",
    location: "Greenwood Computer Room",
    custodian: "Mr. Asante",
    condition: "Good",
    status: "In Use",
    warrantyExpiry: "2028-03-01",
    lastAudited: "2026-11-05",
  },
];

export const INITIAL_STOCK_MOVEMENTS = [
  {
    id: "MOV-2026-601",
    date: "2026-11-20",
    itemId: "INV-ITEM-001",
    itemName: "A4 Ream Printing Paper (80gsm Superior)",
    movementType: "Stock Issued", // 'Stock Received', 'Stock Issued', 'Stock Adjustment'
    quantity: 25,
    unit: "Reams",
    recipientOrSource: "Examination Board (End of Term Test Printing)",
    referenceDoc: "REQ-EXAM-881",
    authorizedBy: "Mr. Patrick Mensah (Stores Officer)",
    notes: "Allocated for terminal examination test paper reproduction.",
  },
  {
    id: "MOV-2026-602",
    date: "2026-11-18",
    itemId: "INV-ITEM-002",
    itemName: "Whiteboard Dry-Erase Markers (Assorted 12-Pack)",
    movementType: "Stock Issued",
    quantity: 6,
    unit: "Boxes",
    recipientOrSource: "Science & Arts Faculty Staffroom",
    referenceDoc: "REQ-STAFF-204",
    authorizedBy: "Mr. Patrick Mensah (Stores Officer)",
    notes: "Term 1 teaching supplies replenishment.",
  },
  {
    id: "MOV-2026-603",
    date: "2026-11-12",
    itemId: "INV-ITEM-001",
    itemName: "A4 Ream Printing Paper (80gsm Superior)",
    movementType: "Stock Received",
    quantity: 100,
    unit: "Reams",
    recipientOrSource: "Received from Accra Stationers & Academic Supplies Ltd",
    referenceDoc: "PO-2026-8810",
    authorizedBy: "Mr. Patrick Mensah (Stores Officer)",
    notes: "Delivery verified against invoice INV-ACC-4910. All packaging intact.",
  },
  {
    id: "MOV-2026-604",
    date: "2026-11-08",
    itemId: "INV-ITEM-006",
    itemName: "Medical Grade Antiseptic Hand Sanitizer (5L Jerrycan)",
    movementType: "Stock Adjustment",
    quantity: -2,
    unit: "Jerrycans",
    recipientOrSource: "Campus Health & Infirmary Station",
    referenceDoc: "AUD-SAN-102",
    authorizedBy: "Mrs. Gertrude Addo (Admissions Dean)",
    notes: "Reconciliation discrepancy resolved. Bottles deployed to Dining Hall washrooms.",
  },
];

export const INITIAL_SUPPLIERS = [
  {
    id: "SUP-001",
    name: "Accra Stationers & Academic Supplies Ltd",
    contactPerson: "Kojo Asare (Account Executive)",
    phone: "+233 24 411 9900",
    email: "orders@accrastationers.gh",
    address: "Plot 12, High Street, Central Business District, Accra",
    category: "Stationery & Paper Supplies",
    paymentTerms: "Net 30 Days (GH₵)",
    status: "Active Preferred",
    rating: 4.9,
    totalOrdersCedi: 48500.0,
  },
  {
    id: "SUP-002",
    name: "Ghana Tech Hub Solutions Ltd",
    contactPerson: "Akua Boakye (Enterprise Sales)",
    phone: "+233 20 552 8811",
    email: "enterprise@ghanatechhub.com",
    address: "24 Ring Road Central, Kokomlemle, Accra",
    category: "IT Hardware, Networking & AV",
    paymentTerms: "50% Advance, 50% on Delivery (GH₵)",
    status: "Active Preferred",
    rating: 4.8,
    totalOrdersCedi: 112000.0,
  },
  {
    id: "SUP-003",
    name: "Tema Scientific & Laboratory Instruments",
    contactPerson: "Dr. Victor Kwakye (Technical Director)",
    phone: "+233 24 330 1122",
    email: "sales@temascientific.com.gh",
    address: "Heavy Industrial Area, Plot 4, Tema",
    category: "Laboratory Chemicals & Glassware",
    paymentTerms: "Net 15 Days (GH₵)",
    status: "Active Preferred",
    rating: 4.8,
    totalOrdersCedi: 36800.0,
  },
  {
    id: "SUP-004",
    name: "Decathlon Ghana Sports & Athletics Gear",
    contactPerson: "Esi Ampofo (Educational Sales Lead)",
    phone: "+233 27 788 4400",
    email: "institutions@decathlon.com.gh",
    address: "Junction Mall, Nungua Barrier, Accra",
    category: "Athletics, Track & Field Gear",
    paymentTerms: "Immediate via MoMo / Bank Wire (GH₵)",
    status: "Active",
    rating: 4.6,
    totalOrdersCedi: 18400.0,
  },
  {
    id: "SUP-OAK-01",
    schoolId: "SCH-002",
    name: "Legon Lab & Stem Instruments Ltd",
    contactPerson: "Samuel Boateng",
    phone: "+233 24 881 1190",
    email: "sales@legonlab.com.gh",
    address: "East Legon Link, Accra",
    category: "IB Laboratory Equipment",
    paymentTerms: "Net 30 Days (GH₵)",
    status: "Active",
    rating: 4.8,
    totalOrdersCedi: 24500.0,
  },
  {
    id: "SUP-GW-01",
    schoolId: "SCH-003",
    name: "Kumasi Central Bookshop & Press",
    contactPerson: "Abena Asante",
    phone: "+233 20 554 7712",
    email: "supply@kumasibookshop.com",
    address: "Adum Commercial St, Kumasi",
    category: "Books & Stationery",
    paymentTerms: "Immediate via MoMo",
    status: "Active",
    rating: 4.5,
    totalOrdersCedi: 12000.0,
  },
];

export const INITIAL_PURCHASE_REQUESTS = [
  {
    id: "PR-2026-301",
    requestDate: "2026-11-21",
    department: "Science & Laboratories Department",
    requestedBy: "Mrs. Sarah Jenkins",
    targetItem: "Microscope Prepared Specimen Slides & Immersion Oil Sets",
    category: "Science & Lab Equipment",
    quantity: 15,
    unit: "Kits",
    estimatedCostCedi: 4500.0,
    estimatedCostFormatted: "GH₵4,500.00",
    suggestedSupplier: "Tema Scientific & Laboratory Instruments",
    urgency: "High",
    status: "Approved", // 'Pending Approval', 'Approved', 'Procured', 'Rejected'
    approvedBy: "Dame Eleanor Vance (Headmistress)",
    approvalDate: "2026-11-23",
    justification: "Required for WASSCE practical mock examinations in cell biology.",
  },
  {
    id: "PR-2026-302",
    requestDate: "2026-11-24",
    department: "IT & Computing Faculty",
    requestedBy: "Mr. Kofi Annan",
    targetItem: "Kingston 16GB DDR4 RAM Modules for Computer Lab Upgrade",
    category: "IT Hardware",
    quantity: 20,
    unit: "Pieces",
    estimatedCostCedi: 6800.0,
    estimatedCostFormatted: "GH₵6,800.00",
    suggestedSupplier: "Ghana Tech Hub Solutions Ltd",
    urgency: "Medium",
    status: "Pending Approval",
    approvedBy: "—",
    approvalDate: "—",
    justification: "Upgrading student workstations for CAD and Python programming syllabus.",
  },
  {
    id: "PR-2026-303",
    requestDate: "2026-11-19",
    department: "Administrative Registry & Admissions",
    requestedBy: "Mrs. Gertrude Addo",
    targetItem: "Official Institutional Embossed Certificate Folders",
    category: "Classroom Stationery",
    quantity: 500,
    unit: "Units",
    estimatedCostCedi: 3500.0,
    estimatedCostFormatted: "GH₵3,500.00",
    suggestedSupplier: "Accra Stationers & Academic Supplies Ltd",
    urgency: "High",
    status: "Procured",
    approvedBy: "Dame Eleanor Vance (Headmistress)",
    approvalDate: "2026-11-20",
    justification: "For 2026/2027 newly admitted prospective students' welcome dossiers.",
  },
];

export const INITIAL_MAINTENANCE_RECORDS = [
  {
    id: "MNT-2026-801",
    assetId: "AST-SMIA-105",
    assetTag: "SMIA-FLT-2023-002",
    assetName: "Toyota Coaster Air-Conditioned 32-Seater Campus Bus",
    serviceDate: "2026-11-15",
    serviceType: "Scheduled Preventative Maintenance",
    technician: "Toyota Ghana Authorized Service Center (Graphic Road)",
    costCedi: 2850.0,
    costFormatted: "GH₵2,850.00",
    invoiceRef: "INV-TYT-8819",
    nextServiceDue: "2027-02-15",
    description: "Full engine oil change, brake pad replacements, suspension lubrication, and tyre balancing.",
    status: "Completed",
  },
  {
    id: "MNT-2026-802",
    assetId: "AST-SMIA-101",
    assetTag: "SMIA-IT-2026-001",
    assetName: "Dell OptiPlex 7090 Core i7 Desktop Workstation",
    serviceDate: "2026-11-10",
    serviceType: "Component Replacement & Internal Cleaning",
    technician: "Kwame Osei (Campus IT Hardware Technician)",
    costCedi: 420.0,
    costFormatted: "GH₵420.00",
    invoiceRef: "IT-REP-2026-04",
    nextServiceDue: "2027-05-10",
    description: "Replaced 500W power supply unit and cleaned CPU cooling fan heatsink.",
    status: "Completed",
  },
  {
    id: "MNT-2026-803",
    assetId: "AST-SMIA-102",
    assetTag: "SMIA-AV-2025-014",
    assetName: "Epson PowerLite 4K Laser Ceiling Projector",
    serviceDate: "2026-11-22",
    serviceType: "Optical Lens Calibration & Dust Extraction",
    technician: "Ghana Audio-Visual Engineering Services",
    costCedi: 650.0,
    costFormatted: "GH₵650.00",
    invoiceRef: "AV-SRV-9012",
    nextServiceDue: "2027-05-22",
    description: "Prism cleaning, lens realignment, and firmware update to resolve color calibration issues.",
    status: "Completed",
  },
];

const ITEMS_KEY = "sms_inventory_items_store";
const ASSETS_KEY = "sms_inventory_assets_store";
const MOVEMENTS_KEY = "sms_inventory_movements_store";
const SUPPLIERS_KEY = "sms_inventory_suppliers_store";
const PR_KEY = "sms_inventory_pr_store";
const MNT_KEY = "sms_inventory_mnt_store";

export function getInventoryItems(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${ITEMS_KEY}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_INVENTORY_ITEMS.filter((i) => (i.schoolId || "SCH-001") === targetId);
  } catch {
    return INITIAL_INVENTORY_ITEMS.filter((i) => (i.schoolId || "SCH-001") === targetId);
  }
}

export function saveInventoryItems(data, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  localStorage.setItem(`${ITEMS_KEY}_${targetId}`, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("inventoryDataChanged", { detail: { type: "items", data } }));
}

export function getAssets(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${ASSETS_KEY}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_ASSETS.filter((a) => (a.schoolId || "SCH-001") === targetId);
  } catch {
    return INITIAL_ASSETS.filter((a) => (a.schoolId || "SCH-001") === targetId);
  }
}

export function saveAssets(data, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  localStorage.setItem(`${ASSETS_KEY}_${targetId}`, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("inventoryDataChanged", { detail: { type: "assets", data } }));
}

export function getStockMovements(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${MOVEMENTS_KEY}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_STOCK_MOVEMENTS.filter((m) => (m.schoolId || "SCH-001") === targetId);
  } catch {
    return INITIAL_STOCK_MOVEMENTS.filter((m) => (m.schoolId || "SCH-001") === targetId);
  }
}

export function saveStockMovements(data, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  localStorage.setItem(`${MOVEMENTS_KEY}_${targetId}`, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("inventoryDataChanged", { detail: { type: "movements", data } }));
}

export function getSuppliers(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${SUPPLIERS_KEY}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_SUPPLIERS.filter((s) => (s.schoolId || "SCH-001") === targetId);
  } catch {
    return INITIAL_SUPPLIERS.filter((s) => (s.schoolId || "SCH-001") === targetId);
  }
}

export function saveSuppliers(data, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  localStorage.setItem(`${SUPPLIERS_KEY}_${targetId}`, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("inventoryDataChanged", { detail: { type: "suppliers", data } }));
}

export function getPurchaseRequests(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${PR_KEY}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_PURCHASE_REQUESTS.filter((p) => (p.schoolId || "SCH-001") === targetId);
  } catch {
    return INITIAL_PURCHASE_REQUESTS.filter((p) => (p.schoolId || "SCH-001") === targetId);
  }
}

export function savePurchaseRequests(data, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  localStorage.setItem(`${PR_KEY}_${targetId}`, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("inventoryDataChanged", { detail: { type: "purchaseRequests", data } }));
}

export function getMaintenanceRecords(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${MNT_KEY}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return INITIAL_MAINTENANCE_RECORDS.filter((m) => (m.schoolId || "SCH-001") === targetId);
  } catch {
    return INITIAL_MAINTENANCE_RECORDS.filter((m) => (m.schoolId || "SCH-001") === targetId);
  }
}

export function saveMaintenanceRecords(data, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  localStorage.setItem(`${MNT_KEY}_${targetId}`, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("inventoryDataChanged", { detail: { type: "maintenance", data } }));
}

export function getInventoryStats(schoolId) {
  const items = getInventoryItems(schoolId);
  const assets = getAssets(schoolId);
  const prs = getPurchaseRequests(schoolId);
  const movements = getStockMovements(schoolId);

  const totalItemCount = items.reduce((acc, i) => acc + (Number(i.quantityOnHand) || 0), 0);
  const totalItemValueCedi = items.reduce((acc, i) => acc + (Number(i.totalValueCedi) || 0), 0);
  const lowStockCount = items.filter((i) => i.status === "Low Stock" || i.quantityOnHand <= i.reorderLevel).length;

  const totalAssetCount = assets.length;
  const totalAssetValueCedi = assets.reduce((acc, a) => acc + (Number(a.currentValueCedi) || 0), 0);
  const assetsNeedingService = assets.filter((a) => a.condition === "Needs Servicing" || a.status === "Under Maintenance").length;

  const pendingPRCount = prs.filter((p) => p.status === "Pending Approval").length;
  const approvedPRCount = prs.filter((p) => p.status === "Approved").length;

  return {
    totalItemCount,
    totalItemValueCedi,
    lowStockCount,
    totalAssetCount,
    totalAssetValueCedi,
    assetsNeedingService,
    pendingPRCount,
    approvedPRCount,
    totalMovements: movements.length,
  };
}
