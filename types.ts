
export interface H5PMetadata {
  title: string;
  language?: string;
  mainLibrary: string;
  authors?: Array<{ name: string; role: string }>;
  license?: string;
}

export interface H5PContent {
  metadata: H5PMetadata;
  contentData: any;
  files: Record<string, string>; // filename -> base64 or blob URL
}

export enum ConversionStatus {
  IDLE = 'IDLE',
  READING = 'READING',
  PARSING = 'PARSING',
  AI_PROCESSING = 'AI_PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
