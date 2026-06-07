const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.json({
    message: 'Backend auxiliar de JossLife funcionando'
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'josslife-backend'
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});