import { Incident } from "@/types";
import { Sparkles, MapPin, Users, Info, ArrowLeft, ShieldAlert } from "lucide-react";
import { useState } from "react";

type Props = {
  incident: Incident;
  onClose: () => void;
};

export default function IncidentDetails({ incident, onClose }: Props) {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  const handleGetAdvice = async () => {
    setLoadingAdvice(true);
    try {
      const res = await fetch("/api/advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentContext: incident.title + ": " + incident.riskExplanation })
      });
      if (res.ok) {
        const data = await res.json();
        setAdvice(data.advice);
      } else {
        setAdvice("Unable to get advice right now. Please exercise caution.");
      }
    } catch (err) {
      setAdvice("Error connecting to AI. Please exercise general caution.");
    } finally {
      setLoadingAdvice(false);
    }
  };

  return (
    <div className="absolute inset-0 bg-white dark:bg-gray-950 z-40 flex flex-col overflow-hidden animate-in slide-in-from-right-full duration-200">
      <header className="flex items-center p-4 border-b dark:border-gray-800 bg-white dark:bg-gray-950 sticky top-0 z-10">
        <button onClick={onClose} className="p-2 -ml-2 mr-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-bold truncate text-lg flex-1">Incident Details</h2>
      </header>

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
             <span className="text-xs font-bold px-2 py-1 rounded-md border bg-gray-100 dark:bg-gray-800">
              {incident.severity} SEVERITY
            </span>
            <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
              {incident.category}
            </span>
          </div>
          <h1 className="text-xl font-bold mb-2">{incident.title}</h1>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-1">
            <MapPin className="w-4 h-4" />
            <span>{incident.reports[0].location}</span>
          </div>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-800/30 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-bold text-sm mb-3">
            <Sparkles className="w-4 h-4" />
            AI Analyzed Context
            <span className="ml-auto text-[10px] font-normal uppercase bg-purple-100 dark:bg-purple-900/50 px-2 py-0.5 rounded-full">
              Confidence: {incident.confidence}
            </span>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
            {incident.riskExplanation}
          </p>
          <div className="flex items-start gap-2 text-xs text-purple-600/80 dark:text-purple-400/80 bg-white/50 dark:bg-black/20 p-2 rounded-lg">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <p><strong>Disclaimer:</strong> This analysis is AI-generated based on unverified community reports. Not official information.</p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-bold text-sm flex items-center gap-2 mb-3 text-gray-800 dark:text-gray-200">
            <Users className="w-4 h-4" /> 
            Raw Community Reports ({incident.reports.length})
          </h3>
          <div className="flex flex-col gap-3">
            {incident.reports.map(report => (
              <div key={report.id} className="bg-gray-50 dark:bg-gray-900 border dark:border-gray-800 rounded-lg p-3 text-sm">
                <p className="text-gray-700 dark:text-gray-300 mb-2">"{report.description}"</p>
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>{report.location}</span>
                  <span>{new Date(report.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit'})}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="p-4 border-t dark:border-gray-800 bg-white dark:bg-gray-950 sticky bottom-0">
        {!advice ? (
          <button 
            onClick={handleGetAdvice}
            disabled={loadingAdvice}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
          >
            <ShieldAlert className="w-5 h-5" />
            {loadingAdvice ? "Generating Advice..." : "What should I do?"}
          </button>
        ) : (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 rounded-xl p-4 animate-in fade-in zoom-in duration-300">
            <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> AI Safety Guidance
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{advice}</p>
             <p className="text-[10px] text-gray-500 italic">This is contextual advice, not a replacement for emergency services (911).</p>
          </div>
        )}
      </div>
    </div>
  );
}
