import express from 'express'
import webhookController from '../controllers/webhook.controller.js'
const router = express.Router()

router.get('/webhook', webhookController.verifyTokenController )

router.post('/webhook', webhookController.handleIncomingController)

export default router