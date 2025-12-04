import whatsappService from "./whatsapp.service.js";
import appendToSheet from "./googleSheets.service.js";
import askPerplexity from "./perplexity.service.js";

class MessageHandler {
  constructor() {
    this.appointmentState = {};
    this.assistantState = {};
  }

  async handleIncomingMessage(message, infoSender) {
    if (message.type === "text") {
      const response = message.text.body
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, "")
        .trim();

      if (this.isGreeting(response)) {
        await this.sendWelcomeMessage(
          message.from,
          message.id,
          message.type,
          infoSender
        );
        await this.sendMenuWelcome(message.from);
      } else if (this.appointmentState[message.from]) {
        await this.handlerAppointmentFlow(message.from, message.text.body);
      } else if (this.assistantState[message.from]) {
        await this.handlerAssistandFlow(message.from, message.text.body);
      } else {
        await whatsappService.sendMessage(
          message.from,
          message.text.body,
          message.type,
          message.id
        );
      }
      await whatsappService.markAsRead(message.id);
    } else if (message.type === "interactive") {
      const buttonId = message?.interactive?.button_reply?.id;
      await this.hanlderMenuOptions(message.from, buttonId);
      await whatsappService.markAsRead(message.id);
    }
  }

  isGreeting(message) {
    const greetings = [
      "hola",
      "hi",
      "buenas tardes",
      "buenos dias",
      "buenas noches",
      "hello",
    ];
    return greetings.includes(message);
  }

  getSenderName(senderInfo) {
    const name = senderInfo?.profile?.name || "";
    if (name) {
      return name.split(" ")[0];
    }
    return name;
  }

  async sendWelcomeMessage(to, messageId, type, infoSender) {
    const name = this.getSenderName(infoSender);
    const greetingMessage = `Bienvenido ${name}, es un gusto tenerte aqui. ¿En que puedo ayudarte hoy?`;
    await whatsappService.sendMessage(to, greetingMessage, type, messageId);
  }

  async sendMenuWelcome(to) {
    const text = "Por favor selecciona una opción:";
    const buttons = [
      { type: "reply", reply: { id: "agendar", title: "Agendar cita" } },
      { type: "reply", reply: { id: "consulta", title: "Realizar consulta" } },
      {
        type: "reply",
        reply: { id: "ubicacion", title: "Preguntar ubicación" },
      },
    ];
    await whatsappService.sendInteractivebuttons(to, text, buttons);
  }

  async hanlderMenuOptions(to, option) {
    let response;
    switch (option) {
      case "agendar":
        this.appointmentState[to] = { step: "name" };
        response = "Por favor digíte su nombre.";
        break;
      case "consulta":
        this.assistantState[to] = { step: "question" };
        response = "Por favor realiza tu consulta";
        break;
      case "ubicacion":
        await this.sendLocation(to)
        response = "Te esperamos en nuestra sucursal en Cali 😄";
        break;
      case "si":
        delete this.assistantState[to];
        response = "Un placer servite de ayuda en este momento, adios.";
        break;
      case "no":
        response = "Entendido, escribe tu nueva consulta";
        break;
      case "emergence":
        delete this.assistantState[to];
        await this.sendContact(to);
        response =
          "Por favor comunicate a este numero para atender tu emergencia";
        break;
      default:
        response = "Por favor selecciona una de las opciones del menú";
        break;
    }
    await whatsappService.sendMessage(to, response, "text");
  }

  async handlerAppointmentFlow(to, message) {
    const status = this.appointmentState[to];
    let response;
    switch (status.step) {
      case "name":
        status.name = message;
        status.step = "petName";
        response = "Escribe el nombre de tu mascota.";
        break;
      case "petName":
        status.petName = message;
        status.step = "petType";
        response = "¿Que tipo de mascota tienes? (perro, gato, vaca)";
        break;
      case "petType":
        status.petType = message;
        status.step = "reason";
        response = "¿Cual es el motivo de su consulta?";
        break;
      case "reason":
        status.reason = message;
        response = this.completeAppointment(to);
        break;
    }
    await whatsappService.sendMessage(to, response, "text");
  }
  // //Para el envio de media dependiendo de la selección:
  // async hanlderMenuOptions(to, option, id) {
  //   switch (option) {
  //     case "agendar":

  //       break;
  //     case "consulta":
  //       this.sendMedia(to, id, "https://res.cloudinary.com/dbs6mugzm/image/upload/v1764645911/samples/people/kitchen-bar.jpg", "image", "Hola, puedes consultar tus dudas conmigo 😏");
  //       break;
  //     case "ubicacion":
  //       this.sendMedia(to, id, "https://res.cloudinary.com/dbs6mugzm/image/upload/v1764695823/Cat%C3%A1logo_de_productos_-_Distribuidora_de_Hielo_La_Roca_gr2ll7.pdf", "document", "Descarga este documento para ver la ubicación");
  //       break;
  //     default:
  //       response = "Por favor selecciona una de las opciones del menú";
  //       break;
  //   }
  // }

  completeAppointment(to) {
    const appointment = this.appointmentState[to];
    delete this.appointmentState[to]; // Para eliminar el estado temporar y le permita hacer una nueva cita al usuario.

    const userData = [
      to,
      appointment.name,
      appointment.petName,
      appointment.petType,
      appointment.reason,
      new Date().toISOString(),
    ];

    appendToSheet(userData);

    return `Se ha agendado su cita satisfactoriamente

     Nombre: ${appointment.name}
     Mascota: ${appointment.petName}
     Razon: ${appointment.reason}

     Confirmaremos tu fecha y hora de la cita dos días antes de ella.
     `;
  }

  async sendMedia(to, id, mediaURL, type, caption) {
    await whatsappService.sendMediaMessage(to, type, mediaURL, caption, id);
  }

  async handlerAssistandFlow(to, message) {
    const state = this.assistantState[to];
    let response;
    const text = "¿Esta respuesta resolvio tu consulta?";
    const buttons = [
      { type: "reply", reply: { id: "si", title: "Si, resolvio mi duda" } },
      { type: "reply", reply: { id: "no", title: "No, nueva consulta" } },
      {
        type: "reply",
        reply: { id: "emergence", title: "Es una emergencia" },
      },
    ];
    response = await askPerplexity(message);
    await whatsappService.sendMessage(to, response, "text");
    await whatsappService.sendInteractivebuttons(to, text, buttons);
  }

  async sendContact(from) {
    const contact = {
      addresses: [
        {
          street: "Cra 45 #83-11",
          city: "Cali",
          state: "Valle del Cauca",
          zip: "760026",
          country: "Colombia",
          country_code: "CO",
          type: "WORK",
        },
      ],
      emails: [
        {
          email: "alma.resposteria.2@gamil.com",
          type: "WORK",
        },
      ],
      name: {
        formatted_name: "Alma Repostería",
        first_name: "Alma",
        last_name: "Repostería",
        middle_name: "",
        suffix: "",
        prefix: "",
      },
      org: {
        company: "Alma Repostería",
        department: "Servicio al cliente",
        title: "Representante",
      },
      phones: [
        {
          phone: "+573187662572",
          wa_id: "573187662572",
          type: "WORK",
        },
      ],
      urls: [
        {
          url: "https://www.facebook.com/profile.php?id=61584014230584",
          type: "WORK",
        },
      ],
    };
    await whatsappService.sendContactMessage(from, contact);
  }

  async sendLocation(to) {
    const location = {
      latitude: 3.385604,
      longitude: -76.520152,
      name: "Alma",
      address: "Cl. 42 #83-10",
    };
    await whatsappService.sendLocationMessage(to, location);
  }
}

export default new MessageHandler();
