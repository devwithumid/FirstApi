const fs = require('fs/promises');
const javobYubor = require('../utils/response');

async function himoyaQorovuli(req, res, ruxsatEtilganRollari, keyingiQadam) {
    try {
        const authHeader = req.headers['authorization'];
        
        if (!authHeader) {
            return javobYubor(res, 401, { xato: "Token yo'q! Tizimga kirmagansiz." });
        }

        const token = authHeader.split(' ')[1]; // "Bearer tokencode" dan tokenni ajratib olamiz
        const usersData = await fs.readFile('./data/users.json', 'utf-8');
        const users = JSON.parse(usersData);

        const topilganMijoz = users.find(u => u.token === token);

        if (!topilganMijoz) {
            return javobYubor(res, 401, { xato: "Yaroqsiz token! Qaytadan login qiling." });
        }

        if (!ruxsatEtilganRollari.includes(topilganMijoz.role)) {
            return javobYubor(res, 403, { xato: "Ruxsat etilmagan! Sizda yetarli huquq yo'q." });
        }

        // Ichkaridagi kontroller ishlata olishi uchun mijoz ma'lumotlarini 'req' ga yopishtiramiz
        req.user = topilganMijoz; 
        
        // Hammasi joyida, eshikni ochamiz!
        keyingiQadam(); 

    } catch (err) {
        javobYubor(res, 500, { xato: "Avtorizatsiyada xatolik yuz berdi." });
    }
}

module.exports = himoyaQorovuli;