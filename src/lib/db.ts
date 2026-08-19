import { Incident, Report } from "@/types";

// In-memory data store for Hackathon demo
// This cleanly abstracts data access so it can be swapped with a real DB later.

// Pre-seed with some demo data so the dashboard isn't empty on server start
let incidents: Incident[] = [
  {
    id: "inc_demo_1",
    title: "Suspicious Activity Near Campus Gate",
    severity: "MEDIUM",
    category: "Security",
    riskExplanation: "Multiple reports indicate unknown individuals loitering near the south entrance late at night, reducing safety for returning students.",
    urgency: "Monitor",
    confidence: "MEDIUM",
    recommendedAction: "Use main entrance if returning late. Travel in groups.",
    reports: [
      {
        id: "rep_demo_1",
        description: "Two guys hanging around the south gate acting weird.",
        location: "South Gate",
        category: "Suspicious",
        timestamp: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: "rep_demo_2",
        description: "Felt unsafe walking past the south gate, people loitering in the dark.",
        location: "South Gate",
        timestamp: new Date(Date.now() - 1800000).toISOString()
      }
    ],
    status: "ACTIVE",
    createdAt: new Date(Date.now() - 4000000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
    isAiAnalyzed: true
  }
];

export async function getActiveIncidents(): Promise<Incident[]> {
  // Return a deep copy to prevent mutation issues in-memory
  return JSON.parse(JSON.stringify(incidents.filter(i => i.status === "ACTIVE")));
}

export async function getIncidentById(id: string): Promise<Incident | null> {
  const incident = incidents.find(i => i.id === id);
  return incident ? JSON.parse(JSON.stringify(incident)) : null;
}

export async function createIncident(incidentData: Omit<Incident, "id" | "createdAt" | "updatedAt">): Promise<Incident> {
  const newIncident: Incident = {
    ...incidentData,
    id: `inc_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  incidents.unshift(newIncident); // add to top
  return JSON.parse(JSON.stringify(newIncident));
}

export async function addReportToIncident(incidentId: string, report: Omit<Report, "id" | "timestamp">): Promise<Incident | null> {
  const incidentIndex = incidents.findIndex(i => i.id === incidentId);
  if (incidentIndex === -1) return null;

  const newReport: Report = {
    ...report,
    id: `rep_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  };

  incidents[incidentIndex].reports.push(newReport);
  incidents[incidentIndex].updatedAt = new Date().toISOString();
  
  return JSON.parse(JSON.stringify(incidents[incidentIndex]));
}

// Fallback method when AI fails
export async function createFallbackIncident(report: Omit<Report, "id" | "timestamp">): Promise<Incident> {
  const newReport: Report = {
    ...report,
    id: `rep_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  };

  const newIncident: Incident = {
    id: `inc_${Math.random().toString(36).substr(2, 9)}`,
    title: report.description.substring(0, 40) + "...",
    severity: "PENDING AI",
    category: report.category || "General",
    riskExplanation: "AI Analysis unavailable or pending.",
    urgency: "Unknown",
    confidence: "UNKNOWN",
    recommendedAction: "Exercise general caution.",
    reports: [newReport],
    status: "ACTIVE",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isAiAnalyzed: false
  };
  
  incidents.unshift(newIncident);
  return JSON.parse(JSON.stringify(newIncident));
}

export async function updateIncidentAIAnalysis(
  incidentId: string, 
  analysis: Partial<Pick<Incident, "title" | "severity" | "category" | "riskExplanation" | "urgency" | "confidence" | "recommendedAction">>
): Promise<Incident | null> {
  const incidentIndex = incidents.findIndex(i => i.id === incidentId);
  if (incidentIndex === -1) return null;

  incidents[incidentIndex] = {
    ...incidents[incidentIndex],
    ...analysis,
    isAiAnalyzed: true,
    updatedAt: new Date().toISOString()
  };

  return JSON.parse(JSON.stringify(incidents[incidentIndex]));
}
