
import { PipelineStep } from './types';

export const DEFAULT_STEPS: PipelineStep[] = [
  {
    id: 'setup',
    name: 'Setup Environment',
    description: 'Install Node.js and dependencies',
    enabled: true
  },
  {
    id: 'lint',
    name: 'Linting',
    description: 'Static code analysis using ESLint',
    enabled: true,
    requires: ['setup']
  },
  {
    id: 'test',
    name: 'Unit Testing',
    description: 'Run Vitest or Jest test suites',
    enabled: true,
    requires: ['setup']
  },
  {
    id: 'build',
    name: 'Production Build',
    description: 'Compiling assets for production',
    enabled: true,
    requires: ['test', 'lint']
  },
  {
    id: 'version',
    name: 'Semantic Release',
    description: 'Automated versioning and changelog',
    enabled: true,
    requires: ['build']
  },
  {
    id: 'notify',
    name: 'Slack Notification',
    description: 'Ping team on success/failure',
    enabled: true,
    requires: ['build']
  },
  {
    id: 'deploy',
    name: 'Deployment',
    description: 'Push to Registry or Cloud',
    enabled: false,
    requires: ['version']
  }
];
