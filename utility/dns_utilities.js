// this file was made with a lot of love..

class DNSType {
    constructor(type, name, comment, ttl = 1) {
        this.values = {
            type,
            name,
            comment,
            ttl,
        }
    }

    addValues(values) { // great code right.
        this.values = {
            ...this.values,
            ...values
        }
    }

    setValue(name, value) {
        this.values[name] = value;
    }

    deleteValue(name) {
        delete this.values[name];
    }

    json() {
        return this.values;
    }
}

class ARecord extends DNSType {
    constructor(name, content, proxied, comment, ttl) {
        super("A", name, comment, ttl)
        this.addValues({
            content,
            proxied,
        })
    }

    setPrivateRouting(value) {
        this.setValue("private_routing", value)
    }

    setCustomSettings(value) {
        this.setValue("settings", value)
    }
}

class AAAARecord extends DNSType {
    constructor(name, content, proxied, comment, ttl) {
        super("AAAA", name, comment, ttl)
        this.addValues({
            content,
            proxied,
        })
    }

    setPrivateRouting(value) {
        this.setValue("private_routing", value)
    }

    setCustomSettings(value) {
        this.setValue("settings", value)
    }
}

class CNAMERecord extends DNSType {
    constructor(name, content, proxied, comment, ttl) {
        super("CNAME", name, comment, ttl)
        this.addValues({
            content,
            proxied,
        })
    }

    setCustomSettings(value) {
        this.setValue("settings", value)
    }
}

class MXRecord extends DNSType { // cloudflare api says their is also a proxy option? what
    constructor(name, content, priority, comment, ttl) {
        super("MX", name, comment, ttl)
        this.addValues({
            content,
            priority,
        })
    }

    setCustomSettings(value) {
        this.setValue("settings", value)
    }
}

class NSRecord extends DNSType {
    constructor(name, content, proxied, comment, ttl) {
        super("NS", name, comment, ttl)
        this.addValues({
            content,
            proxied,
        })
    }

    setCustomSettings(value) {
        this.setValue("settings", value)
    }
}

class TXTRecord extends DNSType {
    constructor(name, content, comment, ttl) {
        super("TXT", name, comment, ttl)
        this.addValues({
            content,
        })
    }

    setCustomSettings(value) {
        this.setValue("settings", value)
    }
}

module.exports = { DNSType, ARecord, AAAARecord, CNAMERecord, NSRecord, TXTRecord }