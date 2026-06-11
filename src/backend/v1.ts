import { Hono } from 'hono';
import { updateUserImage } from './routes/user/update-image/route';
import { publicComponents } from './routes/components/route';
import { admin } from './admin';

export const v1 = new Hono();

v1.route('/', admin);
v1.route('/components', publicComponents);

updateUserImage.register(v1);
