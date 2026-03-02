const fs = require('fs/promises');
const javobYubor = require('../utils/response');
const BOOKS_PATH = './data/books.json';

async function getAllBooks(req, res) {
    try {
        const books = JSON.parse(await fs.readFile(BOOKS_PATH, 'utf-8'));
        // E'tibor bering: req.user orqali kim so'rayotganini bilishimiz mumkin!
        javobYubor(res, 200, books);
    } catch (err) {
        javobYubor(res, 500, { xato: "Bazani o'qishda xatolik" });
    }
}

async function createBook(req, res) {
    let arr = [];
    req.on("data", chunk => arr.push(chunk));
    req.on("end", async () => {
        try {
            const data = JSON.parse(Buffer.concat(arr).toString());
            if (!data.nom || !data.muallif) return javobYubor(res, 400, { xato: "Kitob nomi va muallifi majburiy" });

            const books = JSON.parse(await fs.readFile(BOOKS_PATH, 'utf-8'));
            const yangiKitob = {
                id: books.length ? books[books.length - 1].id + 1 : 1,
                nom: data.nom,
                muallif: data.muallif
            };

            books.push(yangiKitob);
            await fs.writeFile(BOOKS_PATH, JSON.stringify(books, null, 2));

            javobYubor(res, 201, { xabar: "Kitob qo'shildi", kitob: yangiKitob });
        } catch (err) {
            javobYubor(res, 400, { xato: "Xato so'rov" });
        }
    });
}

module.exports = { getAllBooks, createBook };