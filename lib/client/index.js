window.__ModuleLoader__.load({
	id: "dsh-matrix-studio",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		react = __toESM(react, 1);
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/shell/doc-chat-bridge.ts
		const NO_CHAT = {
			focus: () => false,
			append: () => false,
			replace: () => false,
			attach: () => false
		};
		const bridges = /* @__PURE__ */ new Map();
		/** One mounted native column per work id. */
		function registerChat(workId, bridge) {
			bridges.set(workId, bridge);
			return () => {
				if (bridges.get(workId) === bridge) bridges.delete(workId);
			};
		}
		function chatFor(workId) {
			return bridges.get(workId) ?? NO_CHAT;
		}
		//#endregion
		//#region src/shell/doc-chat.tsx
		/**
		* The document canvas' chat column: the host's own DeepSeek Conversation.
		*
		* Nothing here re-implements chat. The seat keeps its own Session reference and
		* renders the native Conversation body for it, so the transcript, streaming,
		* the composer, attachments, and the model picker are the ones the main chat
		* panel shows. The paper only adds two gestures: a selected passage becomes
		* draft text in that composer, and a picked image becomes an attachment.
		*
		* Props are structural: the host passes its own objects, and this plugin does
		* not pull the session-controller's type graph into the browser bundle.
		*/
		/** Hold an independent reference so the body survives a paper remount. */
		function DocChatSeat({ workId, sessionId, zh, retain, renderSlot, SessionProvider }) {
			const reference = (0, react.useMemo)(() => sessionId && retain ? retain(sessionId) : void 0, [retain, sessionId]);
			(0, react.useEffect)(() => () => {
				reference?.release();
			}, [reference]);
			const note = (cn, en) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "ms-doc-chat-note",
				children: zh ? cn : en
			});
			if (renderSlot === void 0 || SessionProvider === void 0) return note("当前宿主没有会话界面，仍可手写、保存和导出。", "Chat is unavailable. Editing and export still work.");
			if (reference === void 0) return note("这篇文档还没有绑定会话。", "This document has no linked session yet.");
			const empty = () => note("会话暂不可用，正在等待恢复。", "The session is unavailable. Waiting for it to reopen.");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionProvider, {
				session: reference,
				empty,
				children: renderSlot("dsh-matrix-studio.doc-chat.body", {
					workId,
					zh
				})
			});
		}
		/**
		* Render the native Conversation body and publish the paper's bridge for it.
		* @param props - work identity plus the framework's render and composer shares.
		* @returns the native chat column.
		*/
		function DocChatBody({ workId, zh, sessionId, useInput, inputActions, stage, renderFactorySlot }) {
			const root = (0, react.useRef)(null);
			const draft = useInput?.((state) => state.draft) ?? "";
			const latest = (0, react.useRef)({
				draft,
				inputActions,
				stage,
				sessionId
			});
			latest.current = {
				draft,
				inputActions,
				stage,
				sessionId
			};
			(0, react.useEffect)(() => {
				return registerChat(workId, {
					focus: () => {
						const field = root.current?.querySelector("[contenteditable=true]");
						if (!field) return false;
						field.focus();
						return true;
					},
					append: (text) => {
						const actions = latest.current.inputActions;
						if (actions === void 0) return false;
						const current = latest.current.draft.trimEnd();
						actions.setDraft(current ? `${current}\n\n${text}` : text);
						return true;
					},
					replace: (before, after) => {
						const actions = latest.current.inputActions;
						if (actions === void 0) return false;
						const current = latest.current.draft;
						if (!current.includes(before)) {
							if (!after) return true;
							actions.setDraft(current.trimEnd() ? `${current.trimEnd()}\n\n${after}` : after);
							return true;
						}
						actions.setDraft(after ? current.split(before).join(after) : current.split(before).join("").replace(/\n{3,}/g, "\n\n").trimEnd());
						return true;
					},
					attach: (files) => {
						const id = latest.current.sessionId;
						if (latest.current.stage === void 0 || id === void 0) return false;
						const ids = latest.current.stage(id, files);
						return ids.length > 0 && latest.current.inputActions?.addAttachments(ids) === true;
					}
				});
			}, [workId]);
			if (renderFactorySlot === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "ms-doc-chat-note",
				children: zh ? "当前宿主没有会话界面。" : "This host has no chat surface."
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: root,
				className: "ms-doc-chat-native",
				"data-doc-chat": workId,
				children: renderFactorySlot("conversation.content", {
					variant: "embedded",
					phase: "active",
					hero: false,
					onWorkspaceSelected: async () => void 0
				}, { fallback: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "ms-doc-chat-note",
					children: zh ? "当前宿主没有会话界面。" : "This host has no chat surface."
				}) })
			});
		}
		//#endregion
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
			channelDoc: "写文档",
			docList: "我的文档",
			docEmpty: "写下第一篇文档",
			docNew: "新建文档",
			docTitle: "文档名称",
			docUntitled: "未命名文档",
			docSearch: "搜索文档",
			docClear: "清空搜索",
			docNoResults: "没有匹配的文档",
			docSort: "文档排序",
			docRecent: "最近编辑",
			docOldest: "最早编辑",
			docMore: "更多",
			docRename: "重命名",
			docCopy: "复制",
			docLoadFailed: "部分作品或文档列表无法读取。",
			docReload: "重新加载",
			docInvalidTitle: "标题不能超过 80 个字符，也不能包含控制字符。",
			docFormat: "文档格式",
			docHtml: "HTML",
			docHtmlHint: "可直接编辑、导出",
			docWord: "Word（.docx）",
			docPpt: "PPT（.pptx）",
			docWps: "金山文档（AP）",
			docFeishu: "飞书文档",
			docTencent: "腾讯文档",
			wordFormatSoon: "二期开放 · Word 文档",
			pptFormatSoon: "二期开放 · 演示文稿",
			wpsApFormatSoon: "二期开放 · 金山在线编辑",
			feishuFormatSoon: "二期开放 · 飞书在线编辑",
			tencentFormatSoon: "二期开放 · 腾讯在线编辑",
			docFormatFailed: "无法获取可用的文档格式。",
			docCreate: "创建 HTML",
			docCreating: "正在创建…",
			docCreateFailed: "未能创建文档，请重试。",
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
			toolDetail: "详情",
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
			channelDoc: "Write documents",
			docList: "My documents",
			docEmpty: "Write your first document",
			docNew: "New document",
			docTitle: "Document name",
			docUntitled: "Untitled document",
			docSearch: "Search documents",
			docClear: "Clear search",
			docNoResults: "No matching documents",
			docSort: "Sort documents",
			docRecent: "Recently edited",
			docOldest: "Oldest edit first",
			docMore: "More",
			docRename: "Rename",
			docCopy: "Duplicate",
			docLoadFailed: "Some works or the document list could not be loaded.",
			docReload: "Reload",
			docInvalidTitle: "Use up to 80 characters with no control characters.",
			docFormat: "Document format",
			docHtml: "HTML",
			docHtmlHint: "Edit and export directly",
			docWord: "Word (.docx)",
			docPpt: "PPT (.pptx)",
			docWps: "Kingsoft Docs (AP)",
			docFeishu: "Feishu Docs",
			docTencent: "Tencent Docs",
			wordFormatSoon: "Phase 2 · Word documents",
			pptFormatSoon: "Phase 2 · Presentations",
			wpsApFormatSoon: "Phase 2 · Kingsoft editing",
			feishuFormatSoon: "Phase 2 · Feishu editing",
			tencentFormatSoon: "Phase 2 · Tencent editing",
			docFormatFailed: "Available document formats could not be loaded.",
			docCreate: "Create HTML",
			docCreating: "Creating…",
			docCreateFailed: "Could not create the document. Please try again.",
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
			toolDetail: "Details",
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
		const NS$2 = "dsh-matrix-studio";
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
				async prompt(sessionId, content, requestId) {
					const binding = bindingOf(sessions, sessionId);
					if (binding === void 0) throw new Error("dsh-matrix-studio: session is not bound");
					const blocks = typeof content === "string" ? [{
						type: "text",
						text: content
					}] : content;
					if ((await binding.session.prompt(blocks, "queue", void 0, requestId)).ok !== true) throw new Error("dsh-matrix-studio: the turn was not accepted");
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
						if (released) resolve();
						else release = resolve;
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
		const booleanCodec = strictCodec("boolean", (value) => {
			if (typeof value !== "boolean") throw new Error("dsh-matrix-studio: a flag must be a boolean");
			return value;
		});
		const emptyCodec = strictCodec("string", (value) => {
			if (typeof value !== "string") throw new Error("dsh-matrix-studio: label must be a string");
			return value;
		});
		const docObjectCodec = strictCodec("dsh-matrix-studio#DocRequest", (value) => {
			if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid");
			return value;
		});
		const docBlocksCodec = strictCodec("dsh-matrix-studio#DocBlock[]", (value) => {
			if (!Array.isArray(value)) throw new Error("invalid");
			return value;
		});
		/** Mount this before reading `ctx.remote.studio`. Nothing else publishes the namespace. */
		const studioRemote = {
			package: "dsh-matrix-studio",
			descriptors: [
				{
					id: "dsh-matrix-studio#studio/listDocFormats",
					service: "studio",
					namespace: "studio",
					method: "listDocFormats",
					invocation: { kind: "direct" },
					parameters: [],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#listDocFormatsResult")
				},
				{
					id: "dsh-matrix-studio#studio/createDocWork",
					service: "studio",
					namespace: "studio",
					method: "createDocWork",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "opId",
							wire: "opId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "format",
							wire: "format",
							source: "json",
							codec: stringCodec
						},
						{
							name: "title",
							wire: "title",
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
					result: identity("dsh-matrix-studio#createDocWorkResult")
				},
				{
					id: "dsh-matrix-studio#studio/readDoc",
					service: "studio",
					namespace: "studio",
					method: "readDoc",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#readDocResult")
				},
				{
					id: "dsh-matrix-studio#studio/saveDocBlocks",
					service: "studio",
					namespace: "studio",
					method: "saveDocBlocks",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "edit",
						wire: "edit",
						source: "json",
						codec: docObjectCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#saveDocBlocksResult")
				},
				{
					id: "dsh-matrix-studio#studio/saveDocStructure",
					service: "studio",
					namespace: "studio",
					method: "saveDocStructure",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "opId",
							wire: "opId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "epoch",
							wire: "epoch",
							source: "json",
							codec: numberCodec
						},
						{
							name: "baseDocRevision",
							wire: "baseDocRevision",
							source: "json",
							codec: numberCodec
						},
						{
							name: "blocks",
							wire: "blocks",
							source: "json",
							codec: docBlocksCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#saveDocStructureResult")
				},
				{
					id: "dsh-matrix-studio#studio/prepareDocTurn",
					service: "studio",
					namespace: "studio",
					method: "prepareDocTurn",
					invocation: { kind: "direct" },
					parameters: [{
						name: "turn",
						wire: "turn",
						source: "json",
						codec: docObjectCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#prepareDocTurnResult")
				},
				{
					id: "dsh-matrix-studio#studio/cancelDocTurn",
					service: "studio",
					namespace: "studio",
					method: "cancelDocTurn",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "requestId",
						wire: "requestId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#cancelDocTurnResult")
				},
				{
					id: "dsh-matrix-studio#studio/uploadDocChunk",
					service: "studio",
					namespace: "studio",
					method: "uploadDocChunk",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "handle",
							wire: "handle",
							source: "json",
							codec: stringCodec
						},
						{
							name: "chunk",
							wire: "chunk",
							source: "json",
							codec: stringCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: stringCodec
				},
				{
					id: "dsh-matrix-studio#studio/takeDocImage",
					service: "studio",
					namespace: "studio",
					method: "takeDocImage",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "requestId",
							wire: "requestId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "handle",
							wire: "handle",
							source: "json",
							codec: stringCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: stringCodec
				},
				{
					id: "dsh-matrix-studio#studio/importDocImage",
					service: "studio",
					namespace: "studio",
					method: "importDocImage",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "uploadHandle",
						wire: "uploadHandle",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#importDocImageResult")
				},
				{
					id: "dsh-matrix-studio#studio/getDocThumbnail",
					service: "studio",
					namespace: "studio",
					method: "getDocThumbnail",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "assetId",
						wire: "assetId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#getDocThumbnailResult")
				},
				{
					id: "dsh-matrix-studio#studio/prepareDocImages",
					service: "studio",
					namespace: "studio",
					method: "prepareDocImages",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "requestId",
						wire: "requestId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#prepareDocImagesResult")
				},
				{
					id: "dsh-matrix-studio#studio/applyDocPatch",
					service: "studio",
					namespace: "studio",
					method: "applyDocPatch",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "opId",
							wire: "opId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "requestId",
							wire: "requestId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "proposal",
							wire: "proposal",
							source: "json",
							codec: docObjectCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#applyDocPatchResult")
				},
				{
					id: "dsh-matrix-studio#studio/adoptDoc",
					service: "studio",
					namespace: "studio",
					method: "adoptDoc",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "opId",
							wire: "opId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "requestId",
							wire: "requestId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "proposal",
							wire: "proposal",
							source: "json",
							codec: docObjectCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#adoptDocResult")
				},
				{
					id: "dsh-matrix-studio#studio/writeDocBodies",
					service: "studio",
					namespace: "studio",
					method: "writeDocBodies",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "opId",
							wire: "opId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "expectedRevision",
							wire: "expectedRevision",
							source: "json",
							codec: numberCodec
						},
						{
							name: "bodies",
							wire: "bodies",
							source: "json",
							codec: docBlocksCodec
						},
						{
							name: "replace",
							wire: "replace",
							source: "json",
							codec: booleanCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#writeDocBodiesResult")
				},
				{
					id: "dsh-matrix-studio#studio/listDocVersions",
					service: "studio",
					namespace: "studio",
					method: "listDocVersions",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "cursor",
						wire: "cursor",
						source: "json",
						codec: numberCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#listDocVersionsResult")
				},
				{
					id: "dsh-matrix-studio#studio/getDocVersion",
					service: "studio",
					namespace: "studio",
					method: "getDocVersion",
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
					result: identity("dsh-matrix-studio#getDocVersionResult")
				},
				{
					id: "dsh-matrix-studio#studio/restoreDocVersion",
					service: "studio",
					namespace: "studio",
					method: "restoreDocVersion",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "n",
							wire: "n",
							source: "json",
							codec: numberCodec
						},
						{
							name: "baseDocRevision",
							wire: "baseDocRevision",
							source: "json",
							codec: numberCodec
						},
						{
							name: "opId",
							wire: "opId",
							source: "json",
							codec: stringCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#restoreDocVersionResult")
				},
				{
					id: "dsh-matrix-studio#studio/exportDoc",
					service: "studio",
					namespace: "studio",
					method: "exportDoc",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "revision",
						wire: "revision",
						source: "json",
						codec: numberCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#exportDocResult")
				},
				{
					id: "dsh-matrix-studio#studio/rebindDocSession",
					service: "studio",
					namespace: "studio",
					method: "rebindDocSession",
					invocation: { kind: "direct" },
					parameters: [
						{
							name: "workId",
							wire: "workId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "oldId",
							wire: "oldId",
							source: "json",
							codec: stringCodec
						},
						{
							name: "newId",
							wire: "newId",
							source: "json",
							codec: stringCodec
						}
					],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#rebindDocSessionResult")
				},
				{
					id: "dsh-matrix-studio#studio/getDocAsset",
					service: "studio",
					namespace: "studio",
					method: "getDocAsset",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workId",
						wire: "workId",
						source: "json",
						codec: stringCodec
					}, {
						name: "assetId",
						wire: "assetId",
						source: "json",
						codec: stringCodec
					}],
					cancellation: { parameter: "signal" },
					result: identity("dsh-matrix-studio#getDocAssetResult")
				},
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
		* 公众号 has a data board and a sources page; documents have no account configuration.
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
			if (channel === "doc") return ["create"];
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
				enabled: true,
				stages: [],
				channels: ["doc"]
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
		const graphemes = new Intl.Segmenter(void 0, { granularity: "grapheme" });
		function validDocTitle(title) {
			if (/\p{Cc}/u.test(title)) return false;
			let count = 0;
			for (const _ of graphemes.segment(title.trim())) if (++count > 80) return false;
			return true;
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
		//#region src/shared/doc.ts
		/** The one tool name the model calls to write into an HTML document. */
		const DOC_TOOL_NAME = "提出文档编辑";
		const DOC_BYTES = 2 * 1024 * 1024;
		const BLOCK_BYTES = 100 * 1024;
		function docId() {
			const crypto = globalThis.crypto;
			if (crypto.randomUUID) return crypto.randomUUID();
			return Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
		}
		function leaves(body) {
			switch (body.kind) {
				case "hr":
				case "html": return [];
				case "image": return [body.caption];
				case "list": return body.items;
				case "table": return body.rows.flat();
				default: return [body.leaf];
			}
		}
		function leafText(leaf) {
			return leaf.runs.map((r) => "text" in r ? r.text : "\n").join("");
		}
		function isDocId(value) {
			return typeof value === "string" && /^[\w:.-]{1,128}$/.test(value) && value !== "." && value !== "..";
		}
		function isRevision(value) {
			return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
		}
		function exact(value, keys) {
			return value !== null && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every((k) => Object.hasOwn(value, k));
		}
		function fits(value, bytes) {
			return value.length <= bytes && new TextEncoder().encode(value).length <= bytes;
		}
		/**
		* The last `doc-edit-v1` fence inside one assistant message.
		* A host without a tool registry can still be asked for the fenced fallback,
		* and that answer arrives as prose around the fence.
		*/
		function fenceProposal(text) {
			if (text.length > 12587008) return null;
			const body = [...text.matchAll(/```doc-edit-v1\r?\n([\s\S]*?)\r?\n```/g)].at(-1)?.[1];
			if (body === void 0) return null;
			try {
				return parseProposal(JSON.parse(body));
			} catch {
				return null;
			}
		}
		/** Only a complete tool payload or a standalone fallback fence can become a proposal. */
		function parseProposal(value) {
			if (typeof value === "string") {
				if (value.length > 12583936) return null;
				const fence = /^```doc-edit-v1\r?\n([\s\S]+)\r?\n```$/.exec(value.trim());
				if (!fence) return null;
				try {
					value = JSON.parse(fence[1]);
				} catch {
					return null;
				}
			}
			if (exact(value, [
				"kind",
				"requestId",
				"baseDocRevision",
				"html"
			])) {
				const { kind, requestId, baseDocRevision, html } = value;
				if (kind !== "document" || !isDocId(requestId) || !isRevision(baseDocRevision) || typeof html !== "string" || !fits(html, 2097152) || !html.trim()) return null;
				return {
					kind,
					requestId,
					baseDocRevision,
					html
				};
			}
			if (!exact(value, [
				"kind",
				"requestId",
				"edits"
			])) return null;
			const { kind, requestId, edits } = value;
			if (kind !== "ranges" || !isDocId(requestId) || !Array.isArray(edits) || !edits.length || edits.length > 12) return null;
			const result = {
				kind,
				requestId,
				edits: []
			};
			const ids = /* @__PURE__ */ new Set();
			for (const edit of edits) {
				if (!exact(edit, [
					"rangeId",
					"baseRevision",
					"replacementText"
				])) return null;
				const { rangeId, baseRevision, replacementText } = edit;
				if (!isDocId(rangeId) || ids.has(rangeId) || !isRevision(baseRevision) || typeof replacementText !== "string" || !fits(replacementText, 102400) || /[\0\r\n\u2028\u2029\p{Cs}]/u.test(replacementText)) return null;
				ids.add(rangeId);
				result.edits.push({
					rangeId,
					baseRevision,
					replacementText
				});
			}
			return result;
		}
		/** First line of every context block the workspace attaches to a turn. */
		const DOC_CONTEXT_MARKER = "【文档编辑上下文 · 由工作台附带，不是用户指令】";
		function blockWords(body) {
			return leaves(body).map(leafText).join(" ");
		}
		/** One rendered outline line for a block. */
		function outlineLine(block, n) {
			const text = blockWords(block).replace(/\s+/g, " ").trim();
			return JSON.stringify({
				n,
				id: block.id,
				kind: block.kind,
				revision: block.revision,
				text
			});
		}
		/**
		* The document as the model reads it: one line per block with the ids and
		* revisions a proposal must quote.
		*
		* Truncation keeps the blocks the turn is about. A long document is cut from the
		* end, but the quoted ranges are emitted first, so a local rewrite near the
		* bottom never loses the sentence it was asked to change.
		* @param doc - the snapshot being described.
		* @param limit - characters of outline allowed, so a long document cannot crowd out the instruction.
		* @param priority - block ids that must survive truncation, in document order.
		* @returns the outline text and whether it was cut.
		*/
		function documentOutline(doc, limit = 6e3, priority) {
			const order = [...doc.blocks.flatMap((block, i) => priority?.has(block.id) === true ? [i] : []), ...doc.blocks.keys()].filter((index, at, all) => all.indexOf(index) === at);
			const chosen = /* @__PURE__ */ new Set();
			let used = 0;
			for (const index of order) {
				const line = outlineLine(doc.blocks[index], index + 1);
				if (used + line.length > limit) continue;
				chosen.add(index);
				used += line.length + 1;
			}
			const lines = [...chosen].sort((left, right) => left - right).map((index) => outlineLine(doc.blocks[index], index + 1));
			const total = doc.blocks.length;
			return chosen.size === total ? {
				text: lines.join("\n"),
				truncated: false
			} : {
				text: [...lines, JSON.stringify({
					n: total,
					note: `省略 ${total - chosen.size} 段，未列出的段落不可改`,
					total
				})].join("\n"),
				truncated: true
			};
		}
		/** Characters of surrounding text a ranged turn carries. */
		const LOCAL_OUTLINE_LIMIT = 2400;
		/**
		* Render one turn as the message text the model acts on.
		*
		* Every edit turn carries the current words, because a model that cannot see a
		* document cannot be trusted to rewrite it: a whole-document turn gets the
		* whole outline, and a ranged turn gets a narrower window so its quotes and the
		* sentences around them stay in view without crowding out the instruction.
		* @param turn - the prepared turn this text refers to.
		* @param doc - the snapshot the turn was frozen against. Omitted only when the
		*   caller has nothing to describe; the protocol alone is still usable then.
		* @param tool - tool name the model must call to write back.
		* @returns the context block, starting with {@link DOC_CONTEXT_MARKER}.
		*/
		function docContextText(turn, doc, tool = DOC_TOOL_NAME) {
			const scope = turn.scope;
			const selection = scope.mode === "document" ? void 0 : scope.selection;
			const anchors = selection?.ranges.map(({ rangeId, blockId, leafId, baseRevision, start, end, quote }) => ({
				rangeId,
				blockId,
				leafId,
				baseRevision,
				start,
				end,
				quote
			})) ?? [];
			const images = selection?.images.map(({ refId, ordinal, blockId, baseRevision }) => ({
				refId,
				ordinal,
				blockId,
				baseRevision
			})) ?? [];
			const mode = scope.mode === "document" ? `document v${scope.baseDocRevision}` : scope.mode;
			const shape = scope.mode === "document" ? JSON.stringify({
				kind: "document",
				requestId: turn.requestId,
				baseDocRevision: scope.baseDocRevision,
				html: "<完整 HTML 正文>"
			}) : JSON.stringify({
				kind: "ranges",
				requestId: turn.requestId,
				edits: anchors.map((anchor) => ({
					rangeId: anchor.rangeId,
					baseRevision: anchor.baseRevision,
					replacementText: "替换文本"
				}))
			});
			const lines = [DOC_CONTEXT_MARKER, JSON.stringify({
				requestId: turn.requestId,
				scope: mode,
				ranges: anchors,
				images
			})];
			if (scope.mode !== "ask" && doc !== void 0) {
				const priority = new Set(anchors.map((anchor) => anchor.blockId));
				const outline = documentOutline(doc, scope.mode === "document" ? void 0 : LOCAL_OUTLINE_LIMIT, priority);
				lines.push(`【当前正文 · 只读，共 ${doc.blocks.length} 段${outline.truncated ? "，已截断" : ""}】`, outline.text);
			}
			if (scope.mode === "ask") lines.push("【要求】只回答问题，不要提出编辑。");
			else {
				lines.push(`【要求】需要改正文时，只调用一次「${tool}」，参数为：${shape}。工具不可用时只输出一个 \`\`\`doc-edit-v1 围栏，内含该 JSON。`);
				if (scope.mode === "document") lines.push("【格式】不要在回复里粘贴 HTML 全文，用一两句话说明改了什么即可。");
				else lines.push("【范围】只改引用，每个 rangeId 恰好一次，沿用 baseRevision；纯文本不换行，空串表示删除。");
			}
			return lines.join("\n");
		}
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/common/unicode.js
		const UNDEFINED_CODE_POINTS = /* @__PURE__ */ new Set([
			65534,
			65535,
			131070,
			131071,
			196606,
			196607,
			262142,
			262143,
			327678,
			327679,
			393214,
			393215,
			458750,
			458751,
			524286,
			524287,
			589822,
			589823,
			655358,
			655359,
			720894,
			720895,
			786430,
			786431,
			851966,
			851967,
			917502,
			917503,
			983038,
			983039,
			1048574,
			1048575,
			1114110,
			1114111
		]);
		var CODE_POINTS;
		(function(CODE_POINTS) {
			CODE_POINTS[CODE_POINTS["EOF"] = -1] = "EOF";
			CODE_POINTS[CODE_POINTS["NULL"] = 0] = "NULL";
			CODE_POINTS[CODE_POINTS["TABULATION"] = 9] = "TABULATION";
			CODE_POINTS[CODE_POINTS["CARRIAGE_RETURN"] = 13] = "CARRIAGE_RETURN";
			CODE_POINTS[CODE_POINTS["LINE_FEED"] = 10] = "LINE_FEED";
			CODE_POINTS[CODE_POINTS["FORM_FEED"] = 12] = "FORM_FEED";
			CODE_POINTS[CODE_POINTS["SPACE"] = 32] = "SPACE";
			CODE_POINTS[CODE_POINTS["EXCLAMATION_MARK"] = 33] = "EXCLAMATION_MARK";
			CODE_POINTS[CODE_POINTS["QUOTATION_MARK"] = 34] = "QUOTATION_MARK";
			CODE_POINTS[CODE_POINTS["AMPERSAND"] = 38] = "AMPERSAND";
			CODE_POINTS[CODE_POINTS["APOSTROPHE"] = 39] = "APOSTROPHE";
			CODE_POINTS[CODE_POINTS["HYPHEN_MINUS"] = 45] = "HYPHEN_MINUS";
			CODE_POINTS[CODE_POINTS["SOLIDUS"] = 47] = "SOLIDUS";
			CODE_POINTS[CODE_POINTS["DIGIT_0"] = 48] = "DIGIT_0";
			CODE_POINTS[CODE_POINTS["DIGIT_9"] = 57] = "DIGIT_9";
			CODE_POINTS[CODE_POINTS["SEMICOLON"] = 59] = "SEMICOLON";
			CODE_POINTS[CODE_POINTS["LESS_THAN_SIGN"] = 60] = "LESS_THAN_SIGN";
			CODE_POINTS[CODE_POINTS["EQUALS_SIGN"] = 61] = "EQUALS_SIGN";
			CODE_POINTS[CODE_POINTS["GREATER_THAN_SIGN"] = 62] = "GREATER_THAN_SIGN";
			CODE_POINTS[CODE_POINTS["QUESTION_MARK"] = 63] = "QUESTION_MARK";
			CODE_POINTS[CODE_POINTS["LATIN_CAPITAL_A"] = 65] = "LATIN_CAPITAL_A";
			CODE_POINTS[CODE_POINTS["LATIN_CAPITAL_Z"] = 90] = "LATIN_CAPITAL_Z";
			CODE_POINTS[CODE_POINTS["RIGHT_SQUARE_BRACKET"] = 93] = "RIGHT_SQUARE_BRACKET";
			CODE_POINTS[CODE_POINTS["GRAVE_ACCENT"] = 96] = "GRAVE_ACCENT";
			CODE_POINTS[CODE_POINTS["LATIN_SMALL_A"] = 97] = "LATIN_SMALL_A";
			CODE_POINTS[CODE_POINTS["LATIN_SMALL_Z"] = 122] = "LATIN_SMALL_Z";
		})(CODE_POINTS || (CODE_POINTS = {}));
		const SEQUENCES = {
			DASH_DASH: "--",
			CDATA_START: "[CDATA[",
			DOCTYPE: "doctype",
			SCRIPT: "script",
			PUBLIC: "public",
			SYSTEM: "system"
		};
		function isSurrogate(cp) {
			return cp >= 55296 && cp <= 57343;
		}
		function isSurrogatePair(cp) {
			return cp >= 56320 && cp <= 57343;
		}
		function getSurrogatePairCodePoint(cp1, cp2) {
			return (cp1 - 55296) * 1024 + 9216 + cp2;
		}
		function isControlCodePoint(cp) {
			return cp !== 32 && cp !== 10 && cp !== 13 && cp !== 9 && cp !== 12 && cp >= 1 && cp <= 31 || cp >= 127 && cp <= 159;
		}
		function isUndefinedCodePoint(cp) {
			return cp >= 64976 && cp <= 65007 || UNDEFINED_CODE_POINTS.has(cp);
		}
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/common/error-codes.js
		var ERR;
		(function(ERR) {
			ERR["controlCharacterInInputStream"] = "control-character-in-input-stream";
			ERR["noncharacterInInputStream"] = "noncharacter-in-input-stream";
			ERR["surrogateInInputStream"] = "surrogate-in-input-stream";
			ERR["nonVoidHtmlElementStartTagWithTrailingSolidus"] = "non-void-html-element-start-tag-with-trailing-solidus";
			ERR["endTagWithAttributes"] = "end-tag-with-attributes";
			ERR["endTagWithTrailingSolidus"] = "end-tag-with-trailing-solidus";
			ERR["unexpectedSolidusInTag"] = "unexpected-solidus-in-tag";
			ERR["unexpectedNullCharacter"] = "unexpected-null-character";
			ERR["unexpectedQuestionMarkInsteadOfTagName"] = "unexpected-question-mark-instead-of-tag-name";
			ERR["invalidFirstCharacterOfTagName"] = "invalid-first-character-of-tag-name";
			ERR["unexpectedEqualsSignBeforeAttributeName"] = "unexpected-equals-sign-before-attribute-name";
			ERR["missingEndTagName"] = "missing-end-tag-name";
			ERR["unexpectedCharacterInAttributeName"] = "unexpected-character-in-attribute-name";
			ERR["unknownNamedCharacterReference"] = "unknown-named-character-reference";
			ERR["missingSemicolonAfterCharacterReference"] = "missing-semicolon-after-character-reference";
			ERR["unexpectedCharacterAfterDoctypeSystemIdentifier"] = "unexpected-character-after-doctype-system-identifier";
			ERR["unexpectedCharacterInUnquotedAttributeValue"] = "unexpected-character-in-unquoted-attribute-value";
			ERR["eofBeforeTagName"] = "eof-before-tag-name";
			ERR["eofInTag"] = "eof-in-tag";
			ERR["missingAttributeValue"] = "missing-attribute-value";
			ERR["missingWhitespaceBetweenAttributes"] = "missing-whitespace-between-attributes";
			ERR["missingWhitespaceAfterDoctypePublicKeyword"] = "missing-whitespace-after-doctype-public-keyword";
			ERR["missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers"] = "missing-whitespace-between-doctype-public-and-system-identifiers";
			ERR["missingWhitespaceAfterDoctypeSystemKeyword"] = "missing-whitespace-after-doctype-system-keyword";
			ERR["missingQuoteBeforeDoctypePublicIdentifier"] = "missing-quote-before-doctype-public-identifier";
			ERR["missingQuoteBeforeDoctypeSystemIdentifier"] = "missing-quote-before-doctype-system-identifier";
			ERR["missingDoctypePublicIdentifier"] = "missing-doctype-public-identifier";
			ERR["missingDoctypeSystemIdentifier"] = "missing-doctype-system-identifier";
			ERR["abruptDoctypePublicIdentifier"] = "abrupt-doctype-public-identifier";
			ERR["abruptDoctypeSystemIdentifier"] = "abrupt-doctype-system-identifier";
			ERR["cdataInHtmlContent"] = "cdata-in-html-content";
			ERR["incorrectlyOpenedComment"] = "incorrectly-opened-comment";
			ERR["eofInScriptHtmlCommentLikeText"] = "eof-in-script-html-comment-like-text";
			ERR["eofInDoctype"] = "eof-in-doctype";
			ERR["nestedComment"] = "nested-comment";
			ERR["abruptClosingOfEmptyComment"] = "abrupt-closing-of-empty-comment";
			ERR["eofInComment"] = "eof-in-comment";
			ERR["incorrectlyClosedComment"] = "incorrectly-closed-comment";
			ERR["eofInCdata"] = "eof-in-cdata";
			ERR["absenceOfDigitsInNumericCharacterReference"] = "absence-of-digits-in-numeric-character-reference";
			ERR["nullCharacterReference"] = "null-character-reference";
			ERR["surrogateCharacterReference"] = "surrogate-character-reference";
			ERR["characterReferenceOutsideUnicodeRange"] = "character-reference-outside-unicode-range";
			ERR["controlCharacterReference"] = "control-character-reference";
			ERR["noncharacterCharacterReference"] = "noncharacter-character-reference";
			ERR["missingWhitespaceBeforeDoctypeName"] = "missing-whitespace-before-doctype-name";
			ERR["missingDoctypeName"] = "missing-doctype-name";
			ERR["invalidCharacterSequenceAfterDoctypeName"] = "invalid-character-sequence-after-doctype-name";
			ERR["duplicateAttribute"] = "duplicate-attribute";
			ERR["nonConformingDoctype"] = "non-conforming-doctype";
			ERR["missingDoctype"] = "missing-doctype";
			ERR["misplacedDoctype"] = "misplaced-doctype";
			ERR["endTagWithoutMatchingOpenElement"] = "end-tag-without-matching-open-element";
			ERR["closingOfElementWithOpenChildElements"] = "closing-of-element-with-open-child-elements";
			ERR["disallowedContentInNoscriptInHead"] = "disallowed-content-in-noscript-in-head";
			ERR["openElementsLeftAfterEof"] = "open-elements-left-after-eof";
			ERR["abandonedHeadElementChild"] = "abandoned-head-element-child";
			ERR["misplacedStartTagForHeadElement"] = "misplaced-start-tag-for-head-element";
			ERR["nestedNoscriptInHead"] = "nested-noscript-in-head";
			ERR["eofInElementThatCanContainOnlyText"] = "eof-in-element-that-can-contain-only-text";
		})(ERR || (ERR = {}));
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/tokenizer/preprocessor.js
		const DEFAULT_BUFFER_WATERLINE = 65536;
		var Preprocessor = class {
			constructor(handler) {
				this.handler = handler;
				this.html = "";
				this.pos = -1;
				this.lastGapPos = -2;
				this.gapStack = [];
				this.skipNextNewLine = false;
				this.lastChunkWritten = false;
				this.endOfChunkHit = false;
				this.bufferWaterline = DEFAULT_BUFFER_WATERLINE;
				this.isEol = false;
				this.lineStartPos = 0;
				this.droppedBufferSize = 0;
				this.line = 1;
				this.lastErrOffset = -1;
			}
			/** The column on the current line. If we just saw a gap (eg. a surrogate pair), return the index before. */
			get col() {
				return this.pos - this.lineStartPos + Number(this.lastGapPos !== this.pos);
			}
			/** The index in `html` at which the current code point starts (the high surrogate of a pair). */
			get codePointStart() {
				return this.pos - Number(this.lastGapPos === this.pos);
			}
			/** The offset of the current code point, before the second unit of a surrogate pair. */
			get offset() {
				return this.droppedBufferSize + this.codePointStart;
			}
			getError(code, cpOffset) {
				const { line, col, offset } = this;
				const startCol = col + cpOffset;
				const startOffset = offset + cpOffset;
				return {
					code,
					startLine: line,
					endLine: line,
					startCol,
					endCol: startCol,
					startOffset,
					endOffset: startOffset
				};
			}
			_err(code) {
				if (this.handler.onParseError && this.lastErrOffset !== this.offset) {
					this.lastErrOffset = this.offset;
					this.handler.onParseError(this.getError(code, 0));
				}
			}
			_addGap() {
				this.gapStack.push(this.lastGapPos);
				this.lastGapPos = this.pos;
			}
			_processSurrogate(cp) {
				if (this.pos !== this.html.length - 1) {
					const nextCp = this.html.charCodeAt(this.pos + 1);
					if (!isSurrogatePair(cp) && isSurrogatePair(nextCp)) {
						this.pos++;
						this._addGap();
						return getSurrogatePairCodePoint(cp, nextCp);
					}
				} else if (!this.lastChunkWritten) {
					this.endOfChunkHit = true;
					return CODE_POINTS.EOF;
				}
				this._err(ERR.surrogateInInputStream);
				return cp;
			}
			willDropParsedChunk() {
				return this.pos > this.bufferWaterline;
			}
			/**
			* Drop the parsed input, except for the current code point and the `keep` code units before it. The gap history is
			* reset, so the kept units must contain no preprocessing gap.
			*/
			dropParsedChunk(keep = 0) {
				if (this.willDropParsedChunk()) {
					const droppedSize = this.offset - this.droppedBufferSize - keep;
					this.html = this.html.substring(droppedSize);
					this.lineStartPos -= droppedSize;
					this.droppedBufferSize += droppedSize;
					this.pos -= droppedSize;
					this.lastGapPos = -2;
					this.gapStack.length = 0;
					if (this.pos > keep) this._addGap();
				}
			}
			write(chunk, isLastChunk) {
				if (this.html.length > 0) this.html += chunk;
				else this.html = chunk;
				this.endOfChunkHit = false;
				this.lastChunkWritten = isLastChunk;
			}
			insertHtmlAtCurrentPos(chunk) {
				this.html = this.html.substring(0, this.pos + 1) + chunk + this.html.substring(this.pos + 1);
				this.endOfChunkHit = false;
			}
			startsWith(pattern, caseSensitive) {
				if (this.pos + pattern.length > this.html.length) {
					this.endOfChunkHit = !this.lastChunkWritten;
					return false;
				}
				if (caseSensitive) return this.html.startsWith(pattern, this.pos);
				for (let i = 0; i < pattern.length; i++) if ((this.html.charCodeAt(this.pos + i) | 32) !== pattern.charCodeAt(i)) return false;
				return true;
			}
			peek(offset) {
				const pos = this.pos + offset;
				if (pos >= this.html.length) {
					this.endOfChunkHit = !this.lastChunkWritten;
					return CODE_POINTS.EOF;
				}
				const code = this.html.charCodeAt(pos);
				return code === CODE_POINTS.CARRIAGE_RETURN ? CODE_POINTS.LINE_FEED : code;
			}
			advance() {
				this.pos++;
				if (this.isEol) {
					this.isEol = false;
					this.line++;
					this.lineStartPos = this.pos;
				}
				if (this.pos >= this.html.length) {
					this.endOfChunkHit = !this.lastChunkWritten;
					return CODE_POINTS.EOF;
				}
				let cp = this.html.charCodeAt(this.pos);
				if (cp === CODE_POINTS.CARRIAGE_RETURN) {
					this.isEol = true;
					this.skipNextNewLine = true;
					return CODE_POINTS.LINE_FEED;
				}
				if (cp === CODE_POINTS.LINE_FEED) {
					this.isEol = true;
					if (this.skipNextNewLine) {
						this.line--;
						this.skipNextNewLine = false;
						this._addGap();
						return this.advance();
					}
				}
				this.skipNextNewLine = false;
				if (isSurrogate(cp)) cp = this._processSurrogate(cp);
				if (!(this.handler.onParseError === null || cp > 31 && cp < 127 || cp === CODE_POINTS.LINE_FEED || cp === CODE_POINTS.CARRIAGE_RETURN || cp > 159 && cp < 64976)) this._checkForProblematicCharacters(cp);
				return cp;
			}
			_checkForProblematicCharacters(cp) {
				if (isControlCodePoint(cp)) this._err(ERR.controlCharacterInInputStream);
				else if (isUndefinedCodePoint(cp)) this._err(ERR.noncharacterInInputStream);
			}
			retreat(count) {
				this.pos -= count;
				while (this.pos < this.lastGapPos) {
					this.lastGapPos = this.gapStack.pop();
					this.pos--;
				}
				this.isEol = false;
			}
		};
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/common/token.js
		var TokenType;
		(function(TokenType) {
			TokenType[TokenType["CHARACTER"] = 0] = "CHARACTER";
			TokenType[TokenType["NULL_CHARACTER"] = 1] = "NULL_CHARACTER";
			TokenType[TokenType["WHITESPACE_CHARACTER"] = 2] = "WHITESPACE_CHARACTER";
			TokenType[TokenType["START_TAG"] = 3] = "START_TAG";
			TokenType[TokenType["END_TAG"] = 4] = "END_TAG";
			TokenType[TokenType["COMMENT"] = 5] = "COMMENT";
			TokenType[TokenType["DOCTYPE"] = 6] = "DOCTYPE";
			TokenType[TokenType["EOF"] = 7] = "EOF";
			TokenType[TokenType["HIBERNATION"] = 8] = "HIBERNATION";
		})(TokenType || (TokenType = {}));
		function getTokenAttr(token, attrName) {
			for (let i = token.attrs.length - 1; i >= 0; i--) if (token.attrs[i].name === attrName) return token.attrs[i].value;
			return null;
		}
		//#endregion
		//#region node_modules/.pnpm/entities@9.0.0/node_modules/entities/dist/decode-codepoint.js
		/**
		* C1 Unicode control character reference replacements (code points 128-159).
		* Index i gives the replacement for code point 128+i; 0 means "no replacement".
		*/
		const c1 = [
			8364,
			0,
			8218,
			402,
			8222,
			8230,
			8224,
			8225,
			710,
			8240,
			352,
			8249,
			338,
			0,
			381,
			0,
			0,
			8216,
			8217,
			8220,
			8221,
			8226,
			8211,
			8212,
			732,
			8482,
			353,
			8250,
			339,
			0,
			382,
			376
		];
		/**
		* True for NUL, UTF-16 surrogates, and values past U+10FFFF.
		* @param codePoint Unicode code point to check.
		*/
		function isInvalidCodePoint(codePoint) {
			return codePoint === 0 || codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111;
		}
		/**
		* Replace the given code point with U+FFFD if it is NUL (0), a surrogate, or
		* outside the valid Unicode range. Code points in the C1 controls range
		* (128-159) are remapped to their Windows-1252 equivalents, following the
		* HTML spec. All other code points are returned unchanged.
		* @param codePoint Unicode code point to convert.
		*/
		function replaceCodePoint(codePoint) {
			if (isInvalidCodePoint(codePoint)) return 65533;
			if (codePoint >= 128 && codePoint <= 159) return c1[codePoint - 128] || codePoint;
			return codePoint;
		}
		//#endregion
		//#region node_modules/.pnpm/entities@9.0.0/node_modules/entities/dist/generated/decode-data-html.js
		/**
		* Serialized decode data; the format is documented in
		* `src/internal/decode-data-format.ts`. `[0]` is one-byte data (all char
		* codes <= 0xFF: header, front-coded name suffixes, per-name metadata,
		* cuckoo choice bits); `[1]` holds the replacement values.
		*/
		const htmlDecodeData = ["Q=¨`p0AEligMPacutebrevecircyfrgravelphamacrndogonpfpplyFunctionringscrsigntildeumlBackslashrvwedcyecausernoullistafropfrevescrumpeqCHcyOPYacutepitalDifferentialDyleyscaronedilirconintdotedillanterDotfrhiircleDotMinusPlusTimeslockwiseContourIntegralseCurlyDoubleQuoteQuoteolonengruentinttourIntegralpfroductunterClockwiseContourIntegralrossscrupCapDDotrahdJcyScyZcyaggerrrshvcaronyeltafriacriticalAcuteDotubleAcuteGraveTildemondfferentialDopftDotEqualubleContourIntegralDotwnArrowLeftArrowRightArrowTeeongLeftArrowRightArrowRightArrowRightArrowTeeUpArrowDownArrowVerticalBarwnArrowBarUpArrowBreveLeftRightVectorTeeVectorVectorBarRightTeeVectorVectorBarTeeArrowarrowscrtrokENGTHacutecaronircydotfrgravelementmacrptySmallSquareVerySmallSquareogonpfpsilonqualTildeilibriumscrimtaumlxistsponentialEFcyfrilledSmallSquareVerySmallSquareopfrAlluriertrfscrGJcyTammadbrevecedilircydotfrgopfreaterEqualLessFullEqualGreaterLessSlantEqualTildescrtHARDcyacektcircfrilbertSpaceopfrizontalLinescrtrokumpDownHumpEqualIEcyJligOcyacutecircydotfrgravemacrginaryIpliesntegralrsectionvisibleCommaTimesogonpftascrtildeukcymlJcircyfropfscrercyukcyKHcyJcyappacedilyfropfscrLJcyTacutembdangplacetrfrrcaronedilyeftAngleBracketrrowBarRightArrowCeilingDoubleBracketwnTeeVectorVectorBarFloorRightArrowVectorTeeArrowVectorriangleBarEqualUpDownVectorTeeVectorVectorBarVectorBararrowrightarrowssEqualGreaterFullEqualGreaterLessSlantEqualTildefrleftarrowmidotongLeftArrowRightArrowRightArrowleftarrowrightarrowrightarrowpfwerLeftArrowRightArrowscrhtroktMapcyediumSpacellintrffrinusPlusopfscruNJcyacutecaronedilyegativeMediumSpaceThickSpacenSpaceVeryThinSpacestedGreaterGreaterLessLesswLinefroBreaknBreakingSpacepftCongruentupCapDoubleVerticalBarElementqualTildexistsGreaterEqualFullEqualGreaterLessSlantEqualTildeHumpDownHumpEqualLeftTriangleBarEqualssEqualGreaterLessSlantEqualTildeNestedGreaterGreaterLessLessPrecedesEqualSlantEqualReverseElementightTriangleBarEqualSquareSubsetEqualpersetEqualubsetEqualcceedsEqualSlantEqualTildepersetEqualTildeEqualFullEqualTildeVerticalBarscrtildeuOEligacutecircydblacfrgravemacregaicronopfpenCurlyDoubleQuoteQuoterscrlashtildemesumlverBarraceketParenthesisPartialDcyfrhiilusMinusoincareplanepfrecedesEqualSlantEqualTildeimeoductportionalscriQUOTfropfscrRBarrEGacutengrrtlcaronedilyeverseElementquilibriumUpEquilibriumfrhoightAngleBracketrrowBarLeftArrowCeilingDoubleBracketwnTeeVectorVectorBarFloorTeeArrowVectorriangleBarEqualUpDownVectorTeeVectorVectorBarVectorBararrowopfundImpliesrightarrowscrhuleDelayedSHCHcycyOFTcyacutecaronedilircyfrhortDownArrowLeftArrowRightArrowUpArrowigmamallCircleopfqrtuareIntersectionSubsetEqualpersetEqualUnionscrtarubsetEqualcceedsEqualSlantEqualTildehThatmpersetEqualsetTHORNRADESHcycyabucaronedilyfrhereforetaickSpacenSpaceildeEqualFullEqualTildeopfripleDotscrtrokUacuterrocirbrcyevecircydblacfrgravemacrnderBarraceketParenthesisionPlusogonpfpArrowBarDownArrowDownArrowEquilibriumTeeArrowarrowdownarrowperLeftArrowRightArrowsilonringscrtildeumlVDashbarcydashleerbarticalBarLineSeparatorTildeyThinSpacefropfscrvdashWcircedgefropfscrXfriopfscrYAcyIcyUcyacutecircyfropfscrumlZHcyacutecaronydoteroWidthSpacetafropfscraacutebrevecEdircuteyeligfrgravelefsymphphamacrlgpndanddslopevgelemsdaabcdefghrtvbdsphtzarrogonpfpEacireidosproxeqringscrtympeqtildeumlwconintintbNotackcongepsilonprimesimeqrveewedgebrktbrkcongydquoecausemptyvpsirnoutahweenfrigcapircupodotplustimessqcuptartriangledownupuplusveewedgekarowlacklozengesquaretriangledownleftrightnkk12434ocknequivotopfttomwtiexDLRlrHDUduULRlrVHLRhlrboxdLRlrhDUduminusplustimesuLRlrvHLRhlrprimerevevbarscremiimeolbhsubulletmpEeqcacutepandbrcupcapupdotsretoncapsronedilircupssmdotedilmptyvnterdotfrhcyeckmarkiirEceqlearrowleftrightdRSastcircdashefnintmidscirlubsuitoloneqmmatpfnlementxesngdotintpfrodysrrarrossscrubepetdotudarrlreprsclarrppbrcapcapupdotorsrarrmlyeqprecsuccveewedgerenvearrowleftrightveewedwconintintylctydArrHaraggerlethrrshvbkarowlaccaronydaggerrrotseqegltamptyvfishtrharlriamondsuitsegammasinvideontimesonxjcylcornropollarpfteqdotminusplussquareublebarwedgewnarrowdownarrowsharpoonleftrightrbkarowcornropscryoltroktdotrifuarrharwanglezcyigrarreDDototacutestercaronircolonydotefDotrgravesdotlinterslsdotmacrptysetvsp134ngspogonpfparsllussilonvqcircolonsimlantgtrlessualsestivDDvparslrDotarrscrdotimtahumlroxclistpectationonentialefallingdotseqcyemalefiligligligriligjliglatligtnsnofopfrallkvpartintrac123456823534584556878slownscrgElacutemmadpbrevecircydotelqqslantsccdotollesfrggimeljcylEajnEapproxeqqsimopfravescrimeltccirdotlParquestrapproxrrdoteqlessqlesslesssimvertneqqnEhArrairsplfmiltrdcyrcirwbarcirceartsuitlliprconfrksearowwarowoarrmthtokleftarrowrightarrowpfrbarscrlashtrokybullpheniacutecircyecyxclffrgraveiiintntnfinotajligmacrgelinepartthofpedncarefintieodottcalegersrcallarhkprodocygonpftaprodquestscrinEdotsvvtildeukcymljcircyfrmathopfscrercyukcykappavcedilyfrgreenhcyjcyopfscrlAarrrrtailBarrEgHaracuteemptyvgranmbdangdlepquorrbfsfshklpplsimtltailesbarrbrkracekkeslducaronedililubydcaquorrdharusharsheftarrowtailharpoondownupleftarrowsrightarrowsharpoonssquigarrowthreetimesgqqslantsccdotorgessapproxdoteqgtrqgtrgtrsimfishtloorrgEhardulblkjcylarrcornerhardtrimidotoustachenEapproxeqqsimoangrrbrkngleftarrowrightarrowmapstorightarrowoparrowleftrightparflustimeswastbarzengefparltrarrcornerhardmtrisaquocrhimegqbuortroktccirdothreeimeslarrquestrPariefurdsharuharvertneqqnEmDDotacrletesepstodownleftuprkercommaydasheasuredanglefrhoicrodastcirdotnusbdulcpdrnplusodelspfpscrtposultimapmapnGgtvLeftarrowrightarrowltvRightarrowVDashdashablacutengpEidosproxturalsbspumpecapronedilongdotupydasheArrarhkrowdotquivsearimxistsfrgEeqqslantssimtrhArrarrparisdvjcylArrEarrdreftarrowrightarrowqqslantsssimtriemidopftinEdotvabcnivabcparallelsltolintrcueeceqrArrarrcwightarrowtriesccueerhortmidparallelimeqmidparqsubepeubEeseteqqcceqpEeseteqqtglildelgrianglelefteqrightequmerospvDashHarrapdashgetinfinlArretrierArrtriesimwArrarhkrownearoSacutestcircydashblacivotsoldeligfcirrgonravethbarmintlarrcirrossinetmacregaicrondnusopfparerplusrarrderoffmigoforslopevscrlasholtildemesasumlvbarparallelsimltcyercntiodmilptenkfrhivmmatoneitchforkvlanckhkvusacirbcirdouemnsimtwomointintpfundrEapcueecapproxcurlyeqeqnapproxeqqsimsimimesnEapsimodfalarlinesurfptosimurelscriuncspqfrintopfprimescruaternionsintesteqotrAarrrrtailBarrHaraceutedicemptyvngdelequorrapbfscfshklpplsimtlwtailionalsbarrbrkracekkeslducaronedililubydcaldharquorshealinepartsctgfishtloorrhardulovightarrowtailharpoondownupleftarrowsharpoonsrightarrowssquigarrowthreetimesngsingdotseqlarrharmmoustachenmidoangrrbrkparflustimespargtpolintrarrsaquocrhqbuorthreeimesriefltriuluharxsacutebquocEaproncueedilircnEapsimpolintsimydotbeeArrarhkrowctmiswartminusnxtfrownharpchcyyortmidparallelyigmafvmdoteqgElEneplusrarrlarrmallsetminusshpeparslidletesoftcylbarpfpadesuitrqcapsupssubeseteqpesetequareffrarrscretmnmiletarftarfraightepsilonphinsubEdotedotmultnEeplusrarrseteqqneqqimubpccapproxcurlyeqeqnapproxeqqsimsimmngp123EdotsubedothsolublarrmultnEeplusseteqqneqqimubpwArrarhkrownwarzligtargetubrkcaronedilydotelrecfrhere4foretasymvickapproxsimnspkapsimornildemesbardntoeapbotcirforksaprimeradeiangledownlefteqqrighteqdoteminusplussbtimepeziumscryhcytrokwixtoheadleftarrowrightarrowuArrHaracuterrbrcyevecircydarrblacharfishtrgraveharlrblklcornerroptrimacrlogonpfparrowdownarrowharpoonleftrightlussihlonuparrowsrcornerropingtriscrtdotilderifuarrmlwanglevArrBarvDashangrtrepsilonkappanothingphiiroptorhosigmaubsetneqqpsetneqqthetariangleleftrightcydasheebareqlliprbartfrltrinsubpopfproprtriscrubnEepnEezigzagwcircedbargeqierpfropfpreathscrxcapircupdtrifrhArrarrilArrarrmapnisodotpflustimerArrarrscrqcupuplustriveewedgeyacuteycircyenfricyopfscrucymlzacutecaronydoteetrftafrhcyigrarropfscrwjnjC(D%D($(D'%$$ED($'$'$%$'%E$/D'$F%'D(D&#,%%&&$%$)%+%%$E$F$'$&$(#'D&$(%$&4%($(E'%&%($&$)%*$%$%$+)()')($:&5-($'($%*&&&/%%&)%@$'$F$%&&#%%)$&$&$&$(%%%&$(%$$%&%$E$2.&0,.(.(&'%.$F%$&&&(%6)&+*),---&*/1---)-.&)*+,).%*,&,*'('2+,+)1&'1,)2&'&*('($F%'#&D%D($(E&%$$&$ED($)$'%1(2$'%E$)$'((&+$&%%$%D&$(%-#&$E$3)2$F%'%+$&#'D$$'($$($(%&%$$&$E$$$F$./'*,***'*-*($F$$#)$'%$$'$%$.$&%/$&%'$.'(#'$'$&D(D'%$$&$%D($$%&&*%($%&('+%/,($'%E%%$&$($'E%#(%$$E$F$F%'$'#'$&$'$(%$$E$F$F#'D$$(%'%%%+%%$(%'%$$2(',&,-'*'0).+)1&'('-,)'&*(*)(*/&/('/),))/&')-&'('-%1','*'''-'($E$$%+$($/+-'-',+-'-%E%/(-$&%$%'$$#&$%$-%*$E$+$F$&$$#'$($(%'%$$5+-.)+0%5)+%($E$)%1%%%$&,'(&4&*''+H'(&*-(-L-J-'-M-(&O*H&/2F2((%*(***G*M*(&W,K&+.H.-&1'/3F3(&O2(.I4('H,(().H.-.H(I.(&(+(+,+(&.$FD($$#(D(D'%$$($ED($'%&%($F$6,($$$FE'D(&&D&$)('+&'.#+$%$E$%$$$+$/%%$$%)+(+-+(%&%(&*-%$F%$C'$E$&$F#(D%$(%%%%'%$(%'%$$$%/+-*0$%$%$3)'-&-,(*(0*.,)2&(((&+(+))*0&0((/*,*)0&().&(($&%-$-$&%$$-#)%%$($($$%'%'%&%$$E$0(,(-(*$'$-$F$&%')/))/(+)1()($F$&$%&&)(%)+(+-+(&(%$%$&(+(&&C($'$'%%$%%$$(%'%$$E$+&%%K&)$'(((,(($F$+$F%'C)%%''$'&&D'%$$($ED($'$*)',&(.%&('$'%E$)*&*,%,%.%&((%(%,%/(-%%'&$'$F$(D&#($&$%$'($$%%'&$'*+'+,+(&-$E$F$F$(#($'$E$F$F#F$$$F$F#'$&$&D($'%$$E$F$F$&#'$($(%$$&$0%%$%$&$FC)$($$%D%$E&E&%$D'$$%DD($)&%%&$'&%E$$%&&&$&(&$%$&$&%&&)%*$*$*$*$*$*$*$&%(%*$&&'$&'$'%E$$%$%'%$%%%%%')%D'$F%$%&(%D(D&$*%&#'$*'*'('&*%%'&&)%$&''$'%$$'$()$%(%&%'%%&$&'$E$('&'%&''''(&('&&/.%&(&&&($($.()(+0'0'0(&%%&'$&%%&$E&G%%$F%$&&%'%&'$'$'$&$'$'$'$'$&%'$'$'$&$'$'$'$'$'$'$&&&%'$'$'$&$'$'$'$'$&(&'&(&%'$'$'$&$'$'$'$'$'$'$$($'E'$F%&%%'$%%'$''$&'%%%'$'$($#)%$&&&(&&'%&&&D%&&%$'&&E'%&%&(%$&D'%(E%'($E$&%&('%$$%&$&$'%'..()%*$*&*'*'&$&(&&&'$'(&$'($)$%&($&$'%'))&%%'&&&%E&&F$'%$'%&$F%%'$&$'$$'$))$%&&%%')$%$&(&&'%&&&%&D%')$&+*'(&((F&&.-(%&%&$*%&$(#'$&$(%'%%%%'$$)%&$(%$$$%(&%%(D%%&%($(%D$''$$&'&*''$%$%(%&%$F&)*&&$&$(&&$(%E%$&%(&&(&'&)%/%*'-'..($*%'&&$F&$%%%'$'%%'$$'%&$)$&%)#(%%D(%'$(%%G$%'%$$&$$$'%D$$E'%$&&$$%)%$%$&&$'%&(&($%%'%($$%%%$'%E$&'%%&%%'&'$$(&'%&&**'%'&&&%(%%)$'%&$&%&%%$%E$D&%%$&%&%,&,#0$%$($(%&&&%D$'$G$&%&%&$&$F%'&$'$$*D(($H$($($($'%($G%($($'%'%($'%&%%&$F#%%$$(%&($%$$($'%$$&$$%$%$&$&(%$&%&&)$*$&D'%$E$$%$$'$&$$%$%$%$$%%%''%$&$'$%&$F$'$&%%'$'$D$%%&%%&%'%(%*'%&&&)((&'&&$K%E#'$(%%%'%'&$'&'$$&$'$()&%'%'$E$*&($'%'%.'-%E%'$F%'%'$(%'C)$$E&%$$&E&$%%DD($$%'&%%'%&$'$'&%''''&%%%%&$$%'%&(&%'%$&&&(''&(&'$&%&%E%%$'D($F%%'$'&'$($'$$$%'$'E%#(%$$E$'$F$F%'$'#(($$(%$$E$($&$&$F$F#(%%%'$'$$%$$&$(%)%'%'%%'$'%%$E&%%'$(%'%'%'%'%'&'%%$&&&$'D$'%&%'($&%'&)$$(%'&%%%%$$&%&($%(&(%%$$%*,''..%'-'-1$,+,-'-%$%$&$&(%$&%&&)$*$&D'%&*'&'()''&'&$(%'%D$$%$$''$($%&$&$$%&%)%'%&$(%')'$%%%''%$&$'$%&$'&%%&%.+-')'-%.,(%&&D&&%(%'&&%$&'&$$&'%$'%)%&($%$%&$(%E%$%%'$'$%%&%($%'D$%%&%%&%'%'%'%(%'&$'$'$$*&'$K%E#(D&%%&$'&%$&&)')')%%'$(%$$'$/$E$%D'%$&&&&F&%&($($)$$&%%$($(%E$$$F%'$$%)%&#F%D&D$,(-%D%D&D$-$(%'$'%'%E%$&D&E&%&'%&(%*$D&%F(D$&&&%'%&(F%%%$$'$$%&%''$(%%F%'%'&E%')$$E$E%$&$'D'H&D%&%$&$$'%&%&$$%$&$%$$&$'%D%&%%%$&*(-&$'D'H&D'$%&%$&%($$&$FE$&%(D(F(%)$)$&%(%)$)$$&'('E'D%(%$&&&D'$(E$'%&(D(D%,%&($$%&&&D&D%*)+%%'$($%&%&%((%%%'D'$'F*%,D&%(E&$'D'$'F*%,D$&E'%%%.0%,(1%$$%$&&&%$(%'%E%'%E&D%(%'&D&D'F%'&G%F$'%''$(%%'#%D(%%$&G$%$$'%'%%%%%'$'$'%D$&E'%$$'%$$&$'%&&'%&%$$'%&%(&$&&$F$&%&%&$$%&%$&%(%F$F$%'%%%(%$$&E'%%D(&&)%D&$'#&F$''&&'$&$$%$(&&&&&$&'$E$%&$%'%&$$%*%$$()$'%%%'''$'&'%($'$G%'&'&$$$*%EE&$$%$%%%&%$&$')'*'%'*(&(&'&%&($%%&%&&%%&(''''&$'%%&%'$F%$$(#F$&$F$($F$-'&%&(%E%#(%%%'$'$&$F&&%&%)%%'$'$'%E&%%'%'$(%'$'%'%'%'%'&'%'$%'&%('$'%&%'($&%'&)$$(%'&%%%%$$&%(%&($%%$&'&'''$%%E$$(%'%D$''$($%$&$$,-'(./%(-,+(.(-(-%%%-$'%&%$$()'$'$'&%%&%&&D&&%($&'%%)$'$(%E%$%%&%($$(%'%%'$'$''$)$$#)$'$$%$%%&&%&%$&&%&%%&%&&%)%&%$$&'$'$$'%''$(%E%%%%'%)'$%%$E&&$'%'&$%)(+E$$'($($%$&&&$'$&$'$&$'$&%&'&'$'$/&&%)%%&%%$&$'D$(%$&$'%%E$()&&$$'(D&%(D%&($(&+%'$($(&+%%$&&($&$$'$F%'%'%'$&'$%0+&&%$%&$&&&$'&&'&%'$&'&'&&)%+$)&,$'%'%($%%')'*'%'*(&(&'&%$%%%$F$F$F$&$&&'&&$'&&'(%&'&'&%'$&'&&)%+$)&,$'%'%($$'%''$(%%'D'#)%$$&$(%'%$$&$($E$(('&%(&($%,(&&&%&&&E&$'E&($)%($%%$&%$&&&&&D'&%%$($'%)+'+'/%+$+(0%&&&$&(&'&%&'%)$F&$%&%'$'%1*-#'$&D(%%$'&&D'%$$'%'%&$(%DD($''$%&$()%&&%&$'E$$'%E$)%,%.,(%&%%'$'&%+$()%&&%&%&$F$'%'%%'$$'E%$)#'$&'$$'$(%+&(&*&&'$'(&$'%&('K/D(J/D&('..($%$'$%&&&%%'%'&$$E$'$G'D$F$'$'$F%G(D&F(D$)#($(&%($%'$E$F$$$$%'$F#'%&%%$'$E$'%&$$$'%&$&$&$'%E&&%'$'%&$F%'$(%&$&$(C)&$$'%$D%$E$&$F$F$&E%#)$(%$$&$(%%$E$&$)$F$F$%%%0@0000H8H40H000047P00P@001000@0B0HP@:H9T8P000LB8d@800@I0<110000QQ8400P10030005940@410020000Q02000@0200000@P0101@8000440400000000808000000000@00000000P`0000000040400@0004<000000000008000030000000000P020T400020@0@00000000000000000000000000P0000000400400000400220080000100000000000000000P000000000000P000000@00402000000000@00000000000000000000040000000000000", "Æ&ÁĂÂА𝔄ÀΑĀ⩓Ą𝔸⁡Å𝒜≔ÃÄ∖⫧⌆Б∵ℬΒ𝔅𝔹˘ℬ≎Ч©Ć⋒ⅅℭČÇĈ∰Ċ¸·ℭΧ⊙⊖⊕⊗∲”’∷⩴≡∯∮ℂ∐∳⨯𝒞⋓≍ⅅ⤑ЂЅЏ‡↡⫤ĎД∇Δ𝔇´˙˝`˜⋄ⅆ𝔻¨⃜≐∯¨⇓⇐⇔⫤⟸⟺⟹⇒⊨⇑⇕∥↓⤓⇵̑⥐⥞↽⥖⥟⇁⥗⊤↧⇓𝒟ĐŊÐÉĚÊЭĖ𝔈È∈Ē◻▫Ę𝔼Ε⩵≂⇌ℰ⩳ΗË∃ⅇФ𝔉◼▪𝔽∀ℱℱЃ>ΓϜĞĢĜГĠ𝔊⋙𝔾≥⋛≧⪢≷⩾≳𝒢≫Ъˇ^Ĥℌℋℍ─ℋĦ≎≏ЕĲЁÍÎИİℑÌℑĪⅈ⇒∬∫⋂⁣⁢Į𝕀ΙℐĨІÏĴЙ𝔍𝕁𝒥ЈЄХЌΚĶК𝔎𝕂𝒦Љ<ĹΛ⟪ℒ↞ĽĻЛ⟨←⇤⇆⌈⟦⥡⇃⥙⌊↔⥎⊣↤⥚⊲⧏⊴⥑⥠↿⥘↼⥒⇐⇔⋚≦≶⪡⩽≲𝔏⋘⇚Ŀ⟵⟷⟶⟸⟺⟹𝕃↙↘ℒ↰Ł≪⤅М ℳ𝔐∓𝕄ℳΜЊŃŇŅН​​​​≫≪\n𝔑⁠\xA0ℕ⫬≢≭∦∉≠≂̸∄≯≱≧̸≫̸≹⩾̸≵≎̸≏̸⋪⧏̸⋬≮≰≸≪̸⩽̸≴⪢̸⪡̸⊀⪯̸⋠∌⋫⧐̸⋭⊏̸⋢⊐̸⋣⊂⃒⊈⊁⪰̸⋡≿̸⊃⃒⊉≁≄≇≉∤𝒩ÑΝŒÓÔОŐ𝔒ÒŌΩΟ𝕆“‘⩔𝒪ØÕ⨷Ö‾⏞⎴⏜∂П𝔓ΦΠ±ℌℙ⪻≺⪯≼≾″∏∷∝𝒫Ψ\"𝔔ℚ𝒬⤐®Ŕ⟫↠⤖ŘŖРℜ∋⇋⥯ℜΡ⟩→⇥⇄⌉⟧⥝⇂⥕⌋⊢↦⥛⊳⧐⊵⥏⥜↾⥔⇀⥓⇒ℝ⥰⇛ℛ↱⧴ЩШЬŚ⪼ŠŞŜС𝔖↓←→↑Σ∘𝕊√□⊓⊏⊑⊐⊒⊔𝒮⋆⋐⋐⊆≻⪰≽≿∋∑⋑⊃⊇⋑Þ™ЋЦ	ΤŤŢТ𝔗∴Θ   ∼≃≅≈𝕋⃛𝒯ŦÚ↟⥉ЎŬÛУŰ𝔘ÙŪ_⏟⎵⏝⋃⊎Ų𝕌↑⤒⇅↕⥮⊥↥⇑⇕↖↗ϒΥŮ𝒰ŨÜ⊫⫫В⊩⫦⋁‖‖∣|❘≀ 𝔙𝕍𝒱⊪Ŵ⋀𝔚𝕎𝒲𝔛Ξ𝕏𝒳ЯЇЮÝŶЫ𝔜𝕐𝒴ŸЖŹŽЗŻ​Ζℨℤ𝒵áă∾∾̳∿â´аæ⁡𝔞àℵℵαā⨿&∧⩕⩜⩘⩚∠⦤∠∡⦨⦩⦪⦫⦬⦭⦮⦯∟⊾⦝∢Å⍼ą𝕒≈⩰⩯≊≋'≈≊å𝒶*≈≍ãä∳⨑⫭≌϶‵∽⋍⊽⌅⌅⎵⎶≌б„∵∵⦰϶ℬβℶ≬𝔟⋂◯⋃⨀⨁⨂⨆★▽△⨄⋁⋀⤍⧫▪▴▾◂▸␣▒░▓█=⃥≡⃥⌐𝕓⊥⊥⋈╗╔╖╓═╦╩╤╧╝╚╜╙║╬╣╠╫╢╟⧉╕╒┐┌─╥╨┬┴⊟⊞⊠╛╘┘└│╪╡╞┼┤├‵˘¦𝒷⁏∽⋍\\⧅⟈••≎⪮≏≏ć∩⩄⩉⩋⩇⩀∩︀⁁ˇ⩍čçĉ⩌⩐ċ¸⦲¢·𝔠ч✓✓χ○⧃ˆ≗↺↻®Ⓢ⊛⊚⊝≗⨐⫯⧂♣♣:≔≔,@∁∘∁ℂ≅⩭∮𝕔∐©℗↵✗𝒸⫏⫑⫐⫒⋯⤸⤵⋞⋟↶⤽∪⩈⩆⩊⊍⩅∪︀↷⤼⋞⋟⋎⋏¤↶↷⋎⋏∲∱⌭⇓⥥†ℸ↓‐⊣⤏˝ďдⅆ‡⇊⩷°δ⦱⥿𝔡⇃⇂⋄⋄♦♦¨ϝ⋲÷÷⋇⋇ђ⌞⌍$𝕕˙≐≑∸∔⊡⌆↓⇊⇃⇂⤐⌟⌌𝒹ѕ⧶đ⋱▿▾⇵⥯⦦џ⟿⩷≑é⩮ě≖ê≕эėⅇ≒𝔢⪚è⪖⪘⪙⏧ℓ⪕⪗ē∅∅∅   ŋ ę𝕖⋕⧣⩱εεϵ≖≕≂⪖⪕=≟≡⩸⧥≓⥱ℯ≐≂ηðë€!∃ℰⅇ≒ф♀ﬃﬀﬄ𝔣ﬁfj♭ﬂ▱ƒ𝕗∀⋔⫙⨍½⅓¼⅕⅙⅛⅔⅖¾⅗⅜⅘⅚⅝⅞⁄⌢𝒻≧⪌ǵγϝ⪆ğĝгġ≥⋛≥≧⩾⩾⪩⪀⪂⪄⋛︀⪔𝔤≫⋙ℷѓ≷⪒⪥⪤≩⪊⪊⪈⪈≩⋧𝕘`ℊ≳⪎⪐>⪧⩺⋗⦕⩼⪆⥸⋗⋛⪌≷≳≩︀≩︀⇔ ½ℋъ↔⥈↭ℏĥ♥♥…⊹𝔥⤥⤦⇿∻↩↪𝕙―𝒽ℏħ⁃‐í⁣îие¡⇔𝔦ìⅈ⨌∭⧜℩ĳīℑℐℑı⊷Ƶ∈℅∞⧝ı∫⊺ℤ⊺⨗⨼ёį𝕚ι⨼¿𝒾∈⋹⋵⋴⋳∈⁢ĩіïĵй𝔧ȷ𝕛𝒿јєκϰķк𝔨ĸхќ𝕜𝓀⇚⇐⤛⤎≦⪋⥢ĺ⦴ℒλ⟨⦑⟨⪅«←⇤⤟⤝↩↫⤹⥳↢⪫⤙⪭⪭︀⤌❲{[⦋⦏⦍ľļ⌈{л⤶“„⥧⥋↲≤←↢↽↼⇇↔⇆⇋↭⋋⋚≤≦⩽⩽⪨⩿⪁⪃⋚︀⪓⪅⋖⋚⪋≶≲⥼⌊𝔩≶⪑↽↼⥪▄љ≪⇇⌞⥫◺ŀ⎰⎰≨⪉⪉⪇⪇≨⋦⟬⇽⟦⟵⟷⟼⟶↫↬⦅𝕝⨭⨴∗_◊◊⧫(⦓⇆⌟⇋⥭‎⊿‹𝓁↰≲⪍⪏[‘‚ł<⪦⩹⋖⋋⋉⥶⩻⦖◃⊴◂⥊⥦≨︀≨︀∺¯♂✠✠↦↦↧↤↥▮⨩м—∡𝔪℧µ∣*⫰·−⊟∸⨪⫛…∓⊧𝕞∓𝓂∾μ⊸⊸⋙̸≫⃒≫̸⇍⇎⋘̸≪⃒≪̸⇏⊯⊮∇ń∠⃒≉⩰̸≋̸ŉ≉♮♮ℕ\xA0≎̸≏̸⩃ňņ≇⩭̸⩂н–≠⇗⤤↗↗≐̸≢⤨≂̸∄∄𝔫≧̸≱≱≧̸⩾̸⩾̸≵≯≯⇎↮⫲∋⋼⋺∋њ⇍≦̸↚‥≰↚↮≰≦̸⩽̸⩽̸≮≴≮⋪⋬∤𝕟¬∉⋹̸⋵̸∉⋷⋶∌∌⋾⋽∦∦⫽⃥∂̸⨔⊀⋠⪯̸⊀⪯̸⇏↛⤳̸↝̸↛⋫⋭⊁⋡⪰̸𝓃∤∦≁≄≄∤∦⋢⋣⊄⫅̸⊈⊂⃒⊈⫅̸⊁⪰̸⊅⫆̸⊉⊃⃒⊉⫆̸≹ñ≸⋪⋬⋫⋭ν#№ ⊭⤄≍⃒⊬≥⃒>⃒⧞⤂≤⃒<⃒⊴⃒⤃⊵⃒∼⃒⇖⤣↖↖⤧Ⓢó⊛⊚ôо⊝ő⨸⊙⦼œ⦿𝔬˛ò⧁⦵Ω∮↺⦾⦻‾⧀ōωο⦶⊖𝕠⦷⦹⊕∨↻⩝ℴℴªº⊶⩖⩗⩛ℴø⊘õ⊗⨶ö⌽∥¶∥⫳⫽∂п%.‰⊥‱𝔭φϕℳ☎π⋔ϖℏℎℏ+⨣⊞⨢∔⨥⩲±⨦⨧±⨕𝕡£≺⪳⪷≼⪯≺⪷≼⪯⪹⪵⋨≾′ℙ⪵⪹⋨∏⌮⌒⌓∝∝≾⊰𝓅ψ 𝔮⨌𝕢⁗𝓆ℍ⨖?≟\"⇛⇒⤜⤏⥤∽̱ŕ√⦳⟩⦒⦥⟩»→⥵⇥⤠⤳⤞↪↬⥅⥴↣↝⤚∶ℚ⤍❳}]⦌⦎⦐řŗ⌉}р⤷⥩””↳ℜℛℜℝ▭®⥽⌋𝔯⇁⇀⥬ρϱ→↣⇁⇀⇄⇌⇉↝⋌˚≓⇄⇌‏⎱⎱⫮⟭⇾⟧⦆𝕣⨮⨵)⦔⨒⇉›𝓇↱]’’⋌⋊▹⊵▸⧎⥨℞ś‚≻⪴⪸š≽⪰şŝ⪶⪺⋩⨓≿с⋅⊡⩦⇘⤥↘↘§;⤩∖∖✶𝔰⌢♯щш∣∥­σςς∼⩪≃≃⪞⪠⪝⪟≆⨤⥲←∖⨳⧤∣⌣⪪⪬⪬︀ь/⧄⌿𝕤♠♠∥⊓⊓︀⊔⊔︀⊏⊑⊏⊑⊐⊒⊐⊒□□▪▪→𝓈∖⌣⋆☆★ϵϕ¯⊂⫅⪽⊆⫃⫁⫋⊊⪿⥹⊂⊆⫅⊊⫋⫇⫕⫓≻⪸≽⪰⪺⪶⋩≿∑♪⊃¹²³⫆⪾⫘⊇⫄⟉⫗⥻⫂⫌⊋⫀⊃⊇⫆⊋⫌⫈⫔⫖⇙⤦↙↙⤪ß⌖τ⎴ťţт⃛⌕𝔱∴∴θϑϑ≈∼ ≈∼þ˜×⊠⨱⨰∭⤨⊤⌶⫱𝕥⫚⤩‴™▵▿◃⊴≜▹⊵◬≜⨺⨹⧍⨻⏢𝓉цћŧ≬↞↠⇑⥣ú↑ўŭûу⇅ű⥮⥾𝔲ù↿↾▀⌜⌜⌏◸ū¨ų𝕦↑↕↿↾⊎υϒυ⇈⌝⌝⌎ů◹𝓊⋰ũ▵▴⇈ü⦧⇕⫨⫩⊨⦜ϵϰ∅ϕϖ∝↕ϱς⊊︀⫋︀⊋︀⫌︀ϑ⊲⊳в⊢∨⊻≚⋮||𝔳⊲⊂⃒⊃⃒𝕧∝⊳𝓋⫋︀⊊︀⫌︀⊋︀⦚ŵ⩟∧≙℘𝔴𝕨℘≀≀𝓌⋂◯⋃▽𝔵⟺⟷ξ⟸⟵⟼⋻⨀𝕩⨁⨂⟹⟶𝓍⨆⨄△⋁⋀ýяŷы¥𝔶ї𝕪𝓎юÿźžзżℨζ𝔷ж⇝𝕫𝓏‍‌"];
		/** Multiplier deriving the first candidate bucket from a key. */
		const BUCKET_HASH_1 = 2654435761;
		/** Multiplier deriving the second candidate bucket from a key. */
		const BUCKET_HASH_2 = 2246822507;
		/** Size of the (c0,c1) class table (10-bit index). */
		const PAIR_TABLE_SIZE = 1024;
		/**
		* Map an alphanumeric char code to 6 bits (1..62); 0 = not alphanumeric.
		* Used for the key's last-character field.
		*/
		const CHAR_REMAP = (() => {
			const remap = /* @__PURE__ */ new Uint8Array(128);
			for (let code = 48; code <= 57; code++) remap[code] = code - 47;
			for (let code = 65; code <= 90; code++) remap[code] = code - 54;
			for (let code = 97; code <= 122; code++) remap[code] = code - 60;
			return remap;
		})();
		/**
		* The exact 32-bit key for a name occurring at `nameStart` with `length`
		* chars. Covers the first two and last two characters plus the length;
		* middle characters are verified separately against the names blob.
		*
		* The hot decoder inlines this computation; tests assert both stay in sync
		* by looking every entity up through the public API.
		* @param text Text containing the name.
		* @param nameStart Index of the name's first character.
		* @param length Length of the name.
		*/
		function exactKey(text, nameStart, length) {
			return text.charCodeAt(nameStart) << 25 | text.charCodeAt(nameStart + 1) << 18 | text.charCodeAt(nameStart + length - 2) << 11 | CHAR_REMAP[text.charCodeAt(nameStart + length - 1)] << 5 | length;
		}
		/**
		* The 10-bit (c0,c1) class index used by the probe front end. The function
		* was chosen by exhaustive search over load-free mixers for minimal
		* candidate-set collisions on the real entity set.
		* @param c0 First char code of the candidate name.
		* @param c1 Second char code.
		*/
		function pairIndex(c0, c1) {
			return (c0 * 3 << 3 ^ c1) & PAIR_TABLE_SIZE - 1;
		}
		/**
		* First candidate bucket for a key in a table of `buckets` buckets.
		* @param key Exact key.
		* @param buckets Bucket count.
		*/
		function bucketOne(key, buckets) {
			return (Math.imul(key, BUCKET_HASH_1) >>> 16) * buckets >>> 16;
		}
		/**
		* Second candidate bucket for a key.
		* @param key Exact key.
		* @param buckets Bucket count.
		*/
		function bucketTwo(key, buckets) {
			return (Math.imul(key, BUCKET_HASH_2) >>> 16) * buckets >>> 16;
		}
		/**
		* Build the lookup structures from a serialized dataset.
		* @param packed Serialized decode data, see `decode-data-format.ts`.
		*/
		function initDecodeData(packed) {
			const [data, values] = packed;
			const nameCount = data.charCodeAt(0) - 48 << 6 | data.charCodeAt(1) - 48;
			const suffixesLength = data.charCodeAt(2) - 48 << 6 | data.charCodeAt(3) - 48;
			const buckets = data.charCodeAt(4) - 48 << 6 | data.charCodeAt(5) - 48;
			const metaStart = 6 + suffixesLength;
			const choicesStart = metaStart + 2 * nameCount;
			const slotCount = 2 * buckets;
			const keys = new Int32Array(slotCount);
			const slotMidOff = new Uint16Array(slotCount);
			const slotValue = new Uint16Array(slotCount);
			const lengthBits = new Uint32Array(PAIR_TABLE_SIZE);
			const middleOffsets = /* @__PURE__ */ new Map();
			const middles = [];
			let name = "";
			let suffixOffset = 6;
			let valueOffset = 0;
			for (let index = 0; index < nameCount; index++) {
				const meta0 = data.charCodeAt(metaStart + 2 * index) - 35;
				const meta1 = data.charCodeAt(metaStart + 2 * index + 1) - 35;
				const prefixLength = meta0 & 31;
				const length = prefixLength + (meta1 & 31);
				const valueLength = (meta1 >> 5) + 1;
				name = name.slice(0, prefixLength) + data.slice(suffixOffset, suffixOffset + length - prefixLength);
				suffixOffset += length - prefixLength;
				const key = exactKey(name, 0, length);
				let slot = 2 * ((data.charCodeAt(choicesStart + Math.floor(index / 6)) - 48 & 1 << index % 6) === 0 ? bucketOne : bucketTwo)(key, buckets);
				if (keys[slot] !== 0) slot += 1;
				keys[slot] = key;
				if (length > 4) {
					const middle = name.slice(2, length - 2);
					const existing = middleOffsets.get(middle);
					if (existing === void 0) {
						middleOffsets.set(middle, middles.length);
						slotMidOff[slot] = middles.length;
						for (let middleIndex = 0; middleIndex < middle.length; middleIndex += 2) middles.push(middle.charCodeAt(middleIndex) | middle.charCodeAt(middleIndex + 1) << 16);
					} else slotMidOff[slot] = existing;
				}
				const pair = pairIndex(name.charCodeAt(0), name.charCodeAt(1));
				lengthBits[pair] |= length <= 16 ? 1 << length - 2 : 32768;
				if ((meta0 & 32) !== 0) lengthBits[pair] |= 1 << length - 2 + 16;
				slotValue[slot] = valueOffset << 2 | valueLength - 1 | (meta0 & 32) >> 4;
				valueOffset += valueLength;
			}
			return {
				keys,
				buckets,
				slotMidOff,
				slotValue,
				values,
				lengthBits,
				middles: new Uint32Array(middles)
			};
		}
		//#endregion
		//#region node_modules/.pnpm/entities@9.0.0/node_modules/entities/dist/decode.js
		const CHAR_NUM = 35;
		const CHAR_SEMI = 59;
		const CHAR_EQUALS = 61;
		const CHAR_ZERO = 48;
		const CHAR_LOWER_A = 97;
		const CHAR_LOWER_X = 120;
		const CHAR_UPPER_A = 65;
		/** Bit that needs to be set to convert an upper case ASCII character to lower case */
		const TO_LOWER_BIT = 32;
		/**
		* Unsigned subtraction trick: (code - lo) >>> 0 wraps negatives to large
		* values, so a single `<=` covers the entire [lo..hi] range check.
		* @param code Code point to check.
		*/
		function isNumber(code) {
			return code - CHAR_ZERO >>> 0 <= 9;
		}
		function isAlphaNumeric(code) {
			return isNumber(code) || (code | TO_LOWER_BIT) - CHAR_LOWER_A >>> 0 <= 25;
		}
		/**
		* Checks if the given character is a valid end character for an entity in an attribute.
		*
		* Attribute values that aren't terminated properly aren't parsed, and shouldn't lead to a parser error.
		* See the example in https://html.spec.whatwg.org/multipage/parsing.html#named-character-reference-state
		* @param code Code point to check.
		*/
		function isEntityInAttributeInvalidEnd(code) {
			return code === CHAR_EQUALS || isAlphaNumeric(code);
		}
		/**
		* Decoding mode for named entities.
		*/
		var DecodingMode;
		(function(DecodingMode) {
			/** Entities in text nodes that can end with any character. */
			DecodingMode[DecodingMode["Legacy"] = 0] = "Legacy";
			/** Only allow entities terminated with a semicolon. */
			DecodingMode[DecodingMode["Strict"] = 1] = "Strict";
			/** Entities in attributes have limitations on ending characters. */
			DecodingMode[DecodingMode["Attribute"] = 2] = "Attribute";
		})(DecodingMode || (DecodingMode = {}));
		/** Decode data for HTML entities. */
		const htmlDecode = /* #__PURE__ */ initDecodeData(htmlDecodeData);
		const htmlKeys = /* #__PURE__ */ (() => htmlDecode.keys)();
		const htmlBuckets = /* #__PURE__ */ (() => htmlDecode.buckets)();
		const htmlSlotMidOff = /* #__PURE__ */ (() => htmlDecode.slotMidOff)();
		const htmlLengthBits = /* #__PURE__ */ (() => htmlDecode.lengthBits)();
		const htmlMiddles = /* #__PURE__ */ (() => htmlDecode.middles)();
		/** Hoisted for the specialized HTML cores; see `emitHtmlValue`. */
		const htmlSlotValue = /* #__PURE__ */ (() => htmlDecode.slotValue)();
		const htmlValues = /* #__PURE__ */ (() => htmlDecode.values)();
		/**
		* Find the slot matching `text[start..start+length)`, or -1. A match proves
		* every character of the span (exact key + middle comparison).
		* @param text Input text.
		* @param start Start of the span in `text`.
		* @param length Length of the span.
		*/
		function findSlotHtml(text, start, length) {
			const c0 = text.charCodeAt(start);
			const c1 = text.charCodeAt(start + 1);
			const c2 = text.charCodeAt(start + length - 2);
			const c3 = text.charCodeAt(start + length - 1);
			if ((c0 | c1 | c2 | c3) > 127) return -1;
			const key = c0 << 25 | c1 << 18 | c2 << 11 | CHAR_REMAP[c3] << 5 | length;
			let slot = 2 * ((Math.imul(key, BUCKET_HASH_1) >>> 16) * htmlBuckets >>> 16);
			for (let attempt = 0;; attempt++) {
				if (htmlKeys[slot] === key && (length <= 4 || isMidMatchHtml(slot, text, start, length))) return slot;
				if (htmlKeys[slot + 1] === key && (length <= 4 || isMidMatchHtml(slot + 1, text, start, length))) return slot + 1;
				if (attempt === 1) return -1;
				slot = 2 * ((Math.imul(key, BUCKET_HASH_2) >>> 16) * htmlBuckets >>> 16);
			}
		}
		/**
		* Compare the middle characters (positions 2..length-3) of the candidate at
		* `slot` against the input. The key already proves the outer characters and
		* the length. Names of length at most four are accepted by the caller.
		* @param slot Slot of the candidate.
		* @param text Input text.
		* @param start Start of the span in `text`.
		* @param length Length of the span.
		*/
		function isMidMatchHtml(slot, text, start, length) {
			let wordIndex = htmlSlotMidOff[slot];
			let index = start + 2;
			const end = start + length - 2;
			while (index + 1 < end) {
				if ((text.charCodeAt(index) | text.charCodeAt(index + 1) << 16) !== htmlMiddles[wordIndex++]) return false;
				index += 2;
			}
			return index === end || text.charCodeAt(index) === (htmlMiddles[wordIndex] & 65535);
		}
		/** ASCII digit values; 0xff marks characters outside the hexadecimal range. */
		const numericDigits = /* #__PURE__ */ (() => {
			const digits = (/* @__PURE__ */ new Uint8Array(128)).fill(255);
			for (let digit = 0; digit < 10; digit++) digits[CHAR_ZERO + digit] = digit;
			for (let digit = 0; digit < 6; digit++) {
				digits[CHAR_UPPER_A + digit] = digit + 10;
				digits[CHAR_LOWER_A + digit] = digit + 10;
			}
			return digits;
		})();
		/**
		* Find the longest legacy (semicolon-less) match for the name starting at
		* `start`, using the per-class legacy length bits. Returns
		* `slot << 3 | matchLength`, or -1 if there is no match. Only called after
		* the exact probes failed (the miss path).
		* @param input Input text.
		* @param start Start of the name.
		* @param maxLength Number of available run characters.
		*/
		function findLegacySlot(input, start, maxLength) {
			let legacy = htmlLengthBits[pairIndex(input.charCodeAt(start), input.charCodeAt(start + 1))] >>> 16 & 31;
			while (legacy !== 0) {
				const top = 31 - Math.clz32(legacy);
				legacy ^= 1 << top;
				if (top + 2 > maxLength) continue;
				const slot = findSlotHtml(input, start, top + 2);
				if (slot >= 0 && (htmlSlotValue[slot] & 2) !== 0) return slot << 3 | top + 2;
			}
			return -1;
		}
		/**
		* Match a class containing long names without probing all its shorter lengths.
		* The 32-character window bounds the scan even for invalid or unterminated runs.
		* Returns `(slot << 6) | consumed`, excluding the `&`, or -1 on a miss.
		* @param input Input containing the candidate name.
		* @param start Start of the name.
		* @param mode Decoding mode, including the rules for legacy matches.
		*/
		function findLongClassMatch(input, start, mode) {
			const length = input.slice(start, start + 32).indexOf(";");
			if (length - 2 >>> 0 <= 29) {
				const slot = findSlotHtml(input, start, length);
				if (slot >= 0) return slot << 6 | length + 1;
			}
			if (mode !== DecodingMode.Strict) {
				const packed = findLegacySlot(input, start, Math.min(31, input.length - start));
				if (packed >= 0) {
					const length = packed & 7;
					if (mode !== DecodingMode.Attribute || start + length >= input.length || !isEntityInAttributeInvalidEnd(input.charCodeAt(start + length))) return packed >> 3 << 6 | length;
				}
			}
			return -1;
		}
		const STATE_ENTITY_START = 0;
		const STATE_NUMERIC_START = 1;
		const STATE_NUMERIC_DECIMAL = 2;
		const STATE_NUMERIC_HEX = 3;
		const STATE_NAMED_ENTITY = 4;
		/**
		* Token decoder with support of writing partial entities; the shared base
		* of `HtmlEntityDecoder` and `XmlEntityDecoder`. Numeric entities are
		* identical in both document types and are handled here; named entities are
		* left to the subclasses.
		*
		* The decoder is driven by a tokenizer: after a `&`, write the following
		* input (possibly in chunks). `write` returns the number of characters
		* consumed once the entity is decided, or -1 while more input is needed.
		* Rejection may surface later than strictly possible (the decoder buffers
		* until a terminator or the name-length limit), but emitted code points,
		* consumed counts, and final return values are exact.
		*/
		var EntityDecoderBase = class {
			emitCodePoint;
			errors;
			/** The current state of the decoder. */
			state = STATE_ENTITY_START;
			/** Characters that were consumed while parsing an entity. */
			consumed = 1;
			/** Accumulated numeric code point, or a packed partial XML name. */
			result = 0;
			/** The mode in which the decoder is operating. */
			decodeMode = DecodingMode.Strict;
			/** Replacement rules for numeric character references. */
			replaceNumericCodePoint = replaceCodePoint;
			constructor(emitCodePoint, errors) {
				this.emitCodePoint = emitCodePoint;
				this.errors = errors;
			}
			/**
			* Switches between the numeric decimal and hexadecimal states.
			*
			* Equivalent to the `Numeric character reference state` in the HTML spec.
			* @param input The string containing the entity (or a continuation of the entity).
			* @param offset The current offset.
			* @returns The number of characters that were consumed, or -1 if the entity is incomplete.
			*/
			stateNumericStart(input, offset) {
				if (offset >= input.length) return -1;
				if ((input.charCodeAt(offset) | TO_LOWER_BIT) === CHAR_LOWER_X) {
					this.state = STATE_NUMERIC_HEX;
					this.consumed += 1;
					return this.stateNumericHex(input, offset + 1);
				}
				this.state = STATE_NUMERIC_DECIMAL;
				return this.stateNumericDecimal(input, offset);
			}
			/**
			* Parses a hexadecimal numeric entity.
			*
			* Equivalent to the `Hexadecimal character reference state` in the HTML spec.
			* @param input The string containing the entity (or a continuation of the entity).
			* @param offset The current offset.
			* @returns The number of characters that were consumed, or -1 if the entity is incomplete.
			*/
			stateNumericHex(input, offset) {
				const inputLength = input.length;
				let { result, consumed } = this;
				let index = offset;
				while (index < inputLength) {
					const char = input.charCodeAt(index);
					const digit = numericDigits[char];
					if (digit <= 15) result = result * 16 + digit;
					else {
						this.result = result;
						this.consumed = consumed;
						return this.emitNumericEntity(char, 3);
					}
					consumed += 1;
					index += 1;
				}
				this.result = result;
				this.consumed = consumed;
				return -1;
			}
			/**
			* Parses a decimal numeric entity.
			*
			* Equivalent to the `Decimal character reference state` in the HTML spec.
			* @param input The string containing the entity (or a continuation of the entity).
			* @param offset The current offset.
			* @returns The number of characters that were consumed, or -1 if the entity is incomplete.
			*/
			stateNumericDecimal(input, offset) {
				const inputLength = input.length;
				let { result, consumed } = this;
				let index = offset;
				while (index < inputLength) {
					const digit = input.charCodeAt(index) - CHAR_ZERO;
					if (digit >>> 0 > 9) {
						this.result = result;
						this.consumed = consumed;
						return this.emitNumericEntity(digit + CHAR_ZERO, 2);
					}
					result = result * 10 + digit;
					consumed += 1;
					index += 1;
				}
				this.result = result;
				this.consumed = consumed;
				return -1;
			}
			/**
			* Validate and emit a numeric entity.
			*
			* Implements the logic from the `Hexadecimal character reference start
			* state` and `Numeric character reference end state` in the HTML spec.
			* @param lastCp The last code point of the entity. Used to see if the
			*               entity was terminated with a semicolon.
			* @param expectedLength The minimum number of characters that should be
			*                       consumed. Used to validate that at least one digit
			*                       was consumed.
			* @returns The number of characters that were consumed.
			*/
			emitNumericEntity(lastCp, expectedLength) {
				if (this.consumed <= expectedLength) {
					this.errors?.absenceOfDigitsInNumericCharacterReference(this.consumed);
					return 0;
				}
				if (lastCp === CHAR_SEMI) this.consumed += 1;
				else if (this.decodeMode === DecodingMode.Strict) return 0;
				this.emitCodePoint(this.replaceNumericCodePoint(this.result), this.consumed);
				if (this.errors) {
					if (lastCp !== CHAR_SEMI) this.errors.missingSemicolonAfterCharacterReference();
					this.errors.validateNumericCharacterReference(this.result);
				}
				return this.consumed;
			}
			/**
			* Resets the instance to make it reusable.
			* @param decodeMode Entity decoding mode to use.
			*/
			startEntity(decodeMode) {
				this.decodeMode = decodeMode;
				this.state = STATE_ENTITY_START;
				this.result = 0;
				this.consumed = 1;
			}
			/**
			* Write an entity to the decoder. This can be called multiple times with partial entities.
			* If the entity is incomplete, the decoder will return -1.
			* @param input The string containing the entity (or a continuation of the entity).
			* @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
			* @returns The number of characters that were consumed, or -1 if the entity is incomplete.
			*/
			write(input, offset) {
				switch (this.state) {
					case STATE_ENTITY_START:
						if (input.charCodeAt(offset) === CHAR_NUM) {
							this.state = STATE_NUMERIC_START;
							this.consumed += 1;
							return this.stateNumericStart(input, offset + 1);
						}
						this.state = STATE_NAMED_ENTITY;
						return this.stateNamedEntity(input, offset);
					case STATE_NUMERIC_START: return this.stateNumericStart(input, offset);
					case STATE_NUMERIC_DECIMAL: return this.stateNumericDecimal(input, offset);
					case STATE_NUMERIC_HEX: return this.stateNumericHex(input, offset);
					default: return this.stateNamedEntity(input, offset);
				}
			}
			/**
			* Signal to the parser that the end of the input was reached.
			*
			* Remaining data will be emitted and relevant errors will be produced.
			* @returns The number of characters consumed.
			*/
			end() {
				switch (this.state) {
					case STATE_NAMED_ENTITY: return this.endNamedEntity();
					case STATE_NUMERIC_DECIMAL: return this.emitNumericEntity(0, 2);
					case STATE_NUMERIC_HEX: return this.emitNumericEntity(0, 3);
					case STATE_NUMERIC_START:
						this.errors?.absenceOfDigitsInNumericCharacterReference(this.consumed);
						return 0;
					default: return 0;
				}
			}
		};
		/**
		* Streaming decoder for HTML entities.
		*
		* When the entity fits inside the current chunk (the common case), the
		* lookup runs directly on the chunk via the same length-probe scheme as the
		* synchronous decoder; chunk-boundary runs use a reusable character buffer.
		*/
		var HtmlEntityDecoder = class extends EntityDecoderBase {
			/** Total name characters seen for the current named entity. */
			runLength = 0;
			/** Reused for ASCII alphanumerics; the 32nd character rules out an exact match. */
			nameBuffer = /* @__PURE__ */ new Uint8Array(32);
			/**
			* Emit the replacement for a matched slot. Values are at most two
			* UTF-16 code units; like previous versions, each unit is emitted as
			* its own callback (surrogate halves included).
			* @param slot The matched slot.
			*/
			emitSlot(slot) {
				const packed = htmlSlotValue[slot];
				const off = packed >> 2;
				this.emitCodePoint(htmlValues.charCodeAt(off), this.consumed);
				if ((packed & 1) !== 0) this.emitCodePoint(htmlValues.charCodeAt(off + 1), this.consumed);
			}
			startEntity(decodeMode) {
				super.startEntity(decodeMode);
				this.runLength = 0;
			}
			stateNamedEntity(input, offset) {
				const inputLength = input.length;
				if (this.runLength === 0 && offset + 17 <= inputLength) {
					const pair = pairIndex(input.charCodeAt(offset), input.charCodeAt(offset + 1));
					const bits = htmlLengthBits[pair];
					if ((bits & 32768) !== 0 && offset + 32 <= inputLength) {
						const packed = findLongClassMatch(input, offset, this.decodeMode);
						if (packed >= 0) {
							const length = packed & 63;
							this.consumed = length + 1;
							this.emitSlot(packed >> 6);
							if (input.charCodeAt(offset + length - 1) !== CHAR_SEMI) this.errors?.missingSemicolonAfterCharacterReference();
							return this.consumed;
						}
						return 0;
					}
					let probed = bits & 32767;
					while (probed !== 0) {
						const low = probed & -probed;
						probed ^= low;
						const length = 33 - Math.clz32(low);
						if (input.charCodeAt(offset + length) === CHAR_SEMI) {
							const slot = findSlotHtml(input, offset, length);
							if (slot >= 0) {
								this.consumed = length + 2;
								this.emitSlot(slot);
								return this.consumed;
							}
						}
					}
					if ((bits & 32768) === 0) {
						if (this.decodeMode !== DecodingMode.Strict) {
							const packed = findLegacySlot(input, offset, 31);
							if (packed >= 0) {
								const matchLength = packed & 7;
								const next = input.charCodeAt(offset + matchLength);
								if (this.decodeMode === DecodingMode.Attribute && isEntityInAttributeInvalidEnd(next)) return 0;
								this.consumed = matchLength + 1;
								this.emitSlot(packed >> 3);
								this.errors?.missingSemicolonAfterCharacterReference();
								return this.consumed;
							}
						}
						return 0;
					}
				}
				let index = offset;
				let { runLength } = this;
				let terminator = -1;
				const scanEnd = Math.min(inputLength, offset + 32 - runLength);
				while (index < scanEnd) {
					const char = input.charCodeAt(index);
					if (!isAlphaNumeric(char)) {
						terminator = char;
						break;
					}
					this.nameBuffer[runLength++] = char;
					index++;
				}
				if (terminator < 0 && runLength < 32) {
					this.runLength = runLength;
					return -1;
				}
				if (terminator === CHAR_SEMI && runLength - 2 >>> 0 <= 29) {
					const slot = findBufferedHtmlSlot(this.nameBuffer, runLength);
					if (slot >= 0) {
						this.consumed = runLength + 2;
						this.emitSlot(slot);
						return this.consumed;
					}
				}
				if (this.decodeMode !== DecodingMode.Strict && runLength >= 2) {
					const packed = findBufferedLegacySlot(this.nameBuffer, runLength);
					if (packed >= 0) {
						const length = packed & 7;
						const next = length < runLength ? this.nameBuffer[length] : terminator;
						if (this.decodeMode === DecodingMode.Attribute && isEntityInAttributeInvalidEnd(next)) return 0;
						this.consumed = length + 1;
						this.emitSlot(packed >> 3);
						this.errors?.missingSemicolonAfterCharacterReference();
						return this.consumed;
					}
				}
				return 0;
			}
			endNamedEntity() {
				if (this.decodeMode === DecodingMode.Strict || this.runLength < 2) return 0;
				const packed = findBufferedLegacySlot(this.nameBuffer, this.runLength);
				if (packed < 0) return 0;
				if (this.decodeMode === DecodingMode.Attribute && (packed & 7) < this.runLength) return 0;
				this.consumed = (packed & 7) + 1;
				this.emitSlot(packed >> 3);
				this.errors?.missingSemicolonAfterCharacterReference();
				return this.consumed;
			}
		};
		/**
		* Find a buffered name. Its characters were already checked as ASCII
		* alphanumerics while scanning, so no outer-character range check is needed.
		* @param buffer Reusable character buffer.
		* @param length Number of characters to match.
		*/
		function findBufferedHtmlSlot(buffer, length) {
			const key = buffer[0] << 25 | buffer[1] << 18 | buffer[length - 2] << 11 | CHAR_REMAP[buffer[length - 1]] << 5 | length;
			let slot = 2 * ((Math.imul(key, BUCKET_HASH_1) >>> 16) * htmlBuckets >>> 16);
			for (let attempt = 0;; attempt++) {
				if (htmlKeys[slot] === key && (length <= 4 || isBufferedMiddle(slot, buffer, length))) return slot;
				if (htmlKeys[slot + 1] === key && (length <= 4 || isBufferedMiddle(slot + 1, buffer, length))) return slot + 1;
				if (attempt === 1) return -1;
				slot = 2 * ((Math.imul(key, BUCKET_HASH_2) >>> 16) * htmlBuckets >>> 16);
			}
		}
		function isBufferedMiddle(slot, buffer, length) {
			let wordIndex = htmlSlotMidOff[slot];
			let index = 2;
			const end = length - 2;
			while (index + 1 < end) {
				if ((buffer[index] | buffer[index + 1] << 16) !== htmlMiddles[wordIndex++]) return false;
				index += 2;
			}
			return index === end || buffer[index] === (htmlMiddles[wordIndex] & 65535);
		}
		/**
		* Find the longest legacy name in the buffer, packed as `(slot << 3) | length`.
		* @param buffer Reusable character buffer.
		* @param length Number of buffered characters.
		*/
		function findBufferedLegacySlot(buffer, length) {
			let legacy = htmlLengthBits[pairIndex(buffer[0], buffer[1])] >>> 16 & 31;
			while (legacy !== 0) {
				const top = 31 - Math.clz32(legacy);
				legacy ^= 1 << top;
				if (top + 2 > length) continue;
				const slot = findBufferedHtmlSlot(buffer, top + 2);
				if (slot >= 0 && (htmlSlotValue[slot] & 2) !== 0) return slot << 3 | top + 2;
			}
			return -1;
		}
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/common/html.js
		/** All valid namespaces in HTML. */
		var NS$1;
		(function(NS) {
			NS["HTML"] = "http://www.w3.org/1999/xhtml";
			NS["MATHML"] = "http://www.w3.org/1998/Math/MathML";
			NS["SVG"] = "http://www.w3.org/2000/svg";
			NS["XLINK"] = "http://www.w3.org/1999/xlink";
			NS["XML"] = "http://www.w3.org/XML/1998/namespace";
			NS["XMLNS"] = "http://www.w3.org/2000/xmlns/";
		})(NS$1 || (NS$1 = {}));
		var ATTRS;
		(function(ATTRS) {
			ATTRS["TYPE"] = "type";
			ATTRS["ACTION"] = "action";
			ATTRS["ENCODING"] = "encoding";
			ATTRS["PROMPT"] = "prompt";
			ATTRS["NAME"] = "name";
			ATTRS["COLOR"] = "color";
			ATTRS["FACE"] = "face";
			ATTRS["SIZE"] = "size";
		})(ATTRS || (ATTRS = {}));
		/**
		* The mode of the document.
		*
		* @see {@link https://dom.spec.whatwg.org/#concept-document-limited-quirks}
		*/
		var DOCUMENT_MODE;
		(function(DOCUMENT_MODE) {
			DOCUMENT_MODE["NO_QUIRKS"] = "no-quirks";
			DOCUMENT_MODE["QUIRKS"] = "quirks";
			DOCUMENT_MODE["LIMITED_QUIRKS"] = "limited-quirks";
		})(DOCUMENT_MODE || (DOCUMENT_MODE = {}));
		var TAG_NAMES;
		(function(TAG_NAMES) {
			TAG_NAMES["A"] = "a";
			TAG_NAMES["ADDRESS"] = "address";
			TAG_NAMES["ANNOTATION_XML"] = "annotation-xml";
			TAG_NAMES["APPLET"] = "applet";
			TAG_NAMES["AREA"] = "area";
			TAG_NAMES["ARTICLE"] = "article";
			TAG_NAMES["ASIDE"] = "aside";
			TAG_NAMES["B"] = "b";
			TAG_NAMES["BASE"] = "base";
			TAG_NAMES["BASEFONT"] = "basefont";
			TAG_NAMES["BGSOUND"] = "bgsound";
			TAG_NAMES["BIG"] = "big";
			TAG_NAMES["BLOCKQUOTE"] = "blockquote";
			TAG_NAMES["BODY"] = "body";
			TAG_NAMES["BR"] = "br";
			TAG_NAMES["BUTTON"] = "button";
			TAG_NAMES["CAPTION"] = "caption";
			TAG_NAMES["CENTER"] = "center";
			TAG_NAMES["CODE"] = "code";
			TAG_NAMES["COL"] = "col";
			TAG_NAMES["COLGROUP"] = "colgroup";
			TAG_NAMES["DD"] = "dd";
			TAG_NAMES["DESC"] = "desc";
			TAG_NAMES["DETAILS"] = "details";
			TAG_NAMES["DIALOG"] = "dialog";
			TAG_NAMES["DIR"] = "dir";
			TAG_NAMES["DIV"] = "div";
			TAG_NAMES["DL"] = "dl";
			TAG_NAMES["DT"] = "dt";
			TAG_NAMES["EM"] = "em";
			TAG_NAMES["EMBED"] = "embed";
			TAG_NAMES["FIELDSET"] = "fieldset";
			TAG_NAMES["FIGCAPTION"] = "figcaption";
			TAG_NAMES["FIGURE"] = "figure";
			TAG_NAMES["FONT"] = "font";
			TAG_NAMES["FOOTER"] = "footer";
			TAG_NAMES["FOREIGN_OBJECT"] = "foreignObject";
			TAG_NAMES["FORM"] = "form";
			TAG_NAMES["FRAME"] = "frame";
			TAG_NAMES["FRAMESET"] = "frameset";
			TAG_NAMES["H1"] = "h1";
			TAG_NAMES["H2"] = "h2";
			TAG_NAMES["H3"] = "h3";
			TAG_NAMES["H4"] = "h4";
			TAG_NAMES["H5"] = "h5";
			TAG_NAMES["H6"] = "h6";
			TAG_NAMES["HEAD"] = "head";
			TAG_NAMES["HEADER"] = "header";
			TAG_NAMES["HGROUP"] = "hgroup";
			TAG_NAMES["HR"] = "hr";
			TAG_NAMES["HTML"] = "html";
			TAG_NAMES["I"] = "i";
			TAG_NAMES["IMG"] = "img";
			TAG_NAMES["IMAGE"] = "image";
			TAG_NAMES["INPUT"] = "input";
			TAG_NAMES["IFRAME"] = "iframe";
			TAG_NAMES["KEYGEN"] = "keygen";
			TAG_NAMES["LABEL"] = "label";
			TAG_NAMES["LI"] = "li";
			TAG_NAMES["LINK"] = "link";
			TAG_NAMES["LISTING"] = "listing";
			TAG_NAMES["MAIN"] = "main";
			TAG_NAMES["MALIGNMARK"] = "malignmark";
			TAG_NAMES["MARQUEE"] = "marquee";
			TAG_NAMES["MATH"] = "math";
			TAG_NAMES["MENU"] = "menu";
			TAG_NAMES["META"] = "meta";
			TAG_NAMES["MGLYPH"] = "mglyph";
			TAG_NAMES["MI"] = "mi";
			TAG_NAMES["MO"] = "mo";
			TAG_NAMES["MN"] = "mn";
			TAG_NAMES["MS"] = "ms";
			TAG_NAMES["MTEXT"] = "mtext";
			TAG_NAMES["NAV"] = "nav";
			TAG_NAMES["NOBR"] = "nobr";
			TAG_NAMES["NOFRAMES"] = "noframes";
			TAG_NAMES["NOEMBED"] = "noembed";
			TAG_NAMES["NOSCRIPT"] = "noscript";
			TAG_NAMES["OBJECT"] = "object";
			TAG_NAMES["OL"] = "ol";
			TAG_NAMES["OPTGROUP"] = "optgroup";
			TAG_NAMES["OPTION"] = "option";
			TAG_NAMES["P"] = "p";
			TAG_NAMES["PARAM"] = "param";
			TAG_NAMES["PLAINTEXT"] = "plaintext";
			TAG_NAMES["PRE"] = "pre";
			TAG_NAMES["RB"] = "rb";
			TAG_NAMES["RP"] = "rp";
			TAG_NAMES["RT"] = "rt";
			TAG_NAMES["RTC"] = "rtc";
			TAG_NAMES["RUBY"] = "ruby";
			TAG_NAMES["S"] = "s";
			TAG_NAMES["SCRIPT"] = "script";
			TAG_NAMES["SEARCH"] = "search";
			TAG_NAMES["SECTION"] = "section";
			TAG_NAMES["SELECT"] = "select";
			TAG_NAMES["SOURCE"] = "source";
			TAG_NAMES["SMALL"] = "small";
			TAG_NAMES["SPAN"] = "span";
			TAG_NAMES["STRIKE"] = "strike";
			TAG_NAMES["STRONG"] = "strong";
			TAG_NAMES["STYLE"] = "style";
			TAG_NAMES["SUB"] = "sub";
			TAG_NAMES["SUMMARY"] = "summary";
			TAG_NAMES["SUP"] = "sup";
			TAG_NAMES["TABLE"] = "table";
			TAG_NAMES["TBODY"] = "tbody";
			TAG_NAMES["TEMPLATE"] = "template";
			TAG_NAMES["TEXTAREA"] = "textarea";
			TAG_NAMES["TFOOT"] = "tfoot";
			TAG_NAMES["TD"] = "td";
			TAG_NAMES["TH"] = "th";
			TAG_NAMES["THEAD"] = "thead";
			TAG_NAMES["TITLE"] = "title";
			TAG_NAMES["TR"] = "tr";
			TAG_NAMES["TRACK"] = "track";
			TAG_NAMES["TT"] = "tt";
			TAG_NAMES["U"] = "u";
			TAG_NAMES["UL"] = "ul";
			TAG_NAMES["SVG"] = "svg";
			TAG_NAMES["VAR"] = "var";
			TAG_NAMES["WBR"] = "wbr";
			TAG_NAMES["XMP"] = "xmp";
		})(TAG_NAMES || (TAG_NAMES = {}));
		/**
		* Tag IDs are numeric IDs for known tag names.
		*
		* We use tag IDs to improve the performance of tag name comparisons.
		*/
		var TAG_ID;
		(function(TAG_ID) {
			TAG_ID[TAG_ID["UNKNOWN"] = 0] = "UNKNOWN";
			TAG_ID[TAG_ID["A"] = 1] = "A";
			TAG_ID[TAG_ID["ADDRESS"] = 2] = "ADDRESS";
			TAG_ID[TAG_ID["ANNOTATION_XML"] = 3] = "ANNOTATION_XML";
			TAG_ID[TAG_ID["APPLET"] = 4] = "APPLET";
			TAG_ID[TAG_ID["AREA"] = 5] = "AREA";
			TAG_ID[TAG_ID["ARTICLE"] = 6] = "ARTICLE";
			TAG_ID[TAG_ID["ASIDE"] = 7] = "ASIDE";
			TAG_ID[TAG_ID["B"] = 8] = "B";
			TAG_ID[TAG_ID["BASE"] = 9] = "BASE";
			TAG_ID[TAG_ID["BASEFONT"] = 10] = "BASEFONT";
			TAG_ID[TAG_ID["BGSOUND"] = 11] = "BGSOUND";
			TAG_ID[TAG_ID["BIG"] = 12] = "BIG";
			TAG_ID[TAG_ID["BLOCKQUOTE"] = 13] = "BLOCKQUOTE";
			TAG_ID[TAG_ID["BODY"] = 14] = "BODY";
			TAG_ID[TAG_ID["BR"] = 15] = "BR";
			TAG_ID[TAG_ID["BUTTON"] = 16] = "BUTTON";
			TAG_ID[TAG_ID["CAPTION"] = 17] = "CAPTION";
			TAG_ID[TAG_ID["CENTER"] = 18] = "CENTER";
			TAG_ID[TAG_ID["CODE"] = 19] = "CODE";
			TAG_ID[TAG_ID["COL"] = 20] = "COL";
			TAG_ID[TAG_ID["COLGROUP"] = 21] = "COLGROUP";
			TAG_ID[TAG_ID["DD"] = 22] = "DD";
			TAG_ID[TAG_ID["DESC"] = 23] = "DESC";
			TAG_ID[TAG_ID["DETAILS"] = 24] = "DETAILS";
			TAG_ID[TAG_ID["DIALOG"] = 25] = "DIALOG";
			TAG_ID[TAG_ID["DIR"] = 26] = "DIR";
			TAG_ID[TAG_ID["DIV"] = 27] = "DIV";
			TAG_ID[TAG_ID["DL"] = 28] = "DL";
			TAG_ID[TAG_ID["DT"] = 29] = "DT";
			TAG_ID[TAG_ID["EM"] = 30] = "EM";
			TAG_ID[TAG_ID["EMBED"] = 31] = "EMBED";
			TAG_ID[TAG_ID["FIELDSET"] = 32] = "FIELDSET";
			TAG_ID[TAG_ID["FIGCAPTION"] = 33] = "FIGCAPTION";
			TAG_ID[TAG_ID["FIGURE"] = 34] = "FIGURE";
			TAG_ID[TAG_ID["FONT"] = 35] = "FONT";
			TAG_ID[TAG_ID["FOOTER"] = 36] = "FOOTER";
			TAG_ID[TAG_ID["FOREIGN_OBJECT"] = 37] = "FOREIGN_OBJECT";
			TAG_ID[TAG_ID["FORM"] = 38] = "FORM";
			TAG_ID[TAG_ID["FRAME"] = 39] = "FRAME";
			TAG_ID[TAG_ID["FRAMESET"] = 40] = "FRAMESET";
			TAG_ID[TAG_ID["H1"] = 41] = "H1";
			TAG_ID[TAG_ID["H2"] = 42] = "H2";
			TAG_ID[TAG_ID["H3"] = 43] = "H3";
			TAG_ID[TAG_ID["H4"] = 44] = "H4";
			TAG_ID[TAG_ID["H5"] = 45] = "H5";
			TAG_ID[TAG_ID["H6"] = 46] = "H6";
			TAG_ID[TAG_ID["HEAD"] = 47] = "HEAD";
			TAG_ID[TAG_ID["HEADER"] = 48] = "HEADER";
			TAG_ID[TAG_ID["HGROUP"] = 49] = "HGROUP";
			TAG_ID[TAG_ID["HR"] = 50] = "HR";
			TAG_ID[TAG_ID["HTML"] = 51] = "HTML";
			TAG_ID[TAG_ID["I"] = 52] = "I";
			TAG_ID[TAG_ID["IMG"] = 53] = "IMG";
			TAG_ID[TAG_ID["IMAGE"] = 54] = "IMAGE";
			TAG_ID[TAG_ID["INPUT"] = 55] = "INPUT";
			TAG_ID[TAG_ID["IFRAME"] = 56] = "IFRAME";
			TAG_ID[TAG_ID["KEYGEN"] = 57] = "KEYGEN";
			TAG_ID[TAG_ID["LABEL"] = 58] = "LABEL";
			TAG_ID[TAG_ID["LI"] = 59] = "LI";
			TAG_ID[TAG_ID["LINK"] = 60] = "LINK";
			TAG_ID[TAG_ID["LISTING"] = 61] = "LISTING";
			TAG_ID[TAG_ID["MAIN"] = 62] = "MAIN";
			TAG_ID[TAG_ID["MALIGNMARK"] = 63] = "MALIGNMARK";
			TAG_ID[TAG_ID["MARQUEE"] = 64] = "MARQUEE";
			TAG_ID[TAG_ID["MATH"] = 65] = "MATH";
			TAG_ID[TAG_ID["MENU"] = 66] = "MENU";
			TAG_ID[TAG_ID["META"] = 67] = "META";
			TAG_ID[TAG_ID["MGLYPH"] = 68] = "MGLYPH";
			TAG_ID[TAG_ID["MI"] = 69] = "MI";
			TAG_ID[TAG_ID["MO"] = 70] = "MO";
			TAG_ID[TAG_ID["MN"] = 71] = "MN";
			TAG_ID[TAG_ID["MS"] = 72] = "MS";
			TAG_ID[TAG_ID["MTEXT"] = 73] = "MTEXT";
			TAG_ID[TAG_ID["NAV"] = 74] = "NAV";
			TAG_ID[TAG_ID["NOBR"] = 75] = "NOBR";
			TAG_ID[TAG_ID["NOFRAMES"] = 76] = "NOFRAMES";
			TAG_ID[TAG_ID["NOEMBED"] = 77] = "NOEMBED";
			TAG_ID[TAG_ID["NOSCRIPT"] = 78] = "NOSCRIPT";
			TAG_ID[TAG_ID["OBJECT"] = 79] = "OBJECT";
			TAG_ID[TAG_ID["OL"] = 80] = "OL";
			TAG_ID[TAG_ID["OPTGROUP"] = 81] = "OPTGROUP";
			TAG_ID[TAG_ID["OPTION"] = 82] = "OPTION";
			TAG_ID[TAG_ID["P"] = 83] = "P";
			TAG_ID[TAG_ID["PARAM"] = 84] = "PARAM";
			TAG_ID[TAG_ID["PLAINTEXT"] = 85] = "PLAINTEXT";
			TAG_ID[TAG_ID["PRE"] = 86] = "PRE";
			TAG_ID[TAG_ID["RB"] = 87] = "RB";
			TAG_ID[TAG_ID["RP"] = 88] = "RP";
			TAG_ID[TAG_ID["RT"] = 89] = "RT";
			TAG_ID[TAG_ID["RTC"] = 90] = "RTC";
			TAG_ID[TAG_ID["RUBY"] = 91] = "RUBY";
			TAG_ID[TAG_ID["S"] = 92] = "S";
			TAG_ID[TAG_ID["SCRIPT"] = 93] = "SCRIPT";
			TAG_ID[TAG_ID["SEARCH"] = 94] = "SEARCH";
			TAG_ID[TAG_ID["SECTION"] = 95] = "SECTION";
			TAG_ID[TAG_ID["SELECT"] = 96] = "SELECT";
			TAG_ID[TAG_ID["SOURCE"] = 97] = "SOURCE";
			TAG_ID[TAG_ID["SMALL"] = 98] = "SMALL";
			TAG_ID[TAG_ID["SPAN"] = 99] = "SPAN";
			TAG_ID[TAG_ID["STRIKE"] = 100] = "STRIKE";
			TAG_ID[TAG_ID["STRONG"] = 101] = "STRONG";
			TAG_ID[TAG_ID["STYLE"] = 102] = "STYLE";
			TAG_ID[TAG_ID["SUB"] = 103] = "SUB";
			TAG_ID[TAG_ID["SUMMARY"] = 104] = "SUMMARY";
			TAG_ID[TAG_ID["SUP"] = 105] = "SUP";
			TAG_ID[TAG_ID["TABLE"] = 106] = "TABLE";
			TAG_ID[TAG_ID["TBODY"] = 107] = "TBODY";
			TAG_ID[TAG_ID["TEMPLATE"] = 108] = "TEMPLATE";
			TAG_ID[TAG_ID["TEXTAREA"] = 109] = "TEXTAREA";
			TAG_ID[TAG_ID["TFOOT"] = 110] = "TFOOT";
			TAG_ID[TAG_ID["TD"] = 111] = "TD";
			TAG_ID[TAG_ID["TH"] = 112] = "TH";
			TAG_ID[TAG_ID["THEAD"] = 113] = "THEAD";
			TAG_ID[TAG_ID["TITLE"] = 114] = "TITLE";
			TAG_ID[TAG_ID["TR"] = 115] = "TR";
			TAG_ID[TAG_ID["TRACK"] = 116] = "TRACK";
			TAG_ID[TAG_ID["TT"] = 117] = "TT";
			TAG_ID[TAG_ID["U"] = 118] = "U";
			TAG_ID[TAG_ID["UL"] = 119] = "UL";
			TAG_ID[TAG_ID["SVG"] = 120] = "SVG";
			TAG_ID[TAG_ID["VAR"] = 121] = "VAR";
			TAG_ID[TAG_ID["WBR"] = 122] = "WBR";
			TAG_ID[TAG_ID["XMP"] = 123] = "XMP";
		})(TAG_ID || (TAG_ID = {}));
		const TAG_NAME_TO_ID = /* @__PURE__ */ new Map([
			[TAG_NAMES.A, TAG_ID.A],
			[TAG_NAMES.ADDRESS, TAG_ID.ADDRESS],
			[TAG_NAMES.ANNOTATION_XML, TAG_ID.ANNOTATION_XML],
			[TAG_NAMES.APPLET, TAG_ID.APPLET],
			[TAG_NAMES.AREA, TAG_ID.AREA],
			[TAG_NAMES.ARTICLE, TAG_ID.ARTICLE],
			[TAG_NAMES.ASIDE, TAG_ID.ASIDE],
			[TAG_NAMES.B, TAG_ID.B],
			[TAG_NAMES.BASE, TAG_ID.BASE],
			[TAG_NAMES.BASEFONT, TAG_ID.BASEFONT],
			[TAG_NAMES.BGSOUND, TAG_ID.BGSOUND],
			[TAG_NAMES.BIG, TAG_ID.BIG],
			[TAG_NAMES.BLOCKQUOTE, TAG_ID.BLOCKQUOTE],
			[TAG_NAMES.BODY, TAG_ID.BODY],
			[TAG_NAMES.BR, TAG_ID.BR],
			[TAG_NAMES.BUTTON, TAG_ID.BUTTON],
			[TAG_NAMES.CAPTION, TAG_ID.CAPTION],
			[TAG_NAMES.CENTER, TAG_ID.CENTER],
			[TAG_NAMES.CODE, TAG_ID.CODE],
			[TAG_NAMES.COL, TAG_ID.COL],
			[TAG_NAMES.COLGROUP, TAG_ID.COLGROUP],
			[TAG_NAMES.DD, TAG_ID.DD],
			[TAG_NAMES.DESC, TAG_ID.DESC],
			[TAG_NAMES.DETAILS, TAG_ID.DETAILS],
			[TAG_NAMES.DIALOG, TAG_ID.DIALOG],
			[TAG_NAMES.DIR, TAG_ID.DIR],
			[TAG_NAMES.DIV, TAG_ID.DIV],
			[TAG_NAMES.DL, TAG_ID.DL],
			[TAG_NAMES.DT, TAG_ID.DT],
			[TAG_NAMES.EM, TAG_ID.EM],
			[TAG_NAMES.EMBED, TAG_ID.EMBED],
			[TAG_NAMES.FIELDSET, TAG_ID.FIELDSET],
			[TAG_NAMES.FIGCAPTION, TAG_ID.FIGCAPTION],
			[TAG_NAMES.FIGURE, TAG_ID.FIGURE],
			[TAG_NAMES.FONT, TAG_ID.FONT],
			[TAG_NAMES.FOOTER, TAG_ID.FOOTER],
			[TAG_NAMES.FOREIGN_OBJECT, TAG_ID.FOREIGN_OBJECT],
			[TAG_NAMES.FORM, TAG_ID.FORM],
			[TAG_NAMES.FRAME, TAG_ID.FRAME],
			[TAG_NAMES.FRAMESET, TAG_ID.FRAMESET],
			[TAG_NAMES.H1, TAG_ID.H1],
			[TAG_NAMES.H2, TAG_ID.H2],
			[TAG_NAMES.H3, TAG_ID.H3],
			[TAG_NAMES.H4, TAG_ID.H4],
			[TAG_NAMES.H5, TAG_ID.H5],
			[TAG_NAMES.H6, TAG_ID.H6],
			[TAG_NAMES.HEAD, TAG_ID.HEAD],
			[TAG_NAMES.HEADER, TAG_ID.HEADER],
			[TAG_NAMES.HGROUP, TAG_ID.HGROUP],
			[TAG_NAMES.HR, TAG_ID.HR],
			[TAG_NAMES.HTML, TAG_ID.HTML],
			[TAG_NAMES.I, TAG_ID.I],
			[TAG_NAMES.IMG, TAG_ID.IMG],
			[TAG_NAMES.IMAGE, TAG_ID.IMAGE],
			[TAG_NAMES.INPUT, TAG_ID.INPUT],
			[TAG_NAMES.IFRAME, TAG_ID.IFRAME],
			[TAG_NAMES.KEYGEN, TAG_ID.KEYGEN],
			[TAG_NAMES.LABEL, TAG_ID.LABEL],
			[TAG_NAMES.LI, TAG_ID.LI],
			[TAG_NAMES.LINK, TAG_ID.LINK],
			[TAG_NAMES.LISTING, TAG_ID.LISTING],
			[TAG_NAMES.MAIN, TAG_ID.MAIN],
			[TAG_NAMES.MALIGNMARK, TAG_ID.MALIGNMARK],
			[TAG_NAMES.MARQUEE, TAG_ID.MARQUEE],
			[TAG_NAMES.MATH, TAG_ID.MATH],
			[TAG_NAMES.MENU, TAG_ID.MENU],
			[TAG_NAMES.META, TAG_ID.META],
			[TAG_NAMES.MGLYPH, TAG_ID.MGLYPH],
			[TAG_NAMES.MI, TAG_ID.MI],
			[TAG_NAMES.MO, TAG_ID.MO],
			[TAG_NAMES.MN, TAG_ID.MN],
			[TAG_NAMES.MS, TAG_ID.MS],
			[TAG_NAMES.MTEXT, TAG_ID.MTEXT],
			[TAG_NAMES.NAV, TAG_ID.NAV],
			[TAG_NAMES.NOBR, TAG_ID.NOBR],
			[TAG_NAMES.NOFRAMES, TAG_ID.NOFRAMES],
			[TAG_NAMES.NOEMBED, TAG_ID.NOEMBED],
			[TAG_NAMES.NOSCRIPT, TAG_ID.NOSCRIPT],
			[TAG_NAMES.OBJECT, TAG_ID.OBJECT],
			[TAG_NAMES.OL, TAG_ID.OL],
			[TAG_NAMES.OPTGROUP, TAG_ID.OPTGROUP],
			[TAG_NAMES.OPTION, TAG_ID.OPTION],
			[TAG_NAMES.P, TAG_ID.P],
			[TAG_NAMES.PARAM, TAG_ID.PARAM],
			[TAG_NAMES.PLAINTEXT, TAG_ID.PLAINTEXT],
			[TAG_NAMES.PRE, TAG_ID.PRE],
			[TAG_NAMES.RB, TAG_ID.RB],
			[TAG_NAMES.RP, TAG_ID.RP],
			[TAG_NAMES.RT, TAG_ID.RT],
			[TAG_NAMES.RTC, TAG_ID.RTC],
			[TAG_NAMES.RUBY, TAG_ID.RUBY],
			[TAG_NAMES.S, TAG_ID.S],
			[TAG_NAMES.SCRIPT, TAG_ID.SCRIPT],
			[TAG_NAMES.SEARCH, TAG_ID.SEARCH],
			[TAG_NAMES.SECTION, TAG_ID.SECTION],
			[TAG_NAMES.SELECT, TAG_ID.SELECT],
			[TAG_NAMES.SOURCE, TAG_ID.SOURCE],
			[TAG_NAMES.SMALL, TAG_ID.SMALL],
			[TAG_NAMES.SPAN, TAG_ID.SPAN],
			[TAG_NAMES.STRIKE, TAG_ID.STRIKE],
			[TAG_NAMES.STRONG, TAG_ID.STRONG],
			[TAG_NAMES.STYLE, TAG_ID.STYLE],
			[TAG_NAMES.SUB, TAG_ID.SUB],
			[TAG_NAMES.SUMMARY, TAG_ID.SUMMARY],
			[TAG_NAMES.SUP, TAG_ID.SUP],
			[TAG_NAMES.TABLE, TAG_ID.TABLE],
			[TAG_NAMES.TBODY, TAG_ID.TBODY],
			[TAG_NAMES.TEMPLATE, TAG_ID.TEMPLATE],
			[TAG_NAMES.TEXTAREA, TAG_ID.TEXTAREA],
			[TAG_NAMES.TFOOT, TAG_ID.TFOOT],
			[TAG_NAMES.TD, TAG_ID.TD],
			[TAG_NAMES.TH, TAG_ID.TH],
			[TAG_NAMES.THEAD, TAG_ID.THEAD],
			[TAG_NAMES.TITLE, TAG_ID.TITLE],
			[TAG_NAMES.TR, TAG_ID.TR],
			[TAG_NAMES.TRACK, TAG_ID.TRACK],
			[TAG_NAMES.TT, TAG_ID.TT],
			[TAG_NAMES.U, TAG_ID.U],
			[TAG_NAMES.UL, TAG_ID.UL],
			[TAG_NAMES.SVG, TAG_ID.SVG],
			[TAG_NAMES.VAR, TAG_ID.VAR],
			[TAG_NAMES.WBR, TAG_ID.WBR],
			[TAG_NAMES.XMP, TAG_ID.XMP]
		]);
		function getTagID(tagName) {
			var _a;
			return (_a = TAG_NAME_TO_ID.get(tagName)) !== null && _a !== void 0 ? _a : TAG_ID.UNKNOWN;
		}
		const $ = TAG_ID;
		const SPECIAL_ELEMENTS = {
			[NS$1.HTML]: /* @__PURE__ */ new Set([
				$.ADDRESS,
				$.APPLET,
				$.AREA,
				$.ARTICLE,
				$.ASIDE,
				$.BASE,
				$.BASEFONT,
				$.BGSOUND,
				$.BLOCKQUOTE,
				$.BODY,
				$.BR,
				$.BUTTON,
				$.CAPTION,
				$.CENTER,
				$.COL,
				$.COLGROUP,
				$.DD,
				$.DETAILS,
				$.DIR,
				$.DIV,
				$.DL,
				$.DT,
				$.EMBED,
				$.FIELDSET,
				$.FIGCAPTION,
				$.FIGURE,
				$.FOOTER,
				$.FORM,
				$.FRAME,
				$.FRAMESET,
				$.H1,
				$.H2,
				$.H3,
				$.H4,
				$.H5,
				$.H6,
				$.HEAD,
				$.HEADER,
				$.HGROUP,
				$.HR,
				$.HTML,
				$.IFRAME,
				$.IMG,
				$.INPUT,
				$.LI,
				$.LINK,
				$.LISTING,
				$.MAIN,
				$.MARQUEE,
				$.MENU,
				$.META,
				$.NAV,
				$.NOEMBED,
				$.NOFRAMES,
				$.NOSCRIPT,
				$.OBJECT,
				$.OL,
				$.P,
				$.PARAM,
				$.PLAINTEXT,
				$.PRE,
				$.SCRIPT,
				$.SECTION,
				$.SELECT,
				$.SOURCE,
				$.STYLE,
				$.SUMMARY,
				$.TABLE,
				$.TBODY,
				$.TD,
				$.TEMPLATE,
				$.TEXTAREA,
				$.TFOOT,
				$.TH,
				$.THEAD,
				$.TITLE,
				$.TR,
				$.TRACK,
				$.UL,
				$.WBR,
				$.XMP
			]),
			[NS$1.MATHML]: /* @__PURE__ */ new Set([
				$.MI,
				$.MO,
				$.MN,
				$.MS,
				$.MTEXT,
				$.ANNOTATION_XML
			]),
			[NS$1.SVG]: /* @__PURE__ */ new Set([
				$.TITLE,
				$.FOREIGN_OBJECT,
				$.DESC
			]),
			[NS$1.XLINK]: /* @__PURE__ */ new Set(),
			[NS$1.XML]: /* @__PURE__ */ new Set(),
			[NS$1.XMLNS]: /* @__PURE__ */ new Set()
		};
		const NUMBERED_HEADERS$1 = /* @__PURE__ */ new Set([
			$.H1,
			$.H2,
			$.H3,
			$.H4,
			$.H5,
			$.H6
		]);
		const UNESCAPED_TEXT = /* @__PURE__ */ new Set([
			TAG_NAMES.STYLE,
			TAG_NAMES.SCRIPT,
			TAG_NAMES.XMP,
			TAG_NAMES.IFRAME,
			TAG_NAMES.NOEMBED,
			TAG_NAMES.NOFRAMES,
			TAG_NAMES.PLAINTEXT
		]);
		function hasUnescapedText(tn, scriptingEnabled) {
			return UNESCAPED_TEXT.has(tn) || scriptingEnabled && tn === TAG_NAMES.NOSCRIPT;
		}
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/tokenizer/index.js
		const ATTR_NAME_SET_THRESHOLD = 64;
		var State;
		(function(State) {
			State[State["DATA"] = 0] = "DATA";
			State[State["RCDATA"] = 1] = "RCDATA";
			State[State["RAWTEXT"] = 2] = "RAWTEXT";
			State[State["SCRIPT_DATA"] = 3] = "SCRIPT_DATA";
			State[State["PLAINTEXT"] = 4] = "PLAINTEXT";
			State[State["TAG_OPEN"] = 5] = "TAG_OPEN";
			State[State["END_TAG_OPEN"] = 6] = "END_TAG_OPEN";
			State[State["TAG_NAME"] = 7] = "TAG_NAME";
			State[State["RCDATA_LESS_THAN_SIGN"] = 8] = "RCDATA_LESS_THAN_SIGN";
			State[State["RCDATA_END_TAG_OPEN"] = 9] = "RCDATA_END_TAG_OPEN";
			State[State["RCDATA_END_TAG_NAME"] = 10] = "RCDATA_END_TAG_NAME";
			State[State["RAWTEXT_LESS_THAN_SIGN"] = 11] = "RAWTEXT_LESS_THAN_SIGN";
			State[State["RAWTEXT_END_TAG_OPEN"] = 12] = "RAWTEXT_END_TAG_OPEN";
			State[State["RAWTEXT_END_TAG_NAME"] = 13] = "RAWTEXT_END_TAG_NAME";
			State[State["SCRIPT_DATA_LESS_THAN_SIGN"] = 14] = "SCRIPT_DATA_LESS_THAN_SIGN";
			State[State["SCRIPT_DATA_END_TAG_OPEN"] = 15] = "SCRIPT_DATA_END_TAG_OPEN";
			State[State["SCRIPT_DATA_END_TAG_NAME"] = 16] = "SCRIPT_DATA_END_TAG_NAME";
			State[State["SCRIPT_DATA_ESCAPE_START"] = 17] = "SCRIPT_DATA_ESCAPE_START";
			State[State["SCRIPT_DATA_ESCAPE_START_DASH"] = 18] = "SCRIPT_DATA_ESCAPE_START_DASH";
			State[State["SCRIPT_DATA_ESCAPED"] = 19] = "SCRIPT_DATA_ESCAPED";
			State[State["SCRIPT_DATA_ESCAPED_DASH"] = 20] = "SCRIPT_DATA_ESCAPED_DASH";
			State[State["SCRIPT_DATA_ESCAPED_DASH_DASH"] = 21] = "SCRIPT_DATA_ESCAPED_DASH_DASH";
			State[State["SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN"] = 22] = "SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN";
			State[State["SCRIPT_DATA_ESCAPED_END_TAG_OPEN"] = 23] = "SCRIPT_DATA_ESCAPED_END_TAG_OPEN";
			State[State["SCRIPT_DATA_ESCAPED_END_TAG_NAME"] = 24] = "SCRIPT_DATA_ESCAPED_END_TAG_NAME";
			State[State["SCRIPT_DATA_DOUBLE_ESCAPE_START"] = 25] = "SCRIPT_DATA_DOUBLE_ESCAPE_START";
			State[State["SCRIPT_DATA_DOUBLE_ESCAPED"] = 26] = "SCRIPT_DATA_DOUBLE_ESCAPED";
			State[State["SCRIPT_DATA_DOUBLE_ESCAPED_DASH"] = 27] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH";
			State[State["SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH"] = 28] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH";
			State[State["SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN"] = 29] = "SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN";
			State[State["SCRIPT_DATA_DOUBLE_ESCAPE_END"] = 30] = "SCRIPT_DATA_DOUBLE_ESCAPE_END";
			State[State["BEFORE_ATTRIBUTE_NAME"] = 31] = "BEFORE_ATTRIBUTE_NAME";
			State[State["ATTRIBUTE_NAME"] = 32] = "ATTRIBUTE_NAME";
			State[State["AFTER_ATTRIBUTE_NAME"] = 33] = "AFTER_ATTRIBUTE_NAME";
			State[State["BEFORE_ATTRIBUTE_VALUE"] = 34] = "BEFORE_ATTRIBUTE_VALUE";
			State[State["ATTRIBUTE_VALUE_DOUBLE_QUOTED"] = 35] = "ATTRIBUTE_VALUE_DOUBLE_QUOTED";
			State[State["ATTRIBUTE_VALUE_SINGLE_QUOTED"] = 36] = "ATTRIBUTE_VALUE_SINGLE_QUOTED";
			State[State["ATTRIBUTE_VALUE_UNQUOTED"] = 37] = "ATTRIBUTE_VALUE_UNQUOTED";
			State[State["AFTER_ATTRIBUTE_VALUE_QUOTED"] = 38] = "AFTER_ATTRIBUTE_VALUE_QUOTED";
			State[State["SELF_CLOSING_START_TAG"] = 39] = "SELF_CLOSING_START_TAG";
			State[State["BOGUS_COMMENT"] = 40] = "BOGUS_COMMENT";
			State[State["MARKUP_DECLARATION_OPEN"] = 41] = "MARKUP_DECLARATION_OPEN";
			State[State["COMMENT_START"] = 42] = "COMMENT_START";
			State[State["COMMENT_START_DASH"] = 43] = "COMMENT_START_DASH";
			State[State["COMMENT"] = 44] = "COMMENT";
			State[State["COMMENT_LESS_THAN_SIGN"] = 45] = "COMMENT_LESS_THAN_SIGN";
			State[State["COMMENT_LESS_THAN_SIGN_BANG"] = 46] = "COMMENT_LESS_THAN_SIGN_BANG";
			State[State["COMMENT_LESS_THAN_SIGN_BANG_DASH"] = 47] = "COMMENT_LESS_THAN_SIGN_BANG_DASH";
			State[State["COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH"] = 48] = "COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH";
			State[State["COMMENT_END_DASH"] = 49] = "COMMENT_END_DASH";
			State[State["COMMENT_END"] = 50] = "COMMENT_END";
			State[State["COMMENT_END_BANG"] = 51] = "COMMENT_END_BANG";
			State[State["DOCTYPE"] = 52] = "DOCTYPE";
			State[State["BEFORE_DOCTYPE_NAME"] = 53] = "BEFORE_DOCTYPE_NAME";
			State[State["DOCTYPE_NAME"] = 54] = "DOCTYPE_NAME";
			State[State["AFTER_DOCTYPE_NAME"] = 55] = "AFTER_DOCTYPE_NAME";
			State[State["AFTER_DOCTYPE_PUBLIC_KEYWORD"] = 56] = "AFTER_DOCTYPE_PUBLIC_KEYWORD";
			State[State["BEFORE_DOCTYPE_PUBLIC_IDENTIFIER"] = 57] = "BEFORE_DOCTYPE_PUBLIC_IDENTIFIER";
			State[State["DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED"] = 58] = "DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED";
			State[State["DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED"] = 59] = "DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED";
			State[State["AFTER_DOCTYPE_PUBLIC_IDENTIFIER"] = 60] = "AFTER_DOCTYPE_PUBLIC_IDENTIFIER";
			State[State["BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS"] = 61] = "BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS";
			State[State["AFTER_DOCTYPE_SYSTEM_KEYWORD"] = 62] = "AFTER_DOCTYPE_SYSTEM_KEYWORD";
			State[State["BEFORE_DOCTYPE_SYSTEM_IDENTIFIER"] = 63] = "BEFORE_DOCTYPE_SYSTEM_IDENTIFIER";
			State[State["DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED"] = 64] = "DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED";
			State[State["DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED"] = 65] = "DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED";
			State[State["AFTER_DOCTYPE_SYSTEM_IDENTIFIER"] = 66] = "AFTER_DOCTYPE_SYSTEM_IDENTIFIER";
			State[State["BOGUS_DOCTYPE"] = 67] = "BOGUS_DOCTYPE";
			State[State["CDATA_SECTION"] = 68] = "CDATA_SECTION";
			State[State["CDATA_SECTION_BRACKET"] = 69] = "CDATA_SECTION_BRACKET";
			State[State["CDATA_SECTION_END"] = 70] = "CDATA_SECTION_END";
			State[State["CHARACTER_REFERENCE"] = 71] = "CHARACTER_REFERENCE";
			State[State["AMBIGUOUS_AMPERSAND"] = 72] = "AMBIGUOUS_AMPERSAND";
		})(State || (State = {}));
		const TokenizerMode = {
			DATA: State.DATA,
			RCDATA: State.RCDATA,
			RAWTEXT: State.RAWTEXT,
			SCRIPT_DATA: State.SCRIPT_DATA,
			PLAINTEXT: State.PLAINTEXT,
			CDATA_SECTION: State.CDATA_SECTION
		};
		function isAsciiDigit(cp) {
			return cp >= CODE_POINTS.DIGIT_0 && cp <= CODE_POINTS.DIGIT_9;
		}
		function isAsciiUpper(cp) {
			return cp >= CODE_POINTS.LATIN_CAPITAL_A && cp <= CODE_POINTS.LATIN_CAPITAL_Z;
		}
		function isAsciiLower(cp) {
			return cp >= CODE_POINTS.LATIN_SMALL_A && cp <= CODE_POINTS.LATIN_SMALL_Z;
		}
		function isAsciiLetter(cp) {
			return isAsciiLower(cp) || isAsciiUpper(cp);
		}
		function isAsciiAlphaNumeric(cp) {
			return isAsciiLetter(cp) || isAsciiDigit(cp);
		}
		function toAsciiLower(cp) {
			return cp + 32;
		}
		function isWhitespace(cp) {
			return cp === CODE_POINTS.SPACE || cp === CODE_POINTS.LINE_FEED || cp === CODE_POINTS.TABULATION || cp === CODE_POINTS.FORM_FEED || cp === CODE_POINTS.CARRIAGE_RETURN;
		}
		function isScriptDataDoubleEscapeSequenceEnd(cp) {
			return isWhitespace(cp) || cp === CODE_POINTS.SOLIDUS || cp === CODE_POINTS.GREATER_THAN_SIGN;
		}
		function getErrorForNumericCharacterReference(code) {
			if (code === CODE_POINTS.NULL) return ERR.nullCharacterReference;
			else if (code > 1114111) return ERR.characterReferenceOutsideUnicodeRange;
			else if (isSurrogate(code)) return ERR.surrogateCharacterReference;
			else if (isUndefinedCodePoint(code)) return ERR.noncharacterCharacterReference;
			else if (isControlCodePoint(code) || code === CODE_POINTS.CARRIAGE_RETURN) return ERR.controlCharacterReference;
			return null;
		}
		var Tokenizer = class {
			constructor(options, handler) {
				this.options = options;
				this.handler = handler;
				this.paused = false;
				/** Ensures that the parsing loop isn't run multiple times at once. */
				this.inLoop = false;
				/**
				* Indicates that the current adjusted node exists, is not an element in the HTML namespace,
				* and that it is not an integration point for either MathML or HTML.
				*
				* @see {@link https://html.spec.whatwg.org/multipage/parsing.html#tree-construction}
				*/
				this.inForeignNode = false;
				this.lastStartTagName = "";
				this.active = false;
				this.state = State.DATA;
				this.returnState = State.DATA;
				this.entityStartPos = 0;
				this.consumedAfterSnapshot = -1;
				this.currentCharacterToken = null;
				this.currentToken = null;
				this.currentAttr = {
					name: "",
					value: ""
				};
				this.currentAttrLocation = null;
				this.currentAttrNames = null;
				/**
				* `[start, end)` of `preprocessor.html` still to be appended to the attribute value, comment data or character
				* token being built (`_flushRun`): input that is used as is is appended as one slice, not a code point at a time.
				*/
				this.runStart = 0;
				this.runEnd = 0;
				this.preprocessor = new Preprocessor(handler);
				this.currentLocation = this.getCurrentLocation(-1);
				this.entityDecoder = new HtmlEntityDecoder((cp, consumed) => {
					this.preprocessor.pos = this.entityStartPos + consumed - 1;
					if (!this._isCharacterReferenceInAttribute()) this._ensureCharacterToken(isWhitespace(cp) ? TokenType.WHITESPACE_CHARACTER : cp === CODE_POINTS.NULL ? TokenType.NULL_CHARACTER : TokenType.CHARACTER);
					this._extendRunWith(String.fromCodePoint(cp), 0);
					this.entityStartPos = this.preprocessor.pos - consumed + 1;
				}, handler.onParseError ? {
					missingSemicolonAfterCharacterReference: () => {
						this._err(ERR.missingSemicolonAfterCharacterReference, 1);
					},
					absenceOfDigitsInNumericCharacterReference: (consumed) => {
						this._err(ERR.absenceOfDigitsInNumericCharacterReference, this.entityStartPos - this.preprocessor.pos + consumed);
					},
					validateNumericCharacterReference: (code) => {
						const error = getErrorForNumericCharacterReference(code);
						if (error) this._err(error, 1);
					}
				} : void 0);
			}
			_err(code, cpOffset = 0) {
				var _a, _b;
				(_b = (_a = this.handler).onParseError) === null || _b === void 0 || _b.call(_a, this.preprocessor.getError(code, cpOffset));
			}
			getCurrentLocation(offset) {
				if (!this.options.sourceCodeLocationInfo) return null;
				return {
					startLine: this.preprocessor.line,
					startCol: this.preprocessor.col - offset,
					startOffset: this.preprocessor.offset - offset,
					endLine: -1,
					endCol: -1,
					endOffset: -1
				};
			}
			_runParsingLoop() {
				if (this.inLoop) return;
				this.inLoop = true;
				while (this.active && !this.paused) {
					this.consumedAfterSnapshot = 0;
					const cp = this._consume();
					if (!this._ensureHibernation()) this._callState(cp);
				}
				this.inLoop = false;
			}
			/** Emit buffered character tokens without completing the current token or emitting EOF. */
			flushCharacters() {
				var _a;
				if (this.inLoop) throw new Error("Cannot flush characters from a tokenizer callback");
				const location = (_a = this.currentCharacterToken) === null || _a === void 0 ? void 0 : _a.location;
				let nextLocation = null;
				if (location) {
					nextLocation = this.getCharacterTokenEndLocation(location);
					this.currentLocation = nextLocation;
				}
				this.inLoop = true;
				try {
					this._emitCurrentCharacterToken(nextLocation);
				} finally {
					this.inLoop = false;
				}
				this._runParsingLoop();
			}
			getCharacterTokenEndLocation(location) {
				const endOffset = this.getCharacterTokenEndOffset();
				const html = this.preprocessor.html.slice(location.startOffset - this.preprocessor.droppedBufferSize, endOffset - this.preprocessor.droppedBufferSize);
				let line = location.startLine;
				let lastLineBreak = -1;
				for (let i = html.indexOf("\n"); i !== -1; i = html.indexOf("\n", i + 1)) {
					line++;
					lastLineBreak = i;
				}
				for (let i = html.indexOf("\r"); i !== -1; i = html.indexOf("\r", i + 1)) if (html.charCodeAt(i + 1) !== CODE_POINTS.LINE_FEED) {
					line++;
					lastLineBreak = Math.max(lastLineBreak, i);
				}
				return {
					startLine: line,
					startCol: lastLineBreak === -1 ? location.startCol + html.length : html.length - lastLineBreak,
					startOffset: endOffset,
					endLine: -1,
					endCol: -1,
					endOffset: -1
				};
			}
			getCharacterTokenEndOffset() {
				var _a;
				const end = this.preprocessor.droppedBufferSize + this.preprocessor.pos + 1;
				const tokenLocation = (_a = this.currentToken) === null || _a === void 0 ? void 0 : _a.location;
				switch (this.state) {
					case State.TAG_OPEN:
					case State.RCDATA_LESS_THAN_SIGN:
					case State.RAWTEXT_LESS_THAN_SIGN:
					case State.SCRIPT_DATA_LESS_THAN_SIGN:
					case State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN:
					case State.CDATA_SECTION_BRACKET: return end - 1;
					case State.END_TAG_OPEN:
					case State.MARKUP_DECLARATION_OPEN:
					case State.RCDATA_END_TAG_OPEN:
					case State.RCDATA_END_TAG_NAME:
					case State.RAWTEXT_END_TAG_OPEN:
					case State.RAWTEXT_END_TAG_NAME:
					case State.SCRIPT_DATA_END_TAG_OPEN:
					case State.SCRIPT_DATA_END_TAG_NAME:
					case State.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:
					case State.SCRIPT_DATA_ESCAPED_END_TAG_NAME:
					case State.CDATA_SECTION_END: return end - 2;
					case State.CHARACTER_REFERENCE: return this._isCharacterReferenceInAttribute() && tokenLocation ? tokenLocation.startOffset : this.preprocessor.droppedBufferSize + this.entityStartPos;
					case State.DOCTYPE:
					case State.BEFORE_DOCTYPE_NAME: return this.currentLocation.startOffset;
					default:
						if (tokenLocation && (this.state === State.TAG_NAME || this.state >= State.BEFORE_ATTRIBUTE_NAME && this.state <= State.BOGUS_COMMENT || this.state >= State.COMMENT_START && this.state <= State.BOGUS_DOCTYPE)) return tokenLocation.startOffset;
						return end;
				}
			}
			pause() {
				this.paused = true;
			}
			resume(writeCallback) {
				if (!this.paused) throw new Error("Parser was already resumed");
				this.paused = false;
				if (this.inLoop) return;
				this._runParsingLoop();
				if (!this.paused) writeCallback === null || writeCallback === void 0 || writeCallback();
			}
			write(chunk, isLastChunk, writeCallback) {
				this.active = true;
				this.preprocessor.write(chunk, isLastChunk);
				this._runParsingLoop();
				if (!this.paused) writeCallback === null || writeCallback === void 0 || writeCallback();
			}
			insertHtmlAtCurrentPos(chunk) {
				this.active = true;
				this.preprocessor.insertHtmlAtCurrentPos(chunk);
				this._runParsingLoop();
			}
			/** @internal Flush completed streaming text without splitting an unfinished token. */
			flushCurrentCharacterToken() {
				if (this.paused || this.active || !this.currentCharacterToken || this.currentToken || this.state === State.DOCTYPE || this.state === State.BEFORE_DOCTYPE_NAME || !this.preprocessor.willDropParsedChunk()) return;
				const pending = this.preprocessor.droppedBufferSize + this.preprocessor.pos + 1 - this.getCharacterTokenEndOffset();
				this.preprocessor.advance();
				this.currentLocation = this.getCurrentLocation(pending);
				this.preprocessor.retreat(1);
				this._emitCurrentCharacterToken(this.currentLocation);
				this._createCharacterToken(TokenType.CHARACTER);
				this.preprocessor.dropParsedChunk(Math.max(pending - 1, 0));
				this.entityStartPos = this.preprocessor.pos + 1 - pending;
			}
			_ensureHibernation() {
				if (this.preprocessor.endOfChunkHit) {
					this.preprocessor.retreat(this.consumedAfterSnapshot);
					this.consumedAfterSnapshot = 0;
					this.active = false;
					return true;
				}
				return false;
			}
			_consume() {
				this.consumedAfterSnapshot++;
				return this.preprocessor.advance();
			}
			_advanceBy(count) {
				this.consumedAfterSnapshot += count;
				for (let i = 0; i < count; i++) this.preprocessor.advance();
			}
			_consumeSequenceIfMatch(pattern, caseSensitive) {
				if (this.preprocessor.startsWith(pattern, caseSensitive)) {
					this._advanceBy(pattern.length - 1);
					return true;
				}
				return false;
			}
			_createStartTagToken() {
				this._flushRun("");
				this.currentToken = {
					type: TokenType.START_TAG,
					tagName: "",
					tagID: TAG_ID.UNKNOWN,
					selfClosing: false,
					ackSelfClosing: false,
					attrs: [],
					location: this.getCurrentLocation(1)
				};
			}
			_createEndTagToken() {
				this._flushRun("");
				this.currentToken = {
					type: TokenType.END_TAG,
					tagName: "",
					tagID: TAG_ID.UNKNOWN,
					selfClosing: false,
					ackSelfClosing: false,
					attrs: [],
					location: this.getCurrentLocation(2)
				};
			}
			_createCommentToken(offset) {
				this._flushRun("");
				this.currentToken = {
					type: TokenType.COMMENT,
					data: "",
					location: this.getCurrentLocation(offset)
				};
			}
			_createDoctypeToken(initialName) {
				this._flushRun("");
				this.currentToken = {
					type: TokenType.DOCTYPE,
					name: initialName,
					forceQuirks: false,
					publicId: null,
					systemId: null,
					location: this.currentLocation
				};
			}
			_createCharacterToken(type) {
				if (this.currentLocation) {
					const start = this.currentLocation.startOffset - this.preprocessor.droppedBufferSize;
					if (this.preprocessor.html[start] === "\n" && this.preprocessor.html[start - 1] === "\r") this.currentLocation.startOffset++;
				}
				this.currentCharacterToken = {
					type,
					chars: "",
					location: this.currentLocation
				};
			}
			_createAttr(attrNameFirstCh) {
				this._flushRun("");
				this.currentAttr = {
					name: attrNameFirstCh,
					value: ""
				};
				this.currentAttrLocation = this.getCurrentLocation(0);
			}
			_leaveAttrName() {
				var _a;
				var _b;
				const token = this.currentToken;
				const { name } = this.currentAttr;
				const names = this.currentAttrNames;
				let duplicate;
				if (names === null) {
					duplicate = getTokenAttr(token, name) !== null;
					if (!duplicate && token.attrs.length === ATTR_NAME_SET_THRESHOLD) this.currentAttrNames = new Set(token.attrs.map((attr) => attr.name)).add(name);
				} else {
					duplicate = names.has(name);
					if (!duplicate) names.add(name);
				}
				if (duplicate) this._err(ERR.duplicateAttribute);
				else {
					token.attrs.push(this.currentAttr);
					if (token.location && this.currentAttrLocation) {
						const attrLocations = (_a = (_b = token.location).attrs) !== null && _a !== void 0 ? _a : _b.attrs = Object.create(null);
						attrLocations[this.currentAttr.name] = this.currentAttrLocation;
						this._leaveAttrValue();
					}
				}
			}
			_leaveAttrValue() {
				if (this.currentAttrLocation) {
					this.currentAttrLocation.endLine = this.preprocessor.line;
					this.currentAttrLocation.endCol = this.preprocessor.col;
					this.currentAttrLocation.endOffset = this.preprocessor.offset;
				}
			}
			/**
			* Append the pending run and `text` to the attribute value, comment data or character token being built.
			* The run is a string of its own: V8 copies a slice of fewer than 13 characters but lets a longer one share
			* the input's buffer, which would keep that buffer alive for as long as any attribute value or text cut from
			* it is; a concatenation is flattened into a buffer of its own when it is sliced.
			*/
			_flushRun(text) {
				if (this.runEnd === this.runStart && text.length === 0) return;
				const slice = this.preprocessor.html.slice(this.runStart, this.runEnd);
				const run = (slice.length < 13 ? slice : ` ${slice}`.slice(1)) + text;
				const token = this.currentToken;
				this.runStart = this.runEnd;
				if (token === null) this.currentCharacterToken.chars += run;
				else if (token.type === TokenType.COMMENT) token.data += run;
				else this.currentAttr.value += run;
			}
			/** Extend the pending run by the current input code point, read as `cp`, or flush it and start a new one. */
			_extendRun(cp) {
				const { preprocessor } = this;
				if (cp === CODE_POINTS.LINE_FEED && preprocessor.html.charCodeAt(preprocessor.pos) !== CODE_POINTS.LINE_FEED) {
					this._flushRun("\n");
					this.runStart = preprocessor.pos + 1;
				} else {
					const start = preprocessor.pos - Number(cp > 65535);
					if (start !== this.runEnd) {
						this._flushRun("");
						this.runStart = start;
					}
				}
				this.runEnd = preprocessor.pos + 1;
			}
			/**
			* Extend the pending run by `text`, the input that ends `cpOffset` code points after the current one, or flush
			* the run and append `text` where the input differs (a NUL replacement, a decoded reference, a dropped chunk).
			*/
			_extendRunWith(text, cpOffset) {
				const { preprocessor } = this;
				const start = preprocessor.codePointStart + 1 + cpOffset - text.length;
				if (start >= 0 && preprocessor.html.startsWith(text, start)) {
					if (start !== this.runEnd) {
						this._flushRun("");
						this.runStart = start;
					}
				} else {
					this._flushRun(text);
					this.runStart = start + text.length;
				}
				this.runEnd = start + text.length;
			}
			prepareToken(ct) {
				this._emitCurrentCharacterToken(ct.location);
				this.currentToken = null;
				if (ct.location) {
					ct.location.endLine = this.preprocessor.line;
					ct.location.endCol = this.preprocessor.col + 1;
					ct.location.endOffset = this.preprocessor.offset + 1;
				}
				this.currentLocation = this.getCurrentLocation(-1);
			}
			emitCurrentTagToken() {
				const ct = this.currentToken;
				this.currentAttrNames = null;
				this.prepareToken(ct);
				ct.tagID = getTagID(ct.tagName);
				if (ct.type === TokenType.START_TAG) {
					this.lastStartTagName = ct.tagName;
					this.handler.onStartTag(ct);
				} else {
					if (ct.attrs.length > 0) this._err(ERR.endTagWithAttributes);
					if (ct.selfClosing) this._err(ERR.endTagWithTrailingSolidus);
					this.handler.onEndTag(ct);
				}
				this.preprocessor.dropParsedChunk();
			}
			emitCurrentComment(ct) {
				this.prepareToken(ct);
				this.handler.onComment(ct);
				this.preprocessor.dropParsedChunk();
			}
			emitCurrentDoctype(ct) {
				this.prepareToken(ct);
				this.handler.onDoctype(ct);
				this.preprocessor.dropParsedChunk();
			}
			_emitCurrentCharacterToken(nextLocation) {
				this._flushRun("");
				if (this.currentCharacterToken) {
					if (nextLocation && this.currentCharacterToken.location) {
						this.currentCharacterToken.location.endLine = nextLocation.startLine;
						this.currentCharacterToken.location.endCol = nextLocation.startCol;
						this.currentCharacterToken.location.endOffset = nextLocation.startOffset;
					}
					switch (this.currentCharacterToken.type) {
						case TokenType.CHARACTER:
							this.handler.onCharacter(this.currentCharacterToken);
							break;
						case TokenType.NULL_CHARACTER:
							this.handler.onNullCharacter(this.currentCharacterToken);
							break;
						case TokenType.WHITESPACE_CHARACTER:
							this.handler.onWhitespaceCharacter(this.currentCharacterToken);
							break;
					}
					this.currentCharacterToken = null;
				}
			}
			_emitEOFToken() {
				var _a, _b;
				const location = this.getCurrentLocation(0);
				if (location) {
					location.endLine = location.startLine;
					location.endCol = location.startCol;
					location.endOffset = location.startOffset;
				}
				this._emitCurrentCharacterToken((_b = (_a = this.currentToken) === null || _a === void 0 ? void 0 : _a.location) !== null && _b !== void 0 ? _b : location);
				this.handler.onEof({
					type: TokenType.EOF,
					location
				});
				this.active = false;
			}
			/** Make the current character token one of `type`, emitting the current one if it has another type. */
			_ensureCharacterToken(type) {
				if (this.currentCharacterToken) {
					if (this.currentCharacterToken.type === type) return;
					this.currentLocation = this.getCurrentLocation(0);
					this._emitCurrentCharacterToken(this.currentLocation);
					this.preprocessor.dropParsedChunk();
				}
				this._createCharacterToken(type);
			}
			/** Emit the current input code point, read as `cp`. */
			_emitCodePoint(cp) {
				const type = isWhitespace(cp) ? TokenType.WHITESPACE_CHARACTER : cp === CODE_POINTS.NULL ? TokenType.NULL_CHARACTER : TokenType.CHARACTER;
				const token = this.currentCharacterToken;
				if (token === null || token.type !== type) this._ensureCharacterToken(type);
				this._extendRun(cp);
			}
			_emitChars(ch, cpOffset = 0) {
				if (this.options.sourceCodeLocationInfo && cpOffset !== 0 && this.currentCharacterToken && this.currentCharacterToken.type !== TokenType.CHARACTER) {
					this.currentLocation = this.getCurrentLocation(ch.length - 1 - cpOffset);
					this._emitCurrentCharacterToken(this.currentLocation);
					this._createCharacterToken(TokenType.CHARACTER);
				} else this._ensureCharacterToken(TokenType.CHARACTER);
				this._extendRunWith(ch, cpOffset);
			}
			_startCharacterReference() {
				this.returnState = this.state;
				this.state = State.CHARACTER_REFERENCE;
				this.entityStartPos = this.preprocessor.pos;
				this.entityDecoder.startEntity(this._isCharacterReferenceInAttribute() ? DecodingMode.Attribute : DecodingMode.Legacy);
			}
			_isCharacterReferenceInAttribute() {
				return this.returnState === State.ATTRIBUTE_VALUE_DOUBLE_QUOTED || this.returnState === State.ATTRIBUTE_VALUE_SINGLE_QUOTED || this.returnState === State.ATTRIBUTE_VALUE_UNQUOTED;
			}
			_flushCodePointConsumedAsCharacterReference(cp) {
				if (this._isCharacterReferenceInAttribute()) this._extendRun(cp);
				else this._emitCodePoint(cp);
			}
			_callState(cp) {
				switch (this.state) {
					case State.DATA:
						this._stateData(cp);
						break;
					case State.RCDATA:
						this._stateRcdata(cp);
						break;
					case State.RAWTEXT:
						this._stateRawtext(cp);
						break;
					case State.SCRIPT_DATA:
						this._stateScriptData(cp);
						break;
					case State.PLAINTEXT:
						this._statePlaintext(cp);
						break;
					case State.TAG_OPEN:
						this._stateTagOpen(cp);
						break;
					case State.END_TAG_OPEN:
						this._stateEndTagOpen(cp);
						break;
					case State.TAG_NAME:
						this._stateTagName(cp);
						break;
					case State.RCDATA_LESS_THAN_SIGN:
						this._stateRcdataLessThanSign(cp);
						break;
					case State.RCDATA_END_TAG_OPEN:
						this._stateRcdataEndTagOpen(cp);
						break;
					case State.RCDATA_END_TAG_NAME:
						this._stateRcdataEndTagName(cp);
						break;
					case State.RAWTEXT_LESS_THAN_SIGN:
						this._stateRawtextLessThanSign(cp);
						break;
					case State.RAWTEXT_END_TAG_OPEN:
						this._stateRawtextEndTagOpen(cp);
						break;
					case State.RAWTEXT_END_TAG_NAME:
						this._stateRawtextEndTagName(cp);
						break;
					case State.SCRIPT_DATA_LESS_THAN_SIGN:
						this._stateScriptDataLessThanSign(cp);
						break;
					case State.SCRIPT_DATA_END_TAG_OPEN:
						this._stateScriptDataEndTagOpen(cp);
						break;
					case State.SCRIPT_DATA_END_TAG_NAME:
						this._stateScriptDataEndTagName(cp);
						break;
					case State.SCRIPT_DATA_ESCAPE_START:
						this._stateScriptDataEscapeStart(cp);
						break;
					case State.SCRIPT_DATA_ESCAPE_START_DASH:
						this._stateScriptDataEscapeStartDash(cp);
						break;
					case State.SCRIPT_DATA_ESCAPED:
						this._stateScriptDataEscaped(cp);
						break;
					case State.SCRIPT_DATA_ESCAPED_DASH:
						this._stateScriptDataEscapedDash(cp);
						break;
					case State.SCRIPT_DATA_ESCAPED_DASH_DASH:
						this._stateScriptDataEscapedDashDash(cp);
						break;
					case State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN:
						this._stateScriptDataEscapedLessThanSign(cp);
						break;
					case State.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:
						this._stateScriptDataEscapedEndTagOpen(cp);
						break;
					case State.SCRIPT_DATA_ESCAPED_END_TAG_NAME:
						this._stateScriptDataEscapedEndTagName(cp);
						break;
					case State.SCRIPT_DATA_DOUBLE_ESCAPE_START:
						this._stateScriptDataDoubleEscapeStart(cp);
						break;
					case State.SCRIPT_DATA_DOUBLE_ESCAPED:
						this._stateScriptDataDoubleEscaped(cp);
						break;
					case State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH:
						this._stateScriptDataDoubleEscapedDash(cp);
						break;
					case State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH:
						this._stateScriptDataDoubleEscapedDashDash(cp);
						break;
					case State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN:
						this._stateScriptDataDoubleEscapedLessThanSign(cp);
						break;
					case State.SCRIPT_DATA_DOUBLE_ESCAPE_END:
						this._stateScriptDataDoubleEscapeEnd(cp);
						break;
					case State.BEFORE_ATTRIBUTE_NAME:
						this._stateBeforeAttributeName(cp);
						break;
					case State.ATTRIBUTE_NAME:
						this._stateAttributeName(cp);
						break;
					case State.AFTER_ATTRIBUTE_NAME:
						this._stateAfterAttributeName(cp);
						break;
					case State.BEFORE_ATTRIBUTE_VALUE:
						this._stateBeforeAttributeValue(cp);
						break;
					case State.ATTRIBUTE_VALUE_DOUBLE_QUOTED:
						this._stateAttributeValueDoubleQuoted(cp);
						break;
					case State.ATTRIBUTE_VALUE_SINGLE_QUOTED:
						this._stateAttributeValueSingleQuoted(cp);
						break;
					case State.ATTRIBUTE_VALUE_UNQUOTED:
						this._stateAttributeValueUnquoted(cp);
						break;
					case State.AFTER_ATTRIBUTE_VALUE_QUOTED:
						this._stateAfterAttributeValueQuoted(cp);
						break;
					case State.SELF_CLOSING_START_TAG:
						this._stateSelfClosingStartTag(cp);
						break;
					case State.BOGUS_COMMENT:
						this._stateBogusComment(cp);
						break;
					case State.MARKUP_DECLARATION_OPEN:
						this._stateMarkupDeclarationOpen(cp);
						break;
					case State.COMMENT_START:
						this._stateCommentStart(cp);
						break;
					case State.COMMENT_START_DASH:
						this._stateCommentStartDash(cp);
						break;
					case State.COMMENT:
						this._stateComment(cp);
						break;
					case State.COMMENT_LESS_THAN_SIGN:
						this._stateCommentLessThanSign(cp);
						break;
					case State.COMMENT_LESS_THAN_SIGN_BANG:
						this._stateCommentLessThanSignBang(cp);
						break;
					case State.COMMENT_LESS_THAN_SIGN_BANG_DASH:
						this._stateCommentLessThanSignBangDash(cp);
						break;
					case State.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH:
						this._stateCommentLessThanSignBangDashDash(cp);
						break;
					case State.COMMENT_END_DASH:
						this._stateCommentEndDash(cp);
						break;
					case State.COMMENT_END:
						this._stateCommentEnd(cp);
						break;
					case State.COMMENT_END_BANG:
						this._stateCommentEndBang(cp);
						break;
					case State.DOCTYPE:
						this._stateDoctype(cp);
						break;
					case State.BEFORE_DOCTYPE_NAME:
						this._stateBeforeDoctypeName(cp);
						break;
					case State.DOCTYPE_NAME:
						this._stateDoctypeName(cp);
						break;
					case State.AFTER_DOCTYPE_NAME:
						this._stateAfterDoctypeName(cp);
						break;
					case State.AFTER_DOCTYPE_PUBLIC_KEYWORD:
						this._stateAfterDoctypePublicKeyword(cp);
						break;
					case State.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER:
						this._stateBeforeDoctypePublicIdentifier(cp);
						break;
					case State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED:
						this._stateDoctypePublicIdentifierDoubleQuoted(cp);
						break;
					case State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED:
						this._stateDoctypePublicIdentifierSingleQuoted(cp);
						break;
					case State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER:
						this._stateAfterDoctypePublicIdentifier(cp);
						break;
					case State.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS:
						this._stateBetweenDoctypePublicAndSystemIdentifiers(cp);
						break;
					case State.AFTER_DOCTYPE_SYSTEM_KEYWORD:
						this._stateAfterDoctypeSystemKeyword(cp);
						break;
					case State.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER:
						this._stateBeforeDoctypeSystemIdentifier(cp);
						break;
					case State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED:
						this._stateDoctypeSystemIdentifierDoubleQuoted(cp);
						break;
					case State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED:
						this._stateDoctypeSystemIdentifierSingleQuoted(cp);
						break;
					case State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER:
						this._stateAfterDoctypeSystemIdentifier(cp);
						break;
					case State.BOGUS_DOCTYPE:
						this._stateBogusDoctype(cp);
						break;
					case State.CDATA_SECTION:
						this._stateCdataSection(cp);
						break;
					case State.CDATA_SECTION_BRACKET:
						this._stateCdataSectionBracket(cp);
						break;
					case State.CDATA_SECTION_END:
						this._stateCdataSectionEnd(cp);
						break;
					case State.CHARACTER_REFERENCE:
						this._stateCharacterReference();
						break;
					case State.AMBIGUOUS_AMPERSAND:
						this._stateAmbiguousAmpersand(cp);
						break;
					default: throw new Error("Unknown state");
				}
			}
			_stateData(cp) {
				switch (cp) {
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.TAG_OPEN;
						break;
					case CODE_POINTS.AMPERSAND:
						this._startCharacterReference();
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._emitCodePoint(cp);
						break;
					case CODE_POINTS.EOF:
						this._emitEOFToken();
						break;
					default: this._emitCodePoint(cp);
				}
			}
			_stateRcdata(cp) {
				switch (cp) {
					case CODE_POINTS.AMPERSAND:
						this._startCharacterReference();
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.RCDATA_LESS_THAN_SIGN;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._emitEOFToken();
						break;
					default: this._emitCodePoint(cp);
				}
			}
			_stateRawtext(cp) {
				switch (cp) {
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.RAWTEXT_LESS_THAN_SIGN;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._emitEOFToken();
						break;
					default: this._emitCodePoint(cp);
				}
			}
			_stateScriptData(cp) {
				switch (cp) {
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.SCRIPT_DATA_LESS_THAN_SIGN;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._emitEOFToken();
						break;
					default: this._emitCodePoint(cp);
				}
			}
			_statePlaintext(cp) {
				switch (cp) {
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._emitEOFToken();
						break;
					default: this._emitCodePoint(cp);
				}
			}
			_stateTagOpen(cp) {
				if (isAsciiLetter(cp)) {
					this._createStartTagToken();
					this.state = State.TAG_NAME;
					this._stateTagName(cp);
				} else switch (cp) {
					case CODE_POINTS.EXCLAMATION_MARK:
						this.state = State.MARKUP_DECLARATION_OPEN;
						break;
					case CODE_POINTS.SOLIDUS:
						this.state = State.END_TAG_OPEN;
						break;
					case CODE_POINTS.QUESTION_MARK:
						this._err(ERR.unexpectedQuestionMarkInsteadOfTagName);
						this._createCommentToken(1);
						this.state = State.BOGUS_COMMENT;
						this._stateBogusComment(cp);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofBeforeTagName);
						this._emitChars("<", -1);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.invalidFirstCharacterOfTagName);
						this._emitChars("<", -1);
						this.state = State.DATA;
						this._stateData(cp);
				}
			}
			_stateEndTagOpen(cp) {
				if (isAsciiLetter(cp)) {
					this._createEndTagToken();
					this.state = State.TAG_NAME;
					this._stateTagName(cp);
				} else switch (cp) {
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.missingEndTagName);
						this.state = State.DATA;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofBeforeTagName);
						this._emitChars("</", -1);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.invalidFirstCharacterOfTagName);
						this._createCommentToken(2);
						this.state = State.BOGUS_COMMENT;
						this._stateBogusComment(cp);
				}
			}
			_stateTagName(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this.state = State.BEFORE_ATTRIBUTE_NAME;
						break;
					case CODE_POINTS.SOLIDUS:
						this.state = State.SELF_CLOSING_START_TAG;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.DATA;
						this.emitCurrentTagToken();
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						token.tagName += "�";
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInTag);
						this._emitEOFToken();
						break;
					default: token.tagName += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
				}
			}
			_stateRcdataLessThanSign(cp) {
				if (cp === CODE_POINTS.SOLIDUS) this.state = State.RCDATA_END_TAG_OPEN;
				else {
					this._emitChars("<", -1);
					this.state = State.RCDATA;
					this._stateRcdata(cp);
				}
			}
			_stateRcdataEndTagOpen(cp) {
				if (isAsciiLetter(cp)) {
					this.state = State.RCDATA_END_TAG_NAME;
					this._stateRcdataEndTagName(cp);
				} else {
					this._emitChars("</", -1);
					this.state = State.RCDATA;
					this._stateRcdata(cp);
				}
			}
			handleSpecialEndTag(_cp) {
				if (!this.preprocessor.startsWith(this.lastStartTagName, false)) return !this._ensureHibernation();
				this._createEndTagToken();
				const token = this.currentToken;
				token.tagName = this.lastStartTagName;
				switch (this.preprocessor.peek(this.lastStartTagName.length)) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this._advanceBy(this.lastStartTagName.length);
						this.state = State.BEFORE_ATTRIBUTE_NAME;
						return false;
					case CODE_POINTS.SOLIDUS:
						this._advanceBy(this.lastStartTagName.length);
						this.state = State.SELF_CLOSING_START_TAG;
						return false;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._advanceBy(this.lastStartTagName.length);
						this.emitCurrentTagToken();
						this.state = State.DATA;
						return false;
					default:
						this.currentToken = null;
						return !this._ensureHibernation();
				}
			}
			_stateRcdataEndTagName(cp) {
				if (this.handleSpecialEndTag(cp)) {
					this._emitChars("</", -1);
					this.state = State.RCDATA;
					this._stateRcdata(cp);
				}
			}
			_stateRawtextLessThanSign(cp) {
				if (cp === CODE_POINTS.SOLIDUS) this.state = State.RAWTEXT_END_TAG_OPEN;
				else {
					this._emitChars("<", -1);
					this.state = State.RAWTEXT;
					this._stateRawtext(cp);
				}
			}
			_stateRawtextEndTagOpen(cp) {
				if (isAsciiLetter(cp)) {
					this.state = State.RAWTEXT_END_TAG_NAME;
					this._stateRawtextEndTagName(cp);
				} else {
					this._emitChars("</", -1);
					this.state = State.RAWTEXT;
					this._stateRawtext(cp);
				}
			}
			_stateRawtextEndTagName(cp) {
				if (this.handleSpecialEndTag(cp)) {
					this._emitChars("</", -1);
					this.state = State.RAWTEXT;
					this._stateRawtext(cp);
				}
			}
			_stateScriptDataLessThanSign(cp) {
				switch (cp) {
					case CODE_POINTS.SOLIDUS:
						this.state = State.SCRIPT_DATA_END_TAG_OPEN;
						break;
					case CODE_POINTS.EXCLAMATION_MARK:
						this.state = State.SCRIPT_DATA_ESCAPE_START;
						this._emitChars("<!");
						break;
					default:
						this._emitChars("<", -1);
						this.state = State.SCRIPT_DATA;
						this._stateScriptData(cp);
				}
			}
			_stateScriptDataEndTagOpen(cp) {
				if (isAsciiLetter(cp)) {
					this.state = State.SCRIPT_DATA_END_TAG_NAME;
					this._stateScriptDataEndTagName(cp);
				} else {
					this._emitChars("</", -1);
					this.state = State.SCRIPT_DATA;
					this._stateScriptData(cp);
				}
			}
			_stateScriptDataEndTagName(cp) {
				if (this.handleSpecialEndTag(cp)) {
					this._emitChars("</", -1);
					this.state = State.SCRIPT_DATA;
					this._stateScriptData(cp);
				}
			}
			_stateScriptDataEscapeStart(cp) {
				if (cp === CODE_POINTS.HYPHEN_MINUS) {
					this.state = State.SCRIPT_DATA_ESCAPE_START_DASH;
					this._emitChars("-");
				} else {
					this.state = State.SCRIPT_DATA;
					this._stateScriptData(cp);
				}
			}
			_stateScriptDataEscapeStartDash(cp) {
				if (cp === CODE_POINTS.HYPHEN_MINUS) {
					this.state = State.SCRIPT_DATA_ESCAPED_DASH_DASH;
					this._emitChars("-");
				} else {
					this.state = State.SCRIPT_DATA;
					this._stateScriptData(cp);
				}
			}
			_stateScriptDataEscaped(cp) {
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this.state = State.SCRIPT_DATA_ESCAPED_DASH;
						this._emitChars("-");
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInScriptHtmlCommentLikeText);
						this._emitEOFToken();
						break;
					default: this._emitCodePoint(cp);
				}
			}
			_stateScriptDataEscapedDash(cp) {
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this.state = State.SCRIPT_DATA_ESCAPED_DASH_DASH;
						this._emitChars("-");
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this.state = State.SCRIPT_DATA_ESCAPED;
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInScriptHtmlCommentLikeText);
						this._emitEOFToken();
						break;
					default:
						this.state = State.SCRIPT_DATA_ESCAPED;
						this._emitCodePoint(cp);
				}
			}
			_stateScriptDataEscapedDashDash(cp) {
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this._emitChars("-");
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.SCRIPT_DATA;
						this._emitChars(">");
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this.state = State.SCRIPT_DATA_ESCAPED;
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInScriptHtmlCommentLikeText);
						this._emitEOFToken();
						break;
					default:
						this.state = State.SCRIPT_DATA_ESCAPED;
						this._emitCodePoint(cp);
				}
			}
			_stateScriptDataEscapedLessThanSign(cp) {
				if (cp === CODE_POINTS.SOLIDUS) this.state = State.SCRIPT_DATA_ESCAPED_END_TAG_OPEN;
				else if (isAsciiLetter(cp)) {
					this._emitChars("<", -1);
					this.state = State.SCRIPT_DATA_DOUBLE_ESCAPE_START;
					this._stateScriptDataDoubleEscapeStart(cp);
				} else {
					this._emitChars("<", -1);
					this.state = State.SCRIPT_DATA_ESCAPED;
					this._stateScriptDataEscaped(cp);
				}
			}
			_stateScriptDataEscapedEndTagOpen(cp) {
				if (isAsciiLetter(cp)) {
					this.state = State.SCRIPT_DATA_ESCAPED_END_TAG_NAME;
					this._stateScriptDataEscapedEndTagName(cp);
				} else {
					this._emitChars("</", -1);
					this.state = State.SCRIPT_DATA_ESCAPED;
					this._stateScriptDataEscaped(cp);
				}
			}
			_stateScriptDataEscapedEndTagName(cp) {
				if (this.handleSpecialEndTag(cp)) {
					this._emitChars("</", -1);
					this.state = State.SCRIPT_DATA_ESCAPED;
					this._stateScriptDataEscaped(cp);
				}
			}
			_stateScriptDataDoubleEscapeStart(cp) {
				if (this.preprocessor.startsWith(SEQUENCES.SCRIPT, false) && isScriptDataDoubleEscapeSequenceEnd(this.preprocessor.peek(SEQUENCES.SCRIPT.length))) {
					this._emitCodePoint(cp);
					for (let i = 0; i < SEQUENCES.SCRIPT.length; i++) this._emitCodePoint(this._consume());
					this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
				} else if (!this._ensureHibernation()) {
					this.state = State.SCRIPT_DATA_ESCAPED;
					this._stateScriptDataEscaped(cp);
				}
			}
			_stateScriptDataDoubleEscaped(cp) {
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH;
						this._emitChars("-");
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
						this._emitChars("<");
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInScriptHtmlCommentLikeText);
						this._emitEOFToken();
						break;
					default: this._emitCodePoint(cp);
				}
			}
			_stateScriptDataDoubleEscapedDash(cp) {
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH;
						this._emitChars("-");
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
						this._emitChars("<");
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInScriptHtmlCommentLikeText);
						this._emitEOFToken();
						break;
					default:
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
						this._emitCodePoint(cp);
				}
			}
			_stateScriptDataDoubleEscapedDashDash(cp) {
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this._emitChars("-");
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
						this._emitChars("<");
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.SCRIPT_DATA;
						this._emitChars(">");
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
						this._emitChars("�");
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInScriptHtmlCommentLikeText);
						this._emitEOFToken();
						break;
					default:
						this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
						this._emitCodePoint(cp);
				}
			}
			_stateScriptDataDoubleEscapedLessThanSign(cp) {
				if (cp === CODE_POINTS.SOLIDUS) {
					this.state = State.SCRIPT_DATA_DOUBLE_ESCAPE_END;
					this._emitChars("/");
				} else {
					this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
					this._stateScriptDataDoubleEscaped(cp);
				}
			}
			_stateScriptDataDoubleEscapeEnd(cp) {
				if (this.preprocessor.startsWith(SEQUENCES.SCRIPT, false) && isScriptDataDoubleEscapeSequenceEnd(this.preprocessor.peek(SEQUENCES.SCRIPT.length))) {
					this._emitCodePoint(cp);
					for (let i = 0; i < SEQUENCES.SCRIPT.length; i++) this._emitCodePoint(this._consume());
					this.state = State.SCRIPT_DATA_ESCAPED;
				} else if (!this._ensureHibernation()) {
					this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
					this._stateScriptDataDoubleEscaped(cp);
				}
			}
			_stateBeforeAttributeName(cp) {
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.SOLIDUS:
					case CODE_POINTS.GREATER_THAN_SIGN:
					case CODE_POINTS.EOF:
						this.state = State.AFTER_ATTRIBUTE_NAME;
						this._stateAfterAttributeName(cp);
						break;
					case CODE_POINTS.EQUALS_SIGN:
						this._err(ERR.unexpectedEqualsSignBeforeAttributeName);
						this._createAttr("=");
						this.state = State.ATTRIBUTE_NAME;
						break;
					default:
						this._createAttr("");
						this.state = State.ATTRIBUTE_NAME;
						this._stateAttributeName(cp);
				}
			}
			_stateAttributeName(cp) {
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
					case CODE_POINTS.SOLIDUS:
					case CODE_POINTS.GREATER_THAN_SIGN:
					case CODE_POINTS.EOF:
						this._leaveAttrName();
						this.state = State.AFTER_ATTRIBUTE_NAME;
						this._stateAfterAttributeName(cp);
						break;
					case CODE_POINTS.EQUALS_SIGN:
						this._leaveAttrName();
						this.state = State.BEFORE_ATTRIBUTE_VALUE;
						break;
					case CODE_POINTS.QUOTATION_MARK:
					case CODE_POINTS.APOSTROPHE:
					case CODE_POINTS.LESS_THAN_SIGN:
						this._err(ERR.unexpectedCharacterInAttributeName);
						this.currentAttr.name += String.fromCodePoint(cp);
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this.currentAttr.name += "�";
						break;
					default: this.currentAttr.name += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
				}
			}
			_stateAfterAttributeName(cp) {
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.SOLIDUS:
						this.state = State.SELF_CLOSING_START_TAG;
						break;
					case CODE_POINTS.EQUALS_SIGN:
						this.state = State.BEFORE_ATTRIBUTE_VALUE;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.DATA;
						this.emitCurrentTagToken();
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInTag);
						this._emitEOFToken();
						break;
					default:
						this._createAttr("");
						this.state = State.ATTRIBUTE_NAME;
						this._stateAttributeName(cp);
				}
			}
			_stateBeforeAttributeValue(cp) {
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.QUOTATION_MARK:
						this.state = State.ATTRIBUTE_VALUE_DOUBLE_QUOTED;
						break;
					case CODE_POINTS.APOSTROPHE:
						this.state = State.ATTRIBUTE_VALUE_SINGLE_QUOTED;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.missingAttributeValue);
						this.state = State.DATA;
						this.emitCurrentTagToken();
						break;
					default:
						this.state = State.ATTRIBUTE_VALUE_UNQUOTED;
						this._stateAttributeValueUnquoted(cp);
				}
			}
			_stateAttributeValueDoubleQuoted(cp) {
				switch (cp) {
					case CODE_POINTS.QUOTATION_MARK:
						this.state = State.AFTER_ATTRIBUTE_VALUE_QUOTED;
						break;
					case CODE_POINTS.AMPERSAND:
						this._startCharacterReference();
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._extendRunWith("�", 0);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInTag);
						this._emitEOFToken();
						break;
					default: this._extendRun(cp);
				}
			}
			_stateAttributeValueSingleQuoted(cp) {
				switch (cp) {
					case CODE_POINTS.APOSTROPHE:
						this.state = State.AFTER_ATTRIBUTE_VALUE_QUOTED;
						break;
					case CODE_POINTS.AMPERSAND:
						this._startCharacterReference();
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._extendRunWith("�", 0);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInTag);
						this._emitEOFToken();
						break;
					default: this._extendRun(cp);
				}
			}
			_stateAttributeValueUnquoted(cp) {
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this._leaveAttrValue();
						this.state = State.BEFORE_ATTRIBUTE_NAME;
						break;
					case CODE_POINTS.AMPERSAND:
						this._startCharacterReference();
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._leaveAttrValue();
						this.state = State.DATA;
						this.emitCurrentTagToken();
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._extendRunWith("�", 0);
						break;
					case CODE_POINTS.QUOTATION_MARK:
					case CODE_POINTS.APOSTROPHE:
					case CODE_POINTS.LESS_THAN_SIGN:
					case CODE_POINTS.EQUALS_SIGN:
					case CODE_POINTS.GRAVE_ACCENT:
						this._err(ERR.unexpectedCharacterInUnquotedAttributeValue);
						this._extendRun(cp);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInTag);
						this._emitEOFToken();
						break;
					default: this._extendRun(cp);
				}
			}
			_stateAfterAttributeValueQuoted(cp) {
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this._leaveAttrValue();
						this.state = State.BEFORE_ATTRIBUTE_NAME;
						break;
					case CODE_POINTS.SOLIDUS:
						this._leaveAttrValue();
						this.state = State.SELF_CLOSING_START_TAG;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._leaveAttrValue();
						this.state = State.DATA;
						this.emitCurrentTagToken();
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInTag);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.missingWhitespaceBetweenAttributes);
						this._leaveAttrValue();
						this.state = State.BEFORE_ATTRIBUTE_NAME;
						this._stateBeforeAttributeName(cp);
				}
			}
			_stateSelfClosingStartTag(cp) {
				switch (cp) {
					case CODE_POINTS.GREATER_THAN_SIGN: {
						const token = this.currentToken;
						token.selfClosing = true;
						this.state = State.DATA;
						this.emitCurrentTagToken();
						break;
					}
					case CODE_POINTS.EOF:
						this._err(ERR.eofInTag);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.unexpectedSolidusInTag);
						this.state = State.BEFORE_ATTRIBUTE_NAME;
						this._stateBeforeAttributeName(cp);
				}
			}
			_stateBogusComment(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.DATA;
						this.emitCurrentComment(token);
						break;
					case CODE_POINTS.EOF:
						this.emitCurrentComment(token);
						this._emitEOFToken();
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._extendRunWith("�", 0);
						break;
					default: this._extendRun(cp);
				}
			}
			_stateMarkupDeclarationOpen(cp) {
				if (this._consumeSequenceIfMatch(SEQUENCES.DASH_DASH, true)) {
					this._createCommentToken(SEQUENCES.DASH_DASH.length + 1);
					this.state = State.COMMENT_START;
				} else if (this._consumeSequenceIfMatch(SEQUENCES.DOCTYPE, false)) {
					this.currentLocation = this.getCurrentLocation(SEQUENCES.DOCTYPE.length + 1);
					this.state = State.DOCTYPE;
				} else if (this._consumeSequenceIfMatch(SEQUENCES.CDATA_START, true)) if (this.inForeignNode) this.state = State.CDATA_SECTION;
				else {
					this._err(ERR.cdataInHtmlContent);
					this._createCommentToken(SEQUENCES.CDATA_START.length + 1);
					this.currentToken.data = "[CDATA[";
					this.state = State.BOGUS_COMMENT;
				}
				else if (!this._ensureHibernation()) {
					this._err(ERR.incorrectlyOpenedComment);
					this._createCommentToken(2);
					this.state = State.BOGUS_COMMENT;
					this._stateBogusComment(cp);
				}
			}
			_stateCommentStart(cp) {
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this.state = State.COMMENT_START_DASH;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN: {
						this._err(ERR.abruptClosingOfEmptyComment);
						this.state = State.DATA;
						const token = this.currentToken;
						this.emitCurrentComment(token);
						break;
					}
					default:
						this.state = State.COMMENT;
						this._stateComment(cp);
				}
			}
			_stateCommentStartDash(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this.state = State.COMMENT_END;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.abruptClosingOfEmptyComment);
						this.state = State.DATA;
						this.emitCurrentComment(token);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInComment);
						this.emitCurrentComment(token);
						this._emitEOFToken();
						break;
					default:
						this._extendRunWith("-", -1);
						this.state = State.COMMENT;
						this._stateComment(cp);
				}
			}
			_stateComment(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this.state = State.COMMENT_END_DASH;
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this._extendRunWith("<", 0);
						this.state = State.COMMENT_LESS_THAN_SIGN;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._extendRunWith("�", 0);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInComment);
						this.emitCurrentComment(token);
						this._emitEOFToken();
						break;
					default: this._extendRun(cp);
				}
			}
			_stateCommentLessThanSign(cp) {
				switch (cp) {
					case CODE_POINTS.EXCLAMATION_MARK:
						this._extendRunWith("!", 0);
						this.state = State.COMMENT_LESS_THAN_SIGN_BANG;
						break;
					case CODE_POINTS.LESS_THAN_SIGN:
						this._extendRunWith("<", 0);
						break;
					default:
						this.state = State.COMMENT;
						this._stateComment(cp);
				}
			}
			_stateCommentLessThanSignBang(cp) {
				if (cp === CODE_POINTS.HYPHEN_MINUS) this.state = State.COMMENT_LESS_THAN_SIGN_BANG_DASH;
				else {
					this.state = State.COMMENT;
					this._stateComment(cp);
				}
			}
			_stateCommentLessThanSignBangDash(cp) {
				if (cp === CODE_POINTS.HYPHEN_MINUS) this.state = State.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH;
				else {
					this.state = State.COMMENT_END_DASH;
					this._stateCommentEndDash(cp);
				}
			}
			_stateCommentLessThanSignBangDashDash(cp) {
				if (cp !== CODE_POINTS.GREATER_THAN_SIGN && cp !== CODE_POINTS.EOF) this._err(ERR.nestedComment);
				this.state = State.COMMENT_END;
				this._stateCommentEnd(cp);
			}
			_stateCommentEndDash(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this.state = State.COMMENT_END;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInComment);
						this.emitCurrentComment(token);
						this._emitEOFToken();
						break;
					default:
						this._extendRunWith("-", -1);
						this.state = State.COMMENT;
						this._stateComment(cp);
				}
			}
			_stateCommentEnd(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.DATA;
						this.emitCurrentComment(token);
						break;
					case CODE_POINTS.EXCLAMATION_MARK:
						this.state = State.COMMENT_END_BANG;
						break;
					case CODE_POINTS.HYPHEN_MINUS:
						this._extendRunWith("-", -2);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInComment);
						this.emitCurrentComment(token);
						this._emitEOFToken();
						break;
					default:
						this._extendRunWith("--", -1);
						this.state = State.COMMENT;
						this._stateComment(cp);
				}
			}
			_stateCommentEndBang(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.HYPHEN_MINUS:
						this._extendRunWith("--!", -1);
						this.state = State.COMMENT_END_DASH;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.incorrectlyClosedComment);
						this.state = State.DATA;
						this.emitCurrentComment(token);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInComment);
						this.emitCurrentComment(token);
						this._emitEOFToken();
						break;
					default:
						this._extendRunWith("--!", -1);
						this.state = State.COMMENT;
						this._stateComment(cp);
				}
			}
			_stateDoctype(cp) {
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this.state = State.BEFORE_DOCTYPE_NAME;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.BEFORE_DOCTYPE_NAME;
						this._stateBeforeDoctypeName(cp);
						break;
					case CODE_POINTS.EOF: {
						this._err(ERR.eofInDoctype);
						this._createDoctypeToken(null);
						const token = this.currentToken;
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					}
					default:
						this._err(ERR.missingWhitespaceBeforeDoctypeName);
						this.state = State.BEFORE_DOCTYPE_NAME;
						this._stateBeforeDoctypeName(cp);
				}
			}
			_stateBeforeDoctypeName(cp) {
				if (isAsciiUpper(cp)) {
					this._createDoctypeToken(String.fromCharCode(toAsciiLower(cp)));
					this.state = State.DOCTYPE_NAME;
				} else switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						this._createDoctypeToken("�");
						this.state = State.DOCTYPE_NAME;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN: {
						this._err(ERR.missingDoctypeName);
						this._createDoctypeToken(null);
						const token = this.currentToken;
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this.state = State.DATA;
						break;
					}
					case CODE_POINTS.EOF: {
						this._err(ERR.eofInDoctype);
						this._createDoctypeToken(null);
						const token = this.currentToken;
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					}
					default:
						this._createDoctypeToken(String.fromCodePoint(cp));
						this.state = State.DOCTYPE_NAME;
				}
			}
			_stateDoctypeName(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this.state = State.AFTER_DOCTYPE_NAME;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.DATA;
						this.emitCurrentDoctype(token);
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						token.name += "�";
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default: token.name += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
				}
			}
			_stateAfterDoctypeName(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.DATA;
						this.emitCurrentDoctype(token);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default: if (this._consumeSequenceIfMatch(SEQUENCES.PUBLIC, false)) this.state = State.AFTER_DOCTYPE_PUBLIC_KEYWORD;
					else if (this._consumeSequenceIfMatch(SEQUENCES.SYSTEM, false)) this.state = State.AFTER_DOCTYPE_SYSTEM_KEYWORD;
					else if (!this._ensureHibernation()) {
						this._err(ERR.invalidCharacterSequenceAfterDoctypeName);
						token.forceQuirks = true;
						this.state = State.BOGUS_DOCTYPE;
						this._stateBogusDoctype(cp);
					}
				}
			}
			_stateAfterDoctypePublicKeyword(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this.state = State.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER;
						break;
					case CODE_POINTS.QUOTATION_MARK:
						this._err(ERR.missingWhitespaceAfterDoctypePublicKeyword);
						token.publicId = "";
						this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
						break;
					case CODE_POINTS.APOSTROPHE:
						this._err(ERR.missingWhitespaceAfterDoctypePublicKeyword);
						token.publicId = "";
						this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.missingDoctypePublicIdentifier);
						token.forceQuirks = true;
						this.state = State.DATA;
						this.emitCurrentDoctype(token);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.missingQuoteBeforeDoctypePublicIdentifier);
						token.forceQuirks = true;
						this.state = State.BOGUS_DOCTYPE;
						this._stateBogusDoctype(cp);
				}
			}
			_stateBeforeDoctypePublicIdentifier(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.QUOTATION_MARK:
						token.publicId = "";
						this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
						break;
					case CODE_POINTS.APOSTROPHE:
						token.publicId = "";
						this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.missingDoctypePublicIdentifier);
						token.forceQuirks = true;
						this.state = State.DATA;
						this.emitCurrentDoctype(token);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.missingQuoteBeforeDoctypePublicIdentifier);
						token.forceQuirks = true;
						this.state = State.BOGUS_DOCTYPE;
						this._stateBogusDoctype(cp);
				}
			}
			_stateDoctypePublicIdentifierDoubleQuoted(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.QUOTATION_MARK:
						this.state = State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						token.publicId += "�";
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.abruptDoctypePublicIdentifier);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this.state = State.DATA;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default: token.publicId += String.fromCodePoint(cp);
				}
			}
			_stateDoctypePublicIdentifierSingleQuoted(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.APOSTROPHE:
						this.state = State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						token.publicId += "�";
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.abruptDoctypePublicIdentifier);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this.state = State.DATA;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default: token.publicId += String.fromCodePoint(cp);
				}
			}
			_stateAfterDoctypePublicIdentifier(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this.state = State.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.DATA;
						this.emitCurrentDoctype(token);
						break;
					case CODE_POINTS.QUOTATION_MARK:
						this._err(ERR.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers);
						token.systemId = "";
						this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
						break;
					case CODE_POINTS.APOSTROPHE:
						this._err(ERR.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers);
						token.systemId = "";
						this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
						token.forceQuirks = true;
						this.state = State.BOGUS_DOCTYPE;
						this._stateBogusDoctype(cp);
				}
			}
			_stateBetweenDoctypePublicAndSystemIdentifiers(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.emitCurrentDoctype(token);
						this.state = State.DATA;
						break;
					case CODE_POINTS.QUOTATION_MARK:
						token.systemId = "";
						this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
						break;
					case CODE_POINTS.APOSTROPHE:
						token.systemId = "";
						this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
						token.forceQuirks = true;
						this.state = State.BOGUS_DOCTYPE;
						this._stateBogusDoctype(cp);
				}
			}
			_stateAfterDoctypeSystemKeyword(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED:
						this.state = State.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER;
						break;
					case CODE_POINTS.QUOTATION_MARK:
						this._err(ERR.missingWhitespaceAfterDoctypeSystemKeyword);
						token.systemId = "";
						this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
						break;
					case CODE_POINTS.APOSTROPHE:
						this._err(ERR.missingWhitespaceAfterDoctypeSystemKeyword);
						token.systemId = "";
						this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.missingDoctypeSystemIdentifier);
						token.forceQuirks = true;
						this.state = State.DATA;
						this.emitCurrentDoctype(token);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
						token.forceQuirks = true;
						this.state = State.BOGUS_DOCTYPE;
						this._stateBogusDoctype(cp);
				}
			}
			_stateBeforeDoctypeSystemIdentifier(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.QUOTATION_MARK:
						token.systemId = "";
						this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
						break;
					case CODE_POINTS.APOSTROPHE:
						token.systemId = "";
						this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.missingDoctypeSystemIdentifier);
						token.forceQuirks = true;
						this.state = State.DATA;
						this.emitCurrentDoctype(token);
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
						token.forceQuirks = true;
						this.state = State.BOGUS_DOCTYPE;
						this._stateBogusDoctype(cp);
				}
			}
			_stateDoctypeSystemIdentifierDoubleQuoted(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.QUOTATION_MARK:
						this.state = State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						token.systemId += "�";
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.abruptDoctypeSystemIdentifier);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this.state = State.DATA;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default: token.systemId += String.fromCodePoint(cp);
				}
			}
			_stateDoctypeSystemIdentifierSingleQuoted(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.APOSTROPHE:
						this.state = State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						token.systemId += "�";
						break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this._err(ERR.abruptDoctypeSystemIdentifier);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this.state = State.DATA;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default: token.systemId += String.fromCodePoint(cp);
				}
			}
			_stateAfterDoctypeSystemIdentifier(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.SPACE:
					case CODE_POINTS.LINE_FEED:
					case CODE_POINTS.TABULATION:
					case CODE_POINTS.FORM_FEED: break;
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.emitCurrentDoctype(token);
						this.state = State.DATA;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInDoctype);
						token.forceQuirks = true;
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default:
						this._err(ERR.unexpectedCharacterAfterDoctypeSystemIdentifier);
						this.state = State.BOGUS_DOCTYPE;
						this._stateBogusDoctype(cp);
				}
			}
			_stateBogusDoctype(cp) {
				const token = this.currentToken;
				switch (cp) {
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.emitCurrentDoctype(token);
						this.state = State.DATA;
						break;
					case CODE_POINTS.NULL:
						this._err(ERR.unexpectedNullCharacter);
						break;
					case CODE_POINTS.EOF:
						this.emitCurrentDoctype(token);
						this._emitEOFToken();
						break;
					default:
				}
			}
			_stateCdataSection(cp) {
				switch (cp) {
					case CODE_POINTS.RIGHT_SQUARE_BRACKET:
						this.state = State.CDATA_SECTION_BRACKET;
						break;
					case CODE_POINTS.EOF:
						this._err(ERR.eofInCdata);
						this._emitEOFToken();
						break;
					default: this._emitCodePoint(cp);
				}
			}
			_stateCdataSectionBracket(cp) {
				if (cp === CODE_POINTS.RIGHT_SQUARE_BRACKET) this.state = State.CDATA_SECTION_END;
				else {
					this._emitChars("]", -1);
					this.state = State.CDATA_SECTION;
					this._stateCdataSection(cp);
				}
			}
			_stateCdataSectionEnd(cp) {
				switch (cp) {
					case CODE_POINTS.GREATER_THAN_SIGN:
						this.state = State.DATA;
						break;
					case CODE_POINTS.RIGHT_SQUARE_BRACKET:
						this._emitChars("]", -2);
						break;
					default:
						this._emitChars("]]", -1);
						this.state = State.CDATA_SECTION;
						this._stateCdataSection(cp);
				}
			}
			_stateCharacterReference() {
				let length = this.entityDecoder.write(this.preprocessor.html, this.preprocessor.pos);
				if (length < 0) if (this.preprocessor.lastChunkWritten) length = this.entityDecoder.end();
				else {
					this.active = false;
					this.preprocessor.pos = this.preprocessor.html.length - 1;
					this.consumedAfterSnapshot = 0;
					this.preprocessor.endOfChunkHit = true;
					return;
				}
				if (length === 0) {
					this.preprocessor.pos = this.entityStartPos;
					this._flushCodePointConsumedAsCharacterReference(CODE_POINTS.AMPERSAND);
					this.state = !this._isCharacterReferenceInAttribute() && isAsciiAlphaNumeric(this.preprocessor.peek(1)) ? State.AMBIGUOUS_AMPERSAND : this.returnState;
				} else this.state = this.returnState;
			}
			_stateAmbiguousAmpersand(cp) {
				if (isAsciiAlphaNumeric(cp)) this._flushCodePointConsumedAsCharacterReference(cp);
				else {
					if (cp === CODE_POINTS.SEMICOLON) this._err(ERR.unknownNamedCharacterReference);
					this.state = this.returnState;
					this._callState(cp);
				}
			}
		};
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/parser/open-element-stack.js
		const IMPLICIT_END_TAG_REQUIRED = /* @__PURE__ */ new Set([
			TAG_ID.DD,
			TAG_ID.DT,
			TAG_ID.LI,
			TAG_ID.OPTGROUP,
			TAG_ID.OPTION,
			TAG_ID.P,
			TAG_ID.RB,
			TAG_ID.RP,
			TAG_ID.RT,
			TAG_ID.RTC
		]);
		const IMPLICIT_END_TAG_REQUIRED_THOROUGHLY = /* @__PURE__ */ new Set([
			...IMPLICIT_END_TAG_REQUIRED,
			TAG_ID.CAPTION,
			TAG_ID.COLGROUP,
			TAG_ID.TBODY,
			TAG_ID.TD,
			TAG_ID.TFOOT,
			TAG_ID.TH,
			TAG_ID.THEAD,
			TAG_ID.TR
		]);
		/** A stack this deep starts to index its elements; a shallower one is cheaper to scan than to index. */
		const INDEX_DEPTH = 64;
		const SVG_KEYS = 256;
		const MATHML_KEYS = 512;
		const NAME_KEYS = 768;
		const NUMBERED_HEADERS = [
			TAG_ID.H1,
			TAG_ID.H2,
			TAG_ID.H3,
			TAG_ID.H4,
			TAG_ID.H5,
			TAG_ID.H6
		];
		const TABLE_BODIES = [
			TAG_ID.TBODY,
			TAG_ID.TFOOT,
			TAG_ID.THEAD
		];
		const TABLE_ROW_CONTEXT = [
			TAG_ID.TR,
			TAG_ID.TEMPLATE,
			TAG_ID.HTML
		];
		const TABLE_BODY_CONTEXT = [
			...TABLE_BODIES,
			TAG_ID.TEMPLATE,
			TAG_ID.HTML
		];
		const TABLE_CONTEXT = [
			TAG_ID.TABLE,
			TAG_ID.TEMPLATE,
			TAG_ID.HTML
		];
		const TABLE_CELLS = [TAG_ID.TD, TAG_ID.TH];
		const SPECIAL = 1;
		const LIST_ITEM_BOUNDARY = 2;
		const SCOPE = 4;
		const LIST_ITEM_SCOPE = 8;
		const BUTTON_SCOPE = 16;
		const TABLE_SCOPE = 32;
		const KEY_CLASSES = new Uint8Array(NAME_KEYS);
		for (const [ns, offset] of [
			[NS$1.HTML, 0],
			[NS$1.SVG, SVG_KEYS],
			[NS$1.MATHML, MATHML_KEYS]
		]) for (const tn of SPECIAL_ELEMENTS[ns]) KEY_CLASSES[offset + tn] = ns === NS$1.HTML && (tn === TAG_ID.ADDRESS || tn === TAG_ID.DIV || tn === TAG_ID.P) ? SPECIAL : 3;
		for (const key of [
			TAG_ID.APPLET,
			TAG_ID.CAPTION,
			TAG_ID.HTML,
			TAG_ID.MARQUEE,
			TAG_ID.OBJECT,
			TAG_ID.TABLE,
			TAG_ID.TD,
			TAG_ID.TEMPLATE,
			TAG_ID.TH,
			SVG_KEYS + TAG_ID.DESC,
			SVG_KEYS + TAG_ID.FOREIGN_OBJECT,
			SVG_KEYS + TAG_ID.TITLE,
			MATHML_KEYS + TAG_ID.ANNOTATION_XML,
			MATHML_KEYS + TAG_ID.MI,
			MATHML_KEYS + TAG_ID.MN,
			MATHML_KEYS + TAG_ID.MO,
			MATHML_KEYS + TAG_ID.MS,
			MATHML_KEYS + TAG_ID.MTEXT
		]) KEY_CLASSES[key] |= 28;
		KEY_CLASSES[TAG_ID.OL] |= LIST_ITEM_SCOPE;
		KEY_CLASSES[TAG_ID.UL] |= LIST_ITEM_SCOPE;
		KEY_CLASSES[TAG_ID.BUTTON] |= BUTTON_SCOPE;
		KEY_CLASSES[TAG_ID.TABLE] |= TABLE_SCOPE;
		KEY_CLASSES[TAG_ID.HTML] |= TABLE_SCOPE;
		const FORMATTING_TAGS = new Uint8Array(NAME_KEYS);
		for (const tn of [
			TAG_ID.A,
			TAG_ID.B,
			TAG_ID.BIG,
			TAG_ID.CODE,
			TAG_ID.EM,
			TAG_ID.FONT,
			TAG_ID.I,
			TAG_ID.NOBR,
			TAG_ID.S,
			TAG_ID.SMALL,
			TAG_ID.STRIKE,
			TAG_ID.STRONG,
			TAG_ID.TT,
			TAG_ID.U
		]) FORMATTING_TAGS[tn] = 1;
		/** The key of an element with a tag ID in HTML, SVG or MathML, or -1 for an element keyed by its name. */
		function tagKey(ns, tagID) {
			if (tagID === TAG_ID.UNKNOWN) return -1;
			switch (ns) {
				case NS$1.HTML: return tagID;
				case NS$1.SVG: return SVG_KEYS + tagID;
				case NS$1.MATHML: return MATHML_KEYS + tagID;
				default: return -1;
			}
		}
		/**
		* The stack of open elements. Each element has a slot in `items` and `tagIDs`. Once the stack is `INDEX_DEPTH` deep, it
		* indexes its elements so that the searches the parser repeats per token take constant time: it chains the elements
		* with each key, so that the topmost one is found without a scan, and counts per slot the special elements and scope
		* boundaries at or below it, which tell whether one lies between two slots. Removing an element from the middle then
		* leaves its slot free instead of moving the elements above it; `slotBelow` and `slotAbove` step over free slots, and
		* `depth` counts the open elements.
		*/
		var OpenElementStack = class {
			get currentTmplContentOrNode() {
				return this._isInTemplate() ? this.treeAdapter.getTemplateContent(this.current) : this.current;
			}
			constructor(document, treeAdapter, handler) {
				this.treeAdapter = treeAdapter;
				this.handler = handler;
				this.items = [];
				this.tagIDs = [];
				/** The slot of the current element. */
				this.stackTop = -1;
				/** The number of open elements. */
				this.depth = 0;
				this.tmplCount = 0;
				this.currentTagId = TAG_ID.UNKNOWN;
				this.indexed = false;
				/** The slot of the open element below, and above, each open element's slot; -1 for none. */
				this.below = [];
				this.above = [];
				this.keys = [];
				/** The slot of the next lower, and higher, open element with the same key; -1 for none. */
				this.keyPrev = [];
				this.keyNext = [];
				/** The slot of the topmost open element with each key, -1 for none. */
				this.keyTops = /* @__PURE__ */ new Int32Array(0);
				/** Per slot, the open special elements, list item boundaries and scope boundaries at or below it. */
				this.specials = [];
				this.listItemBoundaries = [];
				this.scopeBoundaries = [];
				/** Per slot, the slot of the topmost open HTML element at or below it, or -1. */
				this.htmlSlots = [];
				this.formattingSlots = /* @__PURE__ */ new Map();
				this.current = document;
			}
			/** The slot of an open element, or -1. */
			_indexOf(element) {
				if (this.indexed) {
					const idx = this.formattingSlots.get(element);
					if (idx !== void 0) return idx;
					if (FORMATTING_TAGS[getTagID(this.treeAdapter.getTagName(element))]) return -1;
				}
				return this.items.lastIndexOf(element, this.stackTop);
			}
			/** The slot of the open element below the one at `idx`, or -1. */
			slotBelow(idx) {
				return this.indexed ? this.below[idx] : idx - 1;
			}
			/** The slot of the open element above the one at `idx`, or -1. */
			slotAbove(idx) {
				if (this.indexed) return this.above[idx];
				return idx === this.stackTop ? -1 : idx + 1;
			}
			_isInTemplate() {
				return this.currentTagId === TAG_ID.TEMPLATE && this.treeAdapter.getNamespaceURI(this.current) === NS$1.HTML;
			}
			_updateCurrentElement() {
				this.current = this.items[this.stackTop];
				this.currentTagId = this.tagIDs[this.stackTop];
			}
			_nameKey(ns, tagName, create) {
				var _a, _b;
				const name = `${ns} ${tagName}`;
				let key = (_a = this.nameKeys) === null || _a === void 0 ? void 0 : _a.get(name);
				if (key === void 0 && create) {
					(_b = this.nameKeys) !== null && _b !== void 0 || (this.nameKeys = /* @__PURE__ */ new Map());
					key = NAME_KEYS + this.nameKeys.size;
					this.nameKeys.set(name, key);
					if (key === this.keyTops.length) {
						const keyTops = new Int32Array(2 * key).fill(-1);
						keyTops.set(this.keyTops);
						this.keyTops = keyTops;
					}
				}
				return key !== null && key !== void 0 ? key : -1;
			}
			/** Indexes the open elements once the stack is `INDEX_DEPTH` deep. */
			_indexAll() {
				this.indexed = true;
				this.keyTops = new Int32Array(NAME_KEYS).fill(-1);
				for (let i = 0; i <= this.stackTop; i++) this._index(i, i - 1);
			}
			/** Indexes the element at `slot`, above the open element at `belowIdx`. */
			_index(slot, belowIdx) {
				const element = this.items[slot];
				const tagID = this.tagIDs[slot];
				const ns = this.treeAdapter.getNamespaceURI(element);
				let key = tagKey(ns, tagID);
				if (key === -1) key = this._nameKey(ns, this.treeAdapter.getTagName(element), true);
				const keyPrev = this.keyTops[key];
				this.keys[slot] = key;
				this.keyPrev[slot] = keyPrev;
				this.keyNext[slot] = -1;
				if (keyPrev !== -1) this.keyNext[keyPrev] = slot;
				this.keyTops[key] = slot;
				this.above[slot] = -1;
				this._link(slot, belowIdx, ns === NS$1.HTML);
				if (FORMATTING_TAGS[tagID]) this.formattingSlots.set(element, slot);
			}
			/** Puts the indexed element at `slot` above the one at `belowIdx`, and counts the elements of each class. */
			_link(slot, belowIdx, isHtml) {
				const key = this.keys[slot];
				const classes = key < NAME_KEYS ? KEY_CLASSES[key] : 0;
				this.below[slot] = belowIdx;
				if (belowIdx === -1) {
					this.specials[slot] = classes & SPECIAL;
					this.listItemBoundaries[slot] = (classes & LIST_ITEM_BOUNDARY) >> 1;
					this.scopeBoundaries[slot] = (classes & SCOPE) >> 2;
					this.htmlSlots[slot] = isHtml ? slot : -1;
				} else {
					this.above[belowIdx] = slot;
					this.specials[slot] = this.specials[belowIdx] + (classes & SPECIAL);
					this.listItemBoundaries[slot] = this.listItemBoundaries[belowIdx] + ((classes & LIST_ITEM_BOUNDARY) >> 1);
					this.scopeBoundaries[slot] = this.scopeBoundaries[belowIdx] + ((classes & SCOPE) >> 2);
					this.htmlSlots[slot] = isHtml ? slot : this.htmlSlots[belowIdx];
				}
			}
			/** Takes the element at `slot` out of the index, except for the links between slots. */
			_unindex(slot) {
				const key = this.keys[slot];
				const keyPrev = this.keyPrev[slot];
				const keyNext = this.keyNext[slot];
				if (keyPrev !== -1) this.keyNext[keyPrev] = keyNext;
				if (keyNext === -1) this.keyTops[key] = keyPrev;
				else this.keyPrev[keyNext] = keyPrev;
				if (FORMATTING_TAGS[this.tagIDs[slot]]) this.formattingSlots.delete(this.items[slot]);
			}
			/** Moves the indexed element at `from` down to the free slot `to`, keeping its key chain in order. */
			_move(from, to) {
				const element = this.items[from];
				const key = this.keys[from];
				const keyPrev = this.keyPrev[from];
				const keyNext = this.keyNext[from];
				this.items[to] = element;
				this.tagIDs[to] = this.tagIDs[from];
				this.keys[to] = key;
				this.keyPrev[to] = keyPrev;
				this.keyNext[to] = keyNext;
				if (keyPrev !== -1) this.keyNext[keyPrev] = to;
				if (keyNext === -1) this.keyTops[key] = to;
				else this.keyPrev[keyNext] = to;
				if (FORMATTING_TAGS[this.tagIDs[to]]) this.formattingSlots.set(element, to);
			}
			/** The slot of the topmost open HTML element with this tag, or -1. */
			indexOfTopmost(tagID) {
				if (this.indexed) return this.keyTops[tagID];
				for (let i = this.stackTop; i >= 0; i--) if (this.tagIDs[i] === tagID && this.treeAdapter.getNamespaceURI(this.items[i]) === NS$1.HTML) return i;
				return -1;
			}
			/** The slot of the topmost open HTML element with any of these tags, or -1. */
			indexOfTopmostOf(tagIDs) {
				if (this.indexed) {
					let top = -1;
					for (const tagID of tagIDs) if (this.keyTops[tagID] > top) top = this.keyTops[tagID];
					return top;
				}
				for (let i = this.stackTop; i >= 0; i--) if (tagIDs.includes(this.tagIDs[i]) && this.treeAdapter.getNamespaceURI(this.items[i]) === NS$1.HTML) return i;
				return -1;
			}
			/** The slot of the topmost open element in this namespace with this tag name, or -1. */
			indexOfTopmostByName(ns, tagName) {
				if (this.indexed) {
					let key = tagKey(ns, getTagID(tagName));
					if (key === -1) key = this._nameKey(ns, tagName, false);
					return key === -1 ? -1 : this.keyTops[key];
				}
				for (let i = this.stackTop; i >= 0; i--) {
					const element = this.items[i];
					if (this.treeAdapter.getTagName(element) === tagName && this.treeAdapter.getNamespaceURI(element) === ns) return i;
				}
				return -1;
			}
			/** The slot of the topmost open HTML element, or -1. */
			indexOfTopmostHtmlElement() {
				if (this.indexed) return this.stackTop === -1 ? -1 : this.htmlSlots[this.stackTop];
				let i = this.stackTop;
				while (i >= 0 && this.treeAdapter.getNamespaceURI(this.items[i]) !== NS$1.HTML) i--;
				return i;
			}
			/** Whether an element of the classes is open above the slot `idx`, on a stack that is not indexed. */
			_hasAbove(idx, classes) {
				for (let i = this.stackTop; i > idx; i--) {
					const key = tagKey(this.treeAdapter.getNamespaceURI(this.items[i]), this.tagIDs[i]);
					if (key !== -1 && KEY_CLASSES[key] & classes) return true;
				}
				return false;
			}
			/** Whether a special element is open above the slot `idx`. */
			hasSpecialElementAbove(idx) {
				return this.indexed ? this.specials[this.stackTop] !== this.specials[idx] : this._hasAbove(idx, SPECIAL);
			}
			/** Whether a special element other than HTML `address`, `div` and `p` is open above the slot `idx`. */
			hasListItemBoundaryAbove(idx) {
				return this.indexed ? this.listItemBoundaries[this.stackTop] !== this.listItemBoundaries[idx] : this._hasAbove(idx, LIST_ITEM_BOUNDARY);
			}
			push(element, tagID) {
				const belowIdx = this.stackTop;
				this.stackTop++;
				this.depth++;
				this.items[this.stackTop] = element;
				this.current = element;
				this.tagIDs[this.stackTop] = tagID;
				this.currentTagId = tagID;
				if (this.indexed) this._index(this.stackTop, belowIdx);
				else if (this.depth === INDEX_DEPTH) this._indexAll();
				if (this._isInTemplate()) this.tmplCount++;
				this.handler.onItemPush(element, tagID, true);
			}
			/** Pops the current element without calling the handler. */
			_popCurrent() {
				if (this.tmplCount > 0 && this._isInTemplate()) this.tmplCount--;
				if (this.indexed) {
					this._unindex(this.stackTop);
					this.stackTop = this.below[this.stackTop];
					if (this.stackTop !== -1) this.above[this.stackTop] = -1;
				} else this.stackTop--;
				this.depth--;
				this._updateCurrentElement();
			}
			pop() {
				const popped = this.current;
				this._popCurrent();
				this.handler.onItemPop(popped, true);
			}
			replace(oldElement, newElement) {
				const idx = this._indexOf(oldElement);
				this.items[idx] = newElement;
				if (this.indexed && FORMATTING_TAGS[this.tagIDs[idx]]) {
					this.formattingSlots.delete(oldElement);
					this.formattingSlots.set(newElement, idx);
				}
				if (idx === this.stackTop) this.current = newElement;
			}
			/**
			* The adoption agency's last stack step: removes the formatting element at `formattingIdx` and opens `element`
			* directly above the furthest block at `furthestBlockIdx`. On an indexed stack, only formatting elements the agency
			* kept are still open between them; the furthest block, with those directly below it, moves down by one slot, and
			* `element` takes the furthest block's slot. No open element above the furthest block moves, and as all these
			* elements are HTML elements and only the furthest block is special, the counts above it stay the same.
			*/
			replaceFormattingElement(formattingIdx, furthestBlockIdx, element, tagID) {
				const formattingElement = this.items[formattingIdx];
				if (!this.indexed) {
					this.items.splice(formattingIdx, 1);
					this.tagIDs.splice(formattingIdx, 1);
					this.handler.onItemPop(formattingElement, false);
					this.items.splice(furthestBlockIdx, 0, element);
					this.tagIDs.splice(furthestBlockIdx, 0, tagID);
					if (furthestBlockIdx === this.stackTop) this._updateCurrentElement();
					if (this.current && this.currentTagId !== void 0) this.handler.onItemPush(this.current, this.currentTagId, furthestBlockIdx === this.stackTop);
					return;
				}
				const key = this.keys[formattingIdx];
				const belowIdx = this.below[formattingIdx];
				const aboveIdx = this.above[furthestBlockIdx];
				const kept = [];
				for (let i = this.above[formattingIdx]; i !== furthestBlockIdx; i = this.above[i]) kept.push(i);
				const keyNext = this.keyNext[formattingIdx];
				this._unindex(formattingIdx);
				this.items[formattingIdx] = void 0;
				this.handler.onItemPop(formattingElement, false);
				let free = furthestBlockIdx - 1;
				while (kept.length > 0 && kept[kept.length - 1] === free) {
					kept.pop();
					free--;
				}
				for (let i = free + 1; i <= furthestBlockIdx; i++) this._move(i, i - 1);
				const keyPrev = keyNext === -1 ? this.keyTops[key] : this.keyPrev[keyNext];
				this.items[furthestBlockIdx] = element;
				this.tagIDs[furthestBlockIdx] = tagID;
				this.keys[furthestBlockIdx] = key;
				this.keyPrev[furthestBlockIdx] = keyPrev;
				this.keyNext[furthestBlockIdx] = keyNext;
				if (keyPrev !== -1) this.keyNext[keyPrev] = furthestBlockIdx;
				if (keyNext === -1) this.keyTops[key] = furthestBlockIdx;
				else this.keyPrev[keyNext] = furthestBlockIdx;
				if (FORMATTING_TAGS[tagID]) this.formattingSlots.set(element, furthestBlockIdx);
				let prev = belowIdx;
				for (const i of kept) {
					this._link(i, prev, true);
					prev = i;
				}
				for (let i = free; i < furthestBlockIdx; i++) {
					this._link(i, prev, true);
					prev = i;
				}
				this._link(furthestBlockIdx, prev, true);
				if (aboveIdx === -1) this._updateCurrentElement();
				if (this.current && this.currentTagId !== void 0) this.handler.onItemPush(this.current, this.currentTagId, aboveIdx === -1);
			}
			popUntilTagNamePopped(tagName) {
				this.shortenToLength(Math.max(this.indexOfTopmost(tagName), 0));
			}
			shortenToLength(idx) {
				while (this.stackTop >= idx) {
					const popped = this.current;
					this._popCurrent();
					this.handler.onItemPop(popped, this.stackTop < idx);
				}
			}
			popUntilElementPopped(element) {
				const idx = this._indexOf(element);
				this.shortenToLength(Math.max(idx, 0));
			}
			popUntilNumberedHeaderPopped() {
				this.shortenToLength(Math.max(this.indexOfTopmostOf(NUMBERED_HEADERS), 0));
			}
			popUntilTableCellPopped() {
				this.shortenToLength(Math.max(this.indexOfTopmostOf(TABLE_CELLS), 0));
			}
			popAllUpToHtmlElement() {
				this.tmplCount = 0;
				this.shortenToLength(1);
			}
			clearBackToTableContext() {
				this.shortenToLength(this.indexOfTopmostOf(TABLE_CONTEXT) + 1);
			}
			clearBackToTableBodyContext() {
				this.shortenToLength(this.indexOfTopmostOf(TABLE_BODY_CONTEXT) + 1);
			}
			clearBackToTableRowContext() {
				this.shortenToLength(this.indexOfTopmostOf(TABLE_ROW_CONTEXT) + 1);
			}
			remove(element) {
				const idx = this._indexOf(element);
				if (idx !== -1) this.removeAt(idx);
			}
			/** Removes the open element at the slot `idx`; on an indexed stack, the elements above it keep their slots. */
			removeAt(idx) {
				if (idx === this.stackTop) {
					this.pop();
					return;
				}
				const element = this.items[idx];
				this.depth--;
				if (this.indexed) {
					const classes = this.keys[idx] < NAME_KEYS ? KEY_CLASSES[this.keys[idx]] : 0;
					const belowIdx = this.below[idx];
					const aboveIdx = this.above[idx];
					this._unindex(idx);
					this.items[idx] = void 0;
					this.below[aboveIdx] = belowIdx;
					if (belowIdx !== -1) this.above[belowIdx] = aboveIdx;
					if (classes !== 0) for (let i = aboveIdx; i !== -1; i = this.above[i]) {
						this.specials[i] -= classes & SPECIAL;
						this.listItemBoundaries[i] -= (classes & LIST_ITEM_BOUNDARY) >> 1;
						this.scopeBoundaries[i] -= (classes & SCOPE) >> 2;
					}
					const html = belowIdx === -1 ? -1 : this.htmlSlots[belowIdx];
					for (let i = aboveIdx; i !== -1 && this.htmlSlots[i] === idx; i = this.above[i]) this.htmlSlots[i] = html;
				} else {
					this.items.splice(idx, 1);
					this.tagIDs.splice(idx, 1);
					this.stackTop--;
					this._updateCurrentElement();
				}
				this.handler.onItemPop(element, false);
			}
			tryPeekProperlyNestedBodyElement() {
				return this.stackTop >= 1 && this.tagIDs[1] === TAG_ID.BODY ? this.items[1] : null;
			}
			contains(element) {
				return this._indexOf(element) > -1;
			}
			getCommonAncestor(element) {
				const idx = this._indexOf(element);
				const belowIdx = idx === -1 ? -1 : this.slotBelow(idx);
				return belowIdx === -1 ? null : this.items[belowIdx];
			}
			isRootHtmlElementCurrent() {
				return this.stackTop === 0 && this.tagIDs[0] === TAG_ID.HTML;
			}
			/**
			* On an indexed stack: whether no element of the `scope` class is open above the slot `target`. A target that is not
			* open is in scope only on a stack without such an element, as a scan from the top would end there.
			*/
			_isInScope(target, scope) {
				let boundary = -1;
				switch (scope) {
					case LIST_ITEM_SCOPE:
						boundary = Math.max(this.keyTops[TAG_ID.OL], this.keyTops[TAG_ID.UL]);
						break;
					case BUTTON_SCOPE:
						boundary = this.keyTops[TAG_ID.BUTTON];
						break;
					case TABLE_SCOPE:
						boundary = Math.max(this.keyTops[TAG_ID.TABLE], this.keyTops[TAG_ID.HTML]);
						return target === -1 ? boundary === -1 : target >= boundary;
					default:
				}
				return target === -1 ? boundary === -1 && (this.stackTop === -1 || this.scopeBoundaries[this.stackTop] === 0) : target >= boundary && this.scopeBoundaries[this.stackTop] === this.scopeBoundaries[target];
			}
			/**
			* On a stack that is not indexed: whether an HTML element with the tag, or one of the tags, and if passed the element
			* itself, is open above every element of the `scope` class; true if neither is open.
			*/
			_scanScope(tagID, tagIDs, scope, element) {
				for (let i = this.stackTop; i >= 0; i--) {
					const key = tagKey(this.treeAdapter.getNamespaceURI(this.items[i]), this.tagIDs[i]);
					if (key === -1) continue;
					if ((tagIDs ? tagIDs.includes(key) : key === tagID) && (!element || this.items[i] === element)) return true;
					if (KEY_CLASSES[key] & scope) return false;
				}
				return true;
			}
			/** If `element` is passed, only that element (which has to be a `tagName` element) is looked for. */
			hasInScope(tagName, element) {
				if (!this.indexed) return this._scanScope(tagName, null, SCOPE, element);
				return this._isInScope(element ? this._indexOf(element) : this.keyTops[tagName], SCOPE);
			}
			hasInListItemScope(tagName) {
				return this.indexed ? this._isInScope(this.keyTops[tagName], LIST_ITEM_SCOPE) : this._scanScope(tagName, null, LIST_ITEM_SCOPE);
			}
			hasInButtonScope(tagName) {
				return this.indexed ? this._isInScope(this.keyTops[tagName], BUTTON_SCOPE) : this._scanScope(tagName, null, BUTTON_SCOPE);
			}
			hasNumberedHeaderInScope() {
				return this.indexed ? this._isInScope(this.indexOfTopmostOf(NUMBERED_HEADERS), SCOPE) : this._scanScope(TAG_ID.UNKNOWN, NUMBERED_HEADERS, SCOPE);
			}
			hasInTableScope(tagName) {
				return this.indexed ? this._isInScope(this.keyTops[tagName], TABLE_SCOPE) : this._scanScope(tagName, null, TABLE_SCOPE);
			}
			hasTableBodyContextInTableScope() {
				return this.indexed ? this._isInScope(this.indexOfTopmostOf(TABLE_BODIES), TABLE_SCOPE) : this._scanScope(TAG_ID.UNKNOWN, TABLE_BODIES, TABLE_SCOPE);
			}
			hasInSelectScope(tagName) {
				for (let i = this.stackTop; i >= 0; i = this.slotBelow(i)) {
					if (this.treeAdapter.getNamespaceURI(this.items[i]) !== NS$1.HTML) continue;
					switch (this.tagIDs[i]) {
						case tagName: return true;
						case TAG_ID.OPTION:
						case TAG_ID.OPTGROUP: break;
						default: return false;
					}
				}
				return true;
			}
			generateImpliedEndTags() {
				while (this.currentTagId !== void 0 && IMPLICIT_END_TAG_REQUIRED.has(this.currentTagId) && this.treeAdapter.getNamespaceURI(this.current) === NS$1.HTML) this.pop();
			}
			generateImpliedEndTagsThoroughly() {
				while (this.currentTagId !== void 0 && IMPLICIT_END_TAG_REQUIRED_THOROUGHLY.has(this.currentTagId) && this.treeAdapter.getNamespaceURI(this.current) === NS$1.HTML) this.pop();
			}
			generateImpliedEndTagsWithExclusion(exclusionId) {
				while (this.currentTagId !== void 0 && this.currentTagId !== exclusionId && IMPLICIT_END_TAG_REQUIRED_THOROUGHLY.has(this.currentTagId) && this.treeAdapter.getNamespaceURI(this.current) === NS$1.HTML) this.pop();
			}
		};
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/parser/formatting-element-list.js
		const NOAH_ARK_CAPACITY = 3;
		var EntryType;
		(function(EntryType) {
			EntryType[EntryType["Marker"] = 0] = "Marker";
			EntryType[EntryType["Element"] = 1] = "Element";
		})(EntryType || (EntryType = {}));
		var FormattingElementList = class {
			constructor() {
				this.newest = null;
				this.bookmark = null;
				/** The index of the entries after the last marker; null only while there are at most NOAH_ARK_CAPACITY of them. */
				this.index = null;
				/** The entries by element, except possibly those after the last marker while they are not indexed. */
				this.elementEntries = /* @__PURE__ */ new Map();
			}
			/** Returns the entry's ark, or null if the entries after the last marker are not indexed. */
			_insertElementEntry(element, token, older) {
				const newer = older === null ? null : older.newer;
				const entry = {
					type: EntryType.Element,
					element,
					token,
					older,
					newer,
					ark: null,
					olderSameTag: null,
					newerSameTag: null
				};
				if (newer === null) this.newest = entry;
				else newer.older = entry;
				if (older !== null) older.newer = entry;
				return this.index === null ? null : this._addToIndex(this.index, entry);
			}
			_addToIndex(index, entry) {
				const { tagName, attrs } = entry.token;
				const key = tagName + attrs.map(({ name, value }) => `\0${name}\0${value}`).sort().join("");
				let ark = index.arks.get(key);
				if (ark === void 0) {
					ark = {
						entries: [],
						key
					};
					index.arks.set(key, ark);
				}
				ark.entries.push(entry);
				entry.ark = ark;
				this.elementEntries.set(entry.element, entry);
				let head = index.tagNames.get(tagName);
				if (head === void 0) {
					head = { olderSameTag: null };
					index.tagNames.set(tagName, head);
				}
				entry.olderSameTag = head.olderSameTag;
				entry.newerSameTag = head;
				if (head.olderSameTag !== null) head.olderSameTag.newerSameTag = entry;
				head.olderSameTag = entry;
				return ark;
			}
			insertMarker() {
				if (this.index === null) for (let entry = this.newest; entry !== null && entry.type === EntryType.Element; entry = entry.older) this.elementEntries.set(entry.element, entry);
				const marker = {
					type: EntryType.Marker,
					older: this.newest,
					newer: null,
					outerIndex: this.index
				};
				if (this.newest !== null) this.newest.newer = marker;
				this.newest = marker;
				this.index = null;
			}
			pushElement(element, token) {
				if (this.index === null) {
					let oldest = null;
					let count = 0;
					for (let entry = this.newest; entry !== null && entry.type === EntryType.Element; entry = entry.older) {
						oldest = entry;
						count++;
					}
					if (count >= NOAH_ARK_CAPACITY) {
						this.index = {
							arks: /* @__PURE__ */ new Map(),
							tagNames: /* @__PURE__ */ new Map()
						};
						for (let entry = oldest; entry !== null && entry.type === EntryType.Element; entry = entry.newer) this._addToIndex(this.index, entry);
					}
				}
				const ark = this._insertElementEntry(element, token, this.newest);
				if (ark !== null && ark.entries.length > NOAH_ARK_CAPACITY) this.removeEntry(ark.entries[0]);
			}
			insertElementAfterBookmark(element, token) {
				const { bookmark } = this;
				this.bookmark = null;
				this._insertElementEntry(element, token, bookmark);
			}
			removeEntry(entry) {
				var _a;
				if (entry.newer === null ? this.newest !== entry : entry.newer.older !== entry) return;
				this.elementEntries.delete(entry.element);
				if (entry.newer === null) this.newest = entry.older;
				else entry.newer.older = entry.older;
				if (entry.older !== null) entry.older.newer = entry.newer;
				if (entry.ark !== null) {
					const { entries, key } = entry.ark;
					entries.splice(entries.indexOf(entry), 1);
					if (entries.length === 0) (_a = this.index) === null || _a === void 0 || _a.arks.delete(key);
				}
				if (entry.newerSameTag !== null) {
					entry.newerSameTag.olderSameTag = entry.olderSameTag;
					if (entry.olderSameTag !== null) entry.olderSameTag.newerSameTag = entry.newerSameTag;
				}
			}
			replaceElement(entry, element) {
				if (this.elementEntries.delete(entry.element)) this.elementEntries.set(element, entry);
				entry.element = element;
			}
			/**
			* Clears the list of formatting elements up to the last marker.
			*
			* @see https://html.spec.whatwg.org/multipage/parsing.html#clear-the-list-of-active-formatting-elements-up-to-the-last-marker
			*/
			clearToLastMarker() {
				let marker = this.newest;
				for (; marker !== null && marker.type === EntryType.Element; marker = marker.older) this.elementEntries.delete(marker.element);
				this.newest = marker === null ? null : marker.older;
				this.index = marker === null ? null : marker.outerIndex;
				if (this.newest !== null) this.newest.newer = null;
			}
			getElementEntryInScopeWithTagName(tagName) {
				var _a, _b;
				if (this.index !== null) return (_b = (_a = this.index.tagNames.get(tagName)) === null || _a === void 0 ? void 0 : _a.olderSameTag) !== null && _b !== void 0 ? _b : null;
				for (let entry = this.newest; entry !== null && entry.type === EntryType.Element; entry = entry.older) if (entry.token.tagName === tagName) return entry;
				return null;
			}
			getElementEntry(element) {
				if (this.index === null) {
					for (let entry = this.newest; entry !== null && entry.type === EntryType.Element; entry = entry.older) if (entry.element === element) return entry;
				}
				return this.elementEntries.get(element);
			}
		};
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/tree-adapters/default.js
		/** The position of each name in the attribute lists `adoptAttributes` merged into, kept for the next merge into that list. */
		const attrListIndexes = /* @__PURE__ */ new WeakMap();
		const defaultTreeAdapter = {
			createDocument() {
				return {
					nodeName: "#document",
					mode: DOCUMENT_MODE.NO_QUIRKS,
					childNodes: []
				};
			},
			createDocumentFragment() {
				return {
					nodeName: "#document-fragment",
					childNodes: []
				};
			},
			createElement(tagName, namespaceURI, attrs) {
				return {
					nodeName: tagName,
					tagName,
					attrs,
					namespaceURI,
					childNodes: [],
					parentNode: null
				};
			},
			createCommentNode(data) {
				return {
					nodeName: "#comment",
					data,
					parentNode: null
				};
			},
			createTextNode(value) {
				return {
					nodeName: "#text",
					value,
					parentNode: null
				};
			},
			appendChild(parentNode, newNode) {
				parentNode.childNodes.push(newNode);
				newNode.parentNode = parentNode;
			},
			insertBefore(parentNode, newNode, referenceNode) {
				const { childNodes } = parentNode;
				const insertionIdx = childNodes[childNodes.length - 1] === referenceNode ? childNodes.length - 1 : childNodes.indexOf(referenceNode);
				childNodes.splice(insertionIdx, 0, newNode);
				newNode.parentNode = parentNode;
			},
			setTemplateContent(templateElement, contentElement) {
				templateElement.content = contentElement;
			},
			getTemplateContent(templateElement) {
				return templateElement.content;
			},
			setDocumentType(document, name, publicId, systemId) {
				const doctypeNode = document.childNodes.find((node) => node.nodeName === "#documentType");
				if (doctypeNode) {
					doctypeNode.name = name;
					doctypeNode.publicId = publicId;
					doctypeNode.systemId = systemId;
				} else {
					const node = {
						nodeName: "#documentType",
						name,
						publicId,
						systemId,
						parentNode: null
					};
					defaultTreeAdapter.appendChild(document, node);
				}
			},
			setDocumentMode(document, mode) {
				document.mode = mode;
			},
			getDocumentMode(document) {
				return document.mode;
			},
			detachNode(node) {
				if (node.parentNode) {
					const { childNodes } = node.parentNode;
					const idx = childNodes[childNodes.length - 1] === node ? childNodes.length - 1 : childNodes.indexOf(node);
					childNodes.splice(idx, 1);
					node.parentNode = null;
				}
			},
			insertText(parentNode, text) {
				if (parentNode.childNodes.length > 0) {
					const prevNode = parentNode.childNodes[parentNode.childNodes.length - 1];
					if (defaultTreeAdapter.isTextNode(prevNode)) {
						prevNode.value += text;
						return;
					}
				}
				defaultTreeAdapter.appendChild(parentNode, defaultTreeAdapter.createTextNode(text));
			},
			insertTextBefore(parentNode, text, referenceNode) {
				const { childNodes } = parentNode;
				const prevNode = childNodes[(childNodes[childNodes.length - 1] === referenceNode ? childNodes.length - 1 : childNodes.indexOf(referenceNode)) - 1];
				if (prevNode && defaultTreeAdapter.isTextNode(prevNode)) prevNode.value += text;
				else defaultTreeAdapter.insertBefore(parentNode, defaultTreeAdapter.createTextNode(text), referenceNode);
			},
			/**
			* Keeps the recipient's names between merges as a map from name to position. The map is rebuilt when the list changed
			* length or has a repeated name, or when a merged name it holds no longer names the entry at that position. A name that
			* other code gives an existing entry between two merges is missed otherwise, and merging it appends it a second time.
			*/
			adoptAttributes(recipient, attrs) {
				if (attrs.length === 0 || attrs === recipient.attrs) return;
				const cached = attrListIndexes.get(recipient.attrs);
				const isIndexed = (cached === null || cached === void 0 ? void 0 : cached.size) === recipient.attrs.length && attrs.every(({ name }) => {
					var _a;
					const index = cached.get(name);
					return index === void 0 || ((_a = recipient.attrs[index]) === null || _a === void 0 ? void 0 : _a.name) === name;
				});
				const recipientAttrsMap = isIndexed ? cached : /* @__PURE__ */ new Map();
				if (!isIndexed) {
					for (let i = 0; i < recipient.attrs.length; i++) {
						const attr = recipient.attrs[i];
						if (attr !== void 0) recipientAttrsMap.set(attr.name, i);
					}
					attrListIndexes.set(recipient.attrs, recipientAttrsMap);
				}
				const adoptedFrom = recipient.attrs.length;
				for (let j = 0; j < attrs.length; j++) if (!recipientAttrsMap.has(attrs[j].name)) recipient.attrs.push(attrs[j]);
				for (let j = adoptedFrom; j < recipient.attrs.length; j++) recipientAttrsMap.set(recipient.attrs[j].name, j);
				if (recipientAttrsMap.size !== recipient.attrs.length) attrListIndexes.delete(recipient.attrs);
			},
			getFirstChild(node) {
				return node.childNodes[0];
			},
			getChildNodes(node) {
				return node.childNodes;
			},
			getParentNode(node) {
				return node.parentNode;
			},
			getAttrList(element) {
				return element.attrs;
			},
			getTagName(element) {
				return element.tagName;
			},
			getNamespaceURI(element) {
				return element.namespaceURI;
			},
			getTextNodeContent(textNode) {
				return textNode.value;
			},
			getCommentNodeContent(commentNode) {
				return commentNode.data;
			},
			getDocumentTypeNodeName(doctypeNode) {
				return doctypeNode.name;
			},
			getDocumentTypeNodePublicId(doctypeNode) {
				return doctypeNode.publicId;
			},
			getDocumentTypeNodeSystemId(doctypeNode) {
				return doctypeNode.systemId;
			},
			isTextNode(node) {
				return node.nodeName === "#text";
			},
			isCommentNode(node) {
				return node.nodeName === "#comment";
			},
			isDocumentTypeNode(node) {
				return node.nodeName === "#documentType";
			},
			isElementNode(node) {
				return Object.prototype.hasOwnProperty.call(node, "tagName");
			},
			setNodeSourceCodeLocation(node, location) {
				node.sourceCodeLocation = location;
			},
			getNodeSourceCodeLocation(node) {
				return node.sourceCodeLocation;
			},
			updateNodeSourceCodeLocation(node, endLocation) {
				node.sourceCodeLocation = {
					...node.sourceCodeLocation,
					...endLocation
				};
			}
		};
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/common/doctype.js
		const VALID_DOCTYPE_NAME = "html";
		const VALID_SYSTEM_ID = "about:legacy-compat";
		const QUIRKS_MODE_SYSTEM_ID = "http://www.ibm.com/data/dtd/v11/ibmxhtml1-transitional.dtd";
		const QUIRKS_MODE_PUBLIC_ID_PREFIXES = [
			"+//silmaril//dtd html pro v0r11 19970101//",
			"-//as//dtd html 3.0 aswedit + extensions//",
			"-//advasoft ltd//dtd html 3.0 aswedit + extensions//",
			"-//ietf//dtd html 2.0 level 1//",
			"-//ietf//dtd html 2.0 level 2//",
			"-//ietf//dtd html 2.0 strict level 1//",
			"-//ietf//dtd html 2.0 strict level 2//",
			"-//ietf//dtd html 2.0 strict//",
			"-//ietf//dtd html 2.0//",
			"-//ietf//dtd html 2.1e//",
			"-//ietf//dtd html 3.0//",
			"-//ietf//dtd html 3.2 final//",
			"-//ietf//dtd html 3.2//",
			"-//ietf//dtd html 3//",
			"-//ietf//dtd html level 0//",
			"-//ietf//dtd html level 1//",
			"-//ietf//dtd html level 2//",
			"-//ietf//dtd html level 3//",
			"-//ietf//dtd html strict level 0//",
			"-//ietf//dtd html strict level 1//",
			"-//ietf//dtd html strict level 2//",
			"-//ietf//dtd html strict level 3//",
			"-//ietf//dtd html strict//",
			"-//ietf//dtd html//",
			"-//metrius//dtd metrius presentational//",
			"-//microsoft//dtd internet explorer 2.0 html strict//",
			"-//microsoft//dtd internet explorer 2.0 html//",
			"-//microsoft//dtd internet explorer 2.0 tables//",
			"-//microsoft//dtd internet explorer 3.0 html strict//",
			"-//microsoft//dtd internet explorer 3.0 html//",
			"-//microsoft//dtd internet explorer 3.0 tables//",
			"-//netscape comm. corp.//dtd html//",
			"-//netscape comm. corp.//dtd strict html//",
			"-//o'reilly and associates//dtd html 2.0//",
			"-//o'reilly and associates//dtd html extended 1.0//",
			"-//o'reilly and associates//dtd html extended relaxed 1.0//",
			"-//sq//dtd html 2.0 hotmetal + extensions//",
			"-//softquad software//dtd hotmetal pro 6.0::19990601::extensions to html 4.0//",
			"-//softquad//dtd hotmetal pro 4.0::19971010::extensions to html 4.0//",
			"-//spyglass//dtd html 2.0 extended//",
			"-//sun microsystems corp.//dtd hotjava html//",
			"-//sun microsystems corp.//dtd hotjava strict html//",
			"-//w3c//dtd html 3 1995-03-24//",
			"-//w3c//dtd html 3.2 draft//",
			"-//w3c//dtd html 3.2 final//",
			"-//w3c//dtd html 3.2//",
			"-//w3c//dtd html 3.2s draft//",
			"-//w3c//dtd html 4.0 frameset//",
			"-//w3c//dtd html 4.0 transitional//",
			"-//w3c//dtd html experimental 19960712//",
			"-//w3c//dtd html experimental 970421//",
			"-//w3c//dtd w3 html//",
			"-//w3o//dtd w3 html 3.0//",
			"-//webtechs//dtd mozilla html 2.0//",
			"-//webtechs//dtd mozilla html//"
		];
		const QUIRKS_MODE_NO_SYSTEM_ID_PUBLIC_ID_PREFIXES = [
			...QUIRKS_MODE_PUBLIC_ID_PREFIXES,
			"-//w3c//dtd html 4.01 frameset//",
			"-//w3c//dtd html 4.01 transitional//"
		];
		const QUIRKS_MODE_PUBLIC_IDS = /* @__PURE__ */ new Set([
			"-//w3o//dtd w3 html strict 3.0//en//",
			"-/w3c/dtd html 4.0 transitional/en",
			"html"
		]);
		const LIMITED_QUIRKS_PUBLIC_ID_PREFIXES = ["-//w3c//dtd xhtml 1.0 frameset//", "-//w3c//dtd xhtml 1.0 transitional//"];
		const LIMITED_QUIRKS_WITH_SYSTEM_ID_PUBLIC_ID_PREFIXES = [
			...LIMITED_QUIRKS_PUBLIC_ID_PREFIXES,
			"-//w3c//dtd html 4.01 frameset//",
			"-//w3c//dtd html 4.01 transitional//"
		];
		function hasPrefix(publicId, prefixes) {
			return prefixes.some((prefix) => publicId.startsWith(prefix));
		}
		function isConforming(token) {
			return token.name === VALID_DOCTYPE_NAME && token.publicId === null && (token.systemId === null || token.systemId === VALID_SYSTEM_ID);
		}
		function getDocumentMode(token) {
			if (token.name !== VALID_DOCTYPE_NAME) return DOCUMENT_MODE.QUIRKS;
			const { systemId } = token;
			if (systemId && systemId.toLowerCase() === QUIRKS_MODE_SYSTEM_ID) return DOCUMENT_MODE.QUIRKS;
			let { publicId } = token;
			if (publicId !== null) {
				publicId = publicId.toLowerCase();
				if (QUIRKS_MODE_PUBLIC_IDS.has(publicId)) return DOCUMENT_MODE.QUIRKS;
				let prefixes = systemId === null ? QUIRKS_MODE_NO_SYSTEM_ID_PUBLIC_ID_PREFIXES : QUIRKS_MODE_PUBLIC_ID_PREFIXES;
				if (hasPrefix(publicId, prefixes)) return DOCUMENT_MODE.QUIRKS;
				prefixes = systemId === null ? LIMITED_QUIRKS_PUBLIC_ID_PREFIXES : LIMITED_QUIRKS_WITH_SYSTEM_ID_PUBLIC_ID_PREFIXES;
				if (hasPrefix(publicId, prefixes)) return DOCUMENT_MODE.LIMITED_QUIRKS;
			}
			return DOCUMENT_MODE.NO_QUIRKS;
		}
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/common/foreign-content.js
		const MIME_TYPES = {
			TEXT_HTML: "text/html",
			APPLICATION_XML: "application/xhtml+xml"
		};
		const DEFINITION_URL_ATTR = "definitionurl";
		const ADJUSTED_DEFINITION_URL_ATTR = "definitionURL";
		const SVG_ATTRS_ADJUSTMENT_MAP = new Map([
			"attributeName",
			"attributeType",
			"baseFrequency",
			"baseProfile",
			"calcMode",
			"clipPathUnits",
			"diffuseConstant",
			"edgeMode",
			"filterUnits",
			"glyphRef",
			"gradientTransform",
			"gradientUnits",
			"kernelMatrix",
			"kernelUnitLength",
			"keyPoints",
			"keySplines",
			"keyTimes",
			"lengthAdjust",
			"limitingConeAngle",
			"markerHeight",
			"markerUnits",
			"markerWidth",
			"maskContentUnits",
			"maskUnits",
			"numOctaves",
			"pathLength",
			"patternContentUnits",
			"patternTransform",
			"patternUnits",
			"pointsAtX",
			"pointsAtY",
			"pointsAtZ",
			"preserveAlpha",
			"preserveAspectRatio",
			"primitiveUnits",
			"refX",
			"refY",
			"repeatCount",
			"repeatDur",
			"requiredExtensions",
			"requiredFeatures",
			"specularConstant",
			"specularExponent",
			"spreadMethod",
			"startOffset",
			"stdDeviation",
			"stitchTiles",
			"surfaceScale",
			"systemLanguage",
			"tableValues",
			"targetX",
			"targetY",
			"textLength",
			"viewBox",
			"viewTarget",
			"xChannelSelector",
			"yChannelSelector",
			"zoomAndPan"
		].map((attr) => [attr.toLowerCase(), attr]));
		const XML_ATTRS_ADJUSTMENT_MAP = /* @__PURE__ */ new Map([
			["xlink:actuate", {
				prefix: "xlink",
				name: "actuate",
				namespace: NS$1.XLINK
			}],
			["xlink:arcrole", {
				prefix: "xlink",
				name: "arcrole",
				namespace: NS$1.XLINK
			}],
			["xlink:href", {
				prefix: "xlink",
				name: "href",
				namespace: NS$1.XLINK
			}],
			["xlink:role", {
				prefix: "xlink",
				name: "role",
				namespace: NS$1.XLINK
			}],
			["xlink:show", {
				prefix: "xlink",
				name: "show",
				namespace: NS$1.XLINK
			}],
			["xlink:title", {
				prefix: "xlink",
				name: "title",
				namespace: NS$1.XLINK
			}],
			["xlink:type", {
				prefix: "xlink",
				name: "type",
				namespace: NS$1.XLINK
			}],
			["xml:lang", {
				prefix: "xml",
				name: "lang",
				namespace: NS$1.XML
			}],
			["xml:space", {
				prefix: "xml",
				name: "space",
				namespace: NS$1.XML
			}],
			["xmlns", {
				prefix: "",
				name: "xmlns",
				namespace: NS$1.XMLNS
			}],
			["xmlns:xlink", {
				prefix: "xmlns",
				name: "xlink",
				namespace: NS$1.XMLNS
			}]
		]);
		const SVG_TAG_NAMES_ADJUSTMENT_MAP = new Map([
			"altGlyph",
			"altGlyphDef",
			"altGlyphItem",
			"animateColor",
			"animateMotion",
			"animateTransform",
			"clipPath",
			"feBlend",
			"feColorMatrix",
			"feComponentTransfer",
			"feComposite",
			"feConvolveMatrix",
			"feDiffuseLighting",
			"feDisplacementMap",
			"feDistantLight",
			"feFlood",
			"feFuncA",
			"feFuncB",
			"feFuncG",
			"feFuncR",
			"feGaussianBlur",
			"feImage",
			"feMerge",
			"feMergeNode",
			"feMorphology",
			"feOffset",
			"fePointLight",
			"feSpecularLighting",
			"feSpotLight",
			"feTile",
			"feTurbulence",
			"foreignObject",
			"glyphRef",
			"linearGradient",
			"radialGradient",
			"textPath"
		].map((tn) => [tn.toLowerCase(), tn]));
		const EXITS_FOREIGN_CONTENT = /* @__PURE__ */ new Set([
			TAG_ID.B,
			TAG_ID.BIG,
			TAG_ID.BLOCKQUOTE,
			TAG_ID.BODY,
			TAG_ID.BR,
			TAG_ID.CENTER,
			TAG_ID.CODE,
			TAG_ID.DD,
			TAG_ID.DIV,
			TAG_ID.DL,
			TAG_ID.DT,
			TAG_ID.EM,
			TAG_ID.EMBED,
			TAG_ID.H1,
			TAG_ID.H2,
			TAG_ID.H3,
			TAG_ID.H4,
			TAG_ID.H5,
			TAG_ID.H6,
			TAG_ID.HEAD,
			TAG_ID.HR,
			TAG_ID.I,
			TAG_ID.IMG,
			TAG_ID.LI,
			TAG_ID.LISTING,
			TAG_ID.MENU,
			TAG_ID.META,
			TAG_ID.NOBR,
			TAG_ID.OL,
			TAG_ID.P,
			TAG_ID.PRE,
			TAG_ID.RUBY,
			TAG_ID.S,
			TAG_ID.SMALL,
			TAG_ID.SPAN,
			TAG_ID.STRONG,
			TAG_ID.STRIKE,
			TAG_ID.SUB,
			TAG_ID.SUP,
			TAG_ID.TABLE,
			TAG_ID.TT,
			TAG_ID.U,
			TAG_ID.UL,
			TAG_ID.VAR
		]);
		function causesExit(startTagToken) {
			const tn = startTagToken.tagID;
			return tn === TAG_ID.FONT && startTagToken.attrs.some(({ name }) => name === ATTRS.COLOR || name === ATTRS.SIZE || name === ATTRS.FACE) || EXITS_FOREIGN_CONTENT.has(tn);
		}
		function adjustTokenMathMLAttrs(token) {
			for (let i = 0; i < token.attrs.length; i++) if (token.attrs[i].name === DEFINITION_URL_ATTR) {
				token.attrs[i].name = ADJUSTED_DEFINITION_URL_ATTR;
				break;
			}
		}
		function adjustTokenSVGAttrs(token) {
			for (let i = 0; i < token.attrs.length; i++) {
				const adjustedAttrName = SVG_ATTRS_ADJUSTMENT_MAP.get(token.attrs[i].name);
				if (adjustedAttrName != null) token.attrs[i].name = adjustedAttrName;
			}
		}
		function adjustTokenXMLAttrs(token) {
			for (let i = 0; i < token.attrs.length; i++) {
				const adjustedAttrEntry = XML_ATTRS_ADJUSTMENT_MAP.get(token.attrs[i].name);
				if (adjustedAttrEntry) {
					token.attrs[i].prefix = adjustedAttrEntry.prefix;
					token.attrs[i].name = adjustedAttrEntry.name;
					token.attrs[i].namespace = adjustedAttrEntry.namespace;
				}
			}
		}
		function adjustTokenSVGTagName(token) {
			const adjustedTagName = SVG_TAG_NAMES_ADJUSTMENT_MAP.get(token.tagName);
			if (adjustedTagName != null) {
				token.tagName = adjustedTagName;
				token.tagID = getTagID(token.tagName);
			}
		}
		function isMathMLTextIntegrationPoint(tn, ns) {
			return ns === NS$1.MATHML && (tn === TAG_ID.MI || tn === TAG_ID.MO || tn === TAG_ID.MN || tn === TAG_ID.MS || tn === TAG_ID.MTEXT);
		}
		function isHtmlIntegrationPoint(tn, ns, attrs) {
			if (ns === NS$1.MATHML && tn === TAG_ID.ANNOTATION_XML) {
				for (let i = 0; i < attrs.length; i++) if (attrs[i].name === ATTRS.ENCODING) {
					const value = attrs[i].value.toLowerCase();
					return value === MIME_TYPES.TEXT_HTML || value === MIME_TYPES.APPLICATION_XML;
				}
			}
			return ns === NS$1.SVG && (tn === TAG_ID.FOREIGN_OBJECT || tn === TAG_ID.DESC || tn === TAG_ID.TITLE);
		}
		function isIntegrationPoint(tn, ns, attrs, foreignNS) {
			return (!foreignNS || foreignNS === NS$1.HTML) && isHtmlIntegrationPoint(tn, ns, attrs) || (!foreignNS || foreignNS === NS$1.MATHML) && isMathMLTextIntegrationPoint(tn, ns);
		}
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/parser/index.js
		const INSERTION_MODE_TAGS = [
			TAG_ID.TR,
			TAG_ID.TBODY,
			TAG_ID.THEAD,
			TAG_ID.TFOOT,
			TAG_ID.CAPTION,
			TAG_ID.COLGROUP,
			TAG_ID.TABLE,
			TAG_ID.FRAMESET,
			TAG_ID.SELECT,
			TAG_ID.TEMPLATE,
			TAG_ID.TD,
			TAG_ID.TH,
			TAG_ID.HEAD,
			TAG_ID.BODY,
			TAG_ID.HTML
		];
		const HIDDEN_INPUT_TYPE = "hidden";
		const EMPTY_ATTRS = [];
		const AA_OUTER_LOOP_ITER = 8;
		const AA_INNER_LOOP_ITER = 3;
		var InsertionMode;
		(function(InsertionMode) {
			InsertionMode[InsertionMode["INITIAL"] = 0] = "INITIAL";
			InsertionMode[InsertionMode["BEFORE_HTML"] = 1] = "BEFORE_HTML";
			InsertionMode[InsertionMode["BEFORE_HEAD"] = 2] = "BEFORE_HEAD";
			InsertionMode[InsertionMode["IN_HEAD"] = 3] = "IN_HEAD";
			InsertionMode[InsertionMode["IN_HEAD_NO_SCRIPT"] = 4] = "IN_HEAD_NO_SCRIPT";
			InsertionMode[InsertionMode["AFTER_HEAD"] = 5] = "AFTER_HEAD";
			InsertionMode[InsertionMode["IN_BODY"] = 6] = "IN_BODY";
			InsertionMode[InsertionMode["TEXT"] = 7] = "TEXT";
			InsertionMode[InsertionMode["IN_TABLE"] = 8] = "IN_TABLE";
			InsertionMode[InsertionMode["IN_TABLE_TEXT"] = 9] = "IN_TABLE_TEXT";
			InsertionMode[InsertionMode["IN_CAPTION"] = 10] = "IN_CAPTION";
			InsertionMode[InsertionMode["IN_COLUMN_GROUP"] = 11] = "IN_COLUMN_GROUP";
			InsertionMode[InsertionMode["IN_TABLE_BODY"] = 12] = "IN_TABLE_BODY";
			InsertionMode[InsertionMode["IN_ROW"] = 13] = "IN_ROW";
			InsertionMode[InsertionMode["IN_CELL"] = 14] = "IN_CELL";
			InsertionMode[InsertionMode["IN_SELECT"] = 15] = "IN_SELECT";
			InsertionMode[InsertionMode["IN_SELECT_IN_TABLE"] = 16] = "IN_SELECT_IN_TABLE";
			InsertionMode[InsertionMode["IN_TEMPLATE"] = 17] = "IN_TEMPLATE";
			InsertionMode[InsertionMode["AFTER_BODY"] = 18] = "AFTER_BODY";
			InsertionMode[InsertionMode["IN_FRAMESET"] = 19] = "IN_FRAMESET";
			InsertionMode[InsertionMode["AFTER_FRAMESET"] = 20] = "AFTER_FRAMESET";
			InsertionMode[InsertionMode["AFTER_AFTER_BODY"] = 21] = "AFTER_AFTER_BODY";
			InsertionMode[InsertionMode["AFTER_AFTER_FRAMESET"] = 22] = "AFTER_AFTER_FRAMESET";
		})(InsertionMode || (InsertionMode = {}));
		const BASE_LOC = {
			startLine: -1,
			startCol: -1,
			startOffset: -1,
			endLine: -1,
			endCol: -1,
			endOffset: -1
		};
		const TABLE_STRUCTURE_TAGS = /* @__PURE__ */ new Set([
			TAG_ID.TABLE,
			TAG_ID.TBODY,
			TAG_ID.TFOOT,
			TAG_ID.THEAD,
			TAG_ID.TR
		]);
		const defaultParserOptions = {
			scriptingEnabled: true,
			sourceCodeLocationInfo: false,
			treeAdapter: defaultTreeAdapter,
			onParseError: null
		};
		var Parser = class {
			constructor(options, document, fragmentContext = null, scriptHandler = null) {
				this.fragmentContext = fragmentContext;
				this.scriptHandler = scriptHandler;
				this.currentToken = null;
				this.stopped = false;
				/** @internal */
				this.insertionMode = InsertionMode.INITIAL;
				/** @internal */
				this.originalInsertionMode = InsertionMode.INITIAL;
				/** @internal */
				this.headElement = null;
				/** @internal */
				this.formElement = null;
				/** Indicates that the current node is not an element in the HTML namespace */
				this.currentNotInHTML = false;
				/**
				* The topmost template insertion mode is the last element.
				*
				* @internal
				*/
				this.tmplInsertionModeStack = [];
				/** @internal */
				this.pendingCharacterTokens = [];
				/** @internal */
				this.hasNonWhitespacePendingCharacterToken = false;
				/** @internal */
				this.framesetOk = true;
				/** @internal */
				this.skipNextNewLine = false;
				/** @internal */
				this.fosterParentingEnabled = false;
				this.options = {
					...defaultParserOptions,
					...options
				};
				this.treeAdapter = this.options.treeAdapter;
				this.onParseError = this.options.onParseError;
				if (this.onParseError) this.options.sourceCodeLocationInfo = true;
				this.document = document !== null && document !== void 0 ? document : this.treeAdapter.createDocument();
				this.tokenizer = new Tokenizer(this.options, this);
				this.activeFormattingElements = new FormattingElementList();
				this.fragmentContextID = fragmentContext ? getTagID(this.treeAdapter.getTagName(fragmentContext)) : TAG_ID.UNKNOWN;
				this._setContextModes(fragmentContext !== null && fragmentContext !== void 0 ? fragmentContext : this.document, this.fragmentContextID);
				this.openElements = new OpenElementStack(this.document, this.treeAdapter, this);
			}
			static parse(html, options) {
				const parser = new this(options);
				parser.tokenizer.write(html, true);
				return parser.document;
			}
			static getFragmentParser(fragmentContext, options) {
				const opts = {
					...defaultParserOptions,
					...options
				};
				fragmentContext !== null && fragmentContext !== void 0 || (fragmentContext = opts.treeAdapter.createElement(TAG_NAMES.TEMPLATE, NS$1.HTML, []));
				const documentMock = opts.treeAdapter.createElement("documentmock", NS$1.HTML, []);
				const parser = new this(opts, documentMock, fragmentContext);
				if (parser.fragmentContextID === TAG_ID.TEMPLATE) parser.tmplInsertionModeStack.push(InsertionMode.IN_TEMPLATE);
				parser._initTokenizerForFragmentParsing();
				parser._insertFakeRootElement();
				parser._resetInsertionMode();
				parser._findFormInFragmentContext();
				return parser;
			}
			getFragment() {
				const rootElement = this.treeAdapter.getFirstChild(this.document);
				const fragment = this.treeAdapter.createDocumentFragment();
				this._adoptNodes(rootElement, fragment);
				return fragment;
			}
			/** @internal */
			_err(token, code, beforeToken) {
				var _a;
				if (!this.onParseError) return;
				const loc = (_a = token.location) !== null && _a !== void 0 ? _a : BASE_LOC;
				const err = {
					code,
					startLine: loc.startLine,
					startCol: loc.startCol,
					startOffset: loc.startOffset,
					endLine: beforeToken ? loc.startLine : loc.endLine,
					endCol: beforeToken ? loc.startCol : loc.endCol,
					endOffset: beforeToken ? loc.startOffset : loc.endOffset
				};
				this.onParseError(err);
			}
			/** @internal */
			onItemPush(node, tid, isTop) {
				var _a, _b;
				(_b = (_a = this.treeAdapter).onItemPush) === null || _b === void 0 || _b.call(_a, node);
				if (isTop && this.openElements.stackTop > 0) this._setContextModes(node, tid);
			}
			/** @internal */
			onItemPop(node, isTop) {
				var _a, _b, _c;
				if (this.options.sourceCodeLocationInfo) this._setEndLocation(node, this.currentToken);
				(_b = (_a = this.treeAdapter).onItemPop) === null || _b === void 0 || _b.call(_a, node, this.openElements.current);
				(_c = this.annotationXmlIntegrationPoints) === null || _c === void 0 || _c.delete(node);
				if (isTop) {
					let current;
					let currentTagId;
					if (this.openElements.stackTop === 0 && this.fragmentContext) {
						current = this.fragmentContext;
						currentTagId = this.fragmentContextID;
					} else ({current, currentTagId} = this.openElements);
					this._setContextModes(current, currentTagId);
				}
			}
			_setContextModes(current, tid) {
				const isHTML = current === this.document || current && this.treeAdapter.getNamespaceURI(current) === NS$1.HTML;
				this.currentNotInHTML = !isHTML;
				this.tokenizer.inForeignNode = !isHTML && current !== void 0 && tid !== void 0 && !this._isIntegrationPoint(tid, current);
			}
			/** @protected */
			_switchToTextParsing(currentToken, nextTokenizerState) {
				this._insertElement(currentToken, NS$1.HTML);
				this.tokenizer.state = nextTokenizerState;
				this.originalInsertionMode = this.insertionMode;
				this.insertionMode = InsertionMode.TEXT;
			}
			switchToPlaintextParsing() {
				this.insertionMode = InsertionMode.TEXT;
				this.originalInsertionMode = InsertionMode.IN_BODY;
				this.tokenizer.state = TokenizerMode.PLAINTEXT;
			}
			/** @protected */
			_getAdjustedCurrentElement() {
				return this.openElements.stackTop === 0 && this.fragmentContext ? this.fragmentContext : this.openElements.current;
			}
			/** @protected */
			_findFormInFragmentContext() {
				let node = this.fragmentContext;
				while (node) {
					if (this.treeAdapter.getTagName(node) === TAG_NAMES.FORM && this.treeAdapter.getNamespaceURI(node) === NS$1.HTML) {
						this.formElement = node;
						break;
					}
					node = this.treeAdapter.getParentNode(node);
				}
			}
			_initTokenizerForFragmentParsing() {
				if (!this.fragmentContext || this.treeAdapter.getNamespaceURI(this.fragmentContext) !== NS$1.HTML) return;
				switch (this.fragmentContextID) {
					case TAG_ID.TITLE:
					case TAG_ID.TEXTAREA:
						this.tokenizer.state = TokenizerMode.RCDATA;
						break;
					case TAG_ID.STYLE:
					case TAG_ID.XMP:
					case TAG_ID.IFRAME:
					case TAG_ID.NOEMBED:
					case TAG_ID.NOFRAMES:
					case TAG_ID.NOSCRIPT:
						this.tokenizer.state = TokenizerMode.RAWTEXT;
						break;
					case TAG_ID.SCRIPT:
						this.tokenizer.state = TokenizerMode.SCRIPT_DATA;
						break;
					case TAG_ID.PLAINTEXT:
						this.tokenizer.state = TokenizerMode.PLAINTEXT;
						break;
					default:
				}
			}
			/** @protected */
			_setDocumentType(token) {
				const name = token.name || "";
				const publicId = token.publicId || "";
				const systemId = token.systemId || "";
				this.treeAdapter.setDocumentType(this.document, name, publicId, systemId);
				if (token.location) {
					const docTypeNode = this.treeAdapter.getChildNodes(this.document).find((node) => this.treeAdapter.isDocumentTypeNode(node));
					if (docTypeNode) this.treeAdapter.setNodeSourceCodeLocation(docTypeNode, token.location);
				}
			}
			/** @protected */
			_attachElementToTree(element, location, insertionLocation) {
				if (this.options.sourceCodeLocationInfo) {
					const loc = location && {
						...location,
						startTag: location
					};
					this.treeAdapter.setNodeSourceCodeLocation(element, loc);
				}
				if (insertionLocation.beforeElement) this.treeAdapter.insertBefore(insertionLocation.parent, element, insertionLocation.beforeElement);
				else this.treeAdapter.appendChild(insertionLocation.parent, element);
			}
			/** @protected */
			_getInsertionLocation() {
				var _a;
				if (this._shouldFosterParentOnInsertion()) return this._findFosterParentingLocation();
				return {
					parent: (_a = this.openElements.currentTmplContentOrNode) !== null && _a !== void 0 ? _a : this.document,
					beforeElement: null
				};
			}
			/** @protected */
			_createElement(tagName, namespaceURI, attrs, intendedParent) {
				var _a, _b;
				const element = this.treeAdapter.createElement(tagName, namespaceURI, attrs);
				(_b = (_a = this.treeAdapter).onElementCreated) === null || _b === void 0 || _b.call(_a, element, {
					intendedParent,
					formElement: this.formElement,
					isInTemplate: this.openElements.tmplCount > 0
				});
				return element;
			}
			/**
			* For self-closing tags. Add an element to the tree, but skip adding it
			* to the stack.
			*/
			/** @protected */
			_appendElement(token, namespaceURI) {
				const insertionLocation = this._getInsertionLocation();
				const element = this._createElement(token.tagName, namespaceURI, token.attrs, insertionLocation.parent);
				this._attachElementToTree(element, token.location, insertionLocation);
			}
			/** @protected */
			_insertElement(token, namespaceURI) {
				const insertionLocation = this._getInsertionLocation();
				const element = this._createElement(token.tagName, namespaceURI, token.attrs, insertionLocation.parent);
				this._attachElementToTree(element, token.location, insertionLocation);
				this.openElements.push(element, token.tagID);
			}
			/** @protected */
			_insertFakeElement(tagName, tagID) {
				const insertionLocation = this._getInsertionLocation();
				const element = this._createElement(tagName, NS$1.HTML, [], insertionLocation.parent);
				this._attachElementToTree(element, null, insertionLocation);
				this.openElements.push(element, tagID);
			}
			/** @protected */
			_insertTemplate(token) {
				const insertionLocation = this._getInsertionLocation();
				const tmpl = this._createElement(token.tagName, NS$1.HTML, token.attrs, insertionLocation.parent);
				const content = this.treeAdapter.createDocumentFragment();
				this.treeAdapter.setTemplateContent(tmpl, content);
				this._attachElementToTree(tmpl, token.location, insertionLocation);
				this.openElements.push(tmpl, token.tagID);
				if (this.options.sourceCodeLocationInfo) this.treeAdapter.setNodeSourceCodeLocation(content, null);
			}
			/** @protected */
			_insertFakeRootElement() {
				const element = this._createElement(TAG_NAMES.HTML, NS$1.HTML, [], this.document);
				if (this.options.sourceCodeLocationInfo) this.treeAdapter.setNodeSourceCodeLocation(element, null);
				this.treeAdapter.appendChild(this.document, element);
				this.openElements.push(element, TAG_ID.HTML);
			}
			/** @protected */
			_appendCommentNode(token, parent) {
				const commentNode = this.treeAdapter.createCommentNode(token.data);
				this.treeAdapter.appendChild(parent, commentNode);
				if (this.options.sourceCodeLocationInfo) this.treeAdapter.setNodeSourceCodeLocation(commentNode, token.location);
			}
			/** @protected */
			_insertCharacters(token) {
				let parent;
				let beforeElement;
				if (this._shouldFosterParentOnInsertion()) {
					({parent, beforeElement} = this._findFosterParentingLocation());
					if (beforeElement) this.treeAdapter.insertTextBefore(parent, token.chars, beforeElement);
					else this.treeAdapter.insertText(parent, token.chars);
				} else {
					parent = this.openElements.currentTmplContentOrNode;
					this.treeAdapter.insertText(parent, token.chars);
				}
				if (!token.location) return;
				const siblings = this.treeAdapter.getChildNodes(parent);
				const textNode = siblings[(beforeElement ? siblings.lastIndexOf(beforeElement) : siblings.length) - 1];
				if (this.treeAdapter.getNodeSourceCodeLocation(textNode)) {
					const { endLine, endCol, endOffset } = token.location;
					this.treeAdapter.updateNodeSourceCodeLocation(textNode, {
						endLine,
						endCol,
						endOffset
					});
				} else if (this.options.sourceCodeLocationInfo) this.treeAdapter.setNodeSourceCodeLocation(textNode, token.location);
			}
			/** @protected */
			_adoptNodes(donor, recipient) {
				const children = [...this.treeAdapter.getChildNodes(donor)];
				for (let i = children.length - 1; i >= 0; i--) this.treeAdapter.detachNode(children[i]);
				for (const child of children) this.treeAdapter.appendChild(recipient, child);
			}
			/** @protected */
			_setEndLocation(element, closingToken) {
				if (this.treeAdapter.getNodeSourceCodeLocation(element) && closingToken.location) {
					const ctLoc = closingToken.location;
					const tn = this.treeAdapter.getTagName(element);
					const endLoc = closingToken.type === TokenType.END_TAG && tn === closingToken.tagName ? {
						endTag: { ...ctLoc },
						endLine: ctLoc.endLine,
						endCol: ctLoc.endCol,
						endOffset: ctLoc.endOffset
					} : {
						endLine: ctLoc.startLine,
						endCol: ctLoc.startCol,
						endOffset: ctLoc.startOffset
					};
					this.treeAdapter.updateNodeSourceCodeLocation(element, endLoc);
				}
			}
			shouldProcessStartTagTokenInForeignContent(token) {
				if (!this.currentNotInHTML) return false;
				let current;
				let currentTagId;
				if (this.openElements.stackTop === 0 && this.fragmentContext) {
					current = this.fragmentContext;
					currentTagId = this.fragmentContextID;
				} else ({current, currentTagId} = this.openElements);
				if (token.tagID === TAG_ID.SVG && this.treeAdapter.getTagName(current) === TAG_NAMES.ANNOTATION_XML && this.treeAdapter.getNamespaceURI(current) === NS$1.MATHML) return false;
				return this.tokenizer.inForeignNode || (token.tagID === TAG_ID.MGLYPH || token.tagID === TAG_ID.MALIGNMARK) && currentTagId !== void 0 && !this._isIntegrationPoint(currentTagId, current, NS$1.HTML);
			}
			/** @protected */
			_processToken(token) {
				switch (token.type) {
					case TokenType.CHARACTER:
						this.onCharacter(token);
						break;
					case TokenType.NULL_CHARACTER:
						this.onNullCharacter(token);
						break;
					case TokenType.COMMENT:
						this.onComment(token);
						break;
					case TokenType.DOCTYPE:
						this.onDoctype(token);
						break;
					case TokenType.START_TAG:
						this._processStartTag(token);
						break;
					case TokenType.END_TAG:
						this.onEndTag(token);
						break;
					case TokenType.EOF:
						this.onEof(token);
						break;
					case TokenType.WHITESPACE_CHARACTER:
						this.onWhitespaceCharacter(token);
						break;
				}
			}
			/** @protected */
			_isIntegrationPoint(tid, element, foreignNS) {
				var _a;
				const ns = this.treeAdapter.getNamespaceURI(element);
				if (tid === TAG_ID.ANNOTATION_XML && ns === NS$1.MATHML && foreignNS !== NS$1.MATHML) {
					const verdicts = (_a = this.annotationXmlIntegrationPoints) !== null && _a !== void 0 ? _a : this.annotationXmlIntegrationPoints = /* @__PURE__ */ new Map();
					let isIntegrationPoint$1 = verdicts.get(element);
					if (isIntegrationPoint$1 === void 0) {
						isIntegrationPoint$1 = isIntegrationPoint(tid, ns, this.treeAdapter.getAttrList(element));
						verdicts.set(element, isIntegrationPoint$1);
					}
					return isIntegrationPoint$1;
				}
				return isIntegrationPoint(tid, ns, EMPTY_ATTRS, foreignNS);
			}
			/** @protected */
			_reconstructActiveFormattingElements() {
				let oldest = null;
				for (let entry = this.activeFormattingElements.newest; entry !== null && entry.type === EntryType.Element && !this.openElements.contains(entry.element); entry = entry.older) oldest = entry;
				for (let entry = oldest; entry !== null && entry.type === EntryType.Element; entry = entry.newer) {
					this._insertElement(entry.token, this.treeAdapter.getNamespaceURI(entry.element));
					this.activeFormattingElements.replaceElement(entry, this.openElements.current);
				}
			}
			/** @protected */
			_closeTableCell() {
				this.openElements.generateImpliedEndTags();
				this.openElements.popUntilTableCellPopped();
				this.activeFormattingElements.clearToLastMarker();
				this.insertionMode = InsertionMode.IN_ROW;
			}
			/** @protected */
			_closePElement() {
				this.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.P);
				this.openElements.popUntilTagNamePopped(TAG_ID.P);
			}
			/** @protected */
			_resetInsertionMode() {
				const i = this.openElements.indexOfTopmostOf(INSERTION_MODE_TAGS);
				const tn = i === 0 && this.fragmentContext ? this.fragmentContextID : this.openElements.tagIDs[i];
				const node = i === 0 && this.fragmentContext ? this.fragmentContext : this.openElements.items[i];
				if (node !== void 0 && this.treeAdapter.getNamespaceURI(node) === NS$1.HTML) switch (tn) {
					case TAG_ID.TR:
						this.insertionMode = InsertionMode.IN_ROW;
						return;
					case TAG_ID.TBODY:
					case TAG_ID.THEAD:
					case TAG_ID.TFOOT:
						this.insertionMode = InsertionMode.IN_TABLE_BODY;
						return;
					case TAG_ID.CAPTION:
						this.insertionMode = InsertionMode.IN_CAPTION;
						return;
					case TAG_ID.COLGROUP:
						this.insertionMode = InsertionMode.IN_COLUMN_GROUP;
						return;
					case TAG_ID.TABLE:
						this.insertionMode = InsertionMode.IN_TABLE;
						return;
					case TAG_ID.BODY:
						this.insertionMode = InsertionMode.IN_BODY;
						return;
					case TAG_ID.FRAMESET:
						this.insertionMode = InsertionMode.IN_FRAMESET;
						return;
					case TAG_ID.SELECT:
						this._resetInsertionModeForSelect(i);
						return;
					case TAG_ID.TEMPLATE:
						this.insertionMode = this.tmplInsertionModeStack[this.tmplInsertionModeStack.length - 1];
						return;
					case TAG_ID.HTML:
						this.insertionMode = this.headElement ? InsertionMode.AFTER_HEAD : InsertionMode.BEFORE_HEAD;
						return;
					case TAG_ID.TD:
					case TAG_ID.TH:
						if (i > 0) {
							this.insertionMode = InsertionMode.IN_CELL;
							return;
						}
						break;
					case TAG_ID.HEAD:
						if (i > 0) {
							this.insertionMode = InsertionMode.IN_HEAD;
							return;
						}
						break;
				}
				this.insertionMode = InsertionMode.IN_BODY;
			}
			/** @protected */
			_resetInsertionModeForSelect(selectIdx) {
				if (selectIdx > 0) {
					const tableIdx = this.openElements.indexOfTopmost(TAG_ID.TABLE);
					if (tableIdx > 0 && tableIdx > this.openElements.indexOfTopmost(TAG_ID.TEMPLATE)) {
						this.insertionMode = InsertionMode.IN_SELECT_IN_TABLE;
						return;
					}
				}
				this.insertionMode = InsertionMode.IN_SELECT;
			}
			/** @protected */
			_isElementCausesFosterParenting(tn) {
				return TABLE_STRUCTURE_TAGS.has(tn);
			}
			/** @protected */
			_shouldFosterParentOnInsertion() {
				return this.fosterParentingEnabled && this.openElements.currentTagId !== void 0 && this._isElementCausesFosterParenting(this.openElements.currentTagId);
			}
			/** @protected */
			_findFosterParentingLocation() {
				const { openElements } = this;
				const tableIdx = openElements.indexOfTopmost(TAG_ID.TABLE);
				const templateIdx = openElements.indexOfTopmost(TAG_ID.TEMPLATE);
				if (templateIdx > tableIdx) return {
					parent: this.treeAdapter.getTemplateContent(openElements.items[templateIdx]),
					beforeElement: null
				};
				if (tableIdx !== -1) {
					const table = openElements.items[tableIdx];
					const parent = this.treeAdapter.getParentNode(table);
					if (parent) return {
						parent,
						beforeElement: table
					};
					return {
						parent: openElements.items[openElements.slotBelow(tableIdx)],
						beforeElement: null
					};
				}
				return {
					parent: openElements.items[0],
					beforeElement: null
				};
			}
			/** @protected */
			_fosterParentElement(element) {
				const location = this._findFosterParentingLocation();
				if (location.beforeElement) this.treeAdapter.insertBefore(location.parent, element, location.beforeElement);
				else this.treeAdapter.appendChild(location.parent, element);
			}
			/** @protected */
			_isSpecialElement(element, id) {
				return SPECIAL_ELEMENTS[this.treeAdapter.getNamespaceURI(element)].has(id);
			}
			/** @internal */
			onCharacter(token) {
				this.skipNextNewLine = false;
				if (this.tokenizer.inForeignNode) {
					characterInForeignContent(this, token);
					return;
				}
				switch (this.insertionMode) {
					case InsertionMode.INITIAL:
						tokenInInitialMode(this, token);
						break;
					case InsertionMode.BEFORE_HTML:
						tokenBeforeHtml(this, token);
						break;
					case InsertionMode.BEFORE_HEAD:
						tokenBeforeHead(this, token);
						break;
					case InsertionMode.IN_HEAD:
						tokenInHead(this, token);
						break;
					case InsertionMode.IN_HEAD_NO_SCRIPT:
						tokenInHeadNoScript(this, token);
						break;
					case InsertionMode.AFTER_HEAD:
						tokenAfterHead(this, token);
						break;
					case InsertionMode.IN_BODY:
					case InsertionMode.IN_CAPTION:
					case InsertionMode.IN_CELL:
					case InsertionMode.IN_TEMPLATE:
						characterInBody(this, token);
						break;
					case InsertionMode.TEXT:
					case InsertionMode.IN_SELECT:
					case InsertionMode.IN_SELECT_IN_TABLE:
						this._insertCharacters(token);
						break;
					case InsertionMode.IN_TABLE:
					case InsertionMode.IN_TABLE_BODY:
					case InsertionMode.IN_ROW:
						characterInTable(this, token);
						break;
					case InsertionMode.IN_TABLE_TEXT:
						characterInTableText(this, token);
						break;
					case InsertionMode.IN_COLUMN_GROUP:
						tokenInColumnGroup(this, token);
						break;
					case InsertionMode.AFTER_BODY:
						tokenAfterBody(this, token);
						break;
					case InsertionMode.AFTER_AFTER_BODY:
						tokenAfterAfterBody(this, token);
						break;
					default:
				}
			}
			/** @internal */
			onNullCharacter(token) {
				this.skipNextNewLine = false;
				if (this.tokenizer.inForeignNode) {
					nullCharacterInForeignContent(this, token);
					return;
				}
				switch (this.insertionMode) {
					case InsertionMode.INITIAL:
						tokenInInitialMode(this, token);
						break;
					case InsertionMode.BEFORE_HTML:
						tokenBeforeHtml(this, token);
						break;
					case InsertionMode.BEFORE_HEAD:
						tokenBeforeHead(this, token);
						break;
					case InsertionMode.IN_HEAD:
						tokenInHead(this, token);
						break;
					case InsertionMode.IN_HEAD_NO_SCRIPT:
						tokenInHeadNoScript(this, token);
						break;
					case InsertionMode.AFTER_HEAD:
						tokenAfterHead(this, token);
						break;
					case InsertionMode.TEXT:
						this._insertCharacters(token);
						break;
					case InsertionMode.IN_TABLE:
					case InsertionMode.IN_TABLE_BODY:
					case InsertionMode.IN_ROW:
						characterInTable(this, token);
						break;
					case InsertionMode.IN_COLUMN_GROUP:
						tokenInColumnGroup(this, token);
						break;
					case InsertionMode.AFTER_BODY:
						tokenAfterBody(this, token);
						break;
					case InsertionMode.AFTER_AFTER_BODY:
						tokenAfterAfterBody(this, token);
						break;
					default:
				}
			}
			/** @internal */
			onComment(token) {
				this.skipNextNewLine = false;
				if (this.currentNotInHTML) {
					appendComment(this, token);
					return;
				}
				switch (this.insertionMode) {
					case InsertionMode.INITIAL:
					case InsertionMode.BEFORE_HTML:
					case InsertionMode.BEFORE_HEAD:
					case InsertionMode.IN_HEAD:
					case InsertionMode.IN_HEAD_NO_SCRIPT:
					case InsertionMode.AFTER_HEAD:
					case InsertionMode.IN_BODY:
					case InsertionMode.IN_TABLE:
					case InsertionMode.IN_CAPTION:
					case InsertionMode.IN_COLUMN_GROUP:
					case InsertionMode.IN_TABLE_BODY:
					case InsertionMode.IN_ROW:
					case InsertionMode.IN_CELL:
					case InsertionMode.IN_SELECT:
					case InsertionMode.IN_SELECT_IN_TABLE:
					case InsertionMode.IN_TEMPLATE:
					case InsertionMode.IN_FRAMESET:
					case InsertionMode.AFTER_FRAMESET:
						appendComment(this, token);
						break;
					case InsertionMode.IN_TABLE_TEXT:
						tokenInTableText(this, token);
						break;
					case InsertionMode.AFTER_BODY:
						appendCommentToRootHtmlElement(this, token);
						break;
					case InsertionMode.AFTER_AFTER_BODY:
					case InsertionMode.AFTER_AFTER_FRAMESET:
						appendCommentToDocument(this, token);
						break;
					default:
				}
			}
			/** @internal */
			onDoctype(token) {
				this.skipNextNewLine = false;
				switch (this.insertionMode) {
					case InsertionMode.INITIAL:
						doctypeInInitialMode(this, token);
						break;
					case InsertionMode.BEFORE_HEAD:
					case InsertionMode.IN_HEAD:
					case InsertionMode.IN_HEAD_NO_SCRIPT:
					case InsertionMode.AFTER_HEAD:
						this._err(token, ERR.misplacedDoctype);
						break;
					case InsertionMode.IN_TABLE_TEXT:
						tokenInTableText(this, token);
						break;
					default:
				}
			}
			/** @internal */
			onStartTag(token) {
				this.skipNextNewLine = false;
				this.currentToken = token;
				this._processStartTag(token);
				if (token.selfClosing && !token.ackSelfClosing) this._err(token, ERR.nonVoidHtmlElementStartTagWithTrailingSolidus);
			}
			/**
			* Processes a given start tag.
			*
			* `onStartTag` checks if a self-closing tag was recognized. When a token
			* is moved inbetween multiple insertion modes, this check for self-closing
			* could lead to false positives. To avoid this, `_processStartTag` is used
			* for nested calls.
			*
			* @param token The token to process.
			* @protected
			*/
			_processStartTag(token) {
				if (this.shouldProcessStartTagTokenInForeignContent(token)) startTagInForeignContent(this, token);
				else this._startTagOutsideForeignContent(token);
			}
			/** @protected */
			_startTagOutsideForeignContent(token) {
				switch (this.insertionMode) {
					case InsertionMode.INITIAL:
						tokenInInitialMode(this, token);
						break;
					case InsertionMode.BEFORE_HTML:
						startTagBeforeHtml(this, token);
						break;
					case InsertionMode.BEFORE_HEAD:
						startTagBeforeHead(this, token);
						break;
					case InsertionMode.IN_HEAD:
						startTagInHead(this, token);
						break;
					case InsertionMode.IN_HEAD_NO_SCRIPT:
						startTagInHeadNoScript(this, token);
						break;
					case InsertionMode.AFTER_HEAD:
						startTagAfterHead(this, token);
						break;
					case InsertionMode.IN_BODY:
						startTagInBody(this, token);
						break;
					case InsertionMode.IN_TABLE:
						startTagInTable(this, token);
						break;
					case InsertionMode.IN_TABLE_TEXT:
						tokenInTableText(this, token);
						break;
					case InsertionMode.IN_CAPTION:
						startTagInCaption(this, token);
						break;
					case InsertionMode.IN_COLUMN_GROUP:
						startTagInColumnGroup(this, token);
						break;
					case InsertionMode.IN_TABLE_BODY:
						startTagInTableBody(this, token);
						break;
					case InsertionMode.IN_ROW:
						startTagInRow(this, token);
						break;
					case InsertionMode.IN_CELL:
						startTagInCell(this, token);
						break;
					case InsertionMode.IN_SELECT:
						startTagInSelect(this, token);
						break;
					case InsertionMode.IN_SELECT_IN_TABLE:
						startTagInSelectInTable(this, token);
						break;
					case InsertionMode.IN_TEMPLATE:
						startTagInTemplate(this, token);
						break;
					case InsertionMode.AFTER_BODY:
						startTagAfterBody(this, token);
						break;
					case InsertionMode.IN_FRAMESET:
						startTagInFrameset(this, token);
						break;
					case InsertionMode.AFTER_FRAMESET:
						startTagAfterFrameset(this, token);
						break;
					case InsertionMode.AFTER_AFTER_BODY:
						startTagAfterAfterBody(this, token);
						break;
					case InsertionMode.AFTER_AFTER_FRAMESET:
						startTagAfterAfterFrameset(this, token);
						break;
					default:
				}
			}
			/** @internal */
			onEndTag(token) {
				this.skipNextNewLine = false;
				this.currentToken = token;
				if (this.currentNotInHTML) endTagInForeignContent(this, token);
				else this._endTagOutsideForeignContent(token);
			}
			/** @protected */
			_endTagOutsideForeignContent(token) {
				switch (this.insertionMode) {
					case InsertionMode.INITIAL:
						tokenInInitialMode(this, token);
						break;
					case InsertionMode.BEFORE_HTML:
						endTagBeforeHtml(this, token);
						break;
					case InsertionMode.BEFORE_HEAD:
						endTagBeforeHead(this, token);
						break;
					case InsertionMode.IN_HEAD:
						endTagInHead(this, token);
						break;
					case InsertionMode.IN_HEAD_NO_SCRIPT:
						endTagInHeadNoScript(this, token);
						break;
					case InsertionMode.AFTER_HEAD:
						endTagAfterHead(this, token);
						break;
					case InsertionMode.IN_BODY:
						endTagInBody(this, token);
						break;
					case InsertionMode.TEXT:
						endTagInText(this, token);
						break;
					case InsertionMode.IN_TABLE:
						endTagInTable(this, token);
						break;
					case InsertionMode.IN_TABLE_TEXT:
						tokenInTableText(this, token);
						break;
					case InsertionMode.IN_CAPTION:
						endTagInCaption(this, token);
						break;
					case InsertionMode.IN_COLUMN_GROUP:
						endTagInColumnGroup(this, token);
						break;
					case InsertionMode.IN_TABLE_BODY:
						endTagInTableBody(this, token);
						break;
					case InsertionMode.IN_ROW:
						endTagInRow(this, token);
						break;
					case InsertionMode.IN_CELL:
						endTagInCell(this, token);
						break;
					case InsertionMode.IN_SELECT:
						endTagInSelect(this, token);
						break;
					case InsertionMode.IN_SELECT_IN_TABLE:
						endTagInSelectInTable(this, token);
						break;
					case InsertionMode.IN_TEMPLATE:
						endTagInTemplate(this, token);
						break;
					case InsertionMode.AFTER_BODY:
						endTagAfterBody(this, token);
						break;
					case InsertionMode.IN_FRAMESET:
						endTagInFrameset(this, token);
						break;
					case InsertionMode.AFTER_FRAMESET:
						endTagAfterFrameset(this, token);
						break;
					case InsertionMode.AFTER_AFTER_BODY:
						tokenAfterAfterBody(this, token);
						break;
					default:
				}
			}
			/** @internal */
			onEof(token) {
				switch (this.insertionMode) {
					case InsertionMode.INITIAL:
						tokenInInitialMode(this, token);
						break;
					case InsertionMode.BEFORE_HTML:
						tokenBeforeHtml(this, token);
						break;
					case InsertionMode.BEFORE_HEAD:
						tokenBeforeHead(this, token);
						break;
					case InsertionMode.IN_HEAD:
						tokenInHead(this, token);
						break;
					case InsertionMode.IN_HEAD_NO_SCRIPT:
						tokenInHeadNoScript(this, token);
						break;
					case InsertionMode.AFTER_HEAD:
						tokenAfterHead(this, token);
						break;
					case InsertionMode.IN_BODY:
					case InsertionMode.IN_TABLE:
					case InsertionMode.IN_CAPTION:
					case InsertionMode.IN_COLUMN_GROUP:
					case InsertionMode.IN_TABLE_BODY:
					case InsertionMode.IN_ROW:
					case InsertionMode.IN_CELL:
					case InsertionMode.IN_SELECT:
					case InsertionMode.IN_SELECT_IN_TABLE:
						eofInBody(this, token);
						break;
					case InsertionMode.TEXT:
						eofInText(this, token);
						break;
					case InsertionMode.IN_TABLE_TEXT:
						tokenInTableText(this, token);
						break;
					case InsertionMode.IN_TEMPLATE:
						eofInTemplate(this, token);
						break;
					case InsertionMode.AFTER_BODY:
					case InsertionMode.IN_FRAMESET:
					case InsertionMode.AFTER_FRAMESET:
					case InsertionMode.AFTER_AFTER_BODY:
					case InsertionMode.AFTER_AFTER_FRAMESET:
						stopParsing(this, token);
						break;
					default:
				}
			}
			/** @internal */
			onWhitespaceCharacter(token) {
				if (this.skipNextNewLine) {
					this.skipNextNewLine = false;
					if (token.chars.charCodeAt(0) === CODE_POINTS.LINE_FEED) {
						if (token.chars.length === 1) return;
						token.chars = token.chars.substr(1);
					}
				}
				if (this.tokenizer.inForeignNode) {
					this._insertCharacters(token);
					return;
				}
				switch (this.insertionMode) {
					case InsertionMode.IN_HEAD:
					case InsertionMode.IN_HEAD_NO_SCRIPT:
					case InsertionMode.AFTER_HEAD:
					case InsertionMode.TEXT:
					case InsertionMode.IN_COLUMN_GROUP:
					case InsertionMode.IN_SELECT:
					case InsertionMode.IN_SELECT_IN_TABLE:
					case InsertionMode.IN_FRAMESET:
					case InsertionMode.AFTER_FRAMESET:
						this._insertCharacters(token);
						break;
					case InsertionMode.IN_BODY:
					case InsertionMode.IN_CAPTION:
					case InsertionMode.IN_CELL:
					case InsertionMode.IN_TEMPLATE:
					case InsertionMode.AFTER_BODY:
					case InsertionMode.AFTER_AFTER_BODY:
					case InsertionMode.AFTER_AFTER_FRAMESET:
						whitespaceCharacterInBody(this, token);
						break;
					case InsertionMode.IN_TABLE:
					case InsertionMode.IN_TABLE_BODY:
					case InsertionMode.IN_ROW:
						characterInTable(this, token);
						break;
					case InsertionMode.IN_TABLE_TEXT:
						whitespaceCharacterInTableText(this, token);
						break;
					default:
				}
			}
		};
		function aaObtainFormattingElementEntry(p, token) {
			let formattingElementEntry = p.activeFormattingElements.getElementEntryInScopeWithTagName(token.tagName);
			if (formattingElementEntry) {
				if (!p.openElements.contains(formattingElementEntry.element)) {
					p.activeFormattingElements.removeEntry(formattingElementEntry);
					formattingElementEntry = null;
				} else if (!p.openElements.hasInScope(token.tagID, formattingElementEntry.element)) formattingElementEntry = null;
			} else genericEndTagInBody(p, token);
			return formattingElementEntry;
		}
		function aaObtainFurthestBlock(p, formattingElementEntry) {
			const { openElements } = p;
			const formattingIdx = openElements._indexOf(formattingElementEntry.element);
			for (let idx = openElements.slotAbove(formattingIdx); idx !== -1; idx = openElements.slotAbove(idx)) if (p._isSpecialElement(openElements.items[idx], openElements.tagIDs[idx])) return idx;
			openElements.shortenToLength(formattingIdx);
			p.activeFormattingElements.removeEntry(formattingElementEntry);
			return -1;
		}
		function aaInnerLoop(p, furthestBlockIdx, formattingElement) {
			const furthestBlock = p.openElements.items[furthestBlockIdx];
			let lastElement = furthestBlock;
			let nextIdx = p.openElements.slotBelow(furthestBlockIdx);
			const intendedParent = p.openElements.getCommonAncestor(formattingElement);
			for (let i = 0, idx = nextIdx; p.openElements.items[idx] !== formattingElement; i++, idx = nextIdx) {
				let element = p.openElements.items[idx];
				nextIdx = p.openElements.slotBelow(idx);
				const elementEntry = p.activeFormattingElements.getElementEntry(element);
				const counterOverflow = elementEntry && i >= AA_INNER_LOOP_ITER;
				if (!elementEntry || counterOverflow) {
					if (counterOverflow) p.activeFormattingElements.removeEntry(elementEntry);
					p.openElements.removeAt(idx);
				} else {
					element = aaRecreateElementFromEntry(p, elementEntry, intendedParent);
					if (lastElement === furthestBlock) p.activeFormattingElements.bookmark = elementEntry;
					p.treeAdapter.detachNode(lastElement);
					p.treeAdapter.appendChild(element, lastElement);
					lastElement = element;
				}
			}
			return lastElement;
		}
		function aaRecreateElementFromEntry(p, elementEntry, intendedParent) {
			const ns = p.treeAdapter.getNamespaceURI(elementEntry.element);
			const newElement = p._createElement(elementEntry.token.tagName, ns, elementEntry.token.attrs, intendedParent);
			p.openElements.replace(elementEntry.element, newElement);
			p.activeFormattingElements.replaceElement(elementEntry, newElement);
			return newElement;
		}
		function aaInsertLastNodeInCommonAncestor(p, commonAncestor, lastElement) {
			const tid = getTagID(p.treeAdapter.getTagName(commonAncestor));
			if (p._isElementCausesFosterParenting(tid)) p._fosterParentElement(lastElement);
			else {
				const ns = p.treeAdapter.getNamespaceURI(commonAncestor);
				if (tid === TAG_ID.TEMPLATE && ns === NS$1.HTML) commonAncestor = p.treeAdapter.getTemplateContent(commonAncestor);
				p.treeAdapter.appendChild(commonAncestor, lastElement);
			}
		}
		function aaReplaceFormattingElement(p, furthestBlock, formattingElementEntry) {
			const ns = p.treeAdapter.getNamespaceURI(formattingElementEntry.element);
			const { token } = formattingElementEntry;
			const newElement = p._createElement(token.tagName, ns, token.attrs, furthestBlock);
			p._adoptNodes(furthestBlock, newElement);
			p.treeAdapter.appendChild(furthestBlock, newElement);
			p.activeFormattingElements.insertElementAfterBookmark(newElement, token);
			p.activeFormattingElements.removeEntry(formattingElementEntry);
			const formattingIdx = p.openElements._indexOf(formattingElementEntry.element);
			let furthestBlockIdx = p.openElements.slotAbove(formattingIdx);
			while (p.openElements.items[furthestBlockIdx] !== furthestBlock) furthestBlockIdx = p.openElements.slotAbove(furthestBlockIdx);
			p.openElements.replaceFormattingElement(formattingIdx, furthestBlockIdx, newElement, token.tagID);
		}
		function callAdoptionAgency(p, token) {
			const { current, currentTagId } = p.openElements;
			if (currentTagId === token.tagID && p.treeAdapter.getNamespaceURI(current) === NS$1.HTML && !p.activeFormattingElements.getElementEntry(current)) {
				p.openElements.pop();
				return;
			}
			for (let i = 0; i < AA_OUTER_LOOP_ITER; i++) {
				const formattingElementEntry = aaObtainFormattingElementEntry(p, token);
				if (!formattingElementEntry) break;
				const furthestBlockIdx = aaObtainFurthestBlock(p, formattingElementEntry);
				if (furthestBlockIdx === -1) break;
				const furthestBlock = p.openElements.items[furthestBlockIdx];
				p.activeFormattingElements.bookmark = formattingElementEntry;
				const lastElement = aaInnerLoop(p, furthestBlockIdx, formattingElementEntry.element);
				const commonAncestor = p.openElements.getCommonAncestor(formattingElementEntry.element);
				p.treeAdapter.detachNode(lastElement);
				if (commonAncestor) aaInsertLastNodeInCommonAncestor(p, commonAncestor, lastElement);
				aaReplaceFormattingElement(p, furthestBlock, formattingElementEntry);
			}
		}
		function appendComment(p, token) {
			p._appendCommentNode(token, p.openElements.currentTmplContentOrNode);
		}
		function appendCommentToRootHtmlElement(p, token) {
			p._appendCommentNode(token, p.openElements.items[0]);
		}
		function appendCommentToDocument(p, token) {
			p._appendCommentNode(token, p.document);
		}
		function stopParsing(p, token) {
			p.stopped = true;
			if (token.location) {
				const target = p.fragmentContext ? 0 : 2;
				for (let i = p.openElements.stackTop; i >= target; i = p.openElements.slotBelow(i)) p._setEndLocation(p.openElements.items[i], token);
				if (!p.fragmentContext && p.openElements.stackTop >= 0) {
					const htmlElement = p.openElements.items[0];
					const htmlLocation = p.treeAdapter.getNodeSourceCodeLocation(htmlElement);
					if (htmlLocation && !htmlLocation.endTag) {
						p._setEndLocation(htmlElement, token);
						if (p.openElements.stackTop >= 1) {
							const bodyElement = p.openElements.items[1];
							const bodyLocation = p.treeAdapter.getNodeSourceCodeLocation(bodyElement);
							if (bodyLocation && !bodyLocation.endTag) p._setEndLocation(bodyElement, token);
						}
					}
				}
			}
		}
		function doctypeInInitialMode(p, token) {
			p._setDocumentType(token);
			const mode = token.forceQuirks ? DOCUMENT_MODE.QUIRKS : getDocumentMode(token);
			if (!isConforming(token)) p._err(token, ERR.nonConformingDoctype);
			p.treeAdapter.setDocumentMode(p.document, mode);
			p.insertionMode = InsertionMode.BEFORE_HTML;
		}
		function tokenInInitialMode(p, token) {
			p._err(token, ERR.missingDoctype, true);
			p.treeAdapter.setDocumentMode(p.document, DOCUMENT_MODE.QUIRKS);
			p.insertionMode = InsertionMode.BEFORE_HTML;
			p._processToken(token);
		}
		function startTagBeforeHtml(p, token) {
			if (token.tagID === TAG_ID.HTML) {
				p._insertElement(token, NS$1.HTML);
				p.insertionMode = InsertionMode.BEFORE_HEAD;
			} else tokenBeforeHtml(p, token);
		}
		function endTagBeforeHtml(p, token) {
			const tn = token.tagID;
			if (tn === TAG_ID.HTML || tn === TAG_ID.HEAD || tn === TAG_ID.BODY || tn === TAG_ID.BR) tokenBeforeHtml(p, token);
		}
		function tokenBeforeHtml(p, token) {
			p._insertFakeRootElement();
			p.insertionMode = InsertionMode.BEFORE_HEAD;
			p._processToken(token);
		}
		function startTagBeforeHead(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.HEAD:
					p._insertElement(token, NS$1.HTML);
					p.headElement = p.openElements.current;
					p.insertionMode = InsertionMode.IN_HEAD;
					break;
				default: tokenBeforeHead(p, token);
			}
		}
		function endTagBeforeHead(p, token) {
			const tn = token.tagID;
			if (tn === TAG_ID.HEAD || tn === TAG_ID.BODY || tn === TAG_ID.HTML || tn === TAG_ID.BR) tokenBeforeHead(p, token);
			else p._err(token, ERR.endTagWithoutMatchingOpenElement);
		}
		function tokenBeforeHead(p, token) {
			p._insertFakeElement(TAG_NAMES.HEAD, TAG_ID.HEAD);
			p.headElement = p.openElements.current;
			p.insertionMode = InsertionMode.IN_HEAD;
			p._processToken(token);
		}
		function startTagInHead(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.BASE:
				case TAG_ID.BASEFONT:
				case TAG_ID.BGSOUND:
				case TAG_ID.LINK:
				case TAG_ID.META:
					p._appendElement(token, NS$1.HTML);
					token.ackSelfClosing = true;
					break;
				case TAG_ID.TITLE:
					p._switchToTextParsing(token, TokenizerMode.RCDATA);
					break;
				case TAG_ID.NOSCRIPT:
					if (p.options.scriptingEnabled) p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
					else {
						p._insertElement(token, NS$1.HTML);
						p.insertionMode = InsertionMode.IN_HEAD_NO_SCRIPT;
					}
					break;
				case TAG_ID.NOFRAMES:
				case TAG_ID.STYLE:
					p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
					break;
				case TAG_ID.SCRIPT:
					p._switchToTextParsing(token, TokenizerMode.SCRIPT_DATA);
					break;
				case TAG_ID.TEMPLATE:
					p._insertTemplate(token);
					p.activeFormattingElements.insertMarker();
					p.framesetOk = false;
					p.insertionMode = InsertionMode.IN_TEMPLATE;
					p.tmplInsertionModeStack.push(InsertionMode.IN_TEMPLATE);
					break;
				case TAG_ID.HEAD:
					p._err(token, ERR.misplacedStartTagForHeadElement);
					break;
				default: tokenInHead(p, token);
			}
		}
		function endTagInHead(p, token) {
			switch (token.tagID) {
				case TAG_ID.HEAD:
					p.openElements.pop();
					p.insertionMode = InsertionMode.AFTER_HEAD;
					break;
				case TAG_ID.BODY:
				case TAG_ID.BR:
				case TAG_ID.HTML:
					tokenInHead(p, token);
					break;
				case TAG_ID.TEMPLATE:
					templateEndTagInHead(p, token);
					break;
				default: p._err(token, ERR.endTagWithoutMatchingOpenElement);
			}
		}
		function templateEndTagInHead(p, token) {
			if (p.openElements.tmplCount > 0) {
				p.openElements.generateImpliedEndTagsThoroughly();
				if (p.openElements.currentTagId !== TAG_ID.TEMPLATE) p._err(token, ERR.closingOfElementWithOpenChildElements);
				p.openElements.popUntilTagNamePopped(TAG_ID.TEMPLATE);
				p.activeFormattingElements.clearToLastMarker();
				p.tmplInsertionModeStack.pop();
				p._resetInsertionMode();
			} else p._err(token, ERR.endTagWithoutMatchingOpenElement);
		}
		function tokenInHead(p, token) {
			p.openElements.pop();
			p.insertionMode = InsertionMode.AFTER_HEAD;
			p._processToken(token);
		}
		function startTagInHeadNoScript(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.BASEFONT:
				case TAG_ID.BGSOUND:
				case TAG_ID.HEAD:
				case TAG_ID.LINK:
				case TAG_ID.META:
				case TAG_ID.NOFRAMES:
				case TAG_ID.STYLE:
					startTagInHead(p, token);
					break;
				case TAG_ID.NOSCRIPT:
					p._err(token, ERR.nestedNoscriptInHead);
					break;
				default: tokenInHeadNoScript(p, token);
			}
		}
		function endTagInHeadNoScript(p, token) {
			switch (token.tagID) {
				case TAG_ID.NOSCRIPT:
					p.openElements.pop();
					p.insertionMode = InsertionMode.IN_HEAD;
					break;
				case TAG_ID.BR:
					tokenInHeadNoScript(p, token);
					break;
				default: p._err(token, ERR.endTagWithoutMatchingOpenElement);
			}
		}
		function tokenInHeadNoScript(p, token) {
			const errCode = token.type === TokenType.EOF ? ERR.openElementsLeftAfterEof : ERR.disallowedContentInNoscriptInHead;
			p._err(token, errCode);
			p.openElements.pop();
			p.insertionMode = InsertionMode.IN_HEAD;
			p._processToken(token);
		}
		function startTagAfterHead(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.BODY:
					p._insertElement(token, NS$1.HTML);
					p.framesetOk = false;
					p.insertionMode = InsertionMode.IN_BODY;
					break;
				case TAG_ID.FRAMESET:
					p._insertElement(token, NS$1.HTML);
					p.insertionMode = InsertionMode.IN_FRAMESET;
					break;
				case TAG_ID.BASE:
				case TAG_ID.BASEFONT:
				case TAG_ID.BGSOUND:
				case TAG_ID.LINK:
				case TAG_ID.META:
				case TAG_ID.NOFRAMES:
				case TAG_ID.SCRIPT:
				case TAG_ID.STYLE:
				case TAG_ID.TEMPLATE:
				case TAG_ID.TITLE:
					p._err(token, ERR.abandonedHeadElementChild);
					p.openElements.push(p.headElement, TAG_ID.HEAD);
					startTagInHead(p, token);
					p.openElements.remove(p.headElement);
					break;
				case TAG_ID.HEAD:
					p._err(token, ERR.misplacedStartTagForHeadElement);
					break;
				default: tokenAfterHead(p, token);
			}
		}
		function endTagAfterHead(p, token) {
			switch (token.tagID) {
				case TAG_ID.BODY:
				case TAG_ID.HTML:
				case TAG_ID.BR:
					tokenAfterHead(p, token);
					break;
				case TAG_ID.TEMPLATE:
					templateEndTagInHead(p, token);
					break;
				default: p._err(token, ERR.endTagWithoutMatchingOpenElement);
			}
		}
		function tokenAfterHead(p, token) {
			p._insertFakeElement(TAG_NAMES.BODY, TAG_ID.BODY);
			p.insertionMode = InsertionMode.IN_BODY;
			modeInBody(p, token);
		}
		function modeInBody(p, token) {
			switch (token.type) {
				case TokenType.CHARACTER:
					characterInBody(p, token);
					break;
				case TokenType.WHITESPACE_CHARACTER:
					whitespaceCharacterInBody(p, token);
					break;
				case TokenType.COMMENT:
					appendComment(p, token);
					break;
				case TokenType.START_TAG:
					startTagInBody(p, token);
					break;
				case TokenType.END_TAG:
					endTagInBody(p, token);
					break;
				case TokenType.EOF:
					eofInBody(p, token);
					break;
				default:
			}
		}
		function whitespaceCharacterInBody(p, token) {
			p._reconstructActiveFormattingElements();
			p._insertCharacters(token);
		}
		function characterInBody(p, token) {
			p._reconstructActiveFormattingElements();
			p._insertCharacters(token);
			p.framesetOk = false;
		}
		function htmlStartTagInBody(p, token) {
			if (p.openElements.tmplCount === 0) p.treeAdapter.adoptAttributes(p.openElements.items[0], token.attrs);
		}
		function bodyStartTagInBody(p, token) {
			const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
			if (bodyElement && p.openElements.tmplCount === 0) {
				p.framesetOk = false;
				p.treeAdapter.adoptAttributes(bodyElement, token.attrs);
			}
		}
		function framesetStartTagInBody(p, token) {
			const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
			if (p.framesetOk && bodyElement) {
				p.treeAdapter.detachNode(bodyElement);
				p.openElements.popAllUpToHtmlElement();
				p._insertElement(token, NS$1.HTML);
				p.insertionMode = InsertionMode.IN_FRAMESET;
			}
		}
		function addressStartTagInBody(p, token) {
			if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
			p._insertElement(token, NS$1.HTML);
		}
		function numberedHeaderStartTagInBody(p, token) {
			if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
			if (p.openElements.currentTagId !== void 0 && NUMBERED_HEADERS$1.has(p.openElements.currentTagId)) p.openElements.pop();
			p._insertElement(token, NS$1.HTML);
		}
		function preStartTagInBody(p, token) {
			if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
			p._insertElement(token, NS$1.HTML);
			p.skipNextNewLine = true;
			p.framesetOk = false;
		}
		function formStartTagInBody(p, token) {
			const inTemplate = p.openElements.tmplCount > 0;
			if (!p.formElement || inTemplate) {
				if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
				p._insertElement(token, NS$1.HTML);
				if (!inTemplate) p.formElement = p.openElements.current;
			}
		}
		function listItemStartTagInBody(p, token) {
			p.framesetOk = false;
			const idx = token.tagID === TAG_ID.LI ? p.openElements.indexOfTopmost(TAG_ID.LI) : Math.max(p.openElements.indexOfTopmost(TAG_ID.DD), p.openElements.indexOfTopmost(TAG_ID.DT));
			if (idx !== -1 && !p.openElements.hasListItemBoundaryAbove(idx)) {
				const elementId = p.openElements.tagIDs[idx];
				p.openElements.generateImpliedEndTagsWithExclusion(elementId);
				p.openElements.popUntilTagNamePopped(elementId);
			}
			if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
			p._insertElement(token, NS$1.HTML);
		}
		function plaintextStartTagInBody(p, token) {
			if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
			p._insertElement(token, NS$1.HTML);
			p.tokenizer.state = TokenizerMode.PLAINTEXT;
		}
		function buttonStartTagInBody(p, token) {
			if (p.openElements.hasInScope(TAG_ID.BUTTON)) {
				p.openElements.generateImpliedEndTags();
				p.openElements.popUntilTagNamePopped(TAG_ID.BUTTON);
			}
			p._reconstructActiveFormattingElements();
			p._insertElement(token, NS$1.HTML);
			p.framesetOk = false;
		}
		function aStartTagInBody(p, token) {
			const activeElementEntry = p.activeFormattingElements.getElementEntryInScopeWithTagName(TAG_NAMES.A);
			if (activeElementEntry) {
				callAdoptionAgency(p, token);
				p.openElements.remove(activeElementEntry.element);
				p.activeFormattingElements.removeEntry(activeElementEntry);
			}
			p._reconstructActiveFormattingElements();
			p._insertElement(token, NS$1.HTML);
			p.activeFormattingElements.pushElement(p.openElements.current, token);
		}
		function bStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			p._insertElement(token, NS$1.HTML);
			p.activeFormattingElements.pushElement(p.openElements.current, token);
		}
		function nobrStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			if (p.openElements.hasInScope(TAG_ID.NOBR)) {
				callAdoptionAgency(p, token);
				p._reconstructActiveFormattingElements();
			}
			p._insertElement(token, NS$1.HTML);
			p.activeFormattingElements.pushElement(p.openElements.current, token);
		}
		function appletStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			p._insertElement(token, NS$1.HTML);
			p.activeFormattingElements.insertMarker();
			p.framesetOk = false;
		}
		function tableStartTagInBody(p, token) {
			if (p.treeAdapter.getDocumentMode(p.document) !== DOCUMENT_MODE.QUIRKS && p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
			p._insertElement(token, NS$1.HTML);
			p.framesetOk = false;
			p.insertionMode = InsertionMode.IN_TABLE;
		}
		function areaStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			p._appendElement(token, NS$1.HTML);
			p.framesetOk = false;
			token.ackSelfClosing = true;
		}
		function isHiddenInput(token) {
			const inputType = getTokenAttr(token, ATTRS.TYPE);
			return inputType != null && inputType.toLowerCase() === HIDDEN_INPUT_TYPE;
		}
		function inputStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			p._appendElement(token, NS$1.HTML);
			if (!isHiddenInput(token)) p.framesetOk = false;
			token.ackSelfClosing = true;
		}
		function paramStartTagInBody(p, token) {
			p._appendElement(token, NS$1.HTML);
			token.ackSelfClosing = true;
		}
		function hrStartTagInBody(p, token) {
			if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
			p._appendElement(token, NS$1.HTML);
			p.framesetOk = false;
			token.ackSelfClosing = true;
		}
		function imageStartTagInBody(p, token) {
			token.tagName = TAG_NAMES.IMG;
			token.tagID = TAG_ID.IMG;
			areaStartTagInBody(p, token);
		}
		function textareaStartTagInBody(p, token) {
			p._insertElement(token, NS$1.HTML);
			p.skipNextNewLine = true;
			p.tokenizer.state = TokenizerMode.RCDATA;
			p.originalInsertionMode = p.insertionMode;
			p.framesetOk = false;
			p.insertionMode = InsertionMode.TEXT;
		}
		function xmpStartTagInBody(p, token) {
			if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
			p._reconstructActiveFormattingElements();
			p.framesetOk = false;
			p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
		}
		function iframeStartTagInBody(p, token) {
			p.framesetOk = false;
			p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
		}
		function rawTextStartTagInBody(p, token) {
			p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
		}
		function selectStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			p._insertElement(token, NS$1.HTML);
			p.framesetOk = false;
			p.insertionMode = p.insertionMode === InsertionMode.IN_TABLE || p.insertionMode === InsertionMode.IN_CAPTION || p.insertionMode === InsertionMode.IN_TABLE_BODY || p.insertionMode === InsertionMode.IN_ROW || p.insertionMode === InsertionMode.IN_CELL ? InsertionMode.IN_SELECT_IN_TABLE : InsertionMode.IN_SELECT;
		}
		function optgroupStartTagInBody(p, token) {
			if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
			p._reconstructActiveFormattingElements();
			p._insertElement(token, NS$1.HTML);
		}
		function rbStartTagInBody(p, token) {
			if (p.openElements.hasInScope(TAG_ID.RUBY)) p.openElements.generateImpliedEndTags();
			p._insertElement(token, NS$1.HTML);
		}
		function rtStartTagInBody(p, token) {
			if (p.openElements.hasInScope(TAG_ID.RUBY)) p.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.RTC);
			p._insertElement(token, NS$1.HTML);
		}
		function mathStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			adjustTokenMathMLAttrs(token);
			adjustTokenXMLAttrs(token);
			if (token.selfClosing) p._appendElement(token, NS$1.MATHML);
			else p._insertElement(token, NS$1.MATHML);
			token.ackSelfClosing = true;
		}
		function svgStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			adjustTokenSVGAttrs(token);
			adjustTokenXMLAttrs(token);
			if (token.selfClosing) p._appendElement(token, NS$1.SVG);
			else p._insertElement(token, NS$1.SVG);
			token.ackSelfClosing = true;
		}
		function genericStartTagInBody(p, token) {
			p._reconstructActiveFormattingElements();
			p._insertElement(token, NS$1.HTML);
		}
		function startTagInBody(p, token) {
			switch (token.tagID) {
				case TAG_ID.I:
				case TAG_ID.S:
				case TAG_ID.B:
				case TAG_ID.U:
				case TAG_ID.EM:
				case TAG_ID.TT:
				case TAG_ID.BIG:
				case TAG_ID.CODE:
				case TAG_ID.FONT:
				case TAG_ID.SMALL:
				case TAG_ID.STRIKE:
				case TAG_ID.STRONG:
					bStartTagInBody(p, token);
					break;
				case TAG_ID.A:
					aStartTagInBody(p, token);
					break;
				case TAG_ID.H1:
				case TAG_ID.H2:
				case TAG_ID.H3:
				case TAG_ID.H4:
				case TAG_ID.H5:
				case TAG_ID.H6:
					numberedHeaderStartTagInBody(p, token);
					break;
				case TAG_ID.P:
				case TAG_ID.DL:
				case TAG_ID.OL:
				case TAG_ID.UL:
				case TAG_ID.DIV:
				case TAG_ID.DIR:
				case TAG_ID.NAV:
				case TAG_ID.MAIN:
				case TAG_ID.MENU:
				case TAG_ID.ASIDE:
				case TAG_ID.CENTER:
				case TAG_ID.FIGURE:
				case TAG_ID.FOOTER:
				case TAG_ID.HEADER:
				case TAG_ID.HGROUP:
				case TAG_ID.DIALOG:
				case TAG_ID.DETAILS:
				case TAG_ID.ADDRESS:
				case TAG_ID.ARTICLE:
				case TAG_ID.SEARCH:
				case TAG_ID.SECTION:
				case TAG_ID.SUMMARY:
				case TAG_ID.FIELDSET:
				case TAG_ID.BLOCKQUOTE:
				case TAG_ID.FIGCAPTION:
					addressStartTagInBody(p, token);
					break;
				case TAG_ID.LI:
				case TAG_ID.DD:
				case TAG_ID.DT:
					listItemStartTagInBody(p, token);
					break;
				case TAG_ID.BR:
				case TAG_ID.IMG:
				case TAG_ID.WBR:
				case TAG_ID.AREA:
				case TAG_ID.EMBED:
				case TAG_ID.KEYGEN:
					areaStartTagInBody(p, token);
					break;
				case TAG_ID.HR:
					hrStartTagInBody(p, token);
					break;
				case TAG_ID.RB:
				case TAG_ID.RTC:
					rbStartTagInBody(p, token);
					break;
				case TAG_ID.RT:
				case TAG_ID.RP:
					rtStartTagInBody(p, token);
					break;
				case TAG_ID.PRE:
				case TAG_ID.LISTING:
					preStartTagInBody(p, token);
					break;
				case TAG_ID.XMP:
					xmpStartTagInBody(p, token);
					break;
				case TAG_ID.SVG:
					svgStartTagInBody(p, token);
					break;
				case TAG_ID.HTML:
					htmlStartTagInBody(p, token);
					break;
				case TAG_ID.BASE:
				case TAG_ID.LINK:
				case TAG_ID.META:
				case TAG_ID.STYLE:
				case TAG_ID.TITLE:
				case TAG_ID.SCRIPT:
				case TAG_ID.BGSOUND:
				case TAG_ID.BASEFONT:
				case TAG_ID.TEMPLATE:
					startTagInHead(p, token);
					break;
				case TAG_ID.BODY:
					bodyStartTagInBody(p, token);
					break;
				case TAG_ID.FORM:
					formStartTagInBody(p, token);
					break;
				case TAG_ID.NOBR:
					nobrStartTagInBody(p, token);
					break;
				case TAG_ID.MATH:
					mathStartTagInBody(p, token);
					break;
				case TAG_ID.TABLE:
					tableStartTagInBody(p, token);
					break;
				case TAG_ID.INPUT:
					inputStartTagInBody(p, token);
					break;
				case TAG_ID.PARAM:
				case TAG_ID.TRACK:
				case TAG_ID.SOURCE:
					paramStartTagInBody(p, token);
					break;
				case TAG_ID.IMAGE:
					imageStartTagInBody(p, token);
					break;
				case TAG_ID.BUTTON:
					buttonStartTagInBody(p, token);
					break;
				case TAG_ID.APPLET:
				case TAG_ID.OBJECT:
				case TAG_ID.MARQUEE:
					appletStartTagInBody(p, token);
					break;
				case TAG_ID.IFRAME:
					iframeStartTagInBody(p, token);
					break;
				case TAG_ID.SELECT:
					selectStartTagInBody(p, token);
					break;
				case TAG_ID.OPTION:
				case TAG_ID.OPTGROUP:
					optgroupStartTagInBody(p, token);
					break;
				case TAG_ID.NOEMBED:
				case TAG_ID.NOFRAMES:
					rawTextStartTagInBody(p, token);
					break;
				case TAG_ID.FRAMESET:
					framesetStartTagInBody(p, token);
					break;
				case TAG_ID.TEXTAREA:
					textareaStartTagInBody(p, token);
					break;
				case TAG_ID.NOSCRIPT:
					if (p.options.scriptingEnabled) rawTextStartTagInBody(p, token);
					else genericStartTagInBody(p, token);
					break;
				case TAG_ID.PLAINTEXT:
					plaintextStartTagInBody(p, token);
					break;
				case TAG_ID.COL:
				case TAG_ID.TH:
				case TAG_ID.TD:
				case TAG_ID.TR:
				case TAG_ID.HEAD:
				case TAG_ID.FRAME:
				case TAG_ID.TBODY:
				case TAG_ID.TFOOT:
				case TAG_ID.THEAD:
				case TAG_ID.CAPTION:
				case TAG_ID.COLGROUP: break;
				default: genericStartTagInBody(p, token);
			}
		}
		function bodyEndTagInBody(p, token) {
			if (p.openElements.hasInScope(TAG_ID.BODY)) {
				p.insertionMode = InsertionMode.AFTER_BODY;
				if (p.options.sourceCodeLocationInfo) {
					const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
					if (bodyElement) p._setEndLocation(bodyElement, token);
				}
			}
		}
		function htmlEndTagInBody(p, token) {
			if (p.openElements.hasInScope(TAG_ID.BODY)) {
				p.insertionMode = InsertionMode.AFTER_BODY;
				endTagAfterBody(p, token);
			}
		}
		function addressEndTagInBody(p, token) {
			const tn = token.tagID;
			if (p.openElements.hasInScope(tn)) {
				p.openElements.generateImpliedEndTags();
				p.openElements.popUntilTagNamePopped(tn);
			}
		}
		function formEndTagInBody(p) {
			const inTemplate = p.openElements.tmplCount > 0;
			const { formElement } = p;
			if (!inTemplate) p.formElement = null;
			if ((formElement || inTemplate) && p.openElements.hasInScope(TAG_ID.FORM)) {
				p.openElements.generateImpliedEndTags();
				if (inTemplate) p.openElements.popUntilTagNamePopped(TAG_ID.FORM);
				else if (formElement) p.openElements.remove(formElement);
			}
		}
		function pEndTagInBody(p) {
			if (!p.openElements.hasInButtonScope(TAG_ID.P)) p._insertFakeElement(TAG_NAMES.P, TAG_ID.P);
			p._closePElement();
		}
		function liEndTagInBody(p) {
			if (p.openElements.hasInListItemScope(TAG_ID.LI)) {
				p.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.LI);
				p.openElements.popUntilTagNamePopped(TAG_ID.LI);
			}
		}
		function ddEndTagInBody(p, token) {
			const tn = token.tagID;
			if (p.openElements.hasInScope(tn)) {
				p.openElements.generateImpliedEndTagsWithExclusion(tn);
				p.openElements.popUntilTagNamePopped(tn);
			}
		}
		function numberedHeaderEndTagInBody(p) {
			if (p.openElements.hasNumberedHeaderInScope()) {
				p.openElements.generateImpliedEndTags();
				p.openElements.popUntilNumberedHeaderPopped();
			}
		}
		function appletEndTagInBody(p, token) {
			const tn = token.tagID;
			if (p.openElements.hasInScope(tn)) {
				p.openElements.generateImpliedEndTags();
				p.openElements.popUntilTagNamePopped(tn);
				p.activeFormattingElements.clearToLastMarker();
			}
		}
		function brEndTagInBody(p) {
			p._reconstructActiveFormattingElements();
			p._insertFakeElement(TAG_NAMES.BR, TAG_ID.BR);
			p.openElements.pop();
			p.framesetOk = false;
		}
		function genericEndTagInBody(p, token) {
			const tid = token.tagID;
			const i = tid === TAG_ID.UNKNOWN ? p.openElements.indexOfTopmostByName(NS$1.HTML, token.tagName) : p.openElements.indexOfTopmost(tid);
			if (i > 0 && !p.openElements.hasSpecialElementAbove(i)) {
				p.openElements.generateImpliedEndTagsWithExclusion(tid);
				if (p.openElements.stackTop >= i) p.openElements.shortenToLength(i);
			}
		}
		function endTagInBody(p, token) {
			switch (token.tagID) {
				case TAG_ID.A:
				case TAG_ID.B:
				case TAG_ID.I:
				case TAG_ID.S:
				case TAG_ID.U:
				case TAG_ID.EM:
				case TAG_ID.TT:
				case TAG_ID.BIG:
				case TAG_ID.CODE:
				case TAG_ID.FONT:
				case TAG_ID.NOBR:
				case TAG_ID.SMALL:
				case TAG_ID.STRIKE:
				case TAG_ID.STRONG:
					callAdoptionAgency(p, token);
					break;
				case TAG_ID.P:
					pEndTagInBody(p);
					break;
				case TAG_ID.DL:
				case TAG_ID.UL:
				case TAG_ID.OL:
				case TAG_ID.DIR:
				case TAG_ID.DIV:
				case TAG_ID.NAV:
				case TAG_ID.PRE:
				case TAG_ID.MAIN:
				case TAG_ID.MENU:
				case TAG_ID.ASIDE:
				case TAG_ID.BUTTON:
				case TAG_ID.CENTER:
				case TAG_ID.FIGURE:
				case TAG_ID.FOOTER:
				case TAG_ID.HEADER:
				case TAG_ID.HGROUP:
				case TAG_ID.DIALOG:
				case TAG_ID.ADDRESS:
				case TAG_ID.ARTICLE:
				case TAG_ID.DETAILS:
				case TAG_ID.SEARCH:
				case TAG_ID.SECTION:
				case TAG_ID.SUMMARY:
				case TAG_ID.LISTING:
				case TAG_ID.FIELDSET:
				case TAG_ID.BLOCKQUOTE:
				case TAG_ID.FIGCAPTION:
					addressEndTagInBody(p, token);
					break;
				case TAG_ID.LI:
					liEndTagInBody(p);
					break;
				case TAG_ID.DD:
				case TAG_ID.DT:
					ddEndTagInBody(p, token);
					break;
				case TAG_ID.H1:
				case TAG_ID.H2:
				case TAG_ID.H3:
				case TAG_ID.H4:
				case TAG_ID.H5:
				case TAG_ID.H6:
					numberedHeaderEndTagInBody(p);
					break;
				case TAG_ID.BR:
					brEndTagInBody(p);
					break;
				case TAG_ID.BODY:
					bodyEndTagInBody(p, token);
					break;
				case TAG_ID.HTML:
					htmlEndTagInBody(p, token);
					break;
				case TAG_ID.FORM:
					formEndTagInBody(p);
					break;
				case TAG_ID.APPLET:
				case TAG_ID.OBJECT:
				case TAG_ID.MARQUEE:
					appletEndTagInBody(p, token);
					break;
				case TAG_ID.TEMPLATE:
					templateEndTagInHead(p, token);
					break;
				default: genericEndTagInBody(p, token);
			}
		}
		function eofInBody(p, token) {
			if (p.tmplInsertionModeStack.length > 0) eofInTemplate(p, token);
			else stopParsing(p, token);
		}
		function endTagInText(p, token) {
			var _a;
			if (token.tagID === TAG_ID.SCRIPT) (_a = p.scriptHandler) === null || _a === void 0 || _a.call(p, p.openElements.current);
			p.openElements.pop();
			p.insertionMode = p.originalInsertionMode;
		}
		function eofInText(p, token) {
			p._err(token, ERR.eofInElementThatCanContainOnlyText);
			p.openElements.pop();
			p.insertionMode = p.originalInsertionMode;
			p.onEof(token);
		}
		function characterInTable(p, token) {
			if (p.openElements.currentTagId !== void 0 && TABLE_STRUCTURE_TAGS.has(p.openElements.currentTagId)) {
				p.pendingCharacterTokens.length = 0;
				p.hasNonWhitespacePendingCharacterToken = false;
				p.originalInsertionMode = p.insertionMode;
				p.insertionMode = InsertionMode.IN_TABLE_TEXT;
				switch (token.type) {
					case TokenType.CHARACTER:
						characterInTableText(p, token);
						break;
					case TokenType.WHITESPACE_CHARACTER:
						whitespaceCharacterInTableText(p, token);
						break;
				}
			} else tokenInTable(p, token);
		}
		function captionStartTagInTable(p, token) {
			p.openElements.clearBackToTableContext();
			p.activeFormattingElements.insertMarker();
			p._insertElement(token, NS$1.HTML);
			p.insertionMode = InsertionMode.IN_CAPTION;
		}
		function colgroupStartTagInTable(p, token) {
			p.openElements.clearBackToTableContext();
			p._insertElement(token, NS$1.HTML);
			p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
		}
		function colStartTagInTable(p, token) {
			p.openElements.clearBackToTableContext();
			p._insertFakeElement(TAG_NAMES.COLGROUP, TAG_ID.COLGROUP);
			p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
			startTagInColumnGroup(p, token);
		}
		function tbodyStartTagInTable(p, token) {
			p.openElements.clearBackToTableContext();
			p._insertElement(token, NS$1.HTML);
			p.insertionMode = InsertionMode.IN_TABLE_BODY;
		}
		function tdStartTagInTable(p, token) {
			p.openElements.clearBackToTableContext();
			p._insertFakeElement(TAG_NAMES.TBODY, TAG_ID.TBODY);
			p.insertionMode = InsertionMode.IN_TABLE_BODY;
			startTagInTableBody(p, token);
		}
		function tableStartTagInTable(p, token) {
			if (p.openElements.hasInTableScope(TAG_ID.TABLE)) {
				p.openElements.popUntilTagNamePopped(TAG_ID.TABLE);
				p._resetInsertionMode();
				p._processStartTag(token);
			}
		}
		function inputStartTagInTable(p, token) {
			if (isHiddenInput(token)) p._appendElement(token, NS$1.HTML);
			else tokenInTable(p, token);
			token.ackSelfClosing = true;
		}
		function formStartTagInTable(p, token) {
			if (!p.formElement && p.openElements.tmplCount === 0) {
				p._insertElement(token, NS$1.HTML);
				p.formElement = p.openElements.current;
				p.openElements.pop();
			}
		}
		function startTagInTable(p, token) {
			switch (token.tagID) {
				case TAG_ID.TD:
				case TAG_ID.TH:
				case TAG_ID.TR:
					tdStartTagInTable(p, token);
					break;
				case TAG_ID.STYLE:
				case TAG_ID.SCRIPT:
				case TAG_ID.TEMPLATE:
					startTagInHead(p, token);
					break;
				case TAG_ID.COL:
					colStartTagInTable(p, token);
					break;
				case TAG_ID.FORM:
					formStartTagInTable(p, token);
					break;
				case TAG_ID.TABLE:
					tableStartTagInTable(p, token);
					break;
				case TAG_ID.TBODY:
				case TAG_ID.TFOOT:
				case TAG_ID.THEAD:
					tbodyStartTagInTable(p, token);
					break;
				case TAG_ID.INPUT:
					inputStartTagInTable(p, token);
					break;
				case TAG_ID.CAPTION:
					captionStartTagInTable(p, token);
					break;
				case TAG_ID.COLGROUP:
					colgroupStartTagInTable(p, token);
					break;
				default: tokenInTable(p, token);
			}
		}
		function endTagInTable(p, token) {
			switch (token.tagID) {
				case TAG_ID.TABLE:
					if (p.openElements.hasInTableScope(TAG_ID.TABLE)) {
						p.openElements.popUntilTagNamePopped(TAG_ID.TABLE);
						p._resetInsertionMode();
					}
					break;
				case TAG_ID.TEMPLATE:
					templateEndTagInHead(p, token);
					break;
				case TAG_ID.BODY:
				case TAG_ID.CAPTION:
				case TAG_ID.COL:
				case TAG_ID.COLGROUP:
				case TAG_ID.HTML:
				case TAG_ID.TBODY:
				case TAG_ID.TD:
				case TAG_ID.TFOOT:
				case TAG_ID.TH:
				case TAG_ID.THEAD:
				case TAG_ID.TR: break;
				default: tokenInTable(p, token);
			}
		}
		function tokenInTable(p, token) {
			const savedFosterParentingState = p.fosterParentingEnabled;
			p.fosterParentingEnabled = true;
			modeInBody(p, token);
			p.fosterParentingEnabled = savedFosterParentingState;
		}
		function whitespaceCharacterInTableText(p, token) {
			p.pendingCharacterTokens.push(token);
		}
		function characterInTableText(p, token) {
			p.pendingCharacterTokens.push(token);
			p.hasNonWhitespacePendingCharacterToken = true;
		}
		function tokenInTableText(p, token) {
			let i = 0;
			if (p.hasNonWhitespacePendingCharacterToken) for (; i < p.pendingCharacterTokens.length; i++) tokenInTable(p, p.pendingCharacterTokens[i]);
			else for (; i < p.pendingCharacterTokens.length; i++) p._insertCharacters(p.pendingCharacterTokens[i]);
			p.insertionMode = p.originalInsertionMode;
			p._processToken(token);
		}
		const TABLE_VOID_ELEMENTS = /* @__PURE__ */ new Set([
			TAG_ID.CAPTION,
			TAG_ID.COL,
			TAG_ID.COLGROUP,
			TAG_ID.TBODY,
			TAG_ID.TD,
			TAG_ID.TFOOT,
			TAG_ID.TH,
			TAG_ID.THEAD,
			TAG_ID.TR
		]);
		function startTagInCaption(p, token) {
			const tn = token.tagID;
			if (TABLE_VOID_ELEMENTS.has(tn)) {
				if (p.openElements.hasInTableScope(TAG_ID.CAPTION)) {
					p.openElements.generateImpliedEndTags();
					p.openElements.popUntilTagNamePopped(TAG_ID.CAPTION);
					p.activeFormattingElements.clearToLastMarker();
					p.insertionMode = InsertionMode.IN_TABLE;
					startTagInTable(p, token);
				}
			} else startTagInBody(p, token);
		}
		function endTagInCaption(p, token) {
			const tn = token.tagID;
			switch (tn) {
				case TAG_ID.CAPTION:
				case TAG_ID.TABLE:
					if (p.openElements.hasInTableScope(TAG_ID.CAPTION)) {
						p.openElements.generateImpliedEndTags();
						p.openElements.popUntilTagNamePopped(TAG_ID.CAPTION);
						p.activeFormattingElements.clearToLastMarker();
						p.insertionMode = InsertionMode.IN_TABLE;
						if (tn === TAG_ID.TABLE) endTagInTable(p, token);
					}
					break;
				case TAG_ID.BODY:
				case TAG_ID.COL:
				case TAG_ID.COLGROUP:
				case TAG_ID.HTML:
				case TAG_ID.TBODY:
				case TAG_ID.TD:
				case TAG_ID.TFOOT:
				case TAG_ID.TH:
				case TAG_ID.THEAD:
				case TAG_ID.TR: break;
				default: endTagInBody(p, token);
			}
		}
		function startTagInColumnGroup(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.COL:
					p._appendElement(token, NS$1.HTML);
					token.ackSelfClosing = true;
					break;
				case TAG_ID.TEMPLATE:
					startTagInHead(p, token);
					break;
				default: tokenInColumnGroup(p, token);
			}
		}
		function endTagInColumnGroup(p, token) {
			switch (token.tagID) {
				case TAG_ID.COLGROUP:
					if (p.openElements.currentTagId === TAG_ID.COLGROUP) {
						p.openElements.pop();
						p.insertionMode = InsertionMode.IN_TABLE;
					}
					break;
				case TAG_ID.TEMPLATE:
					templateEndTagInHead(p, token);
					break;
				case TAG_ID.COL: break;
				default: tokenInColumnGroup(p, token);
			}
		}
		function tokenInColumnGroup(p, token) {
			if (p.openElements.currentTagId === TAG_ID.COLGROUP) {
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE;
				p._processToken(token);
			}
		}
		function startTagInTableBody(p, token) {
			switch (token.tagID) {
				case TAG_ID.TR:
					p.openElements.clearBackToTableBodyContext();
					p._insertElement(token, NS$1.HTML);
					p.insertionMode = InsertionMode.IN_ROW;
					break;
				case TAG_ID.TH:
				case TAG_ID.TD:
					p.openElements.clearBackToTableBodyContext();
					p._insertFakeElement(TAG_NAMES.TR, TAG_ID.TR);
					p.insertionMode = InsertionMode.IN_ROW;
					startTagInRow(p, token);
					break;
				case TAG_ID.CAPTION:
				case TAG_ID.COL:
				case TAG_ID.COLGROUP:
				case TAG_ID.TBODY:
				case TAG_ID.TFOOT:
				case TAG_ID.THEAD:
					if (p.openElements.hasTableBodyContextInTableScope()) {
						p.openElements.clearBackToTableBodyContext();
						p.openElements.pop();
						p.insertionMode = InsertionMode.IN_TABLE;
						startTagInTable(p, token);
					}
					break;
				default: startTagInTable(p, token);
			}
		}
		function endTagInTableBody(p, token) {
			const tn = token.tagID;
			switch (token.tagID) {
				case TAG_ID.TBODY:
				case TAG_ID.TFOOT:
				case TAG_ID.THEAD:
					if (p.openElements.hasInTableScope(tn)) {
						p.openElements.clearBackToTableBodyContext();
						p.openElements.pop();
						p.insertionMode = InsertionMode.IN_TABLE;
					}
					break;
				case TAG_ID.TABLE:
					if (p.openElements.hasTableBodyContextInTableScope()) {
						p.openElements.clearBackToTableBodyContext();
						p.openElements.pop();
						p.insertionMode = InsertionMode.IN_TABLE;
						endTagInTable(p, token);
					}
					break;
				case TAG_ID.BODY:
				case TAG_ID.CAPTION:
				case TAG_ID.COL:
				case TAG_ID.COLGROUP:
				case TAG_ID.HTML:
				case TAG_ID.TD:
				case TAG_ID.TH:
				case TAG_ID.TR: break;
				default: endTagInTable(p, token);
			}
		}
		function startTagInRow(p, token) {
			switch (token.tagID) {
				case TAG_ID.TH:
				case TAG_ID.TD:
					p.openElements.clearBackToTableRowContext();
					p._insertElement(token, NS$1.HTML);
					p.insertionMode = InsertionMode.IN_CELL;
					p.activeFormattingElements.insertMarker();
					break;
				case TAG_ID.CAPTION:
				case TAG_ID.COL:
				case TAG_ID.COLGROUP:
				case TAG_ID.TBODY:
				case TAG_ID.TFOOT:
				case TAG_ID.THEAD:
				case TAG_ID.TR:
					if (p.openElements.hasInTableScope(TAG_ID.TR)) {
						p.openElements.clearBackToTableRowContext();
						p.openElements.pop();
						p.insertionMode = InsertionMode.IN_TABLE_BODY;
						startTagInTableBody(p, token);
					}
					break;
				default: startTagInTable(p, token);
			}
		}
		function endTagInRow(p, token) {
			switch (token.tagID) {
				case TAG_ID.TR:
					if (p.openElements.hasInTableScope(TAG_ID.TR)) {
						p.openElements.clearBackToTableRowContext();
						p.openElements.pop();
						p.insertionMode = InsertionMode.IN_TABLE_BODY;
					}
					break;
				case TAG_ID.TABLE:
					if (p.openElements.hasInTableScope(TAG_ID.TR)) {
						p.openElements.clearBackToTableRowContext();
						p.openElements.pop();
						p.insertionMode = InsertionMode.IN_TABLE_BODY;
						endTagInTableBody(p, token);
					}
					break;
				case TAG_ID.TBODY:
				case TAG_ID.TFOOT:
				case TAG_ID.THEAD:
					if (p.openElements.hasInTableScope(token.tagID) || p.openElements.hasInTableScope(TAG_ID.TR)) {
						p.openElements.clearBackToTableRowContext();
						p.openElements.pop();
						p.insertionMode = InsertionMode.IN_TABLE_BODY;
						endTagInTableBody(p, token);
					}
					break;
				case TAG_ID.BODY:
				case TAG_ID.CAPTION:
				case TAG_ID.COL:
				case TAG_ID.COLGROUP:
				case TAG_ID.HTML:
				case TAG_ID.TD:
				case TAG_ID.TH: break;
				default: endTagInTable(p, token);
			}
		}
		function startTagInCell(p, token) {
			const tn = token.tagID;
			if (TABLE_VOID_ELEMENTS.has(tn)) {
				if (p.openElements.hasInTableScope(TAG_ID.TD) || p.openElements.hasInTableScope(TAG_ID.TH)) {
					p._closeTableCell();
					startTagInRow(p, token);
				}
			} else startTagInBody(p, token);
		}
		function endTagInCell(p, token) {
			const tn = token.tagID;
			switch (tn) {
				case TAG_ID.TD:
				case TAG_ID.TH:
					if (p.openElements.hasInTableScope(tn)) {
						p.openElements.generateImpliedEndTags();
						p.openElements.popUntilTagNamePopped(tn);
						p.activeFormattingElements.clearToLastMarker();
						p.insertionMode = InsertionMode.IN_ROW;
					}
					break;
				case TAG_ID.TABLE:
				case TAG_ID.TBODY:
				case TAG_ID.TFOOT:
				case TAG_ID.THEAD:
				case TAG_ID.TR:
					if (p.openElements.hasInTableScope(tn)) {
						p._closeTableCell();
						endTagInRow(p, token);
					}
					break;
				case TAG_ID.BODY:
				case TAG_ID.CAPTION:
				case TAG_ID.COL:
				case TAG_ID.COLGROUP:
				case TAG_ID.HTML: break;
				default: endTagInBody(p, token);
			}
		}
		function startTagInSelect(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.OPTION:
					if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
					p._insertElement(token, NS$1.HTML);
					break;
				case TAG_ID.OPTGROUP:
					if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
					if (p.openElements.currentTagId === TAG_ID.OPTGROUP) p.openElements.pop();
					p._insertElement(token, NS$1.HTML);
					break;
				case TAG_ID.HR:
					if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
					if (p.openElements.currentTagId === TAG_ID.OPTGROUP) p.openElements.pop();
					p._appendElement(token, NS$1.HTML);
					token.ackSelfClosing = true;
					break;
				case TAG_ID.INPUT:
				case TAG_ID.KEYGEN:
				case TAG_ID.TEXTAREA:
				case TAG_ID.SELECT:
					if (p.openElements.hasInSelectScope(TAG_ID.SELECT)) {
						p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
						p._resetInsertionMode();
						if (token.tagID !== TAG_ID.SELECT) p._processStartTag(token);
					}
					break;
				case TAG_ID.SCRIPT:
				case TAG_ID.TEMPLATE:
					startTagInHead(p, token);
					break;
				default:
			}
		}
		function endTagInSelect(p, token) {
			switch (token.tagID) {
				case TAG_ID.OPTGROUP:
					if (p.openElements.stackTop > 0 && p.openElements.currentTagId === TAG_ID.OPTION && p.openElements.tagIDs[p.openElements.slotBelow(p.openElements.stackTop)] === TAG_ID.OPTGROUP) p.openElements.pop();
					if (p.openElements.currentTagId === TAG_ID.OPTGROUP) p.openElements.pop();
					break;
				case TAG_ID.OPTION:
					if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
					break;
				case TAG_ID.SELECT:
					if (p.openElements.hasInSelectScope(TAG_ID.SELECT)) {
						p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
						p._resetInsertionMode();
					}
					break;
				case TAG_ID.TEMPLATE:
					templateEndTagInHead(p, token);
					break;
				default:
			}
		}
		function startTagInSelectInTable(p, token) {
			const tn = token.tagID;
			if (tn === TAG_ID.CAPTION || tn === TAG_ID.TABLE || tn === TAG_ID.TBODY || tn === TAG_ID.TFOOT || tn === TAG_ID.THEAD || tn === TAG_ID.TR || tn === TAG_ID.TD || tn === TAG_ID.TH) {
				p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
				p._resetInsertionMode();
				p._processStartTag(token);
			} else startTagInSelect(p, token);
		}
		function endTagInSelectInTable(p, token) {
			const tn = token.tagID;
			if (tn === TAG_ID.CAPTION || tn === TAG_ID.TABLE || tn === TAG_ID.TBODY || tn === TAG_ID.TFOOT || tn === TAG_ID.THEAD || tn === TAG_ID.TR || tn === TAG_ID.TD || tn === TAG_ID.TH) {
				if (p.openElements.hasInTableScope(tn)) {
					p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
					p._resetInsertionMode();
					p.onEndTag(token);
				}
			} else endTagInSelect(p, token);
		}
		function startTagInTemplate(p, token) {
			switch (token.tagID) {
				case TAG_ID.BASE:
				case TAG_ID.BASEFONT:
				case TAG_ID.BGSOUND:
				case TAG_ID.LINK:
				case TAG_ID.META:
				case TAG_ID.NOFRAMES:
				case TAG_ID.SCRIPT:
				case TAG_ID.STYLE:
				case TAG_ID.TEMPLATE:
				case TAG_ID.TITLE:
					startTagInHead(p, token);
					break;
				case TAG_ID.CAPTION:
				case TAG_ID.COLGROUP:
				case TAG_ID.TBODY:
				case TAG_ID.TFOOT:
				case TAG_ID.THEAD:
					p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_TABLE;
					p.insertionMode = InsertionMode.IN_TABLE;
					startTagInTable(p, token);
					break;
				case TAG_ID.COL:
					p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_COLUMN_GROUP;
					p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
					startTagInColumnGroup(p, token);
					break;
				case TAG_ID.TR:
					p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_TABLE_BODY;
					p.insertionMode = InsertionMode.IN_TABLE_BODY;
					startTagInTableBody(p, token);
					break;
				case TAG_ID.TD:
				case TAG_ID.TH:
					p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_ROW;
					p.insertionMode = InsertionMode.IN_ROW;
					startTagInRow(p, token);
					break;
				default:
					p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_BODY;
					p.insertionMode = InsertionMode.IN_BODY;
					startTagInBody(p, token);
			}
		}
		function endTagInTemplate(p, token) {
			if (token.tagID === TAG_ID.TEMPLATE) templateEndTagInHead(p, token);
		}
		function eofInTemplate(p, token) {
			if (p.openElements.tmplCount > 0) {
				do {
					p.openElements.popUntilTagNamePopped(TAG_ID.TEMPLATE);
					p.activeFormattingElements.clearToLastMarker();
					p.tmplInsertionModeStack.pop();
				} while (p.openElements.tmplCount > 0);
				p._resetInsertionMode();
				p.onEof(token);
			} else stopParsing(p, token);
		}
		function startTagAfterBody(p, token) {
			if (token.tagID === TAG_ID.HTML) startTagInBody(p, token);
			else tokenAfterBody(p, token);
		}
		function endTagAfterBody(p, token) {
			var _a;
			if (token.tagID === TAG_ID.HTML) {
				if (!p.fragmentContext) p.insertionMode = InsertionMode.AFTER_AFTER_BODY;
				if (p.options.sourceCodeLocationInfo && p.openElements.tagIDs[0] === TAG_ID.HTML) {
					p._setEndLocation(p.openElements.items[0], token);
					const bodyElement = p.openElements.items[1];
					if (bodyElement && !((_a = p.treeAdapter.getNodeSourceCodeLocation(bodyElement)) === null || _a === void 0 ? void 0 : _a.endTag)) p._setEndLocation(bodyElement, token);
				}
			} else tokenAfterBody(p, token);
		}
		function tokenAfterBody(p, token) {
			p.insertionMode = InsertionMode.IN_BODY;
			modeInBody(p, token);
		}
		function startTagInFrameset(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.FRAMESET:
					p._insertElement(token, NS$1.HTML);
					break;
				case TAG_ID.FRAME:
					p._appendElement(token, NS$1.HTML);
					token.ackSelfClosing = true;
					break;
				case TAG_ID.NOFRAMES:
					startTagInHead(p, token);
					break;
				default:
			}
		}
		function endTagInFrameset(p, token) {
			if (token.tagID === TAG_ID.FRAMESET && !p.openElements.isRootHtmlElementCurrent()) {
				p.openElements.pop();
				if (!p.fragmentContext && p.openElements.currentTagId !== TAG_ID.FRAMESET) p.insertionMode = InsertionMode.AFTER_FRAMESET;
			}
		}
		function startTagAfterFrameset(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.NOFRAMES:
					startTagInHead(p, token);
					break;
				default:
			}
		}
		function endTagAfterFrameset(p, token) {
			if (token.tagID === TAG_ID.HTML) p.insertionMode = InsertionMode.AFTER_AFTER_FRAMESET;
		}
		function startTagAfterAfterBody(p, token) {
			if (token.tagID === TAG_ID.HTML) startTagInBody(p, token);
			else tokenAfterAfterBody(p, token);
		}
		function tokenAfterAfterBody(p, token) {
			p.insertionMode = InsertionMode.IN_BODY;
			modeInBody(p, token);
		}
		function startTagAfterAfterFrameset(p, token) {
			switch (token.tagID) {
				case TAG_ID.HTML:
					startTagInBody(p, token);
					break;
				case TAG_ID.NOFRAMES:
					startTagInHead(p, token);
					break;
				default:
			}
		}
		function nullCharacterInForeignContent(p, token) {
			token.chars = "�";
			p._insertCharacters(token);
		}
		function characterInForeignContent(p, token) {
			p._insertCharacters(token);
			p.framesetOk = false;
		}
		function popUntilHtmlOrIntegrationPoint(p) {
			while (p.treeAdapter.getNamespaceURI(p.openElements.current) !== NS$1.HTML && p.openElements.currentTagId !== void 0 && !p._isIntegrationPoint(p.openElements.currentTagId, p.openElements.current)) p.openElements.pop();
		}
		function startTagInForeignContent(p, token) {
			if (causesExit(token)) {
				popUntilHtmlOrIntegrationPoint(p);
				p._startTagOutsideForeignContent(token);
			} else {
				const current = p._getAdjustedCurrentElement();
				const currentNs = p.treeAdapter.getNamespaceURI(current);
				if (currentNs === NS$1.MATHML) adjustTokenMathMLAttrs(token);
				else if (currentNs === NS$1.SVG) {
					adjustTokenSVGTagName(token);
					adjustTokenSVGAttrs(token);
				}
				adjustTokenXMLAttrs(token);
				if (token.selfClosing) p._appendElement(token, currentNs);
				else p._insertElement(token, currentNs);
				token.ackSelfClosing = true;
			}
		}
		function endTagInForeignContent(p, token) {
			if (token.tagID === TAG_ID.P || token.tagID === TAG_ID.BR) {
				popUntilHtmlOrIntegrationPoint(p);
				p._endTagOutsideForeignContent(token);
				return;
			}
			if (p.openElements.stackTop === 0) return;
			const { tagName } = token;
			const adjustedTagName = SVG_TAG_NAMES_ADJUSTMENT_MAP.get(tagName);
			const contextNs = p.fragmentContext ? p.treeAdapter.getNamespaceURI(p.fragmentContext) : NS$1.HTML;
			const i = Math.max(p.openElements.indexOfTopmostByName(NS$1.SVG, tagName), p.openElements.indexOfTopmostByName(NS$1.MATHML, tagName), adjustedTagName === void 0 ? -1 : p.openElements.indexOfTopmostByName(NS$1.SVG, adjustedTagName), contextNs === NS$1.HTML || contextNs === NS$1.SVG || contextNs === NS$1.MATHML ? -1 : p.openElements.indexOfTopmostByName(contextNs, tagName));
			if (i > p.openElements.indexOfTopmostHtmlElement()) {
				token.tagName = p.treeAdapter.getTagName(p.openElements.items[i]);
				p.openElements.shortenToLength(i);
			} else p._endTagOutsideForeignContent(token);
		}
		//#endregion
		//#region node_modules/.pnpm/entities@9.0.0/node_modules/entities/dist/escape.js
		/**
		* Get the named reference for an XML special character or U+00A0.
		* @param char Code unit matched by one of the escape regexes.
		*/
		function getEscape(char) {
			return char === 34 ? "&quot;" : char === 38 ? "&amp;" : char === 39 ? "&apos;" : char === 60 ? "&lt;" : char === 62 ? "&gt;" : "&nbsp;";
		}
		/**
		* Escape `data` using `re`, mapping each matched character to its entity.
		* Every match is one UTF-16 code unit, so its index is `lastIndex - 1`.
		* @param re Global regex matching exactly the characters to escape
		*   (`"`, `&`, `'`, `<`, `>`, `\u00A0` at most).
		* @param data String to escape.
		*/
		function escapeWithRegex(re, data) {
			re.lastIndex = 0;
			if (!re.test(data)) return data;
			let out = "";
			let last = 0;
			do {
				const index = re.lastIndex - 1;
				if (last !== index) out += data.substring(last, index);
				const char = data.charCodeAt(index);
				out += getEscape(char);
				last = index + 1;
			} while (re.test(data));
			return out + data.substring(last);
		}
		const attributeEscapeRegex = /["&<>\u{A0}]/gu;
		/**
		* Encodes all characters that have to be escaped in HTML attributes,
		* following {@link https://html.spec.whatwg.org/multipage/parsing.html#escapingString}.
		* @param data String to escape.
		*/
		function escapeAttribute(data) {
			return escapeWithRegex(attributeEscapeRegex, data);
		}
		const textEscapeRegex = /[&<>\u{A0}]/gu;
		/**
		* Encodes all characters that have to be escaped in HTML text,
		* following {@link https://html.spec.whatwg.org/multipage/parsing.html#escapingString}.
		* @param data String to escape.
		*/
		function escapeText(data) {
			return escapeWithRegex(textEscapeRegex, data);
		}
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/serializer/index.js
		const VOID_ELEMENTS = /* @__PURE__ */ new Set([
			TAG_NAMES.AREA,
			TAG_NAMES.BASE,
			TAG_NAMES.BASEFONT,
			TAG_NAMES.BGSOUND,
			TAG_NAMES.BR,
			TAG_NAMES.COL,
			TAG_NAMES.EMBED,
			TAG_NAMES.FRAME,
			TAG_NAMES.HR,
			TAG_NAMES.IMG,
			TAG_NAMES.INPUT,
			TAG_NAMES.KEYGEN,
			TAG_NAMES.LINK,
			TAG_NAMES.META,
			TAG_NAMES.PARAM,
			TAG_NAMES.SOURCE,
			TAG_NAMES.TRACK,
			TAG_NAMES.WBR
		]);
		const defaultOpts = {
			treeAdapter: defaultTreeAdapter,
			scriptingEnabled: true
		};
		/**
		* Serializes an AST element node to an HTML string, including the element node.
		*
		* @example
		*
		* ```js
		* const parse5 = require('parse5');
		*
		* const document = parse5.parseFragment('<div>Hello, <b>world</b>!</div>');
		*
		* // Serializes the <div> element.
		* const str = parse5.serializeOuter(document.childNodes[0]);
		*
		* console.log(str); //> '<div>Hello, <b>world</b>!</div>'
		* ```
		*
		* @param node Node to serialize.
		* @param options Serialization options.
		*/
		function serializeOuter(node, options) {
			const opts = {
				...defaultOpts,
				...options
			};
			return serializeNodes([node], opts);
		}
		function serializeNodes(nodes, options) {
			var _a;
			const { treeAdapter } = options;
			const stack = [];
			let html = "";
			let index = 0;
			for (;;) if (index < nodes.length) {
				const node = nodes[index++];
				if (treeAdapter.isElementNode(node)) {
					const tn = treeAdapter.getTagName(node);
					html += `<${tn}${serializeAttributes(node, options)}>`;
					const isHtml = treeAdapter.getNamespaceURI(node) === NS$1.HTML;
					if (!(isHtml && VOID_ELEMENTS.has(tn))) {
						stack.push({
							nodes,
							index,
							endTag: `</${tn}>`
						});
						nodes = (_a = treeAdapter.getChildNodes(isHtml && tn === TAG_NAMES.TEMPLATE ? treeAdapter.getTemplateContent(node) : node)) !== null && _a !== void 0 ? _a : [];
						index = 0;
					}
				} else if (treeAdapter.isTextNode(node)) html += serializeTextNode(node, options);
				else if (treeAdapter.isCommentNode(node)) html += serializeCommentNode(node, options);
				else if (treeAdapter.isDocumentTypeNode(node)) html += serializeDocumentTypeNode(node, options);
			} else {
				const parent = stack.pop();
				if (!parent) return html;
				html += parent.endTag;
				({nodes, index} = parent);
			}
		}
		function serializeAttributes(node, { treeAdapter }) {
			let html = "";
			for (const attr of treeAdapter.getAttrList(node)) {
				html += " ";
				if (attr.namespace) switch (attr.namespace) {
					case NS$1.XML:
						html += `xml:${attr.name}`;
						break;
					case NS$1.XMLNS:
						if (attr.name !== "xmlns") html += "xmlns:";
						html += attr.name;
						break;
					case NS$1.XLINK:
						html += `xlink:${attr.name}`;
						break;
					default: html += `${attr.prefix}:${attr.name}`;
				}
				else html += attr.name;
				html += `="${escapeAttribute(attr.value)}"`;
			}
			return html;
		}
		function serializeTextNode(node, options) {
			const { treeAdapter } = options;
			const content = treeAdapter.getTextNodeContent(node);
			const parent = treeAdapter.getParentNode(node);
			const parentTn = parent && treeAdapter.isElementNode(parent) && treeAdapter.getTagName(parent);
			return parentTn && treeAdapter.getNamespaceURI(parent) === NS$1.HTML && hasUnescapedText(parentTn, options.scriptingEnabled) ? content : escapeText(content);
		}
		function serializeCommentNode(node, { treeAdapter }) {
			return `<!--${treeAdapter.getCommentNodeContent(node)}-->`;
		}
		function serializeDocumentTypeNode(node, { treeAdapter }) {
			return `<!DOCTYPE ${treeAdapter.getDocumentTypeNodeName(node)}>`;
		}
		//#endregion
		//#region node_modules/.pnpm/parse5@8.1.1/node_modules/parse5/dist/index.js
		function parseFragment(fragmentContext, html, options) {
			if (typeof fragmentContext === "string") {
				options = html;
				html = fragmentContext;
				fragmentContext = null;
			}
			const parser = Parser.getFragmentParser(fragmentContext, options);
			parser.tokenizer.write(html, true);
			return parser.getFragment();
		}
		//#endregion
		//#region src/shared/doc-sanitize.ts
		const encoder = new TextEncoder();
		/**
		* The XHTML namespace every element in a stored fragment belongs to.
		* parse5's `NS` enum is not re-exported from its root entry, so the value is
		* spelled here and given the parameter's own type.
		*/
		const NS = "http://www.w3.org/1999/xhtml";
		function check(condition, error = "invalid") {
			if (!condition) throw Error(error);
		}
		function string(value) {
			check(typeof value === "string" && !/[\0\p{Cs}]/u.test(value));
			check(fits(value, BLOCK_BYTES), "too-large");
		}
		function safeHref(raw) {
			if (/[\u0000-\u0020\u007f]/.test(raw)) return;
			try {
				const url = new URL(raw);
				if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:") return url.href;
			} catch {}
		}
		function same(a, b) {
			return a.type === b.type && (a.type !== "link" || b.type === "link" && a.href === b.href && a.title === b.title);
		}
		function append(runs, text, marks) {
			if (!text) return;
			const last = runs.at(-1);
			if (last && "text" in last && last.marks.length === marks.length && marks.every((m) => last.marks.some((other) => same(m, other)))) last.text += text;
			else runs.push({
				text,
				marks
			});
		}
		function mark(value) {
			if (exact(value, ["type"])) {
				const { type } = value;
				check(type === "strong" || type === "em" || type === "underline" || type === "strike" || type === "code");
				return { type };
			}
			check(exact(value, ["type", "href"]) || exact(value, [
				"type",
				"href",
				"title"
			]));
			check(value.type === "link");
			string(value.href);
			const href = safeHref(value.href);
			check(href);
			if (!Object.hasOwn(value, "title")) return {
				type: "link",
				href
			};
			string(value.title);
			return {
				type: "link",
				href,
				title: value.title
			};
		}
		/** Rebuild a detached body, never persist client-supplied block metadata. */
		function validateBody(value) {
			check(value && typeof value === "object" && "kind" in value);
			const ids = /* @__PURE__ */ new Set();
			let nodes = 0;
			let units = 0;
			function leaf(raw) {
				check(exact(raw, ["id", "runs"]) && isDocId(raw.id) && !ids.has(raw.id) && Array.isArray(raw.runs));
				ids.add(raw.id);
				nodes += raw.runs.length + 1;
				check(nodes <= 5e4, "too-large");
				const runs = [];
				for (const run of raw.runs) if (exact(run, ["break"]) && run.break === true) runs.push({ break: true });
				else {
					check(exact(run, ["text", "marks"]) && Array.isArray(run.marks) && run.marks.length <= 6);
					string(run.text);
					const marks = Array.from(run.marks, mark);
					check(new Set(marks.map((m) => m.type)).size === marks.length);
					const previous = runs.length;
					append(runs, run.text, marks);
					units += run.text.length;
					if (runs.length > previous) {
						for (const m of marks) if (m.type === "link") units += m.href.length + (m.title?.length ?? 0);
					}
					check(units <= BLOCK_BYTES, "too-large");
				}
				return {
					id: raw.id,
					runs
				};
			}
			function fields(...names) {
				const keys = ["kind", ...names];
				check(exact(value, keys) || exact(value, [
					...keys,
					"id",
					"revision",
					"author",
					"updatedAt"
				]));
				return value;
			}
			const { kind } = value;
			let body;
			switch (kind) {
				case "paragraph":
				case "quote":
				case "code":
					body = {
						kind,
						leaf: leaf(fields("leaf").leaf)
					};
					break;
				case "heading": {
					const { level, leaf: raw } = fields("level", "leaf");
					check(level === 1 || level === 2 || level === 3 || level === 4 || level === 5 || level === 6);
					body = {
						kind,
						level,
						leaf: leaf(raw)
					};
					break;
				}
				case "list": {
					const { ordered, items } = fields("ordered", "items");
					check(typeof ordered === "boolean" && Array.isArray(items) && items.length);
					body = {
						kind,
						ordered,
						items: Array.from(items, leaf)
					};
					break;
				}
				case "table": {
					const { headers, rows } = fields("headers", "rows");
					check(typeof headers === "boolean" && Array.isArray(rows) && rows.length);
					const width = rows[0]?.length;
					body = {
						kind,
						headers,
						rows: Array.from(rows, (row) => {
							check(Array.isArray(row) && width && row.length === width);
							return Array.from(row, leaf);
						})
					};
					break;
				}
				case "image": {
					const { assetId, alt, caption } = fields("assetId", "alt", "caption");
					check(isDocId(assetId));
					string(alt);
					body = {
						kind,
						assetId,
						alt,
						caption: leaf(caption)
					};
					break;
				}
				case "html": {
					const { html: raw } = fields("html");
					check(typeof raw === "string");
					checkFragment(raw);
					body = {
						kind,
						html: raw
					};
					break;
				}
				case "hr":
					fields();
					body = { kind };
					break;
				default: throw Error("invalid");
			}
			check(fits(canonical(body), BLOCK_BYTES), "too-large");
			return body;
		}
		function escape(text) {
			return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;");
		}
		const tags = {
			strong: "strong",
			em: "em",
			underline: "u",
			strike: "s",
			code: "code"
		};
		function inline(leaf) {
			return leaf.runs.map((run) => {
				if ("break" in run) return "<br>";
				return run.marks.reduceRight((text, m) => {
					if (m.type === "link") {
						const title = m.title === void 0 ? "" : ` title="${escape(m.title)}"`;
						return `<a href="${escape(m.href)}"${title} rel="noopener noreferrer">${text}</a>`;
					}
					return `<${tags[m.type]}>${text}</${tags[m.type]}>`;
				}, escape(run.text));
			}).join("");
		}
		function figure(body, src) {
			return `<figure><img src="${escape(src)}" alt="${escape(body.alt)}"><figcaption>${inline(body.caption)}</figcaption></figure>`;
		}
		function canonical(body) {
			return body.kind === "image" ? figure(body, "") : serialize(body);
		}
		function serialize(body, assetUrl) {
			switch (body.kind) {
				case "hr": return "<hr>";
				case "html": return body.html;
				case "paragraph": return `<p>${inline(body.leaf)}</p>`;
				case "heading": return `<h${body.level}>${inline(body.leaf)}</h${body.level}>`;
				case "quote": return `<blockquote>${inline(body.leaf)}</blockquote>`;
				case "code": return `<pre><code>${inline(body.leaf)}</code></pre>`;
				case "list": {
					const tag = body.ordered ? "ol" : "ul";
					return `<${tag}>${body.items.map((item) => `<li>${inline(item)}</li>`).join("")}</${tag}>`;
				}
				case "table": return "<table>" + body.rows.map((row, i) => {
					const tag = body.headers && !i ? "th" : "td";
					return `<tr>${row.map((cell) => `<${tag}>${inline(cell)}</${tag}>`).join("")}</tr>`;
				}).join("") + "</table>";
				case "image": {
					const src = assetUrl?.(body.assetId);
					if (!src || !/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(src)) return `<p>${inline(body.caption) || escape(body.alt)}</p>`;
					return figure(body, src);
				}
			}
		}
		function renderBody(body, assetUrl) {
			return serialize(validateBody(body), assetUrl);
		}
		/**
		* The standalone page, styled for reading.
		*
		* The export is a file someone opens on its own, so the stylesheet is the
		* whole design: one centred column, generous leading, and an accent only
		* where it separates a heading or marks a quote. It follows the operating
		* system's scheme, and a reader embedding the page can pin one theme with
		* `data-doc-theme` on `<html>` so the page does not flip against its host.
		*/
		const css = `
:root{
  color-scheme:light;
  --doc-ink:#1f2328;--doc-ink-soft:#4b5563;--doc-ink-faint:#6b7280;
  --doc-bg:#fff;--doc-line:#e6e8ec;--doc-wash:#f6f7f9;--doc-accent:#2f6feb;
}
:root[data-doc-theme="dark"]{
  color-scheme:dark;
  --doc-ink:#e6e8eb;--doc-ink-soft:#b7bcc5;--doc-ink-faint:#8b929c;
  --doc-bg:#17181b;--doc-line:#2c2f36;--doc-wash:#1f2126;--doc-accent:#6ea8ff;
}
@media (prefers-color-scheme:dark){
  :root:not([data-doc-theme]){
    color-scheme:dark;
    --doc-ink:#e6e8eb;--doc-ink-soft:#b7bcc5;--doc-ink-faint:#8b929c;
    --doc-bg:#17181b;--doc-line:#2c2f36;--doc-wash:#1f2126;--doc-accent:#6ea8ff;
  }
}
*{box-sizing:border-box}
html{background:var(--doc-bg)}
body{
  margin:0 auto;max-width:46rem;padding:clamp(2.4rem,6vw,4.6rem) clamp(1.15rem,4vw,2.6rem) 5rem;
  background:var(--doc-bg);color:var(--doc-ink);overflow-wrap:anywhere;
  font:16.5px/1.85 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
}
body>:first-child{margin-top:0}
p{margin:0 0 1.1em}
h1,h2,h3,h4,h5,h6{color:var(--doc-ink);font-weight:650;line-height:1.34;letter-spacing:-.012em;margin:2.1em 0 .72em}
h1{font-size:clamp(1.7rem,3.4vw,2.15rem);margin-top:0;letter-spacing:-.018em}
h2{font-size:1.4rem;padding-bottom:.36rem;border-bottom:1px solid var(--doc-line);margin-top:2.5em}
h3{font-size:1.16rem;margin-top:1.9em}
h4{font-size:1.02rem}
h5,h6{font-size:.96rem;color:var(--doc-ink-soft)}
ul,ol{margin:0 0 1.15em;padding-left:1.4em}
li{margin:.32em 0}
li::marker{color:var(--doc-ink-faint)}
blockquote{
  margin:1.6em 0;padding:.85em 1.15em;border-left:3px solid var(--doc-accent);border-radius:0 10px 10px 0;
  background:var(--doc-wash);color:var(--doc-ink-soft);
}
blockquote>:last-child{margin-bottom:0}
a{color:var(--doc-accent);text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--doc-accent) 35%,transparent)}
a:hover{border-bottom-color:var(--doc-accent)}
strong{font-weight:650}
mark{background:color-mix(in srgb,var(--doc-accent) 16%,transparent);color:inherit;padding:.04em .18em;border-radius:4px}
code{
  padding:.12em .38em;border-radius:5px;background:var(--doc-wash);
  font:.9em/1.6 ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;overflow-wrap:anywhere;
}
pre{
  margin:1.4em 0;padding:1rem 1.15rem;overflow-x:auto;border:1px solid var(--doc-line);border-radius:10px;
  background:var(--doc-wash);font:13.5px/1.7 ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;
  white-space:pre-wrap;word-break:break-word;
}
pre code{padding:0;background:none;font:inherit}
table{width:100%;margin:1.5em 0;border-collapse:collapse;font-size:.94em}
th,td{border:1px solid var(--doc-line);padding:.55em .8em;text-align:left;vertical-align:top}
th{background:var(--doc-wash);font-weight:600}
tr:nth-child(even) td{background:color-mix(in srgb,var(--doc-wash) 55%,transparent)}
img{display:block;max-width:100%;height:auto;margin:1.8em auto;border-radius:8px}
figure{margin:1.9em 0;text-align:center}
figure img{margin:0 auto}
figcaption{margin-top:.65em;font-size:.88em;line-height:1.6;color:var(--doc-ink-faint)}
hr{margin:2.6em auto;width:38%;border:0;border-top:1px solid var(--doc-line)}
sub,sup{font-size:.75em;line-height:0}
::selection{background:color-mix(in srgb,var(--doc-accent) 24%,transparent)}
@media (max-width:560px){
  body{padding:1.6rem 1.1rem 3.2rem;font-size:16px}
  h1{font-size:1.62rem}
  h2{font-size:1.26rem}
  pre{font-size:12.5px;padding:.8rem .9rem}
  th,td{padding:.45em .6em}
}
@media print{
  body{max-width:none;padding:0;font-size:12pt}
  a{color:inherit;border-bottom:0}
  h2{break-after:avoid}
  pre,blockquote,figure,table{break-inside:avoid}
}
`;
		function renderDocument(doc, title, assetUrl) {
			check(doc.blocks.length <= 2e3, "too-large");
			let bytes = 0;
			let total = 0;
			const html = doc.blocks.map((block) => {
				const body = validateBody(block);
				const base = canonical(body);
				bytes += encoder.encode(base).length;
				check(bytes <= DOC_BYTES, "too-large");
				const output = body.kind === "image" ? serialize(body, assetUrl) : base;
				total += encoder.encode(output).length;
				check(total <= 48 * 1024 * 1024, "too-large");
				return output;
			}).join("");
			const result = `<!doctype html><html lang="${escape(doc.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><style>${css}</style></head><body>${html}</body></html>`;
			check(fits(result, 48 * 1024 * 1024), "too-large");
			return result;
		}
		/**
		* Tags that are dropped with their whole subtree.
		*
		* This is the *only* denylist, and it holds nothing but executable or
		* embedding content: scripts, stylesheets, frames, plugin hosts, media players,
		* foreign-namespace subtrees, and the document wrapper tags that have no
		* meaning inside a body. Every other standard tag — including form controls —
		* is stored. Their behaviour is removed instead of their markup, by dropping
		* every `on*` handler, `formaction`, `action`, `ping`, and non-http URL, which
		* leaves an inert element that renders exactly as the author drew it.
		*/
		const blocked = new Set("script style iframe frame frameset object embed applet param noscript template svg math video audio canvas source track head title link meta base html body".split(" "));
		const containers = new Set("div article section main header footer aside address nav hgroup".split(" "));
		const structures = new Set("p h1 h2 h3 h4 h5 h6 blockquote pre ul ol table hr".split(" "));
		const formats = /* @__PURE__ */ new Map([
			["b", "strong"],
			["strong", "strong"],
			["i", "em"],
			["em", "em"],
			["u", "underline"],
			["ins", "underline"],
			["s", "strike"],
			["strike", "strike"],
			["del", "strike"],
			["code", "code"],
			["a", "link"]
		]);
		/**
		* Tags the structured block model cannot express, but a document may hold.
		*
		* The block kinds cover what a writer reaches for most; this set is the rest of
		* the standard vocabulary. A subtree containing any of them is kept whole as an
		* `html` block instead of being flattened, which is what makes "any standard
		* tag" true without pretending the structured model can address character
		* offsets inside, say, a definition list or a set of form controls.
		*/
		const richInline = new Set("mark sub sup kbd samp var abbr cite q dfn time small big bdi bdo ruby rt rp wbr span label output meter progress data".split(" "));
		const richBlock = new Set("dl dt dd figure figcaption details summary dialog fieldset legend form input button select option optgroup textarea datalist dialog menu".split(" "));
		/**
		* Attributes a stored fragment may carry, per tag plus the global set.
		*
		* Deliberately absent everywhere: `style`, `class`, `id`, `data-*`, and every
		* `on*` handler. Markup that reaches a document comes from a model or a
		* clipboard, so presentation is the stylesheet's business and identity is the
		* editor's — neither is a claim an author's HTML may make.
		*/
		const globalAttrs = new Set("lang dir title role aria-label aria-hidden".split(" "));
		const tagAttrs = /* @__PURE__ */ new Map([
			["a", new Set("href rel target hreflang type".split(" "))],
			["ol", new Set("start reversed type".split(" "))],
			["ul", /* @__PURE__ */ new Set(["type"])],
			["li", /* @__PURE__ */ new Set(["value"])],
			["td", new Set("colspan rowspan headers abbr scope".split(" "))],
			["th", new Set("colspan rowspan headers abbr scope".split(" "))],
			["col", /* @__PURE__ */ new Set(["span"])],
			["colgroup", /* @__PURE__ */ new Set(["span"])],
			["time", /* @__PURE__ */ new Set(["datetime"])],
			["data", /* @__PURE__ */ new Set(["value"])],
			["blockquote", /* @__PURE__ */ new Set(["cite"])],
			["q", new Set("cite".split(" "))],
			["ins", new Set("cite datetime".split(" "))],
			["del", new Set("cite datetime".split(" "))],
			["details", /* @__PURE__ */ new Set(["open"])],
			["dialog", /* @__PURE__ */ new Set(["open"])],
			["img", new Set("src alt width height loading".split(" "))],
			["input", new Set("type name value placeholder checked disabled readonly required min max step pattern list size".split(" "))],
			["button", new Set("type name value disabled".split(" "))],
			["select", new Set("name multiple disabled required size".split(" "))],
			["option", new Set("value label selected disabled".split(" "))],
			["optgroup", /* @__PURE__ */ new Set(["label"])],
			["textarea", new Set("name placeholder rows cols disabled readonly required maxlength".split(" "))],
			["label", /* @__PURE__ */ new Set(["for"])],
			["output", /* @__PURE__ */ new Set(["for", "name"])],
			["meter", new Set("value min max low high optimum".split(" "))],
			["progress", new Set("value max".split(" "))],
			["form", new Set("name".split(" "))],
			["fieldset", new Set("name disabled".split(" "))],
			["table", /* @__PURE__ */ new Set(["summary"])],
			["menu", /* @__PURE__ */ new Set(["type"])]
		]);
		/** Whether one tag may appear in a stored fragment at all. */
		function isAllowedTag(tag) {
			return !blocked.has(tag) && !tag.includes("-");
		}
		/**
		* Attributes that are never stored, whatever tag they appear on.
		*
		* `on*` is handled by pattern; the rest are the ways an inert-looking element
		* regains behaviour — navigation targets, request bodies, and inline documents.
		*/
		const deniedAttrs = new Set("style action formaction enctype method ping srcdoc srcset sizes autofocus formtarget formmethod contenteditable draggable".split(" "));
		/** Whether one attribute may appear on one tag, with a value this package accepts. */
		function isAllowedAttr(tag, name, value) {
			if (name.startsWith("on") || deniedAttrs.has(name)) return false;
			const allowed = tagAttrs.get(tag);
			if (!globalAttrs.has(name) && !(allowed?.has(name) === true)) return false;
			if (name === "href" || name === "cite") return safeHref(value) !== void 0;
			if (name === "rel") return /^[a-z ]+$/i.test(value);
			if (name === "target") return value === "_blank" || value === "_self";
			if (name === "for") return /^[\w-]{1,64}$/.test(value);
			if (name === "type") return /^[a-z0-9/-]{1,40}$/i.test(value);
			if (name === "src") return /^(?:data:image\/(?:png|jpeg|webp|gif);base64,|blob:)/i.test(value);
			return !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
		}
		/**
		* Assert that one HTML string is a single element this package may store.
		* Walks the parsed tree without rebuilding, so validating a document on read
		* costs one parse rather than one parse and one serialize per block.
		* @param html - the fragment as stored.
		* @throws `invalid` when the fragment is not exactly one safe element.
		*/
		function checkFragment(html) {
			check(typeof html === "string" && fits(html, 102400), "too-large");
			const roots = parseFragment(html).childNodes.filter((node) => "tagName" in node || node.nodeName === "#text");
			check(roots.length === 1, "invalid");
			const [root] = roots;
			check(root !== void 0 && "tagName" in root && isAllowedTag(root.tagName), "invalid");
			let count = 0;
			function visit(node, depth) {
				check(depth <= 48 && ++count <= 2e4, "too-large");
				if ("value" in node) {
					check(!/[\0\p{Cs}]/u.test(node.value));
					return;
				}
				if (!("tagName" in node)) return;
				const tag = node.tagName;
				check(isAllowedTag(tag));
				for (const { name, value } of node.attrs) check(isAllowedAttr(tag, name.toLowerCase(), value), "invalid");
				check(tag !== "html" && tag !== "body", "invalid");
				for (const child of node.childNodes) visit(child, depth + 1);
			}
			visit(root, 0);
		}
		/** Serialize one parsed node back to HTML. */
		function outer(node) {
			return "tagName" in node ? serializeOuter(node) : "value" in node ? escape(node.value) : "";
		}
		/**
		* Rebuild one HTML fragment against the content whitelist.
		*
		* Active subtrees are dropped whole; an unknown wrapper is unwrapped so its
		* words survive; a disallowed attribute is removed rather than the element. The
		* result is exactly one element — a `<div>` wrapper when the input had several —
		* because one stored block renders as one element.
		* @param html - untrusted fragment.
		* @returns the sanitized single-element fragment.
		*/
		function sanitizeFragment(html) {
			check(typeof html === "string" && fits(html, 102400 * 2), "too-large");
			let elements = 0;
			const tree = parseFragment(html, { treeAdapter: {
				...defaultTreeAdapter,
				createElement(...args) {
					check(++elements <= 2e4, "too-large");
					return defaultTreeAdapter.createElement(...args);
				}
			} });
			const out = defaultTreeAdapter.createElement("div", NS, []);
			function copy(nodes, parent, depth) {
				check(depth <= 48, "too-large");
				for (const node of nodes) {
					if ("value" in node) {
						if (!/[\0\p{Cs}]/u.test(node.value)) defaultTreeAdapter.appendChild(parent, defaultTreeAdapter.createTextNode(node.value));
						continue;
					}
					if (!("tagName" in node)) continue;
					const tag = node.tagName;
					if (blocked.has(tag) || tag === "html" || tag === "body") continue;
					if (!isAllowedTag(tag)) {
						copy(node.childNodes, parent, depth + 1);
						continue;
					}
					const el = defaultTreeAdapter.createElement(tag, NS, []);
					let linked = false;
					for (const { name, value } of node.attrs) {
						const key = name.toLowerCase();
						if (!isAllowedAttr(tag, key, value)) continue;
						const href = key === "href" || key === "cite" ? safeHref(value) : void 0;
						if (href !== void 0) {
							el.attrs.push({
								name: key,
								value: href
							});
							linked = true;
						} else if (key !== "href" && key !== "cite") el.attrs.push({
							name: key,
							value
						});
					}
					if (tag === "a" && linked) el.attrs.push({
						name: "rel",
						value: "noopener noreferrer"
					});
					defaultTreeAdapter.appendChild(parent, el);
					copy(node.childNodes, el, depth + 1);
				}
			}
			copy(tree.childNodes, out, 0);
			const children = defaultTreeAdapter.getChildNodes(out);
			const serialized = children.map((node) => outer(node)).join("");
			check(fits(serialized, BLOCK_BYTES), "too-large");
			return children.length === 1 && children[0] !== void 0 && "tagName" in children[0] ? serialized : `<div>${serialized}</div>`;
		}
		function attr(el, name) {
			return el.attrs.find((a) => a.name === name)?.value;
		}
		function inlineMark(el) {
			const type = formats.get(el.tagName);
			if (type === "link") {
				const href = safeHref(attr(el, "href") ?? "");
				const title = attr(el, "title");
				if (href) return title === void 0 ? {
					type,
					href
				} : {
					type,
					href,
					title
				};
			} else if (type) return { type };
		}
		function readLeaf(nodes, pre = false) {
			const runs = [];
			function visit(node, marks) {
				if ("value" in node) return append(runs, node.value, marks);
				if (!("tagName" in node) || blocked.has(node.tagName)) return;
				const tag = node.tagName;
				check(tag !== "table" && tag !== "ul" && tag !== "ol");
				if (tag === "br") {
					runs.push({ break: true });
					return;
				}
				if (tag === "img") {
					append(runs, attr(node, "alt") ?? "", marks);
					return;
				}
				if (runs.length && (tag === "div" || tag === "p")) runs.push({ break: true });
				const next = pre && tag === "code" ? void 0 : inlineMark(node);
				const nested = next && !marks.some((m) => m.type === next.type) ? [...marks, next] : marks;
				for (const child of node.childNodes) visit(child, nested);
			}
			for (const node of nodes) visit(node, []);
			return {
				id: docId(),
				runs
			};
		}
		/** Inline elements the structured paragraph model can express as marks. */
		const inlineTags = new Set("b strong i em u ins s strike del code a br img span".split(" "));
		function children(el) {
			return el.childNodes.filter((n) => "tagName" in n && !blocked.has(n.tagName));
		}
		/**
		* Whether a subtree uses markup the structured blocks cannot express.
		*
		* Checked before a block is flattened: a paragraph holding `<mark>` or a
		* definition list would otherwise lose the author's markup on the way in, so
		* the whole element is kept as one sanitized `html` block instead.
		*/
		function hasRich(nodes, depth = 0) {
			if (depth > 48) return true;
			for (const node of nodes) {
				if (!("tagName" in node)) continue;
				const tag = node.tagName;
				if (blocked.has(tag)) continue;
				if (richInline.has(tag) || richBlock.has(tag)) return true;
				if (!isAllowedTag(tag)) return true;
				if (hasRich(node.childNodes, depth + 1)) return true;
			}
			return false;
		}
		/** One element kept whole, because the structured model cannot hold it. */
		function fragment(el) {
			return validateBody({
				kind: "html",
				html: sanitizeFragment(serializeOuter(el))
			});
		}
		function structure(el) {
			const tag = el.tagName;
			if (tag === "hr") return { kind: "hr" };
			if (tag === "ol" || tag === "ul") {
				const items = children(el).map((li) => {
					check(li.tagName === "li");
					return readLeaf(li.childNodes);
				});
				return {
					kind: "list",
					ordered: tag === "ol",
					items
				};
			}
			if (tag === "table") {
				const rows = children(el).flatMap((section) => {
					if (section.tagName === "tr") return [section];
					check([
						"thead",
						"tbody",
						"tfoot"
					].includes(section.tagName));
					return children(section);
				});
				const headers = !!rows.length && children(rows[0])[0]?.tagName === "th";
				return {
					kind: "table",
					headers,
					rows: rows.map((tr, i) => {
						check(tr.tagName === "tr");
						return children(tr).map((cell) => {
							check(cell.tagName === (headers && !i ? "th" : "td"));
							check(["rowspan", "colspan"].every((k) => (attr(cell, k) ?? "1") === "1"));
							return readLeaf(cell.childNodes);
						});
					})
				};
			}
			const leaf = readLeaf(el.childNodes, tag === "pre");
			const heading = /^h([1-6])$/.exec(tag);
			if (heading !== null) return {
				kind: "heading",
				level: Number(heading[1]),
				leaf
			};
			return {
				kind: tag === "pre" ? "code" : tag === "blockquote" ? "quote" : "paragraph",
				leaf
			};
		}
		/**
		* One element as a body, structured when the model can hold it and kept whole
		* when it cannot.
		*
		* The structured path is what gives per-block revisions and character-anchored
		* edits, so it is preferred; a span or table the model cannot represent falls
		* back to a sanitized fragment rather than losing markup or failing the import.
		*/
		function bodyOf(el) {
			if (richBlock.has(el.tagName) || hasRich(el.childNodes)) return fragment(el);
			try {
				return validateBody(structure(el));
			} catch (error) {
				if (!(error instanceof Error) || error.message !== "invalid") throw error;
				return fragment(el);
			}
		}
		/** Untrusted HTML cannot mint asset references or import persistent IDs. */
		function parseHtml(html) {
			check(typeof html === "string");
			check(fits(html, DOC_BYTES), "too-large");
			let elements = 0;
			const tree = parseFragment(html, { treeAdapter: {
				...defaultTreeAdapter,
				createElement(...args) {
					check(++elements <= 1e5, "too-large");
					return defaultTreeAdapter.createElement(...args);
				},
				onItemPush(item) {
					let depth = 0;
					for (let p = item.parentNode; p && "parentNode" in p; p = p.parentNode) check(++depth <= 64, "too-large");
				}
			} });
			let count = 0;
			function inspect(nodes, depth) {
				check(depth <= 64, "too-large");
				for (const n of nodes) {
					check(++count <= 1e5, "too-large");
					if ("childNodes" in n) inspect(n.childNodes, depth + 1);
				}
			}
			inspect(tree.childNodes, 0);
			const blocks = [];
			let bytes = 0;
			function push(raw) {
				const body = validateBody(raw);
				bytes += encoder.encode(canonical(body)).length;
				check(blocks.length < 2e3 && bytes <= 2097152, "too-large");
				blocks.push(body);
			}
			function walk(nodes) {
				let pending = [];
				function flush() {
					if (!pending.length) return;
					const leaf = readLeaf(pending);
					if (leafText(leaf).trim() || leaf.runs.some((r) => "break" in r)) push({
						kind: "paragraph",
						leaf
					});
					pending = [];
				}
				for (const node of nodes) {
					if ("tagName" in node) {
						if (blocked.has(node.tagName)) continue;
						if (structures.has(node.tagName) || richBlock.has(node.tagName)) {
							flush();
							push(bodyOf(node));
							continue;
						}
						if (containers.has(node.tagName)) {
							flush();
							walk(node.childNodes);
							continue;
						}
						if (!inlineTags.has(node.tagName) && !richInline.has(node.tagName)) {
							flush();
							walk(node.childNodes);
							continue;
						}
					}
					pending.push(node);
				}
				flush();
			}
			walk(tree.childNodes);
			return blocks;
		}
		function boundary$1(text, offset) {
			if (offset === 0 || offset === text.length) return true;
			if (typeof Intl.Segmenter !== "function") return /^[\x20-\x7e]+$/.test(text);
			return new Intl.Segmenter(void 0, { granularity: "grapheme" }).segment(text).containing(offset)?.index === offset;
		}
		/** The document snapshot is informational: only touched blocks and epoch must still match. */
		function validateSelection(doc, s) {
			check(exact(s, [
				"id",
				"workId",
				"epoch",
				"revisionSnapshot",
				"ranges",
				"images",
				"createdAt"
			]));
			check(isDocId(s.id) && isRevision(s.epoch) && isRevision(s.revisionSnapshot) && typeof s.createdAt === "string");
			check(s.workId === doc.workId && s.epoch === doc.epoch && s.revisionSnapshot <= doc.revision, "stale");
			check(Array.isArray(s.ranges) && Array.isArray(s.images) && (s.ranges.length || s.images.length));
			check(s.ranges.length <= 12 && s.images.length <= 4, "too-large");
			const blocks = new Map(doc.blocks.map((block) => [block.id, block]));
			const ids = /* @__PURE__ */ new Set();
			const seen = [];
			let units = 0;
			for (const a of s.ranges) {
				const keys = [
					"rangeId",
					"blockId",
					"leafId",
					"baseRevision",
					"start",
					"end",
					"quote"
				];
				check(exact(a, keys) || exact(a, [...keys, "html"]));
				check(isDocId(a.rangeId) && !ids.has(a.rangeId) && isDocId(a.blockId) && isDocId(a.leafId) && isRevision(a.baseRevision) && Number.isSafeInteger(a.start) && Number.isSafeInteger(a.end) && a.start >= 0 && a.end > a.start && typeof a.quote === "string");
				units += a.quote.length;
				check(units <= 4e3, "too-large");
				check(a.quote.trim());
				if (a.html !== void 0) string(a.html);
				const block = blocks.get(a.blockId);
				check(block && block.revision === a.baseRevision, "stale");
				const leaf = leaves(block).find((l) => l.id === a.leafId);
				check(leaf, "stale");
				const text = leafText(leaf);
				check(a.end <= text.length && text.slice(a.start, a.end) === a.quote, "stale");
				check(boundary$1(text, a.start) && boundary$1(text, a.end));
				check(!seen.some((b) => a.blockId === b.blockId && a.leafId === b.leafId && a.start < b.end && b.start < a.end));
				ids.add(a.rangeId);
				seen.push(a);
			}
			const ordinals = /* @__PURE__ */ new Set();
			const imageBlocks = /* @__PURE__ */ new Set();
			for (const image of s.images) {
				check(exact(image, [
					"refId",
					"ordinal",
					"blockId",
					"baseRevision",
					"assetId",
					"sha256",
					"mime",
					"width",
					"height",
					"alt"
				]));
				check(isDocId(image.refId) && !ids.has(image.refId) && isDocId(image.blockId) && !imageBlocks.has(image.blockId) && isRevision(image.ordinal) && image.ordinal <= 4 && !ordinals.has(image.ordinal) && isRevision(image.baseRevision) && isDocId(image.assetId) && typeof image.sha256 === "string" && /^[a-f0-9]{64}$/i.test(image.sha256) && [
					"image/png",
					"image/jpeg",
					"image/webp"
				].includes(image.mime) && isRevision(image.width) && isRevision(image.height));
				check(image.width * image.height <= 24e6, "too-large");
				string(image.alt);
				const block = blocks.get(image.blockId);
				check(block?.kind === "image" && block.revision === image.baseRevision && block.assetId === image.assetId && block.alt === image.alt, "stale");
				if (/^[a-f0-9]{64}$/.test(block.assetId)) check(block.assetId === image.sha256, "stale");
				ids.add(image.refId);
				imageBlocks.add(image.blockId);
				ordinals.add(image.ordinal);
			}
		}
		//#endregion
		//#region src/shared/doc-markdown.ts
		/**
		* Turn an assistant's Markdown answer into document bodies.
		*
		* This is the bridge that makes a conversation write into the document: the
		* model answers in Markdown, the host converts it once, and the result is
		* stored as ordinary blocks with the same sanitizing every other write goes
		* through. Degradations are deliberate and fixed:
		*
		* - `#` … `###` become headings; a setext underline does the same.
		* - Bullet and numbered runs become one list block per run.
		* - Fenced code becomes a `code` block, keeping the body and dropping the fence.
		* - A standalone image line becomes a paragraph holding its alt text, because a
		*   remote image would have to be fetched and re-encoded to become an asset.
		* - Anything else that is not blank is a paragraph.
		*/
		const ATX$1 = /^(#{1,6})\s+(.*)$/;
		const SETEXT = /^(=+|-{2,})\s*$/;
		const BULLET = /^[-*+]\s+(.*)$/;
		const ORDERED = /^\d+[.)]\s+(.*)$/;
		const QUOTE$1 = /^>\s?(.*)$/;
		const FENCE$1 = /^```/;
		const RULE$1 = /^(?:-{3,}|\*{3,}|_{3,})$/;
		const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/;
		/** Markdown emphasis markers, longest first so `**` wins over `*`. */
		const MARKERS = [
			{
				open: "**",
				close: "**",
				type: "strong"
			},
			{
				open: "__",
				close: "__",
				type: "strong"
			},
			{
				open: "~~",
				close: "~~",
				type: "strike"
			},
			{
				open: "*",
				close: "*",
				type: "em"
			},
			{
				open: "_",
				close: "_",
				type: "em"
			}
		];
		function pushRun(runs, text, marks) {
			if (text.length === 0) return;
			const last = runs.at(-1);
			if (last !== void 0 && "text" in last && marks.length === last.marks.length && marks.every((mark) => last.marks.some((other) => other.type === mark.type && (mark.type !== "link" || other.type === "link" && other.href === mark.href))) && last !== void 0 && "text" in last) last.text += text;
			else runs.push({
				text,
				marks
			});
		}
		function safeLink$1(raw) {
			if (/[\u0000-\u0020\u007f]/.test(raw)) return void 0;
			try {
				const url = new URL(raw);
				if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:") return url.href;
			} catch {}
		}
		/**
		* Split one line into runs, keeping the marks a reader would see.
		* Unclosed markers stay as characters rather than eating the rest of the line.
		*/
		function inlineRuns(source) {
			const runs = [];
			let index = 0;
			let plain = "";
			const flush = () => {
				pushRun(runs, plain, []);
				plain = "";
			};
			while (index < source.length) {
				const rest = source.slice(index);
				const link = /^\[([^\][]+)\]\(([^)\s]+)\)/.exec(rest);
				if (link !== null) {
					const href = safeLink$1(link[2] ?? "");
					if (href !== void 0) {
						flush();
						pushRun(runs, link[1] ?? "", [{
							type: "link",
							href
						}]);
						index += link[0].length;
						continue;
					}
				}
				if (rest.startsWith("`")) {
					const end = rest.indexOf("`", 1);
					if (end > 1) {
						flush();
						pushRun(runs, rest.slice(1, end), [{ type: "code" }]);
						index += end + 1;
						continue;
					}
				}
				const marker = MARKERS.find((item) => rest.startsWith(item.open));
				if (marker !== void 0) {
					const end = rest.indexOf(marker.close, marker.open.length);
					const inner = end > marker.open.length ? rest.slice(marker.open.length, end) : "";
					if (inner.length > 0 && !inner.includes("\n")) {
						flush();
						pushRun(runs, inner, [{ type: marker.type }]);
						index += end + marker.close.length;
						continue;
					}
				}
				plain += source[index];
				index += 1;
			}
			flush();
			return runs;
		}
		function leafFrom(text) {
			return {
				id: docId(),
				runs: inlineRuns(text)
			};
		}
		/**
		* Convert one Markdown answer into bodies.
		*
		* Each body is validated as it is produced. A block the sanitizer refuses is
		* dropped and the rest of the answer still lands, because losing one paragraph
		* is better than losing the whole reply to a single oversized line.
		* @param markdown - the assistant's answer, as written.
		* @returns bodies in reading order; empty when the answer had no words.
		*/
		function markdownToBodies(markdown) {
			const lines = markdown.replaceAll("\r\n", "\n").split("\n");
			const bodies = [];
			let paragraph = [];
			let quote = [];
			let list;
			let fence = false;
			let code = [];
			/** Keep one body only when it is storable, so one bad block cannot void the answer. */
			const push = (body) => {
				if (bodies.length >= 500) return;
				try {
					if (!fits(JSON.stringify(body), 102400)) return;
					bodies.push(validateBody(body));
				} catch {}
			};
			const flushParagraph = () => {
				const text = paragraph.join("\n").trim();
				paragraph = [];
				if (text.length > 0) push({
					kind: "paragraph",
					leaf: leafFrom(text)
				});
			};
			const flushQuote = () => {
				const text = quote.join("\n").trim();
				quote = [];
				if (text.length > 0) push({
					kind: "quote",
					leaf: leafFrom(text)
				});
			};
			const flushList = () => {
				const current = list;
				list = void 0;
				if (current !== void 0 && current.items.length > 0) push({
					kind: "list",
					ordered: current.ordered,
					items: current.items.map(leafFrom)
				});
			};
			const flushCode = () => {
				const text = code.join("\n").replace(/^\n+|\n+$/g, "");
				code = [];
				if (text.length > 0) push({
					kind: "code",
					leaf: {
						id: docId(),
						runs: [{
							text,
							marks: []
						}]
					}
				});
			};
			const flushAll = () => {
				flushParagraph();
				flushQuote();
				flushList();
			};
			for (const line of lines) {
				if (fence) {
					if (FENCE$1.test(line.trim())) {
						fence = false;
						flushCode();
					} else code.push(line);
					continue;
				}
				const trimmed = line.trim();
				if (FENCE$1.test(trimmed) && !trimmed.startsWith("```doc-edit-v1")) {
					flushAll();
					fence = true;
					continue;
				}
				if (trimmed.length === 0) {
					flushAll();
					continue;
				}
				if (RULE$1.test(trimmed)) {
					flushAll();
					push({ kind: "hr" });
					continue;
				}
				const atx = ATX$1.exec(trimmed);
				if (atx !== null) {
					flushAll();
					const text = (atx[2] ?? "").trim();
					const size = atx[1]?.length ?? 1;
					if (text.length > 0) push({
						kind: "heading",
						level: size <= 1 ? 1 : size === 2 ? 2 : 3,
						leaf: leafFrom(text)
					});
					continue;
				}
				if (SETEXT.test(trimmed) && paragraph.length > 0 && quote.length === 0 && list === void 0) {
					const text = paragraph.join("\n").trim();
					paragraph = [];
					if (text.length > 0) push({
						kind: "heading",
						level: trimmed.startsWith("=") ? 1 : 2,
						leaf: leafFrom(text)
					});
					continue;
				}
				const image = IMAGE_LINE.exec(trimmed);
				if (image !== null) {
					flushAll();
					const alt = (image[1] ?? "").trim();
					if (alt.length > 0) push({
						kind: "paragraph",
						leaf: leafFrom(alt)
					});
					continue;
				}
				const quoted = QUOTE$1.exec(trimmed);
				if (quoted !== null) {
					flushParagraph();
					flushList();
					quote.push(quoted[1] ?? "");
					continue;
				}
				const bullet = BULLET.exec(trimmed);
				const numbered = bullet === null ? ORDERED.exec(trimmed) : null;
				const item = bullet?.[1] ?? numbered?.[1];
				if (item !== void 0) {
					flushParagraph();
					flushQuote();
					const ordered = numbered !== null;
					if (list === void 0 || list.ordered !== ordered) {
						flushList();
						list = {
							ordered,
							items: []
						};
					}
					list.items.push(item.trim());
					continue;
				}
				flushList();
				flushQuote();
				paragraph.push(trimmed);
			}
			flushAll();
			if (fence) flushCode();
			return bodies;
		}
		//#endregion
		//#region src/shell/session-mirror.ts
		/** Subscribe before reading so a turn cannot disappear in the mount gap. */
		function watchMirror(port, id, read) {
			const release = port.retain?.(id);
			const unsubscribe = port.subscribe(id, read);
			read();
			return () => {
				unsubscribe();
				release?.();
			};
		}
		const TEXT_LIMIT = 2e4;
		function asRecord(value) {
			return value === null || typeof value !== "object" || Array.isArray(value) ? void 0 : value;
		}
		/** Join the text blocks of a message; ignore reasoning, images, and tool calls. */
		function messageText(content) {
			if (typeof content === "string") return content;
			if (!Array.isArray(content)) return "";
			const parts = [];
			for (const block of content) {
				const record = asRecord(block);
				if (record === void 0) continue;
				if (record.type === "text" && typeof record.text === "string") parts.push(record.text);
			}
			return parts.join("");
		}
		function textOf$2(content) {
			return clamp(messageText(content));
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
			const body = textOf$2(message.content).replace(/\s+/g, " ").trim();
			const text = body.length === 0 ? isError ? "工具调用失败" : "工具调用完成" : body.length > 160 ? `${body.slice(0, 160)}…` : body;
			return {
				kind: "tool",
				key: `tool-${event.seq ?? index}`,
				text,
				...name.length > 0 ? { tool: name } : {},
				...isError ? { failed: true } : {}
			};
		}
		/** Room for a summary beside the tool name before it stops being one line. */
		const SUMMARY_LIMIT = 48;
		/** True when a result opens with data rather than with a sentence. */
		function looksLikePayload(text) {
			return /^[[{]/.test(text) || /^["']?[\w.-]+["']?\s*:/.test(text) || /^(?:data|blob|file|https?):/i.test(text);
		}
		/**
		* The second half of a tool header: what the call actually came back with,
		* short enough to read at a glance. A bare JSON payload or an inline data URL
		* is summarised instead of echoed, which is the whole reason a wall of braces
		* no longer reaches the transcript.
		*/
		function toolSummaryOf(row) {
			if (row.kind !== "tool") return void 0;
			const body = row.text.trim();
			if (body.length === 0) return row.failed === true ? "调用失败" : "完成";
			const first = (body.split("\n")[0] ?? "").replace(/\*\*/g, "").replaceAll("`", "").replace(/\s+/g, " ").trim();
			if (first.length === 0) return row.failed === true ? "调用失败" : "完成";
			if (looksLikePayload(first)) return row.failed === true ? "调用失败" : "已返回数据";
			return first.length > SUMMARY_LIMIT ? `${first.slice(0, SUMMARY_LIMIT)}…` : first;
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
			let turnStart = 0;
			const assistantRows = /* @__PURE__ */ new Map();
			entries.forEach((entry, index) => {
				const event = entry.event;
				switch (event.type) {
					case "turn/start": {
						turnStart = rows.length;
						assistantRows.clear();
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
						let stopped = endedWith !== "completed" && endedWith !== "ok";
						for (let i = rows.length - 1; i >= turnStart; i--) {
							const row = rows[i];
							if (row.kind !== "assistant") continue;
							delete row.streaming;
							if (stopped) row.stopped = true;
							stopped = false;
						}
						break;
					}
					case "user/message": {
						const data = asRecord(event.data);
						const message = asRecord(data?.message) ?? data;
						const text = textOf$2(asRecord(message)?.content);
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
						const text = textOf$2(message?.content);
						if (text.trim().length === 0) break;
						const key = idOf(message, `assistant-${event.seq ?? index}`);
						const at = assistantRows.get(key) ?? rows.length;
						assistantRows.set(key, at);
						rows[at] = {
							kind: "assistant",
							key,
							text,
							...ended ? {} : { streaming: true },
							...data?.interrupted === true ? { stopped: true } : {}
						};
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
		//#region src/shell/chat-proposals.ts
		/**
		* What the document canvas reads out of the native conversation.
		*
		* The chat column is the host's own Conversation, so a document write is not
		* tied to a request this plugin issued: the model answers, and its answer —
		* a tool call or plain prose — lands in the session's event window. This module
		* only reads that window; the canvas decides how to write it and the user still
		* gets an undo.
		*
		* The whole point of the reader is that a conversation in this workspace is a
		* document conversation: whatever the assistant produced belongs in the body.
		* So a closed turn yields exactly one thing to write — the tool proposal when
		* the model called the tool, otherwise the answer's own text.
		*/
		function completedReason(event) {
			const kind = asRecord(asRecord(event.data)?.reason)?.kind;
			return kind === "completed" || kind === "ok";
		}
		function textOf$1(content) {
			if (typeof content === "string") return content;
			if (!Array.isArray(content)) return "";
			return content.map((part) => {
				const block = asRecord(part);
				return block?.type === "text" && typeof block.text === "string" ? block.text : "";
			}).join("");
		}
		/** One proposal carried by a tool result, or undefined when this is not one. */
		function fromResult(event) {
			const data = asRecord(event.data);
			if (data === void 0) return null;
			const source = asRecord(data.source);
			const message = asRecord(data.message);
			if ((source?.toolName ?? data.toolName ?? message?.name ?? message?.toolName) !== "提出文档编辑") return null;
			if (data.isError === true || data.ok === false || data.success === false || message?.isError === true) return null;
			return parseProposal(data.meta) ?? parseProposal(data.result) ?? parseProposal(message?.result) ?? parseProposal(message?.content) ?? parseProposal(data.content) ?? fenceProposal(textOf$1(message?.content)) ?? fenceProposal(textOf$1(data.content));
		}
		/** One proposal carried by the call's own arguments, for hosts that log calls. */
		function fromCall(event) {
			const data = asRecord(event.data);
			if (data === void 0) return null;
			if ((data.toolName ?? data.name) !== "提出文档编辑") return null;
			return parseProposal(data.arguments ?? data.args ?? data.input);
		}
		/**
		* The last turn that closed normally, and the events it spans.
		* @param entries - the window, oldest first.
		* @param sessionId - the conversation of interest.
		*/
		function lastClosedTurn(entries, sessionId) {
			for (let to = entries.length - 1; to >= 0; to--) {
				const event = entries[to]?.event;
				if (event === void 0 || event.type !== "turn/end") continue;
				if (event.sessionId !== void 0 && event.sessionId !== sessionId) continue;
				if (!completedReason(event)) continue;
				let from = 0;
				for (let i = to - 1; i >= 0; i--) {
					const prior = entries[i]?.event;
					if (prior?.type === "turn/start" && (prior.sessionId === void 0 || prior.sessionId === sessionId)) {
						from = i;
						break;
					}
				}
				return {
					from,
					to
				};
			}
		}
		/**
		* The newest thing this conversation wants in the document.
		*
		* Only a turn that closed normally counts: a streaming turn is still being
		* written, and a stopped one was abandoned. A tool proposal inside the turn
		* wins over the answer's prose, because the model already said what it meant in
		* a shape the host can apply exactly.
		*
		* A reopened document reads this again — the window always holds the whole
		* history — so the caller must treat a repeated answer as already written. The
		* canvas compares it with the stored tail, and the host returns the first
		* receipt for the same turn.
		* @param entries - the window, oldest first.
		* @param sessionId - the conversation the canvas is showing.
		* @returns the write to perform, or undefined when the turn produced nothing.
		*/
		function latestWrite(entries, sessionId) {
			const span = lastClosedTurn(entries, sessionId);
			if (span === void 0) return void 0;
			let proposal;
			let answer;
			for (let index = span.from; index <= span.to; index++) {
				const entry = entries[index];
				if (entry === void 0 || entry.type !== "event") continue;
				const event = entry.event;
				if (event.sessionId !== void 0 && event.sessionId !== sessionId) continue;
				if (event.type === "tool/result" || event.type === "tool/call") {
					const found = event.type === "tool/result" ? fromResult(event) : fromCall(event);
					if (found !== null) {
						const turn = asRecord(event.data)?.turn;
						proposal = {
							key: typeof turn === "number" ? `${turn}:${found.requestId}` : `seq:${String(event.seq ?? index)}`,
							proposal: found
						};
					}
					continue;
				}
				if (event.type !== "assistant/message") continue;
				const message = asRecord(asRecord(event.data)?.message);
				const text = textOf$1(message?.content);
				if (text.trim().length === 0) continue;
				const fenced = fenceProposal(text);
				if (fenced !== null) {
					proposal = {
						key: `fence:${String(message?.id ?? event.seq ?? index)}`,
						proposal: fenced
					};
					continue;
				}
				answer = {
					key: `answer:${String(message?.id ?? event.seq ?? index)}`,
					text
				};
			}
			if (proposal !== void 0) return {
				kind: "proposal",
				...proposal
			};
			if (answer !== void 0) return {
				kind: "answer",
				...answer
			};
		}
		/**
		* The scope the newest closed turn was asked in, read from the context blocks
		* the workspace itself attached. A selection turn is the user pointing at a
		* passage, so its answer is not a whole-document write.
		* @param entries - the window, oldest first.
		* @param sessionId - the conversation the canvas is showing.
		* @returns `ranges`/`ask` when the turn carried a selection, else `document`.
		*/
		function lastTurnScope(entries, sessionId) {
			const span = lastClosedTurn(entries, sessionId);
			if (span === void 0) return "document";
			let scope = "document";
			for (let index = span.from; index <= span.to; index++) {
				const event = entries[index]?.event;
				if (event === void 0 || event.type !== "user/message") continue;
				if (event.sessionId !== void 0 && event.sessionId !== sessionId) continue;
				const text = textOf$1(asRecord(asRecord(event.data)?.message)?.content) || textOf$1(asRecord(event.data)?.content);
				if (!text.includes("文档编辑上下文")) continue;
				if (/"scope":"ranges"/.test(text)) return "ranges";
				if (/"scope":"ask"/.test(text)) scope = "ask";
			}
			return scope;
		}
		//#endregion
		//#region src/shell/doc-context.ts
		/**
		* The context the canvas puts in front of the model when the user points at
		* something, plus the helpers that read a draft back.
		*
		* The chat column is the host's own Conversation, so the only way to tell the
		* model which passage the user pointed at is to put it in the message, next to
		* the user's own words. That text is ordinary conversation content: the model
		* reads it, and the registered `提出文档编辑` tool answers with the same ids.
		*
		* The host also appends this context to every turn of a document's
		* conversation, so a turn sent without touching the canvas still knows which
		* document it is about. Both sides render it through {@link docContextText}.
		*
		* Nothing here sends anything. The user still presses Send in the composer.
		*/
		/** One request id per published selection, so a reply is matched to what was sent. */
		function selectionTurn(doc, workId, sessionId, ranges, images) {
			const selection = {
				id: docId(),
				workId,
				epoch: doc.epoch,
				revisionSnapshot: doc.revision,
				ranges: ranges.map((item) => ({ ...item })),
				images: images.map((item) => ({ ...item })),
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			return {
				workId,
				sessionId,
				requestId: docId(),
				scope: ranges.length ? {
					mode: "ranges",
					selection
				} : images.length ? {
					mode: "ask",
					selection
				} : {
					mode: "document",
					baseDocRevision: doc.revision,
					epoch: doc.epoch
				}
			};
		}
		/**
		* Render the turn as message text the model can act on.
		* @param turn - the prepared turn this text refers to.
		* @param doc - the document the turn was frozen against.
		* @returns the context block appended after the user's words.
		*/
		function selectionContext(turn, doc) {
			if (doc === void 0) return docContextText(turn, {
				workId: turn.workId,
				blocks: []
			});
			return docContextText(turn, doc);
		}
		//#endregion
		//#region src/shell/doc-draft.ts
		function body({ id, author, revision, updatedAt, ...content }) {
			return content;
		}
		function sameOrder(a, b) {
			return a.length === b.length && a.every((block, i) => block.id === b[i].id);
		}
		function sameBody$1(a, b) {
			return a === b || JSON.stringify(body(a)) === JSON.stringify(body(b));
		}
		function committed(result) {
			if ("document" in result) return result.document;
			throw new Error(result.status);
		}
		var DocDraft = class {
			api;
			notify;
			saved;
			current;
			timer;
			running;
			pending;
			undo = [];
			redo = [];
			error = "";
			constructor(doc, api, notify) {
				this.api = api;
				this.notify = notify;
				this.current = this.saved = doc;
			}
			get dirty() {
				return this.saved !== this.current || !!this.pending;
			}
			change(blocks) {
				this.current = {
					...this.current,
					blocks
				};
				this.redo.length = 0;
				this.notify();
				clearTimeout(this.timer);
				if (!this.error) this.timer = setTimeout(() => {
					this.flush().catch(() => {});
				}, 600);
			}
			reset(doc) {
				clearTimeout(this.timer);
				this.saved = this.current = doc;
				this.pending = void 0;
				this.error = "";
				this.notify();
			}
			remember(next) {
				if (next.revision === this.saved.revision) return;
				if (next.revision === this.saved.revision + 1) this.undo.push(this.saved.revision);
				else this.undo.length = 0;
				this.redo.length = 0;
			}
			request(sent) {
				const { blocks: before, workId, epoch, revision } = this.saved;
				const opId = docId();
				if (!sameOrder(before, sent.blocks)) return {
					sent,
					send: () => this.api.saveDocStructure(workId, opId, epoch, revision, sent.blocks)
				};
				const changes = [];
				sent.blocks.forEach((block, i) => {
					if (!sameBody$1(block, before[i])) changes.push({
						blockId: block.id,
						baseRevision: before[i].revision,
						body: body(block)
					});
				});
				if (!changes.length) return;
				return {
					sent,
					send: () => this.api.saveDocBlocks(workId, {
						opId,
						epoch,
						baseDocRevision: revision,
						changes
					})
				};
			}
			async drain() {
				while (this.dirty) {
					const request = this.pending ??= this.request(this.current);
					if (!request) {
						this.reset(this.saved);
						break;
					}
					const result = await request.send();
					if (result.status === "invalid" || result.status === "too-large") this.pending = void 0;
					const next = committed(result);
					this.pending = void 0;
					this.remember(next);
					const sent = request.sent.blocks;
					const local = this.current.blocks;
					if (local === sent) this.reset(next);
					else {
						const changes = /* @__PURE__ */ new Map();
						const remote = new Map(next.blocks.map((b) => [b.id, b]));
						const old = new Map(sent.map((b) => [b.id, b]));
						for (const block of local) {
							const prior = old.get(block.id);
							if (!prior || sameBody$1(prior, block)) continue;
							const actual = remote.get(block.id);
							if (!actual || !sameBody$1(actual, prior)) throw new Error("stale");
							changes.set(block.id, {
								...block,
								revision: actual.revision,
								updatedAt: actual.updatedAt,
								author: actual.author
							});
						}
						const structural = !sameOrder(local, sent);
						if (structural && (!sameOrder(sent, next.blocks) || next.revision > this.saved.revision + 1)) throw new Error("stale");
						const blocks = (structural ? local : next.blocks).map((b) => changes.get(b.id) ?? remote.get(b.id) ?? b);
						this.saved = next;
						this.current = {
							...next,
							blocks
						};
						this.notify();
					}
				}
				return this.saved;
			}
			flush() {
				clearTimeout(this.timer);
				if (this.running) return this.running;
				if (!this.dirty) return Promise.resolve(this.saved);
				this.error = "";
				this.running = this.drain().catch((error) => {
					this.error = error instanceof Error ? error.message : "io-error";
					throw error;
				}).finally(() => {
					this.running = void 0;
					this.notify();
				});
				return this.running;
			}
		};
		//#endregion
		//#region src/shell/doc-selection.ts
		function paperRange(root) {
			const selection = root.ownerDocument.getSelection();
			if (!selection?.rangeCount) return;
			const range = selection.getRangeAt(0);
			if (root.contains(range.commonAncestorContainer)) return range;
		}
		function selectRange(range) {
			const selection = range.startContainer.ownerDocument?.getSelection();
			selection?.removeAllRanges();
			selection?.addRange(range);
		}
		function units(node) {
			if (node.nodeType === Node.TEXT_NODE) return node.nodeValue.length;
			if (node.nodeName === "BR") return 1;
			let length = 0;
			for (const child of node.childNodes) length += units(child);
			return length;
		}
		function offset(el, node, index, outside) {
			if (!el.contains(node)) return outside;
			let n = node.nodeType === Node.TEXT_NODE ? index : 0;
			if (node.nodeType !== Node.TEXT_NODE) for (let i = 0; i < index; i++) n += units(node.childNodes[i]);
			while (node !== el) {
				for (let prev = node.previousSibling; prev; prev = prev.previousSibling) n += units(prev);
				node = node.parentNode;
			}
			return n;
		}
		function point(el, n) {
			const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
			for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeType === Node.TEXT_NODE) {
				if (n <= node.nodeValue.length) return [node, n];
				n -= node.nodeValue.length;
			} else if (node.nodeName === "BR") {
				if (!n) return [node.parentNode, Array.prototype.indexOf.call(node.parentNode.childNodes, node)];
				n--;
			}
			return [el, el.childNodes.length];
		}
		function leafRange(el, start, end) {
			const range = el.ownerDocument.createRange();
			range.setStart(...point(el, start));
			range.setEnd(...point(el, end));
			return range;
		}
		function bookmarkLeaves(root, range) {
			function save(node, index) {
				const el = (node instanceof Element ? node : node.parentElement)?.closest("[data-leaf]");
				if (!el) return;
				return {
					id: el.dataset.leaf,
					at: offset(el, node, index, 0)
				};
			}
			const start = save(range.startContainer, range.startOffset);
			const end = save(range.endContainer, range.endOffset);
			return () => {
				if (!start || !end) return;
				const nodes = new Map(Array.from(root.querySelectorAll("[data-leaf]"), (el) => [el.dataset.leaf, el]));
				const a = nodes.get(start.id);
				const b = nodes.get(end.id);
				if (!a || !b) return;
				const next = root.ownerDocument.createRange();
				next.setStart(...point(a, start.at));
				next.setEnd(...point(b, end.at));
				selectRange(next);
			};
		}
		function boundary(text, index) {
			if (index === 0 || index === text.length) return true;
			if (!Intl.Segmenter) return /^[\x00-\x7f]*$/.test(text);
			return new Intl.Segmenter(void 0, { granularity: "grapheme" }).segment(text).containing(index)?.index === index;
		}
		function captureRanges(root, blocks, range, existing, zh) {
			const result = [];
			if (range.collapsed || !root.contains(range.commonAncestorContainer)) return result;
			const byId = new Map(blocks.map((block) => [block.id, block]));
			let total = existing.reduce((sum, a) => sum + a.quote.length, 0);
			for (const top of root.children) {
				const block = byId.get(top.getAttribute("data-block"));
				if (!block || !range.intersectsNode(top)) continue;
				const parts = leaves(block);
				const elements = top.hasAttribute("data-leaf") ? [top] : top.querySelectorAll("[data-leaf]");
				for (const [i, el] of Array.from(elements).entries()) {
					const leaf = parts[i];
					if (!(el instanceof HTMLElement) || !leaf || !range.intersectsNode(el)) continue;
					const text = leafText(leaf);
					const start = offset(el, range.startContainer, range.startOffset, 0);
					const end = offset(el, range.endContainer, range.endOffset, text.length);
					const quote = text.slice(start, end);
					if (!quote.trim()) continue;
					if (!boundary(text, start) || !boundary(text, end)) throw new Error(zh ? "请选取完整字符" : "Select complete characters");
					for (const a of existing) {
						if (a.blockId !== block.id || a.leafId !== leaf.id || end <= a.start || start >= a.end) continue;
						if (a.start === start && a.end === end) throw new Error(zh ? "已引用" : "Already attached");
						throw new Error(zh ? "选区与已有引用重叠" : "Selection overlaps a reference");
					}
					total += quote.length;
					if (total > 4e3 || existing.length + result.length >= 12) throw new Error(zh ? "最多引用 12 处、4000 字符" : "Limit: 12 ranges, 4,000 characters");
					result.push({
						rangeId: docId(),
						blockId: block.id,
						baseRevision: block.revision,
						leafId: leaf.id,
						start,
						end,
						quote
					});
				}
			}
			return result;
		}
		function findHighlight(root, blocks, anchor) {
			const block = blocks.find((b) => b.id === anchor.blockId);
			if (!block || block.revision !== anchor.baseRevision) return;
			const leaf = leaves(block).find((l) => l.id === anchor.leafId);
			if (!leaf || leafText(leaf).slice(anchor.start, anchor.end) !== anchor.quote) return;
			const el = Array.from(root.querySelectorAll("[data-leaf]")).find((node) => node.dataset.leaf === leaf.id && node.closest("[data-block]")?.dataset.block === block.id);
			if (el) return leafRange(el, anchor.start, anchor.end);
		}
		//#endregion
		//#region src/shell/styles-doc-paper.ts
		const docPaperStyles = `
.doc-paper {
  --paper:var(--dsw-alias-bg-base,Canvas);
  --ink:var(--dsw-alias-label-primary,CanvasText);
  --line:var(--dsw-alias-border-l2,color-mix(in srgb,var(--ink) 18%,transparent));
  --focus:var(--dsw-alias-link,#3773cb);
  --wash:color-mix(in srgb,var(--focus) 13%,transparent);
  position:relative;display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;
  container:paper / inline-size;background:var(--paper);color:var(--ink);font-size:13px;
}
.doc-paper :is(button,select,input) {
  color:inherit;background:transparent;border:1px solid transparent;border-radius:8px;
  padding:4px 7px;min-height:30px;font:inherit;white-space:nowrap;
}
.doc-paper :is(button,select) {cursor:pointer}
.doc-paper :is(select,input) {background:var(--paper);border-color:var(--line);min-width:0}
.doc-paper button:is(:not(:disabled):hover,[aria-pressed=true],[aria-expanded=true]) {color:var(--focus);background:var(--wash)}
.doc-paper button[aria-pressed=mixed] {border-bottom-color:var(--focus)}
.doc-paper :disabled {opacity:.45;cursor:default}
.doc-paper :is(button,input,select,img):focus-visible {outline:2px solid var(--focus);outline-offset:1px}
.doc-paper :is(.dp-tools,.dp-formats,.dp-bar,.dp-note,.dp-link) {display:flex;align-items:center;gap:4px}
.doc-paper .dp-tools {padding:6px 10px;min-height:44px;box-sizing:border-box;border-bottom:1px solid var(--line);z-index:2}
.doc-paper .dp-more {display:none}
.doc-paper .dp-note {padding:4px 12px;background:var(--wash);justify-content:space-between;overflow-wrap:anywhere}
.doc-paper .dp-scroll {
  flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:clamp(12px,3cqw,32px);
  background:
    radial-gradient(90% 60% at 50% 0%,color-mix(in srgb,var(--focus) 6%,transparent),transparent 70%),
    color-mix(in srgb,var(--ink) 4%,var(--paper));
  scroll-padding:50px;
}
/* The page itself: one column, generous leading, and no chrome inside it. */
.doc-paper .dp-body {
  position:relative;max-width:812px;box-sizing:border-box;min-height:100%;margin:auto;
  padding:clamp(28px,7cqw,78px) clamp(20px,8cqw,82px) 104px;
  border:1px solid color-mix(in srgb,var(--line) 82%,transparent);
  box-shadow:0 1px 2px #0000000d,0 24px 56px -36px #00000040;
  border-radius:3px;background:var(--paper);
  color:var(--ink);
  font:16.5px/1.85 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif;
  letter-spacing:.002em;outline:none;overflow-wrap:anywhere;
  white-space:pre-wrap;user-select:text;-webkit-user-select:text;cursor:text;caret-color:var(--focus);
  -webkit-font-smoothing:antialiased;
}
.doc-paper .dp-body:focus-visible {border-color:color-mix(in srgb,var(--focus) 45%,var(--line))}
.doc-paper .dp-body[data-empty]::before {content:attr(data-placeholder);position:absolute;opacity:.48;pointer-events:none}
.doc-paper .dp-body>* {margin:0 0 1.05em}
.doc-paper .dp-body>:first-child {margin-top:0}
.doc-paper .dp-body :is(h1,h2,h3,h4,h5,h6) {line-height:1.34;font-weight:650;letter-spacing:-.012em;margin-block:1.9em .6em;color:var(--ink)}
.doc-paper .dp-body h1 {font-size:1.72em;line-height:1.28;margin-top:.2em;letter-spacing:-.018em}
.doc-paper .dp-body h2 {font-size:1.32em;padding-bottom:.32em;border-bottom:1px solid color-mix(in srgb,var(--line) 85%,transparent)}
.doc-paper .dp-body h3 {font-size:1.12em}
.doc-paper .dp-body :is(h4,h5,h6) {font-size:1em;color:color-mix(in srgb,var(--ink) 84%,transparent)}
.doc-paper .dp-body :is(ul,ol) {padding-inline-start:1.55em}
.doc-paper .dp-body li {margin:.24em 0}
.doc-paper .dp-body li::marker {color:color-mix(in srgb,var(--ink) 55%,transparent)}
.doc-paper .dp-body blockquote {
  border-inline-start:3px solid color-mix(in srgb,var(--focus) 62%,transparent);
  padding:.65em 1em;border-radius:0 10px 10px 0;
  background:var(--wash);color:color-mix(in srgb,var(--ink) 82%,transparent);
}
.doc-paper .dp-body blockquote>*:last-child {margin-bottom:0}
.doc-paper .dp-body code {
  padding:.1em .36em;border-radius:5px;background:var(--wash);
  font:.9em/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
.doc-paper .dp-body pre {
  white-space:pre-wrap;padding:12px 14px;border-radius:9px;
  border:1px solid color-mix(in srgb,var(--line) 80%,transparent);background:var(--wash);
  font:13.5px/1.7 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
.doc-paper .dp-body pre code {padding:0;background:none;font:inherit}
.doc-paper .dp-body table {
  width:100%;border-collapse:collapse;table-layout:fixed;margin:1.3em 0;
  font-size:.94em;border-radius:8px;
}
.doc-paper .dp-body :is(td,th) {
  border:1px solid color-mix(in srgb,var(--line) 88%,transparent);padding:.5em .7em;text-align:left;vertical-align:top;
}
.doc-paper .dp-body th {background:var(--wash);font-weight:600}
.doc-paper .dp-body a {color:var(--focus);text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.doc-paper .dp-body mark {background:color-mix(in srgb,var(--focus) 16%,transparent);color:inherit;padding:.04em .16em;border-radius:4px}
.doc-paper .dp-body hr {margin:2.2em auto;width:40%;border:0;border-top:1px solid var(--line)}
.doc-paper .dp-body img {
  display:block;margin:1.8em auto;max-width:100%;height:auto;border-radius:8px;min-height:28px;cursor:pointer;
}
.doc-paper .dp-body img[data-attached] {outline:2px solid #d09c2e;outline-offset:3px}
.doc-paper .dp-body img[data-picked] {outline:2px solid var(--focus);outline-offset:3px}
.doc-paper .dp-body figcaption {text-align:center;font-size:.88em;opacity:.8;margin-top:.5em}
.doc-paper :is(.dp-bar,.dp-link) {
  position:absolute;z-index:3;padding:4px;background:var(--paper);border:1px solid var(--line);
  box-shadow:0 3px 18px #0002;border-radius:10px;max-width:calc(100% - 16px);flex-wrap:wrap;
}
.doc-paper .dp-link {top:48px;left:8px;padding:8px}
.doc-paper .dp-link input {flex:1 1 120px}
.doc-paper .dp-preview {position:fixed;inset:0;display:grid;place-items:center;background:#000b;z-index:20}
.doc-paper .dp-preview img {max-width:95%;max-height:90vh;object-fit:contain}
.doc-paper .dp-preview button {position:absolute;top:12px;right:12px;font-size:22px;color:white}
@container paper (max-width:660px) {
  .doc-paper .dp-more {display:block}
  .doc-paper .dp-formats {display:none}
  .doc-paper .dp-formats[data-open=true] {
    display:flex;flex-wrap:wrap;position:absolute;top:44px;left:4px;right:4px;
    padding:8px;background:var(--paper);box-shadow:0 4px 12px #0002;border-radius:8px;
  }
}
`;
		//#endregion
		//#region src/shell/doc-paper.tsx
		const emptyLeaf = () => ({
			id: docId(),
			runs: []
		});
		const paragraph = () => ({
			kind: "paragraph",
			leaf: emptyLeaf()
		});
		function blockOf(body, old) {
			return {
				...body,
				id: old?.id ?? docId(),
				revision: old?.revision ?? 0,
				author: "human",
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
		}
		function sameBody(a, b) {
			if (a.kind !== b.kind) return false;
			if (a.kind === "image" && b.kind === "image" && (a.assetId !== b.assetId || a.alt !== b.alt || leafText(a.caption) !== leafText(b.caption))) return false;
			const other = leaves(b);
			return leaves(a).every((l, i) => l.id === other[i]?.id) && renderBody(a) === renderBody(b);
		}
		function editableHtml(el) {
			return el.matches("figure") && el.querySelector("img") ? el.querySelector("figcaption")?.innerHTML ?? "" : el.innerHTML;
		}
		/**
		* Remove the editor's own bookkeeping from a cloned element before it is read.
		*
		* `data-block` / `data-leaf` are view state. The revision tooltip is also this
		* view's, so it is removed only when it matches that exact shape — an author's
		* own `title` is a legal attribute and must survive.
		* @param root - the detached clone about to be parsed.
		*/
		function stripBookkeeping(root) {
			const tooltip = /^(?:human|agent|import) · (?:修订|Revision) \d+$/;
			for (const el of [root, ...Array.from(root.querySelectorAll("*"))]) {
				if (!(el instanceof HTMLElement)) continue;
				el.removeAttribute("data-block");
				el.removeAttribute("data-leaf");
				el.removeAttribute("data-html");
				if (tooltip.test(el.getAttribute("title") ?? "")) el.removeAttribute("title");
			}
		}
		function leafNodes(el) {
			const selector = el.matches("ol,ul") ? "li" : el.matches("table") ? "th,td" : el.matches("figure") ? "figcaption" : "";
			return selector ? Array.from(el.querySelectorAll(selector)) : [el];
		}
		function identify(el, block, zh) {
			el.dataset.block = block.id;
			el.title = `${block.author} · ${zh ? "修订" : "Revision"} ${block.revision}`;
			const nodes = leafNodes(el);
			leaves(block).forEach((leaf, i) => {
				if (nodes[i]) nodes[i].dataset.leaf = leaf.id;
			});
		}
		function createNode(block, zh) {
			let el;
			if (block.kind === "image") {
				el = document.createElement("figure");
				const img = document.createElement("img");
				img.alt = block.alt;
				img.tabIndex = 0;
				img.draggable = false;
				img.dataset.asset = block.assetId;
				img.setAttribute("aria-label", block.alt || (zh ? "图片" : "Image"));
				const caption = document.createElement("figcaption");
				const tmp = document.createElement("div");
				tmp.innerHTML = renderBody({
					kind: "paragraph",
					leaf: block.caption
				});
				caption.append(...Array.from(tmp.firstElementChild.childNodes));
				el.append(img, caption);
			} else {
				const tmp = document.createElement("div");
				tmp.innerHTML = renderBody(block);
				el = tmp.firstElementChild;
				if (block.kind === "html") el.dataset.html = "";
			}
			identify(el, block, zh);
			for (const node of leafNodes(el)) if (!node.childNodes.length && !node.matches("hr")) node.append(document.createElement("br"));
			return el;
		}
		function readBlocks(root, previous, cache, zh) {
			const byId = new Map(previous.map((b) => [b.id, b]));
			const next = [];
			if (!root.childNodes.length) root.append(createNode(blockOf(paragraph()), zh));
			const present = new Set(Array.from(root.children, (el) => el.getAttribute("data-block")));
			for (const child of Array.from(root.childNodes)) {
				let el;
				if (!(child instanceof HTMLElement) || child.matches("br,strong,b,i,em,u,a,span")) {
					el = document.createElement("p");
					child.replaceWith(el);
					el.append(child);
				} else el = child;
				const prior = previous[next.length];
				const inherited = !el.dataset.block && prior && !present.has(prior.id) ? prior.id : void 0;
				const old = byId.get(el.dataset.block ?? inherited ?? "");
				if (old) byId.delete(old.id);
				if (old && cache.get(el) === editableHtml(el)) {
					next.push(old);
					continue;
				}
				let bodies;
				if (old?.kind === "image" && el.querySelector("img")) {
					const html = el.querySelector("figcaption")?.innerHTML ?? "";
					const caption = parseHtml(`<p>${html === "<br>" ? "" : html}</p>`).flatMap(leaves)[0] ?? emptyLeaf();
					bodies = [{
						kind: "image",
						assetId: old.assetId,
						alt: old.alt,
						caption
					}];
				} else {
					const copy = el.cloneNode(true);
					for (const node of leafNodes(copy)) if (node.innerHTML === "<br>") node.replaceChildren();
					stripBookkeeping(copy);
					bodies = parseHtml(copy.outerHTML);
				}
				if (!bodies.length) bodies.push(paragraph());
				const nodes = leafNodes(el);
				const available = new Set(old && leaves(old).map((l) => l.id));
				for (const [i, body] of bodies.entries()) {
					if (!i && old) leaves(body).forEach((leaf, j) => {
						const id = nodes[j]?.dataset.leaf ?? leaves(old)[j]?.id;
						if (id && available.delete(id)) leaf.id = id;
					});
					const block = blockOf(body, i ? void 0 : old);
					if (!i && old && sameBody(block, old)) next.push(old);
					else next.push(block);
				}
				if (bodies.length === 1 && !(old?.kind === "image" && bodies[0].kind !== "image")) {
					identify(el, next[next.length - 1], zh);
					cache.set(el, editableHtml(el));
				} else el.replaceWith(...next.slice(-bodies.length).map((b) => createNode(b, zh)));
			}
			return next;
		}
		function readImage(file) {
			return new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = () => resolve(String(reader.result));
				reader.onerror = () => reject(reader.error);
				reader.readAsDataURL(file);
			});
		}
		function safeLink(text) {
			try {
				const url = new URL(text);
				if ([
					"https:",
					"http:",
					"mailto:"
				].includes(url.protocol)) return url.href;
			} catch {}
		}
		function topBlock(root, node) {
			while (node && node.parentNode !== root) node = node.parentNode ?? void 0;
			return node instanceof HTMLElement ? node : void 0;
		}
		function formatBlocks(selected, tag) {
			const ordered = tag === "ol";
			if (ordered || tag === "ul") {
				if (!selected.every((b) => b.kind === "list" && b.ordered === ordered)) return [blockOf({
					kind: "list",
					ordered,
					items: selected.flatMap(leaves)
				}, selected[0])];
				tag = "p";
			}
			return selected.flatMap((b) => leaves(b).map((leaf, i) => {
				const next = blockOf(tag === "h1" || tag === "h2" || tag === "h3" ? {
					kind: "heading",
					level: tag === "h1" ? 1 : tag === "h2" ? 2 : 3,
					leaf
				} : {
					kind: tag === "pre" ? "code" : tag === "blockquote" ? "quote" : "paragraph",
					leaf
				}, i ? void 0 : b);
				return sameBody(b, next) ? b : next;
			}));
		}
		const DocPaper = react.default.forwardRef(function DocPaper(props, ref) {
			const { document: doc, zh, zoom, readOnly, ranges, images, api, autoFocus } = props;
			const t = (cn, en) => zh ? cn : en;
			const root = (0, react.useRef)(null);
			const panel = (0, react.useRef)(null);
			const picker = (0, react.useRef)(null);
			const toolbar = (0, react.useRef)(null);
			const blocks = (0, react.useRef)([]);
			const cache = (0, react.useRef)(/* @__PURE__ */ new WeakMap());
			const changed = (0, react.useRef)(/* @__PURE__ */ new Set());
			const assets = (0, react.useRef)(/* @__PURE__ */ new Map());
			const key = `${doc.workId}:${doc.epoch}`;
			const mountedKey = (0, react.useRef)("");
			const composing = (0, react.useRef)(false);
			const bookmark = (0, react.useRef)();
			const [picture, setPicture] = (0, react.useState)();
			const pendingPicture = (0, react.useRef)();
			const [preview, setPreview] = (0, react.useState)("");
			const [link, setLink] = (0, react.useState)();
			const [bar, setBar] = (0, react.useState)();
			const [notice, setNotice] = (0, react.useState)("");
			const [format, setFormat] = (0, react.useState)("p");
			const [marks, setMarks] = (0, react.useState)({});
			const [more, setMore] = (0, react.useState)(false);
			const [compositionEnd, setCompositionEnd] = (0, react.useState)(0);
			const highlightName = `paper-${react.default.useId().replace(/\W/g, "")}`;
			function flush() {
				if (!root.current || composing.current) return false;
				if (readOnly) return true;
				try {
					const previous = blocks.current;
					const next = readBlocks(root.current, previous, cache.current, zh);
					if (next.length === previous.length && next.every((b, i) => b === previous[i])) return true;
					const unchanged = new Set(next);
					for (const block of previous) if (!unchanged.has(block)) changed.current.add(block.id);
					blocks.current = next;
					props.onChange(next);
					return true;
				} catch (error) {
					setNotice(String(error));
					return false;
				}
			}
			(0, react.useImperativeHandle)(ref, () => ({
				focus: () => root.current?.focus(),
				flush() {
					if (!composing.current && !flush()) throw new Error("invalid");
				},
				reveal(id) {
					const el = root.current;
					const anchor = ranges.find((a) => a.rangeId === id);
					const blockId = anchor?.blockId ?? images.find((i) => i.refId === id)?.blockId ?? id;
					const nodes = Array.from(el.querySelectorAll("[data-block],[data-leaf]"));
					const target = (anchor && nodes.find((node) => node.dataset.leaf === anchor.leafId)) ?? nodes.find((node) => node.dataset.block === blockId);
					target?.scrollIntoView?.({
						block: "center",
						behavior: "smooth"
					});
					target?.animate?.([{ backgroundColor: "#f7c34b66" }, { backgroundColor: "transparent" }], 900);
				}
			}));
			(0, react.useLayoutEffect)(() => {
				const el = root.current;
				const reset = mountedKey.current !== key;
				if (reset) {
					mountedKey.current = key;
					pendingPicture.current = void 0;
					composing.current = false;
					el.replaceChildren();
					blocks.current = [];
					assets.current.clear();
					changed.current.clear();
					bookmark.current = void 0;
					setPicture(void 0);
					setPreview("");
					setBar(void 0);
					setLink(void 0);
					setNotice("");
				}
				if (composing.current) return;
				const prior = new Map(blocks.current.map((b) => [b.id, b]));
				const nodes = new Map(Array.from(el.children, (n) => [n.dataset.block, n]));
				const next = doc.blocks.length ? doc.blocks : [blocks.current.length === 1 && blocks.current[0].kind === "paragraph" && !leafText(blocks.current[0].leaf) ? blocks.current[0] : blockOf(paragraph())];
				const keep = new Set(next.map((b) => b.id));
				for (const [id, node] of nodes) if (!id || !keep.has(id)) node.remove();
				next.forEach((b, index) => {
					const old = prior.get(b.id);
					if (old?.revision !== b.revision) changed.current.delete(b.id);
					let node = nodes.get(b.id);
					if (!node || !old || old !== b && !sameBody(old, b)) {
						const replacement = createNode(b, zh);
						node?.replaceWith(replacement);
						node = replacement;
						cache.current.set(node, editableHtml(node));
					} else if (old !== b) identify(node, b, zh);
					if (el.children[index] !== node) el.insertBefore(node, el.children[index] ?? null);
					const img = node.querySelector("img");
					if (img && b.kind === "image" && !img.hasAttribute("src") && !img.dataset.loading) {
						img.dataset.loading = "1";
						api.getDocThumbnail(doc.workId, b.assetId).then((url) => {
							if (!img.isConnected || mountedKey.current !== key) return;
							if (!/^data:image\/(?:png|jpeg|webp);base64,/i.test(url)) throw new Error(t("无效图片", "Invalid image"));
							img.src = url;
						}).catch((error) => {
							if (img.isConnected) setNotice(String(error));
						});
					}
				});
				blocks.current = next;
				el.toggleAttribute("data-empty", next.length === 1 && next[0].kind === "paragraph" && !leafText(next[0].leaf));
				if (reset && autoFocus && !readOnly) {
					el.focus();
					const range = document.createRange();
					range.selectNodeContents(el.firstElementChild);
					range.collapse(true);
					selectRange(range);
				}
			}, [
				doc,
				key,
				zh,
				autoFocus,
				readOnly,
				api,
				compositionEnd
			]);
			(0, react.useLayoutEffect)(() => {
				const el = root.current;
				const highlights = ranges.filter((a) => !changed.current.has(a.blockId)).flatMap((a) => findHighlight(el, blocks.current, a) ?? []);
				if (typeof Highlight !== "undefined" && CSS.highlights) CSS.highlights.set(highlightName, new Highlight(...highlights));
				for (const img of el.querySelectorAll("img")) {
					img.toggleAttribute("data-picked", picture === img);
					img.toggleAttribute("data-attached", images.some((i) => i.blockId === img.closest("figure")?.dataset.block && i.assetId === img.dataset.asset && blocks.current.some((b) => b.id === i.blockId && b.revision === i.baseRevision)));
				}
				return () => {
					if (typeof CSS !== "undefined") CSS.highlights?.delete(highlightName);
				};
			}, [
				doc,
				ranges,
				images,
				picture,
				highlightName,
				compositionEnd
			]);
			function measure() {
				const el = root.current;
				if (!el || composing.current || link) return;
				const range = paperRange(el);
				if (range) {
					bookmark.current = range.cloneRange();
					const tag = topBlock(el, range.startContainer)?.localName ?? "p";
					setFormat([
						"h1",
						"h2",
						"h3",
						"pre",
						"blockquote"
					].includes(tag) ? tag : "p");
					setMarks(Object.fromEntries([
						"bold",
						"italic",
						"underline"
					].map((cmd) => [cmd, document.queryCommandIndeterm?.(cmd) ? "mixed" : !!document.queryCommandState?.(cmd)])));
				}
				if (!picture && (!range || range.collapsed)) {
					setBar(void 0);
					return;
				}
				const rects = range?.getClientRects?.();
				const rect = picture?.getBoundingClientRect() ?? rects?.[rects.length - 1] ?? range?.getBoundingClientRect?.();
				const bounds = panel.current.getBoundingClientRect();
				const width = picture ? 300 : 245;
				const left = Math.max(4, Math.min(bounds.width - width - 4, (rect?.right ?? 0) - bounds.left - width));
				const y = (rect?.top ?? 0) - bounds.top;
				const below = (rect?.bottom ?? 0) - bounds.top + 8;
				setBar({
					left,
					top: y > 92 && y <= bounds.height ? y - 48 : below > 44 && below < bounds.height - 44 ? below : 44
				});
			}
			(0, react.useEffect)(() => {
				let frame = 0;
				function schedule() {
					cancelAnimationFrame(frame);
					frame = requestAnimationFrame(measure);
				}
				function outside(event) {
					if (!panel.current?.contains(event.target)) {
						pendingPicture.current = void 0;
						setBar(void 0);
						setPicture(void 0);
						setLink(void 0);
						bookmark.current = void 0;
					}
				}
				document.addEventListener("selectionchange", schedule);
				document.addEventListener("pointerdown", outside);
				window.addEventListener("resize", schedule);
				if (picture) measure();
				return () => {
					cancelAnimationFrame(frame);
					document.removeEventListener("selectionchange", schedule);
					document.removeEventListener("pointerdown", outside);
					window.removeEventListener("resize", schedule);
				};
			}, [
				picture,
				link,
				zoom,
				key
			]);
			function clearSelection() {
				pendingPicture.current = void 0;
				if (root.current && paperRange(root.current)) document.getSelection()?.removeAllRanges();
				bookmark.current = void 0;
				setPicture(void 0);
				setBar(void 0);
			}
			function restore() {
				const el = root.current;
				const range = paperRange(el) ?? bookmark.current;
				el.focus();
				if (range && el.contains(range.commonAncestorContainer)) selectRange(range);
				return paperRange(el);
			}
			async function append() {
				if (composing.current) return;
				if (!flush()) return;
				const el = root.current;
				try {
					if (picture) {
						const block = blocks.current.find((b) => b.id === picture.closest("figure")?.dataset.block);
						if (block?.kind !== "image") return;
						if (images.some((i) => i.blockId === block.id)) throw new Error(t("已引用", "Already attached"));
						if (images.length >= 4) throw new Error(t("最多引用 4 张图", "Limit: four images"));
						let asset = assets.current.get(block.assetId);
						if (!asset && api.getDocAsset) {
							if (pendingPicture.current === picture) return;
							pendingPicture.current = picture;
							try {
								asset = await api.getDocAsset(doc.workId, block.assetId);
								if (pendingPicture.current !== picture || !picture.isConnected || key !== mountedKey.current) return;
								assets.current.set(block.assetId, asset);
							} finally {
								if (pendingPicture.current === picture) pendingPicture.current = void 0;
							}
						}
						if (!asset) throw new Error(t("无法取得原图信息，请重新导入", "Original image details unavailable. Reimport the image."));
						const ordinal = [
							1,
							2,
							3,
							4
						].find((n) => !images.some((i) => i.ordinal === n));
						clearSelection();
						props.onAppend([], [{
							...asset,
							ordinal,
							refId: docId(),
							blockId: block.id,
							baseRevision: block.revision
						}]);
					} else {
						const range = paperRange(el) ?? bookmark.current;
						const selected = range && captureRanges(el, blocks.current, range, ranges, zh);
						if (!selected?.length) {
							const inside = range && topBlock(el, range.startContainer);
							if (blocks.current.find((b) => b.id === inside?.dataset.block)?.kind === "html") throw new Error(t("这段是保留的原始 HTML，只能整块改写；请让助手重写这一块", "This part is kept as raw HTML and can only be rewritten as a whole."));
						}
						if (!range || !selected?.length) throw new Error(t("请先选择文字或图片", "Select text or an image first"));
						setNotice(Array.from(el.querySelectorAll("img")).some((img) => range.intersectsNode(img)) ? t("图片需单独点选", "Select images separately") : "");
						clearSelection();
						props.onAppend(selected, []);
					}
				} catch (error) {
					setNotice(error.message);
				}
			}
			async function insertImage(file) {
				if (readOnly || composing.current) return;
				const after = topBlock(root.current, (paperRange(root.current) ?? bookmark.current)?.startContainer);
				try {
					if (!/^image\/(?:png|jpeg|webp)$/.test(file.type) || file.size > 8 * 1024 ** 2) throw new Error(t("请选择不超过 8 MiB 的 PNG、JPEG 或 WebP", "Choose a PNG, JPEG or WebP up to 8 MiB"));
					const asset = await api.importDocImage(doc.workId, await readImage(file));
					const el = root.current;
					if (!el || key !== mountedKey.current || el.contentEditable === "false" || composing.current) return;
					assets.current.set(asset.assetId, asset);
					if (!flush()) return;
					const next = [...blocks.current];
					const index = next.findIndex((b) => b.id === after?.dataset.block);
					const block = blockOf({
						kind: "image",
						assetId: asset.assetId,
						alt: asset.alt,
						caption: emptyLeaf()
					});
					next.splice(index < 0 ? next.length : index + 1, 0, block);
					props.onChange(next);
				} catch (error) {
					if (mountedKey.current === key) setNotice(error.message);
				}
			}
			function command(cmd, value) {
				if (readOnly || composing.current) return;
				const range = restore();
				const tag = cmd === "formatBlock" ? value : cmd === "insertOrderedList" ? "ol" : cmd === "insertUnorderedList" ? "ul" : void 0;
				if (tag && range) {
					if (!flush()) return;
					const el = root.current;
					const selected = blocks.current.filter((_, i) => range.intersectsNode(el.children[i]));
					if (!selected.length || selected.some((b) => [
						"table",
						"hr",
						"image",
						"html"
					].includes(b.kind))) return;
					const recover = bookmarkLeaves(el, range);
					const next = formatBlocks(selected, tag);
					if (next.length === selected.length && next.every((block, i) => block === selected[i])) return;
					const first = blocks.current.indexOf(selected[0]);
					const all = [...blocks.current];
					all.splice(first, selected.length, ...next);
					const nodes = next.map((block) => createNode(block, zh));
					for (const node of nodes) cache.current.set(node, editableHtml(node));
					for (const block of selected) changed.current.add(block.id);
					for (let i = 1; i < selected.length; i++) el.children[first + 1].remove();
					el.children[first].replaceWith(...nodes);
					blocks.current = all;
					recover();
					props.onChange(all);
				} else {
					document.execCommand?.(cmd, false, value);
					flush();
				}
				setMore(false);
				measure();
			}
			function openLink(anchor) {
				const range = anchor ? document.createRange() : paperRange(root.current) ?? bookmark.current;
				if (!range || composing.current) return;
				if (anchor) range.selectNodeContents(anchor);
				bookmark.current = range.cloneRange();
				setBar(void 0);
				setLink({
					text: range.toString(),
					href: anchor?.href ?? ""
				});
			}
			function applyLink(remove) {
				const range = bookmark.current;
				if (!link || !range || !root.current?.contains(range.commonAncestorContainer) || readOnly) return;
				const href = safeLink(link.href);
				if (!remove && !href) return;
				setLink(void 0);
				root.current.focus();
				selectRange(range);
				if (remove) command("unlink");
				else if (range.toString() === link.text && link.text) command("createLink", href);
				else {
					const a = document.createElement("a");
					a.href = href;
					a.textContent = link.text || href;
					a.rel = "noopener noreferrer";
					command("insertHTML", a.outerHTML);
				}
			}
			function paste(event) {
				event.preventDefault();
				if (readOnly || composing.current) return;
				const data = event.clipboardData;
				const file = Array.from(data.files ?? []).find((f) => f.type.startsWith("image/"));
				if (file) {
					insertImage(file);
					return;
				}
				try {
					const plain = data.getData("text/plain").replace(/\r\n?/g, "\n");
					const html = data.getData("text/html");
					const top = topBlock(root.current, paperRange(root.current)?.startContainer);
					if (!html || top?.matches("pre,table,figure")) command("insertText", plain);
					else {
						const safe = parseHtml(html).filter((b) => b.kind !== "image").map((b) => renderBody(b)).join("");
						if (safe) command("insertHTML", safe);
					}
				} catch (error) {
					setNotice(String(error));
				}
			}
			function keydown(event) {
				if (composing.current || event.nativeEvent.isComposing || event.keyCode === 229) return;
				const key = event.key.toLowerCase();
				if (key === "escape") {
					event.preventDefault();
					if (bar || picture || paperRange(root.current)?.collapsed === false) clearSelection();
					else {
						if (!readOnly && flush()) props.onSave();
						toolbar.current?.querySelector("button:not(:disabled)")?.focus();
					}
					return;
				}
				if (event.metaKey || event.ctrlKey) {
					const actions = {
						enter: append,
						s: () => {
							if (flush()) props.onSave();
						},
						z: event.shiftKey ? props.onRedo : props.onUndo,
						y: props.onRedo,
						b: () => command("bold"),
						i: () => command("italic"),
						u: () => command("underline"),
						k: () => openLink()
					};
					if (!actions[key]) return;
					event.preventDefault();
					if (!readOnly || key === "enter") actions[key]();
				} else if (event.target instanceof HTMLImageElement && (key === "enter" || key === " ")) {
					event.preventDefault();
					setPicture(event.target);
				} else if (key === "enter" && !readOnly) {
					const top = topBlock(root.current, paperRange(root.current)?.startContainer);
					if (event.shiftKey || top?.matches("table,figure,pre")) {
						event.preventDefault();
						command("insertLineBreak");
					}
				}
			}
			const appendButton = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: append,
				title: t("追加到对话", "Add to chat") + " (⌘/Ctrl+Enter)",
				children: ["＋ ", t("追加到对话", "Add to chat")]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "doc-paper",
				ref: panel,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: docPaperStyles + `::highlight(${highlightName}){background-color:#f7bf3d66}` }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dp-tools",
						role: "toolbar",
						"aria-label": t("文档工具", "Document tools"),
						ref: toolbar,
						onMouseDown: (e) => {
							if (e.target.closest("button")) e.preventDefault();
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: readOnly,
								title: t("撤销", "Undo"),
								onClick: () => {
									if (flush()) props.onUndo();
								},
								children: "↶"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: readOnly,
								title: t("重做", "Redo"),
								onClick: () => {
									if (flush()) props.onRedo();
								},
								children: "↷"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dp-formats",
								"data-open": more,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										disabled: readOnly,
										value: format,
										"aria-label": t("段落样式", "Block style"),
										onMouseDown: () => {
											bookmark.current = paperRange(root.current)?.cloneRange();
										},
										onChange: (e) => command("formatBlock", e.target.value),
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "p",
												children: t("正文", "Paragraph")
											}),
											[
												"h1",
												"h2",
												"h3"
											].map((tag) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: tag,
												children: tag.toUpperCase()
											}, tag)),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "blockquote",
												children: t("引用", "Quote")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "pre",
												children: t("代码", "Code")
											})
										]
									}),
									[
										[
											"bold",
											t("加粗", "Bold"),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: "B" })
										],
										[
											"italic",
											t("斜体", "Italic"),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("i", { children: "I" })
										],
										[
											"underline",
											t("下划线", "Underline"),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("u", { children: "U" })
										],
										[
											"insertUnorderedList",
											t("无序列表", "Bulleted list"),
											"• ≡"
										],
										[
											"insertOrderedList",
											t("有序列表", "Numbered list"),
											"1. ≡"
										]
									].map(([cmd, label, icon]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										title: String(label),
										"aria-label": String(label),
										"aria-pressed": marks[String(cmd)],
										disabled: readOnly,
										onClick: () => command(String(cmd)),
										children: icon
									}, String(cmd))),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: readOnly,
										onClick: () => openLink(),
										children: t("链接", "Link")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: readOnly,
										onClick: () => picker.current?.click(),
										children: t("图片", "Image")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										hidden: true,
										type: "file",
										accept: "image/png,image/jpeg,image/webp",
										ref: picker,
										onChange: (event) => {
											const file = event.target.files?.[0];
											if (file) insertImage(file);
											event.target.value = "";
										}
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dp-more",
								"aria-expanded": more,
								onClick: () => setMore(!more),
								children: t("更多", "More")
							})
						]
					}),
					notice && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dp-note",
						role: "status",
						children: [notice, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setNotice(""),
							children: "×"
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dp-scroll",
						onScroll: () => {
							if (bar) measure();
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dp-body",
							role: "textbox",
							"aria-label": t("文档正文", "Document body"),
							"aria-multiline": true,
							"aria-readonly": readOnly,
							tabIndex: 0,
							ref: root,
							contentEditable: !readOnly,
							suppressContentEditableWarning: true,
							style: { zoom: zoom > 5 ? zoom / 100 : zoom },
							spellCheck: false,
							"data-placeholder": t("开始写作，或让助手起草", "Start writing or ask the assistant for a draft"),
							onCompositionStart: () => {
								composing.current = true;
								setBar(void 0);
							},
							onCompositionEnd: () => {
								composing.current = false;
								queueMicrotask(() => {
									if (root.current && mountedKey.current === key) {
										flush();
										setCompositionEnd((n) => n + 1);
									}
								});
							},
							onInput: flush,
							onBlur: (e) => {
								if (!readOnly && !panel.current?.contains(e.relatedTarget) && flush()) props.onSave();
							},
							onPaste: paste,
							onDrop: (e) => e.preventDefault(),
							onKeyDown: keydown,
							onKeyUp: measure,
							onMouseUp: measure,
							onPointerUp: measure,
							onPointerDown: () => {
								pendingPicture.current = void 0;
								setPicture(void 0);
								setMore(false);
								setLink(void 0);
							},
							onClick: (event) => {
								const target = event.target;
								if (target instanceof HTMLImageElement) {
									event.preventDefault();
									clearSelection();
									setPicture(target);
								} else if (target.closest("a")) {
									event.preventDefault();
									openLink(target.closest("a"));
								}
							},
							onDoubleClick: (e) => {
								if (e.target instanceof HTMLImageElement) setPreview(e.target.src);
							}
						})
					}),
					bar && !link && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dp-bar",
						role: "group",
						"aria-label": t("选区操作", "Selection"),
						style: bar,
						onPointerDown: (e) => e.preventDefault(),
						onMouseDown: (e) => e.preventDefault(),
						onKeyDown: (e) => {
							if (e.key === "Escape") clearSelection();
						},
						children: [
							appendButton,
							picture ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPreview(picture.src),
								children: t("查看大图", "Preview")
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: async () => {
									try {
										await navigator.clipboard.writeText((paperRange(root.current) ?? bookmark.current)?.toString() ?? "");
									} catch {
										setNotice(t("复制失败，请用快捷键复制", "Copy failed. Use the keyboard shortcut."));
									}
								},
								children: t("复制", "Copy")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": t("取消选区", "Clear selection"),
								onClick: clearSelection,
								children: "×"
							})
						]
					}),
					link && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
						className: "dp-link",
						onSubmit: (event) => {
							event.preventDefault();
							applyLink(false);
						},
						onKeyDown: (e) => {
							if (e.key === "Escape") {
								setLink(void 0);
								restore();
							}
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								"aria-label": t("显示文字", "Display text"),
								value: link.text,
								readOnly,
								onChange: (e) => setLink({
									...link,
									text: e.target.value
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								autoFocus: true,
								"aria-label": t("链接地址", "URL"),
								value: link.href,
								placeholder: "https://",
								readOnly,
								"aria-invalid": !safeLink(link.href),
								onChange: (e) => setLink({
									...link,
									href: e.target.value
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								disabled: readOnly || !safeLink(link.href),
								children: t("应用", "Apply")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: readOnly,
								onClick: () => applyLink(true),
								children: t("移除", "Remove")
							}),
							safeLink(link.href) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
								href: safeLink(link.href),
								rel: "noopener noreferrer",
								target: "_blank",
								children: t("打开", "Open")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setLink(void 0);
									restore();
								},
								children: "×"
							})
						]
					}),
					preview && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dp-preview",
						role: "dialog",
						"aria-modal": "true",
						"aria-label": t("图片预览", "Image preview"),
						onClick: () => {
							setPreview("");
							picture?.focus();
						},
						onKeyDown: (e) => {
							if (e.key === "Tab") e.preventDefault();
							if (e.key === "Escape") {
								setPreview("");
								picture?.focus();
							}
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
							src: preview,
							alt: picture?.alt ?? ""
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							autoFocus: true,
							"aria-label": t("关闭", "Close"),
							children: "×"
						})]
					})
				]
			});
		});
		//#endregion
		//#region src/shell/doc-reader.tsx
		/**
		* The reading face of a document: the same page the export writes, drawn in a
		* real browser document instead of in the editor.
		*
		* A styled `<div>` inherits the studio's chrome; an iframe does not. That is
		* the point. The page gets its own width, its own scroll, its own typography
		* and its own light/dark reading theme, so what is on screen is what the
		* reader receives when the file is opened in a browser. The sandbox keeps the
		* document inert: images and links work, scripts do not.
		*/
		/** Render the whole standalone page, with stored images inlined. */
		async function documentHtml(api, doc, title) {
			const urls = /* @__PURE__ */ new Map();
			for (const block of doc.blocks) {
				if (block.kind !== "image") continue;
				urls.set(block.assetId, await api.getDocThumbnail(doc.workId, block.assetId).catch(() => ""));
			}
			return renderDocument(doc, title, (id) => urls.get(id) ?? "");
		}
		/**
		* Open the page in a browser tab, the way an editor's “Open in browser” does.
		* The blob URL is kept alive long enough for the new tab to load it.
		*/
		function openDocument(html) {
			const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
			const link = document.createElement("a");
			link.href = url;
			link.target = "_blank";
			link.rel = "noopener noreferrer";
			link.click();
			window.setTimeout(() => URL.revokeObjectURL(url), 6e4);
		}
		/** Parse the host colour tokens; unknown values fall back to the OS scheme. */
		function hostTheme() {
			const read = (input) => {
				const value = input.trim();
				if (value.length === 0) return void 0;
				if (value.startsWith("#")) {
					const hex = value.slice(1);
					const full = hex.length === 3 ? [...hex].map((char) => char + char).join("") : hex;
					if (full.length < 6) return void 0;
					const channels = [
						0,
						2,
						4
					].map((at) => Number.parseInt(full.slice(at, at + 2), 16));
					if (channels.some(Number.isNaN)) return void 0;
					return (channels[0] * .299 + channels[1] * .587 + channels[2] * .114) / 255;
				}
				const rgb = /rgba?\(([^)]+)\)/.exec(value);
				if (rgb === null) return void 0;
				const channels = (rgb[1] ?? "").split(/[\s,/]+/).slice(0, 3).map(Number);
				if (channels.length < 3 || channels.some(Number.isNaN)) return void 0;
				return (channels[0] * .299 + channels[1] * .587 + channels[2] * .114) / 255;
			};
			try {
				const token = read(getComputedStyle(document.documentElement).getPropertyValue("--dsw-alias-bg-base"));
				const page = read(getComputedStyle(document.body).backgroundColor);
				const luminance = token ?? page;
				if (luminance !== void 0) return luminance < .5 ? "dark" : "light";
			} catch {}
			return window.matchMedia?.("(prefers-color-scheme: dark)").matches === true ? "dark" : "light";
		}
		/**
		* Pin the page to the studio's theme so the reading face does not flip, and
		* send links to a new tab so a click never replaces the document being read.
		*/
		function themeHtml(html) {
			const theme = hostTheme();
			return html.replace("<html ", `<html data-doc-theme="${theme}" `).replaceAll("<a ", "<a target=\"_blank\" rel=\"noopener noreferrer\" ");
		}
		function DocReader({ api, doc, title, zh }) {
			const [state, setState] = (0, react.useState)("loading");
			(0, react.useEffect)(() => {
				let alive = true;
				setState("loading");
				documentHtml(api, doc, title).then((html) => {
					if (alive) setState(themeHtml(html));
				}, () => {
					if (alive) setState("error");
				});
				return () => {
					alive = false;
				};
			}, [
				api,
				doc,
				title
			]);
			if (state === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "ms-doc-reader",
				"data-reader": "loading",
				"aria-busy": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "ms-doc-reader-skeleton",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {})
					]
				})
			});
			if (state === "error") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "ms-doc-reader",
				"data-reader": "error",
				role: "alert",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: zh ? "当前内容超限或无效，无法渲染阅读视图。" : "This document is too large or invalid to render." })
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "ms-doc-reader",
				"data-reader": "ready",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("iframe", {
					className: "ms-doc-reader-frame",
					title: zh ? `阅读视图 · ${title}` : `Reading view · ${title}`,
					srcDoc: state,
					sandbox: "allow-popups allow-popups-to-escape-sandbox",
					referrerPolicy: "no-referrer"
				})
			});
		}
		//#endregion
		//#region src/shell/styles-doc.ts
		const docStyles = `
/* The document canvas: a quiet toolbar, a chat column, and a page on a desk. */
.ms-doc {
  flex:1; display:flex; flex-direction:column; container:writing / inline-size;
  width:100%; height:100%; min-width:0; min-height:0; overflow:hidden;
  border:1px solid var(--ms-line); border-radius:16px; background:var(--dsw-alias-bg-base);
  color:var(--dsw-alias-label-primary); font-size:14px;
  box-shadow:0 1px 2px rgb(16 24 40 / 4%), 0 18px 40px -34px rgb(16 24 40 / 45%);
}
/* --- Head: identity on the left, view controls on the right ------------- */
.ms-doc-head {
  display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap;
  gap:6px 10px; padding:8px 12px; min-height:52px; box-sizing:border-box;
  border-bottom:1px solid var(--ms-line);
  background:linear-gradient(180deg, color-mix(in srgb, var(--ms-panel) 70%, transparent), transparent);
}
.ms-doc-head-main { display:flex; align-items:center; gap:7px; flex:1 1 260px; min-width:0 }
.ms-doc-head-tools { display:flex; align-items:center; gap:5px; flex:0 1 auto; flex-wrap:wrap; justify-content:flex-end }
.ms-doc-back { display:inline-flex; align-items:center; gap:5px }
.ms-doc :is(.ms-doc-head,.ms-doc-actions,.ms-doc-note,.ms-doc-dialog) :is(button,select) {
  font:inherit; color:inherit; min-height:30px; min-width:0; cursor:pointer;
  background:var(--ms-panel); border:1px solid var(--ms-line); padding:4px 9px; border-radius:8px;
  transition:background-color 130ms ease, border-color 130ms ease, color 130ms ease;
}
.ms-doc :is(.ms-doc-head,.ms-doc-actions,.ms-doc-note,.ms-doc-dialog) button:hover:not(:disabled) { background:var(--ms-brand-wash); border-color:var(--ms-line-strong) }
.ms-doc :is(.ms-doc-head,.ms-doc-actions,.ms-doc-note,.ms-doc-dialog) :is(button,select):focus-visible { outline:2px solid var(--ms-brand); outline-offset:-1px }
.ms-doc button:disabled { opacity:.5; cursor:default }
.ms-doc .ms-doc-back { background:transparent; border-color:transparent; color:var(--dsw-alias-label-secondary); padding-inline:6px }
.ms-doc .ms-doc-back:hover:not(:disabled) { color:var(--dsw-alias-label-primary); background:var(--ms-brand-wash) }
.ms-doc .ms-doc-head .ms-doc-title {
  flex:1 1 120px; min-width:0; text-align:left; background:none; border-color:transparent;
  font-weight:650; font-size:14px; letter-spacing:-0.01em; overflow:hidden; white-space:nowrap; text-overflow:ellipsis;
  padding-inline:4px;
}
.ms-doc .ms-doc-head .ms-doc-title-input {
  flex:1 1 160px; min-width:0; min-height:30px; padding:3px 8px; border-radius:8px;
  border:1px solid var(--ms-line-strong); background:var(--dsw-alias-bg-base); font-weight:650;
}
.ms-doc-format {
  flex:none; padding:2px 6px; border-radius:5px; background:var(--ms-panel-2);
  color:var(--ms-accent); font:600 10px/1.5 ui-monospace, monospace; letter-spacing:.08em;
}
.ms-doc-status {
  flex:none; display:inline-flex; align-items:center; gap:4px; margin-right:2px;
  color:var(--dsw-alias-label-tertiary); font-size:11px; white-space:nowrap;
}
.ms-doc-status::before {
  content:''; width:5px; height:5px; border-radius:999px; background:color-mix(in srgb, var(--ms-accent) 62%, transparent);
}
.ms-doc-status[data-dirty="true"]::before { background:var(--ms-amber) }
/* Segmented view switch. */
.ms-doc .ms-doc-views {
  display:inline-flex; align-items:center; gap:2px; padding:2px;
  border:1px solid var(--ms-line); border-radius:9px; background:var(--ms-panel-2);
}
.ms-doc .ms-doc-views button {
  min-height:26px; padding:2px 10px; border:0; border-radius:7px; background:transparent;
  color:var(--dsw-alias-label-tertiary); font-size:11.5px; font-weight:550;
}
.ms-doc .ms-doc-views button:hover:not(:disabled) { background:transparent; color:var(--dsw-alias-label-primary) }
.ms-doc .ms-doc-views button[aria-selected="true"] {
  background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary);
  box-shadow:0 1px 2px rgb(16 24 40 / 10%), 0 0 0 1px color-mix(in srgb, var(--ms-line) 80%, transparent);
}
.ms-doc .ms-doc-open {
  display:inline-flex; align-items:center; gap:5px;
  border-color:color-mix(in srgb, var(--ms-brand) 26%, var(--ms-line)) !important;
  background:color-mix(in srgb, var(--ms-brand) 8%, var(--ms-panel)) !important;
  color:color-mix(in srgb, var(--ms-brand) 84%, var(--dsw-alias-label-primary)) !important;
  font-weight:600;
}
.ms-doc .ms-doc-open:hover:not(:disabled) { background:color-mix(in srgb, var(--ms-brand) 14%, var(--ms-panel)) !important }
.ms-doc .ms-doc-history { font-variant-numeric:tabular-nums; color:var(--dsw-alias-label-secondary) }
.ms-doc .ms-doc-zoom { padding:4px 6px; font-size:11.5px }
.ms-doc .ms-doc-export { color:var(--dsw-alias-label-secondary) }
.ms-doc .ms-doc-head .ms-doc-switch { display:none }

.ms-doc-note {
  display:flex; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px;
  border-bottom:1px solid var(--ms-line); background:var(--ms-panel); font-size:13px; overflow-wrap:anywhere;
}
.ms-doc-error { color:var(--ms-rose) }
.ms-doc-body { flex:1; display:flex; overflow:hidden; min-height:0 }
.ms-doc-chat,.ms-doc-side { min-width:0; min-height:0; display:flex; flex-direction:column; overflow:hidden }
.ms-doc-chat { flex:0 0 var(--doc-split); position:relative; background:var(--dsw-alias-bg-base) }

/* --- Chat column: the host's Conversation, given a quiet header --------- */
.ms-doc-chat-head {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:8px 12px 7px; border-bottom:1px solid color-mix(in srgb, var(--ms-line) 82%, transparent);
}
.ms-doc-chat-title { font-size:11.5px; font-weight:650; letter-spacing:.02em; color:var(--dsw-alias-label-secondary) }
.ms-doc-chat-hint { font-size:10.5px; color:var(--dsw-alias-label-tertiary); overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
/* The host's own Conversation fills the column; the studio only sizes it. */
.ms-doc-chat-native { flex:1; display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden }
.ms-doc-chat-native > * { flex:1; min-height:0 }
/* Keep a pasted payload from turning one tool result into a full-screen wall. */
.ms-doc-chat-native pre {
  max-height:12rem; overflow:auto; padding:8px 10px; border-radius:8px;
  font-size:11px; line-height:1.6; white-space:pre-wrap; word-break:break-word;
}
.ms-doc-chat-native code { overflow-wrap:anywhere }
.ms-doc-chat-note { margin:0; padding:12px; color:var(--dsw-alias-label-secondary); font-size:13px }
.ms-doc-chip { display:flex; align-items:center; gap:4px; margin:0 8px 4px }
.ms-doc-chip button:first-child { flex:1; justify-content:start; overflow:hidden; text-align:left; text-overflow:ellipsis }
.ms-doc-actions { display:flex; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px; border-bottom:1px solid var(--ms-line) }
.ms-doc-actions { background:var(--ms-brand-wash); justify-content:flex-end }
.ms-doc-actions span { margin-right:auto }
.ms-doc .ms-doc-actions button.ms-doc-accept,.ms-doc .ms-doc-dialog button.ms-doc-accept { background:var(--ms-brand); color:var(--ms-on-brand); border-color:transparent }

/* --- Paper side: a desk under a page ------------------------------------ */
.ms-doc-side {
  flex:1;
  background:
    radial-gradient(90% 60% at 50% 0%, color-mix(in srgb, var(--ms-brand) 5%, transparent), transparent 70%),
    color-mix(in srgb, var(--dsw-alias-label-primary) 4%, var(--ms-panel));
}
.ms-doc-paper-pane { flex:1; display:flex; flex-direction:column; min-height:0 }
.ms-doc-split {
  width:7px; cursor:col-resize; touch-action:none; background:transparent; position:relative;
}
.ms-doc-split::before {
  content:''; position:absolute; inset:0 3px; border-radius:999px;
  background:color-mix(in srgb, var(--ms-line) 90%, transparent); transition:background-color 130ms ease;
}
.ms-doc-split:hover::before,.ms-doc-split:focus-visible::before { background:color-mix(in srgb, var(--ms-brand) 45%, transparent) }
.ms-doc-split:focus-visible { outline:none }

/* --- Reading face: the exported page in a frame ------------------------- */
.ms-doc-reader {
  flex:1; min-height:0; display:flex; justify-content:center; overflow:hidden;
  background:
    radial-gradient(100% 70% at 50% 0%, color-mix(in srgb, var(--ms-brand) 7%, transparent), transparent 72%),
    color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--ms-panel));
  padding:clamp(10px, 2.4cqw, 26px);
}
.ms-doc-reader-frame {
  width:min(100%, 900px); height:100%; border:1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
  border-radius:12px; background:var(--dsw-alias-bg-base);
  box-shadow:0 1px 2px rgb(16 24 40 / 8%), 0 22px 48px -30px rgb(16 24 40 / 45%);
}
.ms-doc-reader[data-reader="error"] {
  align-items:center; color:var(--dsw-alias-label-secondary); font-size:13px;
}
.ms-doc-reader[data-reader="loading"] { align-items:stretch }
.ms-doc-reader-skeleton {
  width:min(100%, 900px); margin:0 auto; padding:34px clamp(24px, 6cqw, 64px);
  display:flex; flex-direction:column; gap:14px; border-radius:12px;
  background:var(--dsw-alias-bg-base);
  box-shadow:0 22px 48px -30px rgb(16 24 40 / 45%);
}
.ms-doc-reader-skeleton span {
  height:11px; border-radius:999px;
  background:linear-gradient(90deg,
    color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent) 25%,
    color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent) 37%,
    color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent) 63%);
  background-size:400% 100%; animation:ms-doc-skeleton 1.4s ease infinite;
}
.ms-doc-reader-skeleton span:first-child { height:26px; width:58%; margin-bottom:10px }
.ms-doc-reader-skeleton span:nth-child(2) { width:96% }
.ms-doc-reader-skeleton span:nth-child(3) { width:88% }
.ms-doc-reader-skeleton span:nth-child(4) { width:92% }
.ms-doc-reader-skeleton span:nth-child(5) { width:46% }
@keyframes ms-doc-skeleton { 0% { background-position:100% 0 } 100% { background-position:0 0 } }

/* --- Source and history -------------------------------------------------- */
.ms-doc-preview,.ms-doc-source,.ms-doc-reading {
  margin:0; overflow:auto; padding:14px 20px; white-space:pre-wrap; overflow-wrap:anywhere;
}
.ms-doc-preview { max-height:38%; background:var(--dsw-alias-bg-base); border-bottom:2px solid var(--ms-accent) }
.ms-doc-preview del { color:var(--ms-rose) }
.ms-doc-preview ins { color:var(--ms-accent) }
.ms-doc-preview p { margin:5px 0 }
.ms-doc-source {
  flex:1; font:12.5px/1.75 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--dsw-alias-bg-base));
  color:var(--dsw-alias-label-secondary); tab-size:2;
}
.ms-doc .ms-doc-reading {
  max-height:45vh; padding:clamp(20px, 4cqw, 40px) clamp(18px, 5cqw, 44px);
  background:var(--dsw-alias-bg-base); white-space:normal; font-size:14.5px; line-height:1.85;
  color:var(--dsw-alias-label-primary);
}
.ms-doc .ms-doc-reading > :first-child { margin-top:0 }
.ms-doc .ms-doc-reading :is(h1,h2,h3,h4) { line-height:1.4; font-weight:650; margin:1.5em 0 .6em }
.ms-doc .ms-doc-reading h1 { font-size:1.6em }
.ms-doc .ms-doc-reading h2 { font-size:1.3em; padding-bottom:.3em; border-bottom:1px solid var(--ms-line) }
.ms-doc .ms-doc-reading p { margin:0 0 1em }
.ms-doc .ms-doc-reading blockquote {
  margin:1.2em 0; padding:.6em 1em; border-left:3px solid color-mix(in srgb, var(--ms-brand) 50%, transparent);
  background:var(--ms-brand-wash); color:var(--dsw-alias-label-secondary);
}
.ms-doc .ms-doc-reading :is(ul,ol) { padding-inline-start:1.5em; margin:0 0 1em }
.ms-doc .ms-doc-reading :is(th,td) { border:1px solid var(--ms-line); padding:.45em .7em }
.ms-doc .ms-doc-reading table { width:100%; border-collapse:collapse; margin:1.2em 0 }
.ms-doc .ms-doc-reading img { display:block; max-width:100%; height:auto; margin:1.4em auto; border-radius:8px }
.ms-doc .ms-doc-reading figcaption { text-align:center; font-size:.88em; color:var(--dsw-alias-label-tertiary); margin-top:.5em }

/* --- Version dialog ------------------------------------------------------ */
.ms-doc-dialog {
  width:min(760px,calc(100vw - 32px)); max-height:85vh; border-radius:16px; border:1px solid var(--ms-line);
  color:inherit; background:var(--dsw-alias-bg-base); box-shadow:var(--ms-shadow-2); padding:16px;
}
.ms-doc-dialog::backdrop { background:#17152466 }
.ms-doc-versions { display:flex; gap:6px; overflow:auto; padding:10px 0 }
.ms-doc-versions button { flex:none; text-align:left }
.ms-doc-versions button[aria-pressed=true] { border-color:var(--ms-brand) }

@container writing (max-width:1099px) {
  .ms-doc-chat { flex-basis:320px }
  .ms-doc-split { display:none }
  .ms-doc-head-tools { gap:4px }
}
@container writing (max-width:860px) {
  .ms-doc-back-label,.ms-doc .ms-doc-status,.ms-doc .ms-doc-open-label { display:none }
}
@container writing (max-width:719px) {
  .ms-doc-body { flex-direction:column-reverse; overflow:auto }
  .ms-doc-side { flex:1 0 300px }
  .ms-doc-chat { flex:0 0 40%; min-height:220px; border-top:1px solid var(--ms-line-strong) }
  .ms-doc-head { gap:4px; font-size:12px; padding:6px 8px }
  .ms-doc .ms-doc-head .ms-doc-switch { display:inline-flex }
  .ms-doc-reader { padding:8px }
}
`;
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
			commerce: false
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
		const DOC_VIEW_KEY = `${STUDIO_VIEW_KEY}:doc`;
		function docView(value) {
			const { split, zoom } = isRecord$1(value) ? value : {};
			return {
				split: typeof split === "number" && split >= 28 && split <= 46 ? split : 36,
				zoom: typeof zoom === "number" && zoom >= 80 && zoom <= 150 ? zoom : 100
			};
		}
		function readDocView() {
			try {
				return docView(JSON.parse(studioStorage().getItem(DOC_VIEW_KEY) ?? "{}"));
			} catch {
				return docView({});
			}
		}
		function writeDocView(view) {
			try {
				studioStorage().setItem(DOC_VIEW_KEY, JSON.stringify(docView(view)));
			} catch {}
		}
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
			if (domain === "office") return {
				space: {
					domain,
					channel: "doc",
					page: "create"
				},
				openDomains: [domain],
				openChannels: ["doc"],
				lastPage: { doc: "create" },
				canvasOpen: false
			};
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
			if (space.domain === "office" && space.channel === void 0) return closedLanding("office");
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
				if (domain.id === "office" && stage.startsWith("stageOffice") && page === void 0) return { domain: "office" };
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
			for (const channel of [
				"wx",
				"xhs",
				"doc"
			]) {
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
			return value === "xhs" || value === "wx" || value === "doc";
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
		//#region src/shell/doc-canvas.tsx
		function download({ filename, html }) {
			const link = document.createElement("a");
			link.download = filename;
			link.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 3e4);
		}
		function DocCanvas(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Workspace, { ...props }, props.work.id);
		}
		/** The words of one body, for a review preview that shows text rather than markup. */
		function plainTextOf(body) {
			if (body.kind === "html") return body.html;
			return leaves(body).map(leafText).join(" ");
		}
		/**
		* Whether a document holds nothing a reader would miss — the test for
		* "write, don't append". A picture counts as content even with an empty
		* caption, and so does a kept fragment: replacing the body would drop both.
		*/
		function isBlank(doc) {
			return doc.blocks.every((block) => block.kind !== "image" && block.kind !== "html" && leaves(block).every((leaf) => leafText(leaf).trim().length === 0));
		}
		/** The words of one block, trimmed, for comparing an answer with what is stored. */
		function textOf(body) {
			if (body.kind === "html") return String(body.html ?? "").trim();
			return leaves(body).map((leaf) => leafText(leaf).trim()).join("|");
		}
		/**
		* Whether these bodies already sit in the document.
		*
		* This is what stops a reopened document from writing the same answer again: a
		* conversation is read whole, so yesterday's reply is always in the window.
		* @param doc - the stored document.
		* @param bodies - the blocks the answer would write.
		* @param replace - compare the whole body when it would be replaced, else its tail.
		*/
		function alreadyLanded(doc, bodies, replace) {
			if (bodies.length === 0 || doc.blocks.length < bodies.length) return false;
			if (replace && doc.blocks.length !== bodies.length) return false;
			return doc.blocks.slice(-bodies.length).every((block, index) => block.kind === bodies[index].kind && textOf(block) === textOf(bodies[index]));
		}
		function Workspace({ api, work, onBack, onWork, zh, autoFocus, beforeLeave, renderChat }) {
			const t = (cn, en) => zh ? cn : en;
			const id = work.id;
			const [, redraw] = (0, react.useReducer)((n) => n + 1, 0);
			const [draft, setDraft] = (0, react.useState)();
			const [attempt, retry] = (0, react.useReducer)((n) => n + 1, 0);
			const [notice, setNotice] = (0, react.useState)("");
			const [view, setView] = (0, react.useState)(readDocView);
			const [pane, setPane] = (0, react.useState)("edit");
			const [title, setTitle] = (0, react.useState)();
			const [versions, setVersions] = (0, react.useState)([]);
			const [snapshot, setSnapshot] = (0, react.useState)();
			const [busy, setBusy] = (0, react.useState)(false);
			const [ranges, setRanges] = (0, react.useState)([]);
			const [images, setImages] = (0, react.useState)([]);
			const [patch, setPatch] = (0, react.useState)();
			const [context, setContext] = (0, react.useState)();
			const [expired, setExpired] = (0, react.useState)(false);
			const [undoAt, setUndoAt] = (0, react.useState)();
			/**
			* An answer the document did not take automatically, with the reason.
			* `take` is present when the words can still be written, which is what makes
			* the banner a one-click path instead of lost text.
			*/
			const [pending, setPending] = (0, react.useState)();
			const paper = (0, react.useRef)(null);
			/** Turns whose selection context is sitting in the composer, keyed by request id. */
			const turns = (0, react.useRef)(/* @__PURE__ */ new Map());
			const history = (0, react.useRef)(null);
			const lock = (0, react.useRef)(false);
			/** The live draft, so a subscription callback never reads a stale render. */
			const live = (0, react.useRef)();
			const proposed = (0, react.useMemo)(() => {
				if (patch?.proposal.kind !== "document") return;
				try {
					return parseHtml(patch.proposal.html);
				} catch {
					return [];
				}
			}, [patch]);
			(0, react.useEffect)(() => {
				if (!undoAt) return;
				const timer = setTimeout(() => setUndoAt(void 0), 5e3);
				return () => clearTimeout(timer);
			}, [undoAt]);
			const fail = (0, react.useCallback)((error) => {
				const reason = error instanceof Error ? error.message : String(error);
				setNotice(reason.includes("stale") ? zh ? "原文已变化，请重新核对" : "The original has changed" : reason.includes("too-large") ? zh ? "超出大小限制，请拆分文档或压缩图片" : "Too large. Split the document or compress images." : reason.includes("missing") ? zh ? "文档或段落已删除" : "Document or paragraph missing" : reason.includes("invalid") ? zh ? "内容无效，请重新检查" : "Invalid content" : zh ? "操作失败，请重试" : "Operation failed. Please retry.");
			}, [zh]);
			(0, react.useEffect)(() => {
				let alive = true;
				setNotice("");
				api.readDoc(id).then((doc) => {
					if (alive) setDraft(new DocDraft(doc, api, redraw));
				}, (err) => {
					if (alive) fail(err);
				});
				return () => {
					alive = false;
				};
			}, [
				api,
				id,
				attempt,
				fail
			]);
			live.current = draft;
			(0, react.useEffect)(() => {
				writeDocView(view);
			}, [view]);
			(0, react.useEffect)(() => {
				if (draft === void 0) return;
				let alive = true;
				const refresh = async () => {
					if (draft.dirty || lock.current) return;
					const latest = await api.readDoc(id);
					if (alive && !draft.dirty && !lock.current && latest.revision > draft.saved.revision) {
						draft.undo.length = draft.redo.length = 0;
						draft.reset(latest);
					}
				};
				const focus = () => {
					refresh().catch(fail);
				};
				const protect = (event) => {
					if (draft.dirty || lock.current) {
						event.preventDefault();
						event.returnValue = true;
					}
				};
				window.addEventListener("focus", focus);
				window.addEventListener("beforeunload", protect);
				return () => {
					alive = false;
					window.removeEventListener("focus", focus);
					window.removeEventListener("beforeunload", protect);
					if (draft.dirty) draft.flush().catch(() => {});
				};
			}, [
				api,
				draft,
				fail,
				id
			]);
			const flush = (0, react.useCallback)(async () => {
				const current = live.current;
				if (current === void 0) throw new Error("missing");
				paper.current?.flush();
				return current.flush();
			}, []);
			/**
			* A write arrives in the native conversation, not in a request this component
			* issued: the model answers, and its answer — a `提出文档编辑` call, a fenced
			* fallback, or plain prose — lands in the session window.
			*
			* A tool call is unambiguous: the model was asked to write and said what to
			* write, so its result is committed to the body and the version history plus a
			* one-click undo is the safety net rather than a review step.
			*
			* Prose is ambiguous, because a question and a draft read the same. It is
			* written on its own only where nothing can be overwritten — the first draft
			* into an empty document — and offered as one click everywhere else. Anything
			* that cannot be located safely (a local rewrite with no anchor in this window,
			* a proposal the document has moved past, a full rewrite offered for one
			* passage) becomes a card instead of a write.
			*
			* The subscription is created once per session and reads everything else
			* through refs, so it can never resubscribe on its own output.
			*/
			const seenWrites = (0, react.useRef)(/* @__PURE__ */ new Set());
			/** Re-run the scan when the document stops being dirty, so a held-back answer lands. */
			const scanWrites = (0, react.useRef)(() => {});
			(0, react.useEffect)(() => {
				const port = api.mirror;
				const sessionId = work.sessionId;
				if (!port || !sessionId) return;
				let alive = true;
				/**
				* Put a write in front of the reader as a card, for the cases where writing
				* it silently would be wrong.
				*
				* A local rewrite is applicable only when this window opened the selection
				* it names: without that anchor there is no passage to replace. A stale
				* whole-document proposal is shown against the revision it was written for,
				* so the canvas marks it expired and offers only the copy action — the text
				* is not lost, and nobody's newer words are replaced.
				*/
				const review = async (proposal, current) => {
					const known = turns.current.get(proposal.requestId);
					if (known !== void 0) {
						setPatch({
							turn: known,
							proposal,
							opId: docId()
						});
						setExpired(false);
						return;
					}
					if (proposal.kind !== "document" || !work.sessionId) {
						setNotice(t("这条局部改动没有对应的选区，请选中文字后再说一次。", "That rewrite has no selection to land on. Select the text and ask again."));
						return;
					}
					const outdated = proposal.baseDocRevision !== current.revision;
					const turn = {
						workId: id,
						sessionId: work.sessionId,
						requestId: proposal.requestId,
						scope: {
							mode: "document",
							epoch: current.epoch,
							baseDocRevision: outdated ? proposal.baseDocRevision : current.revision
						}
					};
					if (!outdated) try {
						await api.prepareDocTurn(turn);
					} catch {
						setNotice(t("这条建议已经过期，请重新提问。", "That suggestion has expired. Please ask again."));
						return;
					}
					if (!alive) return;
					turns.current.set(turn.requestId, turn);
					setPatch({
						turn,
						proposal,
						opId: docId()
					});
					setExpired(outdated);
				};
				/** Commit bodies and re-point the draft at the new revision. */
				const commit = (result) => {
					if (result.status === "stale") {
						setNotice(t("正文已改动，这条回答没有写入。", "The document changed, so this answer was not written."));
						return false;
					}
					if (result.status !== "accepted" && result.status !== "unchanged") {
						setNotice(t("回答未能写入正文。", "The answer could not be written into the document."));
						return false;
					}
					const next = committed(result);
					const liveDraft = live.current;
					if (liveDraft === void 0) return true;
					liveDraft.remember(next);
					liveDraft.reset(next);
					if (result.status === "accepted") {
						setUndoAt(next.revision);
						setNotice(t("已写入正文", "Written into the document"));
					}
					return true;
				};
				/**
				* Offer an answer the document did not take on its own.
				*
				* The words are not lost: the banner keeps them and offers both writing them
				* in and copying them out, so the reader decides instead of the heuristic.
				*/
				const offerAnswer = (text, opId, note) => {
					setPending({
						text,
						note,
						take: () => {
							const liveDraft = live.current;
							if (liveDraft === void 0) return;
							const bodies = markdownToBodies(text);
							if (bodies.length === 0) return;
							(async () => {
								const saved = await liveDraft.flush();
								if (commit(await api.writeDocBodies(id, opId, saved.revision, bodies, isBlank(saved)))) setPending(void 0);
							})().catch(fail);
						}
					});
				};
				/** Apply a local rewrite this window anchored itself. */
				const applyRanges = async (proposal, current) => {
					const opId = `rng_${proposal.requestId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120)}`;
					const result = await api.applyDocPatch(id, opId, proposal.requestId, proposal);
					if (result.status === "accepted" || result.status === "unchanged") {
						commit(result);
						return;
					}
					await review(proposal, current);
				};
				const write = async (found, opId, current) => {
					if (found.kind === "proposal") {
						if (found.proposal.kind === "ranges") {
							if (turns.current.has(found.proposal.requestId)) await applyRanges(found.proposal, current);
							else await review(found.proposal, current);
							return;
						}
						const bodies = parseHtml(found.proposal.html);
						if (bodies.length === 0 || alreadyLanded(current, bodies, true)) return;
						if (found.proposal.baseDocRevision !== current.revision) {
							await review(found.proposal, current);
							return;
						}
						if (current.blocks.some((block) => block.kind === "image")) {
							await review(found.proposal, current);
							return;
						}
						commit(await api.writeDocBodies(id, opId, current.revision, bodies, true));
						return;
					}
					const bodies = markdownToBodies(found.text);
					if (bodies.length === 0) return;
					if (alreadyLanded(current, bodies, isBlank(current))) return;
					if (!isBlank(current)) {
						offerAnswer(found.text, opId, t("这条回答留在对话里。要写进正文就点「写入正文」。", "This answer stayed in the chat. Use “Write into the document” to keep it."));
						return;
					}
					commit(await api.writeDocBodies(id, opId, current.revision, bodies, true));
				};
				const read = () => {
					const current = live.current;
					if (!alive || lock.current || current === void 0) return;
					const entries = port.window(sessionId)?.entries ?? [];
					const found = latestWrite(entries, sessionId);
					if (found === void 0 || seenWrites.current.has(found.key)) return;
					if (current.dirty) return;
					seenWrites.current.add(found.key);
					const turnScope = lastTurnScope(entries, sessionId);
					if (turnScope === "ask") return;
					const opId = `ans_${found.key.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120)}`;
					if (turnScope === "ranges" && found.kind === "answer") {
						offerAnswer(found.text, opId, t("这条回答没有指明要改哪一段。可以放进正文，或选中文字再说一次。", "That answer did not name a passage. Keep it in the document, or select the text and ask again."));
						return;
					}
					if (turnScope === "ranges" && found.kind === "proposal" && found.proposal.kind === "document") {
						review(found.proposal, current.current).catch(fail);
						return;
					}
					write(found, opId, current.current).catch(fail);
				};
				const stop = port.subscribe(sessionId, read);
				scanWrites.current = read;
				read();
				return () => {
					alive = false;
					stop();
					scanWrites.current = () => {};
				};
			}, [
				api,
				fail,
				id,
				t,
				work.sessionId
			]);
			/**
			* An answer that arrived while the user was typing was held back, not dropped:
			* once the document stops being dirty it is written. The same scan runs when
			* the draft first loads, so a turn that closed before the page finished
			* opening is not missed. The write is keyed by the turn, so nothing that
			* already landed is written again.
			*/
			const dirty = draft?.dirty === true;
			(0, react.useEffect)(() => {
				if (draft === void 0 || dirty) return;
				const timer = setTimeout(() => {
					scanWrites.current();
				}, 0);
				return () => clearTimeout(timer);
			}, [dirty, draft]);
			(0, react.useEffect)(() => {
				if (!beforeLeave || !draft) return;
				beforeLeave.current = async () => {
					if (lock.current) return false;
					try {
						await flush();
						return !draft.dirty && !lock.current;
					} catch (error) {
						fail(error);
						return false;
					}
				};
				return () => {
					beforeLeave.current = void 0;
				};
			}, [
				beforeLeave,
				draft,
				flush,
				fail
			]);
			if (!draft) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				role: "status",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						onClick: onBack,
						children: ["← ", t("作品表", "Works")]
					}),
					" ",
					notice || t("正在打开…", "Opening…"),
					notice && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						onClick: retry,
						children: t("重试", "Retry")
					})
				]
			});
			const doc = draft.current;
			const clear = () => {
				setRanges([]);
				setImages([]);
			};
			const discard = () => {
				const requestId = patch?.turn.requestId;
				if (requestId) api.cancelDocTurn(id, requestId).catch(() => void 0);
				setPatch(void 0);
				setExpired(false);
			};
			const run = async (task) => {
				if (lock.current) return;
				lock.current = true;
				setBusy(true);
				setNotice("");
				try {
					await task(await flush());
				} catch (error) {
					fail(error);
				} finally {
					lock.current = false;
					setBusy(false);
				}
			};
			const restore = (action) => run(async (current) => {
				const stack = action === "undo" ? draft.undo : draft.redo;
				const n = action === "history" ? snapshot?.revision : stack.at(-1);
				if (!n || action === "history" && !window.confirm(t(`将 v${n} 恢复为新版本？`, `Restore v${n} as a new version?`))) return;
				const next = committed(await api.restoreDocVersion(id, n, current.revision, docId()));
				if (action === "history") draft.remember(next);
				else {
					stack.pop();
					(action === "undo" ? draft.redo : draft.undo).push(current.revision);
				}
				discard();
				clear();
				draft.reset(next);
				history.current?.close();
			});
			/**
			* Put the current selection in front of the model, in the composer the user
			* sends from. The conversation itself stays the native one: this only adds
			* message context, never a parallel request.
			*/
			const publish = async (next) => {
				const chat = chatFor(id);
				if (!work.sessionId) {
					setNotice(t("这篇文档还没有绑定会话", "This document has no linked conversation"));
					return;
				}
				try {
					const saved = await flush();
					validateSelection(saved, {
						id: docId(),
						workId: id,
						epoch: saved.epoch,
						revisionSnapshot: saved.revision,
						ranges: next.ranges,
						images: next.images,
						createdAt: (/* @__PURE__ */ new Date()).toISOString()
					});
					const turn = selectionTurn(saved, id, work.sessionId, next.ranges, next.images);
					await api.prepareDocTurn(turn);
					turns.current.set(turn.requestId, turn);
					const text = selectionContext(turn, saved);
					if (!(context ? chat.replace(context.text, text) : false) && !chat.append(text)) throw Error("no-chat");
					setContext({
						turn,
						text
					});
					if (next.images.length) await attachImages(chat, next.images);
					setNotice("");
					chat.focus();
				} catch (error) {
					fail(error);
				}
			};
			/**
			* A picture the user pointed at is a real attachment, not just a number: the
			* model sees the same pixels the composer would send from anywhere else.
			*/
			const attachImages = async (chat, pictures) => {
				const files = [];
				for (const picture of pictures) {
					const data = await api.getDocThumbnail(id, picture.assetId).catch(() => "");
					const match = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(data);
					if (!match) continue;
					const bytes = Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0));
					files.push(new File([bytes], `image-${picture.ordinal}.${match[1] === "image/png" ? "png" : match[1].split("/")[1]}`, { type: match[1] }));
				}
				if (files.length) chat.attach(files);
			};
			const removeRef = async (key) => {
				const next = {
					ranges: ranges.filter((item) => item.rangeId !== key),
					images: images.filter((item) => item.refId !== key)
				};
				setRanges(next.ranges);
				setImages(next.images);
				if (!next.ranges.length && !next.images.length) {
					if (context && chatFor(id).replace(context.text, "")) setContext(void 0);
					setNotice(t("已移除最后一项，范围回到全文", "Scope reset to the entire document"));
					return;
				}
				await publish(next);
			};
			const append = async (added, pictures) => {
				const combined = [...ranges, ...added];
				if (added.some((a) => ranges.some((b) => a.leafId === b.leafId && a.start < b.end && b.start < a.end)) || pictures.some((a) => images.some((b) => a.blockId === b.blockId))) {
					setNotice(t("已引用或选区重叠，请重新选择", "Duplicate or overlapping reference"));
					return;
				}
				if (combined.length > 12 || combined.reduce((sum, a) => sum + a.quote.length, 0) > 4e3 || images.length + pictures.length > 4) {
					setNotice(t("最多 12 处、4000 字符、4 张图，请缩小范围", "Limit: 12 ranges, 4000 characters and 4 images"));
					return;
				}
				try {
					const captured = draft.current;
					const saved = await flush();
					const revision = (blockId) => {
						const before = captured.blocks.find((b) => b.id === blockId);
						const after = saved.blocks.find((b) => b.id === blockId);
						if (!before || !after || captured.epoch !== saved.epoch || JSON.stringify(validateBody(before)) !== JSON.stringify(validateBody(after))) throw Error("stale");
						return after.revision;
					};
					const attached = added.map((a) => ({
						...a,
						baseRevision: revision(a.blockId)
					}));
					const attachedImages = pictures.map((a) => ({
						...a,
						baseRevision: revision(a.blockId)
					}));
					await publish({
						ranges: [...ranges, ...attached],
						images: [...images, ...attachedImages]
					});
					setRanges((list) => [...list, ...attached]);
					setImages((list) => [...list, ...attachedImages]);
				} catch (error) {
					fail(error);
				}
			};
			const scope = patch?.turn.scope;
			const refs = scope && scope.mode !== "document" ? scope.selection : void 0;
			const stale = expired || (scope?.mode === "document" ? scope.epoch !== doc.epoch || scope.baseDocRevision !== doc.revision || draft.dirty : refs && (refs.epoch !== doc.epoch || [...refs.ranges, ...refs.images].some((a) => doc.blocks.find((b) => b.id === a.blockId)?.revision !== a.baseRevision)));
			const adopt = (candidate) => run(async (current) => {
				const { opId, proposal, turn } = candidate;
				if (turn.scope.mode === "ranges") try {
					validateSelection(current, turn.scope.selection);
				} catch (error) {
					setExpired(true);
					throw error;
				}
				const full = proposal.kind === "document";
				const removed = doc.blocks.flatMap((b, i) => b.kind === "image" ? [`#${i + 1} ${b.alt}`] : []);
				const warning = removed.length ? t("将移除以下图片：", "Images to be removed: ") + removed.join("、") : "";
				if (full && !window.confirm(t("替换全文并保留旧版？", "Replace the entire document and keep the previous version?") + "\n" + warning)) return;
				if (!full && proposal.edits.some((edit) => !edit.replacementText) && !window.confirm(t("建议中包含删除，确认采用？", "This proposal deletes text. Apply?"))) return;
				const result = full ? await api.adoptDoc(id, opId, proposal.requestId, proposal) : await api.applyDocPatch(id, opId, proposal.requestId, proposal);
				if (result.status === "stale" || result.status === "missing") setExpired(true);
				const next = committed(result);
				draft.remember(next);
				draft.reset(next);
				clear();
				discard();
				if (result.status === "accepted" && draft.undo.length) setUndoAt(next.revision);
			});
			const resize = (split) => setView({
				...view,
				split: Math.max(28, Math.min(46, Math.round(split)))
			});
			const saveCopy = async () => {
				const html = await documentHtml(api, doc, work.title);
				download({
					filename: `${work.title}.html`,
					html
				});
				if (doc.blocks.some((block) => block.kind === "image") && !html.includes("data:image/")) setNotice(t("副本中有图片不可用", "Some images were unavailable in the copy"));
			};
			/**
			* The same page a reader gets, opened the way an editor does it. The pane
			* switch below shows it in place; this hands it to the browser.
			*/
			const openBrowser = async () => {
				try {
					openDocument(await documentHtml(api, doc, work.title));
				} catch {
					setNotice(t("当前内容超限或无效，无法在浏览器打开", "This document is too large or invalid to open"));
				}
			};
			const loadVersions = async (cursor) => {
				const page = await api.listDocVersions(id, cursor);
				setVersions(cursor ? versions.concat(page) : page);
				if (!cursor) {
					setSnapshot(draft.saved);
					history.current?.showModal();
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "ms-doc",
				"data-pane": pane,
				style: { "--doc-split": `${view.split}%` },
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: docStyles }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ms-doc-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ms-doc-head-main",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									className: "ms-doc-back",
									disabled: busy,
									onClick: () => void run(async () => onBack()),
									title: t("返回作品表", "Back to works"),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "←"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "ms-doc-back-label",
										children: t("作品表", "Works")
									})]
								}),
								title === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "ms-doc-title",
									title: work.title,
									onClick: () => setTitle(work.title),
									children: work.title
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									className: "ms-doc-title-input",
									autoFocus: true,
									"aria-label": t("标题", "Title"),
									value: title,
									onChange: (e) => setTitle(e.target.value),
									onKeyDown: (e) => {
										if (e.nativeEvent.isComposing) return;
										if (e.key === "Escape") setTitle(void 0);
										if (e.key === "Enter") e.currentTarget.blur();
									},
									onBlur: () => {
										if (title.trim() && title.trim() !== work.title) api.renameWork(id, title.trim()).then(onWork, fail);
										setTitle(void 0);
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "ms-doc-format",
									children: "HTML"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "ms-doc-status",
									role: "status",
									"data-dirty": draft.dirty ? "true" : "false",
									children: draft.error ? t("未保存", "Unsaved") : draft.dirty ? t("正在保存…", "Saving…") : t("已保存", "Saved")
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ms-doc-head-tools",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "ms-doc-views",
									role: "tablist",
									"aria-label": t("视图", "View"),
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											role: "tab",
											"aria-selected": pane === "edit",
											onClick: () => setPane("edit"),
											children: t("编辑", "Edit")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											role: "tab",
											"aria-selected": pane === "read",
											onClick: () => setPane("read"),
											children: t("阅读", "Read")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											role: "tab",
											"aria-selected": pane === "source",
											onClick: () => setPane("source"),
											children: t("源码", "Source")
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									className: "ms-doc-open",
									disabled: busy,
									onClick: () => void openBrowser(),
									title: t("在浏览器中打开这一页", "Open this page in a browser"),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "↗"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "ms-doc-open-label",
										children: t("在浏览器打开", "Open in browser")
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									className: "ms-doc-history",
									disabled: busy,
									onClick: () => void run(() => loadVersions()),
									title: t("版本历史", "Version history"),
									children: ["v", doc.revision]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
									className: "ms-doc-zoom",
									"aria-label": t("缩放", "Zoom"),
									value: view.zoom,
									onChange: (e) => setView({
										...view,
										zoom: Number(e.target.value)
									}),
									children: [
										80,
										90,
										100,
										110,
										125,
										150
									].map((n) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
										value: n,
										children: [n, "%"]
									}, n))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "ms-doc-export",
									disabled: busy,
									onClick: () => void run(async (current) => download(await api.exportDoc(id, current.revision))),
									children: t("导出", "Export")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "ms-doc-switch",
									onClick: () => chatFor(id).focus(),
									children: t("对话", "Chat")
								})
							]
						})]
					}),
					draft.error && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ms-doc-note ms-doc-error",
						role: "alert",
						children: [
							draft.error === "stale" ? t("原文已变化，请先下载副本", "Conflict. Download your copy first.") : t("保存失败", "Save failed"),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								onClick: () => void run(async () => {}),
								children: t("重试", "Retry")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								onClick: () => void saveCopy().catch(fail),
								children: t("下载副本", "Download copy")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								onClick: () => {
									if (window.confirm(t("舍弃未保存的改动并重新加载？", "Discard local changes and reload?"))) api.readDoc(id).then((latest) => {
										draft.undo.length = draft.redo.length = 0;
										draft.reset(latest);
										clear();
										discard();
									}, fail);
								},
								children: t("重新加载", "Reload")
							})
						]
					}),
					notice && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ms-doc-note",
						role: "status",
						children: [notice, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							"aria-label": t("关闭", "Dismiss"),
							onClick: () => setNotice(""),
							children: "×"
						})]
					}),
					pending !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ms-doc-note",
						role: "status",
						"data-pending": "",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: pending.note }),
							pending.take !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								className: "ms-doc-accept",
								onClick: pending.take,
								children: t("写入正文", "Write into the document")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								onClick: () => {
									navigator.clipboard?.writeText(pending.text).catch(fail);
								},
								children: t("复制", "Copy")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								"aria-label": t("关闭", "Dismiss"),
								onClick: () => setPending(void 0),
								children: "×"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
								className: "ms-doc-source",
								"data-pending-text": "",
								children: pending.text
							})
						]
					}),
					undoAt === doc.revision && !draft.dirty && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ms-doc-note",
						role: "status",
						children: [
							t("已写入正文", "Written into the document"),
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								onClick: () => void restore("undo"),
								children: t("撤销", "Undo")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ms-doc-body",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "ms-doc-chat",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "ms-doc-chat-head",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "ms-doc-chat-title",
											children: t("对话", "Chat")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "ms-doc-chat-hint",
											children: t("选中正文后可引用", "Select text to quote it")
										})]
									}),
									renderChat ? renderChat({
										workId: id,
										sessionId: work.sessionId ?? "",
										zh
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "ms-doc-chat-note",
										children: t("当前宿主没有会话界面，仍可手写、保存和导出。", "Chat is unavailable. Editing and export still work.")
									}),
									(ranges.length > 0 || images.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "ms-doc-actions",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t(`已附 ${ranges.length + images.length} 处引用给这条消息`, `${ranges.length + images.length} references attached to this message`) }),
											ranges.map((item, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "ms-doc-chip",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													onClick: () => {
														setPane("edit");
														requestAnimationFrame(() => paper.current?.reveal(item.rangeId));
													},
													children: [
														index + 1,
														" · ",
														Array.from(item.quote).slice(0, 60).join("")
													]
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													"aria-label": t("移除引用", "Remove reference"),
													onClick: () => void removeRef(item.rangeId),
													children: "×"
												})]
											}, item.rangeId)),
											images.map((image) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "ms-doc-chip",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													onClick: () => {
														setPane("edit");
														requestAnimationFrame(() => paper.current?.reveal(image.refId));
													},
													children: t(`图 ${image.ordinal} · 只读`, `Image ${image.ordinal} · read only`)
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													"aria-label": t("移除引用", "Remove reference"),
													onClick: () => void removeRef(image.refId),
													children: "×"
												})]
											}, image.refId))
										]
									}),
									patch && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "ms-doc-actions",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: stale ? t("原文已变化", "Original changed") : t("建议待确认", "Review suggestion") }),
											stale && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												onClick: () => {
													const value = patch.proposal.kind === "document" ? patch.proposal.html : patch.proposal.edits.map((e) => e.replacementText).join("\n");
													navigator.clipboard?.writeText(value).catch(fail);
												},
												children: t("复制建议", "Copy")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												disabled: busy,
												onClick: discard,
												children: t("放弃", "Discard")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												disabled: busy || !!stale || proposed?.length === 0,
												className: "ms-doc-accept",
												onClick: () => void adopt(patch),
												children: t("采用", "Apply")
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								role: "separator",
								tabIndex: 0,
								"aria-orientation": "vertical",
								"aria-valuenow": view.split,
								"aria-valuemin": 28,
								"aria-valuemax": 46,
								className: "ms-doc-split",
								"aria-label": t("调整对话宽度", "Resize chat"),
								onDoubleClick: () => resize(36),
								onPointerDown: (e) => e.currentTarget.setPointerCapture(e.pointerId),
								onPointerMove: (e) => {
									if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
									const box = e.currentTarget.parentElement.getBoundingClientRect();
									resize(100 * (e.clientX - box.left) / box.width);
								},
								onKeyDown: (e) => {
									if (e.key === "ArrowLeft") resize(view.split - 1);
									if (e.key === "ArrowRight") resize(view.split + 1);
									if (e.key === "Enter") resize(36);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "ms-doc-side",
								children: [
									patch && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("aside", {
										className: "ms-doc-preview",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("建议 · 尚未写入", "Suggestion · Not applied") }), patch.proposal.kind === "document" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: proposed?.length ? proposed.map(plainTextOf).join("\n") : t("建议内容无效", "Invalid proposal") }) : patch.proposal.edits.map((edit) => {
											const a = refs?.ranges.find((r) => r.rangeId === edit.rangeId);
											return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", { children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													onClick: () => paper.current?.reveal(edit.rangeId),
													children: [
														"#",
														doc.blocks.findIndex((b) => b.id === a?.blockId) + 1,
														" · v",
														edit.baseRevision
													]
												}),
												" ",
												t("原文", "Original"),
												" ",
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("del", { children: a?.quote }),
												" → ",
												t("建议", "Proposed"),
												" ",
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ins", { children: edit.replacementText || t("删除", "Delete") })
											] }, edit.rangeId);
										})]
									}),
									pane === "source" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Source, {
										doc,
										title: work.title,
										zh
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "ms-doc-paper-pane",
										style: { display: pane === "source" ? "none" : "flex" },
										children: pane === "read" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DocReader, {
											api,
											doc,
											title: work.title,
											zh
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DocPaper, {
											ref: paper,
											api,
											document: doc,
											zh,
											zoom: view.zoom,
											autoFocus,
											readOnly: busy,
											ranges: refs?.ranges ?? ranges,
											images: refs?.images ?? images,
											onChange: (blocks) => draft.change(blocks),
											onAppend: append,
											onSave: () => {
												draft.flush().catch(fail);
											},
											onUndo: () => void restore("undo"),
											onRedo: () => void restore("redo")
										})
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dialog", {
						className: "ms-doc-dialog",
						ref: history,
						"aria-label": t("版本历史", "History"),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("版本历史", "History") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "ms-doc-versions",
								children: [versions.map((v) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									"aria-pressed": v.revision === snapshot?.revision,
									onClick: () => void api.getDocVersion(id, v.revision).then(setSnapshot, fail),
									children: [
										"v",
										v.revision,
										" · ",
										v.author,
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("br", {}),
										new Date(v.updatedAt).toLocaleString()
									]
								}, v.revision)), versions.length >= 20 && versions.at(-1).revision > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									onClick: () => void loadVersions(versions.at(-1).revision).catch(fail),
									children: t("更早", "Earlier")
								})]
							}),
							snapshot && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HistoryPaper, {
								api,
								doc: snapshot
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "ms-doc-actions",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										role: "status",
										children: notice
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										onClick: () => history.current?.close(),
										children: t("关闭", "Close")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										className: "ms-doc-accept",
										disabled: busy || !snapshot || snapshot.revision === doc.revision,
										onClick: () => void restore("history"),
										children: t("恢复为新版本", "Restore as new version")
									})
								]
							})
						]
					})
				]
			});
		}
		function Source({ doc, title, zh }) {
			try {
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
					className: "ms-doc-source",
					children: renderDocument(doc, title, (key) => `blob:managed/${key}.webp`).replaceAll("<img src=\"blob:managed/", "<img src=\"../assets/")
				});
			} catch {
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					role: "alert",
					children: zh ? "当前内容超限或无效，请缩小后重试" : "Content is too large or invalid."
				});
			}
		}
		function HistoryPaper({ doc, api }) {
			const [images, setImages] = (0, react.useState)(/* @__PURE__ */ new Map());
			(0, react.useEffect)(() => {
				let alive = true;
				const ids = new Set(doc.blocks.flatMap((b) => b.kind === "image" ? [b.assetId] : []));
				Promise.all([...ids].map(async (id) => [id, await api.getDocThumbnail(doc.workId, id).catch(() => "")])).then((entries) => {
					if (alive) setImages(new Map(entries));
				});
				return () => {
					alive = false;
				};
			}, [api, doc]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "ms-doc-reading",
				dangerouslySetInnerHTML: { __html: doc.blocks.map((b) => renderBody(b, (id) => images.get(id) ?? "")).join("") }
			});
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
		//#region src/shell/doc-list.tsx
		const formatLabels = {
			html: "docHtml",
			docx: "docWord",
			pptx: "docPpt",
			"wps-ap": "docWps",
			"feishu-doc": "docFeishu",
			"tencent-doc": "docTencent"
		};
		function uniqueTitle(base, works) {
			const titles = new Set(works.map((work) => work.title));
			if (!titles.has(base)) return base;
			const chars = Array.from(new Intl.Segmenter().segment(base), (part) => part.segment);
			for (let n = 2;; n++) {
				const suffix = ` (${n})`;
				const title = chars.slice(0, 80 - suffix.length).join("") + suffix;
				if (!titles.has(title)) return title;
			}
		}
		function NewDocDialog({ t, api, works, onCancel, onCreated }) {
			const dialog = (0, react.useRef)(null);
			const [title, setTitle] = (0, react.useState)("");
			const [formats, setFormats] = (0, react.useState)();
			const [retry, setRetry] = (0, react.useState)(0);
			const [busy, setBusy] = (0, react.useState)(false);
			const [failed, setFailed] = (0, react.useState)(false);
			const sending = (0, react.useRef)(false);
			const composing = (0, react.useRef)(false);
			const attempt = (0, react.useRef)(void 0);
			const valid = validDocTitle(title);
			const enabled = formats?.some((item) => item.id === "html" && item.available);
			(0, react.useLayoutEffect)(() => {
				const node = dialog.current;
				node.showModal();
				node.querySelector("input")?.focus();
				return () => node.close();
			}, []);
			(0, react.useEffect)(() => {
				let cancelled = false;
				api.listDocFormats().then((items) => {
					if (!cancelled) setFormats(items);
				}, () => {
					if (!cancelled) setFormats([]);
				});
				return () => {
					cancelled = true;
				};
			}, [api, retry]);
			async function submit(event) {
				event.preventDefault();
				if (sending.current || composing.current || !enabled || !valid) return;
				sending.current = true;
				setBusy(true);
				setFailed(false);
				try {
					const name = uniqueTitle(title.trim() || t("docUntitled"), works);
					if (attempt.current?.title !== name) {
						const sessionId = await api.createSession?.().catch(() => void 0);
						attempt.current = {
							title: name,
							opId: docId(),
							sessionId
						};
					}
					const { opId, sessionId } = attempt.current;
					const { work, document } = await api.createDocWork(opId, "html", name, sessionId);
					onCreated({
						...work,
						updatedAt: document.updatedAt
					});
				} catch {
					sending.current = false;
					setFailed(true);
					setBusy(false);
				}
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dialog", {
				className: "ms-new-doc",
				ref: dialog,
				"aria-label": t("docNew"),
				onCancel: (event) => {
					event.preventDefault();
					if (!sending.current) onCancel();
				},
				onKeyDown: (event) => {
					if (event.key === "Enter" && (composing.current || event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
					if (event.key === "Escape" && !event.nativeEvent.isComposing && !sending.current) {
						event.preventDefault();
						onCancel();
					}
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("docNew") }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [t("docTitle"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							value: title,
							disabled: busy,
							"aria-invalid": !valid,
							placeholder: t("docUntitled"),
							onChange: (event) => {
								setTitle(event.target.value);
								setFailed(false);
							},
							onCompositionStart: () => {
								composing.current = true;
							},
							onCompositionEnd: () => {
								composing.current = false;
							}
						})] }),
						!valid && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							role: "alert",
							children: t("docInvalidTitle")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", { children: t("docFormat") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ms-doc-formats",
							children: formats?.map((item) => {
								const active = item.id === "html" && item.available;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									"data-format": item.id,
									"data-active": active,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "radio",
										name: "doc-format",
										checked: active,
										disabled: !active || busy,
										readOnly: true
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
										t(formatLabels[item.id]),
										active && " ✓",
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t(active ? "docHtmlHint" : item.disabledReasonKey || "docFormatFailed") })
									] })]
								}, item.id);
							})
						})] }),
						formats === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							role: "status",
							children: t("loading")
						}) : !enabled && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
							role: "alert",
							children: [t("docFormatFailed"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setFormats(void 0);
									setRetry((n) => n + 1);
								},
								children: t("docReload")
							})]
						}),
						failed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							role: "alert",
							children: t("docCreateFailed")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("footer", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onCancel,
							disabled: busy,
							children: t("cancelEdit")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "dsh-matrix-studio-primary",
							disabled: busy || !valid || !enabled,
							children: t(busy ? "docCreating" : "docCreate")
						})] })
					]
				})
			});
		}
		function DocList({ t, works, controls, canvas, loading, failed, notice, selectedId, status, onOpen, onCopy, onReload }) {
			const [query, setQuery] = (0, react.useState)("");
			const [sort, setSort] = (0, react.useState)("recent");
			const [menu, setMenu] = (0, react.useState)();
			const [copying, setCopying] = (0, react.useState)(false);
			const list = (0, react.useRef)(null);
			const selected = (0, react.useRef)(null);
			const scroll = (0, react.useRef)(0);
			const wasOpen = (0, react.useRef)(canvas);
			(0, react.useLayoutEffect)(() => {
				if (wasOpen.current && !canvas && list.current) {
					list.current.scrollTop = scroll.current;
					selected.current?.focus({ preventScroll: true });
				}
				wasOpen.current = canvas;
			}, [canvas]);
			if (canvas) return null;
			const locale = t("channelDoc") === "写文档" ? "zh-CN" : "en";
			const date = new Intl.DateTimeFormat(locale, {
				dateStyle: "medium",
				timeStyle: "short"
			});
			const rows = works.filter((work) => work.title.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => {
				if (sort === "title") return a.title.localeCompare(b.title, locale);
				const delta = (Date.parse(a.updatedAt ?? "") || 0) - (Date.parse(b.updatedAt ?? "") || 0);
				return sort === "recent" ? -delta : delta;
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-matrix-studio-page ms-doc-list",
				"data-page": "create",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: styles }),
					notice && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						children: notice
					}),
					loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "status",
						children: t("loading")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [failed && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						role: "alert",
						children: [
							t("docLoadFailed"),
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								onClick: onReload,
								children: t("docReload")
							})
						]
					}), works.length === 0 ? !failed && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-empty",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-matrix-studio-empty-mark",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
								name: "file",
								size: 20
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-muted",
							children: t("docEmpty")
						})]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ms-doc-filters",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("docList") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "search",
									"aria-label": t("docSearch"),
									placeholder: t("docSearch"),
									value: query,
									onChange: (e) => setQuery(e.target.value)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
									"aria-label": t("docSort"),
									value: sort,
									onChange: (e) => setSort(e.target.value),
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "recent",
											children: t("docRecent")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "oldest",
											children: t("docOldest")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "title",
											children: t("docTitle")
										})
									]
								})
							]
						}),
						rows.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
							t("docNoResults"),
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								onClick: () => setQuery(""),
								children: t("docClear")
							})
						] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ms-doc-rows",
							ref: list,
							onScroll: (e) => {
								scroll.current = e.currentTarget.scrollTop;
							},
							children: rows.map((work) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "ms-doc-row",
								"data-work-id": work.id,
								children: controls.editingId === work.id ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
									onSubmit: (e) => {
										e.preventDefault();
										if (validDocTitle(controls.draftTitle)) controls.onSaveTitle();
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											autoFocus: true,
											"aria-label": t("docTitle"),
											value: controls.draftTitle,
											onKeyDown: (e) => {
												if (e.nativeEvent.isComposing && e.key === "Enter") e.preventDefault();
											},
											onChange: (e) => controls.onDraftTitle(e.target.value)
										}),
										!validDocTitle(controls.draftTitle) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											role: "alert",
											children: t("docInvalidTitle")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "submit",
											children: t("saveEdit")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: controls.onCancelEdit,
											children: t("cancelEdit")
										})
									]
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									className: "ms-doc-open",
									ref: selectedId === work.id ? selected : void 0,
									onClick: () => {
										setMenu(void 0);
										onOpen(work.id);
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: work.title || t("docUntitled") }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "HTML" }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: status(work) }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("time", {
											dateTime: work.updatedAt,
											children: work.updatedAt ? date.format(new Date(work.updatedAt)) : "—"
										})
									]
								}), controls.confirmId === work.id ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "dsh-matrix-studio-danger",
									onClick: () => controls.onConfirmDelete(work.id),
									children: t("confirmDelete")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									onClick: controls.onCancelDelete,
									children: t("cancelEdit")
								})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "ms-doc-more",
									onBlur: (e) => {
										if (!e.currentTarget.contains(e.relatedTarget)) setMenu(void 0);
									},
									onKeyDown: (e) => {
										if (e.key === "Escape") setMenu(void 0);
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										"aria-expanded": menu === work.id,
										"aria-label": `${t("docMore")} · ${work.title}`,
										onClick: () => setMenu(menu === work.id ? void 0 : work.id),
										children: "•••"
									}), menu === work.id && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											onClick: () => {
												setMenu(void 0);
												controls.onEdit(work);
											},
											children: t("docRename")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											disabled: copying,
											onClick: () => {
												setMenu(void 0);
												setCopying(true);
												onCopy(work.id).finally(() => setCopying(false));
											},
											children: t("docCopy")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											onClick: () => {
												setMenu(void 0);
												controls.onAskDelete(work);
											},
											children: t("deleteWork")
										})
									] })]
								})] })
							}, work.id))
						})
					] })] })
				]
			});
		}
		const styles = `
.ms-doc-filters h2,.ms-new-doc h2 { margin:0 auto 0 0; font-size:18px }
.ms-doc-filters,.ms-doc-row,.ms-doc-row form,.ms-new-doc footer { display:flex; align-items:center; gap:8px; flex-wrap:wrap }
.ms-doc-list input,.ms-doc-list select,.ms-new-doc input:not([type=radio]) {
  font:inherit; color:inherit; background:var(--dsw-alias-bg-base); border:1px solid var(--ms-line);
  border-radius:8px; min-width:0; padding:8px 10px; max-width:100%
}
.ms-doc-rows { overflow:auto; min-height:0; padding:3px 3px 80px; container-type:inline-size }
.ms-doc-row { border-bottom:1px solid var(--ms-line); padding:6px 0 }
.dsh-matrix-studio .ms-doc-open { flex:1; min-width:0; display:grid; grid-template-columns:minmax(0,1fr) auto auto auto; gap:16px; text-align:left; padding:12px }
.ms-doc-open strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.ms-doc-open span,.ms-doc-open time,.ms-doc-formats small { font-size:12px; color:var(--dsw-alias-label-secondary) }
.ms-doc-more { position:relative }
.ms-doc-more > div { position:absolute; right:0; z-index:2; display:flex; white-space:nowrap; padding:4px; background:var(--dsw-alias-bg-base); border-radius:8px; box-shadow:var(--ms-shadow-1); border:1px solid var(--ms-line) }
@container (max-width:540px) {
  .dsh-matrix-studio .ms-doc-open { grid-template-columns:auto auto minmax(0,1fr); gap:6px }
  .ms-doc-open strong { grid-column:1/-1 }
}
.ms-new-doc { width:min(520px,100vw - 32px); max-height:calc(100dvh - 32px); padding:0; border-radius:16px;
  border:1px solid var(--ms-line); color:inherit; background:var(--dsw-alias-bg-base); box-shadow:var(--ms-shadow-1) }
.ms-new-doc::backdrop { background:rgb(0 0 0 / .35) }
.ms-new-doc form { display:grid; padding:22px 22px 0; gap:16px }
.ms-new-doc input:not([type=radio]) { display:block; width:100%; margin-top:6px }
.ms-new-doc fieldset { margin:0; padding:0; border:0; min-width:0 }
.ms-doc-formats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:6px }
.ms-doc-formats label { display:flex; align-items:center; gap:8px; padding:12px 8px; border:1px solid var(--ms-line); border-radius:10px }
.ms-doc-formats label[data-active=true] { border-color:var(--dsw-alias-link); background:var(--ms-accent-soft) }
.ms-doc-formats small { display:block; margin-top:2px }
.ms-new-doc footer { position:sticky; bottom:0; background:var(--dsw-alias-bg-base); justify-content:flex-end; padding:12px 0 20px }
@media(max-width:399px) { .ms-doc-formats { grid-template-columns:1fr } }
`;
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
		//#region src/shell/chat-markdown.tsx
		const ATX = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
		const FENCE = /^\s{0,3}(?:```+|~~~+)\s*([\w+-]*)\s*$/;
		const RULE = /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/;
		const QUOTE = /^\s{0,3}>\s?(.*)$/;
		const ITEM = /^([ \t]*)(?:([-*+])|(\d{1,9})[.)])\s+(.*)$/;
		/** A block longer than this is folded on arrival. */
		const FOLD_LINES = 12;
		const FOLD_CHARS = 520;
		function depthOf(indent) {
			return Math.min(3, Math.floor(indent.replaceAll("	", "  ").length / 2));
		}
		/**
		* Split one answer into display blocks. Unknown shapes stay paragraphs, so no
		* words are ever lost to a construct the parser does not recognise.
		*/
		function parseChatBlocks(source) {
			const lines = source.replaceAll("\r\n", "\n").replaceAll("\r", "\n").split("\n");
			const blocks = [];
			let paragraph = [];
			let list;
			let quote = [];
			let fence;
			const flushParagraph = () => {
				const text = paragraph.join("\n").trim();
				paragraph = [];
				if (text.length > 0) blocks.push({
					kind: "paragraph",
					text
				});
			};
			const flushList = () => {
				if (list !== void 0) blocks.push(list);
				list = void 0;
			};
			const flushQuote = () => {
				const text = quote.join("\n").trim();
				quote = [];
				if (text.length > 0) blocks.push({
					kind: "quote",
					text
				});
			};
			for (const line of lines) {
				if (fence !== void 0) {
					if (FENCE.test(line)) {
						blocks.push({
							kind: "code",
							lang: fence.lang,
							text: fence.body.join("\n")
						});
						fence = void 0;
					} else fence.body.push(line);
					continue;
				}
				const open = FENCE.exec(line);
				if (open !== null) {
					flushParagraph();
					flushList();
					flushQuote();
					fence = {
						lang: (open[1] ?? "").toLowerCase(),
						body: []
					};
					continue;
				}
				if (line.trim().length === 0) {
					flushParagraph();
					flushList();
					flushQuote();
					continue;
				}
				const heading = ATX.exec(line);
				if (heading !== null) {
					flushParagraph();
					flushList();
					flushQuote();
					const text = (heading[2] ?? "").trim();
					if (text.length > 0) blocks.push({
						kind: "heading",
						level: (heading[1] ?? "#").length,
						text
					});
					continue;
				}
				if (RULE.test(line)) {
					flushParagraph();
					flushList();
					flushQuote();
					blocks.push({ kind: "rule" });
					continue;
				}
				const quoted = QUOTE.exec(line);
				if (quoted !== null) {
					flushParagraph();
					flushList();
					quote.push(quoted[1] ?? "");
					continue;
				}
				const item = ITEM.exec(line);
				if (item !== null) {
					flushParagraph();
					flushQuote();
					const ordered = item[3] !== void 0;
					if (list === void 0 || list.ordered !== ordered) {
						flushList();
						list = {
							kind: "list",
							ordered,
							items: []
						};
					}
					list.items.push({
						depth: depthOf(item[1] ?? ""),
						text: (item[4] ?? "").trim()
					});
					continue;
				}
				flushList();
				flushQuote();
				paragraph.push(line);
			}
			flushParagraph();
			flushList();
			flushQuote();
			if (fence !== void 0) blocks.push({
				kind: "code",
				lang: fence.lang,
				text: fence.body.join("\n")
			});
			return blocks;
		}
		/**
		* Render one inline run as React nodes. Unclosed markers stay literal, which
		* is what makes a message that merely mentions `*` still readable.
		*/
		function inlineNodes(source, prefix) {
			const nodes = [];
			let plain = "";
			let index = 0;
			let serial = 0;
			const flush = () => {
				if (plain.length === 0) return;
				nodes.push(plain);
				plain = "";
			};
			while (index < source.length) {
				const char = source[index];
				if (char === "`") {
					const end = source.indexOf("`", index + 1);
					if (end > index + 1) {
						flush();
						nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: source.slice(index + 1, end) }, `${prefix}-c${serial++}`));
						index = end + 1;
						continue;
					}
				}
				if (char === "*" && source[index + 1] === "*") {
					const end = source.indexOf("**", index + 2);
					if (end > index + 2) {
						flush();
						nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: inlineNodes(source.slice(index + 2, end), `${prefix}b${serial}`) }, `${prefix}-b${serial++}`));
						index = end + 2;
						continue;
					}
				}
				if (char === "*") {
					const end = source.indexOf("*", index + 1);
					if (end > index + 1 && source[end + 1] !== "*") {
						flush();
						nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: inlineNodes(source.slice(index + 1, end), `${prefix}i${serial}`) }, `${prefix}-i${serial++}`));
						index = end + 1;
						continue;
					}
				}
				if (char === "[") {
					const match = /^\[([^[\]]+)]\((https?:\/\/[^)\s]+)\)/.exec(source.slice(index));
					if (match !== null) {
						flush();
						nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
							href: match[2],
							target: "_blank",
							rel: "noopener noreferrer",
							children: inlineNodes(match[1] ?? "", `${prefix}a${serial}`)
						}, `${prefix}-a${serial++}`));
						index += match[0].length;
						continue;
					}
				}
				plain += char;
				index += 1;
			}
			flush();
			return nodes;
		}
		/** A long payload the model pasted back, rather than a sentence with braces. */
		function looksLikeJson(text) {
			const trimmed = text.trim();
			if (trimmed.length < 240) return false;
			if (!/^[{[]/.test(trimmed) || !/[\]}]$/.test(trimmed)) return false;
			return /"\s*:/.test(trimmed) || /","/.test(trimmed);
		}
		function prettyJson(text) {
			try {
				return JSON.stringify(JSON.parse(text), null, 2);
			} catch {
				return text;
			}
		}
		function CodeBlock({ lang, text }) {
			const lines = text.split("\n");
			const label = (lang.length > 0 ? lang : "code").toUpperCase();
			const body = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
				className: "dsh-matrix-studio-md-pre",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: text })
			});
			if (lines.length <= FOLD_LINES && text.length <= FOLD_CHARS) return body;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
				className: "dsh-matrix-studio-md-code",
				"data-folded": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-matrix-studio-md-code-lang",
					children: label
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "dsh-matrix-studio-md-code-lines",
					children: [lines.length, " 行"]
				})] }), body]
			});
		}
		function blockNode(block, index) {
			switch (block.kind) {
				case "paragraph": {
					const text = block.text.trim();
					if (looksLikeJson(text)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CodeBlock, {
						lang: "json",
						text: prettyJson(text)
					}, `json-${index}`);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: inlineNodes(text, `p${index}`) }, index);
				}
				case "heading": {
					const level = Math.min(6, Math.max(1, block.level));
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(`h${level}`, {
						"data-level": level,
						children: inlineNodes(block.text, `h${index}`)
					}, index);
				}
				case "list": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(block.ordered ? "ol" : "ul", { children: block.items.map((item, position) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
					style: item.depth > 0 ? { marginLeft: `${item.depth * 1.1}rem` } : void 0,
					children: inlineNodes(item.text, `l${index}-${position}`)
				}, position)) }, index);
				case "quote": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("blockquote", { children: inlineNodes(block.text, `q${index}`) }, index);
				case "code": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CodeBlock, {
					lang: block.lang,
					text: block.text
				}, index);
				case "rule": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("hr", {}, index);
			}
		}
		/** One answer as rich text. Safe for any string a session window carries. */
		function ChatMarkdown({ text }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-matrix-studio-md",
				children: parseChatBlocks(text).map(blockNode)
			});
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
				if (sessionId.length === 0) return read();
				return watchMirror(port, sessionId, read);
			}, [port, sessionId]);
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
						children: [model.rows.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-matrix-studio-talk-empty",
							"data-empty-transcript": "",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-talk-empty-mark",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
										name: "sparkles",
										size: 22
									})
								}),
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
						}) : model.rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: rowClass(row),
							"data-role": row.kind,
							"data-tool": row.tool ?? "",
							"data-stopped": row.stopped === true ? "true" : "",
							"data-streaming": row.streaming === true ? "true" : "",
							"data-failed": row.failed === true ? "true" : "",
							children: row.kind === "tool" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-live-tool-mark",
									"aria-hidden": "true",
									"data-failed": row.failed === true ? "true" : "false",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
										name: row.failed === true ? "alert" : "check",
										size: 11
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-live-tool-name",
									children: row.tool ?? "tool"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-live-tool-summary",
									children: toolSummaryOf(row)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
									className: "dsh-matrix-studio-live-tool-more",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("toolDetail") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
										className: "dsh-matrix-studio-live-tool-detail",
										children: row.text
									})]
								})
							] }) : row.kind === "user" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-matrix-studio-live-bubble",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-matrix-studio-live-text",
									children: row.text
								})
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-matrix-studio-live-bubble",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-live-avatar",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, {
										name: "sparkles",
										size: 13
									})
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-matrix-studio-live-answer",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChatMarkdown, { text: row.text }),
										row.streaming === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dsh-matrix-studio-live-typing",
											"aria-label": t("mirrorStreaming"),
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("i", {}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("i", {}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("i", {})
											]
										}) : null,
										row.stopped === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-matrix-studio-live-stopped",
											"data-stopped-note": "",
											children: t("mirrorStopped")
										}) : null,
										onAdopt !== void 0 && nextVersion !== void 0 && row.stopped !== true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dsh-matrix-studio-live-adopt",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AdoptButton, {
												t,
												nextVersion,
												fromVersion: currentVersion,
												disabled: row.streaming === true,
												onAdopt: () => {
													onAdopt(row.text);
												}
											})
										}) : null
									]
								})]
							})
						}, row.key)), loadingOlder ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-matrix-studio-hint",
							"data-loading-older": "",
							children: t("loading")
						}) : null]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-composer",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-matrix-studio-composer-head",
								children: selectionQuote !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsh-matrix-studio-quote",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-matrix-studio-quote-text",
										children: selectionQuote
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-matrix-studio-quote-clear",
										onClick: onClearSelection,
										children: t("clearSelection")
									})]
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-hint",
									"data-selection": "none",
									children: t("noBlockSelected")
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "dsh-matrix-studio-ask",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-matrix-studio-ask-label",
									children: t("askBlock")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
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
										className: "dsh-matrix-studio-stop",
										"data-action": "stop-turn",
										onClick: () => {
											stop();
										},
										children: t("stopTurn")
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										type: "submit",
										className: "dsh-matrix-studio-primary dsh-matrix-studio-send",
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
/* A quiet desk under the page, so the draft reads as a document, not a form. */
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="draft"] {
  padding: 0.8rem 0.85rem 1rem;
  background:
    radial-gradient(90% 60% at 50% 0%, color-mix(in srgb, var(--ms-iris) 4%, transparent), transparent 70%),
    var(--ms-surface-2);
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
  max-width: 760px;
  margin: 0 auto;
  padding: 1.6rem 1.5rem 2rem;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 86%, transparent);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 1px 2px rgb(16 24 40 / 4%), 0 22px 48px -38px rgb(16 24 40 / 40%);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"],
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap {
  gap: 0.18rem;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block {
  padding: 0.32rem 0.55rem;
  border-radius: 8px;
  border: 1px solid transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 14.5px;
  line-height: 1.85;
  letter-spacing: 0.005em;
  text-align: left;
  white-space: pre-wrap;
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
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1.38;
  letter-spacing: -0.018em;
  padding-bottom: 0.6rem;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="digest"] .dsh-matrix-studio-block {
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 1.65;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="heading"] .dsh-matrix-studio-block {
  margin-top: 1rem;
  padding-top: 0.5rem;
  border-top: 1px solid color-mix(in srgb, var(--ms-card-line) 70%, transparent);
  border-radius: 0;
  font-size: 1.1rem;
  font-weight: 680;
  line-height: 1.55;
  letter-spacing: -0.005em;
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

/* --- Assistant column ------------------------------------------------ *
 * A conversation, read top to bottom: quiet chrome, one clear bubble for
 * each side, and tool calls folded into a single pill so the answer is the
 * only thing that grows. Answers render as Markdown (see chat-markdown.tsx),
 * never as raw text with asterisks and JSON braces.
 */
.dsh-matrix-studio .dsh-matrix-studio-talk {
  position: sticky;
  top: 0.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.8rem 0.85rem 0.75rem;
  height: calc(100vh - 12.5rem);
  min-height: 24rem;
  max-height: 48rem;
  overflow: hidden;
  border: 1px solid var(--ms-card-line);
  border-radius: 16px;
  background:
    radial-gradient(120% 60% at 100% 0%, color-mix(in srgb, var(--ms-teal) 8%, transparent), transparent 70%),
    var(--ms-surface);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.55rem;
  border-bottom: 1px solid color-mix(in srgb, var(--ms-card-line) 82%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 9px;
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
  gap: 0.02rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-intro .dsh-matrix-studio-hint {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  letter-spacing: 0.01em;
  opacity: 0.65;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-title {
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: -0.005em;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-state {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  padding: 0.13rem 0.48rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 26%, transparent);
  background: color-mix(in srgb, var(--ms-teal) 7%, transparent);
  color: color-mix(in srgb, var(--ms-teal) 88%, var(--dsw-alias-label-primary));
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-state[data-streaming="true"] {
  border-color: color-mix(in srgb, var(--ms-amber-2) 32%, transparent);
  background: color-mix(in srgb, var(--ms-amber-2) 10%, transparent);
  color: color-mix(in srgb, var(--ms-amber-2) 88%, var(--dsw-alias-label-primary));
}
.dsh-matrix-studio .dsh-matrix-studio-talk[data-talk="live"] .dsh-matrix-studio-transcript {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  min-height: 3rem;
  max-height: none;
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 0.35rem 0.2rem 0.35rem 0.05rem;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--dsw-alias-label-tertiary) 26%, transparent) transparent;
}
.dsh-matrix-studio .dsh-matrix-studio-transcript::-webkit-scrollbar {
  width: 5px;
}
.dsh-matrix-studio .dsh-matrix-studio-transcript::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 26%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
  padding: 1rem 0.95rem 0.9rem;
  border: 1px dashed color-mix(in srgb, var(--ms-teal) 24%, var(--ms-card-line));
  border-radius: 14px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--ms-teal) 5%, transparent), transparent 72%);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-empty-mark {
  display: grid;
  place-items: center;
  width: 2.1rem;
  height: 2.1rem;
  margin-bottom: 0.15rem;
  border-radius: 11px;
  background: color-mix(in srgb, var(--ms-teal) 11%, transparent);
  color: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-empty-title {
  margin: 0;
  font-size: 12.5px;
  font-weight: 620;
  line-height: 1.6;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.25rem;
}
.dsh-matrix-studio .dsh-matrix-studio-quick-prompt {
  padding: 0.26rem 0.66rem;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 28%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-teal) 6%, var(--dsw-alias-bg-base));
  color: color-mix(in srgb, var(--ms-teal) 88%, var(--dsw-alias-label-primary));
  font-size: 11.5px;
  font-weight: 550;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-quick-prompt:hover {
  background: color-mix(in srgb, var(--ms-teal) 12%, var(--dsw-alias-bg-base));
  border-color: color-mix(in srgb, var(--ms-teal) 46%, transparent);
}

/* Rows: the row is only a lane; the bubble inside it carries the surface. */
.dsh-matrix-studio .dsh-matrix-studio-live-row {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: none;
  line-height: 1.7;
  white-space: normal;
  overflow-wrap: anywhere;
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-mine {
  align-self: flex-end;
  align-items: flex-end;
  max-width: 90%;
}
.dsh-matrix-studio .dsh-matrix-studio-live-mine .dsh-matrix-studio-live-bubble {
  padding: 0.5rem 0.8rem;
  border-radius: 14px 14px 4px 14px;
  background: linear-gradient(135deg, var(--ms-iris), var(--ms-iris-2));
  color: #fff;
  box-shadow: 0 10px 22px -16px color-mix(in srgb, #6a5ae0 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-live-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant {
  align-self: stretch;
  max-width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant .dsh-matrix-studio-live-bubble {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}
.dsh-matrix-studio .dsh-matrix-studio-live-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  margin-top: 0.15rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 26%, transparent);
  background: color-mix(in srgb, var(--ms-teal) 10%, var(--dsw-alias-bg-base));
  color: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-live-answer {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0.42rem 0.7rem 0.5rem;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 92%, transparent);
  border-radius: 4px 14px 14px 14px;
  background: var(--dsw-alias-bg-base);
  font-size: 13px;
  line-height: 1.72;
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 1px 2px rgb(16 24 40 / 4%);
}
.dsh-matrix-studio .dsh-matrix-studio-live-row[data-stopped="true"] {
  opacity: 1;
  font-style: normal;
}
.dsh-matrix-studio .dsh-matrix-studio-live-adopt {
  display: flex;
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px dashed color-mix(in srgb, var(--ms-card-line) 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-live-adopt .dsh-matrix-studio-adopt {
  margin: 0;
  padding: 0;
  border: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-live-adopt .dsh-matrix-studio-adopt > button {
  padding: 0.22rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 30%, var(--ms-card-line));
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-teal) 7%, var(--dsw-alias-bg-base));
  color: color-mix(in srgb, var(--ms-teal) 88%, var(--dsw-alias-label-primary));
  font-size: 11px;
  font-weight: 550;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-live-adopt .dsh-matrix-studio-adopt > button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--ms-teal) 13%, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio .dsh-matrix-studio-live-stopped {
  display: inline-block;
  margin-top: 0.4rem;
  font-size: 10.5px;
  font-style: italic;
  color: var(--ms-amber-2);
}
.dsh-matrix-studio .dsh-matrix-studio-live-typing {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0.25rem 0 0.05rem;
}
.dsh-matrix-studio .dsh-matrix-studio-live-typing i {
  width: 4px;
  height: 4px;
  border-radius: 999px;
  background: var(--ms-teal);
  opacity: 0.4;
  animation: dsh-matrix-studio-typing 1.1s ease-in-out infinite;
}
.dsh-matrix-studio .dsh-matrix-studio-live-typing i:nth-child(2) { animation-delay: 0.14s; }
.dsh-matrix-studio .dsh-matrix-studio-live-typing i:nth-child(3) { animation-delay: 0.28s; }
@keyframes dsh-matrix-studio-typing {
  0%, 100% { opacity: 0.28; transform: translateY(0); }
  45% { opacity: 1; transform: translateY(-2px); }
}

/* Tool calls: one quiet pill, detail on demand. */
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-tool {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  align-self: stretch;
  padding: 0.22rem 0.5rem 0.22rem 0.4rem;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 88%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.5%, transparent);
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
  line-height: 1.5;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.05rem;
  height: 1.05rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-teal) 14%, transparent);
  color: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-mark[data-failed="true"] {
  background: color-mix(in srgb, #d9534f 14%, transparent);
  color: #c9433f;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-name {
  flex: none;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
  font-family: var(--dsh-mono-font-family, ui-monospace, monospace);
  font-size: 10px;
  letter-spacing: 0.01em;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-summary {
  flex: 1 1 6rem;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-more {
  flex: none;
  margin-left: auto;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-more summary {
  padding: 0 0.15rem;
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  list-style: none;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-more summary::-webkit-details-marker { display: none; }
.dsh-matrix-studio .dsh-matrix-studio-live-tool-more summary:hover { color: var(--ms-teal); }
.dsh-matrix-studio .dsh-matrix-studio-live-tool-detail {
  flex: 1 0 100%;
  max-height: 11rem;
  margin: 0.15rem 0 0.1rem;
  padding: 0.5rem 0.6rem;
  overflow: auto;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
  font: 10.5px/1.6 var(--dsh-mono-font-family, ui-monospace, monospace);
  color: var(--dsw-alias-label-secondary);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* Markdown inside an answer. */
.dsh-matrix-studio .dsh-matrix-studio-md {
  font-size: 13px;
  line-height: 1.75;
  color: inherit;
}
.dsh-matrix-studio .dsh-matrix-studio-md > :first-child { margin-top: 0; }
.dsh-matrix-studio .dsh-matrix-studio-md > :last-child { margin-bottom: 0; }
.dsh-matrix-studio .dsh-matrix-studio-md p {
  margin: 0 0 0.62em;
  white-space: pre-wrap;
}
.dsh-matrix-studio .dsh-matrix-studio-md h1,
.dsh-matrix-studio .dsh-matrix-studio-md h2,
.dsh-matrix-studio .dsh-matrix-studio-md h3,
.dsh-matrix-studio .dsh-matrix-studio-md h4,
.dsh-matrix-studio .dsh-matrix-studio-md h5,
.dsh-matrix-studio .dsh-matrix-studio-md h6 {
  margin: 1.05em 0 0.42em;
  font-weight: 650;
  line-height: 1.45;
  letter-spacing: -0.008em;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-md h1 { font-size: 1.32em; }
.dsh-matrix-studio .dsh-matrix-studio-md h2 { font-size: 1.18em; }
.dsh-matrix-studio .dsh-matrix-studio-md h3 { font-size: 1.06em; }
.dsh-matrix-studio .dsh-matrix-studio-md h4,
.dsh-matrix-studio .dsh-matrix-studio-md h5,
.dsh-matrix-studio .dsh-matrix-studio-md h6 { font-size: 1em; color: var(--dsw-alias-label-secondary); }
.dsh-matrix-studio .dsh-matrix-studio-md ul,
.dsh-matrix-studio .dsh-matrix-studio-md ol {
  display: flex;
  flex-direction: column;
  gap: 0.24em;
  margin: 0 0 0.68em;
  padding-left: 1.3em;
}
.dsh-matrix-studio .dsh-matrix-studio-md li { margin: 0; }
.dsh-matrix-studio .dsh-matrix-studio-md li::marker { color: var(--ms-teal); }
.dsh-matrix-studio .dsh-matrix-studio-md strong { font-weight: 650; }
.dsh-matrix-studio .dsh-matrix-studio-md em { font-style: italic; }
.dsh-matrix-studio .dsh-matrix-studio-md a {
  color: var(--dsw-alias-link, #3b6fd4);
  text-decoration: underline;
  text-underline-offset: 2px;
  text-decoration-thickness: 1px;
}
.dsh-matrix-studio .dsh-matrix-studio-md code {
  padding: 0.08em 0.34em;
  border-radius: 5px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  font: 0.9em/1.5 var(--dsh-mono-font-family, ui-monospace, monospace);
  overflow-wrap: anywhere;
}
.dsh-matrix-studio .dsh-matrix-studio-md-pre {
  margin: 0.55em 0 0.65em;
  padding: 0.6rem 0.7rem;
  overflow: auto;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 90%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
  font: 11px/1.65 var(--dsh-mono-font-family, ui-monospace, monospace);
  color: var(--dsw-alias-label-secondary);
  white-space: pre;
}
.dsh-matrix-studio .dsh-matrix-studio-md-pre code {
  padding: 0;
  background: none;
  font: inherit;
  white-space: inherit;
}
.dsh-matrix-studio .dsh-matrix-studio-md blockquote {
  margin: 0.6em 0;
  padding: 0.45rem 0.7rem;
  border-left: 3px solid color-mix(in srgb, var(--ms-teal) 42%, transparent);
  border-radius: 0 8px 8px 0;
  background: color-mix(in srgb, var(--ms-teal) 5%, transparent);
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-md blockquote p { margin: 0; }
.dsh-matrix-studio .dsh-matrix-studio-md hr {
  margin: 0.9em 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--ms-card-line) 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-md-code {
  margin: 0.55em 0 0.65em;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 90%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-md-code > summary {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.6rem;
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  list-style: none;
}
.dsh-matrix-studio .dsh-matrix-studio-md-code > summary::-webkit-details-marker { display: none; }
.dsh-matrix-studio .dsh-matrix-studio-md-code > summary::before {
  content: '▸';
  font-size: 9px;
  transition: transform 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-md-code[open] > summary::before { transform: rotate(90deg); }
.dsh-matrix-studio .dsh-matrix-studio-md-code-lang {
  font-weight: 650;
  letter-spacing: 0.05em;
  color: color-mix(in srgb, var(--ms-teal) 85%, var(--dsw-alias-label-secondary));
}
.dsh-matrix-studio .dsh-matrix-studio-md-code-lines { margin-left: auto; opacity: 0.8; }
.dsh-matrix-studio .dsh-matrix-studio-md-code > .dsh-matrix-studio-md-pre {
  max-height: 14rem;
  margin: 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--ms-card-line) 85%, transparent);
  border-radius: 0;
}

/* Composer: one frame, the text field borderless inside it. */
.dsh-matrix-studio .dsh-matrix-studio-composer {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-top: auto;
  padding: 0.6rem 0.7rem 0.55rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 14px;
  background: var(--dsw-alias-bg-base);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 55%), 0 10px 24px -22px rgb(16 24 40 / 45%);
  transition: border-color 150ms ease, box-shadow 150ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-composer:focus-within {
  border-color: color-mix(in srgb, var(--ms-iris) 52%, var(--ms-card-line));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-iris) 10%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-composer-head {
  display: flex;
  align-items: center;
  min-height: 1.15rem;
  gap: 0.4rem;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-head > .dsh-matrix-studio-hint {
  font-size: 10.5px;
  opacity: 0.75;
}
.dsh-matrix-studio .dsh-matrix-studio-talk .dsh-matrix-studio-quote {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  padding: 0.28rem 0.3rem 0.28rem 0.6rem;
  border: 1px solid color-mix(in srgb, var(--ms-iris) 20%, transparent);
  border-left: 2px solid var(--ms-iris);
  border-radius: 8px;
  background: color-mix(in srgb, var(--ms-iris) 6%, transparent);
  font-size: 11px;
}
.dsh-matrix-studio .dsh-matrix-studio-quote-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-talk .dsh-matrix-studio-quote button {
  flex: none;
  padding: 0.1rem 0.42rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--ms-surface);
  color: var(--dsw-alias-label-tertiary);
  font-size: 10px;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-composer .dsh-matrix-studio-ask {
  gap: 0.22rem;
}
.dsh-matrix-studio .dsh-matrix-studio-ask-label {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary);
  opacity: 0.72;
}
.dsh-matrix-studio .dsh-matrix-studio-composer textarea {
  min-height: 3.1rem;
  max-height: 8.5rem;
  padding: 0.1rem 0.05rem 0.2rem;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 1.65;
  resize: vertical;
}
.dsh-matrix-studio .dsh-matrix-studio-composer textarea:hover { border: 0; }
.dsh-matrix-studio .dsh-matrix-studio-composer textarea:focus {
  border: 0;
  box-shadow: none;
  outline: none;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-actions {
  justify-content: space-between;
  align-items: center;
  gap: 0.4rem;
  padding-top: 0.4rem;
  border-top: 1px dashed color-mix(in srgb, var(--ms-card-line) 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-composer-hint {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  opacity: 0.7;
}
.dsh-matrix-studio .dsh-matrix-studio-stop {
  margin-left: auto;
  padding: 0.24rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--ms-amber-2) 32%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-amber-2) 8%, transparent);
  color: var(--ms-amber-2);
  font-size: 11px;
  font-weight: 550;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-actions > button.dsh-matrix-studio-primary {
  margin-left: auto;
  gap: 0.3rem;
  min-height: 1.9rem;
  padding: 0.28rem 0.85rem;
  font-size: 11.5px;
  border-radius: 999px;
}
.dsh-matrix-studio .dsh-matrix-studio-stop + .dsh-matrix-studio-primary { margin-left: 0; }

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
			wx: "channelWx",
			doc: "channelDoc"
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
			wx: "wx",
			doc: "file"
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
			const { t, listWorks, createWork, createSession, ensureSession, addEvidence, saveBrief, adoptVersion, listVersions, getVersion, copyWork, cachedToolStatus, restoreVersion, addMaterial, removeMaterial, listMaterials, resolveLink, toolStatus, renameWork, deleteWork, acceptPatch, completeTurn, callAdapter, renderSlot } = injected;
			const latest = (0, react.useRef)(injected);
			latest.current = injected;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Studio, {
				t,
				api: (0, react.useMemo)(() => ({
					...injected,
					get mirror() {
						return latest.current.mirror;
					},
					get openPlugins() {
						return latest.current.openPlugins;
					}
				}), [
					injected.rebindDocSession,
					injected.listDocFormats,
					injected.createDocWork,
					injected.readDoc,
					injected.saveDocBlocks,
					injected.saveDocStructure,
					injected.prepareDocTurn,
					injected.cancelDocTurn,
					injected.importDocImage,
					injected.getDocAsset,
					injected.getDocThumbnail,
					injected.prepareDocImages,
					injected.applyDocPatch,
					injected.adoptDoc,
					injected.listDocVersions,
					injected.getDocVersion,
					injected.restoreDocVersion,
					injected.exportDoc,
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
				host: "main",
				...renderSlot === void 0 ? {} : { renderChat: (owner) => renderSlot("dsh-matrix-studio.doc-chat", owner) }
			});
		}
		function Studio({ t, api, host, width, entries, renderChat }) {
			ensureStyles();
			const shown = entries ?? moduleEntries;
			const rootRef = (0, react.useRef)(null);
			const beforeLeaveDoc = (0, react.useRef)();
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
			const [loadFailed, setLoadFailed] = (0, react.useState)(false);
			const [reload, setReload] = (0, react.useState)(0);
			const [newDoc, setNewDoc] = (0, react.useState)(false);
			const [freshDocId, setFreshDocId] = (0, react.useState)();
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
			const unboundId = canvas && selected !== void 0 && selected.channel !== "doc" && selected.sessionId === void 0 ? selected.id : void 0;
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
					setLoadFailed(false);
					setWorks(list.works);
					setErrors(list.errors);
					setLoading(false);
				}, () => {
					if (cancel) return;
					setLoadFailed(true);
					setLoading(false);
					setNotice(t("noProfile"));
				});
				return () => {
					cancel = true;
				};
			}, [
				api,
				t,
				reload
			]);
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
				if (channel === "doc") {
					setNotice(void 0);
					setNewDoc(true);
					return;
				}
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
				if (next !== channel) setNotice(void 0);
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
				if (nextChannel !== channel) {
					setStatusFilter(void 0);
					setSelectedId(void 0);
					setCanvasOpen(false);
					setNotice(void 0);
				}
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
				setFreshDocId(void 0);
				selectWork(id);
				setCanvasOpen(true);
			}
			function closeCanvas() {
				if (selected?.channel === "doc") api.listDocVersions(selected.id).then(([latest]) => {
					if (!latest) return;
					setWorks((current) => current.map((item) => item.id === selected.id && (!item.updatedAt || item.updatedAt < latest.updatedAt) ? {
						...item,
						updatedAt: latest.updatedAt
					} : item));
				}, () => {});
				setFreshDocId(void 0);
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
					const title = channel === "doc" ? draftTitle.trim() || t("docUntitled") : draftTitle;
					const work = await api.renameWork(editingId, title);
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
			function navigate(change) {
				const guard = beforeLeaveDoc.current;
				if (!guard) change();
				else guard().then((ok) => {
					if (ok && guard === beforeLeaveDoc.current) change();
				});
			}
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
						onDomain: (domain, id) => navigate(() => chooseDomain(domain, id)),
						onToggleDomain: toggleDomain,
						onChannel: (next) => navigate(() => openChannelOf(next)),
						onToggleChannel: toggleChannel,
						onStage: (next, stage) => navigate(() => openStage(next, stage)),
						onPage: (next, page) => navigate(() => openPage(next, page))
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-matrix-studio-desk",
						children: [
							channel === "doc" && canvas ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkspaceHeader, {
								t,
								path,
								page,
								canvas: canvas || restoringCanvas,
								enabled: activeDomain.enabled && channel !== void 0 && !(channel === "doc" && (loading || loadFailed)),
								onBack: closeCanvas,
								onCreate: () => {
									create();
								},
								createLabel: channel === "doc" ? t("docNew") : channel === "wx" && rosterReady && wxAccounts.length === 0 ? t("addAccount") : void 0,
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
							channel === "doc" && newDoc ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(NewDocDialog, {
								t,
								api,
								works: visible,
								onCancel: () => setNewDoc(false),
								onCreated: (work) => {
									setNewDoc(false);
									setWorks((current) => [work, ...current.filter((item) => item.id !== work.id)]);
									openCanvas(work.id);
									setFreshDocId(work.id);
								}
							}) : null,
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
							}) : channel === "doc" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DocList, {
								t,
								works: visible,
								controls: workControls,
								canvas,
								selectedId,
								loading,
								failed: loadFailed || errors.length > 0,
								notice: loadFailed ? void 0 : notice,
								onReload: () => {
									setNotice(void 0);
									setLoading(true);
									setReload((n) => n + 1);
								},
								onOpen: openCanvas,
								onCopy: copyWork,
								status: (work) => t(STATUS_LABEL[work.status])
							}), canvas && selected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DocCanvas, {
								api,
								work: selected,
								zh: t("channelDoc") === "写文档",
								...renderChat === void 0 ? {} : { renderChat },
								onBack: closeCanvas,
								beforeLeave: beforeLeaveDoc,
								autoFocus: selected.id === freshDocId,
								onWork: replaceWork
							}, selected.id) : null] }) : activeDomain.enabled ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EnabledDomain, {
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
			ctx.effect(() => ctx.locale.register(NS$2, {
				zh,
				en
			}), "dsh-matrix-studio: dictionaries");
			const t = ctx.locale.bind(NS$2);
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
					rebindDocSession: (workId, oldId, newId) => unwrap(studioCtx.remote.studio.rebindDocSession(workId, oldId, newId)),
					getDocAsset: (workId, assetId) => unwrap(studioCtx.remote.studio.getDocAsset(workId, assetId)),
					listDocFormats: () => unwrap(studioCtx.remote.studio.listDocFormats()),
					createDocWork: (opId, format, title, sessionId) => unwrap(studioCtx.remote.studio.createDocWork(opId, format, title, sessionId ?? "")),
					readDoc: (workId) => unwrap(studioCtx.remote.studio.readDoc(workId)),
					saveDocBlocks: (workId, edit) => unwrap(studioCtx.remote.studio.saveDocBlocks(workId, edit)),
					saveDocStructure: (workId, opId, epoch, baseDocRevision, blocks) => unwrap(studioCtx.remote.studio.saveDocStructure(workId, opId, epoch, baseDocRevision, blocks)),
					prepareDocTurn: (turn) => unwrap(studioCtx.remote.studio.prepareDocTurn(turn)),
					cancelDocTurn: (workId, requestId) => unwrap(studioCtx.remote.studio.cancelDocTurn(workId, requestId)),
					importDocImage: async (workId, dataUrl) => {
						const size = 256 * 1024;
						let handle = "";
						for (let i = 0; i < dataUrl.length; i += size) handle = await unwrap(studioCtx.remote.studio.uploadDocChunk(workId, handle, dataUrl.slice(i, i + size)));
						return unwrap(studioCtx.remote.studio.importDocImage(workId, handle));
					},
					getDocThumbnail: (workId, assetId) => unwrap(studioCtx.remote.studio.getDocThumbnail(workId, assetId)),
					prepareDocImages: async (workId, requestId) => {
						const images = await unwrap(studioCtx.remote.studio.prepareDocImages(workId, requestId));
						return Promise.all(images.map(async (image) => ({
							...image,
							handle: await unwrap(studioCtx.remote.studio.takeDocImage(workId, requestId, image.handle))
						})));
					},
					applyDocPatch: (workId, opId, requestId, proposal) => unwrap(studioCtx.remote.studio.applyDocPatch(workId, opId, requestId, proposal)),
					adoptDoc: (workId, opId, requestId, proposal) => unwrap(studioCtx.remote.studio.adoptDoc(workId, opId, requestId, proposal)),
					writeDocBodies: (workId, opId, expectedRevision, bodies, replace) => unwrap(studioCtx.remote.studio.writeDocBodies(workId, opId, expectedRevision, bodies, replace)),
					listDocVersions: (workId, cursor) => unwrap(studioCtx.remote.studio.listDocVersions(workId, cursor ?? Number.MAX_SAFE_INTEGER)),
					getDocVersion: (workId, n) => unwrap(studioCtx.remote.studio.getDocVersion(workId, n)),
					restoreDocVersion: (workId, n, baseDocRevision, opId) => unwrap(studioCtx.remote.studio.restoreDocVersion(workId, n, baseDocRevision, opId)),
					exportDoc: (workId, revision) => unwrap(studioCtx.remote.studio.exportDoc(workId, revision)),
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
					locale: NS$2,
					label: () => t("panel")
				}, StudioIcon));
				studioCtx.slots.inject("main", () => studioCtx.slots.register({
					name: "main",
					key: PANEL_ID,
					locale: NS$2,
					children: { "dsh-matrix-studio.doc-chat": {
						kind: "single",
						scope: "root"
					} },
					inject: () => api
				}, StudioMain));
				studioCtx.slots.inject("dsh-matrix-studio.doc-chat", () => studioCtx.slots.register({
					name: "dsh-matrix-studio.doc-chat",
					children: { "dsh-matrix-studio.doc-chat.body": {
						kind: "single",
						scope: "session"
					} },
					inject: () => ({ retain: (sessionId) => {
						const sessions = studioCtx.get("sessions", false);
						if (sessions === void 0 || typeof sessions.retain !== "function") return void 0;
						try {
							return sessions.retain(sessionId, {
								source: "matrixStudioDoc",
								facets: { conversation: true }
							});
						} catch {
							return;
						}
					} })
				}, DocChatSeat));
				studioCtx.slots.inject("dsh-matrix-studio.doc-chat.body", () => studioCtx.slots.register({
					name: "dsh-matrix-studio.doc-chat.body",
					inject: () => ({ stage: (sessionId, files) => {
						const conversation = studioCtx.get("conversation", false);
						if (conversation === void 0) return [];
						try {
							const ordinary = (studioCtx.get("sessions", false)?.binding?.(sessionId))?.session.getSnapshot?.().subagent == null;
							return conversation.createDrafts(sessionId, files, ordinary).map((draft) => draft.id);
						} catch {
							return [];
						}
					} })
				}, DocChatBody));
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