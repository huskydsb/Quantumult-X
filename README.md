# Quantumult-X

自用 Quantumult X 脚本与资源合集，包含签到任务合集、获取凭证合集和国旗图标合集，订阅后可直接使用。

## 📋 签到任务合集（Gallery）

把常用签到与工具任务打包成一个合集，订阅一次即可批量导入，不用逐条添加任务。合集包含：

| 脚本 | 用途 |
| --- | --- |
| [Scripts/manmanbuy.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/manmanbuy.js) | 慢慢买签到 + 大转盘（每天 8:15） |
| [Scripts/manmanbuy-cookie.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/manmanbuy-cookie.js) | 慢慢买获取凭证 |
| [Scripts/jlc.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/jlc.js) | 嘉立创签到（每天 8:09） |
| [Scripts/jlctoken.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/jlctoken.js) | 嘉立创获取 Token |
| [Scripts/hdl.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/hdl.js) | 海底捞获取 Cookie |
| [Scripts/dns.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/dns.js) | 清除 DNS 缓存 |
| [Scripts/scamalytics.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/scamalytics.js) | IP 欺诈分查询（交互任务） |
| [Scripts/ip-api.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/ip-api.js) | 节点信息查询（geo_location_checker） |

在 Quantumult X「任务」中添加 Gallery 订阅：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/gallery.json
```

[一键导入任务合集](https://quantumult.app/x/open-app/ui?module=gallery&type=task&action=add&content=%5B%22https%3A//raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/gallery.json%22%5D)（手机上点击直接打开 Quantumult X 添加）

节点信息查询（ip-api.js）添加方法：在 Quantumult X 配置 `[general]` 段加入：

```
geo_location_checker = http://ip-api.com/json/?fields=8450015&lang=zh-CN, https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/ip-api.js
```

之后在策略组里点节点即可查看 IP、服务商、地区、时区、经纬度与货币信息。

## 🔑 获取凭证合集

签到类任务需配合获取凭证合集使用，一条订阅包含慢慢买、嘉立创、海底捞的凭证抓取，开启后打开对应 App 签到页面即可抓取，凭证无变化不重复通知。在 Quantumult X「重写」中添加远程重写订阅：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/rewrite/cookie.snippet
```

[一键导入获取凭证合集](https://quantumult.app/x/open-app/add-resource?remote-resource=%7B%22rewrite_remote%22%3A%20%5B%22https%3A//raw.githubusercontent.com/huskydsb/Quantumult-X/main/rewrite/cookie.snippet%2C%20tag%3D%5Cu83b7%5Cu53d6%5Cu51ed%5Cu8bc1%5Cu5408%5Cu96c6%2C%20enabled%3Dtrue%22%5D%7D)（手机上点击直接打开 Quantumult X 添加）

## 🎨 国旗图标合集

`img/` 目录存放图标资源：国旗图标合集可作为 Quantumult X 图标库订阅，策略组和节点换国旗图标时直接选用；其余为各任务的图标，统一 144×144。国旗图标合集订阅地址：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/flags-qx.json
```

[一键导入国旗图标合集](https://quantumult.app/x/open-app/ui?module=gallery&type=icon&action=add&content=%5B%22https%3A//raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/flags-qx.json%22%5D)（手机上点击直接打开 Quantumult X 添加）
