
import React, { useState } from 'react';
import { PipelineConfig } from '../types';

interface CodeOutputProps {
  config: PipelineConfig;
}

const CodeOutput: React.FC<CodeOutputProps> = ({ config }) => {
  const [copied, setCopied] = useState(false);

  const generateYaml = () => {
    const enabledSteps = config.steps.filter(s => s.enabled);
    
    let yaml = `name: ${config.projectName} CI/CD\n\non:\n  push:\n    branches: [ ${config.branch} ]\n  pull_request:\n    branches: [ ${config.branch} ]\n\njobs:`;

    if (enabledSteps.some(s => s.id === 'setup' || s.id === 'lint' || s.id === 'test' || s.id === 'build')) {
      yaml += `\n  build-and-test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Use Node.js ${config.nodeVersion}\n        uses: actions/setup-node@v4\n        with:\n          node-version: ${config.nodeVersion}\n          cache: 'npm'`;
      
      if (enabledSteps.some(s => s.id === 'setup')) yaml += `\n      - name: Install dependencies\n        run: npm ci`;
      if (enabledSteps.some(s => s.id === 'lint')) yaml += `\n      - name: Lint\n        run: npm run lint`;
      if (enabledSteps.some(s => s.id === 'test')) yaml += `\n      - name: Test\n        run: npm test`;
      if (enabledSteps.some(s => s.id === 'build')) yaml += `\n      - name: Build\n        run: npm run build`;
    }

    if (enabledSteps.some(s => s.id === 'version')) {
      yaml += `\n\n  release:\n    needs: build-and-test\n    runs-on: ubuntu-latest\n    if: github.event_name == 'push' && github.ref == 'refs/heads/${config.branch}'\n    steps:\n      - uses: actions/checkout@v4\n      - name: Semantic Release\n        uses: cycjimmy/semantic-release-action@v4\n        env:\n          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}`;
    }

    if (config.enableSlack) {
      yaml += `\n\n  notify:\n    needs: [build-and-test, release]\n    if: always()\n    runs-on: ubuntu-latest\n    steps:\n      - name: Slack Notification\n        uses: rtCamp/action-slack-notify@v2\n        env:\n          SLACK_WEBHOOK: \${{ secrets.${config.slackWebhookUrl || 'SLACK_WEBHOOK'} }}`;
    }

    return yaml;
  };

  const yamlContent = generateYaml();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(yamlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-8 bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
      <div className="bg-slate-800 px-6 py-3 flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          <span className="ml-2 text-xs font-mono text-slate-400">.github/workflows/main.yml</span>
        </div>
        <button 
          onClick={copyToClipboard}
          className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded transition-colors"
        >
          {copied ? 'Copied!' : 'Copy YAML'}
        </button>
      </div>
      <pre className="p-6 overflow-x-auto text-sm font-mono text-blue-300 leading-relaxed max-h-[600px] scrollbar-thin scrollbar-thumb-slate-700">
        <code>{yamlContent}</code>
      </pre>
    </div>
  );
};

export default CodeOutput;
