window.__ModuleLoader__.load({
	id: "dsh-matrix-studio",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		//#region src/shell/Icon.tsx
		function StudioIcon({ size = 16, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				className,
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					fill: "currentColor",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "3",
							y: "3",
							width: "7",
							height: "7",
							rx: "1.4"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "14",
							y: "3",
							width: "7",
							height: "7",
							rx: "1.4"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "3",
							y: "14",
							width: "7",
							height: "7",
							rx: "1.4"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "14",
							y: "14",
							width: "7",
							height: "7",
							rx: "1.4",
							opacity: "0.45"
						})
					]
				})
			});
		}
		//#endregion
		//#region src/shell/locales.ts
		/** Studio copy. Chinese is the source of truth; English covers the same keys. */
		const zh = {
			panel: "矩阵工坊",
			emptyWorks: "还没有作品",
			emptyWorksHint: "点「新作品」开始写这一渠道。",
			loading: "正在读取作品",
			noProfile: "没有当前 profile，作品先放不下",
			untitled: "未命名",
			newWork: "新作品",
			workCreating: "正在新建…",
			disabledDomain: "这一领域只登记了以后的站名，不能新建作品。",
			comingSoon: "稍后开放",
			stages: "站名",
			works: "作品",
			channels: "渠道",
			pages: "页面",
			catalog: "目录",
			expand: "展开",
			collapse: "收起",
			backToWorks: "作品",
			workStatus: "状态",
			statusFilter: "按状态筛选",
			emptyStatus: "这个状态还没有作品",
			emptyStatusHint: "再点一次状态卡，回到本渠道的全部作品。",
			configLead: "配置属于这个渠道，不会写进作品状态。",
			createLead: "左边是这篇渠道的稿子。点中一块，再在右边说明怎么改。",
			draft: "渲染稿",
			talk: "本篇对话",
			boundSession: "这场会话 {id}",
			sessionMissing: "这场会话还没有绑上",
			transcript: "对话记录",
			noBlocks: "这篇还没有可点的块。",
			emptyCover: "封面",
			noBlockSelected: "还没有选中的块",
			clearSelection: "清除",
			askBlock: "对着选中的块说",
			askPlaceholder: "这段再口语一点",
			sendTurn: "调整这段",
			acceptPatch: "接受",
			rejectPatch: "放弃",
			stalePatch: "这份替换已经过期，没有写入。",
			turnUnavailable: "宿主还不能为这篇作品提交一轮，稿子没有改。",
			turnFailed: "这一轮没有完成，稿子没有改。",
			stopTurn: "停止生成",
			mirrorEmpty: "还没有对话。说一句想怎么写。",
			mirrorStreaming: "正在生成…",
			talkReady: "待命中",
			mirrorStopped: "已停止，保留下来的内容不再续写。",
			mirrorSessionLost: "这场对话已经不在了。可以新建一场，或者继续用这篇稿子。",
			mirrorRebuild: "新建一场对话",
			mirrorSourceUpdated: "来源有更新，已按新版本另存。",
			materialConfirmAsk: "这一轮会带上约 {n} 字素材一并发给模型，确认后发送。",
			materialConfirmOk: "确认发送",
			materialConfirmNeeded: "先确认这次要发送的素材。",
			mirrorUnavailable: "本机没有可用的会话服务，改稿不会调用模型。",
			adoptVersion: "采用为 v{n}",
			adoptHint: "将用这一版替换当前正文（{from} → {to}）。旧版本仍可回退。",
			adoptFailed: "这一版没有采用",
			versionCurrent: "v{n} 当前",
			versionPast: "v{n}",
			versionReading: "正在看 v{n} · 不是当前版本",
			previewSize: "字号",
			previewStandard: "标准",
			previewSmall: "小",
			previewLarge: "大",
			previewBackground: "底色",
			previewWhite: "白底",
			previewPaper: "纸色",
			previewDark: "深色",
			previewHint: "只影响这一处预览，不改正文。",
			previewEmpty: "还没有正文。",
			versionReadonly: "这一版只能看，正文没有被改动。",
			versionRestore: "恢复为当前",
			versionCompare: "对比",
			versionCompareOff: "结束对比",
			versionListFailed: "版本列表没有读到",
			versionRestoreFailed: "这一版没有恢复",
			versionAdded: "新增",
			versionRemoved: "删去",
			versionSame: "未变",
			copyAsNew: "复制为新作品",
			deliveredHint: "这篇已经写进草稿箱。要改就复制一份，原稿和回执都不动。",
			copyFailed: "复制没有成功，原作品没有变。",
			versions: "版本",
			materialsTitle: "素材",
			materialsLead: "拖进文件、粘贴云文档链接，或直接贴正文。素材存一份快照，之后链接改了也不影响这篇。",
			materialsCount: "{n} 条",
			materialLink: "云文档链接",
			materialLinkPlaceholder: "粘贴飞书 / 腾讯文档 / 金山文档链接",
			materialAddLink: "读取这条链接",
			materialPaste: "粘贴正文",
			materialAddPaste: "加入这段正文",
			materialChars: "{n} 字",
			materialTruncated: "节选",
			materialRemove: "移除",
			materialAdding: "正在取回素材…",
			materialEstimate: "将发送约 {n} 字到当前模型",
			materialNeedsConfirm: "首次带素材发送会先确认一次。",
			materialAddFailed: "这条素材没有加进来",
			materialRemoveFailed: "这条素材没有移除",
			materialFailToolMissing: "没有检测到这个工具。仍可以贴本地文件或正文。",
			materialFailLoggedOut: "工具没有登录，需要先登录或授权。",
			materialFailNotConnected: "这个工具还没连接，去来源页连接一次。",
			materialFailNotAuthorized: "没有访问权限，去来源页重新授权。",
			materialFailDenied: "这个文档没有权限，或没有共享给这个账号。",
			materialFailUnsupportedFormat: "这个文件读不了，可能格式不支持或已加密。",
			materialFailUnsupportedLink: "这个链接不是可以读取的文档，换成贴正文。",
			materialFailDriveRequired: "金山文档需要先指定所在驱动器。",
			materialFailTooLarge: "素材太多或太大，先移除一两条再加。",
			materialFailImageTooLarge: "这张图片超过上限（2MB），压缩后再加。",
			materialFailImageUnsupported: "这张图片的格式不支持。",
			materialFailOfficeUnavailable: "本机没有可用的 Office 解析引擎，先贴正文。",
			materialFailUnreadable: "这个文件读不了。",
			materialFailNetwork: "网络没有连上，稍后重试。",
			materialFailFailed: "这次取回没有成功。",
			evidence: "证据",
			noEvidence: "这篇还没有留下证据。",
			unavailable: "这一渠道还不可用，没有发起外部请求。",
			unavailableShort: "未接入",
			corruptWork: "无法读取作品 {id}",
			createFailed: "这篇作品没有保存",
			editWork: "编辑",
			deleteWork: "删除",
			saveEdit: "保存",
			cancelEdit: "取消",
			confirmDelete: "确认删除",
			workTitle: "作品名称",
			renameFailed: "这篇作品没有改名",
			deleteFailed: "这篇作品没有删除",
			domainMedia: "自媒体",
			domainCommerce: "电商",
			domainOffice: "办公",
			domainStock: "股票",
			channelXhs: "小红书",
			channelWx: "公众号",
			pageConfig: "配置",
			pageCreate: "创作",
			pageSources: "来源",
			sourcesLead: "这里的工具决定素材能从哪来。缺一个也照样能写：本地文件和粘贴的正文一直可用。",
			sourcesHint: "安装与授权在宿主的插件页完成，这里只显示状态。",
			toolsCloudGroup: "云文档",
			toolsLocalGroup: "本机",
			toolsRecheck: "重新检测",
			toolsChecking: "正在检测…",
			toolsCheckFailed: "这次检测没有完成，显示的是上次结果。",
			toolsCheckedAt: "检测于 {time}",
			toolOffice: "Office 文档解析",
			toolFeishu: "飞书文档",
			toolTencent: "腾讯文档",
			toolWps: "金山文档",
			toolImage: "图片",
			toolReady: "可用",
			toolNeedsAuth: "待授权",
			toolNotInstalled: "未安装",
			toolUnavailable: "不可用",
			toolReadyHint: "可以直接读取。",
			toolNeedsAuthHint: "工具在，账号还没授权。授权时会打开浏览器。",
			toolMissingHint: "没有检测到这个工具。仍可以贴本地文件或正文。",
			toolOfficeReady: "Word、Excel、PPT、PDF 都能读。",
			toolOfficeMissing: "本机没有可用的解析引擎，装不装插件都一样。先贴正文。",
			toolImageHint: "JPG / PNG / WebP，单张不超过 2MB。",
			toolWpsViaCli: "走命令行工具，已安装。",
			toolWpsViaMcp: "走 MCP 服务，已保存令牌。",
			toolAuthorize: "去授权",
			toolInstall: "去安装",
			toolInstallCli: "安装命令行工具",
			toolUseMcp: "改用 MCP 令牌",
			toolOpenPluginsManual: "宿主没有提供跳转入口，请自己打开插件页处理。",
			officeEngineLabel: "解析方式",
			officeEngineHost: "本机引擎",
			officeEngineWps: "金山命令行",
			officeEngineTencent: "腾讯云",
			officeWpsReady: "已登录。本地文档会先上传到你的金山云盘，解析完就删除。",
			officeTencentReady: "已保存密钥。本地文档会发到腾讯云解析。",
			officeWpsMissing: "还没有安装金山命令行工具。装好后重新检测。",
			officeWpsNoApp: "还没绑定金山应用。绑定会打开浏览器。",
			officeWpsLoggedOut: "金山命令行还没登录。登录会打开浏览器。",
			officeTencentNoSecret: "还没填写腾讯云密钥。",
			officeLogin: "登录授权",
			officeBind: "绑定应用",
			officeAuthWaiting: "在浏览器里完成授权，这一页会自己更新。",
			officeAuthFailed: "授权没有完成。可以再试一次。",
			officeAuthExpired: "授权码过期了。再试一次。",
			officeAuthDone: "授权完成。",
			officeOpenAuth: "打开授权页面",
			officeAuthCode: "验证码 {code}",
			officeTencentId: "SecretId",
			officeTencentKey: "SecretKey",
			officeTencentRegion: "地域",
			officeTencentSave: "保存密钥",
			officeTencentSaved: "密钥已保存在本机，不会写入作品。",
			officeTencentSaveFailed: "密钥没有保存。",
			officeRegionGuangzhou: "广州",
			officeRegionBeijing: "北京",
			officeTencentLead: "用来解析本机的 Word、Excel、PPT 和 PDF。单文件不超过 6MB。",
			pageBoard: "数据看板",
			statusDrafting: "创作中",
			statusPending: "待确认",
			statusDelivered: "已交付",
			statusReview: "待复核",
			install: "安装状态",
			login: "登录状态",
			installed: "已安装",
			notInstalled: "未安装",
			loggedIn: "已登录",
			loggedOut: "未登录",
			nickname: "昵称",
			installAction: "安装",
			installNeedsRuntime: "安装没有完成，缺少{runtime}",
			loginAction: "扫码登录",
			logoutAction: "退出",
			loginAgain: "重新登录",
			loginTimeout: "登录超时。可以重新登录。",
			qrAlt: "登录二维码",
			failureCaptcha: "遇到验证码或安全验证，已停止。",
			failureLoggedOut: "登录已失效。请回到配置页登录。",
			openConfig: "去配置页",
			deliver: "交付",
			confirmSubmit: "确认提交",
			deliverNeedsClean: "还有未接受的修改，先接受或放弃后再交付。",
			publishReady: "已填到发布页，尚未提交。",
			publishAccount: "账号",
			publishBody: "正文",
			reviewStopped: "已提交但没有成功信号。这篇进入待复核，不会自动重试。",
			appId: "AppID",
			appSecret: "AppSecret",
			accountSection: "账号",
			credentialHint: "留空不会覆盖已保存的密钥。要去掉 AppID 和 AppSecret，先点清空再保存。",
			credentialPair: "AppID 和 AppSecret 要成对填写。只更换密钥时，不用重填 AppID。",
			wxConfigLead: "上面是当前公众号。名称、密钥和草稿默认跟着这个号。下面的小程序是整个 profile 一份。",
			wxConfigEmpty: "还没有公众号。",
			wxConfigEmptyHint: "名称、AppID、AppSecret 和草稿默认都跟着账号。密钥在添加账号时填写，这一页不再重复要一遍。",
			accountIdentityHint: "密钥在添加这个号时已经保存，这里只显示末四位。要换密钥再点更换。要去掉这个号，用移除。",
			draftAccountHint: "只用于这个号的草稿箱。添加账号时不填这些。",
			replaceSecret: "更换密钥",
			replaceAppId: "更换 AppID",
			secretKeep: "留空并保存，则继续用现在的密钥。",
			addAccountHint: "AppID 和 AppSecret 在这里填写。草稿默认等账号加上后，再到配置页写。",
			clearCredentials: "清空",
			undoClear: "取消清空",
			clearCredentialsPending: "保存后会去掉已保存的 AppID 和 AppSecret。",
			clearMiniPending: "保存后会去掉已保存的小程序 AppID 和 AppSecret。",
			fansOnlyNeedsComment: "先开启留言",
			saveCredentials: "保存",
			saveAccount: "保存账号",
			saveMini: "保存小程序",
			appIdMasked: "AppID · {mask}",
			secretMasked: "AppSecret 只写 · {mask}",
			probeOk: "可以写入草稿箱",
			probeCredentials: "密钥不正确。请核对 AppID 和 AppSecret。",
			probePermission: "这个账号不能写草稿。",
			probeWhitelist: "请到公众平台检查 IP 白名单。",
			probePlatform: "{detail}",
			probeNetwork: "没有连上微信接口。",
			probeUnconfigured: "还没有保存 AppID 和 AppSecret。",
			writeDraft: "写入草稿箱",
			uploadCover: "上传封面",
			coverChosen: "已选择封面",
			needCover: "请先上传封面。没有封面不会写入草稿箱。",
			draftUnavailable: "探测未通过，不能写入草稿箱。",
			draftSaved: "已写入草稿箱 {id}",
			draftUnread: "草稿已经在草稿箱里，排版还没核对上。",
			draftRecheck: "重新核对",
			draftStyleChanged: "草稿已经写入，但有些排版没有留下。",
			diffMissingBold: "加粗没有被保留",
			diffMissingItalic: "斜体没有被保留",
			diffMissingLink: "链接没有被保留",
			diffMissingStyle: "有一处文字样式没有被保留",
			diffMissingBlock: "有一段内容没有被保留",
			diffTextChanged: "有一段文字被改过",
			diffImageLost: "有一张图片没有被保留",
			styleUnverified: "这个号还没验证过排版。仍可以写入，写入后会再核对一次。",
			styleVerify: "验证排版",
			styleVerified: "这个号的排版已经核对过。",
			styleVerifyFailed: "这次没能核对排版。",
			linksPlain: "这个号留不住外链，预览和写入都会把它显示成普通文字。",
			draftFailed: "草稿没有写入。",
			draftEmpty: "标题或正文是空的，没有写入草稿箱。",
			draftStop: "写入草稿箱后停住，不发表。",
			authorLabel: "作者",
			digestLabel: "摘要",
			digestPlaceholder: "留空则取首段前 54 字",
			contentSourceUrl: "原文链接",
			openComment: "开启留言",
			fansOnlyComment: "仅粉丝可留言",
			draftDefaults: "写入草稿箱",
			miniProgram: "小程序",
			miniHint: "整个 profile 一份，不跟着公众号切换。只用于数据看板。留空不会覆盖已保存的密钥。",
			mpAppId: "小程序 AppID",
			mpAppSecret: "小程序 AppSecret",
			mpSaved: "小程序密钥已保存。",
			sourceUrlInvalid: "原文链接需要以 http:// 或 https:// 开头。",
			sourceUrl: "这篇原文链接",
			sourceUrlHint: "留空则用配置里的原文链接。",
			draftVersion: "当前版本 v{n}",
			draftStaleVersion: "正文已经变过一版，再点一次确认后写入。",
			boardLead: "近 7 天，截止到昨天。草稿箱里的稿子没有阅读数。",
			boardRefresh: "刷新",
			boardOfficial: "公众号",
			boardMini: "小程序",
			boardNewUser: "新增关注",
			boardCancelUser: "取消关注",
			boardNetUser: "净增",
			boardCumulate: "累计用户",
			boardDrafts: "本机草稿",
			boardReadCount: "阅读次数",
			boardReadUser: "阅读人数",
			boardShare: "分享",
			boardFav: "收藏",
			boardOri: "原文阅读",
			boardNoArticles: "这几天没有图文数据。",
			boardSessions: "打开次数",
			boardVisitPv: "访问次数",
			boardVisitUv: "访问人数",
			boardVisitNew: "新用户",
			boardStayUv: "人均停留（秒）",
			boardStaySession: "次均停留（秒）",
			boardDepth: "访问深度",
			boardRetainNew: "新增次日留存",
			boardRetainActive: "活跃次日留存",
			boardPages: "昨天访问最多的页面",
			boardPagePath: "路径",
			boardPagePv: "次数",
			boardPageUv: "人数",
			boardNoPages: "昨天没有页面数据。",
			boardMiniEmpty: "还没有保存小程序的 AppID 和 AppSecret。",
			boardOfficialEmpty: "还没有保存公众号的 AppID 和 AppSecret。",
			boardRange: "{begin} 至 {end}",
			boardLoading: "正在读取数据",
			boardFailed: "数据没有取到。",
			boardPermission: "这个账号没有数据接口权限。",
			noSelection: "选择一篇作品，或新建一篇。",
			stageCommercePool: "候选池",
			stageCommerceScreen: "初筛",
			stageCommerceComments: "评论分析",
			stageCommerceDecision: "选品决策",
			stageCommerceListing: "Listing",
			stageCommerceImages: "图片方案",
			stageOfficeInbox: "素材入库",
			stageOfficePoints: "要点提炼",
			stageOfficeDraft: "文稿",
			stageOfficeDeck: "演示结构",
			stageOfficeExport: "导出",
			addAccount: "添加账号",
			switchAccount: "切换账号",
			accountMenu: "公众号账号",
			accountName: "名称",
			thisAccountEmpty: "这个账号还没有作品",
			addAccountFirst: "先添加一个公众号，作品会归到它名下。",
			removeAccount: "移除账号",
			removeAccountBlocked: "还有 {count} 篇作品，先删除后再移除。",
			removeAccountConfirm: "将删除本机保存的 AppSecret 和这个号的草稿默认。微信草稿箱里的稿不会被撤回。",
			duplicateAppId: "这个 AppID 已经在列表里。",
			appIdLocked: "已有作品，AppID 已锁定。",
			hasWorks: "还有作品，不能移除这个号。",
			removeAccountNow: "确认移除",
			briefTitle: "这一篇要写什么",
			briefLead: "写清主题就能开始，其余留空也行。",
			briefRequired: "必填",
			briefTopicHint: "一句话就好，比如「第一次买洗碗机先量什么」",
			briefStartHint: "把选题交给助手，起草第一版",
			startInstruction: "请按上面的选题写第一版。",
			materialsAdd: "添加素材",
			materialsEmpty: "还没有素材。粘贴链接或正文，写稿时会带上。",
			workChars: "{n} 字",
			stepsLabel: "写稿进度",
			stepBrief: "选题",
			stepDraft: "起草",
			stepPolish: "定稿",
			stepDeliver: "写入草稿箱",
			assistant: "创作助手",
			assistantLead: "改哪一段、往哪个方向改，都可以直接说。",
			quickFirst: "先写第一版",
			quickTighten: "整体再收紧一点",
			quickVoice: "开头再口语一点",
			previewToggle: "手机预览",
			previewToggleHint: "375 宽，和草稿箱一致",
			viewSwitch: "稿件视图",
			draftGateTitle: "交付到草稿箱",
			draftGateHint: "核对封面和来源，再写进公众号后台。",
			briefTopic: "主题",
			briefRequirements: "要求",
			briefAudience: "受众",
			briefTone: "语气",
			briefLength: "篇幅",
			briefTopicRequired: "主题不能为空",
			briefTopicTooLong: "主题最多 {max} 字",
			briefSaveFailed: "选题没有保存",
			briefCollapse: "收起选题",
			briefEdit: "改选题",
			briefSave: "保存选题",
			briefStart: "开始写",
			briefContinue: "继续改",
			briefOnlyNextTurn: "改选题只影响下一轮，正文不会自动重写。",
			briefDefaults: "留空时：信息清楚、语气平实；普通读者；克制可信；1000–1500 字。",
			briefMoreOptions: "写作要求与受众（选填）",
			sheetEmptyTitle: "成稿将在这里排版呈现",
			sheetEmptyHint: "在上方填好选题并点击「开始写」，或直接向左侧助手说明想法。",
			coverDropTitle: "点击上传封面图",
			coverDropHint: "支持 JPG / PNG，2MB 以内",
			coverReplace: "更换封面",
			draftGateFold: "定稿后可配置封面、摘要并写入草稿箱",
			composerKeyHint: "Enter 发送 · Shift+Enter 换行",
			tonePlain: "克制可信",
			toneWarm: "温和亲切",
			toneSharp: "直接犀利",
			tonePlayful: "轻松有趣",
			lengthShort: "800–1000 字",
			lengthStandard: "1000–1500 字",
			lengthLong: "1500–2200 字"
		};
		const en = {
			panel: "Matrix Studio",
			emptyWorks: "No works yet",
			emptyWorksHint: "Choose New work to start one for this channel.",
			loading: "Loading works",
			noProfile: "No active profile, so works cannot be saved yet",
			untitled: "Untitled",
			newWork: "New work",
			workCreating: "Creating…",
			disabledDomain: "This domain only lists its future stations. A work cannot be created.",
			comingSoon: "Opens later",
			stages: "Stations",
			works: "Works",
			channels: "Channels",
			pages: "Pages",
			catalog: "Catalog",
			expand: "Expand ",
			collapse: "Collapse ",
			backToWorks: "Works",
			workStatus: "Status",
			statusFilter: "Filter by status",
			emptyStatus: "No work in this status",
			emptyStatusHint: "Choose the status card again to show every work of the channel.",
			configLead: "Config belongs to the channel and is not stored as a work’s state.",
			createLead: "The channel draft is on the left. Select a block, then say how to change it.",
			draft: "Draft",
			talk: "This work’s conversation",
			boundSession: "Session {id}",
			sessionMissing: "This work has no session yet",
			transcript: "Transcript",
			noBlocks: "This work has no blocks to select yet.",
			emptyCover: "Cover",
			noBlockSelected: "No block selected",
			clearSelection: "Clear",
			askBlock: "Tell it about the selected block",
			askPlaceholder: "Make this more conversational",
			sendTurn: "Revise this",
			acceptPatch: "Accept",
			rejectPatch: "Reject",
			stalePatch: "This replacement is stale and was not written.",
			turnUnavailable: "The host cannot submit a turn for this work yet, so the draft is unchanged.",
			turnFailed: "This turn did not finish, and the draft is unchanged.",
			stopTurn: "Stop generating",
			mirrorEmpty: "No conversation yet. Say how it should be written.",
			mirrorStreaming: "Generating…",
			talkReady: "Ready",
			mirrorStopped: "Stopped. What arrived stays, and nothing continues from it.",
			mirrorSessionLost: "This conversation is gone. Start a new one, or keep using this draft.",
			mirrorRebuild: "Start a new conversation",
			mirrorSourceUpdated: "The source changed; the new version was stored separately.",
			materialConfirmAsk: "This turn carries about {n} characters of material to the model. Confirm to send.",
			materialConfirmOk: "Confirm and send",
			materialConfirmNeeded: "Confirm the material for this turn first.",
			mirrorUnavailable: "This host has no session service, so edits do not call a model.",
			adoptVersion: "Adopt as v{n}",
			adoptHint: "This replaces the current body ({from} → {to}). Earlier versions stay available.",
			adoptFailed: "That version was not adopted.",
			versionCurrent: "v{n} current",
			versionPast: "v{n}",
			versionReading: "Reading v{n} · not the current version",
			previewSize: "Size",
			previewStandard: "Standard",
			previewSmall: "Small",
			previewLarge: "Large",
			previewBackground: "Background",
			previewWhite: "White",
			previewPaper: "Paper",
			previewDark: "Dark",
			previewHint: "Affects this preview only; the body is unchanged.",
			previewEmpty: "No body yet.",
			versionReadonly: "This version is read-only; the body has not been changed.",
			versionRestore: "Restore as current",
			versionCompare: "Compare",
			versionCompareOff: "End comparison",
			versionListFailed: "The version list could not be read.",
			versionRestoreFailed: "That version was not restored.",
			versionAdded: "Added",
			versionRemoved: "Removed",
			versionSame: "Unchanged",
			copyAsNew: "Copy as a new work",
			deliveredHint: "This article is already in the draft box. Copy it to revise; the original and its receipt stay as they are.",
			copyFailed: "The copy did not happen, and the original is unchanged.",
			versions: "Versions",
			materialsTitle: "Materials",
			materialsLead: "Drop a file, paste a cloud document link, or paste the body. A snapshot is kept, so a later edit to the link does not change this piece.",
			materialsCount: "{n}",
			materialLink: "Cloud document link",
			materialLinkPlaceholder: "Paste a Feishu, Tencent Docs, or Kingsoft link",
			materialAddLink: "Read this link",
			materialPaste: "Paste text",
			materialAddPaste: "Add this text",
			materialChars: "{n} characters",
			materialTruncated: "Excerpt",
			materialRemove: "Remove",
			materialAdding: "Fetching the material…",
			materialEstimate: "About {n} characters will be sent to the current model",
			materialNeedsConfirm: "The first send with materials asks once before going out.",
			materialAddFailed: "That material was not added.",
			materialRemoveFailed: "That material was not removed.",
			materialFailToolMissing: "That tool was not found. Local files and pasted text still work.",
			materialFailLoggedOut: "The tool is signed out. Sign in or authorize it first.",
			materialFailNotConnected: "That tool is not connected yet. Connect it on the Sources page.",
			materialFailNotAuthorized: "No access. Authorize again on the Sources page.",
			materialFailDenied: "No permission on that document, or it is not shared with this account.",
			materialFailUnsupportedFormat: "That file cannot be read. It may be unsupported or encrypted.",
			materialFailUnsupportedLink: "That link is not a readable document. Paste the body instead.",
			materialFailDriveRequired: "A Kingsoft document needs its drive first.",
			materialFailTooLarge: "There are too many or too large materials. Remove one first.",
			materialFailImageTooLarge: "That image is over the 2 MB limit. Compress it first.",
			materialFailImageUnsupported: "That image format is not supported.",
			materialFailOfficeUnavailable: "This host has no Office converter. Paste the body instead.",
			materialFailUnreadable: "That file cannot be read.",
			materialFailNetwork: "The network did not answer. Try again later.",
			materialFailFailed: "That material did not come back.",
			evidence: "Evidence",
			noEvidence: "This draft has no evidence yet.",
			unavailable: "This channel is unavailable, and no external request was made.",
			unavailableShort: "Not connected",
			corruptWork: "Cannot read work {id}",
			createFailed: "This work was not saved",
			editWork: "Edit",
			deleteWork: "Delete",
			saveEdit: "Save",
			cancelEdit: "Cancel",
			confirmDelete: "Confirm delete",
			workTitle: "Work title",
			renameFailed: "This work was not renamed",
			deleteFailed: "This work was not deleted",
			domainMedia: "Self-media",
			domainCommerce: "Commerce",
			domainOffice: "Office",
			domainStock: "Stocks",
			channelXhs: "Xiaohongshu",
			channelWx: "WeChat Official Account",
			pageConfig: "Config",
			pageCreate: "Create",
			pageSources: "Sources",
			sourcesLead: "These tools decide where materials can come from. Missing one still lets you write: local files and pasted text always work.",
			sourcesHint: "Install and authorize on the host plugin page; this page only reports state.",
			toolsCloudGroup: "Cloud documents",
			toolsLocalGroup: "This machine",
			toolsRecheck: "Check again",
			toolsChecking: "Checking…",
			toolsCheckFailed: "This check did not finish; the previous result is shown.",
			toolsCheckedAt: "Checked {time}",
			toolOffice: "Office documents",
			toolFeishu: "Feishu",
			toolTencent: "Tencent Docs",
			toolWps: "Kingsoft Docs",
			toolImage: "Images",
			toolReady: "Ready",
			toolNeedsAuth: "Needs sign-in",
			toolNotInstalled: "Not installed",
			toolUnavailable: "Unavailable",
			toolReadyHint: "Reads directly.",
			toolNeedsAuthHint: "The tool is here but the account is not authorized. Authorization opens a browser.",
			toolMissingHint: "This tool was not found. Local files and pasted text still work.",
			toolOfficeReady: "Word, Excel, PowerPoint, and PDF all read.",
			toolOfficeMissing: "No converter on this host. Installing the plugin does not change that; paste the body instead.",
			toolImageHint: "JPG / PNG / WebP, under 2 MB each.",
			toolWpsViaCli: "Through the command-line tool, installed.",
			toolWpsViaMcp: "Through the MCP service, token saved.",
			toolAuthorize: "Authorize",
			toolInstall: "Install",
			toolInstallCli: "Install the CLI",
			toolUseMcp: "Use an MCP token",
			toolOpenPluginsManual: "This host offers no shortcut; open its plugin page yourself.",
			officeEngineLabel: "Parser",
			officeEngineHost: "On this computer",
			officeEngineWps: "Kingsoft CLI",
			officeEngineTencent: "Tencent Cloud",
			officeWpsReady: "Signed in. A local file is uploaded to your Kingsoft drive and removed after parsing.",
			officeTencentReady: "Key saved. A local file is sent to Tencent Cloud for parsing.",
			officeWpsMissing: "The Kingsoft command-line tool is not installed. Install it, then check again.",
			officeWpsNoApp: "The Kingsoft app is not bound yet. Binding opens a browser.",
			officeWpsLoggedOut: "The Kingsoft tool is not signed in. Signing in opens a browser.",
			officeTencentNoSecret: "The Tencent Cloud key is not saved yet.",
			officeLogin: "Sign in",
			officeBind: "Bind the app",
			officeAuthWaiting: "Finish in the browser. This page updates on its own.",
			officeAuthFailed: "Authorization did not finish. Try again.",
			officeAuthExpired: "The code expired. Try again.",
			officeAuthDone: "Authorization finished.",
			officeOpenAuth: "Open the authorization page",
			officeAuthCode: "Code {code}",
			officeTencentId: "SecretId",
			officeTencentKey: "SecretKey",
			officeTencentRegion: "Region",
			officeTencentSave: "Save key",
			officeTencentSaved: "The key stays on this computer and is not written into a work.",
			officeTencentSaveFailed: "The key was not saved.",
			officeRegionGuangzhou: "Guangzhou",
			officeRegionBeijing: "Beijing",
			officeTencentLead: "Parses local Word, Excel, PowerPoint, and PDF files. One file, up to 6 MB.",
			pageBoard: "Data",
			statusDrafting: "Drafting",
			statusPending: "Needs confirmation",
			statusDelivered: "Delivered",
			statusReview: "Needs review",
			install: "Install",
			login: "Sign-in",
			installed: "Installed",
			notInstalled: "Not installed",
			loggedIn: "Signed in",
			loggedOut: "Signed out",
			nickname: "Name",
			installAction: "Install",
			installNeedsRuntime: "Install did not finish. Missing {runtime}.",
			loginAction: "Scan to sign in",
			logoutAction: "Log out",
			loginAgain: "Sign in again",
			loginTimeout: "Sign-in timed out. You can start again.",
			qrAlt: "Sign-in QR code",
			failureCaptcha: "A captcha or security check appeared, so this stopped.",
			failureLoggedOut: "Sign-in expired. Go back to Config to sign in.",
			openConfig: "Open Config",
			deliver: "Deliver",
			confirmSubmit: "Confirm submit",
			deliverNeedsClean: "Accept or reject the open edits before delivering.",
			publishReady: "Filled on the publish page. Nothing has been submitted.",
			publishAccount: "Account",
			publishBody: "Body",
			reviewStopped: "Submit was clicked without a success signal. This work needs review and will not be retried.",
			appId: "AppID",
			appSecret: "AppSecret",
			accountSection: "Account",
			credentialHint: "A blank pair keeps the saved credentials. Clear, then save, to remove the AppID and AppSecret.",
			credentialPair: "Enter the AppID and the AppSecret together. Replacing only the secret does not require the AppID.",
			wxConfigLead: "The account above owns the name, credentials, and draft defaults. The mini program below is one for the whole profile.",
			wxConfigEmpty: "No official account yet.",
			wxConfigEmptyHint: "The name, AppID, AppSecret, and draft defaults belong to an account. Credentials are entered when you add the account, not again on this page.",
			accountIdentityHint: "The secret was saved when this account was added. Only the last four characters are shown. Replace it to change the secret. Remove the account to drop it.",
			draftAccountHint: "Used only when writing this account’s draft box. These are not part of adding an account.",
			replaceSecret: "Replace secret",
			replaceAppId: "Replace AppID",
			secretKeep: "Leave this blank to keep the current secret.",
			addAccountHint: "Enter the AppID and AppSecret here. Draft defaults are filled on the config page after the account exists.",
			clearCredentials: "Clear",
			undoClear: "Undo clear",
			clearCredentialsPending: "Save will remove the stored AppID and AppSecret.",
			clearMiniPending: "Save will remove the stored mini program AppID and AppSecret.",
			fansOnlyNeedsComment: "Turn on comments first",
			saveCredentials: "Save",
			saveAccount: "Save account",
			saveMini: "Save mini program",
			appIdMasked: "AppID · {mask}",
			secretMasked: "AppSecret write-only · {mask}",
			probeOk: "Drafts can be written",
			probeCredentials: "The credentials are wrong. Check the AppID and AppSecret.",
			probePermission: "This account cannot write drafts.",
			probeWhitelist: "Check the IP whitelist in the WeChat admin.",
			probePlatform: "{detail}",
			probeNetwork: "The WeChat API could not be reached.",
			probeUnconfigured: "No AppID and AppSecret have been saved.",
			writeDraft: "Write to draft box",
			uploadCover: "Upload cover",
			coverChosen: "Cover selected",
			needCover: "Upload a cover first. The draft API is not called without one.",
			draftUnavailable: "The probe did not pass, so the draft box stays closed.",
			draftSaved: "Written to the draft box {id}",
			draftUnread: "The draft is in the box, and the layout has not been checked yet.",
			draftRecheck: "Check again",
			draftStyleChanged: "The draft was written, and some of the layout did not stay.",
			diffMissingBold: "Bold text was not kept",
			diffMissingItalic: "Italic text was not kept",
			diffMissingLink: "A link was not kept",
			diffMissingStyle: "A text style was not kept",
			diffMissingBlock: "A passage was not kept",
			diffTextChanged: "Some wording was changed",
			diffImageLost: "A picture was not kept",
			styleUnverified: "This account has not had its layout checked. You can still write, and the layout is checked again after writing.",
			styleVerify: "Check layout",
			styleVerified: "This account’s layout has been checked.",
			styleVerifyFailed: "The layout could not be checked this time.",
			linksPlain: "This account does not keep outside links. Preview and writing both show them as ordinary text.",
			draftFailed: "The draft was not written.",
			draftEmpty: "The title or body is empty, so nothing was written.",
			draftStop: "Writing stops at the draft box. Nothing is published.",
			authorLabel: "Author",
			digestLabel: "Summary",
			digestPlaceholder: "Leave blank to use the first 54 characters",
			contentSourceUrl: "Source link",
			openComment: "Open comments",
			fansOnlyComment: "Followers only",
			draftDefaults: "Draft box",
			miniProgram: "Mini program",
			miniHint: "One pair for the whole profile. It does not follow the official account. Used only by the data board. A blank pair keeps the saved secret.",
			mpAppId: "Mini program AppID",
			mpAppSecret: "Mini program AppSecret",
			mpSaved: "Mini program credentials are saved.",
			sourceUrlInvalid: "The source link has to start with http:// or https://.",
			sourceUrl: "Source link for this article",
			sourceUrlHint: "Leave this blank to use the link from Config.",
			draftVersion: "Current version v{n}",
			draftStaleVersion: "The body changed since you confirmed. Confirm once more to write it.",
			boardLead: "The last 7 days, through yesterday. Drafts have no read counts.",
			boardRefresh: "Refresh",
			boardOfficial: "Official account",
			boardMini: "Mini program",
			boardNewUser: "New followers",
			boardCancelUser: "Unfollows",
			boardNetUser: "Net",
			boardCumulate: "Total followers",
			boardDrafts: "Drafts on this machine",
			boardReadCount: "Reads",
			boardReadUser: "Readers",
			boardShare: "Shares",
			boardFav: "Saves",
			boardOri: "Source reads",
			boardNoArticles: "No article figures in this range.",
			boardSessions: "Opens",
			boardVisitPv: "Visits",
			boardVisitUv: "Visitors",
			boardVisitNew: "New visitors",
			boardStayUv: "Time per visitor (s)",
			boardStaySession: "Time per open (s)",
			boardDepth: "Visit depth",
			boardRetainNew: "New-visitor return",
			boardRetainActive: "Active-visitor return",
			boardPages: "Most visited pages yesterday",
			boardPagePath: "Path",
			boardPagePv: "Visits",
			boardPageUv: "Visitors",
			boardNoPages: "No page figures for yesterday.",
			boardMiniEmpty: "No mini program AppID and AppSecret have been saved.",
			boardOfficialEmpty: "No official account AppID and AppSecret have been saved.",
			boardRange: "{begin} to {end}",
			boardLoading: "Loading figures",
			boardFailed: "The figures were not loaded.",
			boardPermission: "This account cannot read data.",
			noSelection: "Select a work, or create one.",
			stageCommercePool: "Candidate pool",
			stageCommerceScreen: "First pass",
			stageCommerceComments: "Review analysis",
			stageCommerceDecision: "Product decision",
			stageCommerceListing: "Listing",
			stageCommerceImages: "Image plan",
			stageOfficeInbox: "Source inbox",
			stageOfficePoints: "Key points",
			stageOfficeDraft: "Draft",
			stageOfficeDeck: "Deck structure",
			stageOfficeExport: "Export",
			addAccount: "Add account",
			switchAccount: "Switch account",
			accountMenu: "Official accounts",
			accountName: "Name",
			thisAccountEmpty: "This account has no works yet",
			addAccountFirst: "Add an official account first. Works will belong to it.",
			removeAccount: "Remove account",
			removeAccountBlocked: "{count} works are still here. Delete them before removing the account.",
			removeAccountConfirm: "This deletes the saved AppSecret and this account’s draft defaults. Drafts already in WeChat stay there.",
			duplicateAppId: "This AppID is already in the list.",
			appIdLocked: "This account has works, so the AppID stays locked.",
			hasWorks: "This account still has works, so it cannot be removed.",
			removeAccountNow: "Remove it",
			briefTitle: "What this piece is about",
			briefLead: "A topic is enough to start. Everything else can stay blank.",
			briefRequired: "Required",
			briefTopicHint: "One line is enough, e.g. “what to measure before buying a dishwasher”.",
			briefStartHint: "Hand the topic to the assistant and draft the first version",
			startInstruction: "Write the first version from the topic above.",
			materialsAdd: "Add material",
			materialsEmpty: "No material yet. A link or pasted text will be sent with the draft.",
			workChars: "{n} characters",
			stepsLabel: "Writing progress",
			stepBrief: "Topic",
			stepDraft: "Draft",
			stepPolish: "Polish",
			stepDeliver: "Draft box",
			assistant: "Writing assistant",
			assistantLead: "Say which part to change, and in which direction.",
			quickFirst: "Draft the first version",
			quickTighten: "Tighten the whole piece",
			quickVoice: "Make the opening more conversational",
			previewToggle: "Phone preview",
			previewToggleHint: "375 wide, same as the draft box",
			viewSwitch: "Sheet view",
			draftGateTitle: "Deliver to the draft box",
			draftGateHint: "Check the cover and source before writing it to WeChat.",
			briefTopic: "Topic",
			briefRequirements: "Requirements",
			briefAudience: "Audience",
			briefTone: "Tone",
			briefLength: "Length",
			briefTopicRequired: "The topic cannot be empty.",
			briefTopicTooLong: "The topic is limited to {max} characters.",
			briefSaveFailed: "The topic card was not saved.",
			briefCollapse: "Collapse",
			briefEdit: "Edit",
			briefSave: "Save",
			briefStart: "Start writing",
			briefContinue: "Keep editing",
			briefOnlyNextTurn: "Changing the topic card affects the next round only; the draft is not rewritten.",
			briefDefaults: "When blank: plain and clear; general readers; calm and credible; 1000–1500 characters.",
			briefMoreOptions: "Requirements & audience (optional)",
			sheetEmptyTitle: "Your formatted draft will appear here",
			sheetEmptyHint: "Fill in a topic above and click Start writing, or chat with the assistant on the left.",
			coverDropTitle: "Upload cover image",
			coverDropHint: "JPG or PNG, up to 2 MB",
			coverReplace: "Replace cover",
			draftGateFold: "Cover, summary & draft box delivery (available after drafting)",
			composerKeyHint: "Enter to send · Shift+Enter for new line",
			tonePlain: "Calm and credible",
			toneWarm: "Warm",
			toneSharp: "Blunt",
			tonePlayful: "Light",
			lengthShort: "800–1000 characters",
			lengthStandard: "1000–1500 characters",
			lengthLong: "1500–2200 characters"
		};
		const NS = "dsh-matrix-studio";
		//#endregion
		//#region src/shell/mirror-port.ts
		function bindingOf(sessions, sessionId) {
			try {
				return sessions.binding?.(sessionId);
			} catch {
				return;
			}
		}
		/**
		* Build the port over a host session service. Returns undefined when the
		* service is absent, which is how the canvas knows to use its offline path.
		*/
		function createMirrorPort(sessions) {
			if (sessions === void 0) return void 0;
			return {
				exists(sessionId) {
					return bindingOf(sessions, sessionId) !== void 0;
				},
				window(sessionId) {
					const binding = bindingOf(sessions, sessionId);
					if (binding === void 0) return void 0;
					try {
						return binding.eventSource.getSnapshot();
					} catch {
						return;
					}
				},
				subscribe(sessionId, listener) {
					const binding = bindingOf(sessions, sessionId);
					if (binding === void 0) return () => void 0;
					try {
						const release = binding.eventSource.subscribe(listener);
						return typeof release === "function" ? release : () => void 0;
					} catch {
						return () => void 0;
					}
				},
				async prompt(sessionId, text, requestId) {
					const binding = bindingOf(sessions, sessionId);
					if (binding === void 0) throw new Error("dsh-matrix-studio: session is not bound");
					if ((await binding.session.prompt([{
						type: "text",
						text
					}], "queue", void 0, requestId)).ok !== true) throw new Error("dsh-matrix-studio: the turn was not accepted");
				},
				async cancel(sessionId) {
					const binding = bindingOf(sessions, sessionId);
					if (binding === void 0) return;
					await binding.session.cancel?.();
				},
				async loadOlder(sessionId) {
					const binding = bindingOf(sessions, sessionId);
					if (binding === void 0) return;
					await binding.session.loadOlder?.();
				},
				retain(sessionId) {
					const using = sessions.using;
					if (using === void 0) return () => void 0;
					let released = false;
					let release;
					using.call(sessions, sessionId, { source: "matrixStudio" }, () => new Promise((resolve) => {
						release = resolve;
					})).catch(() => void 0);
					return () => {
						if (released) return;
						released = true;
						release?.();
					};
				}
			};
		}
		/** A request id that is stable for one attempt and unique across retries. */
		function newRequestId() {
			return globalThis.crypto.randomUUID();
		}
		//#endregion
		//#region src/shared/office.ts
		/** Regions the Tencent parser accepts. Anything else is refused before a request. */
		const TENCENT_REGIONS = ["ap-guangzhou", "ap-beijing"];
		function isTencentRegion(value) {
			return TENCENT_REGIONS.includes(value);
		}
		//#endregion
		//#region src/shell/remote.ts
		function strictCodec(typeSymbol, parse) {
			return {
				mode: "strict",
				typeSymbol,
				create: () => ({ parse }),
				jsonSchema: { description: typeSymbol }
			};
		}
		const stringCodec = strictCodec("string", (value) => {
			if (typeof value !== "string") throw new Error("dsh-matrix-studio: remote argument must be a string");
			return value;
		});
		const identity = (typeSymbol) => strictCodec(typeSymbol, (value) => value);
		const patchCodec = strictCodec("dsh-matrix-studio#Patch", (value) => {
			if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("dsh-matrix-studio: patch must be an object");
			const raw = value;
			if (typeof raw.blockId !== "string" || raw.blockId.length === 0) throw new Error("dsh-matrix-studio: patch block is missing");
			if (typeof raw.baseRevision !== "number" || !Number.isInteger(raw.baseRevision) || raw.baseRevision < 1) throw new Error("dsh-matrix-studio: patch revision is missing");
			if (typeof raw.replacement !== "string") throw new Error("dsh-matrix-studio: patch text is missing");
			return {
				blockId: raw.blockId,
				baseRevision: raw.baseRevision,
				replacement: raw.replacement
			};
		});
		const selectionCodec = strictCodec("dsh-matrix-studio#Selection", (value) => {
			if (value === null) return null;
			if (value === void 0 || typeof value !== "object" || Array.isArray(value)) throw new Error("dsh-matrix-studio: selection must be an object");
			const raw = value;
			if (typeof raw.blockId !== "string" || raw.blockId.length === 0) throw new Error("dsh-matrix-studio: selection block is missing");
			if (typeof raw.quote !== "string") throw new Error("dsh-matrix-studio: selection quote is missing");
			if (typeof raw.revision !== "number" || !Number.isInteger(raw.revision) || raw.revision < 1) throw new Error("dsh-matrix-studio: selection revision is missing");
			return {
				blockId: raw.blockId,
				quote: raw.quote,
				revision: raw.revision
			};
		});
		const evidenceCodec = strictCodec("dsh-matrix-studio#Evidence", (value) => {
			if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("dsh-matrix-studio: evidence must be an object");
			const raw = value;
			if (typeof raw.id !== "string" || raw.id.length === 0) throw new Error("dsh-matrix-studio: evidence id is missing");
			if (typeof raw.source !== "string" || raw.source.length === 0) throw new Error("dsh-matrix-studio: evidence source is missing");
			if (typeof raw.capturedAt !== "string" || raw.capturedAt.length === 0) throw new Error("dsh-matrix-studio: evidence time is missing");
			if (typeof raw.excerpt !== "string") throw new Error("dsh-matrix-studio: evidence excerpt is missing");
			return {
				id: raw.id,
				source: raw.source,
				capturedAt: raw.capturedAt,
				excerpt: raw.excerpt
			};
		});
		/** A brief crosses the wire as plain JSON; the host re-validates every field. */
		const briefCodec = strictCodec("dsh-matrix-studio#BriefInput", (value) => {
			if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("dsh-matrix-studio: brief must be an object");
			const raw = value;
			if (typeof raw.topic !== "string") throw new Error("dsh-matrix-studio: brief topic is missing");
			const text = (key) => {
				const found = raw[key];
				if (found === void 0) return void 0;
				if (typeof found !== "string") throw new Error(`dsh-matrix-studio: brief ${key} must be a string`);
				return found;
			};
			return {
				topic: raw.topic,
				...text("requirements") === void 0 ? {} : { requirements: text("requirements") },
				...text("audience") === void 0 ? {} : { audience: text("audience") },
				...text("tone") === void 0 ? {} : { tone: text("tone") },
				...text("length") === void 0 ? {} : { length: text("length") }
			};
		});
		const tencentParserCodec = strictCodec("dsh-matrix-studio#TencentParserInput", (value) => {
			if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("dsh-matrix-studio: tencent parser input must be an object");
			const raw = value;
			if (typeof raw.secretId !== "string" || typeof raw.secretKey !== "string") throw new Error("dsh-matrix-studio: tencent parser secret is missing");
			if (typeof raw.region !== "string" || !isTencentRegion(raw.region)) throw new Error("dsh-matrix-studio: tencent parser region is invalid");
			return {
				secretId: raw.secretId,
				secretKey: raw.secretKey,
				region: raw.region
			};
		});
		const materialRequestCodec = strictCodec("dsh-matrix-studio#MaterialRequest", (value) => {
			if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("dsh-matrix-studio: material request must be an object");
			const raw = value;
			const kind = raw.kind;
			if (kind !== "local-text" && kind !== "local-doc" && kind !== "image" && kind !== "cloud-doc" && kind !== "pasted") throw new Error("dsh-matrix-studio: material kind is invalid");
			const text = (key) => {
				const found = raw[key];
				if (found === void 0) return void 0;
				if (typeof found !== "string") throw new Error(`dsh-matrix-studio: material ${key} must be a string`);
				return found;
			};
			return {
				kind,
				...text("path") === void 0 ? {} : { path: text("path") },
				...text("url") === void 0 ? {} : { url: text("url") },
				...text("text") === void 0 ? {} : { text: text("text") },
				...text("title") === void 0 ? {} : { title: text("title") }
			};
		});
		const numberCodec = strictCodec("number", (value) => {
			if (typeof value !== "number" || !Number.isInteger(value) || value < 1) throw new Error("dsh-matrix-studio: a version number must be a positive integer");
			return value;
		});
		const emptyCodec = strictCodec("string", (value) => {
			if (typeof value !== "string") throw new Error("dsh-matrix-studio: label must be a string");
			return value;
		});
		/** Mount this before reading `ctx.remote.studio`. Nothing else publishes the namespace. */
		const studioRemote = {
			package: "dsh-matrix-studio",
			descriptors: [
				{
					id: "dsh-matrix-studio#studio/listWorks",
					service: "studio",
					namespace: "studio",
					method: "listWorks",
					invocation: { kind: "direct" },
					parameters: [],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#WorkList")
				},
				{
					id: "dsh-matrix-studio#studio/createWork",
					service: "studio",
					namespace: "studio",
					method: "createWork",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "channel",
							wire: "channel",
							source: "json",
							codec: stringCodec
						},
						{
							name: "accountId",
							wire: "accountId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "sessionId",
							wire: "sessionId",
							source: "json",
							codec: stringCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#Work")
				},
				{
					id: "dsh-matrix-studio#studio/ensureSession",
					service: "studio",
					namespace: "studio",
					method: "ensureSession",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "sessionId",
						wire: "sessionId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#Work")
				},
				{
					id: "dsh-matrix-studio#studio/addEvidence",
					service: "studio",
					namespace: "studio",
					method: "addEvidence",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "evidence",
						wire: "evidence",
						source: "json",
						codec: evidenceCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#Work")
				},
				{
					id: "dsh-matrix-studio#studio/saveBrief",
					service: "studio",
					namespace: "studio",
					method: "saveBrief",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "brief",
						wire: "brief",
						source: "json",
						codec: briefCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#Work")
				},
				{
					id: "dsh-matrix-studio#studio/adoptVersion",
					service: "studio",
					namespace: "studio",
					method: "adoptVersion",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "markdown",
							wire: "markdown",
							source: "json",
							codec: stringCodec
						},
						{
							name: "label",
							wire: "label",
							source: "json",
							codec: emptyCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#AdoptOutcome")
				},
				{
					id: "dsh-matrix-studio#studio/listVersions",
					service: "studio",
					namespace: "studio",
					method: "listVersions",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#VersionSummaryList")
				},
				{
					id: "dsh-matrix-studio#studio/getVersion",
					service: "studio",
					namespace: "studio",
					method: "getVersion",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "n",
						wire: "n",
						source: "json",
						codec: numberCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#VersionView")
				},
				{
					id: "dsh-matrix-studio#studio/copyWork",
					service: "studio",
					namespace: "studio",
					method: "copyWork",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "sessionId",
						wire: "sessionId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#Work")
				},
				{
					id: "dsh-matrix-studio#studio/cachedToolStatus",
					service: "studio",
					namespace: "studio",
					method: "cachedToolStatus",
					invocation: { kind: "direct" },
					parameters: [],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#ToolStatusReportOrNone")
				},
				{
					id: "dsh-matrix-studio#studio/restoreVersion",
					service: "studio",
					namespace: "studio",
					method: "restoreVersion",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "n",
						wire: "n",
						source: "json",
						codec: numberCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#AdoptOutcome")
				},
				{
					id: "dsh-matrix-studio#studio/addMaterial",
					service: "studio",
					namespace: "studio",
					method: "addMaterial",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "request",
						wire: "request",
						source: "json",
						codec: materialRequestCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#MaterialOutcome")
				},
				{
					id: "dsh-matrix-studio#studio/removeMaterial",
					service: "studio",
					namespace: "studio",
					method: "removeMaterial",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "materialId",
						wire: "materialId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#Work")
				},
				{
					id: "dsh-matrix-studio#studio/resolveLink",
					service: "studio",
					namespace: "studio",
					method: "resolveLink",
					invocation: { kind: "direct" },
					parameters: [{
						name: "url",
						wire: "url",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#LinkResolution")
				},
				{
					id: "dsh-matrix-studio#studio/listMaterials",
					service: "studio",
					namespace: "studio",
					method: "listMaterials",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#MaterialSnapshotList")
				},
				{
					id: "dsh-matrix-studio#studio/toolStatus",
					service: "studio",
					namespace: "studio",
					method: "toolStatus",
					invocation: { kind: "direct" },
					parameters: [],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#ToolStatusReport")
				},
				{
					id: "dsh-matrix-studio#studio/styleCertificate",
					service: "studio",
					namespace: "studio",
					method: "styleCertificate",
					invocation: { kind: "direct" },
					parameters: [{
						name: "accountId",
						wire: "accountId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#StyleCertificateOrNone")
				},
				{
					id: "dsh-matrix-studio#studio/verifyStyle",
					service: "studio",
					namespace: "studio",
					method: "verifyStyle",
					invocation: { kind: "direct" },
					parameters: [{
						name: "accountId",
						wire: "accountId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#StyleProbeResult")
				},
				{
					id: "dsh-matrix-studio#studio/officeSettings",
					service: "studio",
					namespace: "studio",
					method: "officeSettings",
					invocation: { kind: "direct" },
					parameters: [],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#OfficeSettings")
				},
				{
					id: "dsh-matrix-studio#studio/setOfficeEngine",
					service: "studio",
					namespace: "studio",
					method: "setOfficeEngine",
					invocation: { kind: "direct" },
					parameters: [{
						name: "engine",
						wire: "engine",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#OfficeSettings")
				},
				{
					id: "dsh-matrix-studio#studio/saveTencentParser",
					service: "studio",
					namespace: "studio",
					method: "saveTencentParser",
					invocation: { kind: "direct" },
					parameters: [{
						name: "input",
						wire: "input",
						source: "json",
						codec: tencentParserCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#OfficeSettings")
				},
				{
					id: "dsh-matrix-studio#studio/beginWpsAuth",
					service: "studio",
					namespace: "studio",
					method: "beginWpsAuth",
					invocation: { kind: "direct" },
					parameters: [{
						name: "action",
						wire: "action",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#WpsAuthView")
				},
				{
					id: "dsh-matrix-studio#studio/wpsAuthState",
					service: "studio",
					namespace: "studio",
					method: "wpsAuthState",
					invocation: { kind: "direct" },
					parameters: [],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#WpsAuthView")
				},
				{
					id: "dsh-matrix-studio#studio/renameWork",
					service: "studio",
					namespace: "studio",
					method: "renameWork",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "title",
						wire: "title",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#Work")
				},
				{
					id: "dsh-matrix-studio#studio/deleteWork",
					service: "studio",
					namespace: "studio",
					method: "deleteWork",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: stringCodec
				},
				{
					id: "dsh-matrix-studio#studio/acceptPatch",
					service: "studio",
					namespace: "studio",
					method: "acceptPatch",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "patch",
						wire: "patch",
						source: "json",
						codec: patchCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#AcceptOutcome")
				},
				{
					id: "dsh-matrix-studio#studio/completeTurn",
					service: "studio",
					namespace: "studio",
					method: "completeTurn",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "text",
							wire: "text",
							source: "json",
							codec: stringCodec
						},
						{
							name: "selection",
							wire: "selection",
							source: "json",
							codec: selectionCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#TurnResult")
				},
				{
					id: "dsh-matrix-studio#studio/interpretTurn",
					service: "studio",
					namespace: "studio",
					method: "interpretTurn",
					invocation: { kind: "direct" },
					parameters: [{
						name: "payload",
						wire: "payload",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#TurnResult")
				},
				{
					id: "dsh-matrix-studio#studio/callAdapter",
					service: "studio",
					namespace: "studio",
					method: "callAdapter",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "channel",
							wire: "channel",
							source: "json",
							codec: stringCodec
						},
						{
							name: "method",
							wire: "method",
							source: "json",
							codec: stringCodec
						},
						{
							name: "input",
							wire: "input",
							source: "json",
							codec: stringCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#AdapterOutcome")
				}
			]
		};
		//#endregion
		//#region src/shared/domain.ts
		const PAGES = ["config", "create"];
		/**
		* 公众号 has a data board and a sources page; other channels stay on config and create.
		* `sources` was added with the creation pipeline: it lists the material tools and
		* belongs to the channel, not to one account or one work.
		*/
		function pagesFor(channel) {
			if (channel === "wx") return [
				"config",
				"create",
				"sources",
				"board"
			];
			return PAGES;
		}
		/** Registry order. The shell chooses which of these entries the catalog draws. */
		const domains = [
			{
				id: "media",
				enabled: true,
				stages: [],
				channels: ["wx", "xhs"]
			},
			{
				id: "commerce",
				enabled: false,
				stages: [
					"stageCommercePool",
					"stageCommerceScreen",
					"stageCommerceComments",
					"stageCommerceDecision",
					"stageCommerceListing",
					"stageCommerceImages"
				],
				channels: []
			},
			{
				id: "office",
				enabled: false,
				stages: [
					"stageOfficeInbox",
					"stageOfficePoints",
					"stageOfficeDraft",
					"stageOfficeDeck",
					"stageOfficeExport"
				],
				channels: []
			},
			{
				id: "stock",
				enabled: false,
				stages: [],
				channels: []
			}
		];
		//#endregion
		//#region src/shared/inline-runs.ts
		/** An http(s) URL with a host. Anything else stays ordinary text. */
		function isHttpUrl(value) {
			try {
				const url = new URL(value);
				return (url.protocol === "http:" || url.protocol === "https:") && url.host.length > 0;
			} catch {
				return false;
			}
		}
		//#endregion
		//#region src/shared/work.ts
		const WORK_STATUSES = [
			"创作中",
			"待确认",
			"已交付",
			"待复核"
		];
		/** Field limits for a work's brief. Only the topic is required. */
		const BRIEF_LIMITS = {
			topic: 200,
			requirements: 2e3,
			audience: 80,
			tone: 80,
			length: 40
		};
		/** Count characters the way a reader counts them, not UTF-16 units. */
		function charCountOf(value) {
			return [...value].length;
		}
		//#endregion
		//#region src/shared/style-fingerprint.ts
		/** Properties the serializer is allowed to emit. */
		const STYLE_PROPERTIES = /* @__PURE__ */ new Set([
			"font-size",
			"line-height",
			"color",
			"font-weight",
			"margin",
			"padding",
			"border-left",
			"text-align",
			"max-width",
			"height",
			"display"
		]);
		//#endregion
		//#region src/shared/article.ts
		/** Field limits the official draft box enforces. */
		const ARTICLE_LIMITS = {
			title: 64,
			digest: 120,
			author: 16,
			/** Characters taken from the first paragraph when no digest block exists. */
			digestFromBody: 54
		};
		/** Reading defaults that match the phone preview's "standard" setting. */
		const DEFAULT_ARTICLE_THEME = {
			body: "font-size:17px;line-height:1.75;margin:0 0 1.2em;color:#333;",
			heading: "font-size:20px;line-height:1.4;font-weight:600;margin:1.6em 0 .6em;color:#111;",
			quote: "margin:0 0 1.2em;padding:2px 0 2px 12px;border-left:3px solid #ddd;color:#666;font-size:16px;",
			list: "margin:0 0 .6em;padding:0 0 0 1.4em;font-size:17px;line-height:1.75;color:#333;",
			image: "max-width:100%;height:auto;display:block;margin:1.2em auto;",
			caption: "text-align:center;font-size:13px;color:#888;margin:.4em 0 1.2em;"
		};
		/** Escape every character that could end a text node or an attribute. */
		function escapeHtml(value) {
			return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;");
		}
		/** Count characters the way a reader counts them, not UTF-16 units. */
		function charCount(value) {
			return [...value].length;
		}
		/** Slice by reader-visible character, never splitting a surrogate pair. */
		function sliceChars(value, max) {
			const chars = [...value];
			return chars.length <= max ? value : chars.slice(0, max).join("");
		}
		function firstOf(blocks, kind) {
			const found = blocks.find((block) => block.kind === kind);
			return found === void 0 ? "" : found.text.trim();
		}
		function paragraphs(blocks) {
			return blocks.filter((block) => block.kind === "paragraph").map((block) => block.text.trim()).filter((text) => text.length > 0);
		}
		/**
		* Title from the title block, else the work's own title when the caller passed
		* one through a title block only. Truncation is reported, not silent.
		*/
		function resolveTitle(blocks, warnings) {
			const raw = firstOf(blocks, "title");
			if (charCount(raw) <= ARTICLE_LIMITS.title) return raw;
			warnings.push("title-too-long");
			return sliceChars(raw, ARTICLE_LIMITS.title);
		}
		/**
		* Explicit digest wins, then the override, then the first paragraph's opening.
		* The result never exceeds the official limit.
		*/
		function resolveDigest(blocks, override, themeParagraphs, warnings) {
			const explicit = firstOf(blocks, "digest");
			const text = explicit.length > 0 ? explicit : (override ?? "").trim().length > 0 ? (override ?? "").trim() : sliceChars(themeParagraphs[0] ?? "", ARTICLE_LIMITS.digestFromBody);
			if (charCount(text) <= ARTICLE_LIMITS.digest) return text;
			warnings.push("digest-truncated");
			return sliceChars(text, ARTICLE_LIMITS.digest);
		}
		/**
		* A list block carries one item per line. Ordered lists keep their numbers;
		* the official editor loses <ul>/<ol>, so every item is a padded section with a
		* hanging indent and the original marker as text.
		*/
		/** Keep allowlisted declarations. A token with no colon is returned unchanged. */
		function styleWithinTable(style) {
			if (!style.includes(":")) return style;
			const parts = [];
			for (const part of style.split(";")) {
				const split = part.indexOf(":");
				if (split < 0) continue;
				const property = part.slice(0, split).trim().toLowerCase();
				const value = part.slice(split + 1).trim();
				if (property.length === 0 || value.length === 0 || !STYLE_PROPERTIES.has(property)) continue;
				parts.push(`${property}:${value}`);
			}
			return parts.length === 0 ? "" : `${parts.join(";")};`;
		}
		function renderRuns(text, runs, linksKept) {
			if (runs === void 0 || runs.length === 0) return escapeHtml(text);
			return runs.map((run) => {
				const body = escapeHtml(run.text);
				if (run.kind === "strong") return `<strong>${body}</strong>`;
				if (run.kind === "em") return `<em>${body}</em>`;
				if (run.kind === "link" && linksKept && isHttpUrl(run.href)) return `<a href="${escapeHtml(run.href)}">${body}</a>`;
				return body;
			}).join("");
		}
		function serializeList(text, theme) {
			const lines = text.split("\n").map((line) => line.trim()).filter((line) => line.length > 0);
			if (lines.length === 0) return "";
			return lines.map((line) => {
				const ordered = /^\d+[.)、]\s*/.exec(line);
				const bulleted = /^[-*·•]\s*/.exec(line);
				const marker = ordered !== null ? ordered[0].trim() : bulleted !== null ? "•" : "•";
				const body = ordered !== null ? line.slice(ordered[0].length) : bulleted !== null ? line.slice(bulleted[0].length) : line;
				return `<section style="${styleWithinTable(theme.list)}">${escapeHtml(marker)} ${escapeHtml(body.trim())}</section>`;
			}).join("");
		}
		function serializeImage(block, theme, resolve, allowRefFallback, warnings) {
			const url = resolve?.(block) ?? (allowRefFallback ? block.ref : void 0);
			const caption = block.text.trim();
			if (url === void 0 || url.length === 0) {
				warnings.push("image-missing-url");
				return caption.length > 0 ? `<p style="${styleWithinTable(theme.caption)}">${escapeHtml(caption)}</p>` : "";
			}
			const figure = `<img src="${escapeHtml(url)}" style="${styleWithinTable(theme.image)}" alt="${escapeHtml(caption)}">`;
			return caption.length > 0 ? `<figure style="margin:0">${figure}<figcaption style="${styleWithinTable(theme.caption)}">${escapeHtml(caption)}</figcaption></figure>` : `<figure style="margin:0">${figure}</figure>`;
		}
		/**
		* Serialize a work's blocks into the official draft body.
		* Cover, source, and digest are fields on the draft request, not body content.
		*/
		function serializeArticle(input) {
			const theme = input.theme ?? DEFAULT_ARTICLE_THEME;
			const linksKept = input.linksKept !== false;
			const warnings = [];
			const body = paragraphs(input.blocks);
			const title = resolveTitle(input.blocks, warnings);
			const digest = resolveDigest(input.blocks, input.digest, body, warnings);
			const parts = [];
			for (const block of input.blocks) {
				const text = block.text.trim();
				switch (block.kind) {
					case "cover":
					case "source":
					case "digest": break;
					case "title": break;
					case "heading":
						if (text.length > 0) parts.push(`<h2 style="${styleWithinTable(theme.heading)}">${renderRuns(text, block.runs, linksKept)}</h2>`);
						break;
					case "quote":
						if (text.length > 0) parts.push(`<blockquote style="${styleWithinTable(theme.quote)}">${renderRuns(text, block.runs, linksKept)}</blockquote>`);
						break;
					case "list":
						parts.push(block.runs === void 0 ? serializeList(block.text, theme) : `<section style="${styleWithinTable(theme.list)}">${renderRuns(block.text, block.runs, linksKept)}</section>`);
						break;
					case "image":
						parts.push(serializeImage(block, theme, input.imageUrl, input.allowRefFallback === true, warnings));
						break;
					default:
						if (text.length > 0) parts.push(`<p style="${styleWithinTable(theme.body)}">${renderRuns(text, block.runs, linksKept)}</p>`);
						break;
				}
			}
			const html = parts.filter((part) => part.length > 0).join("");
			if (body.length === 0 && !input.blocks.some((block) => [
				"heading",
				"quote",
				"list",
				"image"
			].includes(block.kind) && block.text.trim().length > 0)) warnings.push("empty-body");
			return {
				title,
				digest,
				html,
				warnings
			};
		}
		const FIELD_TAG = {
			body: "p",
			heading: "h2",
			quote: "blockquote",
			list: "section",
			image: "img",
			caption: "figcaption"
		};
		function certificateCurrent(certificate, now = Date.now()) {
			if (certificate === void 0) return false;
			const at = Date.parse(certificate.probedAt);
			return Number.isFinite(at) && now >= at && now - at <= 2592e6;
		}
		/**
		* Keep a declaration only when this account's certificate still has it.
		* No certificate, or an expired one, leaves the full theme and keeps links.
		*/
		function themeForCertificate(theme, certificate, now = Date.now()) {
			if (!certificateCurrent(certificate, now) || certificate === void 0) return {
				theme,
				linksKept: true,
				verified: false
			};
			const kept = new Set(certificate.kept.map((fact) => `${fact.tag}:${fact.property}`));
			const next = { ...theme };
			for (const field of Object.keys(FIELD_TAG)) {
				const tag = FIELD_TAG[field];
				next[field] = styleWithinTable(theme[field]).split(";").filter((part) => {
					const property = part.slice(0, part.indexOf(":")).trim();
					return property.length > 0 && kept.has(`${tag}:${property}`);
				}).join(";");
				if (next[field].length > 0 && !next[field].endsWith(";")) next[field] = `${next[field]};`;
			}
			return {
				theme: next,
				linksKept: certificate.linksKept,
				verified: true
			};
		}
		//#endregion
		//#region src/shared/markdown-blocks.ts
		/** Compare two versions by body text, keeping order. */
		function diffBlocks(before, after) {
			const beforeLines = before.filter((block) => block.kind !== "title").map((block) => block.text.trim());
			const remaining = [...after.filter((block) => block.kind !== "title").map((block) => block.text.trim())];
			const out = [];
			for (const text of beforeLines) {
				const at = remaining.indexOf(text);
				if (at >= 0) {
					remaining.splice(at, 1);
					out.push({
						kind: "same",
						text
					});
				} else out.push({
					kind: "removed",
					text
				});
			}
			for (const text of remaining) out.push({
				kind: "added",
				text
			});
			return out;
		}
		//#endregion
		//#region src/shared/material.ts
		/** Default budget for materials in one prompt. */
		const MATERIAL_BUDGET_CHARS = 6e4;
		/**
		* Trim materials to fit the prompt budget.
		*
		* Order is newest first, and each material contributes its outline before any
		* body, so a trimmed prompt still shows the shape of the source. The result
		* says which ones were trimmed; it never drops a material without saying so.
		*/
		function budgetMaterials(materials, budget = MATERIAL_BUDGET_CHARS) {
			const excerpts = [];
			const trimmed = [];
			let used = 0;
			for (const material of materials) {
				if (used >= budget) {
					excerpts.push({
						id: material.id,
						title: material.title,
						text: "",
						partial: true
					});
					trimmed.push(material.id);
					continue;
				}
				const room = budget - used;
				const text = material.markdown;
				if (text.length <= room) {
					excerpts.push({
						id: material.id,
						title: material.title,
						text,
						partial: false
					});
					used += text.length;
					continue;
				}
				const outline = material.outline.filter((line) => line.trim().length > 0).join("\n");
				const head = outline.length > 0 ? `${outline}\n\n` : "";
				const rest = Math.max(0, room - head.length);
				const slice = rest > 0 ? text.slice(0, rest) : "";
				excerpts.push({
					id: material.id,
					title: material.title,
					text: `${head}${slice}`.trim(),
					partial: true
				});
				used += Math.min(room, text.length);
				trimmed.push(material.id);
			}
			return {
				excerpts,
				usedChars: used,
				trimmed
			};
		}
		/** Rough character count a user sees before sending. */
		function estimatePromptChars(excerpts) {
			return excerpts.reduce((sum, item) => sum + [...item.text].length, 0);
		}
		//#endregion
		//#region src/shell/board.tsx
		/**
		* Data board. Figures come from the WeChat adapter.
		* The page does not publish, and it does not show payment.
		*/
		function boardInput(accountId, refresh) {
			const body = {};
			if (accountId !== void 0) body.accountId = accountId;
			if (refresh) body.refresh = true;
			return Object.keys(body).length === 0 ? "" : JSON.stringify(body);
		}
		function BoardPage({ t, api, accountId, accountLabel }) {
			const [report, setReport] = (0, react.useState)(void 0);
			const [failed, setFailed] = (0, react.useState)(false);
			const [busy, setBusy] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				let cancel = false;
				setBusy(true);
				api.callAdapter("wx", "board", boardInput(accountId, false)).then((result) => {
					if (cancel) return;
					setBusy(false);
					if (result.board === void 0) {
						setFailed(true);
						return;
					}
					setFailed(false);
					setReport(result.board);
				}, () => {
					if (!cancel) {
						setBusy(false);
						setFailed(true);
					}
				});
				return () => {
					cancel = true;
				};
			}, [api, accountId]);
			async function refresh() {
				if (busy) return;
				setBusy(true);
				setFailed(false);
				try {
					const result = await api.callAdapter("wx", "board", boardInput(accountId, true));
					if (result.board === void 0) {
						setFailed(true);
						return;
					}
					setReport(result.board);
				} catch {
					setFailed(true);
				} finally {
					setBusy(false);
				}
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-page",
				"data-page": "board",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-page-tools",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-lead",
							children: t("boardLead")
						}), report !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							"data-board-range": "",
							children: t("boardRange", {
								begin: report.begin,
								end: report.end
							})
						}) : null] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							"data-action": "refresh-board",
							disabled: busy,
							onClick: () => {
								refresh();
							},
							children: t("boardRefresh")
						})]
					}),
					busy && report === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("boardLoading")
					}) : null,
					failed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("boardFailed") })
					}) : null,
					report !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OfficialBoard, {
						t,
						slice: report.official,
						accountLabel
					}) : null,
					report !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MiniBoard, {
						t,
						slice: report.mini
					}) : null
				]
			});
		}
		function OfficialBoard({ t, slice, accountLabel }) {
			const net = slice.newUser - slice.cancelUser;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-section",
				"data-board": "official",
				"data-board-status": slice.status,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						"data-account-label": accountLabel,
						children: accountLabel ?? t("boardOfficial")
					}),
					slice.status !== "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: sliceReason(t, slice.reason, slice.detail, "boardOfficialEmpty")
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-stats",
						children: [
							slice.status === "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
								label: t("boardNewUser"),
								value: String(slice.newUser),
								metric: "new-user"
							}) : null,
							slice.status === "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
								label: t("boardCancelUser"),
								value: String(slice.cancelUser),
								metric: "cancel-user"
							}) : null,
							slice.status === "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
								label: t("boardNetUser"),
								value: String(net),
								metric: "net-user"
							}) : null,
							slice.status === "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
								label: t("boardCumulate"),
								value: String(slice.cumulateUser),
								metric: "cumulate-user"
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
								label: t("boardDrafts"),
								value: String(slice.draftCount),
								metric: "draft-count"
							})
						]
					}),
					slice.draftIds.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						"data-draft-ids": "",
						children: slice.draftIds.join(" ")
					}) : null,
					slice.status === "ok" && slice.articles.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
						className: "dsh-matrix-studio-table",
						"data-board-articles": "",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardOfficial") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardReadCount") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardReadUser") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardOri") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardShare") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardFav") })
						] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: slice.articles.map((article) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", {
							"data-article-title": article.title,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: article.title }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: article.readCount }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: article.readUser }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: article.oriReadCount }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: article.shareCount }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: article.favCount })
							]
						}, article.title)) })]
					}) : null,
					slice.status === "ok" && slice.articles.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("boardNoArticles")
					}) : null
				]
			});
		}
		function MiniBoard({ t, slice }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-section",
				"data-board": "mini",
				"data-board-status": slice.status,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("boardMini") }),
					slice.status !== "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: sliceReason(t, slice.reason, slice.detail, "boardMiniEmpty")
					}) : null,
					slice.status === "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-matrix-studio-stats",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardSessions"),
									value: String(slice.sessionCount),
									metric: "sessions"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardVisitPv"),
									value: String(slice.visitPv),
									metric: "visit-pv"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardVisitUv"),
									value: String(slice.visitUv),
									metric: "visit-uv"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardVisitNew"),
									value: String(slice.visitUvNew),
									metric: "visit-new"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardStayUv"),
									value: slice.stayTimeUv.toFixed(1),
									metric: "stay-uv"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardStaySession"),
									value: slice.stayTimeSession.toFixed(1),
									metric: "stay-session"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardDepth"),
									value: slice.visitDepth.toFixed(1),
									metric: "depth"
								}),
								slice.retainNew !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardRetainNew"),
									value: `${slice.retainNew}%`,
									metric: "retain-new"
								}) : null,
								slice.retainActive !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Metric, {
									label: t("boardRetainActive"),
									value: `${slice.retainActive}%`,
									metric: "retain-active"
								}) : null
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("boardPages") }),
						slice.pages.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
							className: "dsh-matrix-studio-table",
							"data-board-pages": "",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardPagePath") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardPagePv") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("boardPageUv") })
							] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: slice.pages.map((page) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", {
								"data-page-path": page.path,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: page.path }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: page.pv }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: page.uv })
								]
							}, page.path)) })]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							children: t("boardNoPages")
						})
					] }) : null
				]
			});
		}
		function Metric({ label, value, metric }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
				className: "dsh-matrix-studio-stat",
				"data-metric": metric,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("header", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: value })]
			});
		}
		function sliceReason(t, reason, detail, emptyKey) {
			switch (reason) {
				case "unconfigured": return t(emptyKey);
				case "credentials": return t("probeCredentials");
				case "permission": return t("boardPermission");
				case "whitelist": return t("probeWhitelist");
				case "network": return t("probeNetwork");
				case "platform": return t("probePlatform", { detail: detail ?? "" });
				default: return t("boardFailed");
			}
		}
		//#endregion
		//#region src/shell/glyphs.tsx
		/** Filled domain marks. Lower layers use the same hue at a lower opacity. */
		const FILLED = {
			media: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 2.15 3.15 6.85 12 11.55 20.85 6.85 12 2.15Z" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					opacity: "0.62",
					d: "M3.15 10.35 12 15.05 20.85 10.35v2.15L12 17.2 3.15 12.5Z"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					opacity: "0.36",
					d: "M3.15 15.05 12 19.75 20.85 15.05v2.15L12 21.9 3.15 17.2Z"
				})
			] }),
			stock: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					opacity: "0.4",
					d: "M4.15 4.3h1.6V18.2h14.2v1.6H4.15Z"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					opacity: "0.28",
					d: "M7.3 17.5 10.7 12.6 13.4 14.7 19.1 8.3v9.2H7.3Z"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "2.05",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					d: "M7.3 17.2 10.7 12.6 13.4 14.7 19.1 8.3"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "19.1",
					cy: "8.3",
					r: "1.5"
				})
			] }),
			office: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				fillRule: "evenodd",
				d: "M4.15 8.15A1.85 1.85 0 0 1 6 6.3h12a1.85 1.85 0 0 1 1.85 1.85v10.15A1.85 1.85 0 0 1 18 20.15H6a1.85 1.85 0 0 1-1.85-1.85V8.15Zm.15 4.15h15.4v1.7H4.3v-1.7Z"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.75",
				strokeLinecap: "round",
				d: "M9.15 6.5V5.25A1.55 1.55 0 0 1 10.7 3.7h2.6a1.55 1.55 0 0 1 1.55 1.55V6.5"
			})] }),
			commerce: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M7.15 8.45h9.7l.85 10.35a1.65 1.65 0 0 1-1.64 1.78H7.94a1.65 1.65 0 0 1-1.64-1.78l.85-10.35Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.75",
				strokeLinecap: "round",
				d: "M9.35 8.45V6.55a2.65 2.65 0 0 1 5.3 0v1.9"
			})] })
		};
		const PATH = {
			xhs: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6 4.5h9.5A2.5 2.5 0 0 1 18 7v12.5H8.5A2.5 2.5 0 0 0 6 22V4.5z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6 19.5A2.5 2.5 0 0 1 8.5 17H18" })] }),
			wx: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.2 17.6 4 20.2l.7-3.2A7.2 7.2 0 1 1 12.2 19a7.4 7.4 0 0 1-6-1.4z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 11.2h.01M13.2 11.2h.01" })] }),
			config: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 7h3" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M13 7h7" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "9",
					cy: "7",
					r: "2.15"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 12h8" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M18 12h2" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "15",
					cy: "12",
					r: "2.15"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 17h2" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 17h8" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "8",
					cy: "17",
					r: "2.15"
				})
			] }),
			create: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 20h4l10.2-10.2a1.8 1.8 0 0 0-2.5-2.6L5.5 17.4 4 20z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m13.2 6.8 2.6 2.6" })] }),
			board: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 19.5h16" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M7 16.5V10" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 16.5V6" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M17 16.5v-4" })
			] }),
			plus: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 5v14" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 12h14" })] }),
			search: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "11",
				cy: "11",
				r: "6.25"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m16 16 4 4" })] }),
			pin: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 4.5h8l-1 5.2 2.2 2.3H6.8L9 9.7 8 4.5z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 12v7.5" })] }),
			check: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "12",
				cy: "12",
				r: "8.25"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m8.2 12.2 2.6 2.6 5-5.2" })] }),
			alert: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "8.25"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 8v4.5" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 16.2h.01" })
			] }),
			file: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M7 3.5h6.8L19 8.8V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7.5 3.5H7z" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M13.5 3.8V9H18.7" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 13h6.5" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 16.5h4.5" })
			] }),
			plug: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.5 7.5v4" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M15.5 7.5v4" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M7 11.5h10v1.8a5 5 0 0 1-10 0v-1.8z" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 18.3V21" })
			] }),
			phone: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "6.8",
					y: "3.2",
					width: "10.4",
					height: "17.6",
					rx: "2.2"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.4 6.1h3.2" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M11 17.6h2" })
			] }),
			user: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "12",
				cy: "8.2",
				r: "3.1"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5.6 19.4a6.4 6.4 0 0 1 12.8 0" })] }),
			chevron: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m6.5 9.5 5.5 5.5 5.5-5.5" }),
			image: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "3.5",
					y: "4.5",
					width: "17",
					height: "15",
					rx: "2.5"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "9",
					cy: "9.5",
					r: "1.5"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m5.5 17 4.2-4.2a1.2 1.2 0 0 1 1.7 0l2.1 2.1 2.2-2.2a1.2 1.2 0 0 1 1.7 0L20.5 16" })
			] }),
			sparkles: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3.5 13.7 8.3 18.5 10l-4.8 1.7L12 16.5l-1.7-4.8L5.5 10l4.8-1.7L12 3.5Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M18.5 15.5 19.3 17.7 21.5 18.5l-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" })] })
		};
		function Glyph({ name, size = 15 }) {
			const painted = FILLED[name];
			if (painted) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				className: "dsh-matrix-studio-glyph",
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "currentColor",
				"aria-hidden": "true",
				children: painted
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				className: "dsh-matrix-studio-glyph",
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.75",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: PATH[name]
			});
		}
		//#endregion
		//#region src/shell/brief.tsx
		/**
		* The topic card and the text it puts in front of a model turn.
		* Assembling the brief prompt is a pure function so the same wording is used
		* by the page, the tests, and any later caller.
		*/
		/** What an empty optional field means to the model. These are never stored. */
		const BRIEF_DEFAULTS = {
			requirements: "信息清楚、语气平实",
			audience: "对该话题有兴趣的普通读者",
			tone: "克制可信",
			length: "1000–1500 字"
		};
		/** Preset choices the card offers. A free value typed elsewhere still works. */
		const TONE_OPTIONS = [
			"克制可信",
			"温和亲切",
			"直接犀利",
			"轻松有趣"
		];
		const LENGTH_OPTIONS = [
			"800–1000 字",
			"1000–1500 字",
			"1500–2200 字"
		];
		/**
		* The first content block of every pipeline turn: the brief, with defaults
		* filled in for blank fields, followed by this round's instruction.
		*/
		function briefPrompt(brief, options = {}) {
			const instruction = (options.instruction ?? "").trim();
			if (brief === void 0) return instruction;
			const head = [
				"【选题】",
				`主题：${brief.topic}`,
				`要求：${brief.requirements ?? BRIEF_DEFAULTS.requirements}`,
				`受众：${brief.audience ?? BRIEF_DEFAULTS.audience}`,
				`语气：${brief.tone ?? BRIEF_DEFAULTS.tone}`,
				`篇幅：${brief.length ?? BRIEF_DEFAULTS.length}`
			].join("\n");
			return instruction.length === 0 ? head : `${head}\n\n【这一轮】\n${instruction}`;
		}
		/**
		* The complete turn text: brief, then each material, then the instruction.
		*
		* Order is fixed so the model reads the material as reference rather than as an
		* instruction, and so repeated turns reuse the same prefix. A material trimmed
		* to fit the budget is labelled 节选 so the model knows it is incomplete.
		*/
		function turnPrompt(input) {
			const parts = [];
			const head = briefPrompt(input.brief);
			if (head.length > 0) parts.push(head);
			const materials = input.materials ?? [];
			materials.forEach((material, index) => {
				if (material.text.trim().length === 0) {
					parts.push(`【素材 ${index + 1}/${materials.length} · ${material.title}（超出预算，未发送）】`);
					return;
				}
				const label = material.partial ? "节选" : "全文";
				parts.push(`【素材 ${index + 1}/${materials.length} · ${material.title}（${label}）】\n${material.text}`);
			});
			const instruction = (input.instruction ?? "").trim();
			if (instruction.length > 0) parts.push(`【这一轮】\n${instruction}`);
			return parts.join("\n\n");
		}
		function draftOf(brief) {
			return {
				fields: {
					topic: brief?.topic ?? "",
					requirements: brief?.requirements ?? "",
					audience: brief?.audience ?? "",
					tone: brief?.tone ?? BRIEF_DEFAULTS.tone,
					length: brief?.length ?? BRIEF_DEFAULTS.length
				},
				chosen: {
					requirements: (brief?.requirements ?? "").length > 0,
					audience: (brief?.audience ?? "").length > 0,
					tone: brief?.tone !== void 0,
					length: brief?.length !== void 0
				}
			};
		}
		/** The topic card. Only the topic blocks the start button. */
		function BriefCard({ t, brief, collapsed, saving, error, onSave, onStart, onExpand, sources, onAddMaterial, onRemoveMaterial, estimateChars, addingMaterial, materialError }) {
			const [draft, setDraft] = (0, react.useState)(() => draftOf(brief));
			const [boundTopic, setBoundTopic] = (0, react.useState)(brief?.topic ?? "");
			const [local, setLocal] = (0, react.useState)(void 0);
			const [link, setLink] = (0, react.useState)("");
			const [pastedOpen, setPastedOpen] = (0, react.useState)(false);
			const [pasted, setPasted] = (0, react.useState)("");
			if ((brief?.topic ?? "") !== boundTopic && local === void 0) {
				setBoundTopic(brief?.topic ?? "");
				setDraft(draftOf(brief));
			}
			const fields = draft.fields;
			const chosen = draft.chosen;
			const topic = fields.topic.trim();
			const topicCount = charCountOf(fields.topic);
			const tooLong = charCountOf(topic) > BRIEF_LIMITS.topic;
			const canStart = topic.length > 0 && !tooLong && !saving;
			const sourceCount = sources?.length ?? 0;
			const materialsExpanded = sourceCount > 0 || addingMaterial === true || materialError !== void 0 || pastedOpen;
			if (collapsed) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-brief",
				"data-brief": "collapsed",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-matrix-studio-brief-mark",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
							name: "sparkles",
							size: 14
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-brief-summary",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-brief-summary-label",
							children: t("briefTopic")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							"data-brief-topic": "",
							children: brief?.topic ?? t("briefTitle")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dsh-matrix-studio-brief-tags",
						children: [
							brief?.tone !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-brief-tag",
								"data-tone": "",
								children: brief.tone
							}) : null,
							brief?.length !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-brief-tag",
								children: brief.length
							}) : null,
							sourceCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dsh-matrix-studio-brief-tag",
								children: [
									t("materialsTitle"),
									" ",
									t("materialsCount", { n: sourceCount })
								]
							}) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-action": "edit-brief",
						onClick: onExpand,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
							name: "config",
							size: 12
						}), t("briefEdit")]
					})
				]
			});
			/** The topic is the only field that blocks; everything else is optional. */
			function inputOf() {
				if (!canStart) {
					setLocal(tooLong ? t("briefTopicTooLong", { max: BRIEF_LIMITS.topic }) : t("briefTopicRequired"));
					return;
				}
				setLocal(void 0);
				return {
					topic,
					...chosen.requirements && fields.requirements.trim().length > 0 ? { requirements: fields.requirements.trim() } : {},
					...chosen.audience && fields.audience.trim().length > 0 ? { audience: fields.audience.trim() } : {},
					...chosen.tone && fields.tone.trim().length > 0 ? { tone: fields.tone.trim() } : {},
					...chosen.length && fields.length.trim().length > 0 ? { length: fields.length.trim() } : {}
				};
			}
			function submit(event) {
				event.preventDefault();
				const input = inputOf();
				if (input !== void 0) onSave(input);
			}
			function start() {
				const input = inputOf();
				if (input !== void 0) onStart(input);
			}
			function pickTone(value) {
				setDraft((state) => ({
					fields: {
						...state.fields,
						tone: value
					},
					chosen: {
						...state.chosen,
						tone: true
					}
				}));
			}
			function pickLength(value) {
				setDraft((state) => ({
					fields: {
						...state.fields,
						length: value
					},
					chosen: {
						...state.chosen,
						length: true
					}
				}));
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: "dsh-matrix-studio-brief",
				"data-brief": "open",
				onSubmit: submit,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "dsh-matrix-studio-brief-head",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-brief-mark",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
									name: "sparkles",
									size: 16
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-brief-intro",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("briefTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-hint",
									children: t("briefLead")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-brief-required",
								children: t("briefRequired")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-matrix-studio-field dsh-matrix-studio-field-topic",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dsh-matrix-studio-field-head",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("briefTopic") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dsh-matrix-studio-char-count",
								"data-over": tooLong ? "true" : "false",
								children: [
									topicCount,
									"/",
									BRIEF_LIMITS.topic
								]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							"aria-label": t("briefTopic"),
							"data-field": "topic",
							value: fields.topic,
							maxLength: BRIEF_LIMITS.topic,
							placeholder: t("briefTopicHint"),
							autoFocus: true,
							onChange: (event) => {
								setLocal(void 0);
								setDraft((state) => ({
									...state,
									fields: {
										...state.fields,
										topic: event.target.value
									}
								}));
							}
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-brief-picks",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-matrix-studio-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("briefTone") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-matrix-studio-pill-group",
									role: "group",
									"aria-label": t("briefTone"),
									children: TONE_OPTIONS.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-matrix-studio-pill-pick",
										"aria-pressed": fields.tone === option,
										"data-chosen": chosen.tone && fields.tone === option ? "true" : "false",
										onClick: () => {
											pickTone(option);
										},
										children: option
									}, option))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
									"aria-label": t("briefTone"),
									"data-field": "tone",
									className: "dsh-matrix-studio-sr-only",
									tabIndex: -1,
									"aria-hidden": "true",
									value: fields.tone,
									onChange: (event) => {
										pickTone(event.target.value);
									},
									children: TONE_OPTIONS.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: option,
										children: option
									}, option))
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-matrix-studio-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("briefLength") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-matrix-studio-pill-group",
									role: "group",
									"aria-label": t("briefLength"),
									children: LENGTH_OPTIONS.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-matrix-studio-pill-pick",
										"aria-pressed": fields.length === option,
										"data-chosen": chosen.length && fields.length === option ? "true" : "false",
										onClick: () => {
											pickLength(option);
										},
										children: option
									}, option))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
									"aria-label": t("briefLength"),
									"data-field": "length",
									className: "dsh-matrix-studio-sr-only",
									tabIndex: -1,
									"aria-hidden": "true",
									value: fields.length,
									onChange: (event) => {
										pickLength(event.target.value);
									},
									children: LENGTH_OPTIONS.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: option,
										children: option
									}, option))
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-brief-grid",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "dsh-matrix-studio-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("briefRequirements") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								"aria-label": t("briefRequirements"),
								"data-field": "requirements",
								rows: 2,
								maxLength: BRIEF_LIMITS.requirements,
								placeholder: BRIEF_DEFAULTS.requirements,
								value: fields.requirements,
								onChange: (event) => {
									const value = event.target.value;
									setDraft((state) => ({
										fields: {
											...state.fields,
											requirements: value
										},
										chosen: {
											...state.chosen,
											requirements: value.trim().length > 0
										}
									}));
								}
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "dsh-matrix-studio-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("briefAudience") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								"aria-label": t("briefAudience"),
								"data-field": "audience",
								maxLength: BRIEF_LIMITS.audience,
								placeholder: BRIEF_DEFAULTS.audience,
								value: fields.audience,
								onChange: (event) => {
									const value = event.target.value;
									setDraft((state) => ({
										fields: {
											...state.fields,
											audience: value
										},
										chosen: {
											...state.chosen,
											audience: value.trim().length > 0
										}
									}));
								}
							})]
						})]
					}),
					brief !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint dsh-matrix-studio-brief-note",
						children: t("briefOnlyNextTurn")
					}) : null,
					onAddMaterial !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
						className: "dsh-matrix-studio-brief-materials",
						"data-materials": materialsExpanded ? "open" : "closed",
						open: materialsExpanded,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-brief-materials-title",
									children: t("materialsTitle")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-hint",
									"data-material-count": "",
									children: t("materialsCount", { n: sourceCount })
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-brief-materials-add",
									children: t("materialsAdd")
								})
							] }),
							sourceCount === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								children: t("materialsEmpty")
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-actions dsh-matrix-studio-material-row",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										"aria-label": t("materialLink"),
										"data-field": "material-link",
										placeholder: t("materialLinkPlaceholder"),
										value: link,
										onChange: (event) => {
											setLink(event.target.value);
										},
										onKeyDown: (event) => {
											if (event.key === "Enter") {
												event.preventDefault();
												if (link.trim().length > 0 && addingMaterial !== true) {
													onAddMaterial({
														kind: "cloud-doc",
														url: link.trim()
													});
													setLink("");
												}
											}
										}
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"data-action": "add-link",
										disabled: link.trim().length === 0 || addingMaterial === true,
										onClick: () => {
											onAddMaterial({
												kind: "cloud-doc",
												url: link.trim()
											});
											setLink("");
										},
										children: t("materialAddLink")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"data-action": "toggle-paste",
										"aria-expanded": pastedOpen,
										onClick: () => {
											setPastedOpen((open) => !open);
										},
										children: t("materialPaste")
									})
								]
							}),
							pastedOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-brief-paste",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
									"aria-label": t("materialPaste"),
									"data-field": "material-paste",
									rows: 3,
									value: pasted,
									onChange: (event) => {
										setPasted(event.target.value);
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-action": "add-paste",
									disabled: pasted.trim().length === 0 || addingMaterial === true,
									onClick: () => {
										onAddMaterial({
											kind: "pasted",
											text: pasted
										});
										setPasted("");
										setPastedOpen(false);
									},
									children: t("materialAddPaste")
								})]
							}) : null,
							sourceCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
								className: "dsh-matrix-studio-materials",
								"aria-label": t("materialsTitle"),
								children: sources?.map((source) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
									"data-material": source.id,
									"data-kind": source.kind,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-material-title",
											children: source.title
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-hint",
											"data-material-size": "",
											children: t("materialChars", { n: source.chars })
										}),
										source.truncated ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-chip",
											"data-truncated": "true",
											children: t("materialTruncated")
										}) : null,
										onRemoveMaterial !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											"data-action": "remove-material",
											"data-material-id": source.id,
											"aria-label": `${t("materialRemove")} ${source.title}`,
											onClick: () => {
												onRemoveMaterial(source.id);
											},
											children: "×"
										}) : null
									]
								}, source.id))
							}) : null,
							addingMaterial === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								"data-material": "adding",
								children: t("materialAdding")
							}) : null,
							estimateChars !== void 0 && estimateChars > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								"data-material-estimate": "",
								children: t("materialEstimate", { n: estimateChars })
							}) : null,
							materialError !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "dsh-matrix-studio-alert",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: materialError })
							}) : null
						]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-brief-foot",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-hint dsh-matrix-studio-brief-defaults",
							children: t("briefStartHint")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-matrix-studio-brief-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "submit",
								"data-action": "save-brief",
								disabled: !canStart,
								children: t("briefSave")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dsh-matrix-studio-primary",
								"data-action": "start-writing",
								disabled: !canStart,
								title: t("briefStartHint"),
								onClick: start,
								children: [brief === void 0 ? t("briefStart") : t("briefContinue"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "→"
								})]
							})]
						})]
					}),
					local !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: local })
					}) : null,
					error !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: error })
					}) : null
				]
			});
		}
		//#endregion
		//#region src/shell/sources.tsx
		/**
		* The Sources page: what material tools this host can use.
		*
		* It belongs to the channel, not to one account, so switching the header
		* account leaves it unchanged. Install and authorize both go to the host's own
		* plugin page; this page only reports state and offers the way there.
		*/
		const TOOL_LABEL = {
			office: "toolOffice",
			feishu: "toolFeishu",
			"tencent-docs": "toolTencent",
			wps: "toolWps"
		};
		const STATE_TONE = {
			ready: "ok",
			"needs-auth": "warn",
			"not-installed": "bad",
			unavailable: "off"
		};
		/**
		* A jump to the host's plugin page, or — when the host offers no such entry —
		* one sentence saying it must be done by hand. A button that does nothing on
		* click is worse than no button.
		*/
		function HostJump({ t, api, action, label, toolId }) {
			const open = api.openPlugins;
			if (open === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dsh-matrix-studio-hint",
				"data-unavailable": action,
				children: t("toolOpenPluginsManual")
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				"data-action": action,
				...toolId === void 0 ? {} : { "data-tool-id": toolId },
				onClick: () => {
					open();
				},
				children: label
			});
		}
		/** One row: state first, action only when something is wrong. */
		function ToolRow({ t, tool, action }) {
			const tone = STATE_TONE[tool.state];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-tool-row",
				"data-tool": tool.id,
				"data-state": tool.state,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dsh-matrix-studio-tool-name",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-tool-dot",
							"data-tone": tone,
							"aria-hidden": "true"
						}), t(TOOL_LABEL[tool.id])]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-matrix-studio-tool-detail",
						"data-tool-detail": "",
						children: toolDetail(t, tool)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-matrix-studio-tool-action",
						children: tool.state === "ready" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-chip",
							"data-tone": "ok",
							children: t("toolReady")
						}) : action
					})
				]
			});
		}
		/** One sentence describing the current state, with no technical vocabulary. */
		function toolDetail(t, tool) {
			if (tool.id === "office") return officeDetail(t, tool);
			if (tool.state === "ready") {
				if (tool.id === "wps") return tool.via === "wps-cli" ? t("toolWpsViaCli") : t("toolWpsViaMcp");
				return t("toolReadyHint");
			}
			if (tool.state === "needs-auth") {
				if (tool.id === "wps" && tool.reason === "no-app") return t("officeWpsNoApp");
				if (tool.id === "wps" && tool.reason === "logged-out") return t("officeWpsLoggedOut");
				return t("toolNeedsAuthHint");
			}
			if (tool.state === "unavailable") return t("toolOfficeMissing");
			return t("toolMissingHint");
		}
		function officeDetail(t, tool) {
			if (tool.state === "ready" && tool.engine === "wps-cli") return t("officeWpsReady");
			if (tool.state === "ready" && tool.engine === "tencent-lke") return t("officeTencentReady");
			if (tool.state === "ready") return t("toolOfficeReady");
			if (tool.reason === "no-cli") return t("officeWpsMissing");
			if (tool.reason === "no-app") return t("officeWpsNoApp");
			if (tool.reason === "logged-out") return t("officeWpsLoggedOut");
			if (tool.reason === "no-secret") return t("officeTencentNoSecret");
			if (tool.state === "unavailable") return t("toolOfficeMissing");
			return t("toolMissingHint");
		}
		/**
		* The page. It draws the cached report immediately, then rechecks once; a slow
		* host therefore never leaves the page blank.
		*/
		function SourcesPage({ t, api, cached }) {
			const [report, setReport] = (0, react.useState)(cached);
			const [checking, setChecking] = (0, react.useState)(cached === void 0);
			const [error, setError] = (0, react.useState)(void 0);
			const [settings, setSettings] = (0, react.useState)(void 0);
			const [auth, setAuth] = (0, react.useState)(void 0);
			const [secretId, setSecretId] = (0, react.useState)("");
			const [secretKey, setSecretKey] = (0, react.useState)("");
			const [region, setRegion] = (0, react.useState)("ap-guangzhou");
			const [saving, setSaving] = (0, react.useState)(false);
			const [saveError, setSaveError] = (0, react.useState)(false);
			const checkRef = (0, react.useRef)(api.toolStatus);
			checkRef.current = api.toolStatus;
			const check = (0, react.useCallback)(async () => {
				setChecking(true);
				setError(void 0);
				try {
					setReport(await checkRef.current());
				} catch {
					setError(t("toolsCheckFailed"));
				} finally {
					setChecking(false);
				}
			}, [t]);
			(0, react.useEffect)(() => {
				check();
			}, [check]);
			(0, react.useEffect)(() => {
				const load = api.officeSettings;
				if (load === void 0) return;
				load().then((next) => {
					setSettings(next);
					if (next.region !== void 0) setRegion(next.region);
				}).catch(() => void 0);
			}, [api]);
			(0, react.useEffect)(() => {
				const load = api.wpsAuthState;
				if (load === void 0) return;
				load().then((next) => {
					if (next.phase !== "idle") setAuth(next);
				}).catch(() => void 0);
			}, [api]);
			(0, react.useEffect)(() => {
				if (auth?.phase !== "waiting" || api.wpsAuthState === void 0) return;
				const timer = setInterval(() => {
					api.wpsAuthState?.().then((next) => {
						setAuth(next);
						if (next.phase === "success") check();
					}).catch(() => void 0);
				}, 1500);
				return () => {
					clearInterval(timer);
				};
			}, [
				auth?.phase,
				api,
				check
			]);
			const tools = report?.tools ?? [];
			const byId = new Map(tools.map((tool) => [tool.id, tool]));
			const engine = settings?.engine ?? "host";
			async function chooseEngine(next) {
				const saved = await api.setOfficeEngine?.(next);
				if (saved !== void 0) setSettings(saved);
				await check();
			}
			async function startAuth(action) {
				const started = await api.beginWpsAuth?.(action);
				if (started !== void 0) setAuth(started);
			}
			async function saveSecret(event) {
				event.preventDefault();
				if (api.saveTencentParser === void 0) return;
				setSaving(true);
				setSaveError(false);
				try {
					const saved = await api.saveTencentParser({
						secretId,
						secretKey,
						region
					});
					setSettings(saved);
					setSecretId("");
					setSecretKey("");
					await check();
				} catch {
					setSaveError(true);
				} finally {
					setSaving(false);
				}
			}
			function wpsButton(reason) {
				if (api.beginWpsAuth === void 0) return null;
				const action = reason === "no-app" ? "bind" : "login";
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": action === "bind" ? "bind-wps" : "login-wps",
					onClick: () => {
						startAuth(action);
					},
					children: action === "bind" ? t("officeBind") : t("officeLogin")
				});
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-page",
				"data-page": "sources",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "dsh-matrix-studio-page-tools",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-lead",
							children: t("sourcesLead")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							children: t("sourcesHint")
						})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							"data-action": "recheck-tools",
							disabled: checking,
							onClick: () => {
								check();
							},
							children: checking ? t("toolsChecking") : t("toolsRecheck")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-card",
						"data-tools": "cloud",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("toolsCloudGroup") }), [
							"feishu",
							"tencent-docs",
							"wps"
						].map((id) => {
							const tool = byId.get(id);
							return tool === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolRow, {
								t,
								tool,
								action: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsh-matrix-studio-tool-buttons",
									children: [
										tool.state === "needs-auth" ? id === "wps" && (tool.reason === "no-app" || tool.reason === "logged-out") && api.beginWpsAuth !== void 0 ? wpsButton(tool.reason) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HostJump, {
											t,
											api,
											action: "authorize-tool",
											label: t("toolAuthorize"),
											toolId: id
										}) : null,
										id === "wps" && tool.state === "not-installed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(HostJump, {
											t,
											api,
											action: "install-wps-cli",
											label: t("toolInstallCli")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HostJump, {
											t,
											api,
											action: "use-wps-mcp",
											label: t("toolUseMcp")
										})] }) : null,
										id !== "wps" && tool.state === "not-installed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HostJump, {
											t,
											api,
											action: "install-tool",
											label: t("toolInstall"),
											toolId: id
										}) : null
									]
								})
							}, id);
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-card",
						"data-tools": "local",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("toolsLocalGroup") }),
							api.setOfficeEngine !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "dsh-matrix-studio-field",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("officeEngineLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
									"aria-label": t("officeEngineLabel"),
									"data-field": "office-engine",
									value: engine,
									onChange: (event) => {
										chooseEngine(event.target.value);
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "host",
											children: t("officeEngineHost")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "wps-cli",
											children: t("officeEngineWps")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "tencent-lke",
											children: t("officeEngineTencent")
										})
									]
								})]
							}) : null,
							["office"].map((id) => {
								const tool = byId.get(id);
								if (tool === void 0) return null;
								const login = tool.state === "needs-auth" && (tool.reason === "no-app" || tool.reason === "logged-out") ? wpsButton(tool.reason) : null;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolRow, {
									t,
									tool,
									...login === null ? {} : { action: login }
								}, id);
							}),
							auth !== void 0 && auth.phase !== "idle" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								"data-wps-auth": auth.phase,
								children: [
									auth.userCode !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										"data-wps-code": "",
										children: t("officeAuthCode", { code: auth.userCode })
									}) : null,
									auth.verifyUrl !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
										href: auth.verifyUrl,
										target: "_blank",
										rel: "noreferrer",
										children: t("officeOpenAuth")
									}) : null,
									auth.phase === "waiting" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-matrix-studio-hint",
										children: t("officeAuthWaiting")
									}) : null,
									auth.phase === "success" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-matrix-studio-hint",
										children: t("officeAuthDone")
									}) : null,
									auth.phase === "failed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										role: "alert",
										className: "dsh-matrix-studio-alert",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: auth.reason === "expired" ? t("officeAuthExpired") : t("officeAuthFailed") })
									}) : null
								]
							}) : null,
							engine === "tencent-lke" && api.saveTencentParser !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
								className: "dsh-matrix-studio-fields",
								"data-office-tencent": "",
								onSubmit: (event) => {
									saveSecret(event);
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-matrix-studio-hint",
										children: t("officeTencentLead")
									}),
									settings?.tencentConfigured === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-matrix-studio-hint",
										children: t("officeTencentSaved")
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("officeTencentId") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											"aria-label": t("officeTencentId"),
											"data-field": "tencent-id",
											value: secretId,
											autoComplete: "off",
											onChange: (event) => {
												setSecretId(event.target.value);
											}
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("officeTencentKey") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											"aria-label": t("officeTencentKey"),
											"data-field": "tencent-key",
											type: "password",
											value: secretKey,
											autoComplete: "off",
											onChange: (event) => {
												setSecretKey(event.target.value);
											}
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("officeTencentRegion") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
											"aria-label": t("officeTencentRegion"),
											"data-field": "tencent-region",
											value: region,
											onChange: (event) => {
												setRegion(event.target.value);
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "ap-guangzhou",
												children: t("officeRegionGuangzhou")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "ap-beijing",
												children: t("officeRegionBeijing")
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "submit",
										"data-action": "save-tencent",
										disabled: saving,
										children: t("officeTencentSave")
									}),
									saveError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										role: "alert",
										className: "dsh-matrix-studio-alert",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("officeTencentSaveFailed") })
									}) : null
								]
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-tool-row",
								"data-tool": "image",
								"data-state": "ready",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dsh-matrix-studio-tool-name",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-tool-dot",
											"data-tone": "ok",
											"aria-hidden": "true"
										}), t("toolImage")]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-tool-detail",
										children: t("toolImageHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-tool-action",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-chip",
											"data-tone": "ok",
											children: t("toolReady")
										})
									})
								]
							})
						]
					}),
					error !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: error })
					}) : null,
					report !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						"data-tools": "checked-at",
						children: t("toolsCheckedAt", { time: report.checkedAt })
					}) : null
				]
			});
		}
		//#endregion
		//#region src/shared/patch.ts
		function selectionFor(block) {
			return {
				blockId: block.id,
				quote: block.text,
				revision: block.revision
			};
		}
		/**
		* A selected block keeps only the first patch aimed at it.
		* With no selection every patch stays, and each one is still accepted on its own.
		*/
		function visiblePatches(selection, patches) {
			if (selection === void 0) return patches.map((patch) => ({ ...patch }));
			const match = patches.find((patch) => patch.blockId === selection.blockId);
			return match === void 0 ? [] : [{ ...match }];
		}
		//#endregion
		//#region src/shared/render.ts
		/** Kinds that appear inside the article body, in the order they were written. */
		const BODY_KINDS = [
			"paragraph",
			"heading",
			"quote",
			"list",
			"image"
		];
		/** Place blocks into one channel's layout. Xiaohongshu has tags. WeChat has a digest. */
		function arrangeBlocks(channel, blocks) {
			const arranged = {
				cover: void 0,
				title: void 0,
				digest: void 0,
				source: void 0,
				body: [],
				paragraphs: [],
				tags: void 0
			};
			for (const block of blocks) if (block.kind === "cover" && arranged.cover === void 0) arranged.cover = block;
			else if (block.kind === "title" && arranged.title === void 0) arranged.title = block;
			else if (block.kind === "paragraph") {
				arranged.paragraphs.push(block);
				arranged.body.push(block);
			} else if (channel === "wx" && BODY_KINDS.includes(block.kind)) arranged.body.push(block);
			else if (channel === "wx" && block.kind === "digest" && arranged.digest === void 0) arranged.digest = block;
			else if (channel === "wx" && block.kind === "source" && arranged.source === void 0) arranged.source = block;
			else if (channel === "xhs" && block.kind === "tags" && arranged.tags === void 0) arranged.tags = block;
			return arranged;
		}
		//#endregion
		//#region src/shell/session-mirror.ts
		const TEXT_LIMIT = 2e4;
		function asRecord(value) {
			return value === null || typeof value !== "object" || Array.isArray(value) ? void 0 : value;
		}
		/** Join the text blocks of a message; ignore reasoning, images, and tool calls. */
		function textOf(content) {
			if (typeof content === "string") return clamp(content);
			if (!Array.isArray(content)) return "";
			const parts = [];
			for (const block of content) {
				const record = asRecord(block);
				if (record === void 0) continue;
				if (record.type === "text" && typeof record.text === "string") parts.push(record.text);
			}
			return clamp(parts.join(""));
		}
		function clamp(text) {
			return text.length <= TEXT_LIMIT ? text : `${text.slice(0, TEXT_LIMIT)}…`;
		}
		function idOf(message, fallback) {
			const id = asRecord(message)?.id;
			return typeof id === "string" && id.length > 0 ? id : fallback;
		}
		/** A tool result is one collapsed line: the tool name plus a short outcome. */
		function toolRowOf(event, index) {
			const message = asRecord(asRecord(event.data)?.message);
			if (message === void 0) return void 0;
			const source = asRecord(message.source);
			const name = typeof source?.toolName === "string" ? source.toolName : typeof message.name === "string" ? message.name : "";
			const isError = message.isError === true;
			const body = textOf(message.content).replace(/\s+/g, " ").trim();
			const text = body.length === 0 ? isError ? "工具调用失败" : "工具调用完成" : body.length > 160 ? `${body.slice(0, 160)}…` : body;
			return {
				kind: "tool",
				key: `tool-${event.seq ?? index}`,
				text,
				...name.length > 0 ? { tool: name } : {}
			};
		}
		/**
		* Turn the event window into rows. Unknown event types are skipped, and a
		* message the mirror cannot read becomes no row rather than an error.
		*/
		function mirrorFrom(entries) {
			const rows = [];
			let turn;
			let ended = false;
			let endedWith;
			entries.forEach((entry, index) => {
				const event = entry.event;
				switch (event.type) {
					case "turn/start": {
						const data = asRecord(event.data);
						if (typeof data?.turn === "number") turn = data.turn;
						ended = false;
						endedWith = void 0;
						break;
					}
					case "turn/end": {
						const reason = asRecord(asRecord(event.data)?.reason);
						ended = true;
						endedWith = typeof reason?.kind === "string" ? reason.kind : "unknown";
						break;
					}
					case "user/message": {
						const message = asRecord(event.data) ?? asRecord(event.data);
						const text = textOf(asRecord(message)?.content);
						if (text.trim().length === 0) break;
						rows.push({
							kind: "user",
							key: idOf(message, `user-${event.seq ?? index}`),
							text
						});
						break;
					}
					case "assistant/message": {
						const data = asRecord(event.data);
						const message = asRecord(data?.message);
						const text = textOf(message?.content);
						if (text.trim().length === 0) break;
						rows.push({
							kind: "assistant",
							key: idOf(message, `assistant-${event.seq ?? index}`),
							text,
							...ended ? {} : { streaming: true },
							...data?.interrupted === true ? { stopped: true } : {}
						});
						break;
					}
					case "tool/result":
					case "tool/call": {
						const row = toolRowOf(event, index);
						if (row !== void 0) rows.push(row);
						break;
					}
					default: break;
				}
			});
			if (ended) {
				const closedAbnormally = endedWith !== void 0 && endedWith !== "completed" && endedWith !== "ok";
				let marked = false;
				for (let at = rows.length - 1; at >= 0; at -= 1) {
					const row = rows[at];
					if (row === void 0 || row.kind !== "assistant") continue;
					const { streaming: _streaming, ...rest } = row;
					if (closedAbnormally && !marked) {
						rows[at] = {
							...rest,
							stopped: true
						};
						marked = true;
						continue;
					}
					if (row.streaming === true) rows[at] = rest;
				}
			}
			return {
				rows,
				state: {
					turn,
					ended,
					...endedWith !== void 0 ? { endedWith } : {}
				}
			};
		}
		function mirrorAvailability(input) {
			if (input.sessionId === void 0 || input.sessionId.length === 0) return {
				available: false,
				reason: "no-session-id"
			};
			if (!input.hasSessionService) return {
				available: false,
				reason: "no-session-service"
			};
			if (input.sessionExists === false) return {
				available: false,
				reason: "missing-session"
			};
			return { available: true };
		}
		//#endregion
		//#region src/shell/versions.tsx
		/**
		* The version strip above the body.
		*
		* Adopting an answer and restoring an old version both append a number, so the
		* strip reads as an undo history. Reading an old version is read-only until the
		* user restores it, which keeps "looking at v2" and "current is v2" apart.
		*/
		/** Newest first, capped visually; older entries stay reachable by scrolling. */
		function VersionStrip({ t, versions, current, loading, error, reading, comparing, onRead, onRestore, onCompare }) {
			if (loading && versions.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dsh-matrix-studio-hint",
				"data-versions": "loading",
				children: t("loading")
			});
			if (error !== void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "dsh-matrix-studio-alert",
				"data-versions": "error",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: error })
			});
			if (versions.length === 0) return null;
			const isReadingOld = reading !== void 0 && reading !== current;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-versions",
				"data-versions": "list",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-matrix-studio-version-track",
					role: "tablist",
					"aria-label": t("versions"),
					children: versions.map((item) => {
						const active = item.n === current;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							className: "dsh-matrix-studio-version",
							"data-version": item.n,
							"data-current": active ? "true" : "false",
							"aria-selected": active,
							onClick: () => {
								onRead(item.n);
							},
							children: active ? t("versionCurrent", { n: item.n }) : t("versionPast", { n: item.n })
						}, item.n);
					})
				}), isReadingOld ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-version-banner",
					"data-versions": "reading",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("versionReading", { n: reading }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dsh-matrix-studio-version-actions",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-matrix-studio-primary",
							"data-action": "restore-version",
							onClick: () => {
								onRestore(reading);
							},
							children: t("versionRestore")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							"data-action": "compare-version",
							onClick: () => {
								onCompare(comparing === reading ? void 0 : reading);
							},
							children: comparing === reading ? t("versionCompareOff") : t("versionCompare")
						})]
					})]
				}) : null]
			});
		}
		function VersionDiff({ t, rows }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: "dsh-matrix-studio-version-diff",
				"data-versions": "diff",
				"aria-label": t("versionCompare"),
				children: rows.map((row, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
					"data-diff": row.kind,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-matrix-studio-diff-mark",
						"aria-hidden": "true",
						children: row.kind === "added" ? "+" : row.kind === "removed" ? "−" : "·"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: row.text })]
				}, `${row.kind}-${index}`))
			});
		}
		/** The adopt control under one assistant answer. */
		function AdoptButton({ t, nextVersion, fromVersion, disabled, onAdopt }) {
			const [confirming, setConfirming] = (0, react.useState)(false);
			const from = fromVersion === void 0 ? "—" : `v${fromVersion}`;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-matrix-studio-adopt",
				"data-adopt": "ready",
				children: confirming ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dsh-matrix-studio-hint",
					children: t("adoptHint", {
						from,
						to: `v${nextVersion}`
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "dsh-matrix-studio-actions",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-matrix-studio-primary",
						"data-action": "confirm-adopt",
						onClick: () => {
							setConfirming(false);
							onAdopt();
						},
						children: t("adoptVersion", { n: nextVersion })
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						"data-action": "cancel-adopt",
						onClick: () => {
							setConfirming(false);
						},
						children: t("cancelEdit")
					})]
				})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "adopt",
					disabled,
					onClick: () => {
						setConfirming(true);
					},
					children: t("adoptVersion", { n: nextVersion })
				})
			});
		}
		//#endregion
		//#region src/shell/live-talk.tsx
		/**
		* The canvas's conversation column, bound to the work's real harness session.
		*
		* It shows the same events the chat panel shows, so the two cannot drift. A
		* turn goes through the host session; the offline form in `canvas.tsx` stays
		* for hosts that have no session service.
		*/
		function rowClass(row) {
			return row.kind === "user" ? "dsh-matrix-studio-live-row dsh-matrix-studio-live-mine" : row.kind === "tool" ? "dsh-matrix-studio-live-row dsh-matrix-studio-live-tool" : "dsh-matrix-studio-live-row dsh-matrix-studio-live-assistant";
		}
		/**
		* Add the selected block to a turn. The model is told which block it is and its
		* revision, so the answer can be applied as a patch rather than a new body.
		*/
		function withSelection(prompt, selection) {
			if (selection === void 0) return prompt;
			const quote = selection.quote.trim();
			return [
				prompt,
				`【这一轮只改这一段 · block ${selection.blockId} · revision ${selection.revision}】`,
				quote.length > 0 ? quote : "（空段落）"
			].join("\n\n");
		}
		/** One conversation column over a host session. */
		function LiveTalk({ t, work, port, buildPrompt, selectionQuote, selection, onClearSelection, nextVersion, currentVersion, onAdopt, onRebuild, materialChars, materialKey, startSignal, startInstruction }) {
			const sessionId = work.sessionId ?? "";
			const [model, setModel] = (0, react.useState)(() => mirrorFrom(port.window(sessionId)?.entries ?? []));
			const [draft, setDraft] = (0, react.useState)("");
			const [sending, setSending] = (0, react.useState)(false);
			const [notice, setNotice] = (0, react.useState)(void 0);
			const [loadingOlder, setLoadingOlder] = (0, react.useState)(false);
			/**
			* The material set this page has been told about. Sending material requires
			* agreeing once per set; a changed set asks again, so one agreement is never
			* treated as blanket consent.
			*/
			const [agreedKey, setAgreedKey] = (0, react.useState)(void 0);
			const bodyRef = (0, react.useRef)(null);
			const textareaRef = (0, react.useRef)(null);
			const missing = sessionId.length > 0 && !port.exists(sessionId);
			(0, react.useEffect)(() => {
				const read = () => {
					setModel(mirrorFrom(port.window(sessionId)?.entries ?? []));
				};
				read();
				if (sessionId.length === 0) return void 0;
				const release = port.retain?.(sessionId);
				const unsubscribe = port.subscribe(sessionId, read);
				return () => {
					unsubscribe();
					release?.();
				};
			}, [
				port,
				sessionId,
				work.sessionId
			]);
			(0, react.useEffect)(() => {
				const body = bodyRef.current;
				if (body === null) return;
				body.scrollTop = body.scrollHeight;
			}, [model.rows.length]);
			/** One turn through the host session. The composer and the first draft share it. */
			async function sendText(text) {
				if (text.trim().length === 0 || sending || missing) return;
				if (needsMaterialConfirm) {
					setNotice(t("materialConfirmNeeded"));
					return;
				}
				setSending(true);
				setNotice(void 0);
				try {
					await port.prompt(sessionId, withSelection(buildPrompt(text), selection), newRequestId());
					setDraft("");
					onClearSelection();
				} catch {
					setNotice(t("turnFailed"));
				} finally {
					setSending(false);
				}
			}
			async function send(event) {
				event.preventDefault();
				await sendText(draft);
			}
			const startSeen = (0, react.useRef)(0);
			(0, react.useEffect)(() => {
				if (startSignal === void 0 || startSignal <= startSeen.current) return;
				startSeen.current = startSignal;
				sendText(startInstruction ?? "");
			}, [startSignal]);
			async function stop() {
				setNotice(void 0);
				try {
					await port.cancel(sessionId);
				} catch {
					setNotice(t("turnFailed"));
				}
			}
			async function older() {
				if (loadingOlder) return;
				setLoadingOlder(true);
				try {
					await port.loadOlder(sessionId);
				} catch {
					setNotice(t("turnFailed"));
				} finally {
					setLoadingOlder(false);
				}
			}
			const availability = mirrorAvailability({
				sessionId: work.sessionId,
				hasSessionService: true,
				sessionExists: sessionId.length === 0 ? void 0 : !missing
			});
			const streaming = model.state.turn !== void 0 && !model.state.ended;
			const needsMaterialConfirm = materialChars !== void 0 && materialChars > 0 && materialKey !== void 0 && agreedKey !== materialKey;
			if (!availability.available && availability.reason === "missing-session") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-talk",
				"data-talk": "missing",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "dsh-matrix-studio-alert",
					"data-mirror": "missing",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("mirrorSessionLost") })
				}), onRebuild !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "rebuild-session",
					onClick: onRebuild,
					children: t("mirrorRebuild")
				}) : null]
			});
			const quickPrompts = [
				t("quickFirst"),
				t("quickTighten"),
				t("quickVoice")
			];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: "dsh-matrix-studio-talk",
				"data-talk": "live",
				"aria-label": t("talk"),
				onSubmit: (event) => {
					send(event);
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "dsh-matrix-studio-talk-head",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-talk-mark",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
									name: "create",
									size: 15
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-talk-intro",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-talk-title",
									children: t("assistant")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-hint",
									"data-bound-session": sessionId,
									children: t("boundSession", { id: sessionId })
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dsh-matrix-studio-talk-state",
								"data-streaming": streaming ? "true" : "false",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-pulse",
									"aria-hidden": "true"
								}), streaming ? t("mirrorStreaming") : t("talkReady")]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-transcript",
						"aria-label": t("transcript"),
						ref: bodyRef,
						"data-mirror": "live",
						onScroll: (event) => {
							if (event.currentTarget.scrollTop <= 8) older();
						},
						children: [
							model.rows.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-talk-empty",
								"data-empty-transcript": "",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-matrix-studio-talk-empty-title",
										children: t("assistantLead")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-matrix-studio-hint",
										children: t("mirrorEmpty")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsh-matrix-studio-quick",
										children: quickPrompts.map((prompt) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dsh-matrix-studio-quick-prompt",
											onClick: () => {
												setDraft(prompt);
												textareaRef.current?.focus();
											},
											children: prompt
										}, prompt))
									})
								]
							}) : model.rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: rowClass(row),
								"data-role": row.kind,
								"data-tool": row.tool ?? "",
								"data-stopped": row.stopped === true ? "true" : "",
								"data-streaming": row.streaming === true ? "true" : "",
								children: [
									row.kind === "tool" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dsh-matrix-studio-live-tool-line",
										children: [
											row.tool ?? "tool",
											" · ",
											row.text
										]
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: row.text }),
									row.stopped === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-hint",
										"data-stopped-note": "",
										children: t("mirrorStopped")
									}) : null,
									row.kind === "assistant" && onAdopt !== void 0 && nextVersion !== void 0 && row.stopped !== true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AdoptButton, {
										t,
										nextVersion,
										fromVersion: currentVersion,
										disabled: row.streaming === true,
										onAdopt: () => {
											onAdopt(row.text);
										}
									}) : null
								]
							}, row.key)),
							streaming ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								"data-streaming": "",
								children: t("mirrorStreaming")
							}) : null,
							loadingOlder ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								"data-loading-older": "",
								children: t("loading")
							}) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-composer",
						children: [
							selectionQuote !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dsh-matrix-studio-quote",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: selectionQuote }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onClearSelection,
									children: t("clearSelection")
								})]
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-hint",
								"data-selection": "none",
								children: t("noBlockSelected")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "dsh-matrix-studio-ask",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("askBlock") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
									ref: textareaRef,
									"aria-label": t("askBlock"),
									placeholder: t("askPlaceholder"),
									rows: 3,
									value: draft,
									onChange: (event) => {
										setDraft(event.target.value);
									},
									onKeyDown: (event) => {
										if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
											event.preventDefault();
											event.currentTarget.form?.requestSubmit();
										}
									}
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-actions dsh-matrix-studio-composer-actions",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-hint dsh-matrix-studio-composer-hint",
										children: t("composerKeyHint")
									}),
									streaming ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"data-action": "stop-turn",
										onClick: () => {
											stop();
										},
										children: t("stopTurn")
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										type: "submit",
										className: "dsh-matrix-studio-primary",
										"data-action": "send-turn",
										disabled: sending || needsMaterialConfirm,
										children: [t("sendTurn"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "→"
										})]
									})
								]
							})
						]
					}),
					needsMaterialConfirm ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-material-confirm",
						"data-material": "confirm",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("materialConfirmAsk", { n: materialChars ?? 0 }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							"data-action": "confirm-material",
							onClick: () => {
								setAgreedKey(materialKey);
								setNotice(void 0);
							},
							children: t("materialConfirmOk")
						})]
					}) : null,
					notice !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: notice })
					}) : null
				]
			});
		}
		//#endregion
		//#region src/shell/preview.tsx
		/**
		* The phone preview inside the canvas.
		*
		* It renders the same serializer the draft write uses, so what the frame shows
		* and what WeChat stores cannot drift apart. The frame is 375 wide; the font
		* size and background are preview-only state and are never written to the work,
		* a version, or localStorage.
		*/
		/** The three body sizes the frame offers. Only the preview uses them. */
		const PREVIEW_SIZES = [
			"small",
			"standard",
			"large"
		];
		/** The three backgrounds the frame offers. Only the preview uses them. */
		const PREVIEW_BACKGROUNDS = [
			"white",
			"paper",
			"dark"
		];
		/** Frame scale only. The article HTML stays on the theme that will be sent. */
		const SIZE_SCALE = {
			small: "0.882",
			standard: "1",
			large: "1.118"
		};
		const BACKGROUND = {
			white: {
				page: "#ffffff",
				ink: "#333333"
			},
			paper: {
				page: "#fbf7ef",
				ink: "#3a352c"
			},
			dark: {
				page: "#1f2124",
				ink: "#dddddd"
			}
		};
		const SIZE_LABEL = {
			small: "previewSmall",
			standard: "previewStandard",
			large: "previewLarge"
		};
		const BACKGROUND_LABEL = {
			white: "previewWhite",
			paper: "previewPaper",
			dark: "previewDark"
		};
		/**
		* The device frame. Font size and background live in this component's state,
		* so a reload returns to the defaults and the work is never touched.
		*/
		function PhonePreview({ t, title, blocks, imageUrl, theme, linksKept = true }) {
			const [size, setSize] = (0, react.useState)("standard");
			const [background, setBackground] = (0, react.useState)("white");
			const colors = BACKGROUND[background];
			const article = serializeArticle({
				blocks,
				theme: theme ?? DEFAULT_ARTICLE_THEME,
				...linksKept ? {} : { linksKept: false },
				allowRefFallback: true,
				...imageUrl === void 0 ? {} : { imageUrl }
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-device-wrap",
				"data-preview": "frame",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-device-controls",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("previewSize") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
							"aria-label": t("previewSize"),
							"data-preview-size": "",
							value: size,
							onChange: (event) => {
								setSize(event.target.value);
							},
							children: PREVIEW_SIZES.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: option,
								children: t(SIZE_LABEL[option])
							}, option))
						})] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("previewBackground") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
							"aria-label": t("previewBackground"),
							"data-preview-background": "",
							value: background,
							onChange: (event) => {
								setBackground(event.target.value);
							},
							children: PREVIEW_BACKGROUNDS.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: option,
								children: t(BACKGROUND_LABEL[option])
							}, option))
						})] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-hint",
							children: t("previewHint")
						}),
						linksKept ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							"data-preview": "links-plain",
							children: t("linksPlain")
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-device",
					"data-device-width": "375",
					"data-preview-paper": background,
					"data-preview-scale": size,
					style: {
						width: "375px",
						background: colors.page,
						color: colors.ink,
						transform: `scale(${SIZE_SCALE[size]})`,
						transformOrigin: "top center"
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-matrix-studio-device-notch",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-device-title",
							style: { color: colors.ink },
							children: article.title.length > 0 ? article.title : title
						}),
						article.html.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-matrix-studio-device-body",
							"data-preview-body": "",
							dangerouslySetInnerHTML: { __html: article.html }
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							children: t("previewEmpty")
						})
					]
				})]
			});
		}
		//#endregion
		//#region src/shell/canvas.tsx
		/**
		* Creation canvas. The note is a pure rendering of the work's blocks.
		* A patch stays beside its block until the user accepts or rejects it.
		*/
		const DIFFERENCE_KEYS = {
			"missing-bold": "diffMissingBold",
			"missing-italic": "diffMissingItalic",
			"missing-link": "diffMissingLink",
			"missing-style": "diffMissingStyle",
			"missing-block": "diffMissingBlock",
			"text-changed": "diffTextChanged",
			"image-lost": "diffImageLost"
		};
		/** The sentence after a write: clean, not yet checked, or checked and different. */
		function DraftReceipt({ t, work, onRecheck }) {
			const fidelity = work.receipt?.fidelity;
			if (work.status === "待复核" && fidelity === "unread") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-draft-receipt",
				"data-draft": "unread",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
						name: "alert",
						size: 16
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("draftUnread") }),
					onRecheck !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						"data-action": "recheck-draft",
						onClick: onRecheck,
						children: t("draftRecheck")
					}) : null
				]
			});
			if (fidelity === "mismatch") {
				const codes = work.receipt?.differences ?? [];
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-draft-receipt",
					"data-draft": "mismatch",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("draftStyleChanged") }), codes.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", { children: codes.map((code) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: t(DIFFERENCE_KEYS[code] ?? "diffMissingStyle") }, code)) }) : null]
				});
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-draft-receipt",
				"data-draft": "done",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
					name: "check",
					size: 16
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("draftSaved", { id: work.receipt?.draftId ?? "" }) })]
			});
		}
		function CreationCanvas({ t, work, title, actions, completeTurn, onAccept, publish, wxDraft, mirror, buildPrompt, versions, versionsLoading, versionsError, currentVersion, readingVersion, comparingVersion, onReadVersion, onRestoreVersion, onCompareVersion, onAdopt, onRebuildSession, reading, diff, materialChars, materialKey, previewTheme, linksKept, brief, startSignal, startInstruction }) {
			const [boundId, setBoundId] = (0, react.useState)(work.id);
			const [selectedId, setSelectedId] = (0, react.useState)(void 0);
			const [draft, setDraft] = (0, react.useState)("");
			const [lines, setLines] = (0, react.useState)([]);
			const [pending, setPending] = (0, react.useState)([]);
			const [notice, setNotice] = (0, react.useState)(void 0);
			const [sending, setSending] = (0, react.useState)(false);
			/** Which face the paper shows: the editable draft, or the 375-wide reader frame. */
			const [sheetView, setSheetView] = (0, react.useState)("draft");
			if (work.id !== boundId) {
				setBoundId(work.id);
				setSelectedId(void 0);
				setDraft("");
				setLines([]);
				setPending([]);
				setNotice(void 0);
				setSheetView("draft");
			}
			const seenStart = (0, react.useRef)(startSignal ?? 0);
			(0, react.useEffect)(() => {
				if (startSignal === void 0 || startSignal <= seenStart.current) return;
				seenStart.current = startSignal;
				setDraft(startInstruction ?? "");
			}, [startSignal, startInstruction]);
			const arranged = arrangeBlocks(work.channel, work.blocks);
			const selectedBlock = selectedId === void 0 ? void 0 : work.blocks.find((block) => block.id === selectedId);
			const quote = selectedBlock === void 0 ? void 0 : selectionFor(selectedBlock);
			function choose(blockId) {
				if (!work.blocks.some((item) => item.id === blockId)) return;
				setSelectedId(blockId);
				setNotice(void 0);
			}
			function clearSelection() {
				setSelectedId(void 0);
			}
			async function send(event) {
				event.preventDefault();
				const text = draft.trim();
				if (text.length === 0 || sending) return;
				const attachment = quote;
				setSending(true);
				setNotice(void 0);
				setLines((current) => [...current, {
					role: "user",
					text,
					...attachment !== void 0 ? { selection: attachment } : {}
				}]);
				try {
					const result = await completeTurn(work.id, text, attachment);
					if (result.unavailable !== void 0) {
						setNotice(t("turnUnavailable"));
						return;
					}
					const shown = visiblePatches(attachment, result.patches);
					if (result.prose.trim().length > 0) setLines((current) => [...current, {
						role: "assistant",
						text: result.prose
					}]);
					if (shown.length === 0) return;
					setPending(shown);
					setDraft("");
				} catch {
					setNotice(t("turnFailed"));
				} finally {
					setSending(false);
				}
			}
			async function accept(patch) {
				if ((await onAccept(patch)).status !== "accepted") {
					setNotice(t("stalePatch"));
					return;
				}
				setPending((current) => current.filter((item) => item.blockId !== patch.blockId || item.baseRevision !== patch.baseRevision));
				setNotice(void 0);
			}
			function reject(patch) {
				setPending((current) => current.filter((item) => item !== patch));
				setNotice(void 0);
			}
			const chars = work.blocks.reduce((sum, block) => sum + [...block.text.trim()].length, 0);
			const hasDraftBody = work.blocks.some((block) => block.kind !== "cover" && block.text.trim().length > 0);
			const canPreview = work.channel === "wx";
			const view = canPreview && sheetView === "preview" ? "preview" : "draft";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-canvas",
				"data-canvas": "open",
				children: [mirror !== void 0 && work.sessionId !== void 0 && work.sessionId.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LiveTalk, {
					t,
					work,
					port: mirror,
					buildPrompt: buildPrompt ?? ((instruction) => briefPrompt(work.brief, { instruction })),
					selectionQuote: quote?.quote,
					...quote !== void 0 ? { selection: quote } : {},
					onClearSelection: clearSelection,
					...onAdopt !== void 0 ? { onAdopt } : {},
					...onRebuildSession !== void 0 ? { onRebuild: onRebuildSession } : {},
					...versions !== void 0 ? { nextVersion: (versions[0]?.n ?? 0) + 1 } : {},
					...currentVersion !== void 0 ? { currentVersion } : {},
					...materialChars !== void 0 ? { materialChars } : {},
					...materialKey !== void 0 ? { materialKey } : {},
					...startSignal !== void 0 ? { startSignal } : {},
					...startInstruction !== void 0 ? { startInstruction } : {}
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: "dsh-matrix-studio-talk",
					"aria-label": t("talk"),
					onSubmit: (event) => {
						send(event);
					},
					"data-talk": "offline",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							"data-bound-session": work.sessionId ?? "",
							children: work.sessionId === void 0 ? t("sessionMissing") : t("boundSession", { id: work.sessionId })
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-matrix-studio-transcript",
							"aria-label": t("transcript"),
							children: lines.map((line, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								"data-role": line.role,
								"data-line-block": line.selection?.blockId ?? "",
								"data-line-revision": line.selection !== void 0 ? String(line.selection.revision) : "",
								"data-line-quote": line.selection?.quote ?? "",
								children: line.text
							}, `${line.role}-${index}`))
						}),
						quote !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dsh-matrix-studio-quote",
							"data-selection": quote.blockId,
							"data-revision": quote.revision,
							"data-quote": quote.quote,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: quote.quote }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: clearSelection,
								children: t("clearSelection")
							})]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-hint",
							"data-selection": "none",
							children: t("noBlockSelected")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "dsh-matrix-studio-ask",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("askBlock") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								"aria-label": t("askBlock"),
								placeholder: t("askPlaceholder"),
								rows: 3,
								value: draft,
								onChange: (event) => {
									setDraft(event.target.value);
								},
								onKeyDown: (event) => {
									if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
										event.preventDefault();
										event.currentTarget.form?.requestSubmit();
									}
								}
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-matrix-studio-actions",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "dsh-matrix-studio-primary",
								disabled: sending,
								children: t("sendTurn")
							})
						}),
						notice !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "dsh-matrix-studio-alert",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: notice })
						}) : null
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-canvas-main",
					children: [brief, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
						className: "dsh-matrix-studio-sheet",
						"aria-label": t("draft"),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-sheet-head",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-sheet-title",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsh-matrix-studio-sheet-view",
										role: "tablist",
										"aria-label": t("viewSwitch"),
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											role: "tab",
											"data-view": "draft",
											"aria-selected": view === "draft",
											onClick: () => {
												setSheetView("draft");
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
												name: "file",
												size: 12
											}), t("draft")]
										}), canPreview ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											role: "tab",
											"data-view": "preview",
											"aria-selected": view === "preview",
											title: t("previewToggleHint"),
											onClick: () => {
												setSheetView("preview");
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
												name: "phone",
												size: 12
											}), t("previewToggle")]
										}) : null]
									}), chars > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-sheet-count",
										children: t("workChars", { n: chars })
									}) : null]
								}), actions]
							}),
							versions !== void 0 && onReadVersion !== void 0 && onRestoreVersion !== void 0 && onCompareVersion !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(VersionStrip, {
								t,
								versions,
								current: currentVersion,
								loading: versionsLoading === true,
								error: versionsError,
								reading: readingVersion,
								comparing: comparingVersion,
								onRead: onReadVersion,
								onRestore: onRestoreVersion,
								onCompare: onCompareVersion
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-matrix-studio-sheet-body",
								"data-sheet-view": view,
								role: "tabpanel",
								children: view === "preview" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PhonePreview, {
									t,
									title,
									blocks: reading ?? work.blocks,
									...previewTheme === void 0 ? {} : { theme: previewTheme },
									...linksKept === void 0 ? {} : { linksKept }
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Note, {
									t,
									work,
									arranged,
									selectedId: reading === void 0 ? quote?.blockId : void 0,
									pending: reading === void 0 ? pending : [],
									onChoose: reading === void 0 ? choose : () => void 0,
									onAccept: accept,
									onReject: reject,
									...reading !== void 0 ? { readonlyBlocks: reading } : {}
								}), diff !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(VersionDiff, {
									t,
									rows: [...diff]
								}) : null] })
							}),
							work.evidence.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-evidence-block",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("evidence") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
									className: "dsh-matrix-studio-evidence",
									"aria-label": t("evidence"),
									children: work.evidence.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
										name: "pin",
										size: 13
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: item.excerpt })] }, item.id))
								})]
							}) : null,
							publish !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PublishBar, {
								t,
								work,
								title,
								locked: pending.length > 0,
								publish
							}) : null,
							wxDraft !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WxDraftBar, {
								t,
								work,
								locked: pending.length > 0,
								hasBody: hasDraftBody,
								draft: wxDraft
							}) : null
						]
					})]
				})]
			});
		}
		function WxDraftBar({ t, work, locked, hasBody, draft }) {
			const [cover, setCover] = (0, react.useState)(void 0);
			const [askCover, setAskCover] = (0, react.useState)(false);
			const blockSource = work.blocks.find((block) => block.kind === "source")?.text ?? "";
			const [sourceWork, setSourceWork] = (0, react.useState)(work.id);
			const [sourceUrl, setSourceUrl] = (0, react.useState)(blockSource);
			const [author, setAuthor] = (0, react.useState)(draft.author ?? "");
			const [openComment, setOpenComment] = (0, react.useState)(draft.openComment === true);
			const [fansOnly, setFansOnly] = (0, react.useState)(draft.fansOnlyComment === true);
			const [digest, setDigest] = (0, react.useState)(draft.digest ?? "");
			if (work.id !== sourceWork) {
				setSourceWork(work.id);
				setSourceUrl(work.blocks.find((block) => block.kind === "source")?.text ?? "");
				setAuthor(draft.author ?? "");
				setOpenComment(draft.openComment === true);
				setFansOnly(draft.fansOnlyComment === true);
				setDigest(draft.digest ?? "");
			}
			if (!draft.available) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-draft-closed",
				"data-draft": "closed",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-draft-closed-copy",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
						name: "alert",
						size: 15
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("draftUnavailable")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "open-config",
					onClick: draft.onOpenConfig,
					children: t("openConfig")
				})]
			});
			if (work.status === "已交付" || work.status === "待复核" && work.receipt?.fidelity === "unread") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DraftReceipt, {
				t,
				work,
				...draft.onRecheck === void 0 ? {} : { onRecheck: draft.onRecheck }
			});
			async function chooseCover(event) {
				const file = event.target.files?.[0];
				if (file === void 0 || file.type !== "image/jpeg" && file.type !== "image/png") {
					setCover(void 0);
					setAskCover(true);
					return;
				}
				const bytes = new Uint8Array(await file.arrayBuffer());
				if (bytes.length === 0 || bytes.length > 2e6) {
					setCover(void 0);
					setAskCover(true);
					return;
				}
				let binary = "";
				for (const byte of bytes) binary += String.fromCharCode(byte);
				setCover({
					filename: file.name,
					mime: file.type,
					base64: btoa(binary)
				});
				setAskCover(false);
			}
			const gate = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-draft-gate",
				"data-draft": "ready",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "dsh-matrix-studio-draft-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("draftGateTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							children: t("draftGateHint")
						})] }), draft.version !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-chip",
							"data-draft-version": draft.version,
							children: t("draftVersion", { n: draft.version })
						}) : null]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-draft-layout",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "dsh-matrix-studio-cover-drop",
							"data-has-cover": cover !== void 0 ? "true" : "false",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/jpeg,image/png",
								"data-action": "upload-cover",
								"aria-label": t("uploadCover"),
								onChange: (event) => {
									chooseCover(event);
								}
							}), cover !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-cover-preview",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
									src: `data:${cover.mime};base64,${cover.base64}`,
									alt: cover.filename,
									className: "dsh-matrix-studio-cover-thumb"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-cover-meta",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dsh-matrix-studio-cover-badge",
											"data-cover": "chosen",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
												name: "check",
												size: 12
											}), t("coverChosen")]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-cover-name",
											children: cover.filename
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-cover-replace",
											children: t("coverReplace")
										})
									]
								})]
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-cover-empty",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-cover-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
											name: "image",
											size: 20
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-cover-title",
										children: t("coverDropTitle")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-hint",
										children: t("coverDropHint")
									})
								]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-matrix-studio-draft-fields",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-draft-grid",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-cover-picker",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("authorLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											"aria-label": t("authorLabel"),
											"data-action": "draft-author",
											maxLength: 16,
											value: author,
											onChange: (event) => {
												const next = event.target.value;
												setAuthor(next);
												draft.onSettings?.({
													author: next,
													openComment,
													fansOnlyComment: fansOnly
												});
											}
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-cover-picker",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("sourceUrl") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											"aria-label": t("sourceUrl"),
											"data-action": "source-url",
											value: sourceUrl,
											placeholder: draft.defaultSourceUrl ?? t("sourceUrlHint"),
											onChange: (event) => {
												setSourceUrl(event.target.value);
											}
										})]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dsh-matrix-studio-cover-picker",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("digestLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										"aria-label": t("digestLabel"),
										"data-action": "draft-digest",
										maxLength: 120,
										value: digest,
										placeholder: t("digestPlaceholder"),
										onChange: (event) => {
											setDigest(event.target.value);
										}
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-draft-toggles",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-check",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("openComment") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											"aria-label": t("openComment"),
											"data-action": "draft-open-comment",
											type: "checkbox",
											checked: openComment,
											onChange: (event) => {
												const next = event.target.checked;
												setOpenComment(next);
												draft.onSettings?.({
													author,
													openComment: next,
													fansOnlyComment: fansOnly
												});
											}
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-check",
										"data-locked": openComment ? "false" : "true",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("fansOnlyComment") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											"aria-label": t("fansOnlyComment"),
											"data-action": "draft-fans-only",
											type: "checkbox",
											checked: openComment && fansOnly,
											disabled: !openComment,
											onChange: (event) => {
												const next = event.target.checked;
												setFansOnly(next);
												draft.onSettings?.({
													author,
													openComment,
													fansOnlyComment: next
												});
											}
										})]
									})]
								})
							]
						})]
					}),
					draft.staleVersion === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						"data-draft": "stale-version",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("draftStaleVersion") })
					}) : null,
					draft.styleUnverified === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						"data-draft": "style-unverified",
						children: t("styleUnverified")
					}) : null,
					locked ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("deliverNeedsClean")
					}) : null,
					askCover ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						"data-draft": "needs-cover",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("needCover") })
					}) : null,
					draft.notice !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: draft.notice })
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-draft-foot",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-hint",
							children: t("draftStop")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-matrix-studio-primary dsh-matrix-studio-wx-deliver",
							"data-action": "write-draft",
							disabled: locked,
							onClick: () => {
								if (locked) return;
								if (cover === void 0) {
									setAskCover(true);
									return;
								}
								setAskCover(false);
								draft.onWrite(cover, sourceUrl, draft.version, {
									author,
									openComment,
									fansOnlyComment: fansOnly,
									digest
								});
							},
							children: t("writeDraft")
						})]
					})
				]
			});
			if (!hasBody && work.status === "创作中") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
				className: "dsh-matrix-studio-draft-fold",
				"data-draft-fold": "collapsed",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-matrix-studio-draft-fold-title",
					children: t("draftGateTitle")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-matrix-studio-hint",
					children: t("draftGateFold")
				})] }), gate]
			});
			return gate;
		}
		function bodyText(work) {
			return work.blocks.filter((block) => block.kind === "paragraph").map((block) => block.text.trim()).filter((text) => text.length > 0).join("\n\n");
		}
		function PublishBar({ t, work, title, locked, publish }) {
			if (publish.blocked !== void 0) {
				const message = publish.blocked === "captcha" ? t("failureCaptcha") : t("failureLoggedOut");
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					"data-publish": "blocked",
					"data-failure": publish.blocked,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: message })
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						"data-action": "open-config",
						onClick: publish.onOpenConfig,
						children: t("openConfig")
					})]
				});
			}
			if (work.status === "待复核") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				"data-publish": "review",
				children: t("reviewStopped")
			});
			if (work.status === "已交付") return null;
			if (work.status === "待确认") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				"data-publish": "ready",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("publishReady")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-preview",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("publishAccount") }),
								" ",
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
									"data-publish-account": "",
									children: publish.account ?? ""
								})
							] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
								"data-publish-title": "",
								children: title
							}) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								"data-publish-body": "",
								children: bodyText(work)
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-matrix-studio-primary",
						"data-action": "confirm-submit",
						disabled: locked,
						onClick: publish.onSubmit,
						children: t("confirmSubmit")
					}),
					locked ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("deliverNeedsClean")
					}) : null,
					publish.notice !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: publish.notice })
					}) : null
				]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				"data-publish": "fill",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-matrix-studio-primary",
						"data-action": "deliver",
						disabled: locked,
						onClick: publish.onFill,
						children: t("deliver")
					}),
					locked ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("deliverNeedsClean")
					}) : null,
					publish.notice !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "dsh-matrix-studio-alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: publish.notice })
					}) : null
				]
			});
		}
		function Note({ t, work, arranged, selectedId, pending, onChoose, onAccept, onReject, readonlyBlocks }) {
			if (readonlyBlocks !== void 0) {
				const older = arrangeBlocks(work.channel, readonlyBlocks.map((block) => ({ ...block })));
				const shown = [
					older.title,
					older.digest,
					older.source,
					...older.body,
					older.tags
				].filter((block) => block !== void 0);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-note",
					"data-layout": work.channel,
					"data-note": "readonly",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							"data-readonly-note": "",
							children: t("versionReadonly")
						}),
						shown.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							children: t("noBlocks")
						}) : null,
						shown.map((block) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-matrix-studio-block-wrap",
							"data-kind": block.kind,
							"data-readonly": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-matrix-studio-block",
								"data-block-id": block.id,
								"data-kind": block.kind,
								"data-revision": block.revision,
								children: block.text
							})
						}, block.id))
					]
				});
			}
			const blocks = [
				arranged.cover,
				arranged.title,
				arranged.digest,
				arranged.source,
				...arranged.paragraphs,
				arranged.tags
			].filter((block) => block !== void 0);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-note",
				"data-layout": work.channel,
				children: [
					arranged.cover !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-matrix-studio-cover",
						"data-kind": "cover",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BlockView, {
							t,
							block: arranged.cover,
							selected: selectedId === arranged.cover.id,
							pending,
							onChoose,
							onAccept,
							onReject
						})
					}) : null,
					blocks.filter((block) => block.kind !== "cover").map((block) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BlockView, {
						t,
						block,
						selected: selectedId === block.id,
						pending,
						onChoose,
						onAccept,
						onReject
					}, block.id)),
					blocks.length === 0 ? work.channel === "wx" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-sheet-empty",
						"data-empty": "blocks",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-sheet-empty-mark",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
									name: "file",
									size: 20
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-sheet-empty-title",
								children: t("sheetEmptyTitle")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								children: t("sheetEmptyHint")
							})
						]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("noBlocks")
					}) : null
				]
			});
		}
		function BlockView({ t, block, selected, pending, onChoose, onAccept, onReject }) {
			const patch = pending.find((item) => item.blockId === block.id);
			const stale = patch !== void 0 && patch.baseRevision !== block.revision;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(block.kind === "title" ? "h3" : "div", {
				className: "dsh-matrix-studio-block-wrap",
				"data-kind": block.kind,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dsh-matrix-studio-block",
					"data-block-id": block.id,
					"data-kind": block.kind,
					"data-revision": block.revision,
					"aria-pressed": selected,
					"aria-label": block.text.length > 0 ? void 0 : t("emptyCover"),
					onClick: () => {
						onChoose(block.id);
					},
					children: block.text
				}), patch !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-suggest",
					"data-suggest": block.id,
					"data-state": stale ? "stale" : "pending",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: patch.replacement }),
						stale ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							children: t("stalePatch")
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dsh-matrix-studio-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-matrix-studio-primary",
								"data-action": "accept",
								"data-block-id": block.id,
								onClick: () => {
									onAccept(patch);
								},
								children: t("acceptPatch")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-action": "reject",
								"data-block-id": block.id,
								onClick: () => {
									onReject(patch);
								},
								children: t("rejectPatch")
							})]
						})
					]
				}) : null]
			});
		}
		/**
		* Put the catalog above the workspace when the panel is below the compact threshold.
		* At or above it, the catalog sits to the left of the workspace.
		* @param width - measured panel width in CSS pixels.
		*/
		function layoutForWidth(width) {
			if (!Number.isFinite(width) || width < 720) return "stack";
			return "split";
		}
		/** The creation workspace restyle is appended last so it wins over the skeleton. */
		const studioCss = `
.dsh-matrix-studio {
  --ms-accent-soft: color-mix(in srgb, var(--dsw-alias-link) 14%, transparent);
  box-sizing: border-box;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: stretch;
  gap: 0.8rem;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: auto;
  padding: 0.85rem 1rem 1rem;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size, 13px);
  line-height: 1.5;
}
.dsh-matrix-studio *,
.dsh-matrix-studio *::before,
.dsh-matrix-studio *::after {
  box-sizing: border-box;
}
[data-platform='darwin'] .dsh-matrix-studio-main {
  padding-top: var(--dsh-frame-top-clearance, 0px);
}
.dsh-matrix-studio[data-layout="split"] {
  overflow: hidden;
}
.dsh-matrix-studio button {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  margin: 0;
  padding: 0.35rem 0.7rem;
  font: inherit;
  line-height: 1.3;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: var(--dsw-radius-sm, 8px);
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio button:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-matrix-studio button:focus-visible,
.dsh-matrix-studio input:focus-visible,
.dsh-matrix-studio textarea:focus-visible {
  outline: 2px solid var(--dsw-alias-link);
  outline-offset: 2px;
}
.dsh-matrix-studio-glyph {
  display: block;
  flex: none;
}
.dsh-matrix-studio-shell {
  display: flex;
  flex: 1 1 auto;
  gap: 0.75rem;
  min-width: 0;
  min-height: 0;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-shell {
  flex-direction: row;
  align-items: stretch;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-shell {
  flex-direction: column;
}
.dsh-matrix-studio-catalog {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
  min-height: 0;
  padding: 0.85rem 0.6rem 0.9rem;
  border-radius: var(--dsw-radius-lg, 16px);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5.5%, var(--dsw-alias-bg-base));
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-catalog {
  flex: 0 0 12.5rem;
  width: 12.5rem;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-catalog {
  flex: none;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.6rem;
  padding: 0.6rem 0.7rem;
}
.dsh-matrix-studio-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.35rem 0.2rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-brand {
  padding: 0 0.35rem 0 0;
}
.dsh-matrix-studio-logo {
  display: grid;
  place-items: center;
  width: 1.85rem;
  height: 1.85rem;
  border-radius: 0.6rem;
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-info-fill);
  box-shadow: 0 1px 0 color-mix(in srgb, white 24%, transparent) inset;
}
.dsh-matrix-studio-tree,
.dsh-matrix-studio-tree ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.dsh-matrix-studio-tree {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-tree,
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-tree > li {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.15rem;
}
.dsh-matrix-studio-tree ul {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  margin: 0.1rem 0 0.25rem;
  padding-left: 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-tree ul,
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-tree ul ul {
  flex-direction: row;
  flex-wrap: wrap;
  margin: 0;
  padding-left: 0;
}
/* One row per tree node: the disclosure triangle, then the label button. */
.dsh-matrix-studio-row {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  min-width: 0;
}
/* Indentation comes from the level, so every domain sits at the same left edge. */
.dsh-matrix-studio-row[data-level="2"] {
  padding-left: 0.75rem;
}
.dsh-matrix-studio-row[data-level="3"] {
  padding-left: 1.5rem;
}
/* The narrow strip is a row of names, so the level no longer indents it. */
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-row {
  padding-left: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-caret,
.dsh-matrix-studio-caret-space {
  display: grid;
  place-items: center;
  flex: none;
  box-sizing: border-box;
  width: 1.35rem;
  height: 1.35rem;
  padding: 0;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: inherit;
}
.dsh-matrix-studio .dsh-matrix-studio-caret:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-matrix-studio-caret::before {
  content: "";
  width: 0;
  height: 0;
  border-left: 0.32rem solid var(--dsw-alias-label-tertiary);
  border-top: 0.24rem solid transparent;
  border-bottom: 0.24rem solid transparent;
  transition: transform 140ms ease;
}
.dsh-matrix-studio-caret[data-open="true"]::before {
  transform: rotate(90deg);
}
/* The label takes the rest of the row, so every level starts and ends the same.
   justify-content is repeated because the shared button rule centres by default. */
.dsh-matrix-studio .dsh-matrix-studio-row > .dsh-matrix-studio-node {
  flex: 1 1 auto;
  justify-content: flex-start;
  width: auto;
  min-width: 0;
}
.dsh-matrix-studio-node {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.4rem;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  min-height: 1.85rem;
  padding: 0.3rem 0.5rem;
  border-radius: var(--dsw-radius-sm, 8px);
  color: var(--dsw-alias-label-secondary);
  text-align: start;
  white-space: nowrap;
}
.dsh-matrix-studio .dsh-matrix-studio-node {
  justify-content: flex-start;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-node {
  flex: none;
  width: auto;
}
.dsh-matrix-studio-node:hover {
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-node[data-level="1"] {
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-node[data-level="1"][data-enabled="false"] {
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-node[data-level="2"] {
  font-weight: 500;
}
.dsh-matrix-studio-leaf {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-node[data-domain-node="media"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-done-primary);
}
.dsh-matrix-studio-node[data-domain-node="stock"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-node[data-domain-node="office"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-button-info-fill);
}
.dsh-matrix-studio-node[data-domain-node="commerce"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-matrix-studio-node[data-level="2"][data-channel="xhs"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-matrix-studio-node[data-level="2"][data-channel="wx"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-node[data-page-tab="config"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-done-primary);
}
.dsh-matrix-studio-node[data-page-tab="create"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-node[aria-current="true"] {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-3);
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.1),
    0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-leaf[aria-current="true"] {
  color: var(--dsw-alias-label-primary);
  border-radius: 999px;
  box-shadow: 0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-desk {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  padding: 0.65rem 0.9rem 1rem;
  border-radius: var(--dsw-radius-lg, 16px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-desk {
  min-height: 14rem;
}
.dsh-matrix-studio-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.65rem;
  padding-bottom: 0.7rem;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-matrix-studio-account-bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.4rem;
  margin-left: auto;
}
.dsh-matrix-studio-accounts {
  position: relative;
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger {
  gap: 0.55rem;
  max-width: 100%;
  padding: 0.18rem 0.18rem 0.18rem 0.7rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);
  white-space: nowrap;
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger[aria-expanded="true"] {
  box-shadow: inset 0 0 0 1px var(--dsw-alias-link);
}
.dsh-matrix-studio-account-current {
  display: inline-flex;
  align-items: baseline;
  gap: 0.35rem;
  min-width: 0;
}
.dsh-matrix-studio-account-label {
  font-weight: 600;
}
.dsh-matrix-studio-account-mask {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}
.dsh-matrix-studio-account-cue {
  display: inline-flex;
  align-items: center;
  gap: 0.12rem;
  padding: 0.28rem 0.5rem 0.28rem 0.62rem;
  border-radius: 999px;
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-info-fill);
  font-size: 12px;
  font-weight: 650;
  line-height: 1;
}
.dsh-matrix-studio-account-cue .dsh-matrix-studio-glyph {
  transition: transform 140ms ease;
}
.dsh-matrix-studio-account-trigger[aria-expanded="true"] .dsh-matrix-studio-account-cue .dsh-matrix-studio-glyph {
  transform: rotate(180deg);
}
.dsh-matrix-studio button.dsh-matrix-studio-account-add {
  padding: 0.32rem 0.75rem;
  border-radius: 999px;
  white-space: nowrap;
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-account-menu {
  position: absolute;
  z-index: 2;
  top: calc(100% + 0.25rem);
  right: 0;
  min-width: 12rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.35rem;
  border-radius: 0.6rem;
  background: var(--dsw-alias-bg-layer-1);
  border: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-matrix-studio-account-menu button {
  justify-content: flex-start;
  width: 100%;
}
.dsh-matrix-studio-account-menu button[aria-current="true"] {
  font-weight: 650;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-matrix-studio-dialog {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  align-self: flex-start;
  gap: 0.75rem;
  width: min(100%, 28rem);
  margin: 0.9rem 0 0;
  padding: 0.95rem 1rem 1rem;
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-path {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  margin: 0;
  font-size: 1.02rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.dsh-matrix-studio-path > span:last-child > span:last-child {
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-slash {
  color: var(--dsw-alias-label-tertiary);
  font-weight: 400;
}
.dsh-matrix-studio-current {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-matrix-studio button.dsh-matrix-studio-back {
  min-height: 1.8rem;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-head-new {
  margin-left: auto;
}

.dsh-matrix-studio-muted {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-hint,
.dsh-matrix-studio-note {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 1.5;
}
.dsh-matrix-studio-lead {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  line-height: 1.55;
}
.dsh-matrix-studio-kicker {
  margin: 0 0 0.15rem;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-soon {
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg, 16px);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-matrix-studio-count {
  min-width: 1.3rem;
  height: 1.3rem;
  padding: 0 0.35rem;
  display: inline-grid;
  place-items: center;
  border-radius: 999px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-matrix-studio-counts-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
  gap: 0.55rem;
}
.dsh-matrix-studio button.dsh-matrix-studio-card {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.4rem;
  min-height: 2.6rem;
  padding: 0.55rem 0.75rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-weight: 500;
}
.dsh-matrix-studio button.dsh-matrix-studio-card:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-matrix-studio button.dsh-matrix-studio-card[aria-pressed="true"] {
  color: var(--dsw-alias-label-primary);
  border-color: color-mix(in srgb, var(--ms-status, var(--dsw-alias-link)) 55%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--ms-status, var(--dsw-alias-link)) 12%, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio-card[data-status-card="创作中"] { --ms-status: var(--dsw-alias-state-business-primary); }
.dsh-matrix-studio-card[data-status-card="待确认"] { --ms-status: var(--dsw-alias-state-warn-primary); }
.dsh-matrix-studio-card[data-status-card="已交付"] { --ms-status: var(--dsw-alias-state-success-primary); }
.dsh-matrix-studio-card[data-status-card="待复核"] { --ms-status: var(--dsw-alias-state-done-primary); }
.dsh-matrix-studio-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.dsh-matrix-studio-table th {
  padding: 0.35rem 0.5rem;
  text-align: start;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary);
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-matrix-studio-table td {
  padding: 0.4rem 0.5rem;
  text-align: start;
  vertical-align: middle;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-matrix-studio-table th:last-child,
.dsh-matrix-studio-table td:last-child {
  width: 1%;
  white-space: nowrap;
}
.dsh-matrix-studio-work-row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-matrix-studio-work-row[data-current="true"] {
  background: var(--ms-accent-soft);
}
.dsh-matrix-studio button.dsh-matrix-studio-work {
  justify-content: flex-start;
  width: auto;
  min-width: 0;
  padding: 0.2rem 0.25rem;
  border-radius: var(--dsw-radius-sm, 8px);
  text-align: start;
  background: transparent;
}
.dsh-matrix-studio-work-actions {
  display: inline-flex;
  flex: none;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.1rem;
  margin-left: 0.35rem;
}
.dsh-matrix-studio-work-actions button {
  min-height: 1.55rem;
  padding: 0.12rem 0.42rem;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio button.dsh-matrix-studio-danger {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-matrix-studio-rename {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.35rem;
  min-width: 0;
  padding: 0.45rem;
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--ms-accent-soft);
  box-shadow: inset 2.5px 0 0 var(--dsw-alias-link);
}
.dsh-matrix-studio-rename input {
  width: 100%;
  padding: 0.4rem 0.5rem;
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-base);
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-rename-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.25rem;
}
.dsh-matrix-studio-rename button {
  flex: none;
  min-height: 1.7rem;
  padding: 0.15rem 0.55rem;
  font-size: 12px;
}
.dsh-matrix-studio-work-title {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  max-width: 100%;
  font-weight: 600;
}
.dsh-matrix-studio-work-title > button {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-matrix-studio-dot,
.dsh-matrix-studio-status::before {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: var(--ms-status, var(--dsw-alias-label-tertiary));
  flex: none;
}
.dsh-matrix-studio-work[data-status="创作中"],
.dsh-matrix-studio-status[data-status="创作中"],
.dsh-matrix-studio-dot[data-status="创作中"] { --ms-status: var(--dsw-alias-state-business-primary); }
.dsh-matrix-studio-work[data-status="待确认"],
.dsh-matrix-studio-status[data-status="待确认"],
.dsh-matrix-studio-dot[data-status="待确认"] { --ms-status: var(--dsw-alias-state-warn-primary); }
.dsh-matrix-studio-work[data-status="已交付"],
.dsh-matrix-studio-status[data-status="已交付"],
.dsh-matrix-studio-dot[data-status="已交付"] { --ms-status: var(--dsw-alias-state-success-primary); }
.dsh-matrix-studio-work[data-status="待复核"],
.dsh-matrix-studio-status[data-status="待复核"],
.dsh-matrix-studio-dot[data-status="待复核"] { --ms-status: var(--dsw-alias-state-done-primary); }
.dsh-matrix-studio .dsh-matrix-studio-work:hover,
.dsh-matrix-studio .dsh-matrix-studio-work[aria-current="true"],
.dsh-matrix-studio .dsh-matrix-studio-work[aria-current="true"]:hover {
  background: transparent;
  box-shadow: none;
}
.dsh-matrix-studio .dsh-matrix-studio-work[aria-current="true"] {
  color: var(--dsw-alias-link);
}
.dsh-matrix-studio-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  align-self: center;
  text-align: center;
  gap: 0.35rem;
  width: min(100%, 18rem);
  padding: 1.5rem 0.75rem 1rem;
}
.dsh-matrix-studio-empty .dsh-matrix-studio-muted {
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.dsh-matrix-studio-empty-mark,
.dsh-matrix-studio-soon-mark,
.dsh-matrix-studio-stat-icon {
  display: grid;
  place-items: center;
  flex: none;
  border-radius: 0.85rem;
}
.dsh-matrix-studio-empty-mark,
.dsh-matrix-studio-soon-mark {
  width: 3.15rem;
  height: 3.15rem;
  margin-bottom: 0.2rem;
  color: var(--dsw-alias-link);
  background: var(--ms-accent-soft);
}
.dsh-matrix-studio-soon-mark[data-tone="media"] {
  color: var(--dsw-alias-state-done-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-done-primary) 16%, transparent);
}
.dsh-matrix-studio-soon-mark[data-tone="stock"] {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent);
}
.dsh-matrix-studio-soon-mark[data-tone="office"] {
  color: var(--dsw-alias-button-info-fill);
  background: color-mix(in srgb, var(--dsw-alias-button-info-fill) 16%, transparent);
}
.dsh-matrix-studio-soon-mark[data-tone="commerce"] {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary {
  flex: none;
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-info-fill);
  font-weight: 600;
  white-space: nowrap;
  border-radius: 999px;
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 24%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary:hover {
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-info-hover);
}
.dsh-matrix-studio-page {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 0.85rem;
  min-height: 0;
  padding-top: 0.95rem;
}
.dsh-matrix-studio-page > .dsh-matrix-studio-empty {
  flex: 1 1 auto;
  justify-content: center;
}
.dsh-matrix-studio-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13.5rem, 1fr));
  gap: 0.7rem;
}
.dsh-matrix-studio-stat {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin: 0;
  padding: 0.85rem 0.9rem 0.95rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent), transparent 42%),
    var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-stat[data-state="unavailable"] {
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent), transparent 46%),
    var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-stat header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}
.dsh-matrix-studio-stat p {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.55;
}
.dsh-matrix-studio-stat-icon {
  width: 1.85rem;
  height: 1.85rem;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-stat[data-state="unavailable"] .dsh-matrix-studio-stat-icon {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
}
.dsh-matrix-studio-badge {
  margin-left: auto;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--dsw-alias-state-warn-label);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent);
}
.dsh-matrix-studio-search {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  padding: 0.22rem 0.22rem 0.22rem 0.7rem;
  border-radius: 999px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio-search:focus-within {
  border-color: color-mix(in srgb, var(--dsw-alias-link) 55%, var(--dsw-alias-border-l2));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 18%, transparent);
}
.dsh-matrix-studio-search > .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio input {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
  margin: 0;
  padding: 0.4rem 0.15rem;
  font: inherit;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  border: 0;
  border-radius: 0;
}
.dsh-matrix-studio input::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-search input:focus-visible {
  outline: none;
}
.dsh-matrix-studio-result {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.65rem;
  min-width: 0;
  padding: 0.9rem 0.95rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-result-head {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  font-weight: 600;
  line-height: 1.45;
}
.dsh-matrix-studio-result-head .dsh-matrix-studio-glyph {
  margin-top: 0.15rem;
  color: var(--dsw-alias-link);
}
.dsh-matrix-studio [data-adapter="unavailable"] {
  margin: 0;
  padding: 0.55rem 0.7rem;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 32%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.5;
}
.dsh-matrix-studio-kept {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent);
}
.dsh-matrix-studio-kept .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-canvas {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(16rem, 0.85fr);
  gap: 0.85rem;
  align-items: start;
  min-width: 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-canvas {
  grid-template-columns: minmax(0, 1fr);
}
.dsh-matrix-studio-note {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  min-width: 0;
}
.dsh-matrix-studio-cover {
  min-height: 6.5rem;
  padding: 0.45rem;
  border-radius: var(--dsw-radius-md, 12px);
  background:
    linear-gradient(145deg, var(--ms-accent-soft), transparent 62%),
    color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-block-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
  margin: 0;
  font: inherit;
}
.dsh-matrix-studio-block-wrap[data-kind="title"] .dsh-matrix-studio-block {
  font-size: 1.05rem;
  font-weight: 600;
}
.dsh-matrix-studio-block {
  justify-content: flex-start;
  width: 100%;
  padding: 0.4rem 0.55rem;
  text-align: left;
  white-space: pre-wrap;
}
.dsh-matrix-studio-block[aria-pressed="true"] {
  background: var(--ms-accent-soft);
  box-shadow: inset 2px 0 0 var(--dsw-alias-link);
}
.dsh-matrix-studio-suggest {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
  margin: 0;
  padding: 0.55rem 0.65rem;
  border-radius: var(--dsw-radius-sm, 8px);
  background: color-mix(in srgb, var(--dsw-alias-link) 12%, transparent);
}
.dsh-matrix-studio-suggest p {
  margin: 0;
}
.dsh-matrix-studio-suggest[data-state="stale"] {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
}
.dsh-matrix-studio-talk {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  min-width: 0;
  padding: 0.9rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-transcript {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.dsh-matrix-studio-transcript p {
  margin: 0;
  padding: 0.5rem 0.65rem;
  border-radius: var(--dsw-radius-sm, 8px);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
}
.dsh-matrix-studio-transcript p[data-role="assistant"] {
  background: var(--ms-accent-soft);
}
.dsh-matrix-studio-quote {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.25rem 0.35rem 0.25rem 0.7rem;
  border-radius: 999px;
  background: var(--ms-accent-soft);
}
.dsh-matrix-studio-quote > span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-matrix-studio-ask {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}
.dsh-matrix-studio-ask > span {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio textarea {
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0.55rem 0.7rem;
  font: inherit;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 8px);
  resize: vertical;
}
.dsh-matrix-studio textarea::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.dsh-matrix-studio-sheet {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 1.05rem 1.05rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background:
    linear-gradient(180deg, var(--ms-accent-soft), transparent 2.6rem),
    var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-sheet h2,
.dsh-matrix-studio-sheet h3 {
  margin: 0;
  font: inherit;
}
.dsh-matrix-studio-sheet h2 {
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.35;
}
.dsh-matrix-studio-sheet-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: 0.35rem 0.85rem;
}
.dsh-matrix-studio-sheet-head h2 {
  flex: 0 1 auto;
  min-width: 0;
}
.dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions {
  padding-right: 0;
}
.dsh-matrix-studio-sheet h3 {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
.dsh-matrix-studio-chip,
.dsh-matrix-studio-status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.16rem 0.55rem;
  border-radius: 999px;
  font-size: 12px;
  line-height: 1.4;
}
.dsh-matrix-studio-chip {
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-status {
  padding-left: 0.45rem;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--ms-status, var(--dsw-alias-label-tertiary)) 14%, transparent);
}
.dsh-matrix-studio-evidence-block {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.dsh-matrix-studio-evidence {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
}
.dsh-matrix-studio-evidence li {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  padding: 0.55rem 0.7rem;
  border-radius: var(--dsw-radius-sm, 8px);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.5%, transparent);
}
.dsh-matrix-studio-evidence .dsh-matrix-studio-glyph {
  margin-top: 0.15rem;
  color: var(--dsw-alias-link);
}
.dsh-matrix-studio-note {
  max-width: 40rem;
}
.dsh-matrix-studio-soon {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  min-height: 12rem;
  overflow: auto;
  padding: 1.15rem 1.2rem 1.25rem;
}
.dsh-matrix-studio-soon-hero {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}
.dsh-matrix-studio-soon-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}
.dsh-matrix-studio-soon-hero .dsh-matrix-studio-soon-mark {
  margin-bottom: 0;
}
.dsh-matrix-studio-alert {
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  margin: 0;
  padding: 0.55rem 0.65rem;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 35%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, var(--dsw-alias-bg-base));
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-alert .dsh-matrix-studio-glyph {
  margin-top: 0.15rem;
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-matrix-studio-skeletons {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.dsh-matrix-studio-skeletons span {
  display: block;
  height: 2.7rem;
  border-radius: var(--dsw-radius-md, 12px);
  background: linear-gradient(
    90deg,
    var(--dsw-alias-bg-skeleton) 0%,
    color-mix(in srgb, var(--dsw-alias-label-primary) 8%, var(--dsw-alias-bg-skeleton)) 45%,
    var(--dsw-alias-bg-skeleton) 100%
  );
  background-size: 200% 100%;
  animation: dsh-matrix-studio-shimmer 1.15s ease-in-out infinite;
}
@keyframes dsh-matrix-studio-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
}
.dsh-matrix-studio-page {
  animation: dsh-matrix-studio-in 180ms ease;
}
@keyframes dsh-matrix-studio-shimmer {
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
}
.dsh-matrix-studio-qr {
  width: 11.5rem;
  height: 11.5rem;
  object-fit: contain;
  border-radius: var(--dsw-radius-sm, 8px);
  background: #fff;
}
.dsh-matrix-studio-notes {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.dsh-matrix-studio-note-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.55rem;
  padding: 0.85rem 0.9rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-note-card p,
.dsh-matrix-studio-preview p {
  margin: 0;
}
.dsh-matrix-studio-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 0.8rem;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-matrix-studio-preview {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.75rem 0.8rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio button:disabled {
  opacity: 0.45;
}
.dsh-matrix-studio-fields {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.7rem;
  max-width: 28rem;
}
.dsh-matrix-studio-fields label,
.dsh-matrix-studio-cover-picker {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.3rem;
  font-weight: 600;
}
.dsh-matrix-studio-fields fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.7rem;
}
.dsh-matrix-studio-fields legend {
  font-weight: 650;
  padding: 0;
}
.dsh-matrix-studio-fields label.dsh-matrix-studio-check {
  flex-direction: row;
  align-items: center;
  gap: 0.45rem;
  font-weight: 500;
}
.dsh-matrix-studio-fields label.dsh-matrix-studio-check input {
  width: auto;
}
.dsh-matrix-studio-section {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  margin-top: 1.15rem;
}
.dsh-matrix-studio-section h3 {
  margin: 0;
  font-size: 0.95rem;
}
.dsh-matrix-studio-fields input,
.dsh-matrix-studio-cover-picker input {
  width: min(100%, 24rem);
  padding: 0.45rem 0.7rem;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: inherit;
  font: inherit;
}
.dsh-matrix-studio [data-draft="ready"],
.dsh-matrix-studio [data-draft="closed"] {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.55rem;
  margin-top: 0.85rem;
}
.dsh-matrix-studio {
  --ms-line: color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
  --ms-line-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 26%, transparent);
  --ms-card: var(--dsw-alias-bg-layer-3, color-mix(in srgb, var(--dsw-alias-label-primary) 9%, var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base))));
  --ms-field: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, var(--dsw-alias-bg-base));
  padding: 0.7rem;
  gap: 0;
}
.dsh-matrix-studio-shell {
  gap: 0.65rem;
}
.dsh-matrix-studio-catalog {
  gap: 0.4rem;
  padding: 0.75rem 0.55rem 0.85rem;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3.2%, var(--dsw-alias-bg-base));
  box-shadow: none;
  border: 1px solid var(--ms-line);
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-catalog {
  flex-basis: 14.5rem;
  width: 14.5rem;
}
.dsh-matrix-studio-brand {
  padding: 0.15rem 0.45rem 0.55rem;
  margin-bottom: 0.15rem;
  border-bottom: 1px solid var(--ms-line);
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-brand {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: 0;
}
.dsh-matrix-studio-logo {
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 0.5rem;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row {
  gap: 0.05rem;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-caret,
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-caret-space {
  order: 2;
  width: 1.15rem;
  height: 1.15rem;
  margin-left: 0.1rem;
}
/* The disclosure mark sits on the right, so depth is only this padding.
   Each step is one icon plus the label gap, which puts a child icon under its parent's text. */
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-level="2"] {
  padding-left: calc(15px + 0.4rem);
}
/* A stage has no icon. One more step puts its label under a channel label, not the domain label. */
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-kind="stage"] {
  padding-left: calc(2 * (15px + 0.4rem));
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-level="3"] {
  padding-left: calc(2 * (15px + 0.4rem));
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-level="3"] .dsh-matrix-studio-caret-space,
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-kind="stage"] .dsh-matrix-studio-caret-space {
  display: none;
}
.dsh-matrix-studio-node {
  min-height: 2rem;
  padding: 0.28rem 0.5rem;
  border-radius: 0.55rem;
}
.dsh-matrix-studio-node[data-level="3"] {
  min-height: 1.75rem;
  color: var(--dsw-alias-label-secondary);
  font-weight: 500;
}
.dsh-matrix-studio-node[data-page-tab] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-node:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-node[aria-current="true"] {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-link) 16%, transparent);
  box-shadow: inset 2px 0 0 var(--dsw-alias-link);
}
.dsh-matrix-studio-node[data-level="2"][aria-current="true"] {
  background: transparent;
  box-shadow: none;
  font-weight: 650;
}
.dsh-matrix-studio-node[data-page-tab][aria-current="true"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-link);
}
.dsh-matrix-studio-node.dsh-matrix-studio-leaf[aria-current="true"] {
  border-radius: 0.55rem;
  box-shadow: inset 2px 0 0 var(--dsw-alias-link);
}
.dsh-matrix-studio-node[aria-current="true"]:hover {
  background: color-mix(in srgb, var(--dsw-alias-link) 20%, transparent);
}
.dsh-matrix-studio-node[data-level="2"][aria-current="true"]:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-desk {
  padding: 1.05rem 1.25rem 1.35rem;
  border: 1px solid var(--ms-line);
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio-head {
  align-items: center;
  gap: 0.75rem 1rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid var(--ms-line);
}
.dsh-matrix-studio-heading {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  min-width: 0;
}
.dsh-matrix-studio-path {
  flex-direction: row;
  align-items: center;
  gap: 0;
  font-size: inherit;
  font-weight: 500;
  letter-spacing: 0;
}
.dsh-matrix-studio-crumb {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  min-width: 0;
  margin-left: 0.8rem;
  padding-left: 0.8rem;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: 0;
}
.dsh-matrix-studio-crumb::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 1px;
  height: 0.85rem;
  transform: translateY(-50%);
  background: var(--ms-line-strong);
}
.dsh-matrix-studio-path .dsh-matrix-studio-crumb-here {
  color: var(--dsw-alias-label-primary);
  font-weight: 550;
}
.dsh-matrix-studio-slash {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-weight: 400;
  line-height: 1;
  opacity: 1;
}
.dsh-matrix-studio-title {
  color: var(--dsw-alias-label-primary);
  font-size: 1.22rem;
  font-weight: 620;
  letter-spacing: -0.01em;
  line-height: 1.25;
  white-space: nowrap;
}
.dsh-matrix-studio-page {
  gap: 0.85rem;
  padding-top: 0.7rem;
}
.dsh-matrix-studio-config {
  max-width: 44rem;
}
.dsh-matrix-studio-lead {
  max-width: 40rem;
  font-size: 13px;
}
.dsh-matrix-studio-page-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.65rem 1rem;
}
.dsh-matrix-studio-page-tools .dsh-matrix-studio-lead,
.dsh-matrix-studio-page-tools .dsh-matrix-studio-hint {
  max-width: 36rem;
}
.dsh-matrix-studio-page-tools > button {
  min-height: 2rem;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  border: 1px solid var(--ms-line-strong);
  background: var(--ms-field);
}
.dsh-matrix-studio-banner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  width: 100%;
  padding: 0.75rem 0.9rem 0.75rem 1rem;
  border-radius: 12px;
  border: 1px solid var(--ms-line-strong);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  box-shadow: inset 3px 0 0 var(--dsw-alias-label-tertiary);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-banner[data-tone="ok"] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 38%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
  box-shadow: inset 3px 0 0 var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-banner[data-tone="warn"] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
  box-shadow: inset 3px 0 0 var(--dsw-alias-state-warn-primary);
}
.dsh-matrix-studio-banner > p {
  margin: 0;
  font-weight: 600;
  line-height: 1.45;
}
.dsh-matrix-studio-banner > p[data-mp-probe] {
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-masks:empty {
  display: none;
}
.dsh-matrix-studio-masks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.dsh-matrix-studio-masks p {
  margin: 0;
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-fields {
  align-items: stretch;
  gap: 0.75rem;
  width: 100%;
  max-width: none;
}
.dsh-matrix-studio .dsh-matrix-studio-fields fieldset {
  width: 100%;
  margin: 0;
  padding: 0.85rem 0.95rem 1rem;
  border: 1px solid var(--ms-line);
  border-radius: 14px;
  background: var(--ms-card);
  gap: 0.7rem;
}
.dsh-matrix-studio .dsh-matrix-studio-fields legend {
  float: none;
  width: 100%;
  padding: 0;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
}
.dsh-matrix-studio .dsh-matrix-studio-fields .dsh-matrix-studio-hint {
  max-width: none;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label:not(.dsh-matrix-studio-check) {
  width: 100%;
  gap: 0.35rem;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-field-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.7rem;
  width: 100%;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-field-grid {
  grid-template-columns: 1fr 1fr;
}
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"]) {
  width: 100%;
  min-height: 2.35rem;
  padding: 0.45rem 0.7rem;
  border-radius: 10px;
  border: 1px solid var(--ms-line-strong);
  background: var(--ms-field);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  box-shadow: none;
}
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"])::placeholder {
  color: var(--dsw-alias-label-tertiary);
  font-weight: 500;
}
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"]):hover {
  border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 32%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"]):focus,
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"]):focus-visible {
  outline: none;
  border-color: var(--dsw-alias-link);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 22%, transparent);
}
.dsh-matrix-studio-checks {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check {
  justify-content: space-between;
  width: 100%;
  min-height: 2.6rem;
  padding: 0.5rem 0.7rem;
  border-radius: 10px;
  font-weight: 550;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.5%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check[data-locked="true"] {
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-check-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.05rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input {
  appearance: none;
  flex: none;
  width: 2.05rem;
  height: 1.22rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 24%, transparent);
  position: relative;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input::after {
  content: "";
  position: absolute;
  top: 0.14rem;
  left: 0.14rem;
  width: 0.94rem;
  height: 0.94rem;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
  transition: transform 160ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input:checked {
  background: var(--dsw-alias-button-info-fill);
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input:checked::after {
  transform: translateX(0.82rem);
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input:focus-visible {
  outline: 2px solid var(--dsw-alias-link);
  outline-offset: 2px;
  box-shadow: none;
}
.dsh-matrix-studio-field-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-field-actions button {
  min-height: 2rem;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog {
  border-color: var(--ms-line);
  background: var(--ms-card);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog-title {
  margin: 0;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog [data-probe] {
  margin: 0;
  color: var(--dsw-alias-state-warn-primary);
  font-size: 12px;
  line-height: 1.5;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog label {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.35rem;
  width: 100%;
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input {
  width: 100%;
  min-height: 2.35rem;
  padding: 0.45rem 0.7rem;
  border-radius: 10px;
  border: 1px solid var(--ms-line-strong);
  background: var(--ms-field);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  box-shadow: none;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input:hover {
  border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 32%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input:focus,
.dsh-matrix-studio .dsh-matrix-studio-dialog input:focus-visible {
  outline: none;
  border-color: var(--dsw-alias-link);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 22%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog .dsh-matrix-studio-field-actions {
  justify-content: flex-end;
  margin-top: 0.15rem;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog .dsh-matrix-studio-field-actions button:not(.dsh-matrix-studio-primary) {
  min-height: 2.2rem;
  padding: 0.4rem 0.9rem;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog .dsh-matrix-studio-field-actions .dsh-matrix-studio-primary {
  min-height: 2.2rem;
  padding: 0.4rem 1.15rem;
}
.dsh-matrix-studio-config-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  max-width: 36rem;
}
.dsh-matrix-studio-form-bar {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-form-bar .dsh-matrix-studio-primary {
  min-height: 2.2rem;
  padding: 0.4rem 1.15rem;
}
.dsh-matrix-studio textarea {
  border: 1px solid var(--ms-line-strong);
  border-radius: 10px;
  background: var(--ms-field);
}
.dsh-matrix-studio textarea:focus,
.dsh-matrix-studio textarea:focus-visible {
  outline: none;
  border-color: var(--dsw-alias-link);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 22%, transparent);
}
.dsh-matrix-studio-counts-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.dsh-matrix-studio button.dsh-matrix-studio-card {
  flex: none;
  min-height: 2.15rem;
  padding: 0.28rem 0.8rem 0.28rem 0.35rem;
  border-radius: 999px;
  border: 1px solid var(--ms-line-strong);
  background: var(--ms-card);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio button.dsh-matrix-studio-card[aria-pressed="true"] {
  border-color: color-mix(in srgb, var(--ms-status, var(--dsw-alias-link)) 50%, var(--ms-line));
}
.dsh-matrix-studio-board .dsh-matrix-studio-table {
  border-collapse: separate;
  border-spacing: 0 0.4rem;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table th {
  border-bottom: 0;
  padding: 0 0.75rem 0.1rem;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td {
  border-bottom: 0;
  padding: 0.65rem 0.75rem;
  background: var(--ms-card);
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td:first-child {
  border-radius: 12px 0 0 12px;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td:last-child {
  border-radius: 0 12px 12px 0;
}
.dsh-matrix-studio-board .dsh-matrix-studio-work-row:hover td {
  background: color-mix(in srgb, var(--dsw-alias-link) 8%, var(--ms-card));
}
.dsh-matrix-studio-page > .dsh-matrix-studio-section {
  width: 100%;
  margin-top: 0;
  padding: 0.95rem 1rem 1.05rem;
  border: 1px solid var(--ms-line);
  border-radius: 14px;
  background: var(--ms-card);
}
.dsh-matrix-studio-section h3 {
  font-size: 14px;
  font-weight: 650;
}
.dsh-matrix-studio-stat[data-metric] p {
  font-size: 1.45rem;
  font-weight: 650;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-stat[data-metric] header {
  font-size: 12px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-stat[data-state="installed"] .dsh-matrix-studio-stat-icon,
.dsh-matrix-studio-stat[data-state="logged-in"] .dsh-matrix-studio-stat-icon {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
}
.dsh-matrix-studio-table tbody tr:hover td {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
}
@media (prefers-reduced-motion: reduce) {
  .dsh-matrix-studio,
  .dsh-matrix-studio * {
    animation: none !important;
    transition: none !important;
  }
}
/* Topic card (wx-pipeline). Collapsed once the work has a body. */
.dsh-matrix-studio-brief {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 10px;
  background: var(--dsw-alias-bg-secondary);
}
.dsh-matrix-studio-brief > h3 {
  margin: 0;
  font-size: 1.08em;
  font-weight: 600;
}
.dsh-matrix-studio-brief[data-brief="collapsed"] {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 0.4rem 0.6rem 0.4rem 0.85rem;
}
.dsh-matrix-studio-brief-summary {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
}
.dsh-matrix-studio-brief-summary span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 550;
}
.dsh-matrix-studio-brief-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.7fr) minmax(0, 0.7fr);
  gap: 0.5rem;
}
@media (max-width: 640px) {
  .dsh-matrix-studio-brief-row { grid-template-columns: 1fr; }
}
.dsh-matrix-studio-field {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}
.dsh-matrix-studio-field > span {
  font-size: 0.92em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-field > input,
.dsh-matrix-studio-field > textarea,
.dsh-matrix-studio-field > select {
  width: 100%;
  font: inherit;
  color: inherit;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 8px;
  padding: 0.3rem 0.5rem;
  resize: vertical;
}
.dsh-matrix-studio-brief-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
/* Live conversation mirror (wx-pipeline). */
.dsh-matrix-studio-talk[data-talk="live"] .dsh-matrix-studio-transcript {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 26rem;
  overflow-y: auto;
}
.dsh-matrix-studio-live-row {
  border-radius: 10px;
  padding: 0.35rem 0.6rem;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-mine {
  align-self: flex-end;
  max-width: 88%;
  background: var(--dsw-alias-bg-secondary);
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant {
  background: color-mix(in srgb, var(--dsw-alias-bg-secondary) 60%, transparent);
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-tool {
  font-size: 0.92em;
  color: var(--dsw-alias-label-secondary);
  border-left: 2px solid var(--dsw-alias-border-secondary);
  border-radius: 0 6px 6px 0;
  padding: 0.2rem 0.5rem;
}
.dsh-matrix-studio-live-row[data-stopped="true"] {
  opacity: 0.75;
  font-style: italic;
}
.dsh-matrix-studio-live-tool-line {
  font-family: var(--dsh-mono-font-family, ui-monospace, monospace);
}
/* Version strip (wx-pipeline). */
.dsh-matrix-studio-versions {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.4rem 0.6rem;
  border-bottom: 1px solid var(--dsw-alias-border-secondary);
  background: color-mix(in srgb, var(--dsw-alias-bg-secondary) 50%, transparent);
}
.dsh-matrix-studio-version-track {
  display: flex;
  gap: 0.35rem;
  overflow-x: auto;
  padding-bottom: 0.1rem;
}
.dsh-matrix-studio-version {
  flex: 0 0 auto;
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 999px;
  background: transparent;
  padding: 0.1rem 0.55rem;
  font-size: 0.92em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-version[data-current="true"] {
  border-color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.dsh-matrix-studio-version-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.94em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-version-actions {
  display: inline-flex;
  gap: 0.35rem;
}
.dsh-matrix-studio-version-diff {
  list-style: none;
  margin: 0.4rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 0.95em;
}
.dsh-matrix-studio-version-diff li {
  display: grid;
  grid-template-columns: 1rem minmax(0, 1fr);
  gap: 0.3rem;
}
.dsh-matrix-studio-version-diff li[data-diff="added"] {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-version-diff li[data-diff="removed"] {
  color: var(--dsw-alias-label-secondary);
  text-decoration: line-through;
}
.dsh-matrix-studio-diff-mark {
  font-family: var(--dsh-mono-font-family, ui-monospace, monospace);
  text-align: center;
}
.dsh-matrix-studio-adopt {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.35rem;
  padding-top: 0.35rem;
  border-top: 1px dashed var(--dsw-alias-border-secondary);
}
/* Materials on the topic card (wx-pipeline). */
.dsh-matrix-studio-brief-materials {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--dsw-alias-border-secondary);
}
.dsh-matrix-studio-brief-materials > header {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}
.dsh-matrix-studio-brief-materials .dsh-matrix-studio-actions {
  flex-wrap: wrap;
}
.dsh-matrix-studio-brief-materials input[data-field="material-link"] {
  flex: 1 1 16rem;
  min-width: 0;
  font: inherit;
  color: inherit;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 8px;
  padding: 0.3rem 0.5rem;
}
.dsh-matrix-studio-brief-paste {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.dsh-matrix-studio-brief-paste textarea {
  width: 100%;
  font: inherit;
  color: inherit;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 8px;
  padding: 0.35rem 0.5rem;
  resize: vertical;
}
.dsh-matrix-studio-materials {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.dsh-matrix-studio-materials li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.2rem 0.45rem;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-bg-secondary) 60%, transparent);
  font-size: 0.95em;
}
.dsh-matrix-studio-material-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-matrix-studio-materials li button {
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  padding: 0 0.2rem;
  cursor: pointer;
}
/* Sources page (wx-pipeline). */
.dsh-matrix-studio-tool-row {
  display: grid;
  grid-template-columns: minmax(9rem, 0.9fr) minmax(0, 2fr) auto;
  gap: 0.6rem;
  align-items: center;
  padding: 0.45rem 0;
  border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-secondary) 60%, transparent);
  font-size: 0.97em;
}
.dsh-matrix-studio-tool-row:last-child { border-bottom: 0; }
.dsh-matrix-studio-tool-name {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 550;
}
.dsh-matrix-studio-tool-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: 0 0 auto;
}
.dsh-matrix-studio-tool-dot[data-tone="ok"] { background: var(--dsw-alias-state-success-primary); }
.dsh-matrix-studio-tool-dot[data-tone="warn"] { background: #b47512; }
.dsh-matrix-studio-tool-dot[data-tone="bad"] { background: #a53434; }
.dsh-matrix-studio-tool-dot[data-tone="off"] { background: var(--dsw-alias-label-tertiary, #b6ada1); }
.dsh-matrix-studio-tool-detail {
  color: var(--dsw-alias-label-secondary);
  min-width: 0;
}
.dsh-matrix-studio-tool-action { justify-self: end; }
.dsh-matrix-studio-tool-buttons {
  display: inline-flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.dsh-matrix-studio-chip[data-tone="ok"] {
  color: var(--dsw-alias-state-success-primary);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent);
  border-radius: 999px;
  padding: 0 0.45rem;
  font-size: 0.9em;
}
@media (max-width: 640px) {
  .dsh-matrix-studio-tool-row { grid-template-columns: 1fr; gap: 0.2rem; }
  .dsh-matrix-studio-tool-action { justify-self: start; }
}
/* Phone preview (wx-pipeline). The frame is preview-only; nothing here is written. */
.dsh-matrix-studio-device-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.6rem 0;
  align-items: center;
}
.dsh-matrix-studio-device-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  justify-content: center;
  width: 100%;
}
.dsh-matrix-studio-device-controls label {
  display: flex;
  gap: 0.3rem;
  align-items: center;
  font-size: 0.92em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-device {
  flex: 0 0 auto;
  max-width: 375px;
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 22px;
  padding: 1.6rem 1.1rem 1.6rem;
  overflow-wrap: anywhere;
  box-shadow: 0 6px 18px rgb(0 0 0 / 12%);
}
.dsh-matrix-studio-device-notch {
  width: 74px;
  height: 5px;
  margin: -0.9rem auto 0.9rem;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.25;
}
.dsh-matrix-studio-device-title {
  margin: 0 0 0.8rem;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
}
.dsh-matrix-studio-device-body figure,
.dsh-matrix-studio-device-body img {
  max-width: 100%;
}
.dsh-matrix-studio-device-body img {
  height: auto;
}
.dsh-matrix-studio-copy {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  padding: 0.6rem 0;
}
/* Material confirmation before the first send that carries material. */
.dsh-matrix-studio-material-confirm {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 8px;
}

/* ==================================================================
   Editorial theme.

   The rules above keep the layout skeleton (grids, flex rows, scroll
   owners). This layer owns the look: one warm neutral ramp, an iris
   brand, a teal accent, and a 1.5x larger type scale with a visible
   hierarchy. Every tint is mixed from the host tokens, so the studio
   keeps working in both light and dark without a theme switch.
   ================================================================== */
.dsh-matrix-studio {
  --ms-brand: color-mix(in srgb, #6a5ae0 84%, var(--dsw-alias-label-primary));
  --ms-brand-deep: color-mix(in srgb, #6a5ae0 62%, var(--dsw-alias-label-primary));
  --ms-accent: color-mix(in srgb, #0f9d8b 80%, var(--dsw-alias-label-primary));
  --ms-amber: color-mix(in srgb, #d99b2b 86%, var(--dsw-alias-label-primary));
  --ms-rose: color-mix(in srgb, #d2495b 82%, var(--dsw-alias-label-primary));
  --ms-sky: color-mix(in srgb, #3a86c8 82%, var(--dsw-alias-label-primary));
  --ms-on-brand: #fff;

  --ms-panel: color-mix(in srgb, var(--dsw-alias-label-primary) 3.2%, var(--dsw-alias-bg-base));
  --ms-panel-2: color-mix(in srgb, var(--dsw-alias-label-primary) 6.4%, var(--dsw-alias-bg-base));
  --ms-brand-wash: color-mix(in srgb, #6a5ae0 9%, var(--dsw-alias-bg-base));
  --ms-brand-wash-2: color-mix(in srgb, #6a5ae0 17%, var(--dsw-alias-bg-base));
  --ms-line: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
  --ms-line-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 19%, transparent);
  --ms-field: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, var(--dsw-alias-bg-base));
  --ms-shadow-1: 0 1px 2px rgb(24 16 56 / 6%), 0 10px 24px -20px rgb(24 16 56 / 40%);
  --ms-shadow-2: 0 2px 5px rgb(24 16 56 / 7%), 0 22px 48px -28px rgb(24 16 56 / 52%);
  --ms-ring: 0 0 0 3px color-mix(in srgb, #6a5ae0 26%, transparent);

  gap: 0;
  padding: 0.9rem 1.05rem 1.15rem;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.62;
  font-feature-settings: "tnum" 0;
  background:
    radial-gradient(120% 60% at 6% -12%, color-mix(in srgb, #6a5ae0 10%, transparent), transparent 62%),
    radial-gradient(85% 55% at 102% -4%, color-mix(in srgb, #0f9d8b 7%, transparent), transparent 58%),
    var(--dsw-alias-bg-base);
  -webkit-font-smoothing: antialiased;
}
.dsh-matrix-studio ::-webkit-scrollbar {
  width: 9px;
  height: 9px;
}
.dsh-matrix-studio ::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
}
.dsh-matrix-studio ::-webkit-scrollbar-thumb:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 28%, transparent);
}
.dsh-matrix-studio ::-webkit-scrollbar-track {
  background: transparent;
}

/* --- Shell, catalog, brand ---------------------------------------- */
.dsh-matrix-studio-shell {
  gap: 0.8rem;
}
.dsh-matrix-studio-catalog {
  gap: 0.45rem;
  padding: 0.8rem 0.6rem 0.95rem;
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  background: linear-gradient(180deg, var(--ms-panel-2), var(--ms-panel) 15rem);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio-brand {
  gap: 0.55rem;
  padding: 0.1rem 0.45rem 0.65rem;
  margin-bottom: 0.15rem;
  border-bottom: 1px solid var(--ms-line);
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-logo {
  border-radius: 9px;
  color: var(--ms-on-brand);
  background: linear-gradient(140deg, var(--ms-brand), var(--ms-accent));
  box-shadow: 0 5px 12px -6px color-mix(in srgb, #6a5ae0 70%, transparent);
}
.dsh-matrix-studio-node {
  border-radius: 9px;
  font-weight: 520;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio-node:hover {
  background: var(--ms-panel-2);
}
.dsh-matrix-studio-node[aria-current="true"] {
  background: linear-gradient(90deg, var(--ms-brand-wash-2), var(--ms-brand-wash));
  box-shadow: inset 2.5px 0 0 var(--ms-brand);
}
.dsh-matrix-studio-node[data-level="2"][aria-current="true"] {
  color: var(--ms-brand);
  background: transparent;
  box-shadow: none;
}
.dsh-matrix-studio-node[data-level="2"][aria-current="true"]:hover {
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-node.dsh-matrix-studio-leaf[aria-current="true"] {
  box-shadow: inset 2.5px 0 0 var(--ms-brand);
}

/* --- Desk, header, breadcrumb ------------------------------------- */
.dsh-matrix-studio-desk {
  padding: 1.05rem 1.2rem 1.3rem;
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  background: linear-gradient(180deg, var(--ms-panel), var(--dsw-alias-bg-base) 11rem);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio-head {
  gap: 0.7rem 1rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid var(--ms-line);
}
.dsh-matrix-studio-title {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 1.45rem;
  font-weight: 660;
  letter-spacing: -0.018em;
  line-height: 1.2;
}
.dsh-matrix-studio-title::before {
  content: "";
  flex: none;
  width: 0.4rem;
  height: 1.2rem;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--ms-brand), var(--ms-accent));
}
.dsh-matrix-studio-crumb {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio .dsh-matrix-studio-path > span:last-child > span:last-child {
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio button.dsh-matrix-studio-back {
  min-height: 1.95rem;
  padding: 0.2rem 0.75rem;
  color: var(--dsw-alias-label-secondary);
  background: var(--ms-panel);
  box-shadow: inset 0 0 0 1px var(--ms-line);
}
.dsh-matrix-studio button.dsh-matrix-studio-back:hover {
  color: var(--ms-brand);
  background: var(--ms-brand-wash);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, #6a5ae0 35%, transparent);
}

/* --- Buttons ------------------------------------------------------ */
.dsh-matrix-studio button {
  border-radius: 10px;
  font-weight: 550;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease,
    box-shadow 160ms ease, transform 140ms ease;
}
.dsh-matrix-studio button:hover {
  background: var(--ms-panel-2);
}
.dsh-matrix-studio button:active:not(:disabled) {
  transform: translateY(0.5px);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary {
  min-height: 2.15rem;
  padding: 0.35rem 1.05rem;
  color: var(--ms-on-brand);
  font-weight: 620;
  border: 1px solid transparent;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--ms-brand), var(--ms-brand-deep));
  box-shadow: 0 1px 2px rgb(24 16 56 / 18%), 0 10px 22px -14px color-mix(in srgb, #6a5ae0 85%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary:hover:not(:disabled) {
  color: var(--ms-on-brand);
  background: linear-gradient(135deg, color-mix(in srgb, var(--ms-brand) 86%, #fff), var(--ms-brand));
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgb(24 16 56 / 18%), 0 16px 32px -16px color-mix(in srgb, #6a5ae0 90%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary:disabled {
  opacity: 0.45;
  box-shadow: none;
  transform: none;
}
.dsh-matrix-studio button.dsh-matrix-studio-danger {
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio button.dsh-matrix-studio-danger:hover {
  color: var(--ms-rose);
  background: color-mix(in srgb, #d2495b 14%, transparent);
}
.dsh-matrix-studio-work-actions button {
  padding: 0.18rem 0.5rem;
  border-radius: 999px;
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-work-actions button:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--ms-panel-2);
}

/* --- Account switcher --------------------------------------------- */
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger {
  gap: 0.5rem;
  padding: 0.22rem 0.24rem 0.22rem 0.3rem;
  border: 1px solid var(--ms-line);
  background: var(--ms-panel);
  box-shadow: none;
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger:hover {
  background: var(--ms-panel-2);
  border-color: var(--ms-line-strong);
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger[aria-expanded="true"] {
  border-color: color-mix(in srgb, var(--ms-brand) 55%, transparent);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio-account-current {
  align-items: center;
  gap: 0.45rem;
}
.dsh-matrix-studio-account-current::before {
  content: "";
  flex: none;
  width: 1.45rem;
  height: 1.45rem;
  border-radius: 999px;
  background: linear-gradient(140deg, var(--ms-brand), var(--ms-accent));
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--dsw-alias-bg-base) 55%, transparent);
}
.dsh-matrix-studio-account-label {
  font-size: 12.5px;
  font-weight: 620;
}
.dsh-matrix-studio-account-mask {
  font-size: 11px;
}
.dsh-matrix-studio-account-cue {
  gap: 0.1rem;
  padding: 0.3rem 0.55rem 0.3rem 0.65rem;
  background: var(--ms-brand);
  color: var(--ms-on-brand);
  font-size: 11.5px;
  font-weight: 620;
}
.dsh-matrix-studio button.dsh-matrix-studio-account-add {
  padding: 0.34rem 0.8rem;
  color: var(--dsw-alias-label-secondary);
  box-shadow: none;
  border: 1px dashed var(--ms-line-strong);
}
.dsh-matrix-studio button.dsh-matrix-studio-account-add:hover {
  color: var(--ms-brand);
  border-color: color-mix(in srgb, var(--ms-brand) 55%, transparent);
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-account-menu {
  padding: 0.4rem;
  border-radius: 14px;
  border: 1px solid var(--ms-line);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 96%, var(--dsw-alias-label-primary));
  box-shadow: var(--ms-shadow-2);
}
.dsh-matrix-studio-account-menu button[aria-current="true"] {
  color: var(--ms-brand);
  background: var(--ms-brand-wash);
}

/* --- Chips, status pills, meta ------------------------------------ */
.dsh-matrix-studio-meta {
  gap: 0.5rem;
  padding: 0;
}
.dsh-matrix-studio-chip,
.dsh-matrix-studio-status {
  gap: 0.4rem;
  padding: 0.22rem 0.65rem;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 550;
}
.dsh-matrix-studio-chip {
  color: var(--ms-brand);
  background: var(--ms-brand-wash);
  border: 1px solid color-mix(in srgb, #6a5ae0 26%, transparent);
}
.dsh-matrix-studio-status {
  color: var(--ms-status, var(--dsw-alias-label-secondary));
  background: color-mix(in srgb, var(--ms-status, var(--dsw-alias-label-tertiary)) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--ms-status, var(--dsw-alias-label-tertiary)) 30%, transparent);
  font-weight: 620;
}
.dsh-matrix-studio-work[data-status="创作中"],
.dsh-matrix-studio-status[data-status="创作中"],
.dsh-matrix-studio-dot[data-status="创作中"],
.dsh-matrix-studio-card[data-status-card="创作中"] {
  --ms-status: var(--ms-brand);
}
.dsh-matrix-studio-work[data-status="待确认"],
.dsh-matrix-studio-status[data-status="待确认"],
.dsh-matrix-studio-dot[data-status="待确认"],
.dsh-matrix-studio-card[data-status-card="待确认"] {
  --ms-status: var(--ms-amber);
}
.dsh-matrix-studio-work[data-status="已交付"],
.dsh-matrix-studio-status[data-status="已交付"],
.dsh-matrix-studio-dot[data-status="已交付"],
.dsh-matrix-studio-card[data-status-card="已交付"] {
  --ms-status: var(--ms-accent);
}
.dsh-matrix-studio-work[data-status="待复核"],
.dsh-matrix-studio-status[data-status="待复核"],
.dsh-matrix-studio-dot[data-status="待复核"],
.dsh-matrix-studio-card[data-status-card="待复核"] {
  --ms-status: var(--ms-sky);
}
.dsh-matrix-studio-dot,
.dsh-matrix-studio-status::before {
  width: 0.42rem;
  height: 0.42rem;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-status, var(--dsw-alias-label-tertiary)) 18%, transparent);
}

/* --- Work board ---------------------------------------------------- */
.dsh-matrix-studio-counts-cards {
  gap: 0.6rem;
}
.dsh-matrix-studio button.dsh-matrix-studio-card {
  position: relative;
  display: grid;
  grid-template-columns: auto auto 1fr;
  align-items: center;
  gap: 0.45rem;
  min-height: 3.1rem;
  padding: 0.6rem 0.8rem;
  overflow: hidden;
  border: 1px solid var(--ms-line);
  border-radius: 14px;
  background: var(--ms-panel);
  color: var(--dsw-alias-label-secondary);
  box-shadow: var(--ms-shadow-1);
  transition: transform 150ms ease, border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease;
}
.dsh-matrix-studio button.dsh-matrix-studio-card::after {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  background: var(--ms-status, var(--ms-brand));
  opacity: 0.7;
}
.dsh-matrix-studio button.dsh-matrix-studio-card:hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-line-strong);
  transform: translateY(-1px);
  box-shadow: var(--ms-shadow-2);
}
.dsh-matrix-studio button.dsh-matrix-studio-card[aria-pressed="true"] {
  color: var(--dsw-alias-label-primary);
  border-color: color-mix(in srgb, var(--ms-status, var(--ms-brand)) 55%, transparent);
  background: color-mix(in srgb, var(--ms-status, var(--ms-brand)) 12%, var(--ms-panel));
  box-shadow: var(--ms-shadow-2);
}
.dsh-matrix-studio-count {
  min-width: 0;
  height: auto;
  padding: 0;
  justify-items: start;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 1.4rem;
  font-weight: 680;
  letter-spacing: -0.03em;
}
.dsh-matrix-studio-card[aria-pressed="true"] .dsh-matrix-studio-count {
  color: var(--ms-status, var(--ms-brand));
}

/* --- Work table ---------------------------------------------------- */
.dsh-matrix-studio-board .dsh-matrix-studio-table {
  border-spacing: 0 0.45rem;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table th {
  padding: 0 0.85rem 0.15rem;
  font-size: 11px;
  font-weight: 620;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td {
  padding: 0.7rem 0.85rem;
  border-bottom: 0;
  background: var(--ms-panel);
  transition: background-color 140ms ease;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td:first-child {
  border-radius: 13px 0 0 13px;
  box-shadow: inset 2.5px 0 0 transparent;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td:last-child {
  border-radius: 0 13px 13px 0;
}
.dsh-matrix-studio-board .dsh-matrix-studio-work-row:hover td {
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-board .dsh-matrix-studio-work-row:hover td:first-child {
  box-shadow: inset 2.5px 0 0 var(--ms-brand);
}
.dsh-matrix-studio-work-row[data-current="true"] td {
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-work-title {
  gap: 0.55rem;
}
.dsh-matrix-studio-work-title > button,
.dsh-matrix-studio button.dsh-matrix-studio-work {
  padding: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  letter-spacing: -0.005em;
}
.dsh-matrix-studio button.dsh-matrix-studio-work:hover {
  color: var(--ms-brand);
  background: transparent;
}
.dsh-matrix-studio-untitled {
  color: var(--dsw-alias-label-tertiary);
}

/* --- Empty, loading ------------------------------------------------ */
.dsh-matrix-studio-empty {
  gap: 0.55rem;
  padding: 2.4rem 1.2rem;
  border: 1px dashed var(--ms-line-strong);
  border-radius: 16px;
  background:
    radial-gradient(80% 120% at 50% 0%, var(--ms-brand-wash), transparent 70%),
    var(--ms-panel);
}
.dsh-matrix-studio-empty-mark {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  margin-bottom: 0.15rem;
  border-radius: 999px;
  color: var(--ms-brand);
  background: var(--ms-brand-wash-2);
  box-shadow: 0 0 0 6px color-mix(in srgb, #6a5ae0 7%, transparent);
}
.dsh-matrix-studio-empty .dsh-matrix-studio-muted {
  font-size: 14px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-skeletons span {
  height: 3.1rem;
  border-radius: 13px;
  background: linear-gradient(
    90deg,
    var(--ms-panel) 0%,
    color-mix(in srgb, #6a5ae0 12%, var(--ms-panel)) 45%,
    var(--ms-panel) 100%
  );
  background-size: 220% 100%;
}

/* --- Topic card ---------------------------------------------------- */
.dsh-matrix-studio-brief {
  position: relative;
  gap: 0.6rem;
  padding: 1rem 1.05rem 1.05rem;
  overflow: hidden;
  border: 1px solid var(--ms-line);
  border-radius: 16px;
  background: linear-gradient(180deg, var(--ms-brand-wash), var(--ms-panel) 9rem);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio-brief::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  background: linear-gradient(90deg, var(--ms-brand), var(--ms-accent) 55%, transparent);
  opacity: 0.9;
}
.dsh-matrix-studio-brief > h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.02rem;
  font-weight: 650;
  letter-spacing: -0.005em;
}
.dsh-matrix-studio-brief > h3::before {
  content: "";
  flex: none;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 9px;
  background:
    radial-gradient(circle at 34% 34%, #fff 0 22%, transparent 23%),
    linear-gradient(140deg, var(--ms-brand), var(--ms-accent));
  box-shadow: 0 4px 10px -6px color-mix(in srgb, #6a5ae0 80%, transparent);
}
.dsh-matrix-studio-brief[data-brief="collapsed"] {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.65rem 0.55rem 1rem;
}
.dsh-matrix-studio-brief[data-brief="collapsed"]::before {
  inset: 0 auto 0 0;
  width: 3px;
  height: auto;
  border-radius: 16px 0 0 16px;
  background: linear-gradient(180deg, var(--ms-brand), var(--ms-accent));
}
.dsh-matrix-studio-brief-summary {
  gap: 0.5rem;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-brief-summary span {
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-brief-summary .dsh-matrix-studio-glyph {
  color: var(--ms-brand);
}
.dsh-matrix-studio-brief-row {
  gap: 0.65rem;
}
.dsh-matrix-studio-field {
  gap: 0.32rem;
}
.dsh-matrix-studio-field > span {
  font-size: 11.5px;
  font-weight: 620;
  letter-spacing: 0.045em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-field > input,
.dsh-matrix-studio-field > textarea,
.dsh-matrix-studio-field > select {
  height: 2.35rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--ms-line);
  border-radius: 10px;
  background-color: var(--ms-field);
  color: var(--dsw-alias-label-primary);
  transition: border-color 140ms ease, box-shadow 140ms ease, background-color 140ms ease;
}
.dsh-matrix-studio-field > textarea {
  height: auto;
  min-height: 4.6rem;
  padding: 0.5rem 0.7rem;
  line-height: 1.6;
}
.dsh-matrix-studio-field > input[data-field="topic"] {
  height: 2.85rem;
  font-size: 1.02rem;
  font-weight: 560;
  letter-spacing: -0.005em;
}
.dsh-matrix-studio-field > select {
  appearance: none;
  padding-right: 1.9rem;
  background-image:
    linear-gradient(45deg, transparent 50%, var(--dsw-alias-label-secondary) 50%),
    linear-gradient(135deg, var(--dsw-alias-label-secondary) 50%, transparent 50%);
  background-position: calc(100% - 15px) 53%, calc(100% - 10px) 53%;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  cursor: pointer;
}
.dsh-matrix-studio-field > input:hover,
.dsh-matrix-studio-field > textarea:hover,
.dsh-matrix-studio-field > select:hover {
  border-color: var(--ms-line-strong);
}
.dsh-matrix-studio-field > input:focus,
.dsh-matrix-studio-field > textarea:focus,
.dsh-matrix-studio-field > select:focus {
  outline: none;
  border-color: var(--ms-brand);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio-brief-actions {
  gap: 0.5rem;
  padding-top: 0.3rem;
}
.dsh-matrix-studio-brief-materials {
  gap: 0.45rem;
  padding-top: 0.7rem;
  border-top: 1px dashed var(--ms-line);
}
.dsh-matrix-studio-brief-materials > header strong {
  font-size: 12px;
  font-weight: 620;
  letter-spacing: 0.03em;
}
.dsh-matrix-studio-materials li {
  gap: 0.5rem;
  padding: 0.35rem 0.55rem;
  border-radius: 9px;
  background: var(--ms-panel-2);
  border: 1px solid var(--ms-line);
}
.dsh-matrix-studio-materials li button {
  border-radius: 999px;
  width: 1.35rem;
  height: 1.35rem;
  display: grid;
  place-items: center;
}
.dsh-matrix-studio-materials li button:hover {
  color: var(--ms-rose);
  background: color-mix(in srgb, #d2495b 14%, transparent);
}

/* --- Canvas: sheet + conversation ---------------------------------- */
.dsh-matrix-studio-page {
  gap: 0.9rem;
  padding-top: 0.85rem;
}
.dsh-matrix-studio-canvas {
  grid-template-columns: minmax(0, 1.28fr) minmax(18rem, 0.92fr);
  gap: 0.95rem;
  align-items: start;
}
.dsh-matrix-studio-sheet {
  gap: 0.85rem;
  padding: 1.05rem 1.15rem 1.2rem;
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  background:
    linear-gradient(180deg, var(--ms-brand-wash), transparent 6rem),
    var(--ms-panel);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio-sheet-head {
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem 0.85rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px dashed var(--ms-line);
}
.dsh-matrix-studio-sheet-title {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}
.dsh-matrix-studio-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 10.5px;
  font-weight: 680;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ms-brand);
}
.dsh-matrix-studio-eyebrow .dsh-matrix-studio-glyph {
  opacity: 0.9;
}
.dsh-matrix-studio-sheet h2 {
  font-size: 1.32rem;
  font-weight: 660;
  letter-spacing: -0.018em;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.dsh-matrix-studio-sheet h3 {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 11px;
  font-weight: 680;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-sheet h3::before {
  content: "";
  flex: none;
  width: 0.36rem;
  height: 0.36rem;
  border-radius: 999px;
  background: var(--ms-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, #0f9d8b 16%, transparent);
}
.dsh-matrix-studio-note {
  gap: 0.2rem;
}
.dsh-matrix-studio-block {
  padding: 0.45rem 0.7rem;
  border: 1px solid transparent;
  border-radius: 10px;
  line-height: 1.75;
  transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio-block:hover {
  background: var(--ms-panel-2);
  border-color: var(--ms-line);
}
.dsh-matrix-studio-block[aria-pressed="true"] {
  background: var(--ms-brand-wash);
  border-color: color-mix(in srgb, #6a5ae0 34%, transparent);
  box-shadow: inset 3px 0 0 var(--ms-brand);
}
.dsh-matrix-studio-block-wrap[data-kind="title"] .dsh-matrix-studio-block {
  font-size: 1.16rem;
  letter-spacing: -0.012em;
}
.dsh-matrix-studio-suggest {
  gap: 0.5rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid color-mix(in srgb, #6a5ae0 30%, transparent);
  border-radius: 12px;
  background: var(--ms-brand-wash);
  box-shadow: inset 3px 0 0 var(--ms-brand);
}
.dsh-matrix-studio-suggest[data-state="stale"] {
  border-color: color-mix(in srgb, #d99b2b 38%, transparent);
  background: color-mix(in srgb, #d99b2b 12%, var(--dsw-alias-bg-base));
  box-shadow: inset 3px 0 0 var(--ms-amber);
}
.dsh-matrix-studio-evidence-block {
  gap: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--ms-line);
}
.dsh-matrix-studio-evidence li {
  gap: 0.55rem;
  padding: 0.55rem 0.75rem;
  border-radius: 10px;
  background: var(--ms-panel-2);
  border: 1px solid var(--ms-line);
}
.dsh-matrix-studio-evidence .dsh-matrix-studio-glyph {
  color: var(--ms-accent);
}
.dsh-matrix-studio-versions {
  gap: 0.45rem;
  padding: 0 0 0.6rem;
  border-bottom: 1px dashed var(--ms-line);
  background: transparent;
}
.dsh-matrix-studio-version {
  padding: 0.2rem 0.68rem;
  border: 1px solid var(--ms-line);
  border-radius: 999px;
  background: var(--ms-panel);
  font-size: 11.5px;
  font-weight: 550;
  color: var(--dsw-alias-label-secondary);
  transition: color 140ms ease, border-color 140ms ease, background-color 140ms ease;
}
.dsh-matrix-studio-version:hover {
  color: var(--ms-brand);
  border-color: color-mix(in srgb, #6a5ae0 45%, transparent);
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-version[data-current="true"] {
  color: var(--ms-on-brand);
  border-color: transparent;
  background: linear-gradient(135deg, var(--ms-brand), var(--ms-brand-deep));
  box-shadow: 0 6px 14px -10px color-mix(in srgb, #6a5ae0 90%, transparent);
}
.dsh-matrix-studio-version[data-current="true"]:hover {
  color: var(--ms-on-brand);
  background: linear-gradient(135deg, var(--ms-brand), var(--ms-brand-deep));
}

/* --- Phone preview ------------------------------------------------- */
.dsh-matrix-studio-device-wrap {
  gap: 0.6rem;
  padding: 0.75rem 0 0.2rem;
  border-top: 1px dashed var(--ms-line);
}
.dsh-matrix-studio-device-controls label {
  padding: 0.15rem 0.55rem;
  border: 1px solid var(--ms-line);
  border-radius: 999px;
  background: var(--ms-panel);
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-device-controls select {
  font: inherit;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  border: 0;
  cursor: pointer;
}
.dsh-matrix-studio-device-controls select:focus-visible {
  outline: none;
  color: var(--ms-brand);
}
.dsh-matrix-studio-device {
  border: 1px solid var(--ms-line);
  border-radius: 28px;
  box-shadow: 0 24px 48px -28px rgb(24 16 56 / 55%), 0 2px 6px rgb(24 16 56 / 10%);
}
.dsh-matrix-studio-device-notch {
  opacity: 0.16;
}

/* --- Conversation panel -------------------------------------------- */
.dsh-matrix-studio-talk {
  position: sticky;
  top: 0;
  gap: 0.7rem;
  padding: 0.9rem 0.95rem 1rem;
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  background: linear-gradient(180deg, var(--ms-brand-wash), var(--ms-panel) 9rem);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-talk {
  position: static;
}
.dsh-matrix-studio-talk-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--ms-line);
}
.dsh-matrix-studio-talk-title {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  font-size: 13px;
  font-weight: 650;
  letter-spacing: -0.005em;
}
.dsh-matrix-studio-talk-title .dsh-matrix-studio-glyph {
  color: var(--ms-brand);
}
.dsh-matrix-studio-talk-state {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  font-size: 11px;
  font-weight: 550;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-pulse {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 999px;
  background: var(--ms-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, #0f9d8b 18%, transparent);
}
.dsh-matrix-studio-talk-state[data-streaming="true"] .dsh-matrix-studio-pulse {
  background: var(--ms-amber);
  box-shadow: 0 0 0 3px color-mix(in srgb, #d99b2b 20%, transparent);
  animation: dsh-matrix-studio-pulse 1.2s ease-in-out infinite;
}
@keyframes dsh-matrix-studio-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.78); }
}
.dsh-matrix-studio-talk[data-talk="live"] .dsh-matrix-studio-transcript {
  gap: 0.55rem;
  min-height: 4rem;
  max-height: 30rem;
  padding-right: 0.15rem;
}
.dsh-matrix-studio-live-row {
  padding: 0.55rem 0.72rem;
  border-radius: 13px;
  font-size: 13px;
  line-height: 1.66;
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-mine {
  max-width: 92%;
  color: var(--ms-on-brand);
  background: linear-gradient(135deg, var(--ms-brand), var(--ms-brand-deep));
  border-bottom-right-radius: 4px;
  box-shadow: 0 10px 22px -16px color-mix(in srgb, #6a5ae0 85%, transparent);
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant {
  border: 1px solid var(--ms-line);
  border-bottom-left-radius: 4px;
  background: var(--ms-panel-2);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-tool {
  padding: 0.2rem 0.6rem;
  border: 0;
  border-left: 2px solid color-mix(in srgb, #0f9d8b 45%, transparent);
  border-radius: 0 8px 8px 0;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
}
.dsh-matrix-studio-quote {
  padding: 0.3rem 0.35rem 0.3rem 0.75rem;
  border: 1px solid color-mix(in srgb, #6a5ae0 28%, transparent);
  background: var(--ms-brand-wash);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-matrix-studio-quote button {
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  font-size: 11.5px;
}
.dsh-matrix-studio-ask {
  gap: 0.4rem;
}
.dsh-matrix-studio-ask > span {
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio textarea {
  min-height: 4.2rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--ms-line);
  border-radius: 12px;
  background: var(--ms-field);
  line-height: 1.6;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio textarea:hover {
  border-color: var(--ms-line-strong);
}
.dsh-matrix-studio textarea:focus,
.dsh-matrix-studio textarea:focus-visible {
  outline: none;
  border-color: var(--ms-brand);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio-actions {
  gap: 0.45rem;
}
.dsh-matrix-studio-actions > button:not(.dsh-matrix-studio-primary) {
  border: 1px solid var(--ms-line);
  background: var(--ms-panel);
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-actions > button:not(.dsh-matrix-studio-primary):hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-line-strong);
}

/* --- Alerts, banners, hints ---------------------------------------- */
.dsh-matrix-studio-hint {
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-muted {
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-alert {
  gap: 0.45rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid color-mix(in srgb, #d99b2b 38%, transparent);
  border-left-width: 3px;
  border-radius: 10px;
  background: color-mix(in srgb, #d99b2b 11%, var(--dsw-alias-bg-base));
  font-size: 12.5px;
}
.dsh-matrix-studio-alert .dsh-matrix-studio-glyph {
  color: var(--ms-amber);
}
.dsh-matrix-studio-banner {
  padding: 0.8rem 0.95rem;
  border-radius: 12px;
  box-shadow: inset 3px 0 0 var(--ms-line-strong);
}
.dsh-matrix-studio-banner[data-tone="ok"] {
  box-shadow: inset 3px 0 0 var(--ms-accent);
  background: color-mix(in srgb, #0f9d8b 12%, transparent);
}
.dsh-matrix-studio-banner[data-tone="warn"] {
  box-shadow: inset 3px 0 0 var(--ms-amber);
  background: color-mix(in srgb, #d99b2b 12%, transparent);
}

/* --- Config, dialog, sources --------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-section {
  padding: 1rem 1.05rem 1.1rem;
  border: 1px solid var(--ms-line);
  border-radius: 16px;
  background: var(--ms-panel);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-section h3 {
  font-size: 1rem;
  font-weight: 650;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog {
  border: 1px solid var(--ms-line);
  border-radius: 16px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 97%, var(--dsw-alias-label-primary));
  box-shadow: var(--ms-shadow-2);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog-title {
  font-size: 1.05rem;
  font-weight: 650;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog label > span {
  font-size: 11.5px;
  font-weight: 620;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input {
  border: 1px solid var(--ms-line);
  border-radius: 10px;
  background: var(--ms-field);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input:focus {
  outline: none;
  border-color: var(--ms-brand);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio .dsh-matrix-studio-stat {
  border: 1px solid var(--ms-line);
  border-radius: 14px;
  background: linear-gradient(180deg, var(--ms-panel-2), var(--ms-panel));
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-stat-icon {
  color: var(--ms-brand);
  background: var(--ms-brand-wash);
  border-radius: 10px;
}
.dsh-matrix-studio .dsh-matrix-studio-tool-row {
  padding: 0.55rem 0;
  border-bottom: 1px dashed var(--ms-line);
}
.dsh-matrix-studio .dsh-matrix-studio-search {
  border: 1px solid var(--ms-line);
  border-radius: 999px;
  background: var(--ms-field);
}
.dsh-matrix-studio .dsh-matrix-studio-search:focus-within {
  border-color: var(--ms-brand);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio input,
.dsh-matrix-studio textarea,
.dsh-matrix-studio select {
  font-family: inherit;
}
.dsh-matrix-studio input::placeholder,
.dsh-matrix-studio textarea::placeholder {
  color: color-mix(in srgb, var(--dsw-alias-label-tertiary) 82%, transparent);
}

/* --- Narrow panels -------------------------------------------------- */
@media (max-width: 860px) {
  .dsh-matrix-studio-canvas {
    grid-template-columns: minmax(0, 1fr);
  }
  .dsh-matrix-studio-talk {
    position: static;
  }
  .dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-catalog {
    flex-basis: 11.5rem;
    width: 11.5rem;
  }
}
\n
/* --- Palette & surface tokens -------------------------------------- */
.dsh-matrix-studio {
  --ms-iris: #6a5ae0;
  --ms-iris-2: #8a7bff;
  --ms-iris-ink: color-mix(in srgb, #6a5ae0 85%, var(--dsw-alias-label-primary));
  --ms-teal: #0f9d8b;
  --ms-amber-2: #d99b2b;
  --ms-rose-2: #d2495b;
  --ms-wx: #07c160;
  --ms-wx-deep: #059e4e;
  --ms-xhs: #ff3557;
  --ms-surface: color-mix(in srgb, var(--dsw-alias-label-primary) 2.5%, var(--dsw-alias-bg-base));
  --ms-surface-2: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, var(--dsw-alias-bg-base));
  --ms-surface-3: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, var(--dsw-alias-bg-base));
  --ms-card: var(--ms-surface);
  --ms-card-2: var(--ms-surface-2);
  --ms-card-line: color-mix(in srgb, var(--dsw-alias-label-primary) 11%, transparent);
  --ms-card-line-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent);
  --ms-channel-wash: color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 10%, var(--dsw-alias-bg-base));
  background:
    radial-gradient(90% 50% at 6% -12%, color-mix(in srgb, #6a5ae0 8%, transparent), transparent 60%),
    radial-gradient(65% 40% at 100% -8%, color-mix(in srgb, #07c160 6%, transparent), transparent 58%),
    var(--dsw-alias-bg-base);
}
.dsh-matrix-studio .dsh-matrix-studio-desk {
  background: linear-gradient(180deg, var(--ms-surface), var(--dsw-alias-bg-base) 14rem);
}
.dsh-matrix-studio .dsh-matrix-studio-page.dsh-matrix-studio-create {
  gap: 0.85rem;
  padding-top: 0.65rem;
}
.dsh-matrix-studio .dsh-matrix-studio-page.dsh-matrix-studio-create[data-channel="wx"] {
  --ms-channel: var(--ms-wx);
}
.dsh-matrix-studio .dsh-matrix-studio-page.dsh-matrix-studio-create[data-channel="xhs"] {
  --ms-channel: var(--ms-xhs);
}

/* --- Accessibility helper ------------------------------------------ */
.dsh-matrix-studio .dsh-matrix-studio-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* --- Identity band: channel, title, status, progress --------------- */
.dsh-matrix-studio .dsh-matrix-studio-create-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.1rem;
  padding: 0.7rem 0.95rem;
  border-radius: 14px;
  border: 1px solid var(--ms-card-line);
  background:
    linear-gradient(115deg, color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 9%, transparent), transparent 46%),
    var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-create-id {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-channel-badge {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.15rem;
  height: 2.15rem;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(145deg, var(--ms-channel, var(--ms-iris)), color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 74%, #000));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 24%),
    0 6px 14px -8px color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 75%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-create-who {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.16rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-create-title {
  max-width: 24rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-create-meta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-create-kicker {
  font-size: 11.5px;
  font-weight: 550;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-create-account {
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.dsh-matrix-studio .dsh-matrix-studio-create-meta .dsh-matrix-studio-status {
  padding: 0.1rem 0.5rem 0.1rem 0.42rem;
  font-size: 11px;
}

/* --- Progress stepper ---------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-steps {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-matrix-studio .dsh-matrix-studio-step {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.52rem 0.2rem 0.26rem;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 550;
  color: var(--dsw-alias-label-tertiary);
  background: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-step + .dsh-matrix-studio-step::before {
  content: "";
  width: 0.75rem;
  height: 1px;
  margin-left: -0.35rem;
  margin-right: 0.05rem;
  background: var(--ms-card-line-strong);
}
.dsh-matrix-studio .dsh-matrix-studio-step-dot {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
  background: var(--ms-surface-3);
}
.dsh-matrix-studio .dsh-matrix-studio-step[data-state="done"] {
  color: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-step[data-state="done"] .dsh-matrix-studio-step-dot {
  color: #fff;
  background: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-step[data-state="now"] {
  color: var(--dsw-alias-label-primary);
  font-weight: 620;
  background: color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 12%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-step[data-state="now"] .dsh-matrix-studio-step-dot {
  color: #fff;
  background: var(--ms-channel, var(--ms-iris));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 18%, transparent);
}

/* --- Topic card ---------------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-brief {
  gap: 0.75rem;
  padding: 1rem 1.1rem 1.05rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 16px;
  background: var(--ms-surface);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-brief::before {
  background: linear-gradient(90deg, var(--ms-iris), var(--ms-wx) 60%, transparent);
  height: 2.5px;
  opacity: 0.85;
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"] {
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 0.65rem;
  padding: 0.55rem 0.7rem 0.55rem 0.85rem;
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"]::before {
  background: var(--ms-iris);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 2rem;
  height: 2rem;
  border-radius: 10px;
  color: #fff;
  background: linear-gradient(140deg, var(--ms-iris), var(--ms-iris-2));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 26%),
    0 6px 14px -8px color-mix(in srgb, #6a5ae0 75%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"] .dsh-matrix-studio-brief-mark {
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 8px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-head {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-intro {
  flex: 1 1 auto;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-head h3,
.dsh-matrix-studio .dsh-matrix-studio-brief-head p {
  margin: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-head h3 {
  font-size: 15px;
  font-weight: 660;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-head .dsh-matrix-studio-hint {
  margin-top: 0.1rem;
  font-size: 12px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-required {
  flex: none;
  padding: 0.14rem 0.55rem;
  border: 1px solid color-mix(in srgb, var(--ms-iris) 28%, transparent);
  border-radius: 999px;
  color: var(--ms-iris-ink);
  background: color-mix(in srgb, var(--ms-iris) 10%, transparent);
  font-size: 10.5px;
  font-weight: 650;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-summary {
  flex: 1 1 auto;
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-summary-label {
  flex: none;
  font-size: 10.5px;
  font-weight: 680;
  letter-spacing: 0.06em;
  color: var(--ms-iris-ink);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-summary span[data-brief-topic] {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  flex: none;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-tag {
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--ms-surface-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 550;
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"] > button {
  flex: none;
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--ms-surface-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"] > button:hover {
  color: var(--ms-iris-ink);
  border-color: color-mix(in srgb, var(--ms-iris) 40%, transparent);
  background: color-mix(in srgb, var(--ms-iris) 10%, transparent);
}

/* --- Brief fields & pill picks ------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field {
  gap: 0.32rem;
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > span {
  font-size: 11.5px;
  font-weight: 620;
  letter-spacing: 0.02em;
  text-transform: none;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.dsh-matrix-studio .dsh-matrix-studio-char-count {
  font-size: 11px;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio .dsh-matrix-studio-char-count[data-over="true"] {
  color: var(--ms-rose-2);
  font-weight: 650;
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > input,
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > textarea {
  padding: 0.5rem 0.72rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.5;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field-topic > input {
  height: auto;
  padding: 0.65rem 0.85rem;
  font-size: 15px;
  font-weight: 560;
  border-color: var(--ms-card-line-strong);
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > textarea {
  min-height: 3.6rem;
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > input:hover,
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > textarea:hover {
  border-color: var(--ms-card-line-strong);
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > input:focus,
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > textarea:focus {
  outline: none;
  border-color: var(--ms-iris);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-iris) 16%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-picks {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem 1rem;
}
.dsh-matrix-studio .dsh-matrix-studio-pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.dsh-matrix-studio .dsh-matrix-studio-pill-pick {
  padding: 0.28rem 0.68rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 550;
  line-height: 1.35;
  transition: background-color 130ms ease, border-color 130ms ease, color 130ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-pill-pick:hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-card-line-strong);
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-pill-pick[aria-pressed="true"] {
  color: var(--ms-iris-ink);
  border-color: color-mix(in srgb, var(--ms-iris) 45%, transparent);
  background: color-mix(in srgb, var(--ms-iris) 11%, var(--dsw-alias-bg-base));
  font-weight: 620;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 0.75rem;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-note {
  margin: 0;
}

/* --- Materials disclosure ------------------------------------------ */
.dsh-matrix-studio .dsh-matrix-studio-brief-materials {
  padding-top: 0.15rem;
  border-top: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials > summary {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.5rem 0 0.25rem;
  border-top: 1px dashed var(--ms-card-line);
  list-style: none;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials > summary::-webkit-details-marker {
  display: none;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials > summary::before {
  content: "+";
  display: grid;
  place-items: center;
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 999px;
  color: var(--ms-teal);
  background: color-mix(in srgb, var(--ms-teal) 13%, transparent);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials[open] > summary::before {
  content: "−";
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials-title {
  font-size: 12px;
  font-weight: 620;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials-add {
  margin-left: auto;
  color: var(--ms-teal);
  font-size: 11.5px;
  font-weight: 600;
  opacity: 0.75;
  transition: opacity 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials > summary:hover .dsh-matrix-studio-brief-materials-add {
  opacity: 1;
}
.dsh-matrix-studio .dsh-matrix-studio-material-row {
  gap: 0.4rem;
  margin-top: 0.3rem;
}
.dsh-matrix-studio .dsh-matrix-studio-material-row input[data-field="material-link"] {
  flex: 1 1 14rem;
  min-width: 0;
  padding: 0.45rem 0.7rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  padding-top: 0.35rem;
  border-top: 1px solid var(--ms-card-line);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-defaults {
  flex: 1 1 12rem;
  margin: 0;
  font-size: 11.5px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions {
  display: flex;
  gap: 0.45rem;
  align-items: center;
  margin-left: auto;
  padding-top: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button {
  padding: 0.42rem 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  font-weight: 600;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-card-line-strong);
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button.dsh-matrix-studio-primary {
  border-color: transparent;
  color: #fff;
  padding: 0.45rem 1.15rem;
  background: linear-gradient(135deg, var(--ms-iris), var(--ms-iris-2));
  box-shadow: 0 2px 6px rgb(40 24 100 / 16%), 0 10px 20px -12px color-mix(in srgb, #6a5ae0 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button.dsh-matrix-studio-primary:hover:not(:disabled) {
  color: #fff;
  filter: brightness(1.06);
  transform: translateY(-1px);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button.dsh-matrix-studio-primary:disabled {
  opacity: 0.45;
  transform: none;
  box-shadow: none;
}

/* --- Canvas columns ------------------------------------------------ */
.dsh-matrix-studio .dsh-matrix-studio-canvas {
  grid-template-columns: minmax(19rem, 0.84fr) minmax(0, 1.16fr);
  gap: 0.9rem;
  align-items: start;
}
.dsh-matrix-studio .dsh-matrix-studio-canvas > .dsh-matrix-studio-talk {
  order: 1;
}
.dsh-matrix-studio .dsh-matrix-studio-canvas > .dsh-matrix-studio-canvas-main {
  order: 2;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  min-width: 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-canvas {
  grid-template-columns: minmax(0, 1fr);
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-canvas > .dsh-matrix-studio-canvas-main {
  order: 1;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-canvas > .dsh-matrix-studio-talk {
  order: 2;
  position: static;
  height: auto;
  min-height: 0;
  max-height: none;
}

/* --- Paper sheet --------------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-canvas .dsh-matrix-studio-sheet {
  gap: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--ms-card-line);
  border-radius: 16px;
  background: var(--ms-surface);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.85rem;
  padding: 0.65rem 1.05rem;
  border-bottom: 1px solid var(--ms-card-line);
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-title {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-count {
  flex: none;
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions {
  flex: none;
  display: inline-flex;
  gap: 0.15rem;
  padding: 0.14rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions button {
  min-height: 1.55rem;
  padding: 0.12rem 0.62rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  font-weight: 580;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions button:hover {
  background: var(--ms-surface-2);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions button.dsh-matrix-studio-danger {
  color: var(--ms-rose-2);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions button.dsh-matrix-studio-danger:hover {
  background: color-mix(in srgb, var(--ms-rose-2) 12%, transparent);
}

/* --- Sheet view switch --------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-sheet-view {
  display: inline-flex;
  align-items: center;
  gap: 0.14rem;
  padding: 0.16rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-view > button {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  min-height: 1.55rem;
  padding: 0.12rem 0.68rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-view > button:hover {
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-view > button[aria-selected="true"] {
  color: var(--dsw-alias-label-primary);
  background: var(--ms-surface-2);
  box-shadow: 0 1px 2px rgb(0 0 0 / 8%);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-view > button[data-view="preview"][aria-selected="true"] .dsh-matrix-studio-glyph {
  color: var(--ms-wx);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body {
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="preview"] {
  overflow-x: auto;
  padding: 0.35rem 0.4rem 0.6rem;
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="preview"] .dsh-matrix-studio-device-wrap {
  padding: 0.55rem 0.8rem 1rem;
  border-top: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="preview"] .dsh-matrix-studio-device-controls {
  padding-top: 0.25rem;
  border-top: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="preview"] .dsh-matrix-studio-device {
  margin: 0.4rem auto 0;
}

/* --- Note / Article body ------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-note[data-layout="wx"] {
  max-width: none;
  margin: 0;
  padding: 1.2rem 1.4rem 1.45rem;
  border: 0;
  border-radius: 0;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"],
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap {
  gap: 0.18rem;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block {
  padding: 0.45rem 0.62rem;
  border-radius: 8px;
  border: 1px solid transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 14.5px;
  line-height: 1.82;
  letter-spacing: 0.01em;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block:hover {
  background: color-mix(in srgb, var(--ms-iris) 6%, transparent);
  border-color: color-mix(in srgb, var(--ms-iris) 18%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block[aria-pressed="true"] {
  background: color-mix(in srgb, var(--ms-iris) 11%, transparent);
  border-color: color-mix(in srgb, var(--ms-iris) 32%, transparent);
  box-shadow: inset 3px 0 0 var(--ms-iris);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="title"] .dsh-matrix-studio-block {
  font-size: 1.42rem;
  font-weight: 700;
  line-height: 1.42;
  letter-spacing: -0.015em;
  padding-bottom: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="digest"] .dsh-matrix-studio-block {
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 1.65;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="heading"] .dsh-matrix-studio-block {
  margin-top: 0.7rem;
  font-size: 1.06rem;
  font-weight: 700;
  line-height: 1.55;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="quote"] .dsh-matrix-studio-block {
  border-left: 3px solid var(--ms-iris);
  border-radius: 0 8px 8px 0;
  background: color-mix(in srgb, var(--ms-iris) 6%, transparent);
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="source"] .dsh-matrix-studio-block,
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="list"] .dsh-matrix-studio-block {
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 1.7;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-cover {
  min-height: 4.5rem;
  border: 1px dashed var(--ms-card-line-strong);
  border-radius: 10px;
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-cover .dsh-matrix-studio-block {
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}

/* --- Empty sheet state --------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-sheet-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.4rem;
  padding: 2.3rem 1.25rem;
  border: 1px dashed var(--ms-card-line);
  border-radius: 12px;
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-empty-mark {
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  margin-bottom: 0.2rem;
  border-radius: 12px;
  color: var(--ms-iris-ink);
  background: color-mix(in srgb, var(--ms-iris) 10%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-empty-title {
  margin: 0;
  font-size: 13.5px;
  font-weight: 620;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-empty .dsh-matrix-studio-hint {
  max-width: 22rem;
}

/* --- Versions & Evidence ------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-versions {
  margin: 0;
  padding: 0.55rem 1.05rem;
  border-bottom: 1px solid var(--ms-card-line);
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="xhs"] {
  margin: 0.85rem 1rem 0.4rem;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-evidence-block {
  margin: 0.5rem 1.05rem 0.25rem;
}

/* --- Draft Gate & Progressive Fold --------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-draft-fold {
  border-top: 1px solid var(--ms-card-line);
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold > summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem 0.75rem;
  padding: 0.75rem 1.1rem;
  list-style: none;
  cursor: pointer;
  transition: background-color 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold > summary::-webkit-details-marker {
  display: none;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold > summary:hover {
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold-title {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 12.5px;
  font-weight: 620;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold-title::before {
  content: "+";
  display: grid;
  place-items: center;
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ms-wx-deep);
  background: color-mix(in srgb, var(--ms-wx) 14%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold[open] > summary::before {
  display: none;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold[open] .dsh-matrix-studio-draft-fold-title::before {
  content: "−";
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-draft-gate {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin: 0;
  padding: 1rem 1.15rem 1.1rem;
  border-top: 1px solid var(--ms-card-line);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--ms-wx) 5%, transparent), transparent 6rem),
    var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px dashed var(--ms-card-line);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-head h3 {
  margin: 0;
  font-size: 13.5px;
  font-weight: 660;
  letter-spacing: -0.005em;
  color: var(--dsw-alias-label-primary);
  text-transform: none;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-head h3::before {
  background: var(--ms-wx);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-wx) 16%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-head p {
  margin: 0.15rem 0 0;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-layout {
  display: grid;
  grid-template-columns: minmax(10.5rem, 12.5rem) minmax(0, 1fr);
  gap: 0.85rem;
  align-items: stretch;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-drop {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 8.5rem;
  padding: 0.7rem;
  border: 1.5px dashed var(--ms-card-line-strong);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
  cursor: pointer;
  overflow: hidden;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-drop:hover {
  border-color: var(--ms-wx);
  background: color-mix(in srgb, var(--ms-wx) 4%, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio .dsh-matrix-studio-cover-drop[data-has-cover="true"] {
  border-style: solid;
  border-color: color-mix(in srgb, var(--ms-wx) 45%, transparent);
  padding: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-drop input[type="file"] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.28rem;
  pointer-events: none;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-icon {
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  margin-bottom: 0.1rem;
  border-radius: 10px;
  color: var(--ms-wx);
  background: color-mix(in srgb, var(--ms-wx) 11%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-preview {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-thumb {
  width: 100%;
  height: 5.5rem;
  object-fit: cover;
  border-radius: 8px;
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-meta {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 11px;
  font-weight: 620;
  color: var(--ms-wx);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-replace {
  font-size: 11px;
  font-weight: 600;
  color: var(--ms-iris-ink);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fields {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.75fr) minmax(0, 1.25fr);
  gap: 0.55rem;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-cover-picker {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-cover-picker > span {
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-cover-picker > input {
  width: 100%;
  padding: 0.42rem 0.65rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  font-weight: 450;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-cover-picker > input:focus {
  outline: none;
  border-color: var(--ms-wx);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-wx) 16%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-toggles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-check {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.3rem 0.65rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
  font-size: 12px;
  font-weight: 550;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-check[data-locked="true"] {
  opacity: 0.55;
  cursor: not-allowed;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-check input[type="checkbox"] {
  accent-color: var(--ms-wx);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  padding-top: 0.35rem;
  border-top: 1px dashed var(--ms-card-line);
}
.dsh-matrix-studio .dsh-matrix-studio-wx-deliver {
  background: linear-gradient(135deg, var(--ms-wx), var(--ms-wx-deep));
  box-shadow: 0 2px 6px rgb(7 193 96 / 20%), 0 10px 20px -12px rgb(7 193 96 / 70%);
}
.dsh-matrix-studio .dsh-matrix-studio-wx-deliver:hover:not(:disabled) {
  background: linear-gradient(135deg, color-mix(in srgb, var(--ms-wx) 88%, #fff), var(--ms-wx));
}
.dsh-matrix-studio .dsh-matrix-studio-draft-closed,
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.85rem;
  padding: 0.8rem 1.1rem;
  border-top: 1px solid var(--ms-card-line);
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-closed-copy {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-closed button {
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
  font-size: 12px;
  font-weight: 600;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt[data-draft="done"] {
  justify-content: flex-start;
  color: var(--ms-wx);
  background: color-mix(in srgb, var(--ms-wx) 8%, var(--ms-surface));
}
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt[data-draft="done"] p {
  margin: 0;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt[data-draft="unread"],
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt[data-draft="mismatch"] {
  background: color-mix(in srgb, var(--ms-amber-2) 10%, var(--ms-surface));
}
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt p {
  margin: 0;
}

/* --- Assistant column: adaptive, clean chat beside the paper ------- */
.dsh-matrix-studio .dsh-matrix-studio-talk {
  position: sticky;
  top: 0.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.9rem;
  height: calc(100vh - 12.5rem);
  min-height: 24rem;
  max-height: 48rem;
  overflow: hidden;
  border: 1px solid var(--ms-card-line);
  border-radius: 16px;
  background: var(--ms-surface);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-head {
  align-items: center;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--ms-card-line);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.9rem;
  height: 1.9rem;
  border-radius: 10px;
  color: #fff;
  background: linear-gradient(140deg, var(--ms-teal), #32c9b6);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 26%),
    0 6px 14px -8px color-mix(in srgb, #0f9d8b 80%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-intro {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.04rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-intro .dsh-matrix-studio-hint {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10.5px;
  opacity: 0.75;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-title {
  font-size: 13px;
  font-weight: 660;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-state {
  flex: none;
  padding: 0.14rem 0.52rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 32%, transparent);
  background: color-mix(in srgb, var(--ms-teal) 10%, transparent);
  color: var(--ms-teal);
  font-size: 11px;
  font-weight: 600;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-state[data-streaming="true"] {
  border-color: color-mix(in srgb, var(--ms-amber-2) 38%, transparent);
  background: color-mix(in srgb, var(--ms-amber-2) 12%, transparent);
  color: var(--ms-amber-2);
}
.dsh-matrix-studio .dsh-matrix-studio-talk[data-talk="live"] .dsh-matrix-studio-transcript {
  gap: 0.55rem;
  min-height: 3rem;
  max-height: none;
  flex: 1 1 auto;
  overflow-y: auto;
  padding-right: 0.15rem;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.9rem;
  border: 1px dashed var(--ms-card-line-strong);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-empty-title {
  margin: 0;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.55;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.15rem;
}
.dsh-matrix-studio .dsh-matrix-studio-quick-prompt {
  padding: 0.28rem 0.68rem;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 32%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-teal) 7%, var(--dsw-alias-bg-base));
  color: var(--ms-teal);
  font-size: 11.5px;
  font-weight: 600;
}
.dsh-matrix-studio .dsh-matrix-studio-quick-prompt:hover {
  background: color-mix(in srgb, var(--ms-teal) 14%, var(--dsw-alias-bg-base));
  border-color: color-mix(in srgb, var(--ms-teal) 50%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-mine {
  border-radius: 13px;
  border-bottom-right-radius: 4px;
  background: linear-gradient(135deg, var(--ms-iris), var(--ms-iris-2));
  color: #fff;
  box-shadow: 0 8px 18px -12px color-mix(in srgb, #6a5ae0 80%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant {
  border: 1px solid var(--ms-card-line);
  border-radius: 13px;
  border-bottom-left-radius: 4px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.68;
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-tool {
  color: var(--dsw-alias-label-tertiary);
  border-left-color: color-mix(in srgb, var(--ms-teal) 45%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-composer {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-top: auto;
  padding: 0.65rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 13px;
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio .dsh-matrix-studio-composer .dsh-matrix-studio-ask {
  gap: 0.25rem;
}
.dsh-matrix-studio .dsh-matrix-studio-composer .dsh-matrix-studio-ask > span {
  font-size: 10.5px;
  letter-spacing: 0.04em;
  text-transform: none;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-composer textarea {
  min-height: 3.6rem;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 10px;
  background: var(--ms-surface);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 1.6;
}
.dsh-matrix-studio .dsh-matrix-studio-composer textarea:focus {
  border-color: var(--ms-iris);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-iris) 16%, transparent);
  outline: none;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-actions {
  justify-content: space-between;
  align-items: center;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-hint {
  font-size: 10.5px;
  opacity: 0.78;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-actions > button.dsh-matrix-studio-primary {
  margin-left: auto;
  gap: 0.3rem;
  min-height: 2rem;
  padding: 0.3rem 0.95rem;
  font-size: 12px;
  border-radius: 999px;
}
.dsh-matrix-studio .dsh-matrix-studio-talk .dsh-matrix-studio-quote {
  border: 1px solid color-mix(in srgb, var(--ms-teal) 32%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--ms-teal) 8%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 11.5px;
}
.dsh-matrix-studio .dsh-matrix-studio-talk .dsh-matrix-studio-quote button {
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--ms-card-line);
  color: var(--dsw-alias-label-secondary);
}

/* --- Responsive adjustments ---------------------------------------- */
@media (max-width: 960px) {
  .dsh-matrix-studio .dsh-matrix-studio-canvas {
    grid-template-columns: minmax(0, 1fr);
  }
  .dsh-matrix-studio .dsh-matrix-studio-canvas > .dsh-matrix-studio-canvas-main {
    order: 1;
  }
  .dsh-matrix-studio .dsh-matrix-studio-canvas > .dsh-matrix-studio-talk {
    order: 2;
    position: static;
    height: auto;
    max-height: none;
  }
  .dsh-matrix-studio .dsh-matrix-studio-brief-grid,
  .dsh-matrix-studio .dsh-matrix-studio-brief-picks,
  .dsh-matrix-studio .dsh-matrix-studio-draft-layout,
  .dsh-matrix-studio .dsh-matrix-studio-draft-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 620px) {
  .dsh-matrix-studio .dsh-matrix-studio-create-head {
    align-items: flex-start;
  }
  .dsh-matrix-studio .dsh-matrix-studio-steps {
    width: 100%;
  }
  .dsh-matrix-studio .dsh-matrix-studio-sheet-head {
    padding: 0.6rem 0.75rem;
  }
  .dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-note[data-layout="wx"] {
    padding: 1rem 0.9rem 1.2rem;
  }
  .dsh-matrix-studio .dsh-matrix-studio-brief {
    padding: 0.85rem;
  }
}
`;
		let installed = false;
		function ensureStyles() {
			if (installed || typeof document === "undefined") return;
			const current = document.querySelector("style[data-dsh-matrix-studio]");
			if (current !== null) {
				if (current.textContent !== studioCss) current.textContent = studioCss;
				installed = true;
				return;
			}
			const style = document.createElement("style");
			style.dataset.matrixStudio = "";
			style.textContent = studioCss;
			document.head.appendChild(style);
			installed = true;
		}
		//#endregion
		//#region modules.config.ts
		/**
		* Level-1 catalog entries for this build.
		* The client reads this table when it draws the catalog. Domain registration,
		* channel adapters, and the host do not.
		* Turn an entry on, then run the existing build, to show it again.
		*/
		const moduleEntries = {
			media: true,
			stock: true,
			office: true,
			commerce: true
		};
		//#endregion
		//#region src/shell/entries.ts
		/**
		* Catalog display order. The registry keeps its own order; key order in the
		* config is not the catalog order.
		*/
		const DOMAIN_ORDER = [
			"media",
			"stock",
			"office",
			"commerce"
		];
		/** Domain ids from `order` whose entry is on. */
		function visibleDomainIds(order, entries) {
			return order.filter((id) => entries[id]);
		}
		//#endregion
		//#region src/shell/view-state.ts
		/**
		* Catalog and workspace the studio last showed.
		* The first visit opens the first level-1 entry this build still shows.
		* When that entry is 自媒体, the page is 公众号 / 创作. A later visit,
		* including a refresh, reads this record back. A record that cannot be read,
		* or one whose domain is hidden in this build, uses that same landing.
		*/
		const STUDIO_VIEW_KEY = "dsh-matrix-studio:view";
		const VIEW_VERSION = 1;
		const WORK_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/;
		function defaultStudioView() {
			return {
				space: {
					domain: "media",
					channel: "wx",
					page: "create"
				},
				openDomains: ["media"],
				openChannels: ["wx"],
				lastPage: {},
				canvasOpen: false
			};
		}
		function readStudioView(entries = moduleEntries) {
			try {
				const text = studioStorage().getItem(STUDIO_VIEW_KEY);
				if (text === null || text.length === 0) return withVisibleDomain(defaultStudioView(), entries);
				return withVisibleDomain(parseStudioView(JSON.parse(text)) ?? defaultStudioView(), entries);
			} catch {
				return withVisibleDomain(defaultStudioView(), entries);
			}
		}
		/**
		* A hidden domain cannot stay on screen. The workspace moves to the first
		* entry still shown, in catalog order. When none remain, the record is left
		* as it is and the shell draws an empty catalog instead of a domain page.
		*/
		function withVisibleDomain(view, entries) {
			const visible = visibleDomainIds(DOMAIN_ORDER, entries);
			if (visible.includes(view.space.domain)) return view;
			const first = visible[0];
			if (first === void 0) return view;
			if (first === "media") return defaultStudioView();
			return closedLanding(first);
		}
		/** Later notice for a domain other than 自媒体. A domain with children starts open. */
		function closedLanding(domain) {
			const registered = domains.find((item) => item.id === domain);
			const hasChildren = registered !== void 0 && (registered.channels.length > 0 || registered.stages.length > 0);
			return {
				space: { domain },
				openDomains: hasChildren ? [domain] : [],
				openChannels: [],
				lastPage: {},
				canvasOpen: false
			};
		}
		function writeStudioView(view) {
			const body = {
				version: VIEW_VERSION,
				space: { ...view.space },
				openDomains: [...view.openDomains],
				openChannels: [...view.openChannels],
				lastPage: { ...view.lastPage },
				canvasOpen: view.canvasOpen,
				...view.selectedId !== void 0 ? { selectedId: view.selectedId } : {},
				...view.statusFilter !== void 0 ? { statusFilter: view.statusFilter } : {},
				...view.wxAccountId !== void 0 ? { wxAccountId: view.wxAccountId } : {}
			};
			try {
				studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify(body));
			} catch {}
		}
		/**
		* Browser localStorage when it can be written. A runtime without one, including
		* this repo's test window, keeps the same record in memory for the page.
		*/
		function studioStorage() {
			if (resolved !== void 0) return resolved;
			resolved = nativeStorage() ?? new MemoryStorage();
			return resolved;
		}
		function nativeStorage() {
			try {
				const storage = globalThis.window?.localStorage;
				if (storage == null || typeof storage.getItem !== "function" || typeof storage.setItem !== "function") return;
				const probe = `${STUDIO_VIEW_KEY}:probe`;
				storage.setItem(probe, "1");
				storage.removeItem(probe);
				return storage;
			} catch {
				return;
			}
		}
		var MemoryStorage = class {
			items = /* @__PURE__ */ new Map();
			get length() {
				return this.items.size;
			}
			clear() {
				this.items.clear();
			}
			getItem(key) {
				return this.items.get(key) ?? null;
			}
			key(index) {
				return [...this.items.keys()][index] ?? null;
			}
			removeItem(key) {
				this.items.delete(key);
			}
			setItem(key, value) {
				this.items.set(key, value);
			}
		};
		let resolved;
		function parseStudioView(value) {
			if (!isRecord$1(value) || value.version !== VIEW_VERSION) return void 0;
			const space = parseSpace(value.space);
			if (space === void 0) return void 0;
			const openDomains = idList(value.openDomains, isDomainId) ?? [space.domain];
			const openChannels = idList(value.openChannels, isChannelId) ?? (space.channel !== void 0 ? [space.channel] : []);
			const lastPage = withCurrentPage(parseLastPage(value.lastPage), space);
			const selectedId = typeof value.selectedId === "string" && WORK_ID.test(value.selectedId) ? value.selectedId : void 0;
			const statusFilter = isWorkStatus(value.statusFilter) ? value.statusFilter : void 0;
			const wxAccountId = typeof value.wxAccountId === "string" && WORK_ID.test(value.wxAccountId) ? value.wxAccountId : void 0;
			return {
				space,
				openDomains,
				openChannels,
				lastPage,
				canvasOpen: value.canvasOpen === true && selectedId !== void 0,
				...selectedId !== void 0 ? { selectedId } : {},
				...statusFilter !== void 0 ? { statusFilter } : {},
				...wxAccountId !== void 0 ? { wxAccountId } : {}
			};
		}
		function parseSpace(value) {
			if (!isRecord$1(value) || !isDomainId(value.domain)) return void 0;
			const domain = domains.find((item) => item.id === value.domain);
			if (domain === void 0) return void 0;
			const channel = value.channel;
			const stage = value.stage;
			const page = value.page;
			if (channel !== void 0 && stage !== void 0) return void 0;
			if (isChannelId(channel)) {
				if (!domain.channels.includes(channel)) return void 0;
				if (!isPageId(page) || !pagesFor(channel).includes(page)) return void 0;
				return {
					domain: domain.id,
					channel,
					page
				};
			}
			if (channel !== void 0) return void 0;
			if (typeof stage === "string") {
				if (!domain.stages.includes(stage) || page !== void 0) return void 0;
				return {
					domain: domain.id,
					stage
				};
			}
			if (stage !== void 0 || page !== void 0) return void 0;
			return { domain: domain.id };
		}
		function parseLastPage(value) {
			if (!isRecord$1(value)) return {};
			const pages = {};
			for (const channel of ["wx", "xhs"]) {
				const page = value[channel];
				if (!isPageId(page) || !pagesFor(channel).includes(page)) continue;
				pages[channel] = page;
			}
			return pages;
		}
		/** The page on screen is the page a later click of that channel returns to. */
		function withCurrentPage(lastPage, space) {
			if (space.channel === void 0 || space.page === void 0) return lastPage;
			return {
				...lastPage,
				[space.channel]: space.page
			};
		}
		function idList(value, accept) {
			if (!Array.isArray(value)) return void 0;
			const ids = [];
			for (const item of value) {
				if (!accept(item) || ids.includes(item)) continue;
				ids.push(item);
			}
			return ids;
		}
		function isDomainId(value) {
			return typeof value === "string" && domains.some((domain) => domain.id === value);
		}
		function isChannelId(value) {
			return value === "xhs" || value === "wx";
		}
		/**
		* Every page a channel can show. The channel-specific list is `pagesFor`;
		* this only rejects values that name no page at all.
		*/
		function isPageId(value) {
			return value === "config" || value === "create" || value === "sources" || value === "board";
		}
		function isWorkStatus(value) {
			return typeof value === "string" && WORK_STATUSES.includes(value);
		}
		function isRecord$1(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		//#endregion
		//#region src/shell/wx-config-state.ts
		const WX_CONFIG_KEY = "dsh-matrix-studio:wx-config";
		const VERSION = 1;
		const DETAIL_MAX = 80;
		/** Empty and ready are account state. Every other reason is a probe or form error. */
		const KEPT_REASONS = /* @__PURE__ */ new Set(["ok", "unconfigured"]);
		/** Masks and draft defaults survive a refresh. Probe errors do not. */
		function durableWxConfig(outcome) {
			const reason = outcome.reason !== void 0 && KEPT_REASONS.has(outcome.reason) ? outcome.reason : void 0;
			return {
				status: outcome.status,
				...outcome.loggedIn !== void 0 ? { loggedIn: outcome.loggedIn } : {},
				...reason !== void 0 ? { reason } : {},
				...outcome.appIdMask !== void 0 ? { appIdMask: outcome.appIdMask } : {},
				...outcome.secretMask !== void 0 ? { secretMask: outcome.secretMask } : {},
				...outcome.draftAuthor !== void 0 ? { draftAuthor: outcome.draftAuthor } : {},
				...outcome.draftSourceUrl !== void 0 ? { draftSourceUrl: outcome.draftSourceUrl } : {},
				...outcome.openComment !== void 0 ? { openComment: outcome.openComment } : {},
				...outcome.fansOnlyComment !== void 0 ? { fansOnlyComment: outcome.fansOnlyComment } : {},
				...outcome.mpAppIdMask !== void 0 ? { mpAppIdMask: outcome.mpAppIdMask } : {},
				...outcome.mpSecretMask !== void 0 ? { mpSecretMask: outcome.mpSecretMask } : {}
			};
		}
		function readWxConfigView() {
			try {
				const text = studioStorage().getItem(WX_CONFIG_KEY);
				if (text === null || text.length === 0) return void 0;
				const parsed = parseWxConfigView(JSON.parse(text));
				return parsed === void 0 ? void 0 : durableWxConfig(parsed);
			} catch {
				return;
			}
		}
		/** Skip an unavailable host. A private window can refuse the write; the open page still shows the result. */
		function writeWxConfigView(outcome) {
			if (outcome.status === "unavailable") return;
			const kept = durableWxConfig(outcome);
			const body = {
				version: VERSION,
				status: kept.status,
				...kept.loggedIn !== void 0 ? { loggedIn: kept.loggedIn } : {},
				...text(kept.reason) !== void 0 ? { reason: text(kept.reason) } : {},
				...text(kept.appIdMask) !== void 0 ? { appIdMask: text(kept.appIdMask) } : {},
				...text(kept.secretMask) !== void 0 ? { secretMask: text(kept.secretMask) } : {},
				...text(kept.draftAuthor, 16) !== void 0 ? { draftAuthor: text(kept.draftAuthor, 16) } : {},
				...text(kept.draftSourceUrl, 200) !== void 0 ? { draftSourceUrl: text(kept.draftSourceUrl, 200) } : {},
				...kept.openComment !== void 0 ? { openComment: kept.openComment === true } : {},
				...kept.fansOnlyComment !== void 0 ? { fansOnlyComment: kept.fansOnlyComment === true } : {},
				...text(kept.mpAppIdMask) !== void 0 ? { mpAppIdMask: text(kept.mpAppIdMask) } : {},
				...text(kept.mpSecretMask) !== void 0 ? { mpSecretMask: text(kept.mpSecretMask) } : {}
			};
			try {
				studioStorage().setItem(WX_CONFIG_KEY, JSON.stringify(body));
			} catch {}
		}
		function parseWxConfigView(value) {
			if (!isRecord(value) || value.version !== VERSION || typeof value.status !== "string" || value.status.length === 0) return;
			const outcome = { status: value.status };
			if (typeof value.loggedIn === "boolean") outcome.loggedIn = value.loggedIn;
			assignText(outcome, "reason", value.reason);
			assignText(outcome, "detail", value.detail, DETAIL_MAX);
			assignText(outcome, "appIdMask", value.appIdMask);
			assignText(outcome, "secretMask", value.secretMask);
			assignText(outcome, "draftAuthor", value.draftAuthor, 16);
			assignText(outcome, "draftSourceUrl", value.draftSourceUrl, 200);
			if (typeof value.openComment === "boolean") outcome.openComment = value.openComment;
			if (typeof value.fansOnlyComment === "boolean") outcome.fansOnlyComment = value.fansOnlyComment;
			assignText(outcome, "mpAppIdMask", value.mpAppIdMask);
			assignText(outcome, "mpSecretMask", value.mpSecretMask);
			assignText(outcome, "mpReason", value.mpReason);
			return outcome;
		}
		function assignText(outcome, key, value, max = 200) {
			const kept = text(value, max);
			if (kept !== void 0) outcome[key] = kept;
		}
		function text(value, max = 200) {
			if (typeof value !== "string") return void 0;
			const trimmed = value.trim();
			if (trimmed.length === 0 || trimmed.length > max) return void 0;
			return trimmed;
		}
		function isRecord(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		//#endregion
		//#region src/shell/Studio.tsx
		/**
		* Centre-column shell. It does not read a chat session: the left-sidebar row
		* opens this panel on its own. The catalog on the left is a tree of at most three
		* levels; the workspace on the right shows one page of the selected node.
		* Config is page state, not work state.
		*/
		const DOMAIN_LABEL = {
			media: "domainMedia",
			commerce: "domainCommerce",
			office: "domainOffice",
			stock: "domainStock"
		};
		const CHANNEL_LABEL = {
			xhs: "channelXhs",
			wx: "channelWx"
		};
		const PAGE_LABEL = {
			config: "pageConfig",
			create: "pageCreate",
			sources: "pageSources",
			board: "pageBoard"
		};
		const DOMAIN_GLYPH = {
			media: "media",
			commerce: "commerce",
			office: "office",
			stock: "stock"
		};
		const CHANNEL_GLYPH = {
			xhs: "xhs",
			wx: "wx"
		};
		const PAGE_GLYPH = {
			config: "config",
			create: "create",
			sources: "plug",
			board: "board"
		};
		const STATUS_LABEL = {
			创作中: "statusDrafting",
			待确认: "statusPending",
			已交付: "statusDelivered",
			待复核: "statusReview"
		};
		/** Counting and filtering order for the work board. */
		const STATUS_ORDER = [
			"创作中",
			"待确认",
			"已交付",
			"待复核"
		];
		function domainInOrder(id) {
			return domains.find((item) => item.id === id);
		}
		/** The domain a channel belongs to. The catalog only shows channels under their own domain. */
		function domainOfChannel(channel) {
			return domains.find((item) => item.channels.includes(channel))?.id;
		}
		/** Expanding a node leaves its siblings alone. */
		function toggled(list, item) {
			return list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];
		}
		function withItem(list, item) {
			return list.includes(item) ? list : [...list, item];
		}
		/** Centre page. The slot passes locale `t` and the remote methods; a session id is not required. */
		function StudioMain(injected) {
			const { t, listWorks, createWork, createSession, ensureSession, addEvidence, saveBrief, adoptVersion, listVersions, getVersion, copyWork, cachedToolStatus, restoreVersion, addMaterial, removeMaterial, listMaterials, resolveLink, toolStatus, renameWork, deleteWork, acceptPatch, completeTurn, callAdapter } = injected;
			const latest = (0, react.useRef)(injected);
			latest.current = injected;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Studio, {
				t,
				api: (0, react.useMemo)(() => ({
					get mirror() {
						return latest.current.mirror;
					},
					get openPlugins() {
						return latest.current.openPlugins;
					},
					listWorks,
					createWork,
					createSession,
					ensureSession,
					addEvidence,
					saveBrief,
					adoptVersion,
					listVersions,
					getVersion,
					copyWork,
					cachedToolStatus,
					restoreVersion,
					addMaterial,
					removeMaterial,
					listMaterials,
					resolveLink,
					toolStatus,
					renameWork,
					deleteWork,
					acceptPatch,
					completeTurn,
					callAdapter
				}), [
					listWorks,
					createWork,
					createSession,
					ensureSession,
					addEvidence,
					saveBrief,
					adoptVersion,
					listVersions,
					getVersion,
					copyWork,
					cachedToolStatus,
					restoreVersion,
					addMaterial,
					removeMaterial,
					listMaterials,
					resolveLink,
					toolStatus,
					renameWork,
					deleteWork,
					acceptPatch,
					completeTurn,
					callAdapter
				]),
				host: "main"
			});
		}
		function Studio({ t, api, host, width, entries }) {
			ensureStyles();
			const shown = entries ?? moduleEntries;
			const rootRef = (0, react.useRef)(null);
			const measured = useWidth(rootRef, width);
			const layout = layoutForWidth(width ?? measured);
			const rootClass = host === "main" ? "dsh-matrix-studio dsh-matrix-studio-main" : "dsh-matrix-studio";
			/**
			* Opens the first entry this build still shows. For 自媒体 that is
			* 公众号 / 创作, with that branch expanded. A later visit resumes the
			* catalog, page, filter, and open work when that domain is still shown.
			*/
			const [restored] = (0, react.useState)(() => readStudioView(shown));
			const [space, setSpace] = (0, react.useState)(restored.space);
			/** Expanded nodes. Domains and channels open independently; opening one leaves the others alone. */
			const [openDomains, setOpenDomains] = (0, react.useState)(restored.openDomains);
			const [openChannels, setOpenChannels] = (0, react.useState)(restored.openChannels);
			/** The page each channel was last left on. A channel not opened yet starts on 创作. */
			const [lastPage, setLastPage] = (0, react.useState)(restored.lastPage);
			/** Whether the creation canvas replaces the work table. Never written onto a work. */
			const [canvasOpen, setCanvasOpen] = (0, react.useState)(restored.canvasOpen);
			const [statusFilter, setStatusFilter] = (0, react.useState)(restored.statusFilter);
			const [works, setWorks] = (0, react.useState)([]);
			const [errors, setErrors] = (0, react.useState)([]);
			const [loading, setLoading] = (0, react.useState)(true);
			const [selectedId, setSelectedId] = (0, react.useState)(restored.selectedId);
			const [notice, setNotice] = (0, react.useState)(void 0);
			const [editingId, setEditingId] = (0, react.useState)(void 0);
			const [draftTitle, setDraftTitle] = (0, react.useState)("");
			const [confirmId, setConfirmId] = (0, react.useState)(void 0);
			const [wxAccountId, setWxAccountId] = (0, react.useState)(restored.wxAccountId);
			const [wxAccounts, setWxAccounts] = (0, react.useState)(void 0);
			const [accountMenu, setAccountMenu] = (0, react.useState)(false);
			const [addingAccount, setAddingAccount] = (0, react.useState)(false);
			/** Versions of the work currently open in the canvas. Keyed by work id in memory only. */
			const [versions, setVersions] = (0, react.useState)([]);
			const [versionsLoading, setVersionsLoading] = (0, react.useState)(false);
			const [versionsError, setVersionsError] = (0, react.useState)(void 0);
			const [materialError, setMaterialError] = (0, react.useState)(void 0);
			const [addingMaterial, setAddingMaterial] = (0, react.useState)(false);
			/** Material bodies trimmed to the prompt budget, refreshed when the set changes. */
			const [materials, setMaterials] = (0, react.useState)([]);
			/** The last tool report, read once so the Sources page paints before it rechecks. */
			const [toolCache, setToolCache] = (0, react.useState)(void 0);
			const busy = (0, react.useRef)(false);
			/** The primary create action is waiting on the roster or the host. */
			const [creating, setCreating] = (0, react.useState)(false);
			/**
			* One roster read per account id, shared by the header effect and the create
			* action. Reading it costs a WeChat probe, so a click must not start a second
			* one while the first is still pending.
			*/
			const rosterQuery = (0, react.useRef)(void 0);
			const domainsInOrder = visibleDomainIds(DOMAIN_ORDER, shown).map(domainInOrder).filter((item) => item !== void 0);
			const domain = domainsInOrder.find((item) => item.id === space.domain);
			const channel = space.channel;
			const page = channel === void 0 ? void 0 : space.page;
			const rosterReady = wxAccounts !== void 0;
			const visible = channel === void 0 ? [] : works.filter((work) => {
				if (work.channel !== channel) return false;
				if (channel === "wx" && rosterReady && wxAccountId !== void 0) return work.accountId === wxAccountId;
				return true;
			});
			const selected = visible.find((work) => work.id === selectedId);
			const listed = statusFilter === void 0 ? visible : visible.filter((work) => work.status === statusFilter);
			const restoringCanvas = canvasOpen && page === "create" && selected === void 0 && selectedId !== void 0 && loading;
			const canvas = canvasOpen && page === "create" && selected !== void 0;
			const unboundId = canvas && selected !== void 0 && selected.sessionId === void 0 ? selected.id : void 0;
			(0, react.useEffect)(() => {
				if (unboundId === void 0) return;
				let cancel = false;
				(async () => {
					const created = api.createSession === void 0 ? void 0 : await api.createSession().catch(() => void 0);
					if (cancel) return;
					try {
						const next = await api.ensureSession(unboundId, created);
						if (cancel || next.sessionId === void 0) return;
						const bound = next.sessionId;
						setWorks((current) => current.map((item) => item.id === next.id && item.sessionId === void 0 ? {
							...item,
							sessionId: bound
						} : item));
					} catch {
						if (!cancel) setNotice(t("sessionMissing"));
					}
				})();
				return () => {
					cancel = true;
				};
			}, [
				api,
				unboundId,
				t
			]);
			(0, react.useEffect)(() => {
				let cancel = false;
				api.listWorks().then((list) => {
					if (cancel) return;
					setWorks(list.works);
					setErrors(list.errors);
					setLoading(false);
				}, () => {
					if (cancel) return;
					setLoading(false);
					setNotice(t("noProfile"));
				});
				return () => {
					cancel = true;
				};
			}, [api, t]);
			(0, react.useEffect)(() => {
				writeStudioView({
					space,
					openDomains,
					openChannels,
					lastPage,
					canvasOpen,
					...selectedId !== void 0 ? { selectedId } : {},
					...statusFilter !== void 0 ? { statusFilter } : {},
					...wxAccountId !== void 0 ? { wxAccountId } : {}
				});
			}, [
				space,
				openDomains,
				openChannels,
				lastPage,
				canvasOpen,
				selectedId,
				statusFilter,
				wxAccountId
			]);
			/**
			* Read the official-account roster for one account id. The header effect and
			* the create action share the pending read, so clicking 新作品 while the
			* roster is still loading does not start a second probe or invent an account.
			*/
			function rosterFor(accountId) {
				const key = accountId ?? "";
				const cached = rosterQuery.current;
				if (cached !== void 0 && cached.key === key) return cached.pending;
				const pending = api.callAdapter("wx", "loginStatus", key.length > 0 ? JSON.stringify({ accountId }) : "");
				rosterQuery.current = {
					key,
					pending
				};
				pending.catch(() => {
					if (rosterQuery.current?.pending === pending) rosterQuery.current = void 0;
				});
				return pending;
			}
			(0, react.useEffect)(() => {
				if (channel !== "wx") return void 0;
				let cancel = false;
				rosterFor(wxAccountId).then((result) => {
					if (cancel || result.accounts === void 0) return;
					setWxAccounts(result.accounts);
					const known = result.accountId !== void 0 && result.accounts.some((item) => item.id === result.accountId) ? result.accountId : result.accounts[0]?.id;
					setWxAccountId((current) => {
						if (current !== void 0 && result.accounts?.some((item) => item.id === current)) return current;
						return known;
					});
				}, () => void 0);
				return () => {
					cancel = true;
				};
			}, [
				api,
				channel,
				wxAccountId
			]);
			(0, react.useEffect)(() => {
				if (loading || selectedId === void 0) return;
				if (works.some((work) => work.id === selectedId)) return;
				setSelectedId(void 0);
				setCanvasOpen(false);
			}, [
				loading,
				works,
				selectedId
			]);
			if (domainsInOrder.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: rootRef,
				className: rootClass,
				"data-studio": "shell",
				"data-layout": layout,
				"data-session": "none",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-shell",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Catalog, {
						t,
						space,
						openDomains,
						openChannels,
						domainsInOrder,
						onDomain: () => void 0,
						onToggleDomain: () => void 0,
						onChannel: () => void 0,
						onToggleChannel: () => void 0,
						onStage: () => void 0,
						onPage: () => void 0
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { className: "dsh-matrix-studio-desk" })]
				})
			});
			if (domain === void 0) return null;
			const activeDomain = domain;
			function applyRoster(result) {
				if (result.accounts === void 0) return;
				const accounts = result.accounts;
				setWxAccounts(accounts);
				setWxAccountId((current) => {
					if (accounts.length === 0) return void 0;
					if (result.accountId !== void 0 && accounts.some((item) => item.id === result.accountId)) return result.accountId;
					if (current !== void 0 && accounts.some((item) => item.id === current)) return current;
					return accounts[0]?.id;
				});
			}
			function chooseAccount(id) {
				setAccountMenu(false);
				setWxAccountId(id);
				const open = works.find((work) => work.id === selectedId);
				if (open !== void 0 && open.accountId !== void 0 && open.accountId !== id) setCanvasOpen(false);
			}
			async function create() {
				if (!activeDomain.enabled || channel === void 0 || busy.current) return;
				busy.current = true;
				setCreating(true);
				setNotice(void 0);
				try {
					let accountId = wxAccountId;
					if (channel === "wx") {
						let accounts = wxAccounts;
						const known = accountId !== void 0 && accounts?.some((item) => item.id === accountId) === true;
						if (!rosterReady || !known) {
							const result = await rosterFor(accountId);
							if (result.accounts !== void 0) {
								accounts = result.accounts;
								applyRoster(result);
								accountId = result.accountId !== void 0 && accounts.some((item) => item.id === result.accountId) ? result.accountId : accounts.some((item) => item.id === wxAccountId) ? wxAccountId : accounts[0]?.id;
							}
						}
						if (accounts !== void 0 && accounts.length === 0) {
							setAddingAccount(true);
							return;
						}
					}
					const sessionId = api.createSession === void 0 ? void 0 : await api.createSession().catch(() => void 0);
					const work = await api.createWork(channel, channel === "wx" ? accountId : void 0, sessionId);
					setWorks((current) => [...current, work]);
					setSelectedId(work.id);
					setEditingId(void 0);
					setConfirmId(void 0);
					setCanvasOpen(true);
				} catch {
					setNotice(t("createFailed"));
				} finally {
					busy.current = false;
					setCreating(false);
				}
			}
			/**
			* Move to a channel. A work stays selected only when it belongs to that channel.
			* The channel already on screen collapses instead, and the workspace stays.
			*/
			function openChannelOf(next) {
				if (next === channel && openChannels.includes(next)) {
					setOpenChannels((current) => toggled(current, next));
					return;
				}
				const nextDomain = domainOfChannel(next);
				setSpace((current) => ({
					domain: nextDomain ?? current.domain,
					channel: next,
					page: lastPage[next] ?? "create"
				}));
				setOpenChannels((current) => withItem(current, next));
				setEditingId(void 0);
				setConfirmId(void 0);
				setStatusFilter(void 0);
				if (works.find((item) => item.id === selectedId)?.channel !== next) {
					setSelectedId(void 0);
					setCanvasOpen(false);
				}
			}
			/** A node with children only expands or collapses. The workspace stays put. */
			function toggleDomain(id) {
				setOpenDomains((current) => toggled(current, id));
			}
			/** The pages of one channel expand on their own; other channels keep their state. */
			function toggleChannel(id) {
				setOpenChannels((current) => toggled(current, id));
			}
			/**
			* Level-1 row: a node with children toggles. A node without children has
			* nothing to expand, so it moves the workspace to its later notice.
			*/
			function chooseDomain(next, id) {
				if (next !== void 0 && (next.channels.length > 0 || next.stages.length > 0)) {
					toggleDomain(id);
					return;
				}
				setSpace({ domain: id });
				setEditingId(void 0);
				setConfirmId(void 0);
				setCanvasOpen(false);
			}
			function openStage(next, stage) {
				setSpace({
					domain: next,
					stage
				});
				setEditingId(void 0);
				setConfirmId(void 0);
				setCanvasOpen(false);
			}
			function openPage(nextChannel, next) {
				const nextDomain = domainOfChannel(nextChannel);
				setSpace((current) => ({
					domain: nextDomain ?? current.domain,
					channel: nextChannel,
					page: next
				}));
				setLastPage((current) => ({
					...current,
					[nextChannel]: next
				}));
				setEditingId(void 0);
				setConfirmId(void 0);
			}
			function selectWork(id) {
				if (editingId !== void 0 && editingId !== id) setEditingId(void 0);
				if (confirmId !== void 0 && confirmId !== id) setConfirmId(void 0);
				setSelectedId(id);
			}
			/** Opening a work replaces the table with its canvas; the catalog stays where it is. */
			function openCanvas(id) {
				selectWork(id);
				setCanvasOpen(true);
			}
			function closeCanvas() {
				setCanvasOpen(false);
			}
			function chooseStatus(status) {
				setStatusFilter((current) => current === status ? void 0 : status);
			}
			function beginEdit(work) {
				setNotice(void 0);
				setConfirmId(void 0);
				setSelectedId(work.id);
				if (editingId === work.id) return;
				setDraftTitle(work.title);
				setEditingId(work.id);
			}
			function cancelEdit() {
				setEditingId(void 0);
				setDraftTitle("");
			}
			async function saveTitle() {
				if (editingId === void 0 || busy.current) return;
				busy.current = true;
				setNotice(void 0);
				try {
					const work = await api.renameWork(editingId, draftTitle);
					setWorks((current) => current.map((item) => item.id === work.id ? work : item));
					setEditingId(void 0);
					setDraftTitle("");
				} catch {
					setNotice(t("renameFailed"));
				} finally {
					busy.current = false;
				}
			}
			function askDelete(work) {
				setNotice(void 0);
				setEditingId(void 0);
				setSelectedId(work.id);
				setConfirmId(work.id);
			}
			function cancelDelete() {
				setConfirmId(void 0);
			}
			async function confirmDelete(id) {
				if (busy.current) return;
				busy.current = true;
				setNotice(void 0);
				try {
					await api.deleteWork(id);
					setWorks((current) => current.filter((item) => item.id !== id));
					setSelectedId((current) => current === id ? void 0 : current);
					setConfirmId(void 0);
					setEditingId((current) => current === id ? void 0 : current);
				} catch {
					setNotice(t("deleteFailed"));
				} finally {
					busy.current = false;
				}
			}
			function replaceWork(work) {
				setWorks((current) => current.map((item) => item.id === work.id ? work : item));
			}
			/** Read the version list for the work now on screen. Failures stay local to the strip. */
			async function loadVersions(workId) {
				setVersionsLoading(true);
				setVersionsError(void 0);
				try {
					setVersions(await api.listVersions(workId));
				} catch {
					setVersions([]);
					setVersionsError(t("versionListFailed"));
				} finally {
					setVersionsLoading(false);
				}
			}
			/** Adopt one answer, then refresh the body and the strip together. */
			async function adoptVersion(workId, markdown) {
				setNotice(void 0);
				try {
					replaceWork((await api.adoptVersion(workId, markdown)).work);
					await loadVersions(workId);
				} catch {
					setNotice(t("adoptFailed"));
				}
			}
			/** Restore an older version as a new one; history is not rewritten. */
			async function restoreVersion(workId, n) {
				setNotice(void 0);
				try {
					replaceWork((await api.restoreVersion(workId, n)).work);
					await loadVersions(workId);
				} catch {
					setNotice(t("versionRestoreFailed"));
				}
			}
			/** Read one stored version for the read-only view. It never touches the body. */
			async function readVersion(workId, n) {
				try {
					return await api.getVersion(workId, n);
				} catch {
					setNotice(t("versionListFailed"));
					return;
				}
			}
			/** The cached tool report, read the first time the Sources page is reached. */
			const toolCacheRead = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				if (page !== "sources" || toolCacheRead.current || api.cachedToolStatus === void 0) return;
				toolCacheRead.current = true;
				let cancel = false;
				api.cachedToolStatus().then((cached) => {
					if (!cancel && cached !== void 0) setToolCache(cached);
				}).catch(() => void 0);
				return () => {
					cancel = true;
				};
			}, [page, api]);
			/** Copy a delivered work into a fresh 创作中 work and open it. */
			async function copyWork(workId) {
				setNotice(void 0);
				try {
					const sessionId = api.createSession === void 0 ? void 0 : await api.createSession().catch(() => void 0);
					const copy = await api.copyWork(workId, sessionId);
					setWorks((current) => [copy, ...current]);
					setSelectedId(copy.id);
					setCanvasOpen(true);
				} catch {
					setNotice(t("copyFailed"));
				}
			}
			/** Give a work whose session vanished a new one, without pretending it is the old one. */
			async function rebuildSession(workId) {
				setNotice(void 0);
				try {
					const sessionId = api.createSession === void 0 ? void 0 : await api.createSession().catch(() => void 0);
					replaceWork(await api.ensureSession(workId, sessionId));
				} catch {
					setNotice(t("turnFailed"));
				}
			}
			/** Fetch and attach one material. The card shows the failure; nothing is written on error. */
			async function addMaterial(workId, request) {
				setMaterialError(void 0);
				setAddingMaterial(true);
				try {
					const outcome = await api.addMaterial(workId, request);
					if (!outcome.ok) {
						setMaterialError(materialFailureCopy(t, outcome.failure));
						return;
					}
					if (outcome.updated === true) setMaterialError(t("mirrorSourceUpdated"));
					const found = (await api.listWorks()).works.find((work) => work.id === workId);
					if (found !== void 0) replaceWork(found);
					await loadMaterials(workId);
				} catch {
					setMaterialError(t("materialAddFailed"));
				} finally {
					setAddingMaterial(false);
				}
			}
			/** Drop one material reference. The body stays in its snapshot until removed. */
			async function removeMaterial(workId, materialId) {
				setMaterialError(void 0);
				try {
					replaceWork(await api.removeMaterial(workId, materialId));
					await loadMaterials(workId);
				} catch {
					setMaterialError(t("materialRemoveFailed"));
				}
			}
			/**
			* Read the snapshot bodies and trim them to the prompt budget. The browser
			* never sees a snapshot until the user is about to send, so this runs when a
			* material changes rather than on every render.
			*/
			async function loadMaterials(workId) {
				try {
					const newestFirst = [...await api.listMaterials(workId)].reverse();
					setMaterials(budgetMaterials(newestFirst.map((snapshot) => ({
						id: snapshot.id,
						title: snapshot.title,
						markdown: snapshot.markdown,
						outline: snapshot.outline,
						kind: snapshot.kind
					}))).excerpts);
				} catch {
					setMaterials([]);
				}
			}
			async function acceptBlock(workId, patch) {
				const outcome = await api.acceptPatch(workId, patch);
				if (outcome.status === "accepted") setWorks((current) => current.map((item) => item.id === outcome.work.id ? outcome.work : item));
				return outcome;
			}
			const workControls = {
				editingId,
				draftTitle,
				confirmId,
				onDraftTitle: setDraftTitle,
				onEdit: beginEdit,
				onSaveTitle: () => {
					saveTitle();
				},
				onCancelEdit: cancelEdit,
				onAskDelete: askDelete,
				onConfirmDelete: (id) => {
					confirmDelete(id);
				},
				onCancelDelete: cancelDelete
			};
			const path = spacePath(t, space, activeDomain);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: rootRef,
				className: rootClass,
				"data-studio": "shell",
				"data-layout": layout,
				"data-domain": activeDomain.id,
				"data-space-channel": channel ?? "none",
				"data-space-page": page ?? "none",
				"data-session": "none",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-shell",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Catalog, {
						t,
						space,
						openDomains,
						openChannels,
						domainsInOrder,
						onDomain: chooseDomain,
						onToggleDomain: toggleDomain,
						onChannel: openChannelOf,
						onToggleChannel: toggleChannel,
						onStage: openStage,
						onPage: openPage
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-desk",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkspaceHeader, {
								t,
								path,
								page,
								canvas: canvas || restoringCanvas,
								enabled: activeDomain.enabled && channel !== void 0,
								onBack: closeCanvas,
								onCreate: () => {
									create();
								},
								createLabel: channel === "wx" && rosterReady && wxAccounts.length === 0 ? t("addAccount") : void 0,
								createBusy: creating,
								accounts: channel === "wx" ? wxAccounts : void 0,
								accountId: wxAccountId,
								menuOpen: accountMenu,
								onToggleMenu: () => {
									setAccountMenu((open) => !open);
								},
								onAccount: chooseAccount,
								onAddAccount: () => {
									setAccountMenu(false);
									setAddingAccount(true);
								},
								offerAdd: channel === "wx" && rosterReady && wxAccounts.length === 0 && (page !== "create" || canvas || restoringCanvas)
							}),
							addingAccount ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AddAccountDialog, {
								t,
								api,
								onClose: () => {
									setAddingAccount(false);
								},
								onCreated: (id) => {
									setAddingAccount(false);
									chooseAccount(id);
								}
							}) : null,
							restoringCanvas ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
								className: "dsh-matrix-studio-page",
								"data-page": "create",
								"data-restoring": "canvas",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-muted",
									children: t("loading")
								})
							}) : activeDomain.enabled ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EnabledDomain, {
								t,
								api,
								channel,
								page,
								canvas,
								listed,
								counts: statusCounts(visible),
								statusFilter,
								selected,
								selectedId,
								loading,
								errors,
								notice,
								onPage: (next) => {
									if (channel !== void 0) openPage(channel, next);
								},
								onOpen: openCanvas,
								onStatus: chooseStatus,
								onAccept: acceptBlock,
								onReplace: replaceWork,
								controls: workControls,
								account: channel === "wx" ? wxAccounts?.find((item) => item.id === wxAccountId) : void 0,
								accounts: channel === "wx" ? wxAccounts : void 0,
								onRoster: applyRoster,
								wxAccountId: channel === "wx" ? wxAccountId : void 0,
								rosterReady: channel === "wx" && rosterReady,
								onAddAccount: () => {
									setAccountMenu(false);
									setAddingAccount(true);
								},
								emptyAccount: channel === "wx" && rosterReady ? wxAccounts.length === 0 ? "roster" : "account" : void 0,
								onSaveBrief: async (workId, brief) => {
									replaceWork(await api.saveBrief(workId, brief));
								},
								onAdoptVersion: adoptVersion,
								onRestoreVersion: restoreVersion,
								versions,
								versionsLoading,
								versionsError,
								onLoadVersions: (workId) => {
									loadVersions(workId);
								},
								onAddMaterial: addMaterial,
								onRemoveMaterial: removeMaterial,
								onLoadMaterials: (workId) => {
									loadMaterials(workId);
								},
								materials,
								materialError,
								addingMaterial,
								onReadVersion: readVersion,
								onCopyWork: copyWork,
								onRebuildSession: rebuildSession,
								toolCache
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
								className: "dsh-matrix-studio-soon",
								"data-domain-state": "soon",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-soon-hero",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-soon-mark",
										"data-tone": activeDomain.id,
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
											name: DOMAIN_GLYPH[activeDomain.id],
											size: 22
										})
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-matrix-studio-soon-title",
										children: t("comingSoon")
									})]
								})
							})
						]
					})]
				})
			});
		}
		/** The header path, e.g. 自媒体 / 小红书 / 创作. */
		function spacePath(t, space, domain) {
			const parts = [t(DOMAIN_LABEL[domain.id])];
			if (space.channel !== void 0) parts.push(t(CHANNEL_LABEL[space.channel]));
			if (space.stage !== void 0) parts.push(t(space.stage));
			if (space.page !== void 0) parts.push(t(PAGE_LABEL[space.page]));
			return parts;
		}
		function statusCounts(works) {
			const counts = {
				创作中: 0,
				待确认: 0,
				已交付: 0,
				待复核: 0
			};
			for (const work of works) counts[work.status] += 1;
			return counts;
		}
		function Catalog({ t, space, openDomains, openChannels, domainsInOrder, onDomain, onToggleDomain, onChannel, onToggleChannel, onStage, onPage }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("nav", {
				className: "dsh-matrix-studio-catalog",
				"aria-label": t("catalog"),
				"data-catalog": "tree",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "dsh-matrix-studio-brand",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-matrix-studio-logo",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StudioIcon, { size: 15 })
					}), t("panel")]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: "dsh-matrix-studio-tree",
					role: "tree",
					"aria-label": t("catalog"),
					children: domainsInOrder.map((item) => {
						const open = openDomains.includes(item.id);
						const current = space.domain === item.id && space.channel === void 0 && space.stage === void 0;
						const hasChildren = item.channels.length > 0 || item.stages.length > 0;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							role: "treeitem",
							"aria-expanded": hasChildren ? open : void 0,
							"data-node": item.id,
							"data-enabled": item.enabled ? "true" : "false",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-row",
								"data-level": "1",
								children: [hasChildren ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Caret, {
									open,
									label: `${open ? t("collapse") : t("expand")}${t(DOMAIN_LABEL[item.id])}`,
									onToggle: () => {
										onToggleDomain(item.id);
									},
									dataToggle: item.id
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-caret-space",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "dsh-matrix-studio-node",
									"data-level": "1",
									"data-domain-node": item.id,
									"data-enabled": item.enabled ? "true" : "false",
									"aria-current": current ? "true" : void 0,
									onClick: () => {
										onDomain(item, item.id);
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { name: DOMAIN_GLYPH[item.id] }), t(DOMAIN_LABEL[item.id])]
								})]
							}), open ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
								role: "group",
								children: item.enabled ? item.channels.map((id) => {
									const channelOpen = openChannels.includes(id);
									const active = space.channel === id && space.page !== void 0;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
										role: "treeitem",
										"aria-expanded": channelOpen,
										"data-node": id,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dsh-matrix-studio-row",
											"data-level": "2",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Caret, {
												open: channelOpen,
												label: `${channelOpen ? t("collapse") : t("expand")}${t(CHANNEL_LABEL[id])}`,
												onToggle: () => {
													onToggleChannel(id);
												},
												dataToggle: id
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "dsh-matrix-studio-node",
												"data-level": "2",
												"data-channel": id,
												"aria-current": active ? "true" : void 0,
												onClick: () => {
													onChannel(id);
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { name: CHANNEL_GLYPH[id] }), t(CHANNEL_LABEL[id])]
											})]
										}), channelOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
											role: "group",
											children: pagesFor(id).map((next) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
												role: "treeitem",
												"data-node": next,
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: "dsh-matrix-studio-row",
													"data-level": "3",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dsh-matrix-studio-caret-space",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: "dsh-matrix-studio-node dsh-matrix-studio-leaf",
														"data-level": "3",
														"data-page-tab": next,
														"aria-current": space.channel === id && space.page === next ? "true" : void 0,
														onClick: () => {
															onPage(id, next);
														},
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { name: PAGE_GLYPH[next] }), t(PAGE_LABEL[next])]
													})]
												})
											}, next))
										}) : null]
									}, id);
								}) : item.stages.map((stage) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
									role: "treeitem",
									"data-node": stage,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsh-matrix-studio-row",
										"data-level": "2",
										"data-kind": "stage",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-caret-space",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dsh-matrix-studio-node dsh-matrix-studio-leaf",
											"data-level": "2",
											"data-stage": stage,
											"data-enabled": "false",
											"aria-current": space.domain === item.id && space.stage === stage ? "true" : void 0,
											onClick: () => {
												onStage(item.id, stage);
											},
											children: t(stage)
										})]
									})
								}, stage))
							}) : null]
						}, item.id);
					})
				})]
			});
		}
		/** The disclosure triangle. It toggles its own node only and never moves the workspace. */
		function Caret({ open, label, onToggle, dataToggle }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "dsh-matrix-studio-caret",
				"data-open": open ? "true" : "false",
				"data-toggle": dataToggle,
				"aria-expanded": open,
				"aria-label": label,
				onClick: onToggle
			});
		}
		function WorkspaceHeader({ t, path, page, canvas, enabled, onBack, onCreate, createLabel, createBusy, accounts, accountId, menuOpen, onToggleMenu, onAccount, onAddAccount, offerAdd }) {
			const title = path[path.length - 1] ?? "";
			const crumbs = path.slice(0, -1);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
				className: "dsh-matrix-studio-head",
				"data-head": "workspace",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-heading",
						children: [canvas ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "dsh-matrix-studio-back",
							"data-action": "back-to-works",
							onClick: onBack,
							children: ["← ", t("backToWorks")]
						}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
							className: "dsh-matrix-studio-path",
							"data-path": path.join(" / "),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-title",
								children: title
							}), crumbs.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-crumb",
								children: crumbs.flatMap((part, index) => {
									const item = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: index === crumbs.length - 1 ? "dsh-matrix-studio-crumb-here" : void 0,
										children: part
									}, `${part}-${index}`);
									if (index === 0) return [item];
									return [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-slash",
										"aria-hidden": "true",
										children: "›"
									}, `sep-${part}-${index}`), item];
								})
							}) : null]
						})]
					}),
					accounts !== void 0 && accounts.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-account-bar",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountSwitcher, {
							t,
							accounts,
							accountId,
							open: menuOpen,
							onToggle: onToggleMenu,
							onAccount
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "dsh-matrix-studio-account-add",
							"data-action": "add-account",
							onClick: onAddAccount,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
								name: "plus",
								size: 13
							}), t("addAccount")]
						})]
					}) : null,
					offerAdd ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-matrix-studio-primary",
						"data-action": "add-account",
						onClick: onAddAccount,
						children: t("addAccount")
					}) : null,
					enabled && page === "create" && !canvas ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dsh-matrix-studio-primary dsh-matrix-studio-head-new",
						"data-action": "new-work",
						disabled: createBusy === true,
						"aria-busy": createBusy === true,
						onClick: onCreate,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { name: "plus" }), createBusy === true ? t("workCreating") : createLabel ?? t("newWork")]
					}) : null
				]
			});
		}
		function AccountSwitcher({ t, accounts, accountId, open, onToggle, onAccount }) {
			const current = accounts.find((item) => item.id === accountId) ?? accounts[0];
			const currentName = [current?.label, current?.appIdMask].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-accounts",
				"data-account-switch": "",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dsh-matrix-studio-account-trigger",
					"aria-expanded": open,
					"aria-haspopup": "menu",
					"aria-label": currentName.length > 0 ? `${t("switchAccount")}: ${currentName}` : t("switchAccount"),
					"data-action": "account-menu",
					onClick: onToggle,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dsh-matrix-studio-account-current",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-account-label",
							children: current?.label
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-account-mask",
							children: current?.appIdMask
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dsh-matrix-studio-account-cue",
						children: [t("switchAccount"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
							name: "chevron",
							size: 12
						})]
					})]
				}), open ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-matrix-studio-account-menu",
					role: "menu",
					children: accounts.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "menuitem",
						"data-account-id": item.id,
						"aria-current": item.id === current?.id ? "true" : void 0,
						onClick: () => {
							onAccount(item.id);
						},
						children: [
							item.label,
							" ",
							item.appIdMask
						]
					}, item.id))
				}) : null]
			});
		}
		function AddAccountDialog({ t, api, onClose, onCreated }) {
			const [label, setLabel] = (0, react.useState)("");
			const [appId, setAppId] = (0, react.useState)("");
			const [appSecret, setAppSecret] = (0, react.useState)("");
			const [reason, setReason] = (0, react.useState)(void 0);
			const [busy, setBusy] = (0, react.useState)(false);
			async function submit(event) {
				event.preventDefault();
				if (busy) return;
				setBusy(true);
				try {
					const result = await api.callAdapter("wx", "startLogin", JSON.stringify({
						op: "create",
						label,
						appId,
						appSecret
					}));
					if (result.reason === "duplicate" || result.reason === "unconfigured" || result.accountId === void 0) {
						setReason(result.reason ?? "unconfigured");
						return;
					}
					onCreated(result.accountId);
				} finally {
					setBusy(false);
				}
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: "dsh-matrix-studio-dialog",
				"data-dialog": "add-account",
				onSubmit: (event) => {
					submit(event);
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-dialog-title",
						children: t("addAccount")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						children: t("addAccountHint")
					}),
					reason === "duplicate" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						"data-probe": "duplicate",
						children: t("duplicateAppId")
					}) : null,
					reason !== void 0 && reason !== "duplicate" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						"data-probe": reason,
						children: probeCopy(t, {
							status: "denied",
							reason
						})
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("accountName") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						"aria-label": t("accountName"),
						autoComplete: "off",
						value: label,
						onChange: (event) => {
							setLabel(event.target.value);
						}
					})] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("appId") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						"aria-label": t("appId"),
						autoComplete: "off",
						spellCheck: false,
						value: appId,
						onChange: (event) => {
							setAppId(event.target.value);
						}
					})] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("appSecret") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						"aria-label": t("appSecret"),
						type: "password",
						autoComplete: "off",
						value: appSecret,
						onChange: (event) => {
							setAppSecret(event.target.value);
						}
					})] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-field-actions",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							children: t("cancelEdit")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "dsh-matrix-studio-primary",
							disabled: busy,
							children: t("addAccount")
						})]
					})
				]
			});
		}
		/**
		* The workspace. Creation shows the channel work board until a work is opened,
		* then its canvas. Config uses the whole column and shows no board.
		*/
		function EnabledDomain(props) {
			const { t, channel, page, canvas, selected, loading, errors, notice } = props;
			if (channel === void 0 || page === void 0) return null;
			if (page === "create" && !canvas) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkBoard, {
				t,
				works: props.listed,
				counts: props.counts,
				statusFilter: props.statusFilter,
				selectedId: props.selectedId,
				loading,
				errors,
				notice,
				onOpen: props.onOpen,
				onStatus: props.onStatus,
				controls: props.controls,
				emptyAccount: props.emptyAccount
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PageBody, {
				t,
				api: props.api,
				channel,
				page,
				selected,
				controls: props.controls,
				onAccept: props.onAccept,
				onPage: props.onPage,
				onReplace: props.onReplace,
				wxAccount: props.account,
				accounts: props.accounts,
				onRoster: props.onRoster,
				wxAccountId: props.wxAccountId,
				rosterReady: props.rosterReady,
				onAddAccount: props.onAddAccount,
				onSaveBrief: props.onSaveBrief,
				onAdoptVersion: props.onAdoptVersion,
				onRestoreVersion: props.onRestoreVersion,
				versions: props.versions,
				versionsLoading: props.versionsLoading,
				versionsError: props.versionsError,
				onLoadVersions: props.onLoadVersions,
				onAddMaterial: props.onAddMaterial,
				onRemoveMaterial: props.onRemoveMaterial,
				onLoadMaterials: props.onLoadMaterials,
				materials: props.materials,
				materialError: props.materialError,
				addingMaterial: props.addingMaterial,
				onReadVersion: props.onReadVersion,
				onCopyWork: props.onCopyWork,
				onRebuildSession: props.onRebuildSession,
				toolCache: props.toolCache
			});
		}
		function WorkBoard({ t, works, counts, statusFilter, selectedId, loading, errors, notice, onOpen, onStatus, controls, emptyAccount }) {
			const emptyTitle = statusFilter !== void 0 ? t("emptyStatus") : emptyAccount === "roster" ? t("addAccountFirst") : emptyAccount === "account" ? t("thisAccountEmpty") : t("emptyWorks");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-page dsh-matrix-studio-board",
				"data-page": "create",
				"data-board": "works",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-matrix-studio-counts-cards",
						role: "group",
						"aria-label": t("statusFilter"),
						children: STATUS_ORDER.map((status) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "dsh-matrix-studio-card",
							"data-status-card": status,
							"aria-pressed": statusFilter === status,
							onClick: () => {
								onStatus(status);
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-count",
									children: counts[status]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-dot",
									"aria-hidden": "true",
									"data-status": status
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(STATUS_LABEL[status]) })
							]
						}, status))
					}),
					notice !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Alert, { children: notice }) : null,
					errors.map((error) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Alert, { children: t("corruptWork", { id: error.id }) }, error.id)),
					loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-muted",
						children: t("loading")
					}) : null,
					loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-skeletons",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {})
						]
					}) : null,
					!loading && works.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-empty",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-empty-mark",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
									name: "file",
									size: 20
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-muted",
								"data-empty": "works",
								children: emptyTitle
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								children: statusFilter === void 0 ? t("emptyWorksHint") : t("emptyStatusHint")
							})
						]
					}) : null,
					works.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
						className: "dsh-matrix-studio-table",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
							scope: "col",
							children: t("workTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
							scope: "col",
							children: t("workStatus")
						})] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: works.map((work) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkRow, {
							t,
							work,
							selected: work.id === selectedId,
							controls,
							onOpen: () => {
								onOpen(work.id);
							}
						}, work.id)) })]
					}) : null
				]
			});
		}
		function PageBody({ t, api, channel, page, selected, controls, onAccept, onPage, onReplace, wxAccount, accounts, onRoster, wxAccountId, rosterReady, onAddAccount, onSaveBrief, onAdoptVersion, onRestoreVersion, versions, versionsLoading, versionsError, onLoadVersions, onAddMaterial, onRemoveMaterial, onLoadMaterials, materials, materialError, addingMaterial, onReadVersion, onCopyWork, onRebuildSession, toolCache }) {
			const [account, setAccount] = (0, react.useState)(void 0);
			const [publishNotice, setPublishNotice] = (0, react.useState)(void 0);
			const [publishFailure, setPublishFailure] = (0, react.useState)(void 0);
			(0, react.useEffect)(() => {
				if (page !== "create") return void 0;
				let cancel = false;
				setAccount(void 0);
				const payload = wxAccount !== void 0 ? JSON.stringify({ accountId: wxAccount.id }) : "";
				api.callAdapter(channel, "loginStatus", payload).then((result) => {
					if (!cancel) setAccount(result);
				});
				return () => {
					cancel = true;
				};
			}, [
				api,
				channel,
				page,
				wxAccount
			]);
			function rememberLogin(result) {
				setAccount(result);
				onRoster(result);
				if (result.loggedIn === true) setPublishFailure(void 0);
			}
			if (page === "config") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigPage, {
				t,
				api,
				channel,
				onLogin: rememberLogin,
				activeAccountId: channel === "wx" ? wxAccountId : wxAccount?.id,
				activeLabel: wxAccount?.label,
				workCount: wxAccount?.workCount,
				rosterReady,
				onAddAccount
			});
			if (page === "sources") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SourcesPage, {
				t,
				api,
				...toolCache !== void 0 ? { cached: toolCache } : {}
			});
			if (page === "board") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BoardPage, {
				t,
				api,
				accountId: wxAccount?.id,
				accountLabel: wxAccount?.label
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CreatePage, {
				t,
				api,
				channel,
				selected,
				controls,
				login: account,
				publishNotice,
				publishFailure,
				onAccept,
				accountLabel: accounts?.find((item) => item.id === selected?.accountId)?.label,
				onOpenConfig: () => {
					onPage("config");
				},
				onDeliver: async (phase) => {
					if (selected === void 0 || channel !== "xhs") return;
					setPublishNotice(void 0);
					const outcome = await api.callAdapter("xhs", "deliver", JSON.stringify({
						workId: selected.id,
						phase
					}));
					if (outcome.work !== void 0) onReplace(outcome.work);
					if (outcome.nickname !== void 0) setAccount((current) => ({
						...current,
						status: "logged-in",
						loggedIn: true,
						nickname: outcome.nickname
					}));
					if (outcome.failure === "captcha" || outcome.failure === "logged-out" || outcome.failure === "not-installed") {
						setPublishFailure(outcome.failure);
						return;
					}
					setPublishFailure(void 0);
					if (outcome.publish === "submitted_unconfirmed") setPublishNotice(t("reviewStopped"));
				},
				onWriteDraft: async (cover, sourceUrl, confirmedVersion, settings) => {
					if (selected === void 0 || channel !== "wx") return;
					setPublishNotice(void 0);
					const outcome = await api.callAdapter("wx", "deliver", JSON.stringify({
						workId: selected.id,
						cover,
						author: settings.author,
						openComment: settings.openComment,
						fansOnlyComment: settings.fansOnlyComment,
						...settings.digest !== void 0 && settings.digest.trim().length > 0 ? { digest: settings.digest.trim() } : {},
						...sourceUrl.trim().length > 0 ? { contentSourceUrl: sourceUrl.trim() } : {},
						...confirmedVersion !== void 0 ? { confirmedVersion } : {}
					}));
					if (outcome.work !== void 0) onReplace(outcome.work);
					if (outcome.work?.status === "已交付" || outcome.work?.status === "待复核") {
						onLoadVersions(selected.id);
						return;
					}
					setPublishNotice(outcome.reason === "stale-version" ? t("draftStaleVersion") : probeCopy(t, outcome));
				},
				onSaveBrief: async (workId, brief) => {
					onReplace(await api.saveBrief(workId, brief));
				},
				onReplace,
				onAdoptVersion,
				onRestoreVersion,
				versions,
				versionsLoading,
				versionsError,
				onLoadVersions,
				onAddMaterial,
				onRemoveMaterial,
				onLoadMaterials,
				materials,
				materialError,
				addingMaterial,
				onReadVersion,
				onCopyWork,
				onRebuildSession
			});
		}
		function WorkRow({ t, work, selected, controls, onOpen }) {
			const editing = controls.editingId === work.id;
			const title = work.title.length > 0 ? work.title : t("untitled");
			if (editing) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", {
				className: "dsh-matrix-studio-rename-row",
				"data-editing": work.id,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
					colSpan: 2,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
						className: "dsh-matrix-studio-rename",
						onSubmit: (event) => {
							event.preventDefault();
							controls.onSaveTitle();
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							"aria-label": t("workTitle"),
							placeholder: t("untitled"),
							maxLength: 80,
							value: controls.draftTitle,
							autoFocus: true,
							onChange: (event) => {
								controls.onDraftTitle(event.target.value);
							},
							onKeyDown: (event) => {
								if (event.key === "Escape") {
									event.preventDefault();
									controls.onCancelEdit();
								}
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dsh-matrix-studio-rename-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "dsh-matrix-studio-primary",
								"data-action": "save-title",
								children: t("saveEdit")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-action": "cancel-edit",
								onClick: controls.onCancelEdit,
								children: t("cancelEdit")
							})]
						})]
					})
				})
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", {
				className: "dsh-matrix-studio-work-row",
				"data-current": selected ? "true" : "false",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "dsh-matrix-studio-work-title",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-matrix-studio-dot",
						"aria-hidden": "true",
						"data-status": work.status
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-matrix-studio-work",
						"data-work-id": work.id,
						"data-status": work.status,
						"aria-current": selected ? "true" : void 0,
						onClick: onOpen,
						children: title
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkActions, {
					t,
					work,
					controls
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-matrix-studio-status",
					"data-status": work.status,
					children: t(STATUS_LABEL[work.status])
				}) })]
			});
		}
		function WorkActions({ t, work, controls }) {
			if (controls.confirmId === work.id) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-work-actions",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dsh-matrix-studio-danger",
					"data-action": "confirm-delete",
					onClick: () => {
						controls.onConfirmDelete(work.id);
					},
					children: t("confirmDelete")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "cancel-delete",
					onClick: controls.onCancelDelete,
					children: t("cancelEdit")
				})]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-matrix-studio-work-actions",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "edit",
					onClick: () => {
						controls.onEdit(work);
					},
					children: t("editWork")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dsh-matrix-studio-danger",
					"data-action": "delete",
					onClick: () => {
						controls.onAskDelete(work);
					},
					children: t("deleteWork")
				})]
			});
		}
		function ConfigPage({ t, api, channel, onLogin, activeAccountId, activeLabel, workCount, rosterReady, onAddAccount }) {
			const [install, setInstall] = (0, react.useState)(void 0);
			const [login, setLogin] = (0, react.useState)(void 0);
			const [qr, setQr] = (0, react.useState)(void 0);
			const [timedOut, setTimedOut] = (0, react.useState)(false);
			const [notice, setNotice] = (0, react.useState)(void 0);
			const [busy, setBusy] = (0, react.useState)(false);
			const [waiting, setWaiting] = (0, react.useState)(false);
			const poll = (0, react.useRef)(void 0);
			const loginOpen = (0, react.useRef)(false);
			const onLoginRef = (0, react.useRef)(onLogin);
			onLoginRef.current = onLogin;
			function stopPoll() {
				if (poll.current !== void 0) clearInterval(poll.current);
				poll.current = void 0;
			}
			(0, react.useEffect)(() => () => {
				stopPoll();
				if (!loginOpen.current) return;
				loginOpen.current = false;
				api.callAdapter(channel, "startLogin", "cancel");
			}, [api, channel]);
			(0, react.useEffect)(() => {
				if (channel === "wx") return void 0;
				let cancel = false;
				setQr(void 0);
				setTimedOut(false);
				setNotice(void 0);
				setWaiting(false);
				stopPoll();
				api.callAdapter(channel, "installStatus").then((result) => {
					if (!cancel) setInstall(result);
				});
				api.callAdapter(channel, "loginStatus").then((result) => {
					if (cancel) return;
					setLogin(result);
					onLoginRef.current(result);
				});
				return () => {
					cancel = true;
				};
			}, [api, channel]);
			if (channel === "wx") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WxConfigPage, {
				t,
				api,
				onLogin,
				activeAccountId,
				activeLabel,
				workCount,
				rosterReady: rosterReady === true,
				onAddAccount: onAddAccount ?? (() => void 0)
			});
			if (!(channel === "xhs" && install !== void 0 && login !== void 0 && install.status !== "unavailable" && login.status !== "unavailable")) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-page dsh-matrix-studio-config",
				"data-page": "config",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dsh-matrix-studio-lead",
					children: t("configLead")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-stats",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusCard, {
						t,
						glyph: "plug",
						label: t("install"),
						outcome: install
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusCard, {
						t,
						glyph: "user",
						label: t("login"),
						outcome: login
					})]
				})]
			});
			const installed = install?.installed === true;
			const loggedIn = login?.loggedIn === true;
			async function installCli() {
				if (busy) return;
				setBusy(true);
				setNotice(void 0);
				try {
					const result = await api.callAdapter(channel, "install");
					setInstall(result);
					if (result.failure === "not-installed") setNotice(t("installNeedsRuntime", { runtime: result.runtime ?? "xiaohongshu-skill" }));
				} finally {
					setBusy(false);
				}
			}
			async function beginLogin() {
				if (busy) return;
				setBusy(true);
				setTimedOut(false);
				setNotice(void 0);
				stopPoll();
				try {
					const started = await api.callAdapter(channel, "startLogin");
					if (started.qrImage !== void 0) {
						setQr(started.qrImage);
						loginOpen.current = true;
					}
					if (started.loggedIn === true) {
						loginOpen.current = false;
						setLogin(started);
						onLogin(started);
						setQr(void 0);
						return;
					}
					if (started.status === "timeout" || started.failure !== void 0) {
						setTimedOut(started.status === "timeout");
						if (started.failure === "not-installed") setNotice(t("installNeedsRuntime", { runtime: started.runtime ?? "xiaohongshu-skill" }));
						if (started.failure === "captcha") setNotice(t("failureCaptcha"));
						return;
					}
					const startedAt = Date.now();
					setWaiting(true);
					poll.current = setInterval(() => {
						(async () => {
							if (Date.now() - startedAt >= 12e4) {
								stopPoll();
								setWaiting(false);
								loginOpen.current = false;
								setQr(void 0);
								setTimedOut(true);
								await api.callAdapter(channel, "startLogin", "cancel");
								return;
							}
							const next = await api.callAdapter(channel, "loginStatus");
							if (next.loggedIn === true) {
								stopPoll();
								setWaiting(false);
								loginOpen.current = false;
								setQr(void 0);
								setTimedOut(false);
								setLogin(next);
								onLogin(next);
							} else if (next.failure === "captcha") {
								stopPoll();
								setWaiting(false);
								loginOpen.current = false;
								setQr(void 0);
								setNotice(t("failureCaptcha"));
								setLogin(next);
								onLogin(next);
							}
						})();
					}, 2e3);
				} finally {
					setBusy(false);
				}
			}
			async function logout() {
				stopPoll();
				setWaiting(false);
				loginOpen.current = false;
				setQr(void 0);
				const result = await api.callAdapter(channel, "logout");
				setLogin(result);
				onLogin(result);
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-page dsh-matrix-studio-config",
				"data-page": "config",
				"data-installed": installed ? "true" : "false",
				"data-logged-in": loggedIn ? "true" : "false",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-lead",
						children: t("configLead")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-stats",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
							className: "dsh-matrix-studio-stat",
							"data-state": installed ? "installed" : "missing",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-stat-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { name: "plug" })
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("install") })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: installed ? t("installed") : t("notInstalled") })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
							className: "dsh-matrix-studio-stat",
							"data-state": loggedIn ? "logged-in" : "logged-out",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-stat-icon",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { name: "user" })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("login") })] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: loggedIn ? t("loggedIn") : t("loggedOut") }),
								loggedIn && login?.nickname !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									"data-nickname": login.nickname,
									children: [
										t("nickname"),
										" ",
										login.nickname
									]
								}) : null
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-actions",
						children: [
							installed ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-matrix-studio-primary",
								"data-action": "install",
								disabled: busy,
								onClick: () => {
									installCli();
								},
								children: t("installAction")
							}),
							installed && !loggedIn ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-matrix-studio-primary",
								"data-action": "login",
								disabled: busy || waiting,
								onClick: () => {
									beginLogin();
								},
								children: timedOut ? t("loginAgain") : t("loginAction")
							}) : null,
							loggedIn ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-action": "logout",
								onClick: () => {
									logout();
								},
								children: t("logoutAction")
							}) : null
						]
					}),
					qr !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
						className: "dsh-matrix-studio-qr",
						"data-qr": "shown",
						alt: t("qrAlt"),
						src: qr
					}) : null,
					timedOut ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-hint",
						"data-login": "timeout",
						children: t("loginTimeout")
					}) : null,
					notice !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Alert, { children: notice }) : null
				]
			});
		}
		function WxConfigPage({ t, api, onLogin, activeAccountId, activeLabel, workCount, rosterReady, onAddAccount }) {
			/**
			* Paint the last saved account immediately. loginStatus then refreshes it
			* from the profile, including after a refresh or a return to this page.
			*/
			const [appId, setAppId] = (0, react.useState)("");
			const [appSecret, setAppSecret] = (0, react.useState)("");
			const [label, setLabel] = (0, react.useState)(activeLabel ?? "");
			const [confirmRemove, setConfirmRemove] = (0, react.useState)(false);
			const [author, setAuthor] = (0, react.useState)(() => readWxConfigView()?.draftAuthor ?? "");
			const [sourceUrl, setSourceUrl] = (0, react.useState)(() => readWxConfigView()?.draftSourceUrl ?? "");
			const [openComment, setOpenComment] = (0, react.useState)(() => readWxConfigView()?.openComment === true);
			const [fansOnly, setFansOnly] = (0, react.useState)(() => readWxConfigView()?.fansOnlyComment === true);
			const [mpAppId, setMpAppId] = (0, react.useState)("");
			const [mpAppSecret, setMpAppSecret] = (0, react.useState)("");
			const [replacingAppId, setReplacingAppId] = (0, react.useState)(false);
			const [replacingSecret, setReplacingSecret] = (0, react.useState)(false);
			const [clearMini, setClearMini] = (0, react.useState)(false);
			const [saved, setSaved] = (0, react.useState)(() => readWxConfigView());
			const [busy, setBusy] = (0, react.useState)(false);
			const [styleNote, setStyleNote] = (0, react.useState)(void 0);
			const onLoginRef = (0, react.useRef)(onLogin);
			const loadTicket = (0, react.useRef)(0);
			onLoginRef.current = onLogin;
			function applySettings(result) {
				if (result.draftAuthor !== void 0) setAuthor(result.draftAuthor);
				if (result.draftSourceUrl !== void 0) setSourceUrl(result.draftSourceUrl);
				if (result.openComment !== void 0) setOpenComment(result.openComment);
				if (result.fansOnlyComment !== void 0) setFansOnly(result.fansOnlyComment);
			}
			function accept(result) {
				if (result.status === "unavailable" && readWxConfigView() !== void 0) return;
				setSaved(result);
				applySettings(result);
				writeWxConfigView(result);
				onLoginRef.current(result);
			}
			(0, react.useEffect)(() => {
				const cached = readWxConfigView();
				if (cached !== void 0) writeWxConfigView(cached);
				const mine = ++loadTicket.current;
				let cancel = false;
				const payload = activeAccountId !== void 0 ? JSON.stringify({ accountId: activeAccountId }) : "";
				api.callAdapter("wx", "loginStatus", payload).then((result) => {
					if (cancel || mine !== loadTicket.current) return;
					accept(result);
				}, () => void 0);
				return () => {
					cancel = true;
				};
			}, [api, activeAccountId]);
			(0, react.useEffect)(() => {
				setLabel(activeLabel ?? "");
			}, [activeLabel]);
			(0, react.useEffect)(() => {
				setReplacingAppId(false);
				setReplacingSecret(false);
				setAppId("");
				setAppSecret("");
				setConfirmRemove(false);
				setSaved((current) => current?.reason === void 0 ? current : {
					...current,
					reason: void 0
				});
				setStyleNote(void 0);
			}, [activeAccountId]);
			async function verifyStyle() {
				if (activeAccountId === void 0 || api.verifyStyle === void 0) return;
				setBusy(true);
				setStyleNote(void 0);
				try {
					const result = await api.verifyStyle(activeAccountId);
					setStyleNote(result.ok ? t("styleVerified") : t("styleVerifyFailed"));
				} catch {
					setStyleNote(t("styleVerifyFailed"));
				} finally {
					setBusy(false);
				}
			}
			function reject(reason) {
				setSaved((current) => ({
					...current ?? { status: "denied" },
					status: "denied",
					loggedIn: current?.loggedIn,
					reason
				}));
			}
			function draftSettings() {
				const settings = {};
				const nextAuthor = author.trim().slice(0, 16);
				const nextUrl = sourceUrl.trim();
				const nextOpen = openComment;
				const nextFans = openComment && fansOnly;
				if (nextAuthor !== (saved?.draftAuthor ?? "")) settings.author = nextAuthor;
				if (nextUrl !== (saved?.draftSourceUrl ?? "")) settings.contentSourceUrl = nextUrl;
				if (nextOpen !== (saved?.openComment === true)) settings.openComment = nextOpen;
				if (nextFans !== (saved?.fansOnlyComment === true)) settings.fansOnlyComment = nextFans;
				return settings;
			}
			function sourceUrlRejected() {
				if (sourceUrl.trim().length > 0 && !/^https?:\/\//i.test(sourceUrl.trim())) {
					reject("source-url");
					return true;
				}
				return false;
			}
			async function send(payload, clear) {
				setBusy(true);
				const mine = ++loadTicket.current;
				try {
					const result = Object.keys(payload).length === 0 ? await api.callAdapter("wx", "loginStatus", activeAccountId !== void 0 ? JSON.stringify({ accountId: activeAccountId }) : "") : await api.callAdapter("wx", "startLogin", JSON.stringify(payload));
					if (mine !== loadTicket.current) return;
					accept(result);
					if (clear.account) {
						setAppId("");
						setAppSecret("");
						setReplacingAppId(false);
						setReplacingSecret(false);
					}
					if (clear.mini) {
						setMpAppId("");
						setMpAppSecret("");
						setClearMini(false);
					}
					setConfirmRemove(false);
				} finally {
					setBusy(false);
				}
			}
			async function saveAccount(event) {
				event.preventDefault();
				if (busy || activeAccountId === void 0 || sourceUrlRejected()) return;
				const nextAppId = replacingAppId ? appId.trim() : "";
				const nextSecret = replacingSecret ? appSecret.trim() : "";
				if (nextAppId.length > 0 && nextSecret.length === 0) {
					reject("pair");
					return;
				}
				const payload = {
					op: "update",
					accountId: activeAccountId
				};
				const settings = draftSettings();
				if (Object.keys(settings).length > 0) payload.settings = settings;
				const nextLabel = label.trim();
				if (nextLabel.length > 0 && nextLabel !== (activeLabel ?? "")) payload.label = nextLabel;
				if (workCount === 0 && nextAppId.length > 0) payload.appId = nextAppId;
				if (nextSecret.length > 0) payload.appSecret = nextSecret;
				await send(payload, {
					account: true,
					mini: false
				});
			}
			async function saveMini() {
				if (busy) return;
				const miniId = mpAppId.trim();
				const miniSecret = mpAppSecret.trim();
				if (miniId.length > 0 !== miniSecret.length > 0) {
					reject("pair");
					return;
				}
				const payload = { op: "save-mini" };
				if (activeAccountId !== void 0) payload.accountId = activeAccountId;
				if (clearMini && miniId.length === 0 && miniSecret.length === 0) payload.clearMp = true;
				else if (miniId.length > 0 && miniSecret.length > 0) {
					payload.mpAppId = miniId;
					payload.mpAppSecret = miniSecret;
				}
				await send(payload, {
					account: false,
					mini: true
				});
			}
			async function removeAccount() {
				if (busy || activeAccountId === void 0 || workCount !== 0) return;
				setBusy(true);
				const mine = ++loadTicket.current;
				try {
					const result = await api.callAdapter("wx", "startLogin", JSON.stringify({
						op: "remove",
						accountId: activeAccountId
					}));
					if (mine !== loadTicket.current) return;
					accept(result);
					setConfirmRemove(false);
				} finally {
					setBusy(false);
				}
			}
			const hasAccount = activeAccountId !== void 0;
			const rosterEmpty = rosterReady && !hasAccount;
			const showMini = hasAccount || rosterEmpty;
			const bannerReason = saved?.reason;
			const showBanner = bannerReason !== void 0 && bannerReason !== "unconfigured" && bannerReason !== "whitelist" && (hasAccount || bannerReason === "pair");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-page dsh-matrix-studio-config",
				"data-page": "config",
				"data-roster": rosterEmpty ? "empty" : hasAccount ? "account" : "loading",
				"data-probe": saved?.reason ?? "pending",
				"data-logged-in": saved?.loggedIn === true ? "true" : "false",
				children: [
					rosterEmpty ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-config-empty",
						"data-empty": "roster",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-lead",
								children: t("wxConfigEmpty")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								children: t("wxConfigEmptyHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-matrix-studio-primary",
								"data-action": "add-account",
								onClick: onAddAccount,
								children: t("addAccount")
							})
						]
					}) : hasAccount ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-matrix-studio-lead",
						children: t("wxConfigLead")
					}) : null,
					showBanner && saved !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-matrix-studio-banner",
						"data-tone": probeTone(saved),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							"data-probe": bannerReason,
							children: probeCopy(t, saved)
						})
					}) : null,
					hasAccount ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
						className: "dsh-matrix-studio-fields",
						onSubmit: (event) => {
							saveAccount(event);
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", { children: t("accountSection") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-hint",
									children: t("accountIdentityHint")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("accountName") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									"aria-label": t("accountName"),
									value: label,
									onChange: (event) => {
										setLabel(event.target.value);
									}
								})] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-masks",
									children: [saved?.appIdMask !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										"data-app-id-mask": saved.appIdMask,
										children: t("appIdMasked", { mask: saved.appIdMask })
									}) : null, saved?.secretMask !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										"data-secret-mask": saved.secretMask,
										children: t("secretMasked", { mask: saved.secretMask })
									}) : null]
								}),
								workCount === 0 && !replacingAppId ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-matrix-studio-field-actions",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"data-action": "replace-app-id",
										onClick: () => {
											setReplacingAppId(true);
										},
										children: t("replaceAppId")
									})
								}) : null,
								workCount === 0 && replacingAppId ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("appId") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									"aria-label": t("appId"),
									autoComplete: "off",
									spellCheck: false,
									placeholder: saved?.appIdMask ?? "",
									value: appId,
									onChange: (event) => {
										setAppId(event.target.value);
									}
								})] }) : null,
								workCount !== void 0 && workCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-hint",
									"data-app-id": "locked",
									children: t("appIdLocked")
								}) : null,
								replacingSecret ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("appSecret") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									"aria-label": t("appSecret"),
									type: "password",
									autoComplete: "off",
									placeholder: saved?.secretMask ?? "",
									value: appSecret,
									onChange: (event) => {
										setAppSecret(event.target.value);
									}
								})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-hint",
									children: t("secretKeep")
								})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-matrix-studio-field-actions",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"data-action": "replace-secret",
										onClick: () => {
											setReplacingSecret(true);
										},
										children: t("replaceSecret")
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-field-actions",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											"data-action": "remove-account",
											disabled: workCount !== 0 || busy,
											onClick: () => {
												setConfirmRemove(true);
											},
											children: t("removeAccount")
										}),
										workCount !== void 0 && workCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											"data-remove": "blocked",
											children: t("removeAccountBlocked", { count: workCount })
										}) : null,
										confirmRemove && workCount === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											"data-confirm": "remove-account",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("removeAccountConfirm") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												"data-action": "confirm-remove",
												disabled: busy,
												onClick: () => {
													removeAccount();
												},
												children: t("removeAccountNow")
											})]
										}) : null
									]
								})
							] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", { children: t("draftDefaults") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-hint",
									children: t("draftAccountHint")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-hint",
									children: t("draftStop")
								}),
								activeAccountId !== void 0 && api.verifyStyle !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-field-actions",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"data-action": "verify-style",
										disabled: busy,
										onClick: () => {
											verifyStyle();
										},
										children: t("styleVerify")
									}), styleNote !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										"data-style-note": "",
										children: styleNote
									}) : null]
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("authorLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									"aria-label": t("authorLabel"),
									autoComplete: "off",
									maxLength: 16,
									value: author,
									onChange: (event) => {
										setAuthor(event.target.value);
									}
								})] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("contentSourceUrl") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									"aria-label": t("contentSourceUrl"),
									autoComplete: "off",
									inputMode: "url",
									spellCheck: false,
									placeholder: "https://",
									value: sourceUrl,
									onChange: (event) => {
										setSourceUrl(event.target.value);
									}
								})] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-checks",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-check",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("openComment") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											"aria-label": t("openComment"),
											type: "checkbox",
											checked: openComment,
											onChange: (event) => {
												setOpenComment(event.target.checked);
											}
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dsh-matrix-studio-check",
										"data-locked": openComment ? "false" : "true",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dsh-matrix-studio-check-copy",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("fansOnlyComment") }), openComment ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dsh-matrix-studio-hint",
												children: t("fansOnlyNeedsComment")
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											"aria-label": t("fansOnlyComment"),
											type: "checkbox",
											checked: openComment && fansOnly,
											disabled: !openComment,
											onChange: (event) => {
												setFansOnly(event.target.checked);
											}
										})]
									})]
								})
							] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-matrix-studio-form-bar",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "dsh-matrix-studio-primary",
									"data-action": "save-account",
									disabled: busy,
									children: t("saveAccount")
								})
							})
						]
					}) : null,
					showMini ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("form", {
						className: "dsh-matrix-studio-fields",
						onSubmit: (event) => {
							event.preventDefault();
							saveMini();
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", { children: t("miniProgram") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-matrix-studio-hint",
								children: t("miniHint")
							}),
							saved?.mpAppIdMask !== void 0 || saved?.mpSecretMask !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-masks",
								children: [saved?.mpAppIdMask !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									"data-mp-app-id-mask": saved.mpAppIdMask,
									children: [
										t("mpAppId"),
										" ",
										saved.mpAppIdMask
									]
								}) : null, saved?.mpSecretMask !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									"data-mp-secret-mask": saved.mpSecretMask,
									children: [
										t("mpAppSecret"),
										" ",
										saved.mpSecretMask
									]
								}) : null]
							}) : null,
							saved?.mpReason === void 0 && saved?.mpSecretMask !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								"data-mp-probe": "ok",
								children: t("mpSaved")
							}) : null,
							saved?.mpReason !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								"data-mp-probe": saved.mpReason,
								children: probeCopy(t, {
									...saved,
									reason: saved.mpReason
								})
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-field-grid",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("mpAppId") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									"aria-label": t("mpAppId"),
									autoComplete: "off",
									spellCheck: false,
									placeholder: clearMini ? "" : saved?.mpAppIdMask ?? "",
									value: mpAppId,
									onChange: (event) => {
										setClearMini(false);
										setMpAppId(event.target.value);
									}
								})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("mpAppSecret") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									"aria-label": t("mpAppSecret"),
									type: "password",
									autoComplete: "off",
									placeholder: clearMini ? "" : saved?.mpSecretMask ?? "",
									value: mpAppSecret,
									onChange: (event) => {
										setClearMini(false);
										setMpAppSecret(event.target.value);
									}
								})] })]
							}),
							saved?.mpAppIdMask !== void 0 || saved?.mpSecretMask !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-field-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-action": "clear-mini",
									"aria-pressed": clearMini,
									onClick: () => {
										setClearMini((current) => !current);
										setMpAppId("");
										setMpAppSecret("");
									},
									children: clearMini ? t("undoClear") : t("clearCredentials")
								}), clearMini ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-hint",
									"data-clear": "mini",
									children: t("clearMiniPending")
								}) : null]
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-matrix-studio-form-bar",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "submit",
									"data-action": "save-mini",
									disabled: busy,
									children: t("saveMini")
								})
							})
						] })
					}) : null
				]
			});
		}
		function probeTone(outcome) {
			if (outcome.reason === "ok" || outcome.reason === void 0 && outcome.status === "ready") return "ok";
			if (outcome.reason === "unconfigured" || outcome.reason === void 0) return "idle";
			return "warn";
		}
		/** One sentence per failure, so the page never shows a raw error code. */
		function materialFailureCopy(t, failure) {
			switch (failure) {
				case "tool-missing": return t("materialFailToolMissing");
				case "logged-out": return t("materialFailLoggedOut");
				case "not-connected": return t("materialFailNotConnected");
				case "not-authorized": return t("materialFailNotAuthorized");
				case "denied": return t("materialFailDenied");
				case "unsupported-format": return t("materialFailUnsupportedFormat");
				case "unsupported-link": return t("materialFailUnsupportedLink");
				case "drive-required": return t("materialFailDriveRequired");
				case "too-large": return t("materialFailTooLarge");
				case "image-too-large": return t("materialFailImageTooLarge");
				case "image-unsupported": return t("materialFailImageUnsupported");
				case "office-unavailable": return t("materialFailOfficeUnavailable");
				case "unreadable": return t("materialFailUnreadable");
				case "network": return t("materialFailNetwork");
				default: return t("materialFailFailed");
			}
		}
		function probeCopy(t, outcome) {
			switch (outcome.reason) {
				case "ok": return t("probeOk");
				case "credentials": return t("probeCredentials");
				case "permission": return t("probePermission");
				case "whitelist": return t("probeWhitelist");
				case "platform": return t("probePlatform", { detail: outcome.detail ?? "" });
				case "network": return t("probeNetwork");
				case "cover": return t("needCover");
				case "pending": return t("deliverNeedsClean");
				case "empty": return t("draftEmpty");
				case "unconfigured": return t("probeUnconfigured");
				case "source-url": return t("sourceUrlInvalid");
				case "pair": return t("credentialPair");
				case "duplicate": return t("duplicateAppId");
				case "has-works": return t("hasWorks");
				default: return outcome.status === "ready" ? t("probeOk") : t("draftFailed");
			}
		}
		function StatusCard({ t, glyph, label, outcome }) {
			const state = outcome?.status ?? "pending";
			const detail = outcome === void 0 ? t("loading") : outcome.status === "unavailable" ? t("unavailable") : outcome.reason ?? "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
				className: "dsh-matrix-studio-stat",
				"data-state": state,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-matrix-studio-stat-icon",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { name: glyph })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label }),
					outcome?.status === "unavailable" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-matrix-studio-badge",
						children: t("unavailableShort")
					}) : null
				] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: detail })]
			});
		}
		function CreatePage({ t, api, channel, selected, controls, login, publishNotice, publishFailure, onAccept, onOpenConfig, onDeliver, onWriteDraft, accountLabel, onSaveBrief, onReplace, onAdoptVersion, onRestoreVersion, versions, versionsLoading, versionsError, onLoadVersions, onAddMaterial, onRemoveMaterial, onLoadMaterials, materials, materialError, addingMaterial, onReadVersion, onCopyWork, onRebuildSession }) {
			const editing = selected !== void 0 && controls.editingId === selected.id;
			const draft = controls.draftTitle.trim();
			const title = selected === void 0 ? "" : editing ? draft.length > 0 ? draft : t("untitled") : selected.title.length > 0 ? selected.title : t("untitled");
			if (selected === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
				className: "dsh-matrix-studio-page",
				"data-page": "create",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-matrix-studio-empty",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-empty-mark",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
								name: "create",
								size: 20
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-muted",
							children: t("noSelection")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							children: t("createLead")
						})
					]
				})
			});
			const work = selected;
			const [briefError, setBriefError] = (0, react.useState)(void 0);
			const [savingBrief, setSavingBrief] = (0, react.useState)(false);
			const [briefOpen, setBriefOpen] = (0, react.useState)(false);
			/** Bumped when the topic card hands its brief to the assistant. */
			const [startSignal, setStartSignal] = (0, react.useState)(0);
			const [readingVersion, setReadingVersion] = (0, react.useState)(void 0);
			const [comparingVersion, setComparingVersion] = (0, react.useState)(void 0);
			/** Blocks of the version being read, loaded once when it is chosen. */
			const [versionBlocks, setVersionBlocks] = (0, react.useState)(void 0);
			const [versionWork, setVersionWork] = (0, react.useState)(work.id);
			const [stylePreview, setStylePreview] = (0, react.useState)(void 0);
			(0, react.useEffect)(() => {
				const accountId = work.channel === "wx" ? work.accountId : void 0;
				if (accountId === void 0 || api.styleCertificate === void 0) {
					setStylePreview(void 0);
					return;
				}
				let cancel = false;
				api.styleCertificate(accountId).then((certificate) => {
					if (!cancel) setStylePreview(themeForCertificate(DEFAULT_ARTICLE_THEME, certificate));
				}, () => {
					if (!cancel) setStylePreview(void 0);
				});
				return () => {
					cancel = true;
				};
			}, [
				api,
				work.channel,
				work.accountId
			]);
			if (work.id !== versionWork) {
				setVersionWork(work.id);
				setReadingVersion(void 0);
				setComparingVersion(void 0);
				setVersionBlocks(void 0);
				setStartSignal(0);
			}
			const bodyKinds = /* @__PURE__ */ new Set([
				"paragraph",
				"heading",
				"quote",
				"list",
				"image"
			]);
			const hasBody = work.channel === "wx" ? work.blocks.some((block) => bodyKinds.has(block.kind) && block.text.trim().length > 0) : work.blocks.some((block) => block.kind === "paragraph" && block.text.trim().length > 0);
			const briefCollapsed = hasBody && !briefOpen;
			const currentVersion = versions[0]?.n;
			const loadVersionsRef = (0, react.useRef)(onLoadVersions);
			loadVersionsRef.current = onLoadVersions;
			(0, react.useEffect)(() => {
				loadVersionsRef.current(work.id);
			}, [work.id]);
			const sourceKey = (work.sources ?? []).map((item) => item.id).join(",");
			const loadMaterialsRef = (0, react.useRef)(onLoadMaterials);
			loadMaterialsRef.current = onLoadMaterials;
			(0, react.useEffect)(() => {
				loadMaterialsRef.current(work.id);
			}, [work.id, sourceKey]);
			async function saveBrief(input) {
				setSavingBrief(true);
				setBriefError(void 0);
				try {
					await onSaveBrief(work.id, input);
				} catch {
					setBriefError(t("briefSaveFailed"));
				} finally {
					setSavingBrief(false);
				}
			}
			/**
			* “Start writing”: store the topic card, then hand the brief to the assistant
			* as the first turn. A failed save keeps the card open so nothing is lost.
			*/
			async function startWriting(input) {
				setSavingBrief(true);
				setBriefError(void 0);
				try {
					await onSaveBrief(work.id, input);
				} catch {
					setBriefError(t("briefSaveFailed"));
					return;
				} finally {
					setSavingBrief(false);
				}
				setBriefOpen(false);
				setStartSignal((n) => n + 1);
			}
			/**
			* Reading an old version loads its blocks once and shows them read-only. The
			* comparison is computed here, not by the host, because both sides are bodies
			* the page already has in hand.
			*/
			async function chooseVersion(n) {
				if (n === currentVersion) {
					setReadingVersion(void 0);
					setVersionBlocks(void 0);
					setComparingVersion(void 0);
					return;
				}
				const stored = await onReadVersion(work.id, n);
				if (stored === void 0) return;
				setReadingVersion(n);
				setVersionBlocks(stored.blocks);
			}
			const diff = comparingVersion !== void 0 && versionBlocks !== void 0 && comparingVersion === readingVersion ? diffBlocks(versionBlocks, work.blocks) : void 0;
			const sendingChars = estimatePromptChars(materials);
			const sendingKey = materials.map((item) => `${item.id}:${item.text.length}`).join("|");
			const wxDraft = channel === "wx" && work.channel === "wx" && login !== void 0 && login.status !== "unavailable" ? {
				available: login.loggedIn === true,
				...publishNotice !== void 0 ? { notice: publishNotice } : {},
				...login.draftSourceUrl !== void 0 && login.draftSourceUrl.length > 0 ? { defaultSourceUrl: login.draftSourceUrl } : {},
				onOpenConfig,
				...currentVersion !== void 0 ? { version: currentVersion } : {},
				...login.draftAuthor !== void 0 ? { author: login.draftAuthor } : {},
				...login.openComment !== void 0 ? { openComment: login.openComment } : {},
				...login.fansOnlyComment !== void 0 ? { fansOnlyComment: login.fansOnlyComment } : {},
				onWrite: (cover, sourceUrl, confirmedVersion, settings) => {
					onWriteDraft(cover, sourceUrl, confirmedVersion, settings);
				},
				...stylePreview !== void 0 && stylePreview.verified === false ? { styleUnverified: true } : {},
				onRecheck: () => {
					api.callAdapter("wx", "deliver", JSON.stringify({
						workId: work.id,
						recheck: true
					})).then((outcome) => {
						if (outcome.work !== void 0) onReplace(outcome.work);
					}, () => void 0);
				}
			} : void 0;
			const publish = work.channel === "xhs" && login !== void 0 && login.status !== "unavailable" ? {
				...login.nickname !== void 0 ? { account: login.nickname } : {},
				...publishNotice !== void 0 ? { notice: publishNotice } : {},
				...publishFailure === "captcha" || publishFailure === "logged-out" || publishFailure === "not-installed" ? { blocked: publishFailure } : login.loggedIn === false ? { blocked: "logged-out" } : {},
				onFill: () => {
					onDeliver("fill");
				},
				onSubmit: () => {
					onDeliver("submit");
				},
				onOpenConfig
			} : void 0;
			const step = work.status === "已交付" ? 4 : work.status === "待确认" || work.status === "待复核" ? 2 : hasBody ? 1 : 0;
			const stepLabels = [
				t("stepBrief"),
				t("stepDraft"),
				t("stepPolish"),
				t("stepDeliver")
			];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-page dsh-matrix-studio-create",
				"data-page": "create",
				"data-channel": work.channel,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "dsh-matrix-studio-create-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-matrix-studio-create-id",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-matrix-studio-channel-badge",
								"data-channel": work.channel,
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
									name: CHANNEL_GLYPH[work.channel],
									size: 15
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-create-who",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-create-title",
									"data-work-title": "",
									children: title
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsh-matrix-studio-create-meta",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dsh-matrix-studio-create-kicker",
										children: [t(CHANNEL_LABEL[work.channel]), accountLabel !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dsh-matrix-studio-create-account",
											children: [" · ", accountLabel]
										}) : null]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-status",
										"data-status": work.status,
										children: t(STATUS_LABEL[work.status])
									})]
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
							className: "dsh-matrix-studio-steps",
							"aria-label": t("stepsLabel"),
							children: stepLabels.map((label, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: "dsh-matrix-studio-step",
								"data-step": index,
								"data-state": index < step ? "done" : index === step ? "now" : "next",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-step-dot",
									"aria-hidden": "true",
									children: index < step ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
										name: "check",
										size: 10
									}) : index + 1
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-step-label",
									children: label
								})]
							}, label))
						})]
					}),
					editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
						className: "dsh-matrix-studio-rename",
						"data-editing": work.id,
						onSubmit: (event) => {
							event.preventDefault();
							controls.onSaveTitle();
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							"aria-label": t("workTitle"),
							placeholder: t("untitled"),
							maxLength: 80,
							value: controls.draftTitle,
							autoFocus: true,
							onChange: (event) => {
								controls.onDraftTitle(event.target.value);
							},
							onKeyDown: (event) => {
								if (event.key === "Escape") {
									event.preventDefault();
									controls.onCancelEdit();
								}
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dsh-matrix-studio-rename-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "dsh-matrix-studio-primary",
								"data-action": "save-title",
								children: t("saveEdit")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-action": "cancel-edit",
								onClick: controls.onCancelEdit,
								children: t("cancelEdit")
							})]
						})]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CreationCanvas, {
						t,
						work,
						title,
						actions: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkActions, {
							t,
							work,
							controls
						}),
						brief: work.channel === "wx" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BriefCard, {
							t,
							brief: work.brief,
							collapsed: briefCollapsed,
							saving: savingBrief,
							error: briefError,
							onSave: (input) => {
								saveBrief(input);
							},
							onStart: (input) => {
								startWriting(input);
							},
							onExpand: () => {
								setBriefOpen(true);
							},
							...work.sources !== void 0 ? { sources: work.sources } : {},
							onAddMaterial: (request) => {
								onAddMaterial(work.id, request);
							},
							onRemoveMaterial: (materialId) => {
								onRemoveMaterial(work.id, materialId);
							},
							estimateChars: estimatePromptChars(materials) || (work.sources ?? []).reduce((sum, item) => sum + item.chars, 0),
							addingMaterial,
							...materialError !== void 0 ? { materialError } : {}
						}) : void 0,
						startSignal,
						startInstruction: t("startInstruction"),
						completeTurn: api.completeTurn,
						onAccept: (patch) => onAccept(work.id, patch),
						...publish !== void 0 ? { publish } : {},
						...wxDraft !== void 0 ? { wxDraft } : {},
						...api.mirror !== void 0 ? { mirror: api.mirror } : {},
						versions,
						versionsLoading,
						...versionsError !== void 0 ? { versionsError } : {},
						...currentVersion !== void 0 ? { currentVersion } : {},
						...readingVersion !== void 0 ? { readingVersion } : {},
						...comparingVersion !== void 0 ? { comparingVersion } : {},
						onReadVersion: (n) => {
							chooseVersion(n);
						},
						onRestoreVersion: (n) => {
							onRestoreVersion(work.id, n);
						},
						onCompareVersion: (n) => {
							setComparingVersion(n);
						},
						onAdopt: (markdown) => {
							onAdoptVersion(work.id, markdown);
						},
						onRebuildSession: () => {
							onRebuildSession(work.id);
						},
						...readingVersion !== void 0 && versionBlocks !== void 0 ? { reading: versionBlocks } : {},
						...diff !== void 0 ? { diff } : {},
						materialChars: sendingChars,
						materialKey: sendingKey,
						...stylePreview === void 0 ? {} : {
							previewTheme: stylePreview.theme,
							linksKept: stylePreview.linksKept
						},
						buildPrompt: (instruction) => turnPrompt({
							brief: work.brief,
							materials,
							instruction
						})
					}),
					work.status === "已交付" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-copy",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							children: t("deliveredHint")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							"data-action": "copy-as-new",
							onClick: () => {
								onCopyWork(work.id);
							},
							children: t("copyAsNew")
						})]
					}) : null
				]
			});
		}
		function Alert({ children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
				role: "alert",
				className: "dsh-matrix-studio-alert",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
					name: "alert",
					size: 14
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children })]
			});
		}
		function useWidth(ref, override) {
			const [width, setWidth] = (0, react.useState)(override ?? 0);
			(0, react.useEffect)(() => {
				if (override !== void 0) {
					setWidth(override);
					return;
				}
				const element = ref.current;
				if (element === null) return void 0;
				const apply = () => {
					const next = element.getBoundingClientRect().width;
					if (next > 0) setWidth(next);
				};
				apply();
				if (typeof ResizeObserver === "undefined") return void 0;
				const observer = new ResizeObserver(() => {
					apply();
				});
				observer.observe(element);
				return () => {
					observer.disconnect();
				};
			}, [override, ref]);
			return width;
		}
		//#endregion
		//#region src/shell/index.ts
		const PANEL_ID = "dsh-matrix-studio";
		/**
		* Cordis services this plugin waits for before `apply`.
		* `remote.studio` is not in this list: `apply` mounts it, then a child context injects it.
		*/
		const inject = [
			"slots",
			"locale",
			"remote"
		];
		/**
		* Services the mirror would use when the host provides them. They are optional:
		* a host without a Session service still gets the studio, just without the
		* live conversation mirror. Registering them in `inject` would make the whole
		* panel disappear on such a host, which is worse than losing the mirror.
		*/
		const MIRROR_SERVICES = ["sessions"];
		/**
		* The host's plugin page, when it publishes one. Probed structurally because
		* the plugin-manager package is not a dependency here. Undefined means the
		* Sources page shows a sentence instead of a button that goes nowhere.
		*/
		function pluginOpener(ctx) {
			for (const name of [
				"pluginManager",
				"pluginsUi",
				"plugins"
			]) {
				const service = ctx.get(name, false);
				if (service === void 0) continue;
				for (const method of [
					"open",
					"show",
					"openPage"
				]) {
					const call = service[method];
					if (typeof call === "function") return () => {
						call.call(service);
					};
				}
			}
		}
		async function unwrap(pending) {
			const result = await pending;
			if (result.ok !== true) throw new Error(`dsh-matrix-studio remote failed: ${result.error.message}`);
			return result.value;
		}
		/**
		* Register the sidebar row and the centre panel.
		* @param ctx - browser plugin context.
		*/
		async function apply(ctx) {
			await ctx.remote.$mount(studioRemote);
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-matrix-studio: dictionaries");
			const t = ctx.locale.bind(NS);
			ctx.inject(["remote.studio"], (studioCtx) => {
				/**
				* Filled in by a later child context when the host has a Session service.
				* A getter keeps `api` reading the current value, because the optional
				* injection may settle after this object is built.
				*/
				let mirror;
				/**
				* The Client Session service, which is how a work's conversation is minted:
				* the store-side shortcut this plugin used before is gone. Absent on a host
				* without sessions, where the work is saved unbound instead.
				*/
				let conversations;
				studioCtx.inject(MIRROR_SERVICES, (mirrorCtx) => {
					const sessions = mirrorCtx.get("sessions", false);
					mirror = createMirrorPort(sessions);
					conversations = sessions;
				});
				const api = {
					get mirror() {
						return mirror;
					},
					get openPlugins() {
						return pluginOpener(studioCtx);
					},
					listWorks: () => unwrap(studioCtx.remote.studio.listWorks()),
					createWork: (channel, accountId, sessionId) => unwrap(studioCtx.remote.studio.createWork(channel, accountId ?? "", sessionId ?? "")),
					createSession: async () => {
						const sessions = conversations;
						if (sessions?.create === void 0) return void 0;
						try {
							return await sessions.create();
						} catch {
							return;
						}
					},
					ensureSession: (workId, sessionId) => unwrap(studioCtx.remote.studio.ensureSession(workId, sessionId ?? "")),
					addEvidence: (workId, evidence) => unwrap(studioCtx.remote.studio.addEvidence(workId, evidence)),
					saveBrief: (workId, brief) => unwrap(studioCtx.remote.studio.saveBrief(workId, brief)),
					adoptVersion: (workId, markdown, label = "") => unwrap(studioCtx.remote.studio.adoptVersion(workId, markdown, label)),
					listVersions: (workId) => unwrap(studioCtx.remote.studio.listVersions(workId)),
					getVersion: (workId, n) => unwrap(studioCtx.remote.studio.getVersion(workId, n)),
					copyWork: (workId, sessionId) => unwrap(studioCtx.remote.studio.copyWork(workId, sessionId ?? "")),
					cachedToolStatus: () => unwrap(studioCtx.remote.studio.cachedToolStatus()),
					restoreVersion: (workId, n) => unwrap(studioCtx.remote.studio.restoreVersion(workId, n)),
					addMaterial: (workId, request) => unwrap(studioCtx.remote.studio.addMaterial(workId, request)),
					removeMaterial: (workId, materialId) => unwrap(studioCtx.remote.studio.removeMaterial(workId, materialId)),
					listMaterials: (workId) => unwrap(studioCtx.remote.studio.listMaterials(workId)),
					resolveLink: (url) => unwrap(studioCtx.remote.studio.resolveLink(url)),
					toolStatus: () => unwrap(studioCtx.remote.studio.toolStatus()),
					styleCertificate: (accountId) => unwrap(studioCtx.remote.studio.styleCertificate(accountId)),
					verifyStyle: (accountId) => unwrap(studioCtx.remote.studio.verifyStyle(accountId)),
					officeSettings: () => unwrap(studioCtx.remote.studio.officeSettings()),
					setOfficeEngine: (engine) => unwrap(studioCtx.remote.studio.setOfficeEngine(engine)),
					saveTencentParser: (input) => unwrap(studioCtx.remote.studio.saveTencentParser(input)),
					beginWpsAuth: (action) => unwrap(studioCtx.remote.studio.beginWpsAuth(action)),
					wpsAuthState: () => unwrap(studioCtx.remote.studio.wpsAuthState()),
					renameWork: (workId, title) => unwrap(studioCtx.remote.studio.renameWork(workId, title)),
					deleteWork: async (workId) => {
						await unwrap(studioCtx.remote.studio.deleteWork(workId));
					},
					acceptPatch: (workId, patch) => unwrap(studioCtx.remote.studio.acceptPatch(workId, patch)),
					completeTurn: (workId, text, selection) => unwrap(studioCtx.remote.studio.completeTurn(workId, text, selection ?? null)),
					callAdapter: (channel, method, input = "") => unwrap(studioCtx.remote.studio.callAdapter(channel, method, input))
				};
				studioCtx.slots.inject("sidebar.panellist", () => studioCtx.slots.register({
					name: "sidebar.panellist",
					id: PANEL_ID,
					order: 40,
					locale: NS,
					label: () => t("panel")
				}, StudioIcon));
				studioCtx.slots.inject("main", () => studioCtx.slots.register({
					name: "main",
					key: PANEL_ID,
					locale: NS,
					inject: () => api
				}, StudioMain));
			});
		}
		//#endregion
		exports.PANEL_ID = PANEL_ID;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=index.js.map