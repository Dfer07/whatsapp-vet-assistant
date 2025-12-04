import config from '../config/config.js';
import { google } from 'googleapis';
//Se activa path para cuando queremos trabajar con credentials.json y no con variable de entorno
// import path from 'path'

const credentials = JSON.parse(config.CREDENTIALS_GOOGLE);
credentials.private_key = credentials.private_key.replace(/\\n/g, '\n');
const sheets = google.sheets('v4');

async function addRowToSheet(auth, spreadsheetId, values) {
    const request = {
        spreadsheetId,
        range: 'reservas',
        valueInputOption: 'RAW',
        insertDataOption: 'INSERT_ROWS',
        resource: {
            values: [values],
        },
        auth,
    }

    try {
        const response = (await sheets.spreadsheets.values.append(request)).data;
        return response;
    } catch (error) {
        console.error(error)
    }
}

const appendToSheet = async (data) => {
    try {
        const auth = new google.auth.GoogleAuth({
            //Se activa si trabajamos con el archivo credentials.json
            // keyFile: path.join(process.cwd(), 'src','credentials','credentials.json'),
            credentials,
            scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });

        const authClient = await auth.getClient();
        const spreadsheetId = config.SPREAD_SHEET_ID

        await addRowToSheet(authClient, spreadsheetId, data);
        return 'Datos correctamente agregados'
    } catch (error) {
        console.error(error);
    }
}

export default appendToSheet;
