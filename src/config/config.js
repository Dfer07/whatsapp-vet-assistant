import dotenv from "dotenv";
dotenv.config();

export default {
  PORT: process.env.PORT || 3000,
  VERIFY_TOKEN: process.env.VERIFY_TOKEN,
  ACCESS_TOKEN: process.env.ACCESS_TOKEN,
  PHONE_NUMBER: process.env.PHONE_NUMBER_ID,
  VERSION: process.env.VERSION,
  API_KEY_PERPLEXITY: process.env.PPLX_API_KEY,
  API_KEY_GPT: process.env.OPENAI_API_KEY,
  BASEURL: process.env.BASE_URL,
  CREDENTIALS_GOOGLE: process.env.CREDENTIALS_GOOGLE,
  SPREAD_SHEET_ID: process.env.SPREAD_SHEET_ID
};
