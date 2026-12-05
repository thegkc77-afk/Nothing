import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, RotateCcw, Trash2, LogOut, CheckCircle2, HardDrive } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useAppStore, useActiveDataset } from '../../store/useAppStore';
import { useBackendSync } from '../../hooks/useBackendSync';
import { farmerService } from '../../services/farmerService';
import { seasonService } from '../../services/seasonService';
import { authService } from '../../services/authService';
import { BIHAR_DISTRICTS, COMMON_CROPS } from '../../data/demoData';
import type { ExportedRecordsPayload } from '../../services/mockAiSaathiService';

export const SettingsPage: React.FC = () => {
  const dataset = useActiveDataset();
  const sessionMode = useAppStore((s) => s.sessionMode);
  const { refreshDashboard } = useBackendSync();
  const updateProfile = useAppStore((s) => s.updateProfile);
  const updateFarmPlan = useAppStore((s) => s.updateFarmPlan);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const clearUserData = useAppStore((s) => s.clearUserData);
  const logout = useAppStore((s) => s.logout);
  const navigate = useNavigate();

  const [name, setName] = useState(dataset.profile.name);
  const [district, setDistrict] = useState(dataset.profile.district);
  const [crop, setCrop] = useState(dataset.farmPlan.crop);
  const [landSize, setLandSize] = useState(dataset.farmPlan.landSize);
  const [budget, setBudget] = useState(dataset.farmPlan.availableBudget);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sessionMode === 'user') {
      await farmerService.updateProfile({
        preferredName: name.trim() || 'Farmer',
        district,
        landArea: Math.max(0.1, landSize),
      });
      if (dataset.activeSeasonId) {
        await seasonService.updateSeason(dataset.activeSeasonId, {
          cropName: crop,
          cultivationBudget: Math.max(0, budget),
        });
      }
      await refreshDashboard();
    } else {
      updateProfile({ name: name.trim() || 'Farmer', district });
      updateFarmPlan({
        crop,
        landSize: Math.max(0.1, landSize),
        availableBudget: Math.max(0, budget),
      });
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleExport = () => {
    const payload: ExportedRecordsPayload = {
      exportedAt: new Date().toISOString(),
      app: 'FasalSapna',
      version: '1.0-frontend-prototype',
      profile: dataset.profile,
      farmPlan: dataset.farmPlan,
      goals: dataset.goals,
      expenses: dataset.expenses,
      buyerOffers: dataset.buyerOffers,
      harvestRecords: dataset.harvestRecords,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fasalsapna-records-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageMeta title="Settings & Profile — FasalSapna" />

      <div>
        <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
          Profile & Settings
        </h1>
        <p className="mt-1 text-base text-ink-secondary">
          Manage your farmer profile, farm details, and local device records.
        </p>
      </div>

      {/* Local Storage Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-border bg-sage/50 p-4 text-sm text-forest-deep">
        <HardDrive className="h-5 w-5 shrink-0 text-forest mt-0.5" />
        <div>
          <p className="font-semibold">Stored Locally on Your Device</p>
          <p className="mt-0.5 text-ink-secondary">
            In this frontend prototype, all records are saved in your browser&apos;s local storage.
            Cloud synchronisation is not active yet.
          </p>
        </div>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-status-success/30 bg-sage p-4 text-sm font-medium text-forest-deep"
        >
          <CheckCircle2 className="h-5 w-5 text-status-success" />
          <span>Profile and farm settings saved locally.</span>
        </div>
      )}

      {/* Edit Profile & Farm Details */}
      <form onSubmit={handleSave} className="rounded-xl border border-border bg-white p-6 space-y-5">
        <h2 className="font-heading text-lg font-bold text-ink">Farmer & Farm Details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-ink">Farmer Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink"
            >
              {BIHAR_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink">Primary Crop</label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink"
            >
              {COMMON_CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink">
              Land Size ({dataset.farmPlan.landUnit})
            </label>
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={landSize}
              onChange={(e) => setLandSize(Math.max(0.1, Number(e.target.value) || 0))}
              className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink">
              Seasonal Budget (₹)
            </label>
            <input
              type="number"
              min={0}
              step={500}
              value={budget}
              onChange={(e) => setBudget(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink"
            />
          </div>
        </div>

        <button
          type="submit"
          className="min-h-[48px] rounded-md bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
        >
          Save Changes
        </button>
      </form>

      {/* Data Management & Session */}
      <div className="rounded-xl border border-border bg-white p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-ink">Local Data & Session</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-border bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
          >
            <Download className="h-4 w-4 text-forest" />
            Export Local Records (JSON)
          </button>

          {sessionMode === 'demo' ? (
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setSavedNotice(true);
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-border bg-white px-4 py-2.5 text-sm font-semibold text-forest hover:bg-sage"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Data
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-status-error/40 bg-white px-4 py-2.5 text-sm font-semibold text-status-error hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Clear Personal Data
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-border bg-cream px-4 py-2.5 text-sm font-semibold text-ink hover:bg-sage/40"
          >
            <LogOut className="h-4 w-4" />
            Logout to Website
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear All Personal Records?"
        description="This will permanently remove your local profile, goals, Digital Khata expenses, and harvest records from this browser."
        confirmLabel="Clear Personal Data"
        onConfirm={async () => {
          if (sessionMode === 'user') {
            try {
              await authService.deleteAccount();
            } catch {
              // proceed clearing local state
            }
          }
          clearUserData();
          setConfirmClear(false);
          navigate('/');
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};
