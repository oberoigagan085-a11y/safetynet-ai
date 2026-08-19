"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import { Incident, SafetyBrief as SafetyBriefType } from "@/types";
import IncidentCard from "@/components/IncidentCard";
import IncidentDetails from "@/components/IncidentDetails";
import ReportModal from "@/components/ReportModal";
import SafetyBrief from "@/components/SafetyBrief";

export default function Home() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [brief, setBrief] = useState<SafetyBriefType | null>(null);
  const [loadingBrief, setLoadingBrief] = useState(true);

  const fetchIncidents = useCallback(async () => {
    try {
      const res = await fetch("/api/reports");
      if (res.ok) {
        const data = await res.json();
        setIncidents(data);
      }
    } catch (err) {
      console.error("Failed to fetch incidents", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBrief = useCallback(async () => {
    try {
      const res = await fetch("/api/brief");
      if (res.ok) {
        const data = await res.json();
        setBrief(data);
      }
    } catch (err) {
      console.error("Failed to fetch brief", err);
    } finally {
      setLoadingBrief(false);
    }
  }, []);

  useEffect(() => {
    fetchIncidents();
    fetchBrief(); 
  }, [fetchIncidents, fetchBrief]);

  const handleReportSubmitted = () => {
    setIsReportModalOpen(false);
    fetchIncidents();
  };

  return (
    <div className="flex-1 relative flex flex-col h-full overflow-hidden">
      
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto">
        <SafetyBrief brief={brief} loading={loadingBrief} />
        
        <div className="p-4 pb-24">
          <h2 className="text-lg font-bold mb-4">Active Community Reports</h2>
          
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-gray-100 dark:bg-gray-800 rounded-xl h-32 animate-pulse"></div>
              ))}
            </div>
          ) : incidents.length === 0 ? (
            <div className="text-center py-12 px-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400">No active incidents reported in your area.</p>
              <p className="text-sm text-gray-400 mt-2">Stay safe out there!</p>
            </div>
          ) : (
            <div>
              {incidents.map((incident) => (
                <IncidentCard 
                  key={incident.id} 
                  incident={incident} 
                  onClick={() => setSelectedIncident(incident)} 
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={() => setIsReportModalOpen(true)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-105 z-20"
      >
        <Plus className="w-8 h-8" />
      </button>

      {/* Modals & Panels */}
      {isReportModalOpen && (
        <ReportModal 
          onClose={() => setIsReportModalOpen(false)} 
          onSubmit={handleReportSubmitted} 
        />
      )}

      {selectedIncident && (
        <IncidentDetails 
          incident={selectedIncident} 
          onClose={() => setSelectedIncident(null)} 
        />
      )}
    </div>
  );
}
