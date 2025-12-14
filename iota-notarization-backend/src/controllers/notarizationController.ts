import { Request, Response } from "express";
import { NotarizationService } from "../services/notarizationService";
import { CryptoUtils } from "../utils/crypto";

// Singleton service instance? Or new per request?
// Service has state (clients). Singleton is better.
const notarizationService = new NotarizationService();

export class NotarizationController {
  // Compute hash for uploaded file
  async createFileHash(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "file is required (as multipart/form-data)",
        });
      }

      const fileBuffer = req.file.buffer;
      const hash = CryptoUtils.computeFileHash(fileBuffer);

      res.json({
        success: true,
        hash,
        algorithm: "sha256",
      });
    } catch (error: any) {
      console.error("File hash error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  // Create Dynamic Notarization
  createDynamic = async (req: Request, res: Response) => {
    try {
      // Handle file upload if present
      let fileHash = "";
      if (req.file) {
        // Calculate hash
        fileHash = CryptoUtils.computeFileHash(req.file.buffer);
      } else if (req.body.fileHash) {
        fileHash = req.body.fileHash;
      } else {
        return res.status(400).json({ error: "File or fileHash is required" });
      }

      const { metadata, description, unlockAt, untilDestroyed, senderAddress } = req.body;

      // Construct content (e.g., hash)
      // For simplicity, we use the hash as the content
      const content = fileHash;
      
      const transferLock = {
        unlockAt: unlockAt ? Number(unlockAt) : undefined,
        untilDestroyed: untilDestroyed === 'true' || untilDestroyed === true
      };

      if (senderAddress) {
          // Client-side signing flow
          const txBytes = await notarizationService.buildDynamicNotarizationTx(
              senderAddress,
              content,
              metadata || "No metadata",
              description,
              transferLock
          );
          return res.status(200).json({ transactionBytes: txBytes });
      }

      // Server-side signing flow
      const result = await notarizationService.createDynamicNotarization(
        content,
        metadata || "No metadata",
        description,
        transferLock
      );

      res.status(201).json(result);
    } catch (error) {
      console.error("Error creating dynamic notarization:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Internal Server Error" });
    }
  };

  // Create Locked Notarization
  createLocked = async (req: Request, res: Response) => {
    try {
      // Handle file upload if present
      let fileHash = "";
      if (req.file) {
        // Calculate hash
        fileHash = CryptoUtils.computeFileHash(req.file.buffer);
      } else if (req.body.fileHash) {
        fileHash = req.body.fileHash;
      } else {
        return res.status(400).json({ error: "File or fileHash is required" });
      }

      const { metadata, description, unlockAt, senderAddress } = req.body;

      // Construct content
      const content = fileHash;

      const deleteLock = {
        unlockAt: unlockAt ? Number(unlockAt) : undefined
      };

      if (senderAddress) {
           // Client-side signing flow
          const txBytes = await notarizationService.buildLockedNotarizationTx(
              senderAddress,
              content,
              metadata || "No metadata",
              description,
              deleteLock
          );
          return res.status(200).json({ transactionBytes: txBytes });
      }

      // Server-side signing flow
      const result = await notarizationService.createLockedNotarization(
        content,
        metadata || "No metadata",
        description,
        deleteLock
      );

      res.status(201).json(result);
    } catch (error) {
      console.error("Error creating locked notarization:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Internal Server Error" });
    }
  };

  // Update State
  async updateState(req: Request, res: Response) {
    try {
      const { notarizationId } = req.params;
      const { content, metadata } = req.body;

      if (!notarizationId || !content) {
        return res.status(400).json({
          success: false,
          error: "notarizationId and content are required",
        });
      }

      // Validate content is a valid SHA-256 hash
      if (!CryptoUtils.isValidSHA256Hash(content)) {
        return res.status(400).json({
          success: false,
          error: "content must be a valid SHA-256 hash (64 hex characters)",
        });
      }

      const result = await notarizationService.updateState(
        notarizationId,
        content,
        metadata || ""
      );

      res.json({
        success: true,
        notarizationId,
        ...result,
      });
    } catch (error: any) {
      console.error("Update state error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  // Update Metadata
  async updateMetadata(req: Request, res: Response) {
    try {
      const { notarizationId } = req.params;
      const { metadata } = req.body;

      if (!notarizationId) {
        return res.status(400).json({
          success: false,
          error: "notarizationId is required",
        });
      }

      const result = await notarizationService.updateMetadata(
        notarizationId,
        metadata
      );

      res.json({
        success: true,
        notarizationId,
        ...result,
      });
    } catch (error: any) {
      console.error("Update metadata error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  // Transfer Notarization
  async transferNotarization(req: Request, res: Response) {
    try {
      const { notarizationId } = req.params;
      const { recipientAddress } = req.body;

      if (!notarizationId || !recipientAddress) {
        return res.status(400).json({
          success: false,
          error: "notarizationId and recipientAddress are required",
        });
      }

      const result = await notarizationService.transferNotarization(
        notarizationId,
        recipientAddress
      );

      res.json({
        success: true,
        notarizationId,
        recipientAddress,
        ...result,
      });
    } catch (error: any) {
      console.error("Transfer error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  // Destroy Notarization
  async destroyNotarization(req: Request, res: Response) {
    try {
      const { notarizationId } = req.params;

      if (!notarizationId) {
        return res.status(400).json({
          success: false,
          error: "notarizationId is required",
        });
      }

      const result = await notarizationService.destroyNotarization(
        notarizationId
      );

      res.json({
        success: true,
        notarizationId,
        ...result,
      });
    } catch (error: any) {
      console.error("Destroy error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  // Get Notarization Details
  async getDetails(req: Request, res: Response) {
    try {
      const { notarizationId } = req.params;

      if (!notarizationId) {
        return res.status(400).json({
          success: false,
          error: "notarizationId is required",
        });
      }

      const details = await notarizationService.getNotarizationDetails(
        notarizationId
      );

      res.json({
        success: true,
        ...details,
      });
    } catch (error: any) {
      // console.error("Get details error:", error); 
      // Avoid spamming logs for user lookups that fail (e.g. invalid ID)
      // But for debugging it's useful.
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  // Verify Notarization
  async verify(req: Request, res: Response) {
    try {
      const { notarizationId, expectedContent } = req.body;

      if (!notarizationId || !expectedContent) {
        return res.status(400).json({
          success: false,
          error: "notarizationId and expectedContent are required",
        });
      }

      // Validate expectedContent is a valid SHA-256 hash
      if (!CryptoUtils.isValidSHA256Hash(expectedContent)) {
        return res.status(400).json({
          success: false,
          error:
            "expectedContent must be a valid SHA-256 hash (64 hex characters)",
        });
      }

      const result = await notarizationService.verifyNotarization(
        notarizationId,
        expectedContent
      );

      res.json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      console.error("Verify error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  // Get Wallet Info
  async getWalletInfo(req: Request, res: Response) {
    try {
      const walletInfo = await notarizationService.getWalletInfo();

      res.json({
        success: true,
        ...walletInfo,
      });
    } catch (error: any) {
      console.error("Wallet info error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  // Health Check - UPDATED METHOD
  async healthCheck(req: Request, res: Response) {
    try {
      const health = await notarizationService.healthCheck();

      if (health.success) {
        res.json({
          success: true,
          message: "IOTA Notarization Backend is healthy",
          timestamp: health.timestamp,
          network: "testnet",
          packageId: process.env.IOTA_NOTARIZATION_PKG_ID,
          wallet: health.wallet,
        });
      } else {
        res.status(500).json(health);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: `Health check failed: ${error.message}`,
      });
    }
  }
}
