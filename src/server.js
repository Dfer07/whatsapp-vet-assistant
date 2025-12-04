import express from 'express'
import routes from './routes/webhook.routes.js'
import config from './config/config.js'; 
const app = express();
app.use(express.json());

app.use('/', routes )

app.get('/', (req, res)=>{
  res.send('API esta corriendo')
})

app.listen(config.PORT, () => {
  console.log(`Listening on port ${config.PORT}`);
});

