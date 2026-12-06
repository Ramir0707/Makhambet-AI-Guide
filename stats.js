const fs = require("fs");
const path = require("path");
const statsFile = path.join(__dirname, "stats.json");

// stats.json болмаған жағдайда бастапқы мән
if (!fs.existsSync(statsFile)) {
    fs.writeFileSync(statsFile, JSON.stringify({
        totalUsers: [],
        totalRequests: 0,
        sections: {},
        dailyRequests: {} // күндік статистика
    }, null, 2));
}

// Деректерді оқу
function loadStats() {
    return JSON.parse(fs.readFileSync(statsFile, "utf-8"));
}

// Деректерді сақтау
function saveStats(stats) {
    fs.writeFileSync(statsFile, JSON.stringify(stats, null, 2));
}

// Қазіргі күнді YYYY-MM-DD форматында алу
function getCurrentDate() {
    const d = new Date();
    return d.toISOString().split("T")[0];
}

// Сұранысты тіркеу
function logRequest(userId, section) {
    const stats = loadStats();

    // Пайдаланушылар
    if (!stats.totalUsers.includes(userId)) stats.totalUsers.push(userId);

    // Жалпы сұраныстар
    stats.totalRequests += 1;

    // Бөлімдер бойынша есеп
    if (!stats.sections[section]) stats.sections[section] = 0;
    stats.sections[section] += 1;

    // Күніне сұраныс
    const today = getCurrentDate();
    if (!stats.dailyRequests[today]) stats.dailyRequests[today] = 0;
    stats.dailyRequests[today] += 1;

    saveStats(stats);
}

// Жалпы статистика мәтіні
function getStats() {
    const stats = loadStats();
    const topSections = Object.entries(stats.sections)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    return `
📊 Пайдаланушылар саны: ${stats.totalUsers.length}
📝 Жасалған сұраныстар: ${stats.totalRequests}
🔥 Ең көп сұралған бөлімдер: ${topSections.map(s => `${s[0]} (${s[1]})`).join(", ")}
📅 Күніне сұраныстар: ${JSON.stringify(stats.dailyRequests, null, 2)}
    `;
}

// Графикке арналған деректерді алу
function getChartData() {
    const stats = loadStats();
    return {
        labels: Object.keys(stats.sections),
        data: Object.values(stats.sections)
    };
}

module.exports = { logRequest, getStats, getChartData };
