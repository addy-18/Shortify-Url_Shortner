import express from "express"
import dotenv from "dotenv"
import dbConnect from "./config/dbConfig.js";
import linkRoutes from "./routes/link.route.js";
import { authCors } from "./config/corsConfig.js";
import cookie from "cookie-parser"
import authRoutes from "./routes/auth.route.js";
import {globalErrorHandler} from "./middlewares/error.middleware.js"
import { redirectToUrlController } from "./controllers/link.controller.js";
;

dotenv.config()

const app = express();

const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET','POST','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
};

app.use(authCors);
// app.options('*', ); // enable pre-flight for all routes
app.use(cookie())
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const port = process.env.PORT

dbConnect();

app.use('/api/links', linkRoutes)
app.use('/api/auth', authRoutes);
app.get('/:shortUrl', redirectToUrlController)

app.get("/", (req, res) => {
	return res.json({
		success: true,
		message: "Your server is up and running ...",
	});
});

app.use(globalErrorHandler);
app.listen(port, () => {
    console.log(`Server started succesfully at ${port}`);
})

