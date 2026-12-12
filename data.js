const data = {
  "Wuthering Waves": { color: "#0f766e", currency: "Lunites", packages: [[60, 60], [300, 300], [980, 900], [1980, 1800], [3280, 3000]] },
  "Zenless Zone Zero": { color: "#a16207", currency: "Monochrome", packages: [[60, 60], [300, 300], [980, 900], [1980, 1800]] },
  "Arena of Valor": { color: "#b45309", currency: "Vouchers", packages: [[100, 75], [250, 185], [500, 360], [1000, 700]] },
  "Ragnarok Origin": { color: "#9333ea", currency: "Diamonds", packages: [[60, 55], [300, 270], [680, 600], [1480, 1300]] },
  "Lords Mobile": { color: "#1d4ed8", currency: "Gems", packages: [[70, 65], [350, 320], [700, 640], [1400, 1280]] },
  "Blood Strike": { color: "#b91c1c", currency: "Gold", packages: [[100, 60], [300, 180], [600, 360], [1200, 720]] },
  "Delta Force": { color: "#15803d", currency: "Delta Coins", packages: [[60, 60], [300, 300], [680, 650], [1480, 1400]] },
  "Mobile Legends": { color: "#2563eb", currency: "Diamonds", packages: [[86, 75], [172, 150], [344, 300], [706, 600], [1412, 1200]] },
  "Roblox": { color: "#dc2626", currency: "Robux", packages: [[400, 275], [800, 550], [1700, 1100], [4500, 2750]] },
  "Valorant": { color: "#e11d48", currency: "VP", packages: [[475, 250], [1000, 500], [2050, 1000], [3650, 1750]] },
  "Call of Duty Mobile": { color: "#475569", currency: "CP", packages: [[80, 50], [400, 250], [800, 500], [2400, 1500]] },
  "Genshin Impact": { color: "#7c3aed", currency: "Genesis Crystals", packages: [[60, 60], [330, 300], [1090, 900], [2240, 1800], [3880, 3000]] },
  "Wild Rift": { color: "#0891b2", currency: "Wild Cores", packages: [[425, 200], [1000, 450], [1850, 800], [3275, 1400]] },
  "Free Fire": { color: "#ea580c", currency: "Diamonds", packages: [[100, 55], [310, 165], [520, 275], [1060, 550]] },
  "PUBG Mobile": { color: "#ca8a04", currency: "UC", packages: [[60, 60], [325, 300], [660, 600], [1800, 1500]] },
  "Honkai: Star Rail": { color: "#4f46e5", currency: "Oneiric Shards", packages: [[60, 60], [300, 300], [980, 900], [1980, 1800]] },
  "Clash of Clans": { color: "#16a34a", currency: "Gems", packages: [[500, 250], [1200, 500], [2500, 1000], [6500, 2500]] },
  "Steam Wallet": { color: "#1e3a5f", currency: "PHP Credit", packages: [[100, 105], [250, 260], [500, 520], [1000, 1040]] }
};

const paymentMethods = {
  "GCash": 0.02,
  "Maya": 0.02,
  "ShopeePay": 0.03,
  "GrabPay": 0.025,
  "Credit Card": 0.035,
  "7-Eleven": 0.05
};

const themes = {
  "Wuthering Waves": { title: "WUTHERING WAVES", accent: "#2dd4bf", icon: "&#128160;" },
  "Zenless Zone Zero": { title: "ZENLESS ZONE ZERO", accent: "#facc15", icon: "&#11088;" },
  "Arena of Valor": { title: "ARENA OF VALOR", accent: "#f59e0b", icon: "&#9876;" },
  "Ragnarok Origin": { title: "RAGNAROK ORIGIN", accent: "#c084fc", icon: "&#128142;" },
  "Lords Mobile": { title: "LORDS MOBILE", accent: "#60a5fa", icon: "&#128081;" },
  "Blood Strike": { title: "BLOOD STRIKE", accent: "#ef4444", icon: "&#128165;" },
  "Delta Force": { title: "DELTA FORCE", accent: "#4ade80", icon: "&#128176;" },
  "Mobile Legends": { title: "MOBILE LEGENDS: BANG BANG", accent: "#22d3ee", icon: "&#128142;", bonus: [8, 18, 38, 94, 198] },
  "Roblox": { title: "ROBLOX", accent: "#ef4444", icon: "&#128176;" },
  "Valorant": { title: "VALORANT", accent: "#fb7185", icon: "&#128310;" },
  "Call of Duty Mobile": { title: "CALL OF DUTY: MOBILE", accent: "#facc15", icon: "&#127919;" },
  "Genshin Impact": { title: "GENSHIN IMPACT", accent: "#a78bfa", icon: "&#10024;" },
  "Wild Rift": { title: "LEAGUE OF LEGENDS: WILD RIFT", accent: "#38bdf8", icon: "&#128160;" },
  "Free Fire": { title: "FREE FIRE", accent: "#fb923c", icon: "&#128142;" },
  "PUBG Mobile": { title: "PUBG MOBILE", accent: "#fbbf24", icon: "&#128176;" },
  "Honkai: Star Rail": { title: "HONKAI: STAR RAIL", accent: "#818cf8", icon: "&#11088;" },
  "Clash of Clans": { title: "CLASH OF CLANS", accent: "#4ade80", icon: "&#128142;" },
  "Steam Wallet": { title: "STEAM WALLET", accent: "#60a5fa", icon: "&#127918;" }
};
const genres = {
  "Wuthering Waves": "RPG",
  "Zenless Zone Zero": "RPG",
  "Arena of Valor": "MOBA",
  "Ragnarok Origin": "RPG",
  "Lords Mobile": "Strategy",
  "Blood Strike": "FPS",
  "Delta Force": "FPS",
  "Mobile Legends": "MOBA",
  "Wild Rift": "MOBA",
  "Valorant": "FPS",
  "Call of Duty Mobile": "FPS",
  "Free Fire": "Battle Royale",
  "PUBG Mobile": "Battle Royale",
  "Genshin Impact": "RPG",
  "Honkai: Star Rail": "RPG",
  "Clash of Clans": "Strategy",
  "Roblox": "Sandbox",
  "Steam Wallet": "Wallet"
};

const stock = {
  "Wuthering Waves": [20, 15, 10, 5, 2],
  "Zenless Zone Zero": [20, 15, 10, 5],
  "Arena of Valor": [25, 20, 10, 5],
  "Ragnarok Origin": [20, 15, 10, 5],
  "Lords Mobile": [25, 20, 10, 5],
  "Blood Strike": [30, 20, 10, 5],
  "Delta Force": [20, 15, 10, 5],
  "Mobile Legends": [20, 15, 10, 5, 3],
  "Roblox": [20, 15, 8, 4],
  "Valorant": [25, 20, 10, 5],
  "Call of Duty Mobile": [30, 20, 10, 3],
  "Genshin Impact": [20, 15, 10, 5, 2],
  "Wild Rift": [20, 15, 10, 5],
  "Free Fire": [30, 20, 10, 0],
  "PUBG Mobile": [25, 20, 10, 5],
  "Honkai: Star Rail": [20, 15, 10, 5],
  "Clash of Clans": [20, 15, 10, 3],
  "Steam Wallet": [30, 20, 10, 5]
};

const adminAccount = { email: "admin@gmail.com", password: "admin123" };