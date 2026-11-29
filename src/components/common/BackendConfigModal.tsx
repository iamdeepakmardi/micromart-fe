import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { api } from '../../services/api';
import { BackendMode } from '../../types';
import { Activity, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface BackendConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onModeChange: (mode: BackendMode) => void;
}

interface HealthState {
  live: boolean;
  message: string;
  services?: {
    auth: boolean;
    catalog: boolean;
    orders: boolean;
    payments: boolean;
    details?: Record<string, string>;
  };
}

export const BackendConfigModal: React.FC<BackendConfigModalProps> = ({
  isOpen,
  onClose,
  onModeChange,
}) => {
  const [currentMode, setCurrentMode] = useState<BackendMode>(api.getMode());
  const [customUrl, setCustomUrl] = useState<string>(api.getCustomBaseUrl());
  const [healthStatus, setHealthStatus] = useState<HealthState | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentMode(api.getMode());
      setCustomUrl(api.getCustomBaseUrl());
      checkHealth();
    }
  }, [isOpen]);

  const checkHealth = async () => {
    setIsChecking(true);
    const status = await api.checkBackendHealth();
    setHealthStatus(status);
    setIsChecking(false);
  };

  const handleSave = () => {
    api.setMode(currentMode);
    api.setCustomBaseUrl(customUrl);
    onModeChange(currentMode);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="SYSTEM SETTINGS // BACKEND BRIDGE">
      <div className="space-y-5 sm:space-y-6">
        <div>
          <label className="block text-xs font-mono font-bold uppercase mb-2">
            Execution Mode
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCurrentMode('mock')}
              className={`p-3 text-left border-3 border-black font-mono transition-all cursor-pointer ${
                currentMode === 'mock'
                  ? 'bg-[#FFE600] shadow-[4px_4px_0px_0px_#000] -translate-x-0.5 -translate-y-0.5'
                  : 'bg-white hover:bg-neutral-100 shadow-[2px_2px_0px_0px_#000]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs uppercase">Edge Mock Sandbox</span>
                {currentMode === 'mock' && <CheckCircle className="w-4 h-4 text-black" />}
              </div>
              <p className="text-[11px] font-sans font-medium text-neutral-700 leading-snug">
                Self-contained in-memory database with preloaded catalog, orders, and mock Stripe payments. Ideal for Cloudflare Pages preview.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setCurrentMode('live')}
              className={`p-3 text-left border-3 border-black font-mono transition-all cursor-pointer ${
                currentMode === 'live'
                  ? 'bg-[#86EFAC] shadow-[4px_4px_0px_0px_#000] -translate-x-0.5 -translate-y-0.5'
                  : 'bg-white hover:bg-neutral-100 shadow-[2px_2px_0px_0px_#000]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs uppercase">Live Microservices</span>
                {currentMode === 'live' && <CheckCircle className="w-4 h-4 text-black" />}
              </div>
              <p className="text-[11px] font-sans font-medium text-neutral-700 leading-snug">
                Connects to local Docker cluster (ports 3000-3003) or remote production gateway via REST & SAGA choreography.
              </p>
            </button>
          </div>
        </div>

        {/* Custom URL Setting */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-mono font-bold uppercase">
              Custom Gateway / Cloudflare Worker URL
            </label>
            <div className="flex items-center gap-1.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => setCustomUrl('https://micromart-be.deepakmardi22.workers.dev')}
                className="underline hover:text-black text-neutral-600 font-bold cursor-pointer"
              >
                Worker
              </button>
              <span>|</span>
              <button
                type="button"
                onClick={() => setCustomUrl('')}
                className="underline hover:text-black text-neutral-600 font-bold cursor-pointer"
              >
                Local / Relative
              </button>
            </div>
          </div>
          <input
            type="text"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="e.g. https://micromart-be.deepakmardi22.workers.dev or empty for relative /api"
            className="neo-input text-xs font-mono"
          />
          <p className="text-[10px] text-neutral-500 mt-1 font-mono">
            Default Cloudflare Worker: <code className="bg-neutral-100 px-1 border border-black/20">https://micromart-be.deepakmardi22.workers.dev</code>
          </p>
        </div>

        {/* Live Diagnostics Card */}
        <div className="bg-white border-2 border-black p-3.5 shadow-[3px_3px_0px_0px_#000] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-black" /> Cluster Diagnostics
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={checkHealth}
              disabled={isChecking}
              className="py-1 px-2 text-[10px]"
            >
              <RefreshCw className={`w-3 h-3 ${isChecking ? 'animate-spin' : ''}`} />
              Recheck
            </Button>
          </div>

          <div className="flex items-start sm:items-center gap-2">
            {healthStatus?.live ? (
              <CheckCircle className="w-5 h-5 text-green-600 stroke-[2.5] shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-500 stroke-[2.5] shrink-0 mt-0.5 sm:mt-0" />
            )}
            <div>
              <p className="text-xs font-bold font-mono">
                {healthStatus?.live ? 'CLUSTER OPERATIONAL' : 'LOCAL CLUSTER OFFLINE / UNREACHABLE'}
              </p>
              <p className="text-[11px] text-neutral-600 font-sans">
                {healthStatus?.message || 'Inspecting network ping...'}
              </p>
            </div>
          </div>

          {/* Microservice Per-Service Grid */}
          {healthStatus?.services && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-black/10 font-mono text-[11px]">
              <div className="p-2 border border-black bg-neutral-50 flex flex-col justify-between">
                <span className="text-[10px] text-neutral-500 uppercase block font-bold">Auth Svc (3000)</span>
                <span className={healthStatus.services.auth ? 'text-green-700 font-black' : 'text-neutral-400 font-bold'}>
                  {healthStatus.services.auth ? '● ONLINE' : '○ OFFLINE'}
                </span>
              </div>
              <div className="p-2 border border-black bg-neutral-50 flex flex-col justify-between">
                <span className="text-[10px] text-neutral-500 uppercase block font-bold">Catalog Svc (3001)</span>
                <span className={healthStatus.services.catalog ? 'text-green-700 font-black' : 'text-neutral-400 font-bold'}>
                  {healthStatus.services.catalog ? '● ONLINE' : '○ OFFLINE'}
                </span>
              </div>
              <div className="p-2 border border-black bg-neutral-50 flex flex-col justify-between">
                <span className="text-[10px] text-neutral-500 uppercase block font-bold">Orders SAGA (3002)</span>
                <span className={healthStatus.services.orders ? 'text-green-700 font-black' : 'text-neutral-400 font-bold'}>
                  {healthStatus.services.orders ? '● ONLINE' : '○ OFFLINE'}
                </span>
              </div>
              <div className="p-2 border border-black bg-neutral-50 flex flex-col justify-between">
                <span className="text-[10px] text-neutral-500 uppercase block font-bold">Payments (3003)</span>
                <span className={healthStatus.services.payments ? 'text-green-700 font-black' : 'text-neutral-400 font-bold'}>
                  {healthStatus.services.payments ? '● ONLINE' : '○ OFFLINE'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} className="w-full sm:w-auto">
            Apply Configuration
          </Button>
        </div>
      </div>
    </Modal>
  );
};
