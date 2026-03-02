const http = require('http');
const javobYubor = require('./utils/response');
const authController = require('./controllers/authController');
const bookController = require('./controllers/bookController');
const himoyaQorovuli = require('./middlewares/authMiddleware');

const server = http.createServer((req, res) => {
    const { method, url } = req;

    // --- OCHIQ YO'NALISHLAR (Hamma kira oladi) ---

    if (url === '/api/register' && method === 'POST') {
        return authController.register(req, res);
    }

    if (url === '/api/login' && method === 'POST') {
        return authController.login(req, res);
    }

    // --- YOPIQ YO'NALISHLAR (Qorovul orqali) ---

    // Kitoblarni O'QISH: Ham 'user', ham 'admin' roliga ega odamlar kira oladi
    if (url === '/api/books' && method === 'GET') {
        return himoyaQorovuli(req, res, ['user', 'admin'], () => {
            bookController.getAllBooks(req, res);
        });
    }

    // Kitob QO'SHISH: Faqat 'admin' roli borlar kira oladi
    if (url === '/api/books' && method === 'POST') {
        return himoyaQorovuli(req, res, ['admin'], () => {
            bookController.createBook(req, res);
        });
    }

    // --- 404 NOT FOUND ---
    return javobYubor(res, 404, { xato: "Bunday yo'nalish mavjud emas API da!" });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Mukammal API ishga tushdi: http://localhost:${PORT}`);
});