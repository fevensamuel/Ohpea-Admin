import { useState, useEffect } from 'react';
import { SettingsApi } from '@/api/settings';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/context/ToastContext';
import { Sliders, Save, ShieldCheck } from 'lucide-react';

interface StatsSettings {
  accreditedHotels: number;
  certifiedGuides: number;
  trainingGraduates: number;
}

const STAT_FIELDS: { key: keyof StatsSettings; label: string }[] = [
  { key: 'accreditedHotels', label: 'Accredited hotels' },
  { key: 'certifiedGuides', label: 'Certified guides' },
  { key: 'trainingGraduates', label: 'Training graduates' },
];

export function SiteSettings() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<StatsSettings>({ accreditedHotels: 0, certifiedGuides: 0, trainingGraduates: 0 });

  useEffect(() => {
    SettingsApi.get<StatsSettings>('stats')
      .then((data) => { if (data) setStats(data); })
      .catch(() => toast.error('Failed to load public website counters'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await SettingsApi.update('stats', stats);
      toast.success('Public website counters updated successfully.');
    } catch {
      toast.error('Failed to update public website counters');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading public website counters..." size="lg" />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-[#103f34]" />
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Public Website Counters</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">Edit the supplementary statistics shown on the homepage. The active member count is calculated automatically.</p>
      </div>

      <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-6 text-xs">
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#246b55]" />
            Homepage statistics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STAT_FIELDS.map(({ key, label }) => (
              <div key={key}>
                <label className="block font-semibold text-slate-700 mb-1">{label}</label>
                <input type="number" min={0} value={stats[key]}
                  onChange={(e) => setStats({ ...stats, [key]: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 tabular-nums focus:outline-none focus:ring-1 focus:ring-emerald-700" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end pt-4 border-t border-slate-100">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#103f34] text-white hover:bg-[#246b55] transition-colors shadow-2xs disabled:opacity-50">
            <Save className="w-4 h-4 text-[#b49a5a]" />
            <span>{saving ? 'Saving...' : 'Save counters'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
