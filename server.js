// server.js
import express from 'express';
import bodyParser from 'body-parser';
import authRoutes from './routes/authRoutes.js';

const app = express();
app.use(bodyParser.json());

app.use('/auth', authRoutes);

app.get("/", (req, res) => {
  res.send("✅ Server is running! Use /auth routes for API calls.");
});


const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
