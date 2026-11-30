import express from 'express';
import {
  getWorkingSlots,
  createWorkingSlot,
  deleteWorkingSlot,
  getLiveQueue,
  addWalkinCustomer,
  updateQueueStatus
} from '../controllers/parlourQueue.controller.js';

const router = express.Router();

router.get('/slots', getWorkingSlots);
router.post('/slots', createWorkingSlot);
router.delete('/slots/:id', deleteWorkingSlot);

router.get('/live', getLiveQueue);
router.post('/walkin', addWalkinCustomer);
router.patch('/:id/status', updateQueueStatus);

export default router;
