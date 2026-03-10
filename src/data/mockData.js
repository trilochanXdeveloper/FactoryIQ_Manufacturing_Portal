// =============================================================
// src/data/mockData.js
// All mock data used across the application
// =============================================================

export const MOCK_USERS = [
  { id: 1, name: "Alice Chen",    email: "alice@nexgile.com",  password: "admin123", role: "internal", department: "Production Planning",    avatar: "AC" },
  { id: 2, name: "Bob Martinez",  email: "bob@customer.com",   password: "cust123",  role: "customer", department: "Engineering",             avatar: "BM" },
  { id: 3, name: "Sarah Kim",     email: "sarah@nexgile.com",  password: "admin123", role: "internal", department: "Quality Engineering",     avatar: "SK" },
  { id: 4, name: "James Liu",     email: "james@customer.com", password: "cust123",  role: "customer", department: "Supply Chain/Procurement", avatar: "JL" },
];

export const MOCK_PROGRAMS = [
  { id: "PRG001", name: "Alpha-X Drive Controller",  customer: "TechCorp",     status: "Green",  phase: "Production", owner: "Alice Chen",  site: "Plant A", milestone: "FAI Complete",     dueDate: "2024-03-15", progress: 78 },
  { id: "PRG002", name: "BMS Module v3",             customer: "AutoDrive Inc", status: "Yellow", phase: "NPI",        owner: "Bob Lee",     site: "Plant B", milestone: "Proto Build",      dueDate: "2024-04-01", progress: 45 },
  { id: "PRG003", name: "Power Inverter Gen2",       customer: "EnergyPlus",   status: "Red",    phase: "R&D",        owner: "Carol White", site: "Plant A", milestone: "Design Review",    dueDate: "2024-02-28", progress: 22 },
  { id: "PRG004", name: "Motor Controller MC5",      customer: "RoboTech",     status: "Green",  phase: "Production", owner: "David Park",  site: "Plant C", milestone: "Volume Ramp",      dueDate: "2024-05-10", progress: 91 },
  { id: "PRG005", name: "Thermal Management Unit",   customer: "CoolSys",      status: "Yellow", phase: "NPI",        owner: "Eve Johnson", site: "Plant B", milestone: "PPAP Submission",  dueDate: "2024-03-30", progress: 62 },
];

export const MOCK_WORK_ORDERS = [
  { id: "WO-2024-001", program: "Alpha-X Drive Controller", line: "Line-3", station: "SMT",        status: "In Progress", qty: 500, completed: 342, yield: 98.2, cycleTime: "4.2min",  shift: "Day"   },
  { id: "WO-2024-002", program: "BMS Module v3",            line: "Line-1", station: "AOI",        status: "Queued",      qty: 200, completed: 0,   yield: null, cycleTime: "2.8min",  shift: "Night" },
  { id: "WO-2024-003", program: "Motor Controller MC5",     line: "Line-2", station: "Final Test", status: "Complete",    qty: 300, completed: 300, yield: 99.1, cycleTime: "8.5min",  shift: "Day"   },
  { id: "WO-2024-004", program: "Power Inverter Gen2",      line: "Line-4", station: "Assembly",   status: "In Progress", qty: 150, completed: 89,  yield: 96.8, cycleTime: "12.1min", shift: "Day"   },
];

export const MOCK_NCRS = [
  { id: "NCR-2024-0042", program: "Alpha-X Drive Controller", description: "Solder bridge on J3 connector",         severity: "Major",    status: "Open",      assignee: "Sarah Kim",  created: "2024-01-15", rca: "5-Why",    containment: "100% visual inspection", capa: "Pending"                },
  { id: "NCR-2024-0041", program: "BMS Module v3",            description: "Component misalignment on C12",         severity: "Minor",    status: "In Review", assignee: "Alice Chen", created: "2024-01-12", rca: "Fishbone", containment: "Sort and rework",        capa: "Updated stencil design" },
  { id: "NCR-2024-0040", program: "Motor Controller MC5",     description: "Functional test fail - voltage spike",  severity: "Critical", status: "Closed",    assignee: "Bob Lee",    created: "2024-01-10", rca: "8D",       containment: "100% re-test",           capa: "Firmware update v2.3.1" },
  { id: "NCR-2024-0039", program: "Thermal Management Unit",  description: "Cosmetic scratch on housing",           severity: "Minor",    status: "Open",      assignee: "Eve Johnson",created: "2024-01-08", rca: "5-Why",    containment: "Visual sort",            capa: "Pending"                },
];

export const MOCK_SUPPLIERS = [
  { id: "SUP001", name: "PCB Masters Ltd",  category: "PCB Fabrication",       status: "Approved",    score: 94, leadTime: "10 days", onTime: 96, defectRate: 0.2, contact: "John Smith" },
  { id: "SUP002", name: "Component Hub",    category: "Electronic Components", status: "Approved",    score: 87, leadTime: "5 days",  onTime: 91, defectRate: 0.5, contact: "Lisa Wang"  },
  { id: "SUP003", name: "Metal Works Pro",  category: "Mechanical Parts",      status: "Conditional", score: 72, leadTime: "15 days", onTime: 78, defectRate: 1.2, contact: "Mike Brown" },
  { id: "SUP004", name: "Packaging Plus",   category: "Packaging",             status: "Approved",    score: 91, leadTime: "3 days",  onTime: 98, defectRate: 0.1, contact: "Amy Chen"   },
];

export const MOCK_PURCHASE_ORDERS = [
  { id: "PO-2024-0801", supplier: "PCB Masters Ltd", item: "PCB Assembly - Alpha-X",  qty: 1000, status: "Shipped",    amount: "$45,200", eta: "2024-01-20", leadTime: "10d" },
  { id: "PO-2024-0802", supplier: "Component Hub",   item: "MOSFET IRFP4668",         qty: 5000, status: "In Transit", amount: "$8,750",  eta: "2024-01-22", leadTime: "5d"  },
  { id: "PO-2024-0803", supplier: "Metal Works Pro", item: "Heatsink Assembly",        qty: 500,  status: "Pending",    amount: "$12,300", eta: "2024-02-05", leadTime: "15d" },
  { id: "PO-2024-0804", supplier: "PCB Masters Ltd", item: "PCB Assembly - BMS v3",   qty: 300,  status: "Received",   amount: "$18,900", eta: "2024-01-15", leadTime: "10d" },
];

export const MOCK_RMAS = [
  { id: "RMA-2024-0115", customer: "TechCorp",     product: "Alpha-X Drive Controller", serialNo: "AX-20240101-0042", issue: "No output voltage",  status: "In Repair",   received: "2024-01-10", eta: "2024-01-25", triage: "PCB failure"         },
  { id: "RMA-2024-0114", customer: "AutoDrive Inc", product: "BMS Module v3",            serialNo: "BM-20231215-0089", issue: "Communication error", status: "Diagnosed",   received: "2024-01-08", eta: "2024-01-20", triage: "Firmware bug"         },
  { id: "RMA-2024-0113", customer: "EnergyPlus",   product: "Power Inverter Gen2",      serialNo: "PI-20231201-0033", issue: "Overheating",         status: "Shipped Back",received: "2024-01-02", eta: "Completed",  triage: "Thermal paste missing"},
];

export const MOCK_INVENTORY = [
  { id: "INV001", partNo: "PCB-AX-001",    description: "PCB Alpha-X Main Board",         qty: 342,   allocated: 300,  available: 42,   min: 50,   max: 500,   location: "Bin A-12",  status: "Low" },
  { id: "INV002", partNo: "CAP-100UF-25V", description: "Electrolytic Cap 100uF 25V",     qty: 15000, allocated: 8000, available: 7000, min: 5000, max: 20000, location: "Bin C-04",  status: "OK"  },
  { id: "INV003", partNo: "MCU-STM32F4",   description: "STM32F407 Microcontroller",      qty: 120,   allocated: 80,   available: 40,   min: 100,  max: 500,   location: "Secure-01", status: "Low" },
  { id: "INV004", partNo: "XFMR-24V-5A",  description: "Power Transformer 24V 5A",       qty: 890,   allocated: 200,  available: 690,  min: 100,  max: 1000,  location: "Bin D-08",  status: "OK"  },
];

export const MOCK_CERTIFICATIONS = [
  { id: "CERT001", standard: "ISO 9001:2015",    scope: "Quality Management",  status: "Active",        issued: "2022-06-01", expiry: "2025-06-01", body: "DNV GL",         sites: ["Plant A", "Plant B"]               },
  { id: "CERT002", standard: "IATF 16949:2016",  scope: "Automotive Quality",  status: "Active",        issued: "2023-01-15", expiry: "2026-01-15", body: "TÜV SÜD",        sites: ["Plant A"]                          },
  { id: "CERT003", standard: "IPC-A-610",        scope: "Electronics Assembly",status: "Expiring Soon", issued: "2021-08-01", expiry: "2024-02-01", body: "IPC",            sites: ["Plant A", "Plant B", "Plant C"]    },
  { id: "CERT004", standard: "AS9100D",          scope: "Aerospace Quality",   status: "Active",        issued: "2023-03-01", expiry: "2026-03-01", body: "Bureau Veritas", sites: ["Plant B"]                          },
];

export const MOCK_DOCUMENTS = [
  { id: "DOC001", title: "Alpha-X Production Control Plan",   type: "Control Plan",  version: "v3.2", program: "Alpha-X Drive Controller", status: "Approved",     date: "2024-01-10", owner: "Alice Chen",  size: "2.4MB"  },
  { id: "DOC002", title: "BMS Module FAI Report",             type: "FAI Report",    version: "v1.0", program: "BMS Module v3",            status: "Under Review", date: "2024-01-08", owner: "Bob Lee",     size: "8.1MB"  },
  { id: "DOC003", title: "Motor Controller PPAP Package",     type: "PPAP",          version: "v2.1", program: "Motor Controller MC5",     status: "Approved",     date: "2023-12-15", owner: "David Park",  size: "15.3MB" },
  { id: "DOC004", title: "Quality Manual Rev 8",              type: "Quality Manual",version: "v8.0", program: "General",                  status: "Approved",     date: "2024-01-01", owner: "Quality Dept",size: "4.7MB"  },
];

export const MOCK_SHIPMENTS = [
  { id: "SHP-2024-0201", program: "Alpha-X Drive Controller", customer: "TechCorp",     qty: 100, status: "Delivered",  shipped: "2024-01-12", eta: "2024-01-15", carrier: "FedEx", tracking: "FX7834920183" },
  { id: "SHP-2024-0202", program: "Motor Controller MC5",     customer: "RoboTech",     qty: 250, status: "In Transit", shipped: "2024-01-14", eta: "2024-01-18", carrier: "DHL",   tracking: "DH123456789"  },
  { id: "SHP-2024-0203", program: "BMS Module v3",            customer: "AutoDrive Inc",qty: 50,  status: "Processing", shipped: null,         eta: "2024-01-22", carrier: "UPS",   tracking: "Pending"      },
];
