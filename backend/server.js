import 'dotenv/config';
import { makeStore } from './config/store.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 5000);

const store = await makeStore(
    process.env.STORAGE || 'demo',
    process.env.MONGODB_URI
);

const app = createApp(
    store,
    process.env.JWT_SECRET,
    process.env.CLIENT_ORIGIN
);

const server = app.listen(PORT, '127.0.0.1', () => {
    console.log(`SafeHer API running on port ${PORT}`);
    console.log(`http://127.0.0.1:${PORT}/api/health`);
});

server.on('error', (error) => {
    console.error('Server error:', error);
});