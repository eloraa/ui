import { Hono } from 'hono';
import { updateUserImage } from './routes/user/update-image/route';
import { admin } from './admin';

export const v1 = new Hono();

v1.route('/', admin);

updateUserImage.register(v1);
