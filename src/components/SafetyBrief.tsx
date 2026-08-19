import { AlertTriangle, Sparkles, TrendingUp, Info } from "lucide-react";
import { SafetyBrief as SafetyBriefType } from "@/types";

type Props = {
  brief: SafetyBriefType | null;
  loading: boolean;
};

export default function SafetyBrief({ brief, loading }: Props) {
  if (loading) {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/10 border-b border-blue-100 dark:border-blue-900/30 p-4 animate-pulse">
        <div className="h-4 bg-blue-200 dark:bg-blue-800/50 rounded w-1/3 mb-3"></div>
        <div className="h-3 bg-blue-200 dark:bg-blue-800/50 rounded w-full mb-2"></div>
        <div className="h-3 bg-blue-200 dark:bg-blue-800/50 rounded w-2/3"></div>
      </div>
    );
  }

  if (!brief) return null;

  return (
    <div className="bg-blue-50 dark:bg-blue-900/10 border-b border-blue-100 dark:border-blue-900/30 p-4">
      <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300 font-bold text-sm mb-2">
        <Sparkles className="w-4 h-4" />
        AI Safety Brief
        <span className="ml-auto text-[10px] font-normal uppercase bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full flex items-center gap-1">
          <Info className="w-3 h-3" /> Auto-Generated
        </span>
      </div>
      
      <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
        {brief.summaryText}
      </p>

      {brief.emergingRisks.length > 0 && (
        <div className="mb-3">
          <h4 className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase flex items-center gap-1 mb-1.5">
            <TrendingUp className="w-3.5 h-3.5" /> Emerging Trends
          </h4>
          <ul className="text-sm text-gray-700 dark:text-gray-300 list-disc pl-5 space-y-1">
            {brief.emergingRisks.map((risk, i) => (
              <li key={i}>{risk}</li>
            ))}
          </ul>
        </div>
      )}

      {brief.generalPrecautions.length > 0 && (
        <div>
           <h4 className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase flex items-center gap-1 mb-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> General Precautions
          </h4>
          <ul className="text-sm text-gray-700 dark:text-gray-300 list-disc pl-5 space-y-1">
            {brief.generalPrecautions.map((precaution, i) => (
              <li key={i}>{precaution}</li>
            ))}
          </ul>
        </div>
      )}
      
      <p className="text-[10px] text-gray-500 mt-3 pt-3 border-t border-blue-100 dark:border-blue-800/30">
        Based strictly on unverified community reports. For official information, contact local authorities.
      </p>
    </div>
  );
}
