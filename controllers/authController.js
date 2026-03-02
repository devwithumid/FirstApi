const crypto = require('crypto');
const fs = require('fs/promises');
const javobYubor = require('../utils/response');
const USERS_PATH = './data/users.json';

function parolShifrlash(parol) {
    return crypto.createHash('sha256').update(parol).digest('hex');
}

async function register(req, res) {
    let arr = [];
    req.on("data", chunk => arr.push(chunk));
    req.on("end", async () => {
        try {
            const data = JSON.parse(Buffer.concat(arr).toString());
            if (!data.username || !data.password) return javobYubor(res, 400, { xato: "Ma'lumot to'liq emas" });

            const users = JSON.parse(await fs.readFile(USERS_PATH, 'utf-8'));
            if (users.find(u => u.username === data.username)) return javobYubor(res, 400, { xato: "Ism band" });

            const yangiMijoz = {
                id: users.length ? users[users.length - 1].id + 1 : 1,
                username: data.username.trim(),
                password: parolShifrlash(data.password),
                role: "user" // Hamma boshida 'user' bo'ladi
            };

            users.push(yangiMijoz);
            await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2));

            javobYubor(res, 201, { xabar: "Ro'yxatdan o'tdingiz", username: yangiMijoz.username });
        } catch (err) {
            javobYubor(res, 400, { xato: "Xato so'rov" });
        }
    });
}

async function login(req, res) {
    let arr = [];
    req.on("data", chunk => arr.push(chunk));
    req.on("end", async () => {
        try {
            const data = JSON.parse(Buffer.concat(arr).toString());
            const users = JSON.parse(await fs.readFile(USERS_PATH, 'utf-8'));

            const topilganMijoz = users.find(u => u.username === data.username);
            if (!topilganMijoz || topilganMijoz.password !== parolShifrlash(data.password)) {
                return javobYubor(res, 401, { xato: "Ism yoki parol xato" });
            }

            const token = crypto.randomBytes(16).toString('hex');
            topilganMijoz.token = token; // Tokenni bazada saqlaymiz
            await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2));

            javobYubor(res, 200, { xabar: "Tizimga kirdingiz", token: token, rol: topilganMijoz.role });
        } catch (err) {
            javobYubor(res, 400, { xato: "Xato so'rov" });
        }
    });
}

module.exports = { register, login };