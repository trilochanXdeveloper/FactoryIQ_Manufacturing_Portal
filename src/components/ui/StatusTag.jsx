// =============================================================
// src/components/ui/StatusTag.jsx
// Coloured badge/tag that maps a status string to a CSS class
// =============================================================

const STATUS_MAP = {
  // Green
  Green: "green", Active: "green", Approved: "green", Complete: "green",
  Delivered: "green", Received: "green", Shipped: "green", Closed: "green",
  OK: "green",
  // Yellow
  Yellow: "yellow", "In Progress": "yellow", Conditional: "yellow",
  "In Transit": "yellow", "In Review": "yellow", "In Repair": "yellow",
  Diagnosed: "yellow", "Expiring Soon": "yellow", Open: "yellow",
  "Shipped Back": "yellow",
  // Red
  Red: "red", Critical: "red", Overdue: "red", Low: "red",
  // Blue
  Blue: "blue", Queued: "blue", Processing: "blue", Pending: "blue",
  Production: "blue", "Shipped Back2": "blue",
  // Purple
  NPI: "purple", "Under Review": "yellow",
  // Orange
  "R&D": "orange", NRND: "orange",
  // Fallback
  Major: "yellow", Minor: "blue",
  "EOL": "red",
};

const StatusTag = ({ status }) => (
  <span className={`tag tag-${STATUS_MAP[status] || "blue"}`}>{status}</span>
);

export default StatusTag;
