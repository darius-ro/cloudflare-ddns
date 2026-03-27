const axios = require("axios");

const CF_EMAIL = process.env.CLOUDFLARE_ACCOUNT_EMAIL;
const CF_GLOBAL_KEY = process.env.CLOUDFLARE_ACCOUNT_KEY;
const CF_API = process.env.CLOUDFLARE_API_KEY;

const api_key = CF_EMAIL == null;

exports.getDomains = function() {
    return new Promise(async (res, rej) => {
        const req = await axios.get("https://api.cloudflare.com/client/v4/zones", {
            headers: {
                "Authorization": `Bearer ${CF_API}`
            },
            validateStatus: () => true // i am lazy. who is gonna manage a error for this cmon man. effort.
        })

        if (req.status == 200) {
            return res(req.data.result)
        } else {
            return rej(req.data)
        }
    })
}

exports.getDNSRecords = function (zoneId) {
    return new Promise(async (res, rej) => {
        const req = await axios.get(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
            headers: {
                "Authorization": `Bearer ${CF_API}`
            },
            validateStatus: () => true
        })

        if (req.status == 200) {
            return res(req.data.result)
        } else {
            return rej(req.data)
        }
    })
}

exports.createRecord = function (zoneId, dns) {
    return new Promise(async (res, rej) => {
        const req = await axios.post(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, JSON.stringify(dns.json()), {
            headers: {
                "Authorization": `Bearer ${CF_API}`,
                "Content-Type": "application/json"
            },
            validateStatus: () => true
        })

        if (req.status == 200) {
            return res(req.data.result)
        } else {
            return rej(req.data)
        }
    })
}

exports.updateRecord = function (zoneId, dnsId, dns) {
    return new Promise(async (res, rej) => {
        const req = await axios.patch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records/${dnsId}`, dns.json(), {
            headers: {
                "Authorization": `Bearer ${CF_API}`,
                "Content-Type": "application/json"
            },
            validateStatus: () => true
        })

        if (req.status == 200) {
            return res(req.data.result)
        } else {
            return rej(req.data)
        }
    })
}

exports.deleteRecord = function(zoneId, dnsId) {
    return new Promise(async (res, rej) => {
        const req = await axios.delete(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records/${dnsId}`, {
            headers: {
                "Authorization": `Bearer ${CF_API}`,
                "Content-Type": "application/json"
            },
            validateStatus: () => true
        })

        if (req.status == 200) {
            return true
        } else {
            return rej(req.data)
        }
    })
}