require("dotenv").config({ quiet: true })

const UPDATE_INTERVAL = process.env?.UPDATE_INTERVAL || 600

const { default: axios } = require("axios");
const { getDomains, getDNSRecords, updateRecord, deleteRecord, createRecord } = require("./utility/cloudflare");
const config = require("./utility/config.js");
const { ARecord, AAAARecord, TXTRecord } = require("./utility/dns_utilities");
let zones = {};

let ipCache = {
    v4: {
        ip: null,
        timestamp: 0
    },
    v6: {
        ip: null,
        timestamp: 0
    }
}
let ipv4_promise;
function getIPv4() {
    const ipv4_cache = ipCache.v4;
    if (ipv4_cache.timestamp > new Date()) return ipv4_cache.ip;
    if (ipv4_promise) return ipv4_promise;

    ipv4_promise = new Promise(async (res, rej) => {
        const request = await axios.get("https://api.ipify.org").catch(rej);
        const ip = request.data
        const expiryTimestamp = new Date() + 300
        ipCache.v4 = {
            ip,
            timestamp: expiryTimestamp
        }

        res(ip);
        ipv4_promise = null;
    })

    return ipv4_promise;
}

let ipv6_promise;
function getIPv6() {
    const ipv6_cache = ipCache.v4;
    if (ipv6_cache.timestamp > new Date()) return ipv6_cache.ip;
    if (ipv6_promise) return ipv4_promise;

    ipv6_promise = new Promise(async (res, rej) => {
        const request = await axios.get("https://api6.ipify.org").catch(rej);
        const ip = request.data
        const expiryTimestamp = new Date() + 300
        ipCache.v6 = {
            ip,
            timestamp: expiryTimestamp
        }

        res(ip);
        ipv6_promise = null;
    })

    return ipv6_promise;
}

let cachedDns = {
    expiry: null,
    dns: null,
}
let cachePromise;
function getCachedDNSRecords(zoneId) {
    if (cachedDns.expiry > new Date()) return cachedDns.dns;
    if (cachePromise) return cachePromise;

    cachePromise = new Promise(async(res,rej)=> {
        try {
            const dns = await getDNSRecords(zoneId);
            cachedDns = {
                expiry: new Date() + 300,
                dns: dns
            }
            res(dns);
        } catch (err) {
            rej(err)
        } finally {
            cachePromise = null;
        }
    });

    return cachePromise;
}

function process(value = "") {
    return new Promise(async (res, rej) => {
        try {
            let result = value;
            if (value.includes("{{ipv4}}")) {
                const ipv4 = await getIPv4();
                result = result.replace(/{{ipv4}}/g, ipv4);
            }

            if (value.includes("{{ipv6}}")) {
                const ipv6 = await getIPv6();
                result = result.replace(/{{ipv6}}/g, ipv6);
            }

            return res(result);
        } catch (err) {
            rej(err);
        }
    })
}

let updatingZones = false;
let zonesPromise = null;

async function updateZones() {
    if (updatingZones && zonesPromise) {
        return zonesPromise;
    }

    updatingZones = true;
    zonesPromise = (async () => {
        try {
            const domains = await getDomains();

            zones = {}; // reset za zones.
            domains.forEach(domain => {
                console.log(domain.name, domain.id);
                zones[domain.name] = domain.id;
            });

            console.log(`Loaded ${domains.length} zones.`);
        } catch (err) {
            console.error("Failed to update zones:", err);
            throw err; // what am i gonna do with the errors here
        } finally {
            updatingZones = false;
            zonesPromise = null;
        }
    })();

    return zonesPromise;
}

function intervalLoop() { // beautiful function name, am i right
    config.getRecords().forEach(async record => {
        try {
            if (!zones[record.domain]) {
                await updateZones().catch((err) => {
                    console.log("Failed to update zones. CF_ERR(s):" + err.errors)
                })
                if (!zones[record.domain]) {
                    console.log(`${record.domain} is not accessible via this API key.`)
                    return;
                }
            }

            const domain = zones[record.domain];
            if (!domain) {
                console.log(`You do not own the domain: ${record.domain} for record ${record.name}`)
                return;
            }

            let records = await getCachedDNSRecords(domain);
            let special = records.filter(r => r.type === record.type && r.name === record.name)            

            switch (record.type) {
                case "A" || "AAAA":
                    var type = record.type == "A" ? ARecord : AAAARecord;
                    var processed = await process(record.value);
                    var dns = new type(record.name, processed, record?.proxied || false, record?.comment || "Updated by yew.one's ddns", record?.ttl || 1)
                    if (special.length !== 0) {
                        if (special[0].content !== processed) {
                            updateRecord(domain, special[0].id, dns).then((res) => console.log(`${record.type} ${record.name} has been updated`)).catch(err => console.log(`failed to update: ${record.type} ${record.name}.`));
                        }
                    } else {
                        createRecord(domain, dns).then((res) => console.log(`${record.type} ${record.name} has been created.`)).catch(err => console.log(`failed to create: ${record.type} ${record.name}.`));
                    }
                    break;
                case "TXT":
                    var processed = await process(record.value);
                    var dns = new TXTRecord(record.name, processed, record?.comment || "Updated by yew.one's ddns", record?.ttl || 1)
                    if (special.length !== 0) {
                        if (special[0].content !== processed) {
                            updateRecord(domain, special[0].id, dns).then((res) => console.log(`${record.type} ${record.name} has been updated`)).catch(err => console.log(`failed to update: ${record.type} ${record.name}.`));
                        }
                    } else {
                        createRecord(domain, dns).then((res) => console.log(`${record.type} ${record.name} has been created.`)).catch(err => console.log(`failed to create: ${record.type} ${record.name}.`));
                    }
                    break;
            }
        } catch (err) {
            console.log(`Failed to update ${record.name} for ${err}`);
        }
    });
}
intervalLoop();
setInterval(() => intervalLoop(), UPDATE_INTERVAL*1000)
