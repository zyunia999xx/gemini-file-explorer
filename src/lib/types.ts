// Store Types
export interface Store {
  name: string;
  displayName?: string;
  createTime?: string;
  updateTime?: string;
}

// Document/File Types
export type DocumentState = 'STATE_UNSPECIFIED' | 'INDEXING' | 'ACTIVE' | 'FAILED';

export interface Document {
  name: string;
  displayName?: string;
  state: DocumentState;
  sizeBytes?: number;
  mimeType?: string;
  createTime?: string;
  updateTime?: string;
  customMetadata?: MetadataEntry[];
}

export interface MetadataEntry {
  key: string;
  stringValue?: string;
  numericValue?: number;
  stringListValue?: string[];
}

// Upload Types
export interface UploadConfig {
  displayName: string;
  customMetadata?: MetadataEntry[];
  maxTokensPerChunk?: number;
  maxOverlapTokens?: number;
}

export interface UploadProgress {
  status: 'idle' | 'uploading' | 'indexing' | 'completed' | 'failed';
  progress: number;
  fileName: string;
  error?: string;
}

// Search Types
export interface SearchRequest {
  storeId: string;
  query: string;
  model?: string;
  systemPrompt?: string;
}

export interface Citation {
  title: string;
  uri?: string;
}

export interface SearchResponse {
  answer: string;
  citations: Citation[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  timestamp: Date;
}

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}
