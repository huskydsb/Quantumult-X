# Quantumult-X

自用 Quantumult X 脚本与资源合集，包含任务合集、签到与工具脚本、获取凭证重写和图标资源，订阅后可直接使用。

## 任务合集（Gallery）

把常用签到与工具任务打包成一个合集，订阅一次即可批量导入，不用逐条添加任务。在 Quantumult X「任务」中添加 Gallery 订阅：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/gallery.json
```

## 脚本

`Scripts/` 目录存放各类脚本：签到脚本按时自动执行并通知结果；获取凭证脚本配合重写抓取登录凭证，凭证无变化时不重复通知；工具脚本包括 DNS 缓存清理、IP 欺诈分查询、节点信息查询等，随用随点。

## 重写

`rewrite/` 目录存放获取凭证的重写订阅。开启后打开对应 App 的签到页面即可自动抓取凭证，供签到脚本使用。在 Quantumult X「重写」中添加对应 snippet 即可。

## 图标

`img/` 目录存放图标资源：国旗图标合集可作为 Quantumult X 图标库订阅，策略组和节点换国旗图标时直接选用；其余为各任务的图标，统一 144×144。国旗图标合集订阅地址：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/flags-qx.json
```
