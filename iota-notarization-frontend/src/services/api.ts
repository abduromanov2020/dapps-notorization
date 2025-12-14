import axios from "axios";

// Assume backend is on localhost:3001 for now, or use environment variable
// In Vite, env vars must start with VITE_
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api/notarizations";

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface NotarizationDetails {
  notarizationId: string;
  state: {
    content: string; // Hash
    metadata: string;
  };
  versionCount: number;
  description: string;
  metadata: string;
  createdAt: string;
  method: "Dynamic" | "Locked";
  locks: {
    transferLocked: boolean;
    updateLocked: boolean;
    destroyAllowed: boolean;
  };
}

export interface VerifyResult {
  verified: boolean;
  notarizationId: string;
  expectedContent: string;
  actualContent?: string;
  match?: boolean;
  error?: string;
}

export const api = {
  // System
  getHealth: async () => {
    const res = await client.get("/health");
    return res.data;
  },

  // Operations
  createFileHash: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await client.post("/hash", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.hash as string;
  },

  createDynamic: async (content: string, metadata: string, description?: string, transferLock?: any, senderAddress?: string) => {
    const res = await client.post("/dynamic", {
      fileHash: content,
      metadata,
      description,
      transferLock,
      senderAddress
    });
    return res.data;
  },

  createLocked: async (content: string, metadata: string, description?: string, deleteLock?: any, senderAddress?: string) => {
    const res = await client.post("/locked", {
      fileHash: content,
      metadata,
      description,
      deleteLock,
      senderAddress
    });
    return res.data;
  },

  // Query
  getDetails: async (id: string): Promise<NotarizationDetails> => {
    const res = await client.get(`/${id}`);
    return res.data as NotarizationDetails;
  },

  verify: async (notarizationId: string, expectedContent: string): Promise<VerifyResult> => {
    const res = await client.post("/verify", {
      notarizationId,
      expectedContent
    });
    return res.data;
  }
};
