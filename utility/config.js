const CONFIG_PATH = process.env.CONFIG_PATH || "/home/config.json"
const fs = require("fs")

function getRecords() {
    return require(CONFIG_PATH).records
}

function setRecords(records) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(records), "utf8");
}

module.exports = {getRecords, setRecords}