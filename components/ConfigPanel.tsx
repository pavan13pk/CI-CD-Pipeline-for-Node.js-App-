
import React from 'react';
import { PipelineConfig, PipelineStep } from '../types';

interface ConfigPanelProps {
  config: PipelineConfig;
  onChange: (updates: Partial<PipelineConfig>) => void;
  onStepToggle: (stepId: string) => void;
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, onChange, onStepToggle }) => {
  return (
    <div className="space-y-8 bg-slate-800/50 p-6 rounded-xl border border-slate-700">
      <div>
        <h3 className="text-lg font-semibold mb-4 text-slate-100 border-b border-slate-700 pb-2">Project Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1 uppercase">Project Name</label>
            <input 
              type="text" 
              value={config.projectName}
              onChange={(e) => onChange({ projectName: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1 uppercase">Node Version</label>
              <select 
                value={config.nodeVersion}
                onChange={(e) => onChange({ nodeVersion: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm outline-none"
              >
                <option value="18.x">18.x (LTS)</option>
                <option value="20.x">20.x (Current)</option>
                <option value="22.x">22.x (Next)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1 uppercase">Default Branch</label>
              <input 
                type="text" 
                value={config.branch}
                onChange={(e) => onChange({ branch: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4 text-slate-100 border-b border-slate-700 pb-2">Active Modules</h3>
        <div className="space-y-3">
          {config.steps.map(step => (
            <label key={step.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-900/50 border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer group">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-200">{step.name}</span>
                <span className="text-[10px] text-slate-500 group-hover:text-slate-400">{step.description}</span>
              </div>
              <input 
                type="checkbox" 
                checked={step.enabled}
                onChange={() => onStepToggle(step.id)}
                className="w-4 h-4 rounded border-slate-700 text-blue-500 focus:ring-blue-500 bg-slate-900"
              />
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4 text-slate-100 border-b border-slate-700 pb-2">Integrations</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-300">Slack Notifications</span>
            <button 
              onClick={() => onChange({ enableSlack: !config.enableSlack })}
              className={`w-10 h-5 rounded-full transition-colors relative ${config.enableSlack ? 'bg-blue-600' : 'bg-slate-700'}`}
            >
              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${config.enableSlack ? 'left-6' : 'left-1'}`}></div>
            </button>
          </div>
          {config.enableSlack && (
            <input 
              type="password" 
              placeholder="SLACK_WEBHOOK_URL Secret Name"
              value={config.slackWebhookUrl}
              onChange={(e) => onChange({ slackWebhookUrl: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm outline-none placeholder:text-slate-600"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ConfigPanel;
