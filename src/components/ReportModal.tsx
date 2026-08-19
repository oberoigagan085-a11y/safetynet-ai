"use client";
import { useState } from "react";
import { X, MapPin, AlertCircle } from "lucide-react";

type Props = {
  onClose: () => void;
  onSubmit: () => void;
};

export default function ReportModal({ onClose, onSubmit }: Props) {
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !location) return;
    setIsSubmitting(true);

    try {
      await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, location, category: "General" }),
      });
      onSubmit();
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-800">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            Report Safety Issue
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4 overflow-y-auto">
          <div>
            <label className="block text-sm font-medium mb-1">What happened?</label>
            <textarea 
              autoFocus
              className="w-full border dark:border-gray-700 bg-transparent rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none h-24"
              placeholder="E.g., The street light is broken and it's very dark..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
              <input 
                type="text"
                className="w-full border dark:border-gray-700 bg-transparent rounded-lg pl-10 p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="E.g., North Gate, Main St"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mt-4">
            <button 
              type="submit" 
              disabled={isSubmitting || !description || !location}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit Report"}
            </button>
            <p className="text-xs text-center text-gray-500 mt-3">
              By submitting, you agree this is a community report and not a replacement for emergency services.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
