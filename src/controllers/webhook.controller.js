
import config from '../config/config.js'
import messageHandler from '../services/message.handler.js'

class WebhookController {
    verifyTokenController(req, res) {
        const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;

        if (mode === 'subscribe' && token === config.VERIFY_TOKEN) {
        console.log('WEBHOOK VERIFIED');
        res.status(200).send(challenge);
        } else {
        res.sendStatus(403);
        }
    }

    async handleIncomingController(req, res){
        const message = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]
        const infoSender = req.body.entry?.[0]?.changes?.[0]?.value?.contacts?.[0]
        if (message) {
            await messageHandler.handleIncomingMessage(message, infoSender)
        }
        res.sendStatus(200)
    }
}


export default new WebhookController()
