const fs = require('fs');
const axios = require('axios');
const config = require('./config');

class ProxyManager {
    constructor() {
        this.proxies = [];
    }

    async loadProxies() {
        if (fs.existsSync(config.PROXY_FILE)) {
            const content = fs.readFileSync(config.PROXY_FILE, 'utf8');
            this.proxies = content.split('\n').filter(p => p.trim().length > 0);
            console.log(`[Proxy] ${this.proxies.length} proxy dosyadan yüklendi.`);
        }

        if (this.proxies.length === 0) {
            console.log("[Proxy] Dosya boş, API'den çekiliyor...");
            try {
                const res = await axios.get(`https://api.openproxylist.now.sh/get?limit=${config.MAX_PROXIES}&country=US&type=http`);
                const data = typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
                this.proxies = data.split('\n').filter(l => l.includes(':'));
                fs.writeFileSync(config.PROXY_FILE, this.proxies.join('\n'));
                console.log(`[Proxy] ${this.proxies.length} proxy API'den indirildi.`);
            } catch (e) {
                console.log("[Proxy] API hatası, proxy'siz modda çalışacak.");
            }
        }
        return this.proxies;
    }

    getRandomProxy() {
        if (this.proxies.length === 0) return null;
        return this.proxies[Math.floor(Math.random() * this.proxies.length)];
    }

    getProxyConfig(proxyStr) {
        if (!proxyStr) return undefined;
        const [host, port] = proxyStr.split(':');
        return { protocol: 'http:', host, port: parseInt(port) };
    }
}

module.exports = new ProxyManager();