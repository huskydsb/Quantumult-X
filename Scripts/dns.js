const start = Date.now();
console.log("[" + new Date().toLocaleString() + "] 开始清除 DNS 缓存...");

const message = {
    action: "dns_clear_cache"
};

Promise.race([
    $configuration.sendMessage(message),
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout 5s")), 5000))
]).then(resolve => {
    if (resolve && resolve.error) {
        console.log("[" + new Date().toLocaleString() + "] DNS 缓存清除失败：" + resolve.error + "，耗时 " + (Date.now() - start) + "ms");
    } else {
        console.log("[" + new Date().toLocaleString() + "] DNS 缓存清除成功：" + JSON.stringify(resolve && resolve.ret ? resolve.ret : {}) + "，耗时 " + (Date.now() - start) + "ms");
    }
}).catch(e => {
    console.log("[" + new Date().toLocaleString() + "] DNS 缓存清除出现意外错误：" + e + "，耗时 " + (Date.now() - start) + "ms");
}).finally(() => {
    $done();
});