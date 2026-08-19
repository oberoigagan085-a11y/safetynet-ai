import { Incident } from "@/types";
import { Users, MapPin, Sparkles } from "lucide-react";

type Props = {
  incident: Incident;
  onClick: () => void;
};

const severityColors = {
  LOW: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800/50",
  MEDIUM: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50",
  HIGH: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800/50",
  CRITICAL: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800/50",
  UNKNOWN: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700",
  "PENDING AI": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800/50",
};

export default function IncidentCard({ incident, onClick }: Props) {
  const colorClass = severityColors[incident.severity] || severityColors.UNKNOWN;
  const latestReport = incident.reports[0];

  return (
    <div 
      onClick={onClick}
      className={`p-4 mb-3 rounded-xl border cursor-pointer hover:shadow-md transition bg-white dark:bg-gray-900 ${
        incident.severity === 'CRITICAL' ? 'border-red-500/50 dark:border-red-500/50' : 'border-gray-100 dark:border-gray-800'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex gap-2 items-center">
          <span className={`text-xs font-bold px-2 py-1 rounded-md border ${colorClass}`}>
            {incident.severity}
          </span>
          {incident.isAiAnalyzed && (
            <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-1.5 py-0.5 rounded">
              <Sparkles className="w-3 h-3" /> AI Analyzed
            </span>
          )}
        </div>
        <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
          {new Date(incident.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      
      <h3 className="font-bold text-base leading-tight mb-1 line-clamp-2">
        {incident.title}
      </h3>
      
      <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mb-3">
        <MapPin className="w-3.5 h-3.5" />
        <span className="truncate">{latestReport.location}</span>
      </div>

      <div className="flex justify-between items-center text-xs border-t dark:border-gray-800 pt-3">
        <div className="flex items-center gap-1.5 text-gray-500">
          <Users className="w-3.5 h-3.5" />
          <span>{incident.reports.length} Related {incident.reports.length === 1 ? 'Report' : 'Reports'}</span>
        </div>
        {incident.isAiAnalyzed && (
          <div className="flex items-center gap-1">
            <span className="text-gray-400">Confidence:</span>
            <span className={`font-semibold ${incident.confidence === 'HIGH' ? 'text-green-500' : 'text-yellow-500'}`}>
              {incident.confidence}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
