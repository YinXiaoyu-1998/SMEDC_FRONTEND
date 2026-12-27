import type { TextDictionary } from "@/i18n/text";

// 保质期管理的业务文案；由 i18n/messages 合并进全局字典。
// 值顺序固定为 [中文, English]；{name} 占位符由 formatMessage 填充。
export const shelfLifeMessages = {
  "shelfLife.review": ["查看本次修改", "Review changes"],
  "shelfLife.example": ["如 18月", "e.g. 18 months"],
  "shelfLife.savedTitle": ["保存成功", "Changes saved"],
  "shelfLife.scope": [
    "{org} · 全部门店共用，管理员可修改。",
    "{org} · Shared across stores. Administrators can edit.",
  ],
  "shelfLife.loading": ["正在读取保质期…", "Loading shelf lives…"],
  "shelfLife.loadFailed": [
    "无法读取保质期数据。",
    "Unable to load shelf lives.",
  ],
  "shelfLife.retry": ["重试", "Try again"],
  "shelfLife.filters.title": ["搜索", "Search"],
  "shelfLife.search.label": ["品名", "Item name"],
  "shelfLife.search.placeholder": [
    "输入品名中的关键字",
    "Enter part of an item name",
  ],
  "shelfLife.search.action": ["搜索", "Search"],
  "shelfLife.search.clear": ["清空搜索", "Clear search"],
  "shelfLife.draft.kept": [
    "搜索和翻页不会丢弃未保存的修改。",
    "Searching and paging keep your unsaved changes.",
  ],
  "shelfLife.list.title": ["保质期列表", "Shelf lives"],
  "shelfLife.list.description": [
    "本页 {count} 项。",
    "{count} items on this page.",
  ],
  "shelfLife.list.readOnly": [
    "当前账号只能查看保质期。",
    "Your account can view shelf lives but not edit them.",
  ],
  "shelfLife.empty": [
    "当前组织还没有保质期记录。",
    "This organization has no shelf lives yet.",
  ],
  "shelfLife.emptySearch": [
    "没有匹配该品名的记录，可清空搜索查看全部。",
    "No item matches this search. Clear it to see all items.",
  ],
  "shelfLife.column.item": ["品名", "Item"],
  "shelfLife.column.shelfLife": ["保质期", "Shelf life"],
  "shelfLife.column.actions": ["操作", "Actions"],
  "shelfLife.editLabel": ["{item} 的保质期", "Shelf life for {item}"],
  "shelfLife.delete": ["删除", "Delete"],
  "shelfLife.undoDelete": ["撤销删除", "Undo delete"],
  "shelfLife.pendingDelete": ["待删除", "Pending delete"],
  "shelfLife.page": ["第 {page} 页", "Page {page}"],

  "shelfLife.add.title": ["新增保质期", "Add shelf lives"],
  "shelfLife.add.description": [
    "点击加号可连续新增，填好后与其他修改统一保存。",
    "Use the plus button to add rows, then save them together.",
  ],
  "shelfLife.add.action": ["新增一行", "Add a row"],
  "shelfLife.add.nameLabel": [
    "新增第 {index} 行品名",
    "Item name for new row {index}",
  ],
  "shelfLife.add.valueLabel": [
    "新增第 {index} 行保质期",
    "Shelf life for new row {index}",
  ],
  "shelfLife.add.remove": ["移除", "Remove"],
  "shelfLife.add.removeLabel": [
    "移除新增第 {index} 行",
    "Remove new row {index}",
  ],

  "shelfLife.draft.title": ["待保存修改", "Unsaved changes"],
  "shelfLife.dismiss": ["关闭提示", "Dismiss"],
  "shelfLife.reloadedTitle": ["已重新加载", "Reloaded"],
  "shelfLife.deleteLabel": ["删除 · {item}", "Delete · {item}"],
  "shelfLife.undoDeleteLabel": ["撤销删除 · {item}", "Undo delete · {item}"],
  "shelfLife.undoEditLabel": ["撤销修改 · {item}", "Undo change · {item}"],
  "shelfLife.delete.discardsEdit": [
    "标记删除会放弃这一行未保存的修改。撤销删除后将恢复原值。",
    "Marking this item for deletion discards its unsaved edit. Undoing the deletion restores the original value.",
  ],
  "shelfLife.emptyPage": [
    "本页已无记录，请返回上一页。",
    "This page is empty. Go back to the previous page.",
  ],
  "shelfLife.draft.summary": [
    "新增 {added} · 修改 {updated} · 删除 {removed}",
    "{added} to add · {updated} to update · {removed} to delete",
  ],
  "shelfLife.draft.update": ["{item}：{from} → {to}", "{item}: {from} → {to}"],
  "shelfLife.draft.insert": ["新增 {item}：{to}", "Add {item}: {to}"],
  "shelfLife.draft.delete": [
    "删除 {item}（原保质期 {from}）",
    "Delete {item} (currently {from})",
  ],
  "shelfLife.draft.undo": ["撤销", "Undo"],
  "shelfLife.save": ["保存修改", "Save changes"],
  "shelfLife.cancel": ["取消", "Cancel"],
  "shelfLife.save.disabled.empty": [
    "没有需要保存的修改",
    "There are no changes to save",
  ],
  "shelfLife.save.disabled.invalid": [
    "请补全或修正标出的内容，其他页的问题可在「查看本次修改」中核对。",
    "Complete or correct the highlighted fields. Open Review changes to check issues on other pages.",
  ],
  "shelfLife.save.disabled.tooLarge": [
    "本次修改超过 1 MiB，请减少修改项后再保存。",
    "These changes exceed 1 MiB. Reduce the batch before saving.",
  ],
  "shelfLife.save.disabled.tooMany": [
    "一次最多保存 500 项，请减少修改",
    "Save at most 500 changes at a time",
  ],
  "shelfLife.save.disabled.conflict": [
    "请先处理版本冲突",
    "Resolve the version conflict first",
  ],
  "shelfLife.saved": [
    "已保存：新增 {inserted}、修改 {updated}、删除 {deleted}、未变 {unchanged}。",
    "Saved: {inserted} added, {updated} updated, {deleted} deleted, {unchanged} unchanged.",
  ],
  "shelfLife.savedHistory": [
    "已更新最近 30 天的 {rows} 条进货记录，{partitions} 份台账 PDF 已加入生成队列。",
    "Updated {rows} entries from the last 30 days. Queued {partitions} ledger PDFs.",
  ],
  "shelfLife.history.note": [
    "保存后将同步最近 30 天（北京时间，含今天）的保质期，并重新生成受影响的台账 PDF。",
    "After saving, history for the last 30 days (Beijing time, including today) is updated or cleared, and affected ledgers are queued for rebuild.",
  ],

  "shelfLife.delete.title": ["删除保质期？", "Delete this shelf life?"],
  "shelfLife.delete.description": [
    "保存后将删除「{item}」的保质期配置，并清空最近 30 天（北京时间，含今天）的对应保质期。系统会重新生成受影响的台账 PDF，进货记录会保留。",
    "This removes the shelf life for {item}. After saving, only its shelf life is cleared on receipts from the last 30 days (Beijing time, including today) and affected ledgers are queued for rebuild.",
  ],
  "shelfLife.delete.confirm": ["标记删除", "Mark for deletion"],
  "shelfLife.delete.cancel": ["取消", "Cancel"],

  "shelfLife.errors.nameRequired": ["请填写品名", "Enter an item name"],
  "shelfLife.errors.nameTooLong": [
    "品名不能超过 512 个字符",
    "Item names can be up to 512 characters",
  ],
  "shelfLife.errors.nameDuplicate": [
    "新增中有重复的品名",
    "This new item name is duplicated",
  ],
  "shelfLife.errors.nameExists": [
    "该品名已存在，请直接修改原行",
    "This item already exists; edit its row instead",
  ],
  "shelfLife.errors.nameDeleted": [
    "该品名已标记删除",
    "This item is marked for deletion",
  ],
  "shelfLife.errors.valueRequired": [
    "请填写保质期；如需清空请删除该行",
    "Enter a shelf life; delete the row instead of clearing it",
  ],
  "shelfLife.errors.valueTooLong": [
    "保质期不能超过 255 个字符",
    "Shelf lives can be up to 255 characters",
  ],

  "shelfLife.checkRequired": ["请先核对服务器值", "Check current values first"],
  "shelfLife.checkFailed": [
    "未能核对服务器值，草稿已保留。请重新核对后再提交。",
    "Could not check the current values. Your draft is kept. Check again before submitting.",
  ],
  "shelfLife.checkAgain": ["重新核对", "Check again"],
  "shelfLife.unconfirmed": ["保存结果待核对", "Save result unknown"],
  "shelfLife.unconfirmedDetail": [
    "未收到保存回执。请对比服务器值和草稿。重新加载会放弃下列草稿，重新提交会覆盖服务器值。",
    "No save receipt was received. Compare the current values with your draft. Reload discards the drafts below. Resubmitting overwrites the current values.",
  ],
  "shelfLife.matches": [
    "服务器上的值已与草稿一致，无需重复保存。未收到保存回执，无法确认历史记录和台账的处理结果。",
    "The server values match your draft. No further save is needed. Without a receipt, updates to historical records and ledgers are unconfirmed.",
  ],
  "shelfLife.acceptValues": ["采用服务器值", "Use server values"],
  "shelfLife.reviewed": [
    "已采用核对时的服务器值。",
    "Using the values found on the server.",
  ],
  "shelfLife.conflict.description": [
    "其他人已修改这些物品。请核对新值，重新加载会放弃冲突项的草稿，重新提交会覆盖新值。",
    "The original values you submitted have changed on the server. Your draft is kept. Compare the latest server values with your draft, then reload or explicitly resubmit; resubmitting overwrites the newer server values.",
  ],
  "shelfLife.conflict.missing": ["服务器上已不存在", "No longer on the server"],
  "shelfLife.conflict.update": ["改为 {to}", "Change to {to}"],
  "shelfLife.conflict.insert": ["新增为 {to}", "Add as {to}"],
  "shelfLife.conflict.delete": ["删除（原 {from}）", "Delete (was {from})"],
  "shelfLife.conflict.checking": [
    "正在核对服务器最新值…",
    "Checking the latest server values…",
  ],
  "shelfLife.conflict.reloaded": [
    "已载入服务器最新值，冲突项的草稿已放弃，其他修改仍保留。",
    "Loaded the latest server values. Conflicting drafts were discarded; other changes are kept.",
  ],
  "shelfLife.errors.SHELF_LIFE_CONFLICT": [
    "服务器上的保质期已更新，你的草稿已保留。请先比较再提交。",
    "Shelf lives changed on the server. Your draft is kept. Compare before submitting.",
  ],
  "shelfLife.errors.BROWSER_ACCESS_DENIED": [
    "当前账号没有修改保质期的权限，草稿仍保留在此页。",
    "Your account cannot edit shelf lives. The draft remains on this page.",
  ],
  "shelfLife.errors.BROWSER_SIGN_IN_REQUIRED": [
    "网页登录已失效。草稿保留在此页；请重新登录后返回。",
    "Your browser sign-in expired. The draft remains on this page. Sign in again and return.",
  ],
  "shelfLife.errors.BROWSER_SECURITY_CHECK_FAILED": [
    "安全上下文已变化，请重新加载页面后重试。",
    "The security context changed. Reload the page and try again.",
  ],
  "shelfLife.errors.WEB_API_INVALID_REQUEST": [
    "提交的内容未通过服务端校验，请检查品名、保质期和是否重复。",
    "The server rejected the submission. Check the item names, shelf lives and duplicates.",
  ],
  "shelfLife.errors.NETWORK_ERROR": [
    "网络请求失败，草稿已保留，请重试。",
    "The network request failed. Your draft is kept; please retry.",
  ],
  "shelfLife.errors.INTERNAL_ERROR": [
    "服务暂时无法完成请求，请稍后重试。",
    "The service could not complete the request. Please retry later.",
  ],
  "shelfLife.errors.INVALID_RESPONSE": [
    "服务器返回了无法解析的响应，请重试。",
    "The server returned a response that could not be read. Please retry.",
  ],

  "shelfLife.exit.title": ["放弃未保存的修改？", "Discard unsaved changes?"],
  "shelfLife.exit.description": [
    "离开后，本次未保存的新增、修改和删除都会丢失。",
    "Leaving discards the unsaved additions, changes and deletions.",
  ],
  "shelfLife.exit.keep": ["继续编辑", "Keep editing"],
  "shelfLife.exit.discard": ["放弃修改", "Discard changes"],
} as const satisfies TextDictionary;
