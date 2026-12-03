import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import chatRoutes from './routes/chatRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '32kb' }));
app.use('/api', healthRoutes);
app.use('/api/chat', chatRoutes);

app.listen(port, () => {
  console.log(`TechMantra API listening on port ${port}`);
});
