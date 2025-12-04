# 🐾 WhatsApp Vet Assistant

Asistente conversacional para WhatsApp que permite **agendar citas veterinarias**, **realizar consultas inteligentes usando Perplexity AI**, y **registrar reservas automáticamente en Google Sheets**.  
Construido con **Node.js**, **WhatsApp Cloud API (v22.0)** y **Google Sheets API**.

---

# 📌 Características principales

### ✅ 1. **Agendar una cita (flujo guiado con botones)**
El usuario puede iniciar una reserva desde un botón de WhatsApp.  
El bot solicita:

1. Nombre del cliente  
2. Nombre de la mascota  
3. Tipo de mascota  
4. Razón de la consulta  

Al finalizar:

- Envía un **resumen de la cita** directamente por WhatsApp.  
- Registra la información automáticamente en **Google Sheets**.  
- Limpia el estado del usuario para un nuevo flujo.

---

### ✅ 2. **Realizar consultas (Perplexity AI / opcional OpenAI)**
Si el usuario elige *Realizar una consulta*:

1. El bot le pide que escriba su pregunta.  
2. La API de **Perplexity AI** responde.  
3. El bot muestra 3 botones interactivos:

- **Solucioné tu duda** → Finaliza la conversación cordialmente.  
- **Quiero hacer una nueva duda** → Permite preguntar nuevamente.  
- **Emergencia** → Envía un número de contacto de emergencia.

> ⚠️ OpenAI está disponible pero **comentado por defecto**.  
> El usuario puede activarlo descomentando el código y agregando su API Key.

---

### ✅ 3. **Enviar ubicación del local (nuevo botón interactivo)**
Cuando el usuario selecciona la opción de **Ubicación**, el bot envía automáticamente **la ubicación geográfica (latitud, longitud)** del local como un mensaje de tipo ubicación en WhatsApp.

- El bot envía un mensaje de ubicación con:
  - Latitud
  - Longitud
  - Nombre del lugar (opcional)
  - Dirección (opcional)

Esto permite al usuario abrir la ubicación en su mapa y navegar hasta la clínica/negocio inmediatamente.

---

### ✅ 4. **Registro automático en Google Sheets**
El bot guarda todas las citas en un Google Sheets usando la Google Sheets API.

El proyecto soporta **dos métodos de autenticación**:

- **Método 1 — Archivo `credentials.json` (clásico)**  
  - Crear credenciales desde Google Cloud.  
  - Guardarlas en `/src/credentials/credentials.json`.  
  - Solo recomendado para desarrollo local.

- **Método 2 — Variable de entorno `CREDENTIALS_GOOGLE` (recomendado)**  
  - Permite usar las credenciales como una variable de entorno (JSON en string).  
  - Evita subir archivos privados al repositorio.  
  - Ideal para entornos remotos o CI/CD.

El método por defecto que esta configurado es el de usar las credenciales en una variable de entorno.

---

## 🛠️ Tecnologías utilizadas
- Node.js
- Express
- WhatsApp Cloud API v22.0 (Meta)
- Google Sheets API
- API de Perplexity AI
- (Opcional) OpenAI API
- Axios

---

## 📁 Estructura del proyecto

```
src/
  config/
    config.js
  controllers/
    webhook.controller.js
  routes/
    webhook.routes.js
  credentials/
    credentials.example.json
  services/
    http_request/
      sendToWhatsApp.js
    googleSheets.service.js
    message.handler.js
    perplexity.service.js
    whatsapp.service.js
  server.js
.env.example
package.json
```

---

## 🚀 Requisitos previos

1. Node.js (v18+ recomendado)
2. Cuenta en Meta Developers con acceso a WhatsApp Cloud API
3. Proyecto en Google Cloud con acceso a Google Sheets API
4. Clave de API de Perplexity (PPLX_API_KEY) o OpenAI (opcional)

---

# 🚀 Cómo ejecutar este proyecto

## ⬇️ Clonar el repositorio

```
git clone https://github.com/tu-repositorio/whatsapp-vet-assistant.git
cd whatsapp-vet-assistant
```

## 🔧 Configuración de entorno

Duplica el archivo de ejemplo y rellena las variables:

```
cp .env.example .env
```

Edítalo con tus valores:

```
PORT=3000
VERIFY_TOKEN=tu_verify_token
ACCESS_TOKEN=tu_access_token_de_meta
PHONE_NUMBER_ID=tu_phone_number_id
VERSION=22.0
BASE_URL=la_base_url_de_documentacion_whatsapp
PPLX_API_KEY=tu_perplexity_api_key
OPENAI_API_KEY=tu_openai_api_key # opcional
CREDENTIALS_GOOGLE= # opción: JSON stringify de las credenciales
SPREAD_SHEET_ID=tu_spreadsheet_id
```

---

## 🤖 Configuración del WhatsApp Cloud API (Meta)

Para probar en desarrollo debes realizar estos pasos desde Meta:

1. Crear una App en [Meta for Developers](https://developers.facebook.com/).  
2. Obtener un **número de prueba de WhatsApp**, **PHONE_NUMBER_ID** y **ACCESS_TOKEN** (temporal).  
3. Exponer tu servidor local con una URL pública (por ejemplo usando **VS Code port forwarding**, **ngrok**, **LocalTunnel** o **Cloudflare Tunnel**).  
   - Esto es necesario para que Meta pueda enviar webhooks a tu servidor local.  
4. En el dashboard de la app, configurar el **webhook**:
   - URL pública apuntando a tu endpoint (p. ej. `https://<tu-url>/webhook`).  
   - VERIFY_TOKEN: el mismo valor que colocaste en `.env`.  
   - Suscribir eventos relevantes (messages, message_template_status_update, message_template_quality_update).

> Nota: Este proyecto está preparado para pruebas en **entorno de desarrollo**. El proceso anterior es obligatorio para que el bot reciba mensajes desde Meta/WhatsApp Cloud API (v22.0).

---

## ▶️ Ejecutar localmente

Instala dependencias e inicia el servidor:

```
npm install
npm run start
```

El servidor levantará `src/server.js` y esperará mensajes desde WhatsApp Cloud API (recuerda exponer la URL pública para webhooks).

---

## 📱 Probar el chatbot en WhatsApp

Con el servidor en ejecución y el webhook ya configurado en Meta, puedes comenzar a usar el bot enviando un mensaje al **número de prueba** que te asignó WhatsApp Cloud API.

### 🧪 ¿Qué puede pasar al probarlo?

##### ✔️ 1. El bot responde normalmente
Si envías un mensaje (ejemplo `Hola`) y recibes botones como:
- *Agendar cita*  
- *Realizar consulta*  
- *Ubicación*  

…entonces todo está funcionando correctamente.

---

#### ❗ 2. El bot no responde nada
Generalmente se debe a una de estas causas:

- **La URL pública dejó de estar activa**  
  - Si usas VS Code Ports, ngrok o tunnels, verifica que siga conectado.  
  - Solución: vuelve a generar una URL pública y actualízala en el dashboard de Meta.

- **El token de acceso expiró**  
  - Los tokens temporales duran pocas horas.  
  - Solución: genera uno nuevo desde Meta, colócalo en `.env` y reinicia el servidor.

- **El webhook se desincronizó**  
  - A veces Meta deja de enviarte eventos si hubo fallos repetidos.  
  - Solución: en la sección “Webhooks” haz clic en **Verificar y guardar** otra vez.

---

#### ⚠️ 3. Los botones aparecen, pero no pasa nada al pulsarlos
Esto suele pasar cuando el servidor recibe los eventos pero no reconoce el `button_reply.id`:

- Verifica que no hayas cambiado accidentalmente el `id` de cada botón.  
- Revisa que el manejo del flujo en `message.handler.js` esté activo (sin comentarios).  
- Revisa en Meta → Webhooks si se están recibiendo eventos de tipo `messages`.

---

#### 📍 4. La ubicación no se envía
Si el botón funciona pero no llega el mapa:

- Revisa que estés enviando un mensaje **tipo location** a la API de Meta.  
- Algunos clientes de WhatsApp tardan unos segundos en procesar ubicaciones.  
- Verifica que tus coordenadas sean válidas (latitud y longitud reales).

---

#### 🧩 5. No se guardan datos en Google Sheets
Si la reserva aparece en WhatsApp pero no en Sheets:

- Verifica que el `SPREAD_SHEET_ID` sea el correcto.  
- Asegúrate de que tu hoja se llame exactamente **reservas**.  
- Revisa que tus credenciales (archivo o variable `CREDENTIALS_GOOGLE`) coincidan con las de Google Cloud.  
- Observa la consola: los errores de Sheets se muestran allí.



---

### 🌐 Despliegue (Opcional)
Sugerencias rápidas:
- Railway, Render, Fly.io, Heroku o un VPS.  
- Configura variables de entorno en el servicio elegido.  
- Asegúrate de que la URL pública esté configurada como webhook en el dashboard de Meta.  
- Usa `CREDENTIALS_GOOGLE` (variable) para mayor seguridad en producción.

---

## 🔮 Futuras mejoras
- Reemplazar Google Sheets por una base de datos (Postgres, MongoDB).  
- Panel web administrativo para ver y gestionar reservas.  
- Recordatorios automáticos por WhatsApp.  
- Integración completa con OpenAI como opción configurable.  
- Gestión de disponibilidad y bloqueo de horarios.  


---

## 📝 Licencia

Este proyecto utiliza la licencia **MIT**, adecuada para proyectos open‑source y comerciales.  
Permite uso, modificación y distribución sin restricciones.

---

## 📩 Autor

**Diego (Dfer07)** — Desarrollador Full Stack  & Ingeniero de Materiales.
