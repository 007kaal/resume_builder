import { Router, Request, Response } from 'express';
import * as resumeService from '../services/resume.service.js';

const router = Router();

// GET /api/resumes - List all resumes
router.get('/', (_req: Request, res: Response) => {
  try {
    const resumes = resumeService.getAllResumes();
    res.json(resumes);
  } catch (error) {
    console.error('Error fetching resumes:', error);
    res.status(500).json({ error: 'Failed to fetch resumes' });
  }
});

// POST /api/resumes - Create a new resume
router.post('/', (_req: Request, res: Response) => {
  try {
    const resume = resumeService.createResume();
    res.status(201).json(resume);
  } catch (error) {
    console.error('Error creating resume:', error);
    res.status(500).json({ error: 'Failed to create resume' });
  }
});

// GET /api/resumes/:id - Get a single resume
router.get('/:id', (req: Request, res: Response) => {
  try {
    const resume = resumeService.getResumeById(req.params.id);
    if (!resume) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }
    res.json(resume);
  } catch (error) {
    console.error('Error fetching resume:', error);
    res.status(500).json({ error: 'Failed to fetch resume' });
  }
});

// PUT /api/resumes/:id - Update a resume
router.put('/:id', (req: Request, res: Response) => {
  try {
    const resume = resumeService.updateResume(req.params.id, req.body);
    if (!resume) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }
    res.json(resume);
  } catch (error) {
    console.error('Error updating resume:', error);
    res.status(500).json({ error: 'Failed to update resume' });
  }
});

// DELETE /api/resumes/:id - Delete a resume
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const deleted = resumeService.deleteResume(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting resume:', error);
    res.status(500).json({ error: 'Failed to delete resume' });
  }
});

// PATCH /api/resumes/:id/template - Update template only
router.patch('/:id/template', (req: Request, res: Response) => {
  try {
    const { template } = req.body;
    if (!template) {
      res.status(400).json({ error: 'Template is required' });
      return;
    }
    const updated = resumeService.updateTemplate(req.params.id, template);
    if (!updated) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
});

// GET /api/resumes/:id/export - Export resume as JSON
router.get('/:id/export', (req: Request, res: Response) => {
  try {
    const data = resumeService.exportResumeAsJson(req.params.id);
    if (!data) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }
    res.json(data);
  } catch (error) {
    console.error('Error exporting resume:', error);
    res.status(500).json({ error: 'Failed to export resume' });
  }
});

// POST /api/resumes/import - Import resume from JSON
router.post('/import', (req: Request, res: Response) => {
  try {
    const data = req.body;
    if (!data || typeof data !== 'object') {
      res.status(400).json({ error: 'Invalid JSON data' });
      return;
    }
    if (!data.personalInfo) {
      res.status(400).json({ error: 'Missing personalInfo in JSON data' });
      return;
    }
    const resume = resumeService.importResumeFromJson(data);
    res.status(201).json(resume);
  } catch (error) {
    console.error('Error importing resume:', error);
    res.status(500).json({ error: 'Failed to import resume' });
  }
});

export default router;
