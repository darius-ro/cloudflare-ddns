# cloudflare-ddns

A better cloudflare ddns app.
Supported Records: A, AAAA, TXT
Example config (JSON):
```
{
    "records": [
        {
            "type": "A",
            "domain": "example.com",
            "name": "example.com",
            "value": "{{ipv4}}"
        },
        {
            "type": "TXT",
            "domain": "example.com",
            "name": "somerecord.example.com",
            "value": "some value, {{ipv4}}"
        },
        {
            "type": "AAAA",
            "domain": "example.com",
            "name": "ipv6.example.com",
            "value: "{{ipv6}}"
        }
    ]
}
```

Copy .env.example to .env
Or set them via the environment