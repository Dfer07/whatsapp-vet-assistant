import axios from "axios";
import config from "../../config/config.js";

async function sendToWhatsApp(data) {
  const baseURL = `${config.BASEURL}/${config.VERSION}/${config.PHONE_NUMBER}/messages`;
  const headers = {
    Authorization: `Bearer ${config.ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  }
  try {
    await axios.post(baseURL, data, {headers})

  } catch (error) {
    console.log(error)
  }
}

export default sendToWhatsApp