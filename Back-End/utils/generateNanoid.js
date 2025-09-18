import { nanoid } from "nanoid";
import dotenv from "dotenv";

dotenv.config();

export const generateNanoid = () => {
    const length = process.env.linkLength || 6;
    return nanoid(length);
};
