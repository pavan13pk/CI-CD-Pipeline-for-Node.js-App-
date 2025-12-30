
import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { PipelineConfig, GeminiResponse } from './types';
import { DEFAULT_STEPS } from './constants';
import PipelineVisualizer from './components/PipelineVisualizer';
import ConfigPanel from './components/ConfigPanel';
import CodeOutput from './components/CodeOutput';

const optimizePipeline = async (config: PipelineConfig): Promise<GeminiResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Analyze this Node.js CI/CD configuration for GitHub Actions and provide optimizations, security tips, and a clear explanation of the flow.
  
  Config:
  - Node Version: ${config.nodeVersion}
  - Registry: ${config.registry}
  - Semantic Versioning: ${config.enableVersioning}
  - Slack Notifications: ${config.enableSlack}
  - Steps Enabled: ${config.steps.filter(s => s.enabled).map(s => s.name).join(', ')}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          optimization: { type: Type.STRING, description: "Specific performance optimizations for the YAML" },
          securityTips: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "List of security best practices for secrets and workflows"
          },
          explanation: { type: Type.STRING, description: "Plain english explanation of why this pipeline is robust" }
        },
        required: ["optimization", "securityTips", "explanation"]
      }
    }
  });

  const text = response.text || '{}';
  return JSON.parse(text) as GeminiResponse;
};

const App: React.FC = () => {
  const [config, setConfig] = useState<PipelineConfig>({
    projectName: 'NodeApp-Modern-Stack',
    nodeVersion: '20.x',
    branch: 'main',
    registry: 'none',
    enableVersioning: true,
    enableSlack: true,
    slackWebhookUrl: 'SLACK_WEBHOOK',
    steps: DEFAULT_STEPS
  });

  const [aiAnalysis, setAiAnalysis] = useState<GeminiResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleConfigChange = (updates: Partial<PipelineConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const toggleStep = (stepId: string) => {
    setConfig(prev => ({
      ...prev,
      steps: prev.steps.map(s => s.id === stepId ? { ...s, enabled: !s.enabled } : s)
    }));
  };

  const runAiOptimization = useCallback(async () => {
    setIsAnalyzing(true);
    try {
      const result = await optimizePipeline(config);
      setAiAnalysis(result);
    } catch (error) {
      console.error("AI Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [config]);

  // Initial analysis
  useEffect(() => {
    runAiOptimization();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">NodeFlow</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">CI/CD Pipeline Architect</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={runAiOptimization}
              disabled={isAnalyzing}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isAnalyzing ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-slate-800 hover:bg-slate-700 text-blue-400 border border-slate-700'
              }`}
            >
              {isAnalyzing ? (
                <div className="animate-spin h-4 w-4 border-2 border-blue-400 border-t-transparent rounded-full"></div>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              )}
              {isAnalyzing ? 'Analyzing Pipeline...' : 'Optimize with Gemini'}
            </button>
            <div className="h-8 w-[1px] bg-slate-800 mx-2"></div>
            <a 
              href="https://github.com/features/actions" 
              target="_blank" 
              rel="noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Sidebar - Config */}
          <div className="lg:col-span-4 space-y-6">
            <ConfigPanel 
              config={config} 
              onChange={handleConfigChange}
              onStepToggle={toggleStep}
            />
            
            {/* Gemini Insights Section */}
            {aiAnalysis && (
              <div className="bg-gradient-to-br from-blue-900/30 to-slate-800/50 p-6 rounded-xl border border-blue-500/30 shadow-inner">
                <h4 className="flex items-center gap-2 text-blue-400 font-bold mb-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Gemini Architect Insights
                </h4>
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-blue-300 uppercase font-bold tracking-wider">Optimization</span>
                    <p className="text-sm text-slate-300 mt-1">{aiAnalysis.optimization}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-purple-300 uppercase font-bold tracking-wider">Security Guardrails</span>
                    <ul className="mt-2 space-y-2">
                      {aiAnalysis.securityTips.map((tip, i) => (
                        <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">✓</span> {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Visualization & Code */}
          <div className="lg:col-span-8">
            <div className="space-y-8">
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Visual Workflow</h2>
                    <p className="text-slate-500 text-sm mt-1">Interactive DAG (Directed Acyclic Graph) of your pipeline execution</p>
                  </div>
                  <div className="bg-slate-800 rounded-full px-4 py-1 text-xs text-slate-400 border border-slate-700">
                    Runner: <span className="text-blue-400 font-mono">ubuntu-latest</span>
                  </div>
                </div>
                <PipelineVisualizer steps={config.steps} />
              </section>

              <section>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Action Manifest</h2>
                    <p className="text-slate-500 text-sm mt-1">Ready-to-use YAML configuration for GitHub</p>
                  </div>
                </div>
                <CodeOutput config={config} />
              </section>
              
              {aiAnalysis && (
                <section className="p-6 bg-slate-900/50 border border-slate-800 rounded-xl">
                  <h3 className="text-sm font-semibold text-slate-200 mb-3">Implementation Note</h3>
                  <p className="text-sm text-slate-400 leading-relaxed italic">
                    "{aiAnalysis.explanation}"
                  </p>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer Branding */}
      <footer className="mt-20 py-10 border-t border-slate-900 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-600 text-sm">
            NodeFlow CI/CD Architect • Powered by Gemini 3 Flash • {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
