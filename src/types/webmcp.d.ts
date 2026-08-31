declare global {
type WebMCPJsonSchema = {
  type: 'object';
  properties?: Record<string, unknown>;
  required?: string[];
  additionalProperties?: boolean;
};

type WebMCPToolAnnotations = {
  readOnlyHint?: boolean;
  untrustedContentHint?: boolean;
};

type WebMCPExecuteOptions = { signal?: AbortSignal };

type WebMCPTool = {
  name: string;
  title?: string;
  description: string;
  inputSchema?: WebMCPJsonSchema;
  annotations?: WebMCPToolAnnotations;
  execute: (input: Record<string, unknown>, options?: WebMCPExecuteOptions) => string | Promise<string>;
};

type WebMCPModelContext = EventTarget & {
  registerTool(tool: WebMCPTool, options?: { signal?: AbortSignal; exposedTo?: string[] }): Promise<void>;
  getTools?(options?: { fromOrigins?: string[] }): Promise<Array<{ name: string }>>;
};

  interface Document {
    readonly modelContext?: WebMCPModelContext;
  }
}

export {};
