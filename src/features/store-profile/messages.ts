import type { TextDictionary } from "@/i18n/text";

// 门店资料页与详情抽屉的业务文案；由 i18n/messages 合并进全局字典。
// 值顺序固定为 [中文, English]；{name} 占位符由 formatMessage 填充。
export const storeProfileMessages = {
  "storeProfile.subtitle": [
    "查看并维护各门店的面积、位置、租金变化与平面图。",
    "View and maintain each store's area, location, rent changes and floor plans.",
  ],
  "storeProfile.enterprise": ["业务企业", "Business"],
  "storeProfile.enterprisePlaceholder": ["请选择业务企业", "Choose a business"],
  "storeProfile.search": ["搜索门店", "Search stores"],
  "storeProfile.searchPlaceholder": [
    "按门店名称或 UUID 搜索",
    "Search by store name or UUID",
  ],
  "storeProfile.scope": [
    "可读 {readable} · 可修改 {writable}",
    "{readable} readable · {writable} editable",
  ],
  "storeProfile.scopeNote": [
    "范围摘要统计已读取的门店；加载更多后同步更新。",
    "The summary covers loaded stores and updates as you load more.",
  ],
  "storeProfile.loading": ["正在读取门店资料…", "Loading store profiles…"],
  "storeProfile.loadFailed": [
    "门店资料读取失败。",
    "Store profiles failed to load.",
  ],
  "storeProfile.retry": ["重试", "Try again"],
  "storeProfile.loadMore": ["加载更多", "Load more"],
  "storeProfile.noPermission": [
    "当前账号没有可查看的门店资料；可在权限管理中申请「门店资料」类别及门店范围。",
    "This account has no readable store profiles. Request the Store profiles category and store scope under Permissions.",
  ],
  "storeProfile.noEnterprises": [
    "当前账号没有可读门店资料的业务企业。",
    "This account has no business with readable store profiles.",
  ],
  "storeProfile.chooseEnterprise": [
    "选择业务企业后查看门店资料。",
    "Choose a business to view its store profiles.",
  ],
  "storeProfile.noMatch": [
    "没有符合条件的门店。",
    "No stores match the current filter.",
  ],
  "storeProfile.clearSearch": ["清除筛选", "Clear filter"],
  "storeProfile.emptyEnterprise": [
    "该业务企业下暂无可读门店。",
    "This business has no readable stores.",
  ],
  "storeProfile.column.store": ["门店", "Store"],
  "storeProfile.column.location": ["位置", "Location"],
  "storeProfile.column.buildingArea": ["建筑面积", "Building area"],
  "storeProfile.column.usableArea": ["使用面积", "Usable area"],
  "storeProfile.column.floors": ["层数", "Floors"],
  "storeProfile.column.rent": ["当前租金", "Current rent"],
  "storeProfile.column.attachments": ["平面图", "Floor plans"],
  "storeProfile.column.actions": ["操作", "Actions"],
  "storeProfile.unit.area": ["㎡", "㎡"],
  "storeProfile.unit.rent": ["元/㎡/日", "CNY/㎡/day"],
  "storeProfile.rentFrom": ["{date} 起", "From {date}"],
  "storeProfile.unfilled": ["尚未填写", "Not filled in yet"],
  "storeProfile.startFill": ["开始填写", "Start filling in"],
  "storeProfile.view": ["查看", "View"],
  "storeProfile.edit": ["编辑资料", "Edit profile"],
  "storeProfile.readOnly": ["只读", "Read only"],
  "storeProfile.writable": ["可修改", "Can edit"],
  "storeProfile.readOnlyHint": [
    "当前账号对该门店只有读取权限；如需修改，请在权限管理中配置门店资料写权限。",
    "This account can only read this store. Configure store profile write access under Permissions to edit it.",
  ],
  "storeProfile.attachmentCount": ["{count} 张", "{count} files"],
  "storeProfile.noAttachments": ["无", "None"],
  "storeProfile.storeId": ["门店 UUID", "Store UUID"],
  "storeProfile.copyId": ["复制 UUID", "Copy UUID"],
  "storeProfile.copied": ["已复制门店 UUID。", "Store UUID copied."],
  "storeProfile.copyFailed": [
    "复制失败，请手动选择该编号。",
    "Copy failed. Select the identifier manually.",
  ],
  "storeProfile.section.area": ["面积与楼层", "Area and floors"],
  "storeProfile.section.location": ["位置", "Location"],
  "storeProfile.section.rent": ["租金", "Rent"],
  "storeProfile.section.attachments": ["平面图", "Floor plans"],
  "storeProfile.areaHint": [
    "建筑面积与使用面积可能来自不同测量口径，系统不做硬性比较。",
    "Building and usable area may use different measurement conventions; they are not compared.",
  ],
  "storeProfile.coordinate": ["坐标（可选）", "Coordinates (optional)"],
  "storeProfile.coordinateHint": [
    "从地图复制坐标时请保留原坐标系，系统不自动换算；纬度、经度与坐标系一起填写或一起留空。",
    "Keep the original coordinate system when copying from a map; no conversion is applied. Fill latitude, longitude and system together, or leave all three empty.",
  ],
  "storeProfile.field.buildingArea": ["建筑面积（㎡）", "Building area (㎡)"],
  "storeProfile.field.usableArea": ["使用面积（㎡）", "Usable area (㎡)"],
  "storeProfile.field.floorCount": ["层数", "Floor count"],
  "storeProfile.field.province": ["省 / 自治区 / 直辖市", "Province"],
  "storeProfile.field.city": ["市", "City"],
  "storeProfile.field.district": ["区 / 县", "District"],
  "storeProfile.field.streetAddress": ["街道门牌", "Street address"],
  "storeProfile.field.buildingName": ["商场 / 楼宇", "Mall / building"],
  "storeProfile.field.floorLabel": ["所在楼层", "Floor label"],
  "storeProfile.field.unitLabel": ["铺位", "Unit"],
  "storeProfile.field.entranceNote": ["入口说明", "Entrance note"],
  "storeProfile.field.latitude": ["纬度", "Latitude"],
  "storeProfile.field.longitude": ["经度", "Longitude"],
  "storeProfile.field.coordinateSystem": ["坐标系", "Coordinate system"],
  "storeProfile.coordinate.placeholder": ["请选择坐标系", "Choose a system"],
  "storeProfile.coordinate.gcj02": [
    "GCJ-02（高德 / 腾讯）",
    "GCJ-02 (Amap / Tencent)",
  ],
  "storeProfile.coordinate.bd09": ["BD-09（百度）", "BD-09 (Baidu)"],
  "storeProfile.coordinate.wgs84": ["WGS84（GPS）", "WGS84 (GPS)"],
  "storeProfile.save": ["保存资料", "Save profile"],
  "storeProfile.saved": ["资料已保存。", "Profile saved."],
  "storeProfile.noChange": ["没有需要保存的变更。", "No changes to save."],
  "storeProfile.conflict.loaded": [
    "已载入服务器最新值。",
    "Loaded the latest values from the server.",
  ],
  "storeProfile.saving": ["正在保存…", "Saving…"],
  "storeProfile.invalid.buildingAreaM2": [
    "请输入不小于 0 的建筑面积，最多两位小数。",
    "Enter a building area of 0 or more with up to two decimals.",
  ],
  "storeProfile.invalid.usableAreaM2": [
    "请输入不小于 0 的使用面积，最多两位小数。",
    "Enter a usable area of 0 or more with up to two decimals.",
  ],
  "storeProfile.invalid.floorCount": [
    "层数请输入 1 到 65535 的整数。",
    "Enter a whole floor count between 1 and 65535.",
  ],
  "storeProfile.invalid.province": [
    "最多 64 个字符。",
    "Use at most 64 characters.",
  ],
  "storeProfile.invalid.city": [
    "最多 64 个字符。",
    "Use at most 64 characters.",
  ],
  "storeProfile.invalid.district": [
    "最多 64 个字符。",
    "Use at most 64 characters.",
  ],
  "storeProfile.invalid.streetAddress": [
    "最多 255 个字符。",
    "Use at most 255 characters.",
  ],
  "storeProfile.invalid.buildingName": [
    "最多 255 个字符。",
    "Use at most 255 characters.",
  ],
  "storeProfile.invalid.floorLabel": [
    "最多 32 个字符。",
    "Use at most 32 characters.",
  ],
  "storeProfile.invalid.unitLabel": [
    "最多 64 个字符。",
    "Use at most 64 characters.",
  ],
  "storeProfile.invalid.entranceNote": [
    "最多 1000 个字符。",
    "Use at most 1000 characters.",
  ],
  "storeProfile.invalid.latitude": [
    "纬度需在 -90 到 90 之间，最多七位小数。",
    "Latitude must be between -90 and 90 with up to seven decimals.",
  ],
  "storeProfile.invalid.longitude": [
    "经度需在 -180 到 180 之间，最多七位小数。",
    "Longitude must be between -180 and 180 with up to seven decimals.",
  ],
  "storeProfile.invalid.coordinateTriple": [
    "纬度、经度与坐标系需一起填写或一起留空。",
    "Fill latitude, longitude and coordinate system together, or leave all three empty.",
  ],
  "storeProfile.invalid.rentPerSqmDay": [
    "请输入不小于 0 的单价，最多四位小数。",
    "Enter a unit price of 0 or more with up to four decimals.",
  ],
  "storeProfile.invalid.effectiveFrom": [
    "请选择有效的生效日期。",
    "Choose a valid effective date.",
  ],
  "storeProfile.invalid.note": [
    "备注最多 1000 个字符。",
    "Use at most 1000 characters.",
  ],
  "storeProfile.invalid.title": [
    "标题最多 255 个字符。",
    "Use at most 255 characters.",
  ],
  "storeProfile.rent.current": ["当前租金", "Current rent"],
  "storeProfile.rent.empty": ["尚未填写租金", "No rent recorded yet"],
  "storeProfile.rent.zeroNote": [
    "0 是普通数值，不表示自有或免租；原因请写在备注里。",
    "0 is an ordinary value, not ownership or a rent-free period; record the reason in the note.",
  ],
  "storeProfile.rent.history": ["租金变更历史", "Rent change history"],
  "storeProfile.rent.historyEmpty": [
    "暂无租金变更记录。",
    "No rent changes yet.",
  ],
  "storeProfile.rent.add": ["新增租金变更", "Add rent change"],
  "storeProfile.rent.correct": ["更正", "Correct"],
  "storeProfile.rent.correctTitle": ["更正租金记录", "Correct rent record"],
  "storeProfile.rent.correctHint": [
    "更正按记录原地保存并写入审计，不提供无痕删除。",
    "Corrections update the record in place with an audit entry; silent deletion is not offered.",
  ],
  "storeProfile.rent.effectiveFrom": ["生效日期", "Effective from"],
  "storeProfile.rent.amount": ["单价（元/㎡/日）", "Unit price (CNY/㎡/day)"],
  "storeProfile.rent.note": ["备注", "Note"],
  "storeProfile.rent.submit": ["保存租金变更", "Save rent change"],
  "storeProfile.rent.saved": ["租金变更已保存。", "Rent change saved."],
  "storeProfile.rent.future": ["未来生效", "Future"],
  "storeProfile.rent.cancel": ["取消", "Cancel"],
  "storeProfile.attachment.upload": ["上传平面图", "Upload floor plan"],
  "storeProfile.attachment.uploading": ["正在上传…", "Uploading…"],
  "storeProfile.attachment.uploadHint": [
    "支持 PDF、JPG、PNG、WEBP、DOCX、XLSX，单个不超过 {limit}。",
    "Accepts PDF, JPG, PNG, WEBP, DOCX and XLSX up to {limit} each.",
  ],
  "storeProfile.attachment.title": ["标题（可选）", "Title (optional)"],
  "storeProfile.attachment.file": ["选择文件", "Choose file"],
  "storeProfile.attachment.empty": ["暂无平面图。", "No floor plans yet."],
  "storeProfile.attachment.view": ["在线查看", "View online"],
  "storeProfile.attachment.download": ["下载", "Download"],
  "storeProfile.attachment.archive": ["归档", "Archive"],
  "storeProfile.attachment.archiveTitle": ["归档平面图", "Archive floor plan"],
  "storeProfile.attachment.archiveImpact": [
    "归档后「{name}」不再出现在列表与下载入口，已签发链接按现有时效到期，文件不会被物理删除。",
    'After archiving, "{name}" leaves the list and download entries. Issued links expire on their existing schedule; the file is not physically deleted.',
  ],
  "storeProfile.attachment.archived": [
    "平面图已归档。",
    "Floor plan archived.",
  ],
  "storeProfile.attachment.uploaded": [
    "平面图上传完成。",
    "Floor plan uploaded.",
  ],
  "storeProfile.attachment.viewFailed": [
    "无法在线查看该附件。",
    "Unable to view this attachment online.",
  ],
  "storeProfile.attachment.downloadFailed": [
    "无法取得下载链接。",
    "Unable to obtain a download link.",
  ],
  "storeProfile.attachment.officeHint": [
    "该类型需下载后打开。",
    "Download this file type to open it.",
  ],
  "storeProfile.attachment.popupBlocked": [
    "浏览器拦截了新窗口，请允许弹出窗口后重试在线查看。",
    "The browser blocked the new tab. Allow pop-ups and try viewing again.",
  ],
  "storeProfile.attachment.needProfile": [
    "该门店还没有资料版本，请先保存面积或位置后再上传平面图。",
    "This store has no profile version yet. Save area or location before uploading a floor plan.",
  ],
  "storeProfile.attachment.retry": ["重试", "Try again"],
  "storeProfile.attachment.tooLarge": [
    "文件超过上传上限 {limit}。",
    "The file exceeds the {limit} upload limit.",
  ],
  "storeProfile.attachment.unsupported": [
    "该文件类型不支持，请改用 PDF、图片或 Office 文档。",
    "This file type is not accepted. Use a PDF, image or Office document.",
  ],
  "storeProfile.attachment.meta": ["{type} · {size}", "{type} · {size}"],
  "storeProfile.attachment.uploadedAt": ["上传于 {date}", "Uploaded {date}"],
  "storeProfile.error.conflict": [
    "资料版本已更新，请比较服务器值与草稿后再提交。",
    "The profile version changed. Compare the server value with your draft before submitting.",
  ],
  "storeProfile.error.forbidden": [
    "当前账号没有该门店的资料写权限。",
    "This account cannot write this store's profile.",
  ],
  "storeProfile.error.invalid": [
    "提交内容不符合要求，请检查后重试。",
    "The submitted content is invalid. Check it and try again.",
  ],
  "storeProfile.error.notFound": [
    "门店或附件已不可用，请刷新列表。",
    "The store or attachment is no longer available. Refresh the list.",
  ],
  "storeProfile.error.limit": [
    "已达到数量上限，请先归档旧记录。",
    "The limit was reached. Archive older records first.",
  ],
  "storeProfile.error.media": [
    "文件类型或内容不被接受。",
    "The file type or content was not accepted.",
  ],
} as const satisfies TextDictionary;
