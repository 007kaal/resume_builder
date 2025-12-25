import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import * as agentService from '../services/agent.service.js';
import { parseFile, formatFileContext, ParsedFile } from '../services/fileParser.service.js';

const router = Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5, // Max 5 files at once
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/json',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    const allowedExtensions = ['.pdf', '.json', '.doc', '.docx', '.txt'];

    const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));

    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type not allowed: ${file.mimetype}`));
    }
  },
});

// Multer error handler wrapper
const handleMulterError = (uploadMiddleware: ReturnType<typeof upload.array>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ error: `Upload error: ${err.message}` });
      } else if (err) {
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  };
};

// Store uploaded file contexts per resume (cleared on chat clear)
const fileContexts: Map<string, ParsedFile[]> = new Map();

// POST /api/chat/:resumeId - Send a chat message (with optional files)
router.post('/:resumeId', handleMulterError(upload.array('files', 5)), async (req: Request, res: Response) => {
  try {
    const { resumeId } = req.params;
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    // Parse uploaded files if any
    const files = req.files as Express.Multer.File[] | undefined;
    if (files && files.length > 0) {
      const parsedFiles: ParsedFile[] = [];

      for (const file of files) {
        try {
          const parsed = await parseFile(file.buffer, file.originalname);
          parsedFiles.push(parsed);
        } catch (error) {
          console.error(`Failed to parse file ${file.originalname}:`, error);
          // Continue with other files
        }
      }

      // Store parsed files for this resume's context
      const existingFiles = fileContexts.get(resumeId) || [];
      fileContexts.set(resumeId, [...existingFiles, ...parsedFiles]);
    }

    // Get file context for this resume
    const resumeFileContext = fileContexts.get(resumeId) || [];
    const fileContextString = formatFileContext(resumeFileContext);

    // Send message with file context
    const result = await agentService.chat(resumeId, message, fileContextString);

    res.json({
      ...result,
      uploadedFiles: fileContexts.get(resumeId)?.map(f => ({ filename: f.filename, type: f.type })) || [],
    });
  } catch (error) {
    console.error('Error in chat:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to process chat message';
    res.status(500).json({ error: errorMessage });
  }
});

// POST /api/chat/:resumeId/upload - Upload files only (without message)
router.post('/:resumeId/upload', handleMulterError(upload.array('files', 5)), async (req: Request, res: Response) => {
  try {
    const { resumeId } = req.params;
    const files = req.files as Express.Multer.File[] | undefined;

    if (!files || files.length === 0) {
      res.status(400).json({ error: 'No files uploaded' });
      return;
    }

    const parsedFiles: ParsedFile[] = [];
    const errors: string[] = [];

    for (const file of files) {
      try {
        const parsed = await parseFile(file.buffer, file.originalname);
        parsedFiles.push(parsed);
      } catch (error) {
        errors.push(`Failed to parse ${file.originalname}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Store parsed files for this resume's context
    const existingFiles = fileContexts.get(resumeId) || [];
    fileContexts.set(resumeId, [...existingFiles, ...parsedFiles]);

    res.json({
      success: true,
      uploadedFiles: parsedFiles.map(f => ({ filename: f.filename, type: f.type })),
      errors: errors.length > 0 ? errors : undefined,
      totalFiles: fileContexts.get(resumeId)?.length || 0,
    });
  } catch (error) {
    console.error('Error uploading files:', error);
    res.status(500).json({ error: 'Failed to upload files' });
  }
});

// GET /api/chat/:resumeId/files - Get list of uploaded files
router.get('/:resumeId/files', (req: Request, res: Response) => {
  const { resumeId } = req.params;
  const files = fileContexts.get(resumeId) || [];

  res.json({
    files: files.map(f => ({ filename: f.filename, type: f.type })),
  });
});

// DELETE /api/chat/:resumeId/files/:filename - Remove a specific file
router.delete('/:resumeId/files/:filename', (req: Request, res: Response) => {
  const { resumeId, filename } = req.params;
  const files = fileContexts.get(resumeId) || [];

  const filteredFiles = files.filter(f => f.filename !== filename);

  if (filteredFiles.length === files.length) {
    res.status(404).json({ error: 'File not found' });
    return;
  }

  fileContexts.set(resumeId, filteredFiles);
  res.json({ success: true, remainingFiles: filteredFiles.length });
});

// DELETE /api/chat/:resumeId - Clear chat history and files
router.delete('/:resumeId', (_req: Request, res: Response) => {
  try {
    const { resumeId } = _req.params;
    agentService.clearChatHistory(resumeId);
    fileContexts.delete(resumeId); // Also clear file context
    res.json({ success: true });
  } catch (error) {
    console.error('Error clearing chat history:', error);
    res.status(500).json({ error: 'Failed to clear chat history' });
  }
});

export default router;
