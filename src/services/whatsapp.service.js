import sendToWhatsApp from "./http_request/sendToWhatsApp.js";

class WhatsappService {
  async sendMessage(from, response, type) {
    const data = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: from,
      type: type,
      text: {
        preview_url: true,
        body: response,
      },
    };
    await sendToWhatsApp(data);
  }

  async markAsRead(id) {
    const data = {
      messaging_product: "whatsapp",
      status: "read",
      message_id: id,
    };

    await sendToWhatsApp(data);
  }

  async sendInteractivebuttons(from, bodyText, buttons) {
    const data = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: from,
      type: "interactive",
      interactive: {
        type: "button",
        body: {
          text: bodyText,
        },
        action: {
          buttons: buttons,
        },
      },
    };

    await sendToWhatsApp(data);
  }

  async sendMediaMessage(from, type, mediaURL, caption, id) {
    const mediaObject = {};
    switch (type) {
      case "image":
        mediaObject.image = { link: mediaURL, caption: caption };
        break;
      case "video":
        mediaObject.video = { link: mediaURL, caption: caption };
        break;
      case "audio":
        mediaObject.audio = { link: mediaURL };
        break;
      case "document":
        mediaObject.document = {
          link: mediaURL,
          caption: caption,
          filename: "Archivo.pdf",
        };
        break;
      default:
        throw new Error("Tipo de archivo no soportado");
    }
    const data = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: from,
      context: {
        message_id: id,
      },
      type: type,
      ...mediaObject,
    };

    await sendToWhatsApp(data);
  }

  async sendContactMessage(from, contact) {
    const data = {
      messaging_product: "whatsapp",
      to: from,
      type: "contacts",
      contacts: [contact],
    };
    await sendToWhatsApp(data);
  }

  async sendLocationMessage(from, location) {
    const data = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: from,
      type: "location",
      location: { ...location },
    };

    await sendToWhatsApp(data)
  }
}

export default new WhatsappService();
