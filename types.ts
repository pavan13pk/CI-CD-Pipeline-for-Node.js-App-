
export enum StepStatus {
  IDLE = 'idle',
  ACTIVE = 'active',
  SUCCESS = 'success',
  ERROR = 'error'
}

export interface PipelineStep {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  requires?: string[];
}

export interface PipelineConfig {
  projectName: string;
  nodeVersion: string;
  branch: string;
  registry: 'npm' | 'docker' | 'none';
  enableVersioning: boolean;
  enableSlack: boolean;
  slackWebhookUrl: string;
  steps: PipelineStep[];
}

export interface GeminiResponse {
  optimization: string;
  securityTips: string[];
  explanation: string;
}
