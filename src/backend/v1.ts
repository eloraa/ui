import { Hono } from 'hono';
import { updateUserImage } from './routes/user/update-image/route';

export const v1 = new Hono();

updateUserImage.register(v1);
