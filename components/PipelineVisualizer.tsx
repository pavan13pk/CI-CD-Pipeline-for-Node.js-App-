
import React from 'react';
import { PipelineStep } from '../types';

interface PipelineVisualizerProps {
  steps: PipelineStep[];
}

const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({ steps }) => {
  const enabledSteps = steps.filter(s => s.enabled);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-8 overflow-x-auto">
      <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
        <span className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></span>
        Workflow Architecture
      </h2>
      
      <div className="flex items-center gap-4 min-w-max pb-4">
        {enabledSteps.map((step, index) => (
          <React.Fragment key={step.id}>
            {/* Step Card */}
            <div className="relative group">
              <div className="w-48 p-4 rounded-lg bg-slate-800 border border-slate-600 hover:border-blue-400 transition-all cursor-default shadow-lg">
                <div className="text-xs font-mono text-blue-400 mb-1 uppercase tracking-wider">Step {index + 1}</div>
                <div className="font-semibold text-slate-100">{step.name}</div>
                <div className="text-xs text-slate-400 mt-2 leading-relaxed">{step.description}</div>
              </div>
              
              {/* Tooltip on hover */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-700 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                Action: jobs.${step.id}
              </div>
            </div>

            {/* Connection Arrow */}
            {index < enabledSteps.length - 1 && (
              <div className="flex flex-col items-center justify-center">
                <svg width="40" height="20" className="text-slate-600">
                  <path d="M0 10 L30 10 M25 5 L30 10 L25 15" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
      
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          <span>On: [push, pull_request]</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span>Environment: ubuntu-latest</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-purple-500"></div>
          <span>Permissions: contents: write</span>
        </div>
      </div>
    </div>
  );
};

export default PipelineVisualizer;
