export type Report = {
  id: string;
  description: string;
  location: string;
  category?: string;
  timestamp: string;
};

export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "UNKNOWN" | "PENDING AI";

export type Incident = {
  id: string;
  title: string;
  severity: Severity;
  category: string;
  riskExplanation: string;
  urgency: string;
  confidence: "LOW" | "MEDIUM" | "HIGH" | "UNKNOWN";
  recommendedAction: string;
  reports: Report[];
  status: "ACTIVE" | "RESOLVED";
  createdAt: string;
  updatedAt: string;
  isAiAnalyzed: boolean;
};

export type SafetyBrief = {
  summaryText: string;
  emergingRisks: string[];
  generalPrecautions: string[];
};
