import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

export const authCors = cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
});