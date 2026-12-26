window.__ModuleLoader__.load({id:`dsh-matrix-studio`,factory:e=>{var t={exports:{}},n=t.exports;Object.defineProperty(n,Symbol.toStringTag,{value:`Module`});var r=Object.create,i=Object.defineProperty,a=Object.getOwnPropertyDescriptor,o=Object.getOwnPropertyNames,s=Object.getPrototypeOf,c=Object.prototype.hasOwnProperty,l=(e,t,n,r)=>{if(t&&typeof t==`object`||typeof t==`function`)for(var s=o(t),l=0,u=s.length,d;l<u;l++)d=s[l],!c.call(e,d)&&d!==n&&i(e,d,{get:(e=>t[e]).bind(null,d),enumerable:!(r=a(t,d))||r.enumerable});return e},u=(e,t,n)=>(n=e==null?{}:r(s(e)),l(t||!e||!e.__esModule?i(n,`default`,{value:e,enumerable:!0}):n,e));let d=e("react");d=u(d,1);let f=e("react/jsx-runtime"),p=e("react-dom"),m={focus:()=>!1,append:()=>!1,replace:()=>!1,attach:()=>!1},h=new Map;function g(e,t){return h.set(e,t),()=>{h.get(e)===t&&h.delete(e)}}function _(e){return h.get(e)??m}function v({workId:e,sessionId:t,zh:n,retain:r,renderSlot:i,SessionProvider:a}){let o=(0,d.useMemo)(()=>t&&r?r(t):void 0,[r,t]);(0,d.useEffect)(()=>()=>{o?.release()},[o]);let s=(e,t)=>(0,f.jsx)(`p`,{className:`ms-doc-chat-note`,children:n?e:t});return i===void 0||a===void 0?s(`当前宿主没有会话界面，仍可手写、保存和导出。`,`Chat is unavailable. Editing and export still work.`):o===void 0?s(`这篇文档还没有绑定会话。`,`This document has no linked session yet.`):(0,f.jsx)(a,{session:o,empty:()=>s(`会话暂不可用，正在等待恢复。`,`The session is unavailable. Waiting for it to reopen.`),children:i(`dsh-matrix-studio.doc-chat.body`,{workId:e,zh:n})})}function y({workId:e,zh:t,sessionId:n,useInput:r,inputActions:i,stage:a,renderFactorySlot:o}){let s=(0,d.useRef)(null),c=r?.(e=>e.draft)??``,l=(0,d.useRef)({draft:c,inputActions:i,stage:a,sessionId:n});return l.current={draft:c,inputActions:i,stage:a,sessionId:n},(0,d.useEffect)(()=>g(e,{focus:()=>{let e=s.current?.querySelector(`[contenteditable=true]`);return e?(e.focus(),!0):!1},append:e=>{let t=l.current.inputActions;if(t===void 0)return!1;let n=l.current.draft.trimEnd();return t.setDraft(n?`${n}\n\n${e}`:e),!0},replace:(e,t)=>{let n=l.current.inputActions;if(n===void 0)return!1;let r=l.current.draft;return r.includes(e)?(n.setDraft(t?r.split(e).join(t):r.split(e).join(``).replace(/\n{3,}/g,`

`).trimEnd()),!0):(t&&n.setDraft(r.trimEnd()?`${r.trimEnd()}\n\n${t}`:t),!0)},attach:e=>{let t=l.current.sessionId;if(l.current.stage===void 0||t===void 0)return!1;let n=l.current.stage(t,e);return n.length>0&&l.current.inputActions?.addAttachments(n)===!0}}),[e]),o===void 0?(0,f.jsx)(`p`,{className:`ms-doc-chat-note`,children:t?`当前宿主没有会话界面。`:`This host has no chat surface.`}):(0,f.jsx)(`div`,{ref:s,className:`ms-doc-chat-native`,"data-doc-chat":e,children:o(`conversation.content`,{variant:`embedded`,phase:`active`,hero:!1,onWorkspaceSelected:async()=>void 0},{fallback:(0,f.jsx)(`p`,{className:`ms-doc-chat-note`,children:t?`当前宿主没有会话界面。`:`This host has no chat surface.`})})})}function b({size:e=16,className:t}){return(0,f.jsx)(`svg`,{className:t,width:e,height:e,viewBox:`0 0 24 24`,"aria-hidden":`true`,children:(0,f.jsxs)(`g`,{fill:`currentColor`,children:[(0,f.jsx)(`rect`,{x:`3`,y:`3`,width:`7`,height:`7`,rx:`1.4`}),(0,f.jsx)(`rect`,{x:`14`,y:`3`,width:`7`,height:`7`,rx:`1.4`}),(0,f.jsx)(`rect`,{x:`3`,y:`14`,width:`7`,height:`7`,rx:`1.4`}),(0,f.jsx)(`rect`,{x:`14`,y:`14`,width:`7`,height:`7`,rx:`1.4`,opacity:`0.45`})]})})}let x={panel:`矩阵工坊`,emptyWorks:`还没有作品`,emptyWorksHint:`点「新作品」开始写这一渠道。`,loading:`正在读取作品`,noProfile:`没有当前 profile，作品先放不下`,untitled:`未命名`,newWork:`新作品`,workCreating:`正在新建…`,disabledDomain:`这一领域只登记了以后的站名，不能新建作品。`,comingSoon:`稍后开放`,stages:`站名`,works:`作品`,channels:`渠道`,pages:`页面`,catalog:`目录`,expand:`展开`,collapse:`收起`,backToWorks:`作品`,workStatus:`状态`,statusFilter:`按状态筛选`,emptyStatus:`这个状态还没有作品`,emptyStatusHint:`再点一次状态卡，回到本渠道的全部作品。`,configLead:`配置属于这个渠道，不会写进作品状态。`,createLead:`左边是这篇渠道的稿子。点中一块，再在右边说明怎么改。`,draft:`渲染稿`,talk:`本篇对话`,boundSession:`这场会话 {id}`,sessionMissing:`这场会话还没有绑上`,transcript:`对话记录`,noBlocks:`这篇还没有可点的块。`,emptyCover:`封面`,noBlockSelected:`还没有选中的块`,clearSelection:`清除`,askBlock:`对着选中的块说`,askPlaceholder:`这段再口语一点`,sendTurn:`调整这段`,acceptPatch:`接受`,rejectPatch:`放弃`,stalePatch:`这份替换已经过期，没有写入。`,turnUnavailable:`宿主还不能为这篇作品提交一轮，稿子没有改。`,turnFailed:`这一轮没有完成，稿子没有改。`,stopTurn:`停止生成`,mirrorEmpty:`还没有对话。说一句想怎么写。`,mirrorStreaming:`正在生成…`,talkReady:`待命中`,mirrorStopped:`已停止，保留下来的内容不再续写。`,mirrorSessionLost:`这场对话已经不在了。可以新建一场，或者继续用这篇稿子。`,mirrorRebuild:`新建一场对话`,mirrorSourceUpdated:`来源有更新，已按新版本另存。`,materialConfirmAsk:`这一轮会带上约 {n} 字素材一并发给模型，确认后发送。`,materialConfirmOk:`确认发送`,materialConfirmNeeded:`先确认这次要发送的素材。`,mirrorUnavailable:`本机没有可用的会话服务，改稿不会调用模型。`,adoptVersion:`采用为 v{n}`,adoptHint:`将用这一版替换当前正文（{from} → {to}）。旧版本仍可回退。`,adoptFailed:`这一版没有采用`,versionCurrent:`v{n} 当前`,versionPast:`v{n}`,versionReading:`正在看 v{n} · 不是当前版本`,previewSize:`字号`,previewStandard:`标准`,previewSmall:`小`,previewLarge:`大`,previewBackground:`底色`,previewWhite:`白底`,previewPaper:`纸色`,previewDark:`深色`,previewHint:`只影响这一处预览，不改正文。`,previewEmpty:`还没有正文。`,versionReadonly:`这一版只能看，正文没有被改动。`,versionRestore:`恢复为当前`,versionCompare:`对比`,versionCompareOff:`结束对比`,versionListFailed:`版本列表没有读到`,versionRestoreFailed:`这一版没有恢复`,versionAdded:`新增`,versionRemoved:`删去`,versionSame:`未变`,copyAsNew:`复制为新作品`,deliveredHint:`这篇已经写进草稿箱。要改就复制一份，原稿和回执都不动。`,copyFailed:`复制没有成功，原作品没有变。`,versions:`版本`,materialsTitle:`素材`,materialsLead:`拖进文件、粘贴云文档链接，或直接贴正文。素材存一份快照，之后链接改了也不影响这篇。`,materialsCount:`{n} 条`,materialLink:`云文档链接`,materialLinkPlaceholder:`粘贴飞书 / 腾讯文档 / 金山文档链接`,materialAddLink:`读取这条链接`,materialPaste:`粘贴正文`,materialAddPaste:`加入这段正文`,materialChars:`{n} 字`,materialTruncated:`节选`,materialRemove:`移除`,materialAdding:`正在取回素材…`,materialEstimate:`将发送约 {n} 字到当前模型`,materialNeedsConfirm:`首次带素材发送会先确认一次。`,materialAddFailed:`这条素材没有加进来`,materialRemoveFailed:`这条素材没有移除`,materialFailToolMissing:`没有检测到这个工具。仍可以贴本地文件或正文。`,materialFailLoggedOut:`工具没有登录，需要先登录或授权。`,materialFailNotConnected:`这个工具还没连接，去来源页连接一次。`,materialFailNotAuthorized:`没有访问权限，去来源页重新授权。`,materialFailDenied:`这个文档没有权限，或没有共享给这个账号。`,materialFailUnsupportedFormat:`这个文件读不了，可能格式不支持或已加密。`,materialFailUnsupportedLink:`这个链接不是可以读取的文档，换成贴正文。`,materialFailDriveRequired:`金山文档需要先指定所在驱动器。`,materialFailTooLarge:`素材太多或太大，先移除一两条再加。`,materialFailImageTooLarge:`这张图片超过上限（2MB），压缩后再加。`,materialFailImageUnsupported:`这张图片的格式不支持。`,materialFailOfficeUnavailable:`本机没有可用的 Office 解析引擎，先贴正文。`,materialFailUnreadable:`这个文件读不了。`,materialFailNetwork:`网络没有连上，稍后重试。`,materialFailFailed:`这次取回没有成功。`,evidence:`证据`,noEvidence:`这篇还没有留下证据。`,unavailable:`这一渠道还不可用，没有发起外部请求。`,unavailableShort:`未接入`,corruptWork:`无法读取作品 {id}`,createFailed:`这篇作品没有保存`,editWork:`编辑`,deleteWork:`删除`,saveEdit:`保存`,cancelEdit:`取消`,confirmDelete:`确认删除`,workTitle:`作品名称`,renameFailed:`这篇作品没有改名`,deleteFailed:`这篇作品没有删除`,domainMedia:`自媒体`,domainCommerce:`电商`,domainOffice:`工作台`,domainStock:`股票`,channelXhs:`小红书`,channelWx:`公众号`,channelDoc:`写文档`,docList:`我的文档`,docEmpty:`写下第一篇文档`,docNew:`新建文档`,docTitle:`文档名称`,docUntitled:`未命名文档`,docSearch:`搜索文档`,docClear:`清空搜索`,docNoResults:`没有匹配的文档`,docSort:`文档排序`,docRecent:`最近编辑`,docOldest:`最早编辑`,docMore:`更多`,docRename:`重命名`,docCopy:`复制`,docLoadFailed:`部分作品或文档列表无法读取。`,docReload:`重新加载`,docInvalidTitle:`标题不能超过 80 个字符，也不能包含控制字符。`,docFormat:`文档格式`,docHtml:`HTML`,docHtmlHint:`可直接编辑、导出`,docMarkdown:`Markdown（.md）`,docMarkdownHint:`轻量写作、所见即所得、导出 .md`,docWord:`Word（.docx）`,docWordHint:`原生 Word 读写、无损导出`,docPpt:`PPT（.pptx）`,docPptHint:`16:9 中文宽屏、逐页协作、无损导出`,wordFormatSoon:`二期开放 · Word 文档`,pptFormatSoon:`后续开放 · 演示文稿`,docFormatFailed:`无法获取可用的文档格式。`,docCreate:`创建 HTML`,docCreateMarkdown:`创建 Markdown`,docCreateWord:`创建 Word`,docCreatePpt:`创建 PPT`,docCreating:`正在创建…`,docCreateFailed:`未能创建文档，请重试。`,docOpen:`打开文档`,docOpenSource:`文档来源`,docOpenFile:`本地 HTML`,docOpenFileHint:`本机上的 .html / .htm`,docOpenMarkdown:`本地 Markdown`,docOpenMarkdownHint:`本机上的 .md / .markdown`,docOpenWord:`本地 Word`,docOpenWordHint:`本机上的 .docx（支持 .doc 升格）`,docOpenPpt:`本地 PPT`,docOpenPptHint:`本机上的 .pptx（支持 .ppt 升格）`,docOpenChoose:`选择 HTML 文件`,docOpenMarkdownChoose:`选择 Markdown 文件（.md / .markdown）`,docOpenWordChoose:`选择 Word 文件（.docx / .doc）`,docOpenPptChoose:`选择 PPT 文件（.pptx / .ppt）`,docOpenDrop:`点击，或把文件拖到这里`,docOpenReplace:`更换`,docOpenLink:`HTML 链接`,docOpenLinkHint:`别人发来的网页地址`,docOpenLinkPlaceholder:`https://`,docOpenAction:`打开`,docOpening:`正在打开…`,docOpenFailed:`未能打开这份文档，请重试。`,docOpenTooLarge:`这份文档超过 2MB，没有打开。`,docOpenWordTooLarge:`这份 Word 文档超过 20MB，没有打开。`,docOpenPptTooLarge:`这份 PPT 演示文稿超过 20MB，没有打开。`,docOpenEmpty:`这份 HTML 没有可写入的正文。`,docOpenMarkdownEmpty:`这份 Markdown 没有可写入的正文。`,docOpenNetwork:`链接没有打开，请稍后重试。`,docOpenNotHtml:`这个地址不是一份 HTML 页面。`,docOpenNotMarkdown:`这不是一份有效的 Markdown（.md）文件。`,docOpenNotDocx:`这不是一份有效的 Word（.docx）文件。`,docOpenNotPptx:`这不是一份有效的 PPT（.pptx）演示文稿。`,docOpenDocRequiresKit:`当前环境未启用旧版 .doc 转换引擎，请先另存为 .docx 后再打开。`,docOpenPptRequiresKit:`当前环境未启用旧版 .ppt 转换引擎，请先在 PowerPoint / WPS 中另存为 .pptx 后再打开。`,docOpenType:`PPT 暂不支持打开，将在后续版本开放。`,pageConfig:`配置`,pageCreate:`创作`,pageSources:`来源`,sourcesLead:`这里的工具决定素材能从哪来。缺一个也照样能写：本地文件和粘贴的正文一直可用。`,sourcesHint:`安装与授权在宿主的插件页完成，这里只显示状态。`,toolsCloudGroup:`云文档`,toolsLocalGroup:`本机`,toolsRecheck:`重新检测`,toolsChecking:`正在检测…`,toolsCheckFailed:`这次检测没有完成，显示的是上次结果。`,toolsCheckedAt:`检测于 {time}`,toolOffice:`Office 文档解析`,toolFeishu:`飞书文档`,toolTencent:`腾讯文档`,toolWps:`金山文档`,toolImage:`图片`,toolReady:`可用`,toolNeedsAuth:`待授权`,toolNotInstalled:`未安装`,toolUnavailable:`不可用`,toolReadyHint:`可以直接读取。`,toolNeedsAuthHint:`工具在，账号还没授权。授权时会打开浏览器。`,toolMissingHint:`没有检测到这个工具。仍可以贴本地文件或正文。`,toolOfficeReady:`Word、Excel、PPT、PDF 都能读。`,toolOfficeMissing:`本机没有可用的解析引擎，装不装插件都一样。先贴正文。`,toolImageHint:`JPG / PNG / WebP，单张不超过 2MB。`,toolWpsViaCli:`走命令行工具，已安装。`,toolWpsViaMcp:`走 MCP 服务，已保存令牌。`,toolAuthorize:`去授权`,toolInstall:`去安装`,toolInstallCli:`安装命令行工具`,toolUseMcp:`改用 MCP 令牌`,toolOpenPluginsManual:`宿主没有提供跳转入口，请自己打开插件页处理。`,officeEngineLabel:`解析方式`,officeEngineHost:`本机引擎`,officeEngineWps:`金山命令行`,officeEngineTencent:`腾讯云`,officeWpsReady:`已登录。本地文档会先上传到你的金山云盘，解析完就删除。`,officeTencentReady:`已保存密钥。本地文档会发到腾讯云解析。`,officeWpsMissing:`还没有安装金山命令行工具。装好后重新检测。`,officeWpsNoApp:`还没绑定金山应用。绑定会打开浏览器。`,officeWpsLoggedOut:`金山命令行还没登录。登录会打开浏览器。`,officeTencentNoSecret:`还没填写腾讯云密钥。`,officeLogin:`登录授权`,officeBind:`绑定应用`,officeAuthWaiting:`在浏览器里完成授权，这一页会自己更新。`,officeAuthFailed:`授权没有完成。可以再试一次。`,officeAuthExpired:`授权码过期了。再试一次。`,officeAuthDone:`授权完成。`,officeOpenAuth:`打开授权页面`,officeAuthCode:`验证码 {code}`,officeTencentId:`SecretId`,officeTencentKey:`SecretKey`,officeTencentRegion:`地域`,officeTencentSave:`保存密钥`,officeTencentSaved:`密钥已保存在本机，不会写入作品。`,officeTencentSaveFailed:`密钥没有保存。`,officeRegionGuangzhou:`广州`,officeRegionBeijing:`北京`,officeTencentLead:`用来解析本机的 Word、Excel、PPT 和 PDF。单文件不超过 6MB。`,pageBoard:`数据看板`,statusDrafting:`创作中`,statusPending:`待确认`,statusDelivered:`已交付`,statusReview:`待复核`,docActivityRunning:`执行中`,docActivityWaiting:`等待确认`,docActivityRunningCount:`{count} 个任务执行中`,install:`安装状态`,login:`登录状态`,installed:`已安装`,notInstalled:`未安装`,loggedIn:`已登录`,loggedOut:`未登录`,nickname:`昵称`,installAction:`安装`,installNeedsRuntime:`安装没有完成，缺少{runtime}`,loginAction:`扫码登录`,logoutAction:`退出`,loginAgain:`重新登录`,loginTimeout:`登录超时。可以重新登录。`,qrAlt:`登录二维码`,failureCaptcha:`遇到验证码或安全验证，已停止。`,failureLoggedOut:`登录已失效。请回到配置页登录。`,openConfig:`去配置页`,deliver:`交付`,confirmSubmit:`确认提交`,deliverNeedsClean:`还有未接受的修改，先接受或放弃后再交付。`,publishReady:`已填到发布页，尚未提交。`,publishAccount:`账号`,publishBody:`正文`,reviewStopped:`已提交但没有成功信号。这篇进入待复核，不会自动重试。`,appId:`AppID`,appSecret:`AppSecret`,accountSection:`账号`,credentialHint:`留空不会覆盖已保存的密钥。要去掉 AppID 和 AppSecret，先点清空再保存。`,credentialPair:`AppID 和 AppSecret 要成对填写。只更换密钥时，不用重填 AppID。`,wxConfigLead:`上面是当前公众号。名称、密钥和草稿默认跟着这个号。下面的小程序是整个 profile 一份。`,wxConfigEmpty:`还没有公众号。`,wxConfigEmptyHint:`名称、AppID、AppSecret 和草稿默认都跟着账号。密钥在添加账号时填写，这一页不再重复要一遍。`,accountIdentityHint:`密钥在添加这个号时已经保存，这里只显示末四位。要换密钥再点更换。要去掉这个号，用移除。`,draftAccountHint:`只用于这个号的草稿箱。添加账号时不填这些。`,replaceSecret:`更换密钥`,replaceAppId:`更换 AppID`,secretKeep:`留空并保存，则继续用现在的密钥。`,addAccountHint:`AppID 和 AppSecret 在这里填写。草稿默认等账号加上后，再到配置页写。`,clearCredentials:`清空`,undoClear:`取消清空`,clearCredentialsPending:`保存后会去掉已保存的 AppID 和 AppSecret。`,clearMiniPending:`保存后会去掉已保存的小程序 AppID 和 AppSecret。`,fansOnlyNeedsComment:`先开启留言`,saveCredentials:`保存`,saveAccount:`保存账号`,saveMini:`保存小程序`,appIdMasked:`AppID · {mask}`,secretMasked:`AppSecret 只写 · {mask}`,probeOk:`可以写入草稿箱`,probeCredentials:`密钥不正确。请核对 AppID 和 AppSecret。`,probePermission:`这个账号不能写草稿。`,probeWhitelist:`请到公众平台检查 IP 白名单。`,probePlatform:`{detail}`,probeNetwork:`没有连上微信接口。`,probeUnconfigured:`还没有保存 AppID 和 AppSecret。`,writeDraft:`写入草稿箱`,uploadCover:`上传封面`,coverChosen:`已选择封面`,needCover:`请先上传封面。没有封面不会写入草稿箱。`,draftUnavailable:`探测未通过，不能写入草稿箱。`,draftSaved:`已写入草稿箱 {id}`,draftUnread:`草稿已经在草稿箱里，排版还没核对上。`,draftRecheck:`重新核对`,draftStyleChanged:`草稿已经写入，但有些排版没有留下。`,diffMissingBold:`加粗没有被保留`,diffMissingItalic:`斜体没有被保留`,diffMissingLink:`链接没有被保留`,diffMissingStyle:`有一处文字样式没有被保留`,diffMissingBlock:`有一段内容没有被保留`,diffTextChanged:`有一段文字被改过`,diffImageLost:`有一张图片没有被保留`,styleUnverified:`这个号还没验证过排版。仍可以写入，写入后会再核对一次。`,styleVerify:`验证排版`,styleVerified:`这个号的排版已经核对过。`,styleVerifyFailed:`这次没能核对排版。`,linksPlain:`这个号留不住外链，预览和写入都会把它显示成普通文字。`,draftFailed:`草稿没有写入。`,draftEmpty:`标题或正文是空的，没有写入草稿箱。`,draftStop:`写入草稿箱后停住，不发表。`,authorLabel:`作者`,digestLabel:`摘要`,digestPlaceholder:`留空则取首段前 54 字`,contentSourceUrl:`原文链接`,openComment:`开启留言`,fansOnlyComment:`仅粉丝可留言`,draftDefaults:`写入草稿箱`,miniProgram:`小程序`,miniHint:`整个 profile 一份，不跟着公众号切换。只用于数据看板。留空不会覆盖已保存的密钥。`,mpAppId:`小程序 AppID`,mpAppSecret:`小程序 AppSecret`,mpSaved:`小程序密钥已保存。`,sourceUrlInvalid:`原文链接需要以 http:// 或 https:// 开头。`,sourceUrl:`这篇原文链接`,sourceUrlHint:`留空则用配置里的原文链接。`,draftVersion:`当前版本 v{n}`,draftStaleVersion:`正文已经变过一版，再点一次确认后写入。`,boardLead:`近 7 天，截止到昨天。草稿箱里的稿子没有阅读数。`,boardRefresh:`刷新`,boardOfficial:`公众号`,boardMini:`小程序`,boardNewUser:`新增关注`,boardCancelUser:`取消关注`,boardNetUser:`净增`,boardCumulate:`累计用户`,boardDrafts:`本机草稿`,boardReadCount:`阅读次数`,boardReadUser:`阅读人数`,boardShare:`分享`,boardFav:`收藏`,boardOri:`原文阅读`,boardNoArticles:`这几天没有图文数据。`,boardSessions:`打开次数`,boardVisitPv:`访问次数`,boardVisitUv:`访问人数`,boardVisitNew:`新用户`,boardStayUv:`人均停留（秒）`,boardStaySession:`次均停留（秒）`,boardDepth:`访问深度`,boardRetainNew:`新增次日留存`,boardRetainActive:`活跃次日留存`,boardPages:`昨天访问最多的页面`,boardPagePath:`路径`,boardPagePv:`次数`,boardPageUv:`人数`,boardNoPages:`昨天没有页面数据。`,boardMiniEmpty:`还没有保存小程序的 AppID 和 AppSecret。`,boardOfficialEmpty:`还没有保存公众号的 AppID 和 AppSecret。`,boardRange:`{begin} 至 {end}`,boardLoading:`正在读取数据`,boardFailed:`数据没有取到。`,boardPermission:`这个账号没有数据接口权限。`,noSelection:`选择一篇作品，或新建一篇。`,stageCommercePool:`候选池`,stageCommerceScreen:`初筛`,stageCommerceComments:`评论分析`,stageCommerceDecision:`选品决策`,stageCommerceListing:`Listing`,stageCommerceImages:`图片方案`,stageOfficeInbox:`素材入库`,stageOfficePoints:`要点提炼`,stageOfficeDraft:`文稿`,stageOfficeDeck:`演示结构`,stageOfficeExport:`导出`,addAccount:`添加账号`,switchAccount:`切换账号`,accountMenu:`公众号账号`,accountName:`名称`,thisAccountEmpty:`这个账号还没有作品`,addAccountFirst:`先添加一个公众号，作品会归到它名下。`,removeAccount:`移除账号`,removeAccountBlocked:`还有 {count} 篇作品，先删除后再移除。`,removeAccountConfirm:`将删除本机保存的 AppSecret 和这个号的草稿默认。微信草稿箱里的稿不会被撤回。`,duplicateAppId:`这个 AppID 已经在列表里。`,appIdLocked:`已有作品，AppID 已锁定。`,hasWorks:`还有作品，不能移除这个号。`,removeAccountNow:`确认移除`,briefTitle:`这一篇要写什么`,briefLead:`写清主题就能开始，其余留空也行。`,briefRequired:`必填`,briefTopicHint:`一句话就好，比如「第一次买洗碗机先量什么」`,briefStartHint:`把选题交给助手，起草第一版`,startInstruction:`请按上面的选题写第一版。`,materialsAdd:`添加素材`,materialsEmpty:`还没有素材。粘贴链接或正文，写稿时会带上。`,workChars:`{n} 字`,stepsLabel:`写稿进度`,stepBrief:`选题`,stepDraft:`起草`,stepPolish:`定稿`,stepDeliver:`写入草稿箱`,assistant:`创作助手`,assistantLead:`改哪一段、往哪个方向改，都可以直接说。`,toolDetail:`详情`,quickFirst:`先写第一版`,quickTighten:`整体再收紧一点`,quickVoice:`开头再口语一点`,previewToggle:`手机预览`,previewToggleHint:`375 宽，和草稿箱一致`,viewSwitch:`稿件视图`,draftGateTitle:`交付到草稿箱`,draftGateHint:`核对封面和来源，再写进公众号后台。`,briefTopic:`主题`,briefRequirements:`要求`,briefAudience:`受众`,briefTone:`语气`,briefLength:`篇幅`,briefTopicRequired:`主题不能为空`,briefTopicTooLong:`主题最多 {max} 字`,briefSaveFailed:`选题没有保存`,briefCollapse:`收起选题`,briefEdit:`改选题`,briefSave:`保存选题`,briefStart:`开始写`,briefContinue:`继续改`,briefOnlyNextTurn:`改选题只影响下一轮，正文不会自动重写。`,briefDefaults:`留空时：信息清楚、语气平实；普通读者；克制可信；1000–1500 字。`,briefMoreOptions:`写作要求与受众（选填）`,sheetEmptyTitle:`成稿将在这里排版呈现`,sheetEmptyHint:`在上方填好选题并点击「开始写」，或直接向左侧助手说明想法。`,coverDropTitle:`点击上传封面图`,coverDropHint:`支持 JPG / PNG，2MB 以内`,coverReplace:`更换封面`,draftGateFold:`定稿后可配置封面、摘要并写入草稿箱`,composerKeyHint:`Enter 发送 · Shift+Enter 换行`,tonePlain:`克制可信`,toneWarm:`温和亲切`,toneSharp:`直接犀利`,tonePlayful:`轻松有趣`,lengthShort:`800–1000 字`,lengthStandard:`1000–1500 字`,lengthLong:`1500–2200 字`},S={panel:`Matrix Studio`,emptyWorks:`No works yet`,emptyWorksHint:`Choose New work to start one for this channel.`,loading:`Loading works`,noProfile:`No active profile, so works cannot be saved yet`,untitled:`Untitled`,newWork:`New work`,workCreating:`Creating…`,disabledDomain:`This domain only lists its future stations. A work cannot be created.`,comingSoon:`Opens later`,stages:`Stations`,works:`Works`,channels:`Channels`,pages:`Pages`,catalog:`Catalog`,expand:`Expand `,collapse:`Collapse `,backToWorks:`Works`,workStatus:`Status`,statusFilter:`Filter by status`,emptyStatus:`No work in this status`,emptyStatusHint:`Choose the status card again to show every work of the channel.`,configLead:`Config belongs to the channel and is not stored as a work’s state.`,createLead:`The channel draft is on the left. Select a block, then say how to change it.`,draft:`Draft`,talk:`This work’s conversation`,boundSession:`Session {id}`,sessionMissing:`This work has no session yet`,transcript:`Transcript`,noBlocks:`This work has no blocks to select yet.`,emptyCover:`Cover`,noBlockSelected:`No block selected`,clearSelection:`Clear`,askBlock:`Tell it about the selected block`,askPlaceholder:`Make this more conversational`,sendTurn:`Revise this`,acceptPatch:`Accept`,rejectPatch:`Reject`,stalePatch:`This replacement is stale and was not written.`,turnUnavailable:`The host cannot submit a turn for this work yet, so the draft is unchanged.`,turnFailed:`This turn did not finish, and the draft is unchanged.`,stopTurn:`Stop generating`,mirrorEmpty:`No conversation yet. Say how it should be written.`,mirrorStreaming:`Generating…`,talkReady:`Ready`,mirrorStopped:`Stopped. What arrived stays, and nothing continues from it.`,mirrorSessionLost:`This conversation is gone. Start a new one, or keep using this draft.`,mirrorRebuild:`Start a new conversation`,mirrorSourceUpdated:`The source changed; the new version was stored separately.`,materialConfirmAsk:`This turn carries about {n} characters of material to the model. Confirm to send.`,materialConfirmOk:`Confirm and send`,materialConfirmNeeded:`Confirm the material for this turn first.`,mirrorUnavailable:`This host has no session service, so edits do not call a model.`,adoptVersion:`Adopt as v{n}`,adoptHint:`This replaces the current body ({from} → {to}). Earlier versions stay available.`,adoptFailed:`That version was not adopted.`,versionCurrent:`v{n} current`,versionPast:`v{n}`,versionReading:`Reading v{n} · not the current version`,previewSize:`Size`,previewStandard:`Standard`,previewSmall:`Small`,previewLarge:`Large`,previewBackground:`Background`,previewWhite:`White`,previewPaper:`Paper`,previewDark:`Dark`,previewHint:`Affects this preview only; the body is unchanged.`,previewEmpty:`No body yet.`,versionReadonly:`This version is read-only; the body has not been changed.`,versionRestore:`Restore as current`,versionCompare:`Compare`,versionCompareOff:`End comparison`,versionListFailed:`The version list could not be read.`,versionRestoreFailed:`That version was not restored.`,versionAdded:`Added`,versionRemoved:`Removed`,versionSame:`Unchanged`,copyAsNew:`Copy as a new work`,deliveredHint:`This article is already in the draft box. Copy it to revise; the original and its receipt stay as they are.`,copyFailed:`The copy did not happen, and the original is unchanged.`,versions:`Versions`,materialsTitle:`Materials`,materialsLead:`Drop a file, paste a cloud document link, or paste the body. A snapshot is kept, so a later edit to the link does not change this piece.`,materialsCount:`{n}`,materialLink:`Cloud document link`,materialLinkPlaceholder:`Paste a Feishu, Tencent Docs, or Kingsoft link`,materialAddLink:`Read this link`,materialPaste:`Paste text`,materialAddPaste:`Add this text`,materialChars:`{n} characters`,materialTruncated:`Excerpt`,materialRemove:`Remove`,materialAdding:`Fetching the material…`,materialEstimate:`About {n} characters will be sent to the current model`,materialNeedsConfirm:`The first send with materials asks once before going out.`,materialAddFailed:`That material was not added.`,materialRemoveFailed:`That material was not removed.`,materialFailToolMissing:`That tool was not found. Local files and pasted text still work.`,materialFailLoggedOut:`The tool is signed out. Sign in or authorize it first.`,materialFailNotConnected:`That tool is not connected yet. Connect it on the Sources page.`,materialFailNotAuthorized:`No access. Authorize again on the Sources page.`,materialFailDenied:`No permission on that document, or it is not shared with this account.`,materialFailUnsupportedFormat:`That file cannot be read. It may be unsupported or encrypted.`,materialFailUnsupportedLink:`That link is not a readable document. Paste the body instead.`,materialFailDriveRequired:`A Kingsoft document needs its drive first.`,materialFailTooLarge:`There are too many or too large materials. Remove one first.`,materialFailImageTooLarge:`That image is over the 2 MB limit. Compress it first.`,materialFailImageUnsupported:`That image format is not supported.`,materialFailOfficeUnavailable:`This host has no Office converter. Paste the body instead.`,materialFailUnreadable:`That file cannot be read.`,materialFailNetwork:`The network did not answer. Try again later.`,materialFailFailed:`That material did not come back.`,evidence:`Evidence`,noEvidence:`This draft has no evidence yet.`,unavailable:`This channel is unavailable, and no external request was made.`,unavailableShort:`Not connected`,corruptWork:`Cannot read work {id}`,createFailed:`This work was not saved`,editWork:`Edit`,deleteWork:`Delete`,saveEdit:`Save`,cancelEdit:`Cancel`,confirmDelete:`Confirm delete`,workTitle:`Work title`,renameFailed:`This work was not renamed`,deleteFailed:`This work was not deleted`,domainMedia:`Self-media`,domainCommerce:`Commerce`,domainOffice:`Workbench`,domainStock:`Stocks`,channelXhs:`Xiaohongshu`,channelWx:`WeChat Official Account`,channelDoc:`Write documents`,docList:`My documents`,docEmpty:`Write your first document`,docNew:`New document`,docTitle:`Document name`,docUntitled:`Untitled document`,docSearch:`Search documents`,docClear:`Clear search`,docNoResults:`No matching documents`,docSort:`Sort documents`,docRecent:`Recently edited`,docOldest:`Oldest edit first`,docMore:`More`,docRename:`Rename`,docCopy:`Duplicate`,docLoadFailed:`Some works or the document list could not be loaded.`,docReload:`Reload`,docInvalidTitle:`Use up to 80 characters with no control characters.`,docFormat:`Document format`,docHtml:`HTML`,docHtmlHint:`Edit and export directly`,docMarkdown:`Markdown (.md)`,docMarkdownHint:`Lightweight writing, WYSIWYG & .md export`,docWord:`Word (.docx)`,docWordHint:`Native Word read/write & lossless export`,docPpt:`PPT (.pptx)`,docPptHint:`16:9 widescreen, slide editing & lossless export`,wordFormatSoon:`Phase 2 · Word documents`,pptFormatSoon:`Later phase · Presentations`,docFormatFailed:`Available document formats could not be loaded.`,docCreate:`Create HTML`,docCreateMarkdown:`Create Markdown`,docCreateWord:`Create Word`,docCreatePpt:`Create PPT`,docCreating:`Creating…`,docCreateFailed:`Could not create the document. Please try again.`,docOpen:`Open document`,docOpenSource:`Document source`,docOpenFile:`Local HTML`,docOpenFileHint:`An .html / .htm file on this computer`,docOpenMarkdown:`Local Markdown`,docOpenMarkdownHint:`An .md / .markdown file on this computer`,docOpenWord:`Local Word`,docOpenWordHint:`A .docx file on this computer (.doc upgrades when available)`,docOpenPpt:`Local PPT`,docOpenPptHint:`A .pptx file on this computer (.ppt upgrades when available)`,docOpenChoose:`Choose an HTML file`,docOpenMarkdownChoose:`Choose a Markdown file (.md / .markdown)`,docOpenWordChoose:`Choose a Word file (.docx / .doc)`,docOpenPptChoose:`Choose a PPT file (.pptx / .ppt)`,docOpenDrop:`Click, or drop a file here`,docOpenReplace:`Replace`,docOpenLink:`HTML link`,docOpenLinkHint:`A page address someone sent you`,docOpenLinkPlaceholder:`https://`,docOpenAction:`Open`,docOpening:`Opening…`,docOpenFailed:`Could not open this document. Please try again.`,docOpenTooLarge:`This document is over 2MB and was not opened.`,docOpenWordTooLarge:`This Word document is over 20MB and was not opened.`,docOpenPptTooLarge:`This presentation is over 20MB and was not opened.`,docOpenEmpty:`This HTML has no body to keep.`,docOpenMarkdownEmpty:`This Markdown file has no body to keep.`,docOpenNetwork:`The link did not open. Try again later.`,docOpenNotHtml:`That address is not an HTML page.`,docOpenNotMarkdown:`That file is not a valid Markdown (.md) document.`,docOpenNotDocx:`That file is not a valid Word (.docx) document.`,docOpenNotPptx:`That file is not a valid PowerPoint (.pptx) presentation.`,docOpenDocRequiresKit:`Legacy .doc conversion is unavailable here. Please save it as .docx first.`,docOpenPptRequiresKit:`Legacy .ppt conversion is unavailable here. Please save it as .pptx first.`,docOpenType:`PPT files are not supported yet and will arrive in a later phase.`,pageConfig:`Config`,pageCreate:`Create`,pageSources:`Sources`,sourcesLead:`These tools decide where materials can come from. Missing one still lets you write: local files and pasted text always work.`,sourcesHint:`Install and authorize on the host plugin page; this page only reports state.`,toolsCloudGroup:`Cloud documents`,toolsLocalGroup:`This machine`,toolsRecheck:`Check again`,toolsChecking:`Checking…`,toolsCheckFailed:`This check did not finish; the previous result is shown.`,toolsCheckedAt:`Checked {time}`,toolOffice:`Office documents`,toolFeishu:`Feishu`,toolTencent:`Tencent Docs`,toolWps:`Kingsoft Docs`,toolImage:`Images`,toolReady:`Ready`,toolNeedsAuth:`Needs sign-in`,toolNotInstalled:`Not installed`,toolUnavailable:`Unavailable`,toolReadyHint:`Reads directly.`,toolNeedsAuthHint:`The tool is here but the account is not authorized. Authorization opens a browser.`,toolMissingHint:`This tool was not found. Local files and pasted text still work.`,toolOfficeReady:`Word, Excel, PowerPoint, and PDF all read.`,toolOfficeMissing:`No converter on this host. Installing the plugin does not change that; paste the body instead.`,toolImageHint:`JPG / PNG / WebP, under 2 MB each.`,toolWpsViaCli:`Through the command-line tool, installed.`,toolWpsViaMcp:`Through the MCP service, token saved.`,toolAuthorize:`Authorize`,toolInstall:`Install`,toolInstallCli:`Install the CLI`,toolUseMcp:`Use an MCP token`,toolOpenPluginsManual:`This host offers no shortcut; open its plugin page yourself.`,officeEngineLabel:`Parser`,officeEngineHost:`On this computer`,officeEngineWps:`Kingsoft CLI`,officeEngineTencent:`Tencent Cloud`,officeWpsReady:`Signed in. A local file is uploaded to your Kingsoft drive and removed after parsing.`,officeTencentReady:`Key saved. A local file is sent to Tencent Cloud for parsing.`,officeWpsMissing:`The Kingsoft command-line tool is not installed. Install it, then check again.`,officeWpsNoApp:`The Kingsoft app is not bound yet. Binding opens a browser.`,officeWpsLoggedOut:`The Kingsoft tool is not signed in. Signing in opens a browser.`,officeTencentNoSecret:`The Tencent Cloud key is not saved yet.`,officeLogin:`Sign in`,officeBind:`Bind the app`,officeAuthWaiting:`Finish in the browser. This page updates on its own.`,officeAuthFailed:`Authorization did not finish. Try again.`,officeAuthExpired:`The code expired. Try again.`,officeAuthDone:`Authorization finished.`,officeOpenAuth:`Open the authorization page`,officeAuthCode:`Code {code}`,officeTencentId:`SecretId`,officeTencentKey:`SecretKey`,officeTencentRegion:`Region`,officeTencentSave:`Save key`,officeTencentSaved:`The key stays on this computer and is not written into a work.`,officeTencentSaveFailed:`The key was not saved.`,officeRegionGuangzhou:`Guangzhou`,officeRegionBeijing:`Beijing`,officeTencentLead:`Parses local Word, Excel, PowerPoint, and PDF files. One file, up to 6 MB.`,pageBoard:`Data`,statusDrafting:`Drafting`,statusPending:`Needs confirmation`,statusDelivered:`Delivered`,statusReview:`Needs review`,docActivityRunning:`Running`,docActivityWaiting:`Waiting for confirmation`,docActivityRunningCount:`{count} running`,install:`Install`,login:`Sign-in`,installed:`Installed`,notInstalled:`Not installed`,loggedIn:`Signed in`,loggedOut:`Signed out`,nickname:`Name`,installAction:`Install`,installNeedsRuntime:`Install did not finish. Missing {runtime}.`,loginAction:`Scan to sign in`,logoutAction:`Log out`,loginAgain:`Sign in again`,loginTimeout:`Sign-in timed out. You can start again.`,qrAlt:`Sign-in QR code`,failureCaptcha:`A captcha or security check appeared, so this stopped.`,failureLoggedOut:`Sign-in expired. Go back to Config to sign in.`,openConfig:`Open Config`,deliver:`Deliver`,confirmSubmit:`Confirm submit`,deliverNeedsClean:`Accept or reject the open edits before delivering.`,publishReady:`Filled on the publish page. Nothing has been submitted.`,publishAccount:`Account`,publishBody:`Body`,reviewStopped:`Submit was clicked without a success signal. This work needs review and will not be retried.`,appId:`AppID`,appSecret:`AppSecret`,accountSection:`Account`,credentialHint:`A blank pair keeps the saved credentials. Clear, then save, to remove the AppID and AppSecret.`,credentialPair:`Enter the AppID and the AppSecret together. Replacing only the secret does not require the AppID.`,wxConfigLead:`The account above owns the name, credentials, and draft defaults. The mini program below is one for the whole profile.`,wxConfigEmpty:`No official account yet.`,wxConfigEmptyHint:`The name, AppID, AppSecret, and draft defaults belong to an account. Credentials are entered when you add the account, not again on this page.`,accountIdentityHint:`The secret was saved when this account was added. Only the last four characters are shown. Replace it to change the secret. Remove the account to drop it.`,draftAccountHint:`Used only when writing this account’s draft box. These are not part of adding an account.`,replaceSecret:`Replace secret`,replaceAppId:`Replace AppID`,secretKeep:`Leave this blank to keep the current secret.`,addAccountHint:`Enter the AppID and AppSecret here. Draft defaults are filled on the config page after the account exists.`,clearCredentials:`Clear`,undoClear:`Undo clear`,clearCredentialsPending:`Save will remove the stored AppID and AppSecret.`,clearMiniPending:`Save will remove the stored mini program AppID and AppSecret.`,fansOnlyNeedsComment:`Turn on comments first`,saveCredentials:`Save`,saveAccount:`Save account`,saveMini:`Save mini program`,appIdMasked:`AppID · {mask}`,secretMasked:`AppSecret write-only · {mask}`,probeOk:`Drafts can be written`,probeCredentials:`The credentials are wrong. Check the AppID and AppSecret.`,probePermission:`This account cannot write drafts.`,probeWhitelist:`Check the IP whitelist in the WeChat admin.`,probePlatform:`{detail}`,probeNetwork:`The WeChat API could not be reached.`,probeUnconfigured:`No AppID and AppSecret have been saved.`,writeDraft:`Write to draft box`,uploadCover:`Upload cover`,coverChosen:`Cover selected`,needCover:`Upload a cover first. The draft API is not called without one.`,draftUnavailable:`The probe did not pass, so the draft box stays closed.`,draftSaved:`Written to the draft box {id}`,draftUnread:`The draft is in the box, and the layout has not been checked yet.`,draftRecheck:`Check again`,draftStyleChanged:`The draft was written, and some of the layout did not stay.`,diffMissingBold:`Bold text was not kept`,diffMissingItalic:`Italic text was not kept`,diffMissingLink:`A link was not kept`,diffMissingStyle:`A text style was not kept`,diffMissingBlock:`A passage was not kept`,diffTextChanged:`Some wording was changed`,diffImageLost:`A picture was not kept`,styleUnverified:`This account has not had its layout checked. You can still write, and the layout is checked again after writing.`,styleVerify:`Check layout`,styleVerified:`This account’s layout has been checked.`,styleVerifyFailed:`The layout could not be checked this time.`,linksPlain:`This account does not keep outside links. Preview and writing both show them as ordinary text.`,draftFailed:`The draft was not written.`,draftEmpty:`The title or body is empty, so nothing was written.`,draftStop:`Writing stops at the draft box. Nothing is published.`,authorLabel:`Author`,digestLabel:`Summary`,digestPlaceholder:`Leave blank to use the first 54 characters`,contentSourceUrl:`Source link`,openComment:`Open comments`,fansOnlyComment:`Followers only`,draftDefaults:`Draft box`,miniProgram:`Mini program`,miniHint:`One pair for the whole profile. It does not follow the official account. Used only by the data board. A blank pair keeps the saved secret.`,mpAppId:`Mini program AppID`,mpAppSecret:`Mini program AppSecret`,mpSaved:`Mini program credentials are saved.`,sourceUrlInvalid:`The source link has to start with http:// or https://.`,sourceUrl:`Source link for this article`,sourceUrlHint:`Leave this blank to use the link from Config.`,draftVersion:`Current version v{n}`,draftStaleVersion:`The body changed since you confirmed. Confirm once more to write it.`,boardLead:`The last 7 days, through yesterday. Drafts have no read counts.`,boardRefresh:`Refresh`,boardOfficial:`Official account`,boardMini:`Mini program`,boardNewUser:`New followers`,boardCancelUser:`Unfollows`,boardNetUser:`Net`,boardCumulate:`Total followers`,boardDrafts:`Drafts on this machine`,boardReadCount:`Reads`,boardReadUser:`Readers`,boardShare:`Shares`,boardFav:`Saves`,boardOri:`Source reads`,boardNoArticles:`No article figures in this range.`,boardSessions:`Opens`,boardVisitPv:`Visits`,boardVisitUv:`Visitors`,boardVisitNew:`New visitors`,boardStayUv:`Time per visitor (s)`,boardStaySession:`Time per open (s)`,boardDepth:`Visit depth`,boardRetainNew:`New-visitor return`,boardRetainActive:`Active-visitor return`,boardPages:`Most visited pages yesterday`,boardPagePath:`Path`,boardPagePv:`Visits`,boardPageUv:`Visitors`,boardNoPages:`No page figures for yesterday.`,boardMiniEmpty:`No mini program AppID and AppSecret have been saved.`,boardOfficialEmpty:`No official account AppID and AppSecret have been saved.`,boardRange:`{begin} to {end}`,boardLoading:`Loading figures`,boardFailed:`The figures were not loaded.`,boardPermission:`This account cannot read data.`,noSelection:`Select a work, or create one.`,stageCommercePool:`Candidate pool`,stageCommerceScreen:`First pass`,stageCommerceComments:`Review analysis`,stageCommerceDecision:`Product decision`,stageCommerceListing:`Listing`,stageCommerceImages:`Image plan`,stageOfficeInbox:`Source inbox`,stageOfficePoints:`Key points`,stageOfficeDraft:`Draft`,stageOfficeDeck:`Deck structure`,stageOfficeExport:`Export`,addAccount:`Add account`,switchAccount:`Switch account`,accountMenu:`Official accounts`,accountName:`Name`,thisAccountEmpty:`This account has no works yet`,addAccountFirst:`Add an official account first. Works will belong to it.`,removeAccount:`Remove account`,removeAccountBlocked:`{count} works are still here. Delete them before removing the account.`,removeAccountConfirm:`This deletes the saved AppSecret and this account’s draft defaults. Drafts already in WeChat stay there.`,duplicateAppId:`This AppID is already in the list.`,appIdLocked:`This account has works, so the AppID stays locked.`,hasWorks:`This account still has works, so it cannot be removed.`,removeAccountNow:`Remove it`,briefTitle:`What this piece is about`,briefLead:`A topic is enough to start. Everything else can stay blank.`,briefRequired:`Required`,briefTopicHint:`One line is enough, e.g. “what to measure before buying a dishwasher”.`,briefStartHint:`Hand the topic to the assistant and draft the first version`,startInstruction:`Write the first version from the topic above.`,materialsAdd:`Add material`,materialsEmpty:`No material yet. A link or pasted text will be sent with the draft.`,workChars:`{n} characters`,stepsLabel:`Writing progress`,stepBrief:`Topic`,stepDraft:`Draft`,stepPolish:`Polish`,stepDeliver:`Draft box`,assistant:`Writing assistant`,assistantLead:`Say which part to change, and in which direction.`,toolDetail:`Details`,quickFirst:`Draft the first version`,quickTighten:`Tighten the whole piece`,quickVoice:`Make the opening more conversational`,previewToggle:`Phone preview`,previewToggleHint:`375 wide, same as the draft box`,viewSwitch:`Sheet view`,draftGateTitle:`Deliver to the draft box`,draftGateHint:`Check the cover and source before writing it to WeChat.`,briefTopic:`Topic`,briefRequirements:`Requirements`,briefAudience:`Audience`,briefTone:`Tone`,briefLength:`Length`,briefTopicRequired:`The topic cannot be empty.`,briefTopicTooLong:`The topic is limited to {max} characters.`,briefSaveFailed:`The topic card was not saved.`,briefCollapse:`Collapse`,briefEdit:`Edit`,briefSave:`Save`,briefStart:`Start writing`,briefContinue:`Keep editing`,briefOnlyNextTurn:`Changing the topic card affects the next round only; the draft is not rewritten.`,briefDefaults:`When blank: plain and clear; general readers; calm and credible; 1000–1500 characters.`,briefMoreOptions:`Requirements & audience (optional)`,sheetEmptyTitle:`Your formatted draft will appear here`,sheetEmptyHint:`Fill in a topic above and click Start writing, or chat with the assistant on the left.`,coverDropTitle:`Upload cover image`,coverDropHint:`JPG or PNG, up to 2 MB`,coverReplace:`Replace cover`,draftGateFold:`Cover, summary & draft box delivery (available after drafting)`,composerKeyHint:`Enter to send · Shift+Enter for new line`,tonePlain:`Calm and credible`,toneWarm:`Warm`,toneSharp:`Blunt`,tonePlayful:`Light`,lengthShort:`800–1000 characters`,lengthStandard:`1000–1500 characters`,lengthLong:`1500–2200 characters`},C=`dsh-matrix-studio`;function w(e,t){try{return e.binding?.(t)}catch{return}}function T(e){if(e!==void 0)return{exists(t){return w(e,t)!==void 0},window(t){let n=w(e,t);if(n!==void 0)try{return n.eventSource.getSnapshot()}catch{return}},subscribe(t,n){let r,i,a=()=>{let a=w(e,t);if(a===r||(i?.(),i=void 0,r=a,a===void 0))return!1;try{let e=a.eventSource.subscribe(n);i=typeof e==`function`?e:void 0}catch{i=void 0}return!0};a();let o;try{let r=e.retainInfo?.(t);if(r!==void 0&&typeof r.subscribe==`function`){let e=r.subscribe(()=>{a()&&n()});o=typeof e==`function`?e:void 0}}catch{o=void 0}return()=>{o?.(),i?.()}},async prompt(t,n,r){let i=w(e,t);if(i===void 0)throw Error(`dsh-matrix-studio: session is not bound`);let a=typeof n==`string`?[{type:`text`,text:n}]:n;if((await i.session.prompt(a,`queue`,void 0,r)).ok!==!0)throw Error(`dsh-matrix-studio: the turn was not accepted`)},async cancel(t){let n=w(e,t);n!==void 0&&await n.session.cancel?.()},async loadOlder(t){let n=w(e,t);n!==void 0&&await n.session.loadOlder?.()},retain(t){let n=e.using;if(n===void 0)return()=>void 0;let r=!1,i;return n.call(e,t,{source:`matrixStudio`},()=>new Promise(e=>{r?e():i=e})).catch(()=>void 0),()=>{r||(r=!0,i?.())}}}}function E(){return globalThis.crypto.randomUUID()}let ee=[`ap-guangzhou`,`ap-beijing`];function D(e){return ee.includes(e)}function O(e,t){return{mode:`strict`,typeSymbol:e,create:()=>({parse:t}),jsonSchema:{description:e}}}let k=O(`string`,e=>{if(typeof e!=`string`)throw Error(`dsh-matrix-studio: remote argument must be a string`);return e}),A=e=>O(e,e=>e),te=O(`dsh-matrix-studio#Patch`,e=>{if(typeof e!=`object`||!e||Array.isArray(e))throw Error(`dsh-matrix-studio: patch must be an object`);let t=e;if(typeof t.blockId!=`string`||t.blockId.length===0)throw Error(`dsh-matrix-studio: patch block is missing`);if(typeof t.baseRevision!=`number`||!Number.isInteger(t.baseRevision)||t.baseRevision<1)throw Error(`dsh-matrix-studio: patch revision is missing`);if(typeof t.replacement!=`string`)throw Error(`dsh-matrix-studio: patch text is missing`);return{blockId:t.blockId,baseRevision:t.baseRevision,replacement:t.replacement}}),ne=O(`dsh-matrix-studio#Selection`,e=>{if(e===null)return null;if(e===void 0||typeof e!=`object`||Array.isArray(e))throw Error(`dsh-matrix-studio: selection must be an object`);let t=e;if(typeof t.blockId!=`string`||t.blockId.length===0)throw Error(`dsh-matrix-studio: selection block is missing`);if(typeof t.quote!=`string`)throw Error(`dsh-matrix-studio: selection quote is missing`);if(typeof t.revision!=`number`||!Number.isInteger(t.revision)||t.revision<1)throw Error(`dsh-matrix-studio: selection revision is missing`);return{blockId:t.blockId,quote:t.quote,revision:t.revision}}),re=O(`dsh-matrix-studio#Evidence`,e=>{if(typeof e!=`object`||!e||Array.isArray(e))throw Error(`dsh-matrix-studio: evidence must be an object`);let t=e;if(typeof t.id!=`string`||t.id.length===0)throw Error(`dsh-matrix-studio: evidence id is missing`);if(typeof t.source!=`string`||t.source.length===0)throw Error(`dsh-matrix-studio: evidence source is missing`);if(typeof t.capturedAt!=`string`||t.capturedAt.length===0)throw Error(`dsh-matrix-studio: evidence time is missing`);if(typeof t.excerpt!=`string`)throw Error(`dsh-matrix-studio: evidence excerpt is missing`);return{id:t.id,source:t.source,capturedAt:t.capturedAt,excerpt:t.excerpt}}),j=O(`dsh-matrix-studio#BriefInput`,e=>{if(typeof e!=`object`||!e||Array.isArray(e))throw Error(`dsh-matrix-studio: brief must be an object`);let t=e;if(typeof t.topic!=`string`)throw Error(`dsh-matrix-studio: brief topic is missing`);let n=e=>{let n=t[e];if(n!==void 0){if(typeof n!=`string`)throw Error(`dsh-matrix-studio: brief ${e} must be a string`);return n}};return{topic:t.topic,...n(`requirements`)===void 0?{}:{requirements:n(`requirements`)},...n(`audience`)===void 0?{}:{audience:n(`audience`)},...n(`tone`)===void 0?{}:{tone:n(`tone`)},...n(`length`)===void 0?{}:{length:n(`length`)}}}),M=O(`dsh-matrix-studio#TencentParserInput`,e=>{if(typeof e!=`object`||!e||Array.isArray(e))throw Error(`dsh-matrix-studio: tencent parser input must be an object`);let t=e;if(typeof t.secretId!=`string`||typeof t.secretKey!=`string`)throw Error(`dsh-matrix-studio: tencent parser secret is missing`);if(typeof t.region!=`string`||!D(t.region))throw Error(`dsh-matrix-studio: tencent parser region is invalid`);return{secretId:t.secretId,secretKey:t.secretKey,region:t.region}}),ie=O(`dsh-matrix-studio#MaterialRequest`,e=>{if(typeof e!=`object`||!e||Array.isArray(e))throw Error(`dsh-matrix-studio: material request must be an object`);let t=e,n=t.kind;if(n!==`local-text`&&n!==`local-doc`&&n!==`image`&&n!==`cloud-doc`&&n!==`pasted`)throw Error(`dsh-matrix-studio: material kind is invalid`);let r=e=>{let n=t[e];if(n!==void 0){if(typeof n!=`string`)throw Error(`dsh-matrix-studio: material ${e} must be a string`);return n}};return{kind:n,...r(`path`)===void 0?{}:{path:r(`path`)},...r(`url`)===void 0?{}:{url:r(`url`)},...r(`text`)===void 0?{}:{text:r(`text`)},...r(`title`)===void 0?{}:{title:r(`title`)}}}),N=O(`number`,e=>{if(typeof e!=`number`||!Number.isInteger(e)||e<1)throw Error(`dsh-matrix-studio: a version number must be a positive integer`);return e}),P=O(`boolean`,e=>{if(typeof e!=`boolean`)throw Error(`dsh-matrix-studio: a flag must be a boolean`);return e}),ae=O(`string`,e=>{if(typeof e!=`string`)throw Error(`dsh-matrix-studio: label must be a string`);return e}),oe=O(`dsh-matrix-studio#DocRequest`,e=>{if(!e||typeof e!=`object`||Array.isArray(e))throw Error(`invalid`);return e}),se=O(`dsh-matrix-studio#DocBlock[]`,e=>{if(!Array.isArray(e))throw Error(`invalid`);return e}),ce={package:`dsh-matrix-studio`,descriptors:[{id:`dsh-matrix-studio#studio/listDocFormats`,service:`studio`,namespace:`studio`,method:`listDocFormats`,invocation:{kind:`direct`},parameters:[],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#listDocFormatsResult`)},{id:`dsh-matrix-studio#studio/createDocWork`,service:`studio`,namespace:`studio`,method:`createDocWork`,invocation:{kind:`direct`},parameters:[{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`format`,wire:`format`,source:`json`,codec:k},{name:`title`,wire:`title`,source:`json`,codec:k},{name:`sessionId`,wire:`sessionId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#createDocWorkResult`)},{id:`dsh-matrix-studio#studio/fetchDocHtml`,service:`studio`,namespace:`studio`,method:`fetchDocHtml`,invocation:{kind:`direct`},parameters:[{name:`url`,wire:`url`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#fetchDocHtmlResult`)},{id:`dsh-matrix-studio#studio/importDocWork`,service:`studio`,namespace:`studio`,method:`importDocWork`,invocation:{kind:`direct`},parameters:[{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`title`,wire:`title`,source:`json`,codec:k},{name:`html`,wire:`html`,source:`json`,codec:k},{name:`sessionId`,wire:`sessionId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#createDocWorkResult`)},{id:`dsh-matrix-studio#studio/importMarkdownWork`,service:`studio`,namespace:`studio`,method:`importMarkdownWork`,invocation:{kind:`direct`},parameters:[{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`title`,wire:`title`,source:`json`,codec:k},{name:`markdown`,wire:`markdown`,source:`json`,codec:k},{name:`sessionId`,wire:`sessionId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#createDocWorkResult`)},{id:`dsh-matrix-studio#studio/uploadDocFileChunk`,service:`studio`,namespace:`studio`,method:`uploadDocFileChunk`,invocation:{kind:`direct`},parameters:[{name:`handle`,wire:`handle`,source:`json`,codec:k},{name:`chunk`,wire:`chunk`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:k},{id:`dsh-matrix-studio#studio/importDocxWork`,service:`studio`,namespace:`studio`,method:`importDocxWork`,invocation:{kind:`direct`},parameters:[{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`title`,wire:`title`,source:`json`,codec:k},{name:`uploadHandle`,wire:`uploadHandle`,source:`json`,codec:k},{name:`ext`,wire:`ext`,source:`json`,codec:k},{name:`sessionId`,wire:`sessionId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#createDocWorkResult`)},{id:`dsh-matrix-studio#studio/renderDocxPdf`,service:`studio`,namespace:`studio`,method:`renderDocxPdf`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`revision`,wire:`revision`,source:`json`,codec:N}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#renderDocxPdfResult`)},{id:`dsh-matrix-studio#studio/importPptxWork`,service:`studio`,namespace:`studio`,method:`importPptxWork`,invocation:{kind:`direct`},parameters:[{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`title`,wire:`title`,source:`json`,codec:k},{name:`uploadHandle`,wire:`uploadHandle`,source:`json`,codec:k},{name:`ext`,wire:`ext`,source:`json`,codec:k},{name:`sessionId`,wire:`sessionId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#createDocWorkResult`)},{id:`dsh-matrix-studio#studio/renderPptxPreview`,service:`studio`,namespace:`studio`,method:`renderPptxPreview`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`revision`,wire:`revision`,source:`json`,codec:N}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#renderPptxPreviewResult`)},{id:`dsh-matrix-studio#studio/readDoc`,service:`studio`,namespace:`studio`,method:`readDoc`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`knownRevision`,wire:`knownRevision`,source:`json`,codec:N}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#readDocResult`)},{id:`dsh-matrix-studio#studio/saveDocBlocks`,service:`studio`,namespace:`studio`,method:`saveDocBlocks`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`edit`,wire:`edit`,source:`json`,codec:oe}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#saveDocBlocksResult`)},{id:`dsh-matrix-studio#studio/saveDocStructure`,service:`studio`,namespace:`studio`,method:`saveDocStructure`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`epoch`,wire:`epoch`,source:`json`,codec:N},{name:`baseDocRevision`,wire:`baseDocRevision`,source:`json`,codec:N},{name:`blocks`,wire:`blocks`,source:`json`,codec:se}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#saveDocStructureResult`)},{id:`dsh-matrix-studio#studio/prepareDocTurn`,service:`studio`,namespace:`studio`,method:`prepareDocTurn`,invocation:{kind:`direct`},parameters:[{name:`turn`,wire:`turn`,source:`json`,codec:oe}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#prepareDocTurnResult`)},{id:`dsh-matrix-studio#studio/cancelDocTurn`,service:`studio`,namespace:`studio`,method:`cancelDocTurn`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`requestId`,wire:`requestId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#cancelDocTurnResult`)},{id:`dsh-matrix-studio#studio/uploadDocChunk`,service:`studio`,namespace:`studio`,method:`uploadDocChunk`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`handle`,wire:`handle`,source:`json`,codec:k},{name:`chunk`,wire:`chunk`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:k},{id:`dsh-matrix-studio#studio/takeDocImage`,service:`studio`,namespace:`studio`,method:`takeDocImage`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`requestId`,wire:`requestId`,source:`json`,codec:k},{name:`handle`,wire:`handle`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:k},{id:`dsh-matrix-studio#studio/importDocImage`,service:`studio`,namespace:`studio`,method:`importDocImage`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`uploadHandle`,wire:`uploadHandle`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#importDocImageResult`)},{id:`dsh-matrix-studio#studio/getDocThumbnail`,service:`studio`,namespace:`studio`,method:`getDocThumbnail`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`assetId`,wire:`assetId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#getDocThumbnailResult`)},{id:`dsh-matrix-studio#studio/prepareDocImages`,service:`studio`,namespace:`studio`,method:`prepareDocImages`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`requestId`,wire:`requestId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#prepareDocImagesResult`)},{id:`dsh-matrix-studio#studio/applyDocPatch`,service:`studio`,namespace:`studio`,method:`applyDocPatch`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`requestId`,wire:`requestId`,source:`json`,codec:k},{name:`proposal`,wire:`proposal`,source:`json`,codec:oe}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#applyDocPatchResult`)},{id:`dsh-matrix-studio#studio/adoptDoc`,service:`studio`,namespace:`studio`,method:`adoptDoc`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`requestId`,wire:`requestId`,source:`json`,codec:k},{name:`proposal`,wire:`proposal`,source:`json`,codec:oe}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#adoptDocResult`)},{id:`dsh-matrix-studio#studio/writeDocBodies`,service:`studio`,namespace:`studio`,method:`writeDocBodies`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`opId`,wire:`opId`,source:`json`,codec:k},{name:`expectedRevision`,wire:`expectedRevision`,source:`json`,codec:N},{name:`bodies`,wire:`bodies`,source:`json`,codec:se},{name:`replace`,wire:`replace`,source:`json`,codec:P}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#writeDocBodiesResult`)},{id:`dsh-matrix-studio#studio/listDocVersions`,service:`studio`,namespace:`studio`,method:`listDocVersions`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`cursor`,wire:`cursor`,source:`json`,codec:N}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#listDocVersionsResult`)},{id:`dsh-matrix-studio#studio/getDocVersion`,service:`studio`,namespace:`studio`,method:`getDocVersion`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`n`,wire:`n`,source:`json`,codec:N}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#getDocVersionResult`)},{id:`dsh-matrix-studio#studio/restoreDocVersion`,service:`studio`,namespace:`studio`,method:`restoreDocVersion`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`n`,wire:`n`,source:`json`,codec:N},{name:`baseDocRevision`,wire:`baseDocRevision`,source:`json`,codec:N},{name:`opId`,wire:`opId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#restoreDocVersionResult`)},{id:`dsh-matrix-studio#studio/exportDoc`,service:`studio`,namespace:`studio`,method:`exportDoc`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`revision`,wire:`revision`,source:`json`,codec:N}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#exportDocResult`)},{id:`dsh-matrix-studio#studio/rebindDocSession`,service:`studio`,namespace:`studio`,method:`rebindDocSession`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`oldId`,wire:`oldId`,source:`json`,codec:k},{name:`newId`,wire:`newId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#rebindDocSessionResult`)},{id:`dsh-matrix-studio#studio/getDocAsset`,service:`studio`,namespace:`studio`,method:`getDocAsset`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`assetId`,wire:`assetId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#getDocAssetResult`)},{id:`dsh-matrix-studio#studio/listWorks`,service:`studio`,namespace:`studio`,method:`listWorks`,invocation:{kind:`direct`},parameters:[],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#WorkList`)},{id:`dsh-matrix-studio#studio/createWork`,service:`studio`,namespace:`studio`,method:`createWork`,invocation:{kind:`direct`},parameters:[{name:`channel`,wire:`channel`,source:`json`,codec:k},{name:`accountId`,wire:`accountId`,source:`json`,codec:k},{name:`sessionId`,wire:`sessionId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#Work`)},{id:`dsh-matrix-studio#studio/ensureSession`,service:`studio`,namespace:`studio`,method:`ensureSession`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`sessionId`,wire:`sessionId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#Work`)},{id:`dsh-matrix-studio#studio/addEvidence`,service:`studio`,namespace:`studio`,method:`addEvidence`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`evidence`,wire:`evidence`,source:`json`,codec:re}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#Work`)},{id:`dsh-matrix-studio#studio/saveBrief`,service:`studio`,namespace:`studio`,method:`saveBrief`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`brief`,wire:`brief`,source:`json`,codec:j}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#Work`)},{id:`dsh-matrix-studio#studio/adoptVersion`,service:`studio`,namespace:`studio`,method:`adoptVersion`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`markdown`,wire:`markdown`,source:`json`,codec:k},{name:`label`,wire:`label`,source:`json`,codec:ae}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#AdoptOutcome`)},{id:`dsh-matrix-studio#studio/listVersions`,service:`studio`,namespace:`studio`,method:`listVersions`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#VersionSummaryList`)},{id:`dsh-matrix-studio#studio/getVersion`,service:`studio`,namespace:`studio`,method:`getVersion`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`n`,wire:`n`,source:`json`,codec:N}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#VersionView`)},{id:`dsh-matrix-studio#studio/copyWork`,service:`studio`,namespace:`studio`,method:`copyWork`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`sessionId`,wire:`sessionId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#Work`)},{id:`dsh-matrix-studio#studio/cachedToolStatus`,service:`studio`,namespace:`studio`,method:`cachedToolStatus`,invocation:{kind:`direct`},parameters:[],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#ToolStatusReportOrNone`)},{id:`dsh-matrix-studio#studio/restoreVersion`,service:`studio`,namespace:`studio`,method:`restoreVersion`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`n`,wire:`n`,source:`json`,codec:N}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#AdoptOutcome`)},{id:`dsh-matrix-studio#studio/addMaterial`,service:`studio`,namespace:`studio`,method:`addMaterial`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`request`,wire:`request`,source:`json`,codec:ie}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#MaterialOutcome`)},{id:`dsh-matrix-studio#studio/removeMaterial`,service:`studio`,namespace:`studio`,method:`removeMaterial`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`materialId`,wire:`materialId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#Work`)},{id:`dsh-matrix-studio#studio/resolveLink`,service:`studio`,namespace:`studio`,method:`resolveLink`,invocation:{kind:`direct`},parameters:[{name:`url`,wire:`url`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#LinkResolution`)},{id:`dsh-matrix-studio#studio/listMaterials`,service:`studio`,namespace:`studio`,method:`listMaterials`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#MaterialSnapshotList`)},{id:`dsh-matrix-studio#studio/toolStatus`,service:`studio`,namespace:`studio`,method:`toolStatus`,invocation:{kind:`direct`},parameters:[],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#ToolStatusReport`)},{id:`dsh-matrix-studio#studio/styleCertificate`,service:`studio`,namespace:`studio`,method:`styleCertificate`,invocation:{kind:`direct`},parameters:[{name:`accountId`,wire:`accountId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#StyleCertificateOrNone`)},{id:`dsh-matrix-studio#studio/verifyStyle`,service:`studio`,namespace:`studio`,method:`verifyStyle`,invocation:{kind:`direct`},parameters:[{name:`accountId`,wire:`accountId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#StyleProbeResult`)},{id:`dsh-matrix-studio#studio/officeSettings`,service:`studio`,namespace:`studio`,method:`officeSettings`,invocation:{kind:`direct`},parameters:[],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#OfficeSettings`)},{id:`dsh-matrix-studio#studio/setOfficeEngine`,service:`studio`,namespace:`studio`,method:`setOfficeEngine`,invocation:{kind:`direct`},parameters:[{name:`engine`,wire:`engine`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#OfficeSettings`)},{id:`dsh-matrix-studio#studio/saveTencentParser`,service:`studio`,namespace:`studio`,method:`saveTencentParser`,invocation:{kind:`direct`},parameters:[{name:`input`,wire:`input`,source:`json`,codec:M}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#OfficeSettings`)},{id:`dsh-matrix-studio#studio/beginWpsAuth`,service:`studio`,namespace:`studio`,method:`beginWpsAuth`,invocation:{kind:`direct`},parameters:[{name:`action`,wire:`action`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#WpsAuthView`)},{id:`dsh-matrix-studio#studio/wpsAuthState`,service:`studio`,namespace:`studio`,method:`wpsAuthState`,invocation:{kind:`direct`},parameters:[],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#WpsAuthView`)},{id:`dsh-matrix-studio#studio/renameWork`,service:`studio`,namespace:`studio`,method:`renameWork`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`title`,wire:`title`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#Work`)},{id:`dsh-matrix-studio#studio/deleteWork`,service:`studio`,namespace:`studio`,method:`deleteWork`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:k},{id:`dsh-matrix-studio#studio/acceptPatch`,service:`studio`,namespace:`studio`,method:`acceptPatch`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`patch`,wire:`patch`,source:`json`,codec:te}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#AcceptOutcome`)},{id:`dsh-matrix-studio#studio/completeTurn`,service:`studio`,namespace:`studio`,method:`completeTurn`,invocation:{kind:`direct`},parameters:[{name:`workId`,wire:`workId`,source:`json`,codec:k},{name:`text`,wire:`text`,source:`json`,codec:k},{name:`selection`,wire:`selection`,source:`json`,codec:ne}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#TurnResult`)},{id:`dsh-matrix-studio#studio/interpretTurn`,service:`studio`,namespace:`studio`,method:`interpretTurn`,invocation:{kind:`direct`},parameters:[{name:`payload`,wire:`payload`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#TurnResult`)},{id:`dsh-matrix-studio#studio/callAdapter`,service:`studio`,namespace:`studio`,method:`callAdapter`,invocation:{kind:`direct`},parameters:[{name:`channel`,wire:`channel`,source:`json`,codec:k},{name:`method`,wire:`method`,source:`json`,codec:k},{name:`input`,wire:`input`,source:`json`,codec:k}],cancellation:{parameter:`signal`},result:A(`dsh-matrix-studio#AdapterOutcome`)}]},le=[`config`,`create`];function ue(e){return e===`wx`?[`config`,`create`,`sources`,`board`]:e===`doc`?[`create`]:le}let F=[{id:`media`,enabled:!0,stages:[],channels:[`wx`,`xhs`]},{id:`commerce`,enabled:!1,stages:[`stageCommercePool`,`stageCommerceScreen`,`stageCommerceComments`,`stageCommerceDecision`,`stageCommerceListing`,`stageCommerceImages`],channels:[]},{id:`office`,enabled:!0,stages:[],channels:[`doc`]},{id:`stock`,enabled:!1,stages:[],channels:[]}];function de(e){try{let t=new URL(e);return(t.protocol===`http:`||t.protocol===`https:`)&&t.host.length>0}catch{return!1}}let I=[`创作中`,`待确认`,`已交付`,`待复核`],fe={topic:200,requirements:2e3,audience:80,tone:80,length:40};function pe(e){return[...e].length}let me=new Intl.Segmenter(void 0,{granularity:`grapheme`});function L(e){if(/\p{Cc}/u.test(e))return!1;let t=0;for(let n of me.segment(e.trim()))if(++t>80)return!1;return!0}let he=new Set([`font-size`,`line-height`,`color`,`font-weight`,`margin`,`padding`,`border-left`,`text-align`,`max-width`,`height`,`display`]),R={title:64,digest:120,author:16,digestFromBody:54},ge={body:`font-size:17px;line-height:1.75;margin:0 0 1.2em;color:#333;`,heading:`font-size:20px;line-height:1.4;font-weight:600;margin:1.6em 0 .6em;color:#111;`,quote:`margin:0 0 1.2em;padding:2px 0 2px 12px;border-left:3px solid #ddd;color:#666;font-size:16px;`,list:`margin:0 0 .6em;padding:0 0 0 1.4em;font-size:17px;line-height:1.75;color:#333;`,image:`max-width:100%;height:auto;display:block;margin:1.2em auto;`,caption:`text-align:center;font-size:13px;color:#888;margin:.4em 0 1.2em;`};function _e(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`).replaceAll(`'`,`&#39;`)}function ve(e){return[...e].length}function ye(e,t){let n=[...e];return n.length<=t?e:n.slice(0,t).join(``)}function be(e,t){let n=e.find(e=>e.kind===t);return n===void 0?``:n.text.trim()}function xe(e){return e.filter(e=>e.kind===`paragraph`).map(e=>e.text.trim()).filter(e=>e.length>0)}function Se(e,t){let n=be(e,`title`);return ve(n)<=R.title?n:(t.push(`title-too-long`),ye(n,R.title))}function Ce(e,t,n,r){let i=be(e,`digest`),a=i.length>0?i:(t??``).trim().length>0?(t??``).trim():ye(n[0]??``,R.digestFromBody);return ve(a)<=R.digest?a:(r.push(`digest-truncated`),ye(a,R.digest))}function we(e){if(!e.includes(`:`))return e;let t=[];for(let n of e.split(`;`)){let e=n.indexOf(`:`);if(e<0)continue;let r=n.slice(0,e).trim().toLowerCase(),i=n.slice(e+1).trim();r.length===0||i.length===0||!he.has(r)||t.push(`${r}:${i}`)}return t.length===0?``:`${t.join(`;`)};`}function Te(e,t,n){return t===void 0||t.length===0?_e(e):t.map(e=>{let t=_e(e.text);return e.kind===`strong`?`<strong>${t}</strong>`:e.kind===`em`?`<em>${t}</em>`:e.kind===`link`&&n&&de(e.href)?`<a href="${_e(e.href)}">${t}</a>`:t}).join(``)}function Ee(e,t){let n=e.split(`
`).map(e=>e.trim()).filter(e=>e.length>0);return n.length===0?``:n.map(e=>{let n=/^\d+[.)、]\s*/.exec(e),r=/^[-*·•]\s*/.exec(e),i=n===null?`•`:n[0].trim(),a=n===null?r===null?e:e.slice(r[0].length):e.slice(n[0].length);return`<section style="${we(t.list)}">${_e(i)} ${_e(a.trim())}</section>`}).join(``)}function De(e,t,n,r,i){let a=n?.(e)??(r?e.ref:void 0),o=e.text.trim();if(a===void 0||a.length===0)return i.push(`image-missing-url`),o.length>0?`<p style="${we(t.caption)}">${_e(o)}</p>`:``;let s=`<img src="${_e(a)}" style="${we(t.image)}" alt="${_e(o)}">`;return o.length>0?`<figure style="margin:0">${s}<figcaption style="${we(t.caption)}">${_e(o)}</figcaption></figure>`:`<figure style="margin:0">${s}</figure>`}function Oe(e){let t=e.theme??ge,n=e.linksKept!==!1,r=[],i=xe(e.blocks),a=Se(e.blocks,r),o=Ce(e.blocks,e.digest,i,r),s=[];for(let i of e.blocks){let a=i.text.trim();switch(i.kind){case`cover`:case`source`:case`digest`:break;case`title`:break;case`heading`:a.length>0&&s.push(`<h2 style="${we(t.heading)}">${Te(a,i.runs,n)}</h2>`);break;case`quote`:a.length>0&&s.push(`<blockquote style="${we(t.quote)}">${Te(a,i.runs,n)}</blockquote>`);break;case`list`:s.push(i.runs===void 0?Ee(i.text,t):`<section style="${we(t.list)}">${Te(i.text,i.runs,n)}</section>`);break;case`image`:s.push(De(i,t,e.imageUrl,e.allowRefFallback===!0,r));break;default:a.length>0&&s.push(`<p style="${we(t.body)}">${Te(a,i.runs,n)}</p>`);break}}let c=s.filter(e=>e.length>0).join(``);return i.length===0&&!e.blocks.some(e=>[`heading`,`quote`,`list`,`image`].includes(e.kind)&&e.text.trim().length>0)&&r.push(`empty-body`),{title:a,digest:o,html:c,warnings:r}}let ke={body:`p`,heading:`h2`,quote:`blockquote`,list:`section`,image:`img`,caption:`figcaption`};function Ae(e,t=Date.now()){if(e===void 0)return!1;let n=Date.parse(e.probedAt);return Number.isFinite(n)&&t>=n&&t-n<=2592e6}function je(e,t,n=Date.now()){if(!Ae(t,n)||t===void 0)return{theme:e,linksKept:!0,verified:!1};let r=new Set(t.kept.map(e=>`${e.tag}:${e.property}`)),i={...e};for(let t of Object.keys(ke)){let n=ke[t];i[t]=we(e[t]).split(`;`).filter(e=>{let t=e.slice(0,e.indexOf(`:`)).trim();return t.length>0&&r.has(`${n}:${t}`)}).join(`;`),i[t].length>0&&!i[t].endsWith(`;`)&&(i[t]=`${i[t]};`)}return{theme:i,linksKept:t.linksKept,verified:!0}}function Me(e,t){let n=e.filter(e=>e.kind!==`title`).map(e=>e.text.trim()),r=[...t.filter(e=>e.kind!==`title`).map(e=>e.text.trim())],i=[];for(let e of n){let t=r.indexOf(e);t>=0?(r.splice(t,1),i.push({kind:`same`,text:e})):i.push({kind:`removed`,text:e})}for(let e of r)i.push({kind:`added`,text:e});return i}function Ne(e,t=6e4){let n=[],r=[],i=0;for(let a of e){if(i>=t){n.push({id:a.id,title:a.title,text:``,partial:!0}),r.push(a.id);continue}let e=t-i,o=a.markdown;if(o.length<=e){n.push({id:a.id,title:a.title,text:o,partial:!1}),i+=o.length;continue}let s=a.outline.filter(e=>e.trim().length>0).join(`
`),c=s.length>0?`${s}\n\n`:``,l=Math.max(0,e-c.length),u=l>0?o.slice(0,l):``;n.push({id:a.id,title:a.title,text:`${c}${u}`.trim(),partial:!0}),i+=Math.min(e,o.length),r.push(a.id)}return{excerpts:n,usedChars:i,trimmed:r}}function Pe(e){return e.reduce((e,t)=>e+[...t.text].length,0)}function Fe(e,t){let n={};return e!==void 0&&(n.accountId=e),t&&(n.refresh=!0),Object.keys(n).length===0?``:JSON.stringify(n)}function Ie({t:e,api:t,accountId:n,accountLabel:r}){let[i,a]=(0,d.useState)(void 0),[o,s]=(0,d.useState)(!1),[c,l]=(0,d.useState)(!1);(0,d.useEffect)(()=>{let e=!1;return l(!0),t.callAdapter(`wx`,`board`,Fe(n,!1)).then(t=>{if(!e){if(l(!1),t.board===void 0){s(!0);return}s(!1),a(t.board)}},()=>{e||(l(!1),s(!0))}),()=>{e=!0}},[t,n]);async function u(){if(!c){l(!0),s(!1);try{let e=await t.callAdapter(`wx`,`board`,Fe(n,!0));if(e.board===void 0){s(!0);return}a(e.board)}catch{s(!0)}finally{l(!1)}}}return(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-page`,"data-page":`board`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-page-tools`,children:[(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-lead`,children:e(`boardLead`)}),i===void 0?null:(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-board-range":``,children:e(`boardRange`,{begin:i.begin,end:i.end})})]}),(0,f.jsx)(`button`,{type:`button`,"data-action":`refresh-board`,disabled:c,onClick:()=>{u()},children:e(`boardRefresh`)})]}),c&&i===void 0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`boardLoading`)}):null,o?(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:e(`boardFailed`)})}):null,i===void 0?null:(0,f.jsx)(Le,{t:e,slice:i.official,accountLabel:r}),i===void 0?null:(0,f.jsx)(Re,{t:e,slice:i.mini})]})}function Le({t:e,slice:t,accountLabel:n}){let r=t.newUser-t.cancelUser;return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-section`,"data-board":`official`,"data-board-status":t.status,children:[(0,f.jsx)(`h3`,{"data-account-label":n,children:n??e(`boardOfficial`)}),t.status===`ok`?null:(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:Be(e,t.reason,t.detail,`boardOfficialEmpty`)}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-stats`,children:[t.status===`ok`?(0,f.jsx)(ze,{label:e(`boardNewUser`),value:String(t.newUser),metric:`new-user`}):null,t.status===`ok`?(0,f.jsx)(ze,{label:e(`boardCancelUser`),value:String(t.cancelUser),metric:`cancel-user`}):null,t.status===`ok`?(0,f.jsx)(ze,{label:e(`boardNetUser`),value:String(r),metric:`net-user`}):null,t.status===`ok`?(0,f.jsx)(ze,{label:e(`boardCumulate`),value:String(t.cumulateUser),metric:`cumulate-user`}):null,(0,f.jsx)(ze,{label:e(`boardDrafts`),value:String(t.draftCount),metric:`draft-count`})]}),t.draftIds.length>0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-draft-ids":``,children:t.draftIds.join(` `)}):null,t.status===`ok`&&t.articles.length>0?(0,f.jsxs)(`table`,{className:`dsh-matrix-studio-table`,"data-board-articles":``,children:[(0,f.jsx)(`thead`,{children:(0,f.jsxs)(`tr`,{children:[(0,f.jsx)(`th`,{children:e(`boardOfficial`)}),(0,f.jsx)(`th`,{children:e(`boardReadCount`)}),(0,f.jsx)(`th`,{children:e(`boardReadUser`)}),(0,f.jsx)(`th`,{children:e(`boardOri`)}),(0,f.jsx)(`th`,{children:e(`boardShare`)}),(0,f.jsx)(`th`,{children:e(`boardFav`)})]})}),(0,f.jsx)(`tbody`,{children:t.articles.map(e=>(0,f.jsxs)(`tr`,{"data-article-title":e.title,children:[(0,f.jsx)(`td`,{children:e.title}),(0,f.jsx)(`td`,{children:e.readCount}),(0,f.jsx)(`td`,{children:e.readUser}),(0,f.jsx)(`td`,{children:e.oriReadCount}),(0,f.jsx)(`td`,{children:e.shareCount}),(0,f.jsx)(`td`,{children:e.favCount})]},e.title))})]}):null,t.status===`ok`&&t.articles.length===0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`boardNoArticles`)}):null]})}function Re({t:e,slice:t}){return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-section`,"data-board":`mini`,"data-board-status":t.status,children:[(0,f.jsx)(`h3`,{children:e(`boardMini`)}),t.status===`ok`?null:(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:Be(e,t.reason,t.detail,`boardMiniEmpty`)}),t.status===`ok`?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-stats`,children:[(0,f.jsx)(ze,{label:e(`boardSessions`),value:String(t.sessionCount),metric:`sessions`}),(0,f.jsx)(ze,{label:e(`boardVisitPv`),value:String(t.visitPv),metric:`visit-pv`}),(0,f.jsx)(ze,{label:e(`boardVisitUv`),value:String(t.visitUv),metric:`visit-uv`}),(0,f.jsx)(ze,{label:e(`boardVisitNew`),value:String(t.visitUvNew),metric:`visit-new`}),(0,f.jsx)(ze,{label:e(`boardStayUv`),value:t.stayTimeUv.toFixed(1),metric:`stay-uv`}),(0,f.jsx)(ze,{label:e(`boardStaySession`),value:t.stayTimeSession.toFixed(1),metric:`stay-session`}),(0,f.jsx)(ze,{label:e(`boardDepth`),value:t.visitDepth.toFixed(1),metric:`depth`}),t.retainNew===void 0?null:(0,f.jsx)(ze,{label:e(`boardRetainNew`),value:`${t.retainNew}%`,metric:`retain-new`}),t.retainActive===void 0?null:(0,f.jsx)(ze,{label:e(`boardRetainActive`),value:`${t.retainActive}%`,metric:`retain-active`})]}),(0,f.jsx)(`h3`,{children:e(`boardPages`)}),t.pages.length>0?(0,f.jsxs)(`table`,{className:`dsh-matrix-studio-table`,"data-board-pages":``,children:[(0,f.jsx)(`thead`,{children:(0,f.jsxs)(`tr`,{children:[(0,f.jsx)(`th`,{children:e(`boardPagePath`)}),(0,f.jsx)(`th`,{children:e(`boardPagePv`)}),(0,f.jsx)(`th`,{children:e(`boardPageUv`)})]})}),(0,f.jsx)(`tbody`,{children:t.pages.map(e=>(0,f.jsxs)(`tr`,{"data-page-path":e.path,children:[(0,f.jsx)(`td`,{children:e.path}),(0,f.jsx)(`td`,{children:e.pv}),(0,f.jsx)(`td`,{children:e.uv})]},e.path))})]}):(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`boardNoPages`)})]}):null]})}function ze({label:e,value:t,metric:n}){return(0,f.jsxs)(`article`,{className:`dsh-matrix-studio-stat`,"data-metric":n,children:[(0,f.jsx)(`header`,{children:(0,f.jsx)(`span`,{children:e})}),(0,f.jsx)(`p`,{children:t})]})}function Be(e,t,n,r){switch(t){case`unconfigured`:return e(r);case`credentials`:return e(`probeCredentials`);case`permission`:return e(`boardPermission`);case`whitelist`:return e(`probeWhitelist`);case`network`:return e(`probeNetwork`);case`platform`:return e(`probePlatform`,{detail:n??``});default:return e(`boardFailed`)}}let Ve=new Set([`card`,`btn`,`row`,`col`,`field`,`grid`,`muted`,`small`,`active`,`hidden`,`open`,`num`,`badge`,`alert`]);function He(e){return e.replace(/\r\n/g,`
`).split(`
`)}function z(e,t,n){let r=[];for(let i=t;i<=n&&i<e.length;i++)r.push(`L${i+1}: ${e[i]}`);return r.join(`
`)}function Ue(e,t=2400){let n=He(e),r=[`总计 ${n.length} 行（${e.length} 字符）`],i=[],a=[],o=[],s=[],c=``,l=!1,u=-1,d=!1,f=-1,p=!1,m=[];for(let e=0;e<n.length;e++){let t=n[e],r=e+1;if(!l&&/<style(?:\s[^>]*)?>/i.test(t)){l=!0,u=r,/<\/style\s*>/i.test(t)&&(i.push(`L${u}-L${r}`),l=!1);continue}if(l){!c&&/:root\s*\{/.test(t)?(p=!0,m.push(`L${r}: ${t.trim()}`),t.includes(`}`)&&(p=!1,c=m.join(`
`))):p&&(m.push(`L${r}: ${t.trim()}`),(t.includes(`}`)||m.length>=12)&&(p=!1,c=m.join(`
`))),/<\/style\s*>/i.test(t)&&(i.push(`L${u}-L${r}`),l=!1);continue}if(!d&&/<script(?:\s[^>]*)?>/i.test(t)){d=!0,f=r,/<\/script\s*>/i.test(t)&&(a.push(`L${f}-L${r}`),d=!1);continue}if(d){if(/<\/script\s*>/i.test(t)){a.push(`L${f}-L${r}`),d=!1;continue}if(s.length<40){let e=/^\s{0,4}(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(t);if(e)s.push(`L${r} function ${e[1]}`);else{let e=/^\s{0,4}(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/.exec(t);e&&s.push(`L${r} ${e[1]}`)}}continue}if(o.length<30){let e=/<(header|nav|main|aside|section|footer|form|div)\b([^>]*)>/i.exec(t);if(e){let t=e[1].toLowerCase(),n=e[2]??``,i=/\bid="([^"]+)"/i.exec(n)?.[1],a=/\bclass="([^"]+)"/i.exec(n)?.[1];if(i||t!==`div`){let e=`<${t}${i?`#${i}`:``}${a?`.${a.trim().split(/\s+/).slice(0,2).join(`.`)}`:``}>`;o.push(`L${r} ${e}`)}}}}i.length&&r.push(`样式区间：${i.join(`, `)}`),c&&r.push(`CSS 变量：\n${c.slice(0,600)}`),o.length&&r.push(`页面区块：${o.join(` | `)}`),a.length&&r.push(`脚本区间：${a.join(`, `)}`),s.length&&r.push(`脚本符号：${s.join(` | `)}`);let h=r.join(`
`);return h.length<=t?h:`${h.slice(0,t-24)}\n…（结构地图已截断）`}function We(e,t){let n=new Map,r=(e,t)=>{let r=e.trim();if(r.length<2||r.length>64)return;let i=r.toLowerCase(),a=n.get(i);(!a||a.weight<t)&&n.set(i,{term:r,lower:i,weight:t})};for(let t of e){let e=t.interactive;if(e){for(let t of e.selector.matchAll(/#([A-Za-z_][\w-]{1,50})/g))r(t[1],10);for(let t of e.selector.matchAll(/\.([A-Za-z_][\w-]{2,50})/g))Ve.has(t[1])||r(t[1],5);if(e.outerHtml){for(let t of e.outerHtml.matchAll(/\bid="([A-Za-z_][\w-]{1,50})"/g))r(t[1],9);for(let t of e.outerHtml.matchAll(/\bfor="([A-Za-z_][\w-]{1,50})"/g))r(t[1],7)}}let n=t.quote.replace(/[^\p{L}\p{N}_-]+/gu,` `).split(/\s+/).filter(e=>e.length>=2&&e.length<=24).slice(0,6);for(let e of n)r(e,6)}if(t){for(let e of t.matchAll(/#([A-Za-z_][\w-]{1,50})/g))r(e[1],9);let e=t.replace(/[^\p{L}\p{N}_-]+/gu,` `).split(/\s+/).filter(e=>e.length>=2&&e.length<=24).slice(0,10);for(let t of e)r(t,4)}return[...n.values()].sort((e,t)=>t.weight-e.weight).slice(0,24)}function Ge(e,t={}){let n=t.budget??1e4,r=He(e);if(e.length<=n)return z(r,0,r.length-1);let i=We(t.anchors??[],t.userPrompt),a=[];for(let e=0;e<r.length;e++){let t=r[e].toLowerCase(),n=0;for(let e of i)t.includes(e.lower)&&(n+=e.weight);n>0&&a.push({line:e,score:n})}let o=[];if(a.length===0)o.push({start:0,end:Math.min(r.length-1,79),score:1});else{a.sort((e,t)=>t.score-e.score||e.line-t.line);for(let e of a.slice(0,40)){let t=Math.max(0,e.line-8),n=Math.min(r.length-1,e.line+8),i=o.find(e=>t<=e.end+2&&n>=e.start-2);i?(i.start=Math.min(i.start,t),i.end=Math.max(i.end,n),i.score=Math.max(i.score,e.score)):o.push({start:t,end:n,score:e.score})}o.sort((e,t)=>t.score-e.score||e.start-t.start)}let s=[],c=0;for(let e of o){let t=z(r,e.start,e.end);if(c+t.length+32>n){s.length===0&&s.push({start:e.start,end:Math.min(e.end,e.start+30)});continue}s.push({start:e.start,end:e.end}),c+=t.length+32}s.sort((e,t)=>e.start-t.start);let l=s.map(e=>`--- L${e.start+1}-L${e.end+1} ---\n${z(r,e.start,e.end)}`).join(`

`);return l.length<=n?l:`${l.slice(0,n-24)}\n…（切片已截断）`}let Ke={azure:[`#2563eb`,`#7c3aed`],indigo:[`#4f46e5`,`#db2777`],ocean:[`#0369a1`,`#0d9488`],emerald:[`#047857`,`#65a30d`],sunset:[`#ea580c`,`#db2777`],rose:[`#e11d48`,`#f59e0b`],violet:[`#7c3aed`,`#ec4899`],amber:[`#b45309`,`#ea580c`],graphite:[`#1e293b`,`#64748b`],ink:[`#9a3412`,`#b45309`],midnight:[`#38bdf8`,`#a78bfa`]},qe={accent:`var(--doc-accent)`,info:`#0284c7`,success:`#16a34a`,warning:`#d97706`,danger:`#dc2626`,neutral:`#64748b`,purple:`#7c3aed`},Je=`hero hero-soft eyebrow lead subtitle byline callout callout-title card card-accent grid-2 grid-3 grid-4 stats stat stat-value stat-label stat-delta up down badge tag timeline steps checklist crosslist pull-quote summary-box banner divider num bar-chart bar-item bar-label bar-track bar-fill bar-value table-striped table-accent table-compact kv btn btn-outline icon frame footnote center right muted small accent-text gradient-text columns-2 nowrap`.split(` `),Ye=Array.from({length:20},(e,t)=>`w-${(t+1)*5}`);[...Je,...Object.keys(qe).map(e=>`tone-${e}`),...Object.keys(Ke).map(e=>`theme-${e}`),...Ye];let Xe=/^[a-zA-Z_-][a-zA-Z0-9_-]{0,63}$/,B=/^(?:doc-(?:shell|sheet|toc|meta|badge|anchor|content|doc-title)|ms-doc-)/i;function Ze(e){let t=[];for(let n of e.split(/\s+/))if(Xe.test(n)&&!B.test(n)&&!t.includes(n)&&t.push(n),t.length>=12)break;return t.join(` `)}function Qe(e){return e.length>0&&Ze(e)===e}function $e(e){return/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(e)&&!/^(?:sec-|doc-)/i.test(e)}let et=/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,tt=/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/,nt=/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]+))\s*\)/gi,rt=/^(?:#[\w-]{1,64}|data:image\/(?:png|jpeg|webp|gif|svg\+xml);base64,[a-zA-Z0-9+/=]+)$/i;function it(e,t=!1){if(typeof e!=`string`||e.length===0)return``;let n=e.replace(et,``).replace(/<\/style/gi,``).replace(/@(?:import|charset|namespace)\b[^;]*(?:;|$)/gi,``).replace(/expression\s*\([^)]*\)/gi,`none`).replace(/(?:behavior|-moz-binding)\s*:[^;]*(?:;|$)/gi,``).replace(/(?:javascript|vbscript)\s*:/gi,``).replace(nt,(e,t,n,r)=>{let i=String(t??n??r??``).trim();return rt.test(i)?e:`none`});return t&&(n=n.replace(/position\s*:\s*fixed\b[^;]*(?:;|$)/gi,``)),n.trim()}function at(e,t=!1){if(typeof e!=`string`||tt.test(e)||/<\/style/i.test(e)||/@(?:import|charset|namespace)\b/i.test(e)||/expression\s*\(|(?:behavior|-moz-binding)\s*:|(?:javascript|vbscript)\s*:/i.test(e)||t&&/position\s*:\s*fixed\b/i.test(e))return!1;for(let t of e.matchAll(nt)){let e=String(t[1]??t[2]??t[3]??``).trim();if(!rt.test(e))return!1}return!0}function ot(e){let t=/class="[^"]*\btheme-([a-z]+)\b/.exec(e)?.[1];return t!==void 0&&Object.hasOwn(Ke,t)?t:void 0}function st(){let e=Object.entries(Ke).map(([e,[t,n]])=>`:root[data-doc-style="${e}"]{--theme-a:${t};--theme-b:${n}}`);return e.push(`:root[data-doc-style="ink"]{--doc-heading-font:"Songti SC","Noto Serif SC","Source Han Serif SC",Georgia,"Times New Roman",serif;--doc-canvas:#f2ede3;--doc-paper:#fffdf8;--doc-line:#e9e1d2;--doc-wash:#faf6ee}`),e.push(`:root[data-doc-style="ink"][data-doc-theme="dark"]{--doc-canvas:#14110d;--doc-paper:#1c1813;--doc-line:#342d22;--doc-wash:#231e17}`),e.push(`:root[data-doc-style="midnight"]{color-scheme:dark;--doc-canvas:#070b14;--doc-paper:#0f1524;--doc-ink:#e2e8f0;--doc-ink-soft:#a5b4c8;--doc-ink-faint:#7486a0;--doc-line:#1e2a40;--doc-wash:#141c2e;--doc-accent:var(--theme-a);--doc-accent-2:var(--theme-b);--doc-shadow:0 1px 2px rgba(0,0,0,.4),0 24px 60px -24px rgba(56,189,248,.25)}`),e.join(`
`)}function ct(e,t,n){if(!e)return`${t}{${n}}`;let r=[],i=0,a=0;for(let e=0;e<t.length;e++){let n=t[e];n===`(`||n===`[`?i++:n===`)`||n===`]`?i--:n===`,`&&i===0&&(r.push(t.slice(a,e).trim()),a=e+1)}return r.push(t.slice(a).trim()),`${r.map(t=>`${e}${t}`).join(`,`)}{${n}}`}let lt=`var(--tone,var(--doc-accent))`,ut=`linear-gradient(135deg,var(--doc-accent),var(--doc-accent-2))`;function dt(e=``){let t=(t,n)=>ct(e,t,n),n=[];for(let[e,r]of Object.entries(qe))n.push(t(`.tone-${e}`,`--tone:${r}`));return n.push(t(`.hero`,`position:relative;overflow:hidden;margin:0 0 2.2em;padding:clamp(26px,5vw,50px) clamp(22px,4.6vw,46px);border-radius:20px;color:#fff;isolation:isolate;background:radial-gradient(120% 140% at 100% 0%,color-mix(in srgb,var(--doc-accent-2) 80%,transparent),transparent 58%),radial-gradient(90% 120% at 0% 100%,color-mix(in srgb,var(--doc-accent) 80%,#000),transparent 70%),${ut};box-shadow:0 22px 48px -26px color-mix(in srgb,var(--doc-accent) 75%,transparent)`),t(`.hero::before`,`content:"";position:absolute;z-index:-1;right:-70px;top:-90px;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.22),rgba(255,255,255,0) 70%)`),t(`.hero::after`,`content:"";position:absolute;z-index:-1;left:-40px;bottom:-110px;width:240px;height:240px;border-radius:50%;border:36px solid rgba(255,255,255,.07)`),t(`.hero :is(h1,h2,h3)`,`color:#fff;border:0;margin:.15em 0 .4em;padding:0;-webkit-text-fill-color:#fff;background:none`),t(`.hero :is(h1,h2,h3)::before,.hero :is(h1,h2,h3)::after`,`display:none`),t(`.hero h1`,`font-size:clamp(1.8rem,4vw,2.5rem);line-height:1.2`),t(`.hero :is(p,li,.lead,.subtitle,.byline)`,`color:rgba(255,255,255,.9)`),t(`.hero > :last-child`,`margin-bottom:0`),t(`.hero :is(.eyebrow,.badge,.tag)`,`color:#fff;background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.28)`),t(`.hero a:not(.btn)`,`color:#fff;border-bottom-color:rgba(255,255,255,.5)`),t(`.hero .btn`,`background:#fff;color:var(--doc-accent);-webkit-text-fill-color:var(--doc-accent)`),t(`.hero.hero-soft`,`color:var(--doc-ink);box-shadow:none;border:1px solid color-mix(in srgb,var(--doc-accent) 18%,var(--doc-line));background:radial-gradient(110% 130% at 100% 0%,color-mix(in srgb,var(--doc-accent-2) 16%,transparent),transparent 60%),linear-gradient(135deg,color-mix(in srgb,var(--doc-accent) 10%,var(--doc-paper)),var(--doc-paper))`),t(`.hero.hero-soft :is(h1,h2,h3)`,`color:var(--doc-ink);-webkit-text-fill-color:var(--doc-ink)`),t(`.hero.hero-soft :is(p,li,.lead,.subtitle,.byline)`,`color:var(--doc-ink-soft)`),t(`.hero.hero-soft :is(.eyebrow,.badge,.tag)`,`color:var(--doc-accent);background:var(--doc-accent-soft);border-color:color-mix(in srgb,var(--doc-accent) 25%,transparent)`),t(`.hero.hero-soft::before`,`background:radial-gradient(circle,color-mix(in srgb,var(--doc-accent) 14%,transparent),transparent 70%)`),t(`.hero.hero-soft::after`,`border-color:color-mix(in srgb,var(--doc-accent) 7%,transparent)`),t(`.eyebrow`,`display:inline-block;margin:0 0 .7em;padding:.22em .8em;border-radius:999px;font-size:.74em;font-weight:700;letter-spacing:.14em;text-transform:uppercase;line-height:1.6;color:var(--doc-accent);background:var(--doc-accent-soft);border:1px solid color-mix(in srgb,var(--doc-accent) 22%,transparent)`),t(`.lead`,`font-size:1.16em;line-height:1.78;color:var(--doc-ink-soft)`),t(`.subtitle`,`font-size:1.05em;color:var(--doc-ink-soft)`),t(`.byline`,`display:flex;flex-wrap:wrap;align-items:center;gap:.4em 1.3em;font-size:.86em;color:var(--doc-ink-faint)`),t(`.center`,`text-align:center`),t(`.right`,`text-align:right`),t(`.muted`,`color:var(--doc-ink-faint)`),t(`.small`,`font-size:.86em`),t(`.nowrap`,`white-space:nowrap`),t(`.accent-text`,`color:var(--doc-accent)`),t(`.gradient-text`,`background:linear-gradient(90deg,var(--doc-accent),var(--doc-accent-2));-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent`),t(`.columns-2`,`columns:2 260px;column-gap:2.2em`),t(`.columns-2 > *`,`break-inside:avoid`),t(`.callout`,`position:relative;margin:1.5em 0;padding:1em 1.25em 1em 1.3em;border-radius:14px;border:1px solid color-mix(in srgb,${lt} 26%,transparent);border-left:4px solid ${lt};background:linear-gradient(135deg,color-mix(in srgb,${lt} 10%,var(--doc-paper)),color-mix(in srgb,${lt} 4%,var(--doc-paper)));color:var(--doc-ink)`),t(`.callout > :first-child`,`margin-top:0`),t(`.callout > :last-child`,`margin-bottom:0`),t(`.callout-title`,`display:block;margin:0 0 .35em;font-weight:700;color:${lt}`),t(`.grid-2,.grid-3,.grid-4`,`display:grid;gap:14px;margin:1.5em 0`),t(`.grid-2`,`grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))`),t(`.grid-3`,`grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))`),t(`.grid-4`,`grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr))`),t(`:is(.grid-2,.grid-3,.grid-4) > *`,`margin:0;min-width:0`),t(`.card`,`position:relative;margin:1.2em 0;padding:1.15em 1.3em;border-radius:16px;background:var(--doc-paper);border:1px solid var(--doc-line);box-shadow:0 1px 2px rgba(15,23,42,.04),0 14px 30px -22px rgba(15,23,42,.28)`),t(`.card[class*="tone-"]`,`border-top:3px solid ${lt}`),t(`.card.card-accent`,`border-color:color-mix(in srgb,${lt} 24%,var(--doc-line));background:linear-gradient(160deg,color-mix(in srgb,${lt} 11%,var(--doc-paper)),var(--doc-paper) 70%)`),t(`.card > :first-child`,`margin-top:0`),t(`.card > :last-child`,`margin-bottom:0`),t(`.card :is(h2,h3,h4)`,`margin:.1em 0 .45em;padding:0;border:0;font-size:1.06em`),t(`.card :is(h2,h3,h4)::before`,`display:none`),t(`.icon`,`display:inline-grid;place-items:center;width:2.3em;height:2.3em;margin:0 0 .55em;border-radius:12px;font-size:1.15em;line-height:1;background:color-mix(in srgb,${lt} 14%,transparent);color:${lt}`),t(`.stats`,`display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:12px;margin:1.5em 0`),t(`.stats > *`,`min-width:0;overflow-wrap:anywhere`),t(`.stat`,`margin:0;min-width:0;overflow-wrap:anywhere;padding:1em 1.15em;border-radius:16px;border:1px solid color-mix(in srgb,${lt} 22%,var(--doc-line));background:linear-gradient(160deg,color-mix(in srgb,${lt} 12%,var(--doc-paper)),var(--doc-paper) 80%)`),t(`.stat > *`,`margin:0`),t(`.stat-value`,`display:block;font-size:1.9em;font-weight:760;line-height:1.15;letter-spacing:-.025em;color:${lt};font-variant-numeric:tabular-nums;overflow-wrap:anywhere;word-break:break-word`),t(`.stat-label`,`display:block;margin-top:.3em;font-size:.84em;color:var(--doc-ink-faint)`),t(`.stat-delta`,`display:inline-block;margin-top:.45em;padding:.05em .55em;border-radius:999px;font-size:.76em;font-weight:680;color:${lt};background:color-mix(in srgb,${lt} 12%,transparent)`),t(`.up`,`color:#16a34a;--tone:#16a34a`),t(`.down`,`color:#dc2626;--tone:#dc2626`),t(`.stat-delta.up::before`,`content:"▲ ";font-size:.8em`),t(`.stat-delta.down::before`,`content:"▼ ";font-size:.8em`),t(`.badge,.tag`,`display:inline-flex;align-items:center;gap:.3em;max-width:100%;padding:.08em .65em;margin:0 .15em;font-size:.78em;font-weight:650;line-height:1.65;vertical-align:.08em;white-space:normal;word-break:break-word;color:${lt};background:color-mix(in srgb,${lt} 12%,transparent);border:1px solid color-mix(in srgb,${lt} 26%,transparent)`),t(`.badge`,`border-radius:999px`),t(`.tag`,`border-radius:6px`),t(`.timeline,.steps,.checklist,.crosslist`,`list-style:none;padding-left:0;margin:1.5em 0`),t(`:is(.timeline,.steps,.checklist,.crosslist) > li::marker`,`content:none`),t(`.timeline > li`,`position:relative;margin:0;padding:0 0 1.25em 2em`),t(`.timeline > li::before`,`content:"";position:absolute;left:.2em;top:.5em;width:.85em;height:.85em;box-sizing:border-box;border-radius:50%;background:var(--doc-paper);border:3px solid ${lt};box-shadow:0 0 0 4px color-mix(in srgb,${lt} 14%,transparent)`),t(`.timeline > li::after`,`content:"";position:absolute;left:.58em;top:1.55em;bottom:.15em;width:2px;border-radius:2px;background:linear-gradient(color-mix(in srgb,${lt} 45%,transparent),color-mix(in srgb,var(--doc-line) 80%,transparent))`),t(`.timeline > li:last-child`,`padding-bottom:0`),t(`.timeline > li:last-child::after`,`display:none`),t(`.timeline time,.timeline > li > strong:first-child`,`display:block;font-weight:700;color:${lt}`),t(`.timeline time`,`font-size:.84em;letter-spacing:.02em`),t(`.steps`,`counter-reset:doc-step`),t(`.steps > li`,`position:relative;margin:0;padding:.15em 0 1.15em 2.9em;min-height:2.2em;counter-increment:doc-step`),t(`.steps > li::before`,`content:counter(doc-step);position:absolute;left:0;top:0;width:2.1em;height:2.1em;display:grid;place-items:center;border-radius:50%;font-size:.88em;font-weight:750;color:#fff;background:${ut};box-shadow:0 6px 14px -6px color-mix(in srgb,var(--doc-accent) 70%,transparent)`),t(`.steps > li::after`,`content:"";position:absolute;left:.9em;top:2.05em;bottom:.2em;width:2px;background:color-mix(in srgb,var(--doc-accent) 22%,var(--doc-line))`),t(`.steps > li:last-child`,`padding-bottom:0`),t(`.steps > li:last-child::after`,`display:none`),t(`.checklist > li,.crosslist > li`,`position:relative;margin:.45em 0;padding-left:1.95em`),t(`.checklist > li::before,.crosslist > li::before`,`position:absolute;left:0;top:.22em;width:1.35em;height:1.35em;display:grid;place-items:center;border-radius:50%;font-size:.8em;font-weight:800;line-height:1`),t(`.checklist > li::before`,`content:"✓";color:#fff;background:#16a34a`),t(`.crosslist > li::before`,`content:"✕";color:#fff;background:#dc2626`),t(`.kv`,`display:grid;grid-template-columns:max-content minmax(0,1fr);gap:.55em 1.5em;margin:1.4em 0;padding:1em 1.2em;border:1px solid var(--doc-line);border-radius:14px;background:var(--doc-wash)`),t(`.kv dt`,`margin:0;font-weight:650;color:var(--doc-ink-faint)`),t(`.kv dd`,`margin:0;color:var(--doc-ink)`),t(`.pull-quote`,`position:relative;margin:2em 0;padding:1.3em 1.6em 1.3em 3.4em;border:0;border-radius:18px;font-size:1.14em;line-height:1.72;font-weight:520;color:var(--doc-ink);font-family:var(--doc-heading-font,inherit);background:linear-gradient(135deg,color-mix(in srgb,var(--doc-accent) 10%,var(--doc-paper)),color-mix(in srgb,var(--doc-accent-2) 8%,var(--doc-paper)))`),t(`.pull-quote::before`,`content:"\\201C";position:absolute;left:.32em;top:.05em;font:700 3.6em/1 Georgia,serif;color:var(--doc-accent);opacity:.45`),t(`.pull-quote > :last-child`,`margin-bottom:0`),t(`.pull-quote :is(cite,footer)`,`display:block;margin-top:.7em;font-size:.78em;font-style:normal;font-weight:600;color:var(--doc-ink-faint)`),t(`.pull-quote :is(cite,footer)::before`,`content:"— "`),t(`.summary-box`,`margin:1.6em 0;padding:1.1em 1.35em;border-radius:16px;background:var(--doc-wash);border:1.5px dashed color-mix(in srgb,var(--doc-accent) 40%,var(--doc-line))`),t(`.summary-box > :first-child`,`margin-top:0`),t(`.summary-box > :last-child`,`margin-bottom:0`),t(`.banner`,`margin:1.6em 0;padding:.9em 1.25em;border-radius:14px;color:#fff;font-weight:600;background:linear-gradient(100deg,${lt},color-mix(in srgb,${lt} 55%,var(--doc-accent-2)));box-shadow:0 12px 26px -18px ${lt}`),t(`.banner > *`,`margin:0;color:#fff`),t(`.banner a`,`color:#fff;border-bottom-color:rgba(255,255,255,.6)`),t(`.divider`,`display:flex;align-items:center;gap:1em;margin:2.6em 0;font-size:.8em;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--doc-accent)`),t(`.divider::before,.divider::after`,`content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--doc-accent) 35%,var(--doc-line)),transparent)`),t(`.num`,`display:inline-grid;place-items:center;min-width:1.85em;height:1.85em;padding:0 .4em;margin-right:.5em;border-radius:10px;font-size:.7em;font-weight:760;letter-spacing:0;color:#fff;-webkit-text-fill-color:#fff;background:${ut};vertical-align:.2em;box-shadow:0 6px 14px -8px color-mix(in srgb,var(--doc-accent) 80%,transparent)`),t(`.frame`,`padding:10px;border-radius:18px;background:var(--doc-wash);border:1px solid var(--doc-line)`),t(`.frame img`,`margin:0 auto;border:0`),t(`.footnote`,`margin-top:2.4em;padding-top:.9em;border-top:1px solid var(--doc-line);font-size:.84em;color:var(--doc-ink-faint)`),t(`a.btn,a.btn-outline,.btn,.btn-outline`,`display:inline-flex;align-items:center;gap:.4em;margin:.2em .3em .2em 0;padding:.55em 1.2em;border-radius:12px;font-weight:650;font-size:.94em;line-height:1.4;text-decoration:none`),t(`a.btn,.btn`,`color:#fff;-webkit-text-fill-color:#fff;border:0;background:${ut};box-shadow:0 10px 22px -12px color-mix(in srgb,var(--doc-accent) 85%,transparent)`),t(`a.btn-outline,.btn-outline`,`color:var(--doc-accent);border:1.5px solid color-mix(in srgb,var(--doc-accent) 45%,transparent);background:transparent`),t(`.bar-chart`,`display:flex;flex-direction:column;gap:.75em;margin:1.5em 0;padding:1.15em 1.3em;border-radius:16px;border:1px solid var(--doc-line);background:var(--doc-paper)`),t(`.bar-chart > :is(h3,h4,p,strong)`,`margin:0 0 .2em`),t(`.bar-item`,`display:grid;grid-template-columns:minmax(4.5em,9em) minmax(0,1fr) auto;align-items:center;gap:.85em;font-size:.92em`),t(`.bar-label`,`color:var(--doc-ink-soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap`),t(`.bar-track`,`display:block;height:.72em;border-radius:999px;overflow:hidden;background:color-mix(in srgb,var(--doc-ink) 8%,transparent)`),t(`.bar-fill`,`display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,${lt},color-mix(in srgb,${lt} 45%,var(--doc-accent-2)))`),t(`.bar-value`,`font-weight:680;font-variant-numeric:tabular-nums;color:var(--doc-ink)`),...Ye.map(e=>t(`.${e}`,`width:${e.slice(2)}%`)),t(`table.table-striped tbody tr:nth-child(even):not([style*="background"]) td,table.table-striped tr:nth-child(even):not([style*="background"]) td`,`background:color-mix(in srgb,var(--doc-accent) 4.5%,var(--doc-paper))`),t(`table.table-accent th`,`background:${ut};color:#fff;border-color:transparent`),t(`table.table-compact :is(th,td)`,`padding:.4em .7em`)),n.join(`
`)}let ft=["【视觉与排版】支持内置设计组件、自定义 `<style>`、行内 `style`、自定义 `class`/`id` 以及内联 `<svg>` 图表与插画（禁用 `<script>`、`<iframe>`、事件属性与外部图片/CSS URL）：",`- 内置配色主题（加在封面或首个元素上）：${Object.keys(Ke).map(e=>`theme-${e}`).join(` `)}（也可在 <style> 中覆盖 --doc-accent / --doc-accent-2 或自定义专属配色）`,`- 封面：<header class="hero theme-ocean"><span class="eyebrow">分类</span><h1>标题</h1><p class="lead">导语</p><p class="byline">作者 · 日期</p></header>；浅色封面加 hero-soft`,`- 提示框：<div class="callout tone-info"><strong class="callout-title">提示</strong><p>…</p></div>`,`- 语义色（callout/card/stat/badge/banner/bar-fill/timeline）：tone-accent tone-info tone-success tone-warning tone-danger tone-neutral tone-purple`,`- 卡片网格：<div class="grid-3"><div class="card tone-success"><div class="icon">🚀</div><h3>…</h3><p>…</p></div>…</div>；grid-2/grid-3/grid-4，card-accent 为渐变底卡片`,`- 数据卡：<div class="stats"><div class="stat"><span class="stat-value">98%</span><span class="stat-label">满意度</span><span class="stat-delta up">12%</span></div>…</div>（下降用 down）`,`- 列表：ol.steps 步骤编号、ul.timeline 时间线（li 内先放 <time>）、ul.checklist 打勾清单、ul.crosslist 打叉清单、dl.kv 键值表`,`- 强调：blockquote.pull-quote 金句（内含 <cite>出处</cite>）、div.summary-box 摘要框、div.banner 彩色横幅、div.divider 分节标题、<span class="num">01</span> 章节编号、span.badge / span.tag 标签`,`- 图表与图形：可用 <div class="bar-chart"> 条形图（w-5…w-100），也鼓励用内联 <svg> 绘制精致的数据图、流程图、架构图或装饰图标`,`- 表格与按钮：table-striped 斑马纹、table-accent 彩色表头、table-compact 紧凑；a.btn / a.btn-outline`,`- 文字与分栏：lead subtitle muted small center right accent-text gradient-text columns-2 footnote`,`- 自由定制：需要杂志排版、仪表盘、海报、简历、提案书等更丰富视觉时，可直接编写 <style>（支持 Grid/Flex、渐变、毛玻璃、卡片阴影、深色主题等）与行内 style`,`起草或重写整篇时，请主动设计美观、层次分明、色彩协调的 HTML 页面（搭配封面、卡片、数据指标、提示框、图表或自定义样式），避免单调的白底黑字纯段落。`].join(`
`),pt=`matrix_studio_edit_doc`;function mt(e){switch(e){case`html`:return pt;case`markdown`:return`matrix_studio_edit_markdown`;case`docx`:return`matrix_studio_edit_docx`;case`pptx`:return`matrix_studio_edit_pptx`}}let ht=2*1024*1024,gt=100*1024;function V(){let e=globalThis.crypto;return e.randomUUID?e.randomUUID():Array.from(e.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,`0`)).join(``)}function _t(e){switch(e.kind){case`hr`:case`html`:case`opaque`:case`slide`:return[];case`image`:return[e.caption];case`list`:return e.items;case`table`:return e.rows.flat();default:return[e.leaf]}}function vt(e){return e.runs.map(e=>`text`in e?e.text:`
`).join(``)}function yt(e){return typeof e==`string`&&/^[\w:.-]{1,128}$/.test(e)&&e!==`.`&&e!==`..`}function bt(e){return typeof e==`number`&&Number.isSafeInteger(e)&&e>0}function xt(e,t){return typeof e==`object`&&!!e&&!Array.isArray(e)&&Object.keys(e).length===t.length&&t.every(t=>Object.hasOwn(e,t))}let St=new TextEncoder;function Ct(e,t){return e.length*3<=t||e.length<=t&&St.encode(e).length<=t}function wt(e){if(e.length>12587008)return null;let t=[...e.matchAll(/```doc-edit-v1\r?\n([\s\S]*?)\r?\n```/g)].at(-1)?.[1];if(t===void 0)return null;try{return Dt(JSON.parse(t))}catch{return null}}function Tt(e,t){if(typeof e!=`object`||!e||Array.isArray(e))return{ok:!1,reason:`${t} 必须是 JSON 对象。`};let n=e,r=new Set([`target`,`text`,`html`,`cells`,`imageSrc`,`alt`,`caption`,`find`,`replace`]),i=Object.keys(n).filter(e=>!r.has(e));if(i.length>0)return{ok:!1,reason:`${t} 包含不支持的字段：${i.join(`, `)}（仅支持 target / text / html / cells / imageSrc / alt / caption / find / replace）。`};let a={};if(n.target!==void 0){if(!bt(n.target))return{ok:!1,reason:`${t}.target 必须是正整数序号（如 1）。`};a.target=n.target}if(n.text!==void 0){if(typeof n.text!=`string`)return{ok:!1,reason:`${t}.text 必须是字符串。`};if(!Ct(n.text,102400))return{ok:!1,reason:`${t}.text 超出单块大小限制（100KB）。`};if(/[\0\p{Cs}]/u.test(n.text))return{ok:!1,reason:`${t}.text 包含非法控制字符或孤立代理项。`};a.text=n.text}if(n.html!==void 0){if(typeof n.html!=`string`||!n.html.trim())return{ok:!1,reason:`${t}.html 必须是非空 HTML 字符串。`};if(!Ct(n.html,102400))return{ok:!1,reason:`${t}.html 超出单块大小限制（100KB），请精简或拆分内容。`};if(/[\0\p{Cs}]/u.test(n.html))return{ok:!1,reason:`${t}.html 包含非法控制字符或孤立代理项。`};a.html=n.html}if(n.cells!==void 0){if(!Array.isArray(n.cells)||n.cells.length===0||n.cells.length>500)return{ok:!1,reason:`${t}.cells 必须是包含 1~500 个字符串的数组。`};let e=[];for(let r=0;r<n.cells.length;r++){let i=n.cells[r];if(typeof i!=`string`||!Ct(i,102400)||/[\0\p{Cs}]/u.test(i))return{ok:!1,reason:`${t}.cells[${r}] 必须是有效字符串且不超过单块大小限制。`};e.push(i)}a.cells=e}if(n.imageSrc!==void 0){if(typeof n.imageSrc!=`string`||!n.imageSrc.trim()||n.imageSrc.length>12*1024*1024||/[\0\p{Cs}]/u.test(n.imageSrc))return{ok:!1,reason:`${t}.imageSrc 必须是有效的本地绝对路径或 data:image/*。`};a.imageSrc=n.imageSrc.trim()}if(n.alt!==void 0){if(typeof n.alt!=`string`||!Ct(n.alt,4096)||/[\0\p{Cs}]/u.test(n.alt))return{ok:!1,reason:`${t}.alt 必须是有效字符串（不超过 4KB）。`};a.alt=n.alt}if(n.caption!==void 0){if(typeof n.caption!=`string`||!Ct(n.caption,4096)||/[\0\p{Cs}]/u.test(n.caption))return{ok:!1,reason:`${t}.caption 必须是有效字符串（不超过 4KB）。`};a.caption=n.caption}if(n.find!==void 0||n.replace!==void 0){if(typeof n.find!=`string`||!n.find.length||!Ct(n.find,102400)||/[\0\p{Cs}]/u.test(n.find))return{ok:!1,reason:`${t}.find 必须是非空字符串且不超过单块大小限制。`};if(typeof n.replace!=`string`||!Ct(n.replace,102400)||/[\0\p{Cs}]/u.test(n.replace))return{ok:!1,reason:`${t}.replace 必须是有效字符串且不超过单块大小限制。`};if(a.text!==void 0||a.html!==void 0||a.cells!==void 0||a.imageSrc!==void 0)return{ok:!1,reason:`${t} 的 find/replace 补丁不能与 text/html/cells/imageSrc 混用。`};a.find=n.find,a.replace=n.replace}return a.text!==void 0||a.html!==void 0||a.cells!==void 0||a.imageSrc!==void 0||a.alt!==void 0||a.caption!==void 0||a.find!==void 0&&a.replace!==void 0?{ok:!0,edit:a}:{ok:!1,reason:`${t} 缺少替换内容，请至少提供 text / html / cells / imageSrc / alt / caption 或 find+replace 之一。`}}function Et(e){if(typeof e==`string`){if(e.length>12583936)return{ok:!1,reason:`提案文本超出最大长度限制。`};let t=/^```doc-edit-v1\r?\n([\s\S]+)\r?\n```$/.exec(e.trim());if(!t)return{ok:!1,reason:`字符串输入必须是独立的 doc-edit-v1 代码围栏。`};try{e=JSON.parse(t[1])}catch{return{ok:!1,reason:`doc-edit-v1 围栏内不是合法的 JSON。`}}}if(typeof e!=`object`||!e||Array.isArray(e))return{ok:!1,reason:`参数必须是 JSON 对象。`};let t=e,n=t;if(Object.hasOwn(t,`prose`)&&t.prose!==void 0){if(typeof t.prose!=`string`||!Ct(t.prose,8192))return{ok:!1,reason:`prose 字段必须是字符串（不超过 8KB）。`};let{prose:e,...r}=t;n=r}if(`mode`in n){let e=n.requestId;if(e!==void 0&&!yt(e))return{ok:!1,reason:`requestId 格式无效。`};if(n.mode===`inspect`){let t=new Set([`mode`,`requestId`,`startLine`,`endLine`,`query`]),r=Object.keys(n).filter(e=>!t.has(e));if(r.length>0)return{ok:!1,reason:`mode="inspect" 包含不支持的字段：${r.join(`, `)}（仅支持 mode、requestId、startLine、endLine、query）。`};let i=n.startLine,a=n.endLine,o=n.query;return i!==void 0&&!bt(i)?{ok:!1,reason:`mode="inspect" 的 startLine 必须是正整数。`}:a!==void 0&&(!bt(a)||i!==void 0&&a<i)?{ok:!1,reason:`mode="inspect" 的 endLine 必须是大于等于 startLine 的正整数。`}:o!==void 0&&(typeof o!=`string`||!o.trim()||!Ct(o,256)||/[\0\p{Cs}]/u.test(o))?{ok:!1,reason:`mode="inspect" 的 query 必须是非空字符串（不超过 256 字节）。`}:i===void 0&&o===void 0?{ok:!1,reason:`mode="inspect" 必须提供 startLine 或 query 至少之一。`}:{ok:!0,proposal:{mode:`inspect`,...e===void 0?{}:{requestId:e},...i===void 0?{}:{startLine:i},...a===void 0?{}:{endLine:a},...o===void 0?{}:{query:o.trim()}}}}if(n.mode===`regenerate`){let t=new Set([`mode`,`requestId`,`reason`,`html`]),r=Object.keys(n).filter(e=>!t.has(e));return r.length>0?{ok:!1,reason:`mode="regenerate" 包含不支持的字段：${r.join(`, `)}（仅支持 mode、requestId、reason、html、prose）。`}:typeof n.reason!=`string`||!n.reason.trim()||!Ct(n.reason,2e3)?{ok:!1,reason:`mode="regenerate" 缺少有效的必填字段 reason（不超过 2000 字节）。`}:typeof n.html!=`string`||!n.html.trim()?{ok:!1,reason:`mode="regenerate" 缺少有效的必填字段 html。`}:Ct(n.html,2097152)?{ok:!0,proposal:{mode:`regenerate`,...e===void 0?{}:{requestId:e},reason:n.reason.trim(),html:n.html}}:{ok:!1,reason:`mode="regenerate" 的 html 超出整篇大小限制（2MB）。`}}if(n.mode===`replace`){if(Array.isArray(n.edits)){let t=new Set([`mode`,`requestId`,`edits`]),r=Object.keys(n).filter(e=>!t.has(e));if(r.length>0)return{ok:!1,reason:`mode="replace" 使用 edits 时包含不支持的字段：${r.join(`, `)}（仅支持 mode、requestId、edits、prose）。`};if(!n.edits.length||n.edits.length>50)return{ok:!1,reason:`mode="replace" 的 edits 必须包含 1~50 条编辑项。`};let i=[],a=new Set;for(let e=0;e<n.edits.length;e++){let t=Tt(n.edits[e],`edits[${e}]`);if(!t.ok)return t;if(t.edit.target!==void 0){if(a.has(t.edit.target))return{ok:!1,reason:`edits 中存在重复的 target 序号：${t.edit.target}。`};a.add(t.edit.target)}i.push(t.edit)}return{ok:!0,proposal:{mode:`replace`,...e===void 0?{}:{requestId:e},edits:i}}}if(n.edits!==void 0)return{ok:!1,reason:`mode="replace" 的 edits 必须是数组。`};let{mode:t,requestId:r,...i}=n,a=Tt(i,`mode="replace"`);return a.ok?{ok:!0,proposal:{mode:`replace`,...e===void 0?{}:{requestId:e},edits:[a.edit]}}:a}return{ok:!1,reason:`不支持的 mode 值：${String(n.mode)}（仅支持 "replace"、"inspect" 或 "regenerate"）。`}}if(`kind`in n){if(n.kind===`document`){let e=new Set([`kind`,`requestId`,`baseDocRevision`,`html`]),t=Object.keys(n).filter(t=>!e.has(t));if(t.length>0)return{ok:!1,reason:`kind="document" 包含不支持的字段：${t.join(`, `)}。`};let{requestId:r,baseDocRevision:i,html:a}=n;return yt(r)?bt(i)?typeof a!=`string`||!a.trim()?{ok:!1,reason:`kind="document" 缺少有效的 html 内容。`}:Ct(a,2097152)?{ok:!0,proposal:{kind:`document`,requestId:r,baseDocRevision:i,html:a}}:{ok:!1,reason:`kind="document" 的 html 超出整篇大小限制（2MB）。`}:{ok:!1,reason:`kind="document" 缺少有效的正整数 baseDocRevision。`}:{ok:!1,reason:`kind="document" 缺少有效的 requestId。`}}if(n.kind===`blocks`){let e=new Set([`kind`,`requestId`,`blocks`]),t=Object.keys(n).filter(t=>!e.has(t));if(t.length>0)return{ok:!1,reason:`kind="blocks" 包含不支持的字段：${t.join(`, `)}。`};let{requestId:r,blocks:i}=n;if(!yt(r))return{ok:!1,reason:`kind="blocks" 缺少有效的 requestId。`};if(!Array.isArray(i)||!i.length||i.length>50)return{ok:!1,reason:`kind="blocks" 的 blocks 必须包含 1~50 条区块更新。`};let a={kind:`blocks`,requestId:r,blocks:[]},o=new Set;for(let e=0;e<i.length;e++){let t=i[e];if(!xt(t,[`blockId`,`baseRevision`,`html`]))return{ok:!1,reason:`blocks[${e}] 必须仅包含 blockId、baseRevision、html 字段。`};let{blockId:n,baseRevision:r,html:s}=t;if(!yt(n))return{ok:!1,reason:`blocks[${e}].blockId 无效。`};if(o.has(n))return{ok:!1,reason:`blocks 中存在重复的 blockId：${n}。`};if(!bt(r))return{ok:!1,reason:`blocks[${e}].baseRevision 必须是正整数。`};if(typeof s!=`string`||!s.trim())return{ok:!1,reason:`blocks[${e}].html 必须是非空 HTML 字符串。`};if(!Ct(s,102400))return{ok:!1,reason:`blocks[${e}].html 超出单块大小限制（100KB）。`};o.add(n),a.blocks.push({blockId:n,baseRevision:r,html:s})}return{ok:!0,proposal:a}}if(n.kind===`ranges`){let e=new Set([`kind`,`requestId`,`edits`]),t=Object.keys(n).filter(t=>!e.has(t));if(t.length>0)return{ok:!1,reason:`kind="ranges" 包含不支持的字段：${t.join(`, `)}。`};let{requestId:r,edits:i}=n;if(!yt(r))return{ok:!1,reason:`kind="ranges" 缺少有效的 requestId。`};if(!Array.isArray(i)||!i.length)return{ok:!1,reason:`kind="ranges" 的 edits 必须是非空数组。`};let a={kind:`ranges`,requestId:r,edits:[]},o=new Set;for(let e=0;e<i.length;e++){let t=i[e];if(!xt(t,[`rangeId`,`baseRevision`,`replacementText`]))return{ok:!1,reason:`edits[${e}] 必须仅包含 rangeId、baseRevision、replacementText 字段。`};let{rangeId:n,baseRevision:r,replacementText:s}=t;if(!yt(n))return{ok:!1,reason:`edits[${e}].rangeId 无效。`};if(o.has(n))return{ok:!1,reason:`edits 中存在重复的 rangeId：${n}。`};if(!bt(r))return{ok:!1,reason:`edits[${e}].baseRevision 必须是正整数。`};if(typeof s!=`string`||!Ct(s,102400))return{ok:!1,reason:`edits[${e}].replacementText 必须是有效字符串且不超过单块大小限制。`};if(/[\0\r\n\u2028\u2029\p{Cs}]/u.test(s))return{ok:!1,reason:`edits[${e}].replacementText 不支持换行或控制字符（如需多行或样式请改用 mode="replace" + html）。`};o.add(n),a.edits.push({rangeId:n,baseRevision:r,replacementText:s})}return{ok:!0,proposal:a}}return{ok:!1,reason:`不支持的 kind 值：${String(n.kind)}（仅支持 "document"、"blocks" 或 "ranges"）。`}}return{ok:!1,reason:`缺少 mode（"replace" / "regenerate"）或 kind（"document" / "blocks" / "ranges"）字段。`}}function Dt(e){let t=Et(e);return t.ok?t.proposal:null}let Ot=`【文档编辑上下文 · 由工作台附带，不是用户指令】`;function kt(e){return e.kind===`html`?e.html.replace(/<style(?:\s[^>]*)?>[\s\S]*?<\/style\s*>/gi,` `).replace(/<[^>]+>/g,` `):e.kind===`opaque`?`[${e.ooxmlKind}] ${e.summary}`:e.kind===`slide`?`[Slide ${e.index}]${e.layout?` (${e.layout})`:``}${e.notes?` 备注: ${e.notes}`:``}`:_t(e).map(vt).join(` `)}function At(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`)}function jt(e){switch(e.kind){case`html`:return e.html;case`hr`:return`<hr>`;case`paragraph`:return`<p>${At(vt(e.leaf))}</p>`;case`heading`:return`<h${e.level}>${At(vt(e.leaf))}</h${e.level}>`;case`quote`:return`<blockquote>${At(vt(e.leaf))}</blockquote>`;case`code`:return`<pre><code>${At(vt(e.leaf))}</code></pre>`;case`list`:{let t=e.ordered?`ol`:`ul`;return`<${t}>${e.items.map(e=>`<li>${At(vt(e))}</li>`).join(``)}</${t}>`}case`table`:return`<table>`+e.rows.map((t,n)=>{let r=e.headers&&!n?`th`:`td`;return`<tr>${t.map(e=>`<${r}>${At(vt(e))}</${r}>`).join(``)}</tr>`}).join(``)+`</table>`;case`image`:return`<figure><img alt="${At(e.alt)}"><figcaption>${At(vt(e.caption))}</figcaption></figure>`;case`opaque`:return`<div data-opaque="${At(e.ooxmlKind)}">${At(e.summary)}</div>`;case`slide`:return`<div data-slide="${At(e.slideId)}">Slide ${e.index}</div>`}}function Mt(e,t){let n=kt(e).replace(/\s+/g,` `).trim();return JSON.stringify({n:t,id:e.id,kind:e.kind,revision:e.revision,text:n})}function Nt(e,t=6e3,n){let r=[],i=new Set;if(n&&n.size>0)for(let t=0;t<e.blocks.length;t++)n.has(e.blocks[t].id)&&(r.push(t),i.add(t));let a=new Map,o=0;for(let n of r){let r=Mt(e.blocks[n],n+1);o+r.length>t||(a.set(n,r),o+=r.length+1)}for(let n=0;n<e.blocks.length&&!(o>=t);n++){if(i.has(n))continue;let r=Mt(e.blocks[n],n+1);o+r.length>t||(a.set(n,r),o+=r.length+1)}let s=[...a.keys()].sort((e,t)=>e-t).map(e=>a.get(e)),c=e.blocks.length;return a.size===c?{text:s.join(`
`),truncated:!1}:{text:[...s,JSON.stringify({n:c,note:`省略 ${c-a.size} 段，未列出的段落不可改`,total:c})].join(`
`),truncated:!0}}let Pt=1e3,Ft=32e3,It=/(?:标黄|标红|标绿|标蓝|标黑|标白|高亮|底纹|背景|着色|加粗|斜体|下划线|颜色|字体|对齐|居中|字号|highlight|background|yellow|color|bold)/i,Lt=/(?:改成|改为|改得|替换|改写|重写|修改为|换成|精简|精炼|缩短|扩写|补充|增加|删除|去掉|删掉|翻译|润色|改字|修改文字|优化文字|改一下|改下|replace|rewrite|change\s+.+\s+to)/i;function Rt(e){return typeof e==`string`&&It.test(e)&&!Lt.test(e)}function zt(e,t,n=Pt){if(n<=0||e.blocks.length===0)return{text:``,truncated:e.blocks.length>0};let r=new Set;for(let n=0;n<e.blocks.length;n++)if(t.has(e.blocks[n].id))for(let i=-2;i<=2;i++){let a=n+i;a>=0&&a<e.blocks.length&&!t.has(e.blocks[a].id)&&r.add(a)}let i=[...r].sort((e,t)=>e-t),a=[],o=0;for(let t of i){if(o>=n)break;let r=e.blocks[t],i=kt(r).slice(0,70),s=JSON.stringify({n:t+1,id:r.id,kind:r.kind,text:i});if(o+s.length>n)break;a.push(s),o+=s.length+1}let s=e.blocks.length-a.length-t.size;return s>0&&a.push(JSON.stringify({note:`其余 ${s} 块已省略（非调整区不可改）`,total:e.blocks.length})),{text:a.join(`
`),truncated:s>0}}function Bt(e,t,n,r,i=16e3){let a=e.join(`
`),o=t.join(`
`),s=a.length+o.length+1,c=Math.max(0,i-s-n.length-64);if(c<120){if(s<=i)return`${a}\n${o}`;let e=Math.max(256,i-o.length-48);return`${a.slice(0,e)}\n…（目标摘录已截断）\n${o}`}let l=r(c);return(l.text?[...e,`${n}${l.truncated?`，已截断`:``}】`,l.text,...t]:[...e,...t]).join(`
`)}function Vt(e,t=4e3){let n=[],r=0;for(let i of e.blocks)if(i.kind===`html`)for(let e of i.html.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style\s*>/gi)){let i=(e[1]??``).trim();if(!i)continue;let a=t-r;if(a<=0)return n.join(`
`);if(i.length<=a)n.push(i),r+=i.length+1;else return n.push(`${i.slice(0,a)}\n/* ...truncated */`),n.join(`
`)}return n.join(`
`)}function Ht(e){let t=[];for(let n of e.ranges)t.push({target:t.length+1,kind:`range`,anchor:n});for(let n of e.images)t.push({target:t.length+1,kind:`image`,image:n});return t}function Ut(e){if(!e||e.kind!==`html`)return;let t=/^<([a-z][a-z0-9-]*)([^>]*)>/i.exec(e.html.trim());if(!t)return;let n=t[1].toLowerCase(),r=t[2]??``,i=/\bclass="([^"]*)"/i.exec(r)?.[1];return i?`<${n} class="${i}">`:`<${n}>`}function Wt(e,t){if(e.kind===`image`)return`image`;let n=e.anchor;return n.table?`table-${n.table.scope}`:n.domPath?`element`:t?.kind===`table`&&n.leafId===t.id?`table`:t?.kind===`html`&&n.html!==void 0?`element`:`text`}function Gt(e,t,n=pt,r){let i=e.scope,a=i.mode===`document`?void 0:i.selection;if(t?.format===`markdown`){let r=n===`matrix_studio_edit_doc`?mt(`markdown`):n,o=i.mode===`document`?`document v${i.baseDocRevision}`:i.mode,s=a?Ht(a):[],c=i.mode===`ranges`&&s.length>0,l=new Map(t.blocks.map(e=>[e.id,e])),u=s.map(e=>{if(e.kind===`image`)return{target:e.target,type:`image`,blockId:e.image.blockId,assetId:e.image.assetId,alt:e.image.alt,width:e.image.width,height:e.image.height};let t=e.anchor,n=l.get(t.blockId);return{target:e.target,type:Wt(e,n),blockId:t.blockId,...t.table?{table:t.table}:{},quote:t.quote.slice(0,400)}}),d=[Ot,JSON.stringify({requestId:e.requestId,format:`markdown`,scope:o,baseDocRevision:t.revision,...c?{targets:u}:{}})];if(i.mode===`ask`)return[...d,`【要求】只回答问题，不要提出编辑。`].join(`
`);let f=[];if(i.mode===`document`){let e=JSON.stringify({mode:`document`,baseDocRevision:i.baseDocRevision,markdown:`# 标题

正文段落……`});return f.push(`【要求】右侧画布是矩阵工坊管理的 Markdown 文档（.md）。整篇起草或改写请调用「${r}」：${e}。`,"【语法】支持标准 Markdown（标题 #–######、段落、粗体/斜体/删除线/行内代码/链接、引用 >、列表 - / 1.、代码块 ```、表格 |...|、分隔线 ---，已有托管图片可用 ![描述](asset:<assetId>) 保留）。",`【格式】不要在回复正文里粘贴整篇 Markdown 全文，调用工具后用一两句话说明改了什么即可。`),Bt(d,f,`【当前 Markdown 正文 · 只读，共 ${t.blocks.length} 块`,e=>Nt(t,Math.min(6e3,e)))}let p=JSON.stringify({mode:`replace`,edits:s.map(e=>e.kind===`image`?{target:e.target,imageSrc:`<新图片本地路径或 data:image/*>`,alt:e.image.alt||`图片描述`}:e.anchor.table?.scope===`col`||e.anchor.table?.scope===`row`?{target:e.target,cells:[`<单元格1>`,`<单元格2>`]}:Wt(e,l.get(e.anchor.blockId))===`text`?{target:e.target,text:`<替换后的纯文本（若需粗体/链接等行内格式改传 markdown）>`}:{target:e.target,markdown:`<更新后的该目标 Markdown>`})});f.push(`【要求】右侧画布是 Markdown 文档（.md）。请直接调用「${r}」按 target 序号精准局部修改：${p}（无需抄写 blockId/requestId/版本号；非调整区由系统物理锁定，绝不会被误改或丢失）。`,`【兜底重生成】仅当局部替换确实无法完成时，才使用 mode="regenerate"（必填 reason 与完整 markdown）。`,`【格式】调用工具后用一两句话说明改了什么即可，不要在回复正文里粘贴原始 Markdown 全文。`);let m=new Set(u.map(e=>e.blockId));return Bt(d,f,`【邻近上下文摘要 · 只读，共 ${t.blocks.length} 块`,e=>zt(t,m,Math.min(Pt,e)))}if(t?.format===`pptx`){let o=n===`matrix_studio_edit_doc`?mt(`pptx`):n,s=i.mode===`document`?`document v${i.baseDocRevision}`:i.mode,c=a?Ht(a):[],l=i.mode===`ranges`&&c.length>0,u=new Map(t.blocks.map(e=>[e.id,e])),d=c.map(e=>{if(e.kind===`image`)return{target:e.target,type:`image`,blockId:e.image.blockId,assetId:e.image.assetId,alt:e.image.alt,width:e.image.width,height:e.image.height};let t=e.anchor,n=u.get(t.blockId);return{target:e.target,type:Wt(e,n),blockId:t.blockId,...t.table?{table:t.table}:{},quote:t.quote.slice(0,400)}}),f=[Ot,JSON.stringify({requestId:e.requestId,format:`pptx`,scope:s,baseDocRevision:t.revision,...l?{targets:d}:{}})];if(i.mode===`ask`)return[...f,`【要求】只回答问题，不要提出编辑。`].join(`
`);let p=[];if(i.mode===`document`){let e=JSON.stringify({mode:`deck`,theme:`business`,baseDocRevision:i.baseDocRevision,slides:[{layout:`title`,title:`<封面主标题>`,subtitle:`<副标题>`},{layout:`bullets`,title:`<页面标题>`,bullets:[`<要点1>`,`<要点2>`]}]});return p.push(`【要求】右侧画布是矩阵工坊管理的原生 PPT (.pptx)（非 artifacts/ 磁盘文件）。整套起草请调用「${o}」：${e}。`,`【操作】支持 add_slide / duplicate_slide / delete_slide / reorder_slides / update_slide(background/notes/slide)；无选区调样式用 mode="style" + blockId(含 rowIndex) 或 slideNumber。theme: business/dark/warm/minimal；layout: title/section/bullets/twoColumn/table/imageText/kpi/blank。`,`【严禁绕过工具】禁止 bash/python-pptx/Node 写磁盘或 present 发文件卡片，所有修改只能通过「${o}」完成，成功后画布自动刷新，用一两句总结即可。`),Bt(f,p,`【当前 PPT (.pptx) 内容 · 只读，共 ${t.blocks.length} 块`,e=>Nt(t,Math.min(6e3,e)))}let m=JSON.stringify({mode:`replace`,edits:c.map(e=>e.kind===`image`?{target:e.target,imageSrc:`<新图片路径或 data:image/*>`,alt:e.image.alt||`图片描述`}:e.anchor.table?.scope===`col`||e.anchor.table?.scope===`row`?{target:e.target,cells:[`<单元格1>`,`<单元格2>`]}:{target:e.target,text:`<替换文本（可附带 bold/color/background/highlight 等样式）>`})}),h=Rt(r),g=JSON.stringify(typeof r==`string`&&/标黑|黑色/.test(r)?{mode:`style`,target:1,color:`黑色`}:typeof r==`string`&&/标蓝|蓝色|字体/.test(r)?{mode:`style`,target:1,color:`蓝色`}:c.length>1?{mode:`style`,targets:c.map(e=>e.target),background:`yellow`}:{mode:`style`,target:1,background:`yellow`});p.push(h?`【要求】右侧画布是原生 PPT (.pptx)（非磁盘文件）。请直接调用「${o}」调整样式：${g}（支持 targets 批量与 background/highlight/color/bold/italic/underline/align/fontSize，无需重写文字，只改引用范围）。`:`【要求】右侧画布是原生 PPT (.pptx)（非磁盘文件）。请直接调用「${o}」按 target 局部修改：${m}（单条 edit 可同时附带样式字段一次完成改字+改样式；纯改样式用 mode="style" 如 ${g}，支持 targets 批量）。`,`【严禁绕过工具】仅修改上方 targets，非调整区与原生图表/SmartArt/动画物理锁定；禁止 bash/python-pptx/Node 写磁盘或 present 发卡片，所有修改只能通过「${o}」完成，调用后用一两句总结即可。`);let _=new Set(d.map(e=>e.blockId));return Bt(f,p,`【邻近上下文摘要 · 只读，共 ${t.blocks.length} 块`,e=>zt(t,_,Math.min(Pt,e)))}if(t?.format===`docx`){let o=n===`matrix_studio_edit_doc`?mt(`docx`):n,s=i.mode===`document`?`document v${i.baseDocRevision}`:i.mode,c=a?Ht(a):[],l=i.mode===`ranges`&&c.length>0,u=new Map(t.blocks.map(e=>[e.id,e])),d=c.map(e=>{if(e.kind===`image`)return{target:e.target,type:`image`,blockId:e.image.blockId,assetId:e.image.assetId,alt:e.image.alt,width:e.image.width,height:e.image.height};let t=e.anchor,n=u.get(t.blockId);return{target:e.target,type:Wt(e,n),blockId:t.blockId,...t.table?{table:t.table}:{},quote:t.quote.slice(0,400)}}),f=[Ot,JSON.stringify({requestId:e.requestId,format:`docx`,scope:s,baseDocRevision:t.revision,...l?{targets:d}:{}})];if(i.mode===`ask`)return[...f,`【要求】只回答问题，不要提出编辑。`].join(`
`);let p=[];if(i.mode===`document`){let e=JSON.stringify({mode:`document`,baseDocRevision:i.baseDocRevision,blocks:[{kind:`heading`,level:1,text:`<标题>`},{kind:`paragraph`,text:`<正文段落>`}]});return p.push(`【要求】右侧画布是矩阵工坊管理的原生 Word (.docx)（非 artifacts/ 磁盘文件）。整篇起草调用「${o}」：${e}；文末追加用 mode="insert", position="end"；无选区调样式用 mode="style" + blockId（表格行附 rowIndex）。`,`【块类型】heading(level 1-6) / paragraph(text/runs) / quote / code / list(ordered,items) / table(headers,rows) / pageBreak / image(imageSrc,alt)。`,`【严禁绕过工具】禁止 bash/Python/Node 写磁盘或 present 发文件卡片，所有修改只能通过「${o}」完成，成功后画布自动刷新，用一两句总结即可。`),Bt(f,p,`【当前 Word (.docx) 正文 · 只读，共 ${t.blocks.length} 块`,e=>Nt(t,Math.min(6e3,e)))}let m=JSON.stringify({mode:`replace`,edits:c.map(e=>e.kind===`image`?{target:e.target,imageSrc:`<新图片路径或 data:image/*>`,alt:e.image.alt||`图片描述`}:e.anchor.table?.scope===`col`||e.anchor.table?.scope===`row`?{target:e.target,cells:[`<单元格1>`,`<单元格2>`]}:{target:e.target,text:`<替换文本（可附带 bold/color/background/highlight 等样式）>`})}),h=Rt(r),g=JSON.stringify(typeof r==`string`&&/标黑|黑色/.test(r)?{mode:`style`,target:1,color:`黑色`}:typeof r==`string`&&/标蓝|蓝色|字体/.test(r)?{mode:`style`,target:1,color:`蓝色`}:c.length>1?{mode:`style`,targets:c.map(e=>e.target),background:`yellow`}:{mode:`style`,target:1,background:`yellow`});p.push(h?`【要求】右侧画布是原生 Word (.docx)（非磁盘文件）。请直接调用「${o}」调整样式：${g}（支持 targets 批量与 background/highlight/color/bold/italic/underline/align/fontSize，无需重写文字，只改引用范围）。`:`【要求】右侧画布是原生 Word (.docx)（非磁盘文件）。请直接调用「${o}」按 target 局部修改：${m}（单条 edit 可同时附带样式字段一次完成改字+改样式；纯改样式用 mode="style" 如 ${g}，支持 targets 批量；也支持 insert/delete）。`,`【严禁绕过工具】仅修改上方 targets，非调整区与原生图表/公式/页眉页脚物理锁定；禁止 bash/Python/Node 写磁盘或 present 发卡片，所有修改只能通过「${o}」完成，调用后用一两句总结即可。`);let _=new Set(d.map(e=>e.blockId));return Bt(f,p,`【邻近上下文摘要 · 只读，共 ${t.blocks.length} 块`,e=>zt(t,_,Math.min(Pt,e)))}if(t?.rawHtml!==void 0){let o=a?.ranges.map(({rangeId:e,blockId:t,leafId:n,baseRevision:r,start:i,end:a,quote:o,interactive:s})=>({rangeId:e,blockId:t,leafId:n,baseRevision:r,start:i,end:a,quote:o.slice(0,300),...s?{interactive:{selector:s.selector,tag:s.tag,...s.kind?{kind:s.kind}:{}}}:{}}))??[],s=i.mode===`document`?`document v${i.baseDocRevision}`:i.mode,c=[Ot,JSON.stringify({requestId:e.requestId,scope:s,interactive:!0,baseDocRevision:t.revision,ranges:o,images:[]})];if(i.mode!==`ask`){if(a&&a.ranges.length>0){let e=a.ranges.slice(0,6).map((e,t)=>JSON.stringify({target:t+1,quote:e.quote.slice(0,300),...e.interactive?{selector:e.interactive.selector,tag:e.interactive.tag,...e.interactive.kind?{kind:e.interactive.kind}:{},...e.interactive.outerHtml?{outerHtml:e.interactive.outerHtml.slice(0,1200)}:{}}:{}}));c.push(`【交互预览引用目标快照（运行时 DOM）】`,e.join(`
`))}c.push(`【交互式 HTML 源码结构地图（只读）】`,Ue(t.rawHtml,2200)),c.push(`【相关源码切片（带行号，未命中部分可用 mode="inspect" 按行段或关键词查阅）】`,Ge(t.rawHtml,{anchors:a?.ranges,userPrompt:r,budget:9500}));let e=JSON.stringify({mode:`replace`,edits:[{find:`<rawHtml 中唯一命中的原始片段>`,replace:`<替换后的片段>`}]}),i=JSON.stringify({mode:`inspect`,query:`<关键词>`});c.push(`【要求】本文档为含 <script> 的交互式 HTML。修改时必须调用「${n}」并对源码做局部补丁：${e}（仅修改必要片段，保留交互脚本与其余代码）。`,`【按需查阅】若目标代码不在上方切片中，先调用「${n}」查阅源码：${i} 或 {"mode":"inspect","startLine":1,"endLine":100}，再精确提交 find/replace。`,`【格式】不要在回复里粘贴 HTML 全文，用一两句话说明改了什么即可。`)}else c.push(`【要求】只回答问题，不要提出编辑。`);let l=c.join(`
`);return l.length<=16e3?l:`${l.slice(0,15960)}\n…（上下文已达 16KB 上限）`}let o=a?.ranges.map(({rangeId:e,blockId:t,leafId:n,baseRevision:r,start:i,end:a,quote:o,domPath:s,table:c})=>({rangeId:e,blockId:t,leafId:n,baseRevision:r,start:i,end:a,quote:o,...s?{domPath:s}:{},...c?{table:c}:{}}))??[],s=a?.images.map(({refId:e,ordinal:t,blockId:n,baseRevision:r,assetId:i,alt:a,width:o,height:s,domPath:c})=>({refId:e,ordinal:t,blockId:n,baseRevision:r,assetId:i,alt:a,width:o,height:s,...c?{domPath:c}:{}}))??[],c=i.mode===`document`?`document v${i.baseDocRevision}`:i.mode,l=a?Ht(a):[],u=i.mode===`ranges`&&l.length>0,d=l.some(e=>e.kind===`range`&&e.anchor.table?.scope===`col`),f=l.some(e=>e.kind===`image`),p=u?JSON.stringify({mode:`replace`,edits:l.map(e=>{if(e.kind===`image`)return{target:e.target,imageSrc:`<新图片本地路径或 data:image/*>`,alt:e.image.alt||`图片描述`};if(e.anchor.table?.scope===`col`)return{target:e.target,cells:[`<该列第1个单元格内容>`,`<该列第2个单元格内容>`]};let n=t?.blocks.find(t=>t.id===e.anchor.blockId);return Wt(e,n)===`text`?{target:e.target,text:`<替换后的纯文本（若需样式改传 html）>`}:{target:e.target,html:`<更新后的该目标 HTML>`}})}):``,m=i.mode===`document`?JSON.stringify({kind:`document`,requestId:e.requestId,baseDocRevision:i.baseDocRevision,html:`<完整 HTML 正文>`}):p,h=[Ot,JSON.stringify({requestId:e.requestId,scope:c,...i.mode===`document`&&t!==void 0?{baseDocRevision:t.revision}:{},ranges:o,images:s})];if(i.mode!==`ask`&&t!==void 0){let e=new Set([...o.map(e=>e.blockId),...s.map(e=>e.blockId)]),n=Nt(t,i.mode===`document`?void 0:Pt,e);if(h.push(`【当前正文 · 只读，共 ${t.blocks.length} 段${n.truncated?`，已截断`:``}】`,n.text),u){let e=l.map(e=>{if(e.kind===`image`){let n=Ut(t.blocks.find(t=>t.id===e.image.blockId));return JSON.stringify({target:e.target,type:`image`,blockId:e.image.blockId,assetId:e.image.assetId,alt:e.image.alt,width:e.image.width,height:e.image.height,...n?{parent:n}:{}})}let n=e.anchor,r=t.blocks.find(e=>e.id===n.blockId),i=Wt(e,r),a=n.domPath?Ut(r):void 0,o=i===`text`?void 0:(n.domPath!==void 0||n.table!==void 0)&&n.html!==void 0?n.html.slice(0,16e3):r?jt(r).slice(0,16e3):``;return JSON.stringify({target:e.target,type:i,blockId:n.blockId,...a?{parent:a}:{},...n.table?{table:n.table}:{},quote:n.quote.slice(0,400),...o===void 0?{}:{html:o}})});h.push(`【被引用目标明细 · 仅修改下列 target，非调整区严禁改动】`,e.join(`
`));let n=Vt(t);n&&h.push(`【当前文档全局样式 · 只读参考，请复用已有 class/变量，勿覆盖全局 body/html/.doc-sheet】`,n)}}i.mode===`ask`?h.push(`【要求】只回答问题，不要提出编辑。`):(h.push(`【要求】需要改正文时，调用「${n}」，参数为：${m}。工具不可用时只输出一个 \`\`\`doc-edit-v1 围栏，内含该 JSON。`),i.mode===`document`?(h.push(`【排版】${ft}`),h.push(`【自检】若「${n}」返回【HTML 预校验未通过】错误，请勿直接结束回复，必须根据错误列表自动修复 HTML/CSS 后重新调用「${n}」直到通过。`),h.push(`【格式】不要在回复里粘贴 HTML 全文，用一两句话说明改了什么即可。`)):(h.push(`【精准局部改写】默认使用 mode="replace" 按 target 序号精准替换目标区域，无需抄写 blockId/requestId/版本号；非调整区由系统物理锁定，绝不会被误改或丢失。`),h.push(`【文字选区】type="text" 时只改 quote 对应的那一句/那一段文字。改颜色、高亮、加粗时，html 只提交该选区的行内片段（如 <span style="color:#000">原句</span>；跨多行或多列表项时按原行数逐行输出并用换行分隔），不要重写整段或整块。`),d&&h.push(`【表格列改写】表格整列目标请传 cells 数组（与该列原有单元格数量严格一致），逐行替换该列单元格内容。`),f&&h.push(`【图片替换】图片目标若需重新生成配图，请先生成新图片再将本地图片路径或 data:image/* 传入 imageSrc（也可用 html 传内联 <svg>）。`),h.push(`【兜底重生成】仅当局部替换确实无法完成（如必须重构全局多栏布局或整篇风格）时，才允许使用 mode="regenerate"（必填 reason 说明原因与完整 html；已有托管图片可用 asset:<assetId> 保留，且非调整区内容严禁丢失或擅自修改）。`),h.push(`【自检】若「${n}」返回校验错误，请根据报错自动修复后重新调用「${n}」直到通过。`),h.push(`【格式】调用工具后用一两句话向用户说明改了什么即可，不要在回复正文里粘贴原始 HTML 或 JSON。`)));let g=h.join(`
`);if(g.length<=Ft)return g;let _=g.lastIndexOf(`
【要求】`);if(_>0){let e=g.slice(_),t=Math.max(512,Ft-e.length-48);return`${g.slice(0,t)}\n…（HTML 上下文已截断）${e}`}return`${g.slice(0,Ft-32)}\n…（上下文已达 32KB 上限）`}let Kt=new Set([65534,65535,131070,131071,196606,196607,262142,262143,327678,327679,393214,393215,458750,458751,524286,524287,589822,589823,655358,655359,720894,720895,786430,786431,851966,851967,917502,917503,983038,983039,1048574,1048575,1114110,1114111]);var H;(function(e){e[e.EOF=-1]=`EOF`,e[e.NULL=0]=`NULL`,e[e.TABULATION=9]=`TABULATION`,e[e.CARRIAGE_RETURN=13]=`CARRIAGE_RETURN`,e[e.LINE_FEED=10]=`LINE_FEED`,e[e.FORM_FEED=12]=`FORM_FEED`,e[e.SPACE=32]=`SPACE`,e[e.EXCLAMATION_MARK=33]=`EXCLAMATION_MARK`,e[e.QUOTATION_MARK=34]=`QUOTATION_MARK`,e[e.AMPERSAND=38]=`AMPERSAND`,e[e.APOSTROPHE=39]=`APOSTROPHE`,e[e.HYPHEN_MINUS=45]=`HYPHEN_MINUS`,e[e.SOLIDUS=47]=`SOLIDUS`,e[e.DIGIT_0=48]=`DIGIT_0`,e[e.DIGIT_9=57]=`DIGIT_9`,e[e.SEMICOLON=59]=`SEMICOLON`,e[e.LESS_THAN_SIGN=60]=`LESS_THAN_SIGN`,e[e.EQUALS_SIGN=61]=`EQUALS_SIGN`,e[e.GREATER_THAN_SIGN=62]=`GREATER_THAN_SIGN`,e[e.QUESTION_MARK=63]=`QUESTION_MARK`,e[e.LATIN_CAPITAL_A=65]=`LATIN_CAPITAL_A`,e[e.LATIN_CAPITAL_Z=90]=`LATIN_CAPITAL_Z`,e[e.RIGHT_SQUARE_BRACKET=93]=`RIGHT_SQUARE_BRACKET`,e[e.GRAVE_ACCENT=96]=`GRAVE_ACCENT`,e[e.LATIN_SMALL_A=97]=`LATIN_SMALL_A`,e[e.LATIN_SMALL_Z=122]=`LATIN_SMALL_Z`})(H||={});let qt={DASH_DASH:`--`,CDATA_START:`[CDATA[`,DOCTYPE:`doctype`,SCRIPT:`script`,PUBLIC:`public`,SYSTEM:`system`};function Jt(e){return e>=55296&&e<=57343}function Yt(e){return e>=56320&&e<=57343}function Xt(e,t){return(e-55296)*1024+9216+t}function Zt(e){return e!==32&&e!==10&&e!==13&&e!==9&&e!==12&&e>=1&&e<=31||e>=127&&e<=159}function Qt(e){return e>=64976&&e<=65007||Kt.has(e)}var U;(function(e){e.controlCharacterInInputStream=`control-character-in-input-stream`,e.noncharacterInInputStream=`noncharacter-in-input-stream`,e.surrogateInInputStream=`surrogate-in-input-stream`,e.nonVoidHtmlElementStartTagWithTrailingSolidus=`non-void-html-element-start-tag-with-trailing-solidus`,e.endTagWithAttributes=`end-tag-with-attributes`,e.endTagWithTrailingSolidus=`end-tag-with-trailing-solidus`,e.unexpectedSolidusInTag=`unexpected-solidus-in-tag`,e.unexpectedNullCharacter=`unexpected-null-character`,e.unexpectedQuestionMarkInsteadOfTagName=`unexpected-question-mark-instead-of-tag-name`,e.invalidFirstCharacterOfTagName=`invalid-first-character-of-tag-name`,e.unexpectedEqualsSignBeforeAttributeName=`unexpected-equals-sign-before-attribute-name`,e.missingEndTagName=`missing-end-tag-name`,e.unexpectedCharacterInAttributeName=`unexpected-character-in-attribute-name`,e.unknownNamedCharacterReference=`unknown-named-character-reference`,e.missingSemicolonAfterCharacterReference=`missing-semicolon-after-character-reference`,e.unexpectedCharacterAfterDoctypeSystemIdentifier=`unexpected-character-after-doctype-system-identifier`,e.unexpectedCharacterInUnquotedAttributeValue=`unexpected-character-in-unquoted-attribute-value`,e.eofBeforeTagName=`eof-before-tag-name`,e.eofInTag=`eof-in-tag`,e.missingAttributeValue=`missing-attribute-value`,e.missingWhitespaceBetweenAttributes=`missing-whitespace-between-attributes`,e.missingWhitespaceAfterDoctypePublicKeyword=`missing-whitespace-after-doctype-public-keyword`,e.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers=`missing-whitespace-between-doctype-public-and-system-identifiers`,e.missingWhitespaceAfterDoctypeSystemKeyword=`missing-whitespace-after-doctype-system-keyword`,e.missingQuoteBeforeDoctypePublicIdentifier=`missing-quote-before-doctype-public-identifier`,e.missingQuoteBeforeDoctypeSystemIdentifier=`missing-quote-before-doctype-system-identifier`,e.missingDoctypePublicIdentifier=`missing-doctype-public-identifier`,e.missingDoctypeSystemIdentifier=`missing-doctype-system-identifier`,e.abruptDoctypePublicIdentifier=`abrupt-doctype-public-identifier`,e.abruptDoctypeSystemIdentifier=`abrupt-doctype-system-identifier`,e.cdataInHtmlContent=`cdata-in-html-content`,e.incorrectlyOpenedComment=`incorrectly-opened-comment`,e.eofInScriptHtmlCommentLikeText=`eof-in-script-html-comment-like-text`,e.eofInDoctype=`eof-in-doctype`,e.nestedComment=`nested-comment`,e.abruptClosingOfEmptyComment=`abrupt-closing-of-empty-comment`,e.eofInComment=`eof-in-comment`,e.incorrectlyClosedComment=`incorrectly-closed-comment`,e.eofInCdata=`eof-in-cdata`,e.absenceOfDigitsInNumericCharacterReference=`absence-of-digits-in-numeric-character-reference`,e.nullCharacterReference=`null-character-reference`,e.surrogateCharacterReference=`surrogate-character-reference`,e.characterReferenceOutsideUnicodeRange=`character-reference-outside-unicode-range`,e.controlCharacterReference=`control-character-reference`,e.noncharacterCharacterReference=`noncharacter-character-reference`,e.missingWhitespaceBeforeDoctypeName=`missing-whitespace-before-doctype-name`,e.missingDoctypeName=`missing-doctype-name`,e.invalidCharacterSequenceAfterDoctypeName=`invalid-character-sequence-after-doctype-name`,e.duplicateAttribute=`duplicate-attribute`,e.nonConformingDoctype=`non-conforming-doctype`,e.missingDoctype=`missing-doctype`,e.misplacedDoctype=`misplaced-doctype`,e.endTagWithoutMatchingOpenElement=`end-tag-without-matching-open-element`,e.closingOfElementWithOpenChildElements=`closing-of-element-with-open-child-elements`,e.disallowedContentInNoscriptInHead=`disallowed-content-in-noscript-in-head`,e.openElementsLeftAfterEof=`open-elements-left-after-eof`,e.abandonedHeadElementChild=`abandoned-head-element-child`,e.misplacedStartTagForHeadElement=`misplaced-start-tag-for-head-element`,e.nestedNoscriptInHead=`nested-noscript-in-head`,e.eofInElementThatCanContainOnlyText=`eof-in-element-that-can-contain-only-text`})(U||={});var $t=class{constructor(e){this.handler=e,this.html=``,this.pos=-1,this.lastGapPos=-2,this.gapStack=[],this.skipNextNewLine=!1,this.lastChunkWritten=!1,this.endOfChunkHit=!1,this.bufferWaterline=65536,this.isEol=!1,this.lineStartPos=0,this.droppedBufferSize=0,this.line=1,this.lastErrOffset=-1}get col(){return this.pos-this.lineStartPos+Number(this.lastGapPos!==this.pos)}get codePointStart(){return this.pos-Number(this.lastGapPos===this.pos)}get offset(){return this.droppedBufferSize+this.codePointStart}getError(e,t){let{line:n,col:r,offset:i}=this,a=r+t,o=i+t;return{code:e,startLine:n,endLine:n,startCol:a,endCol:a,startOffset:o,endOffset:o}}_err(e){this.handler.onParseError&&this.lastErrOffset!==this.offset&&(this.lastErrOffset=this.offset,this.handler.onParseError(this.getError(e,0)))}_addGap(){this.gapStack.push(this.lastGapPos),this.lastGapPos=this.pos}_processSurrogate(e){if(this.pos!==this.html.length-1){let t=this.html.charCodeAt(this.pos+1);if(!Yt(e)&&Yt(t))return this.pos++,this._addGap(),Xt(e,t)}else if(!this.lastChunkWritten)return this.endOfChunkHit=!0,H.EOF;return this._err(U.surrogateInInputStream),e}willDropParsedChunk(){return this.pos>this.bufferWaterline}dropParsedChunk(e=0){if(this.willDropParsedChunk()){let t=this.offset-this.droppedBufferSize-e;this.html=this.html.substring(t),this.lineStartPos-=t,this.droppedBufferSize+=t,this.pos-=t,this.lastGapPos=-2,this.gapStack.length=0,this.pos>e&&this._addGap()}}write(e,t){this.html.length>0?this.html+=e:this.html=e,this.endOfChunkHit=!1,this.lastChunkWritten=t}insertHtmlAtCurrentPos(e){this.html=this.html.substring(0,this.pos+1)+e+this.html.substring(this.pos+1),this.endOfChunkHit=!1}startsWith(e,t){if(this.pos+e.length>this.html.length)return this.endOfChunkHit=!this.lastChunkWritten,!1;if(t)return this.html.startsWith(e,this.pos);for(let t=0;t<e.length;t++)if((this.html.charCodeAt(this.pos+t)|32)!==e.charCodeAt(t))return!1;return!0}peek(e){let t=this.pos+e;if(t>=this.html.length)return this.endOfChunkHit=!this.lastChunkWritten,H.EOF;let n=this.html.charCodeAt(t);return n===H.CARRIAGE_RETURN?H.LINE_FEED:n}advance(){if(this.pos++,this.isEol&&(this.isEol=!1,this.line++,this.lineStartPos=this.pos),this.pos>=this.html.length)return this.endOfChunkHit=!this.lastChunkWritten,H.EOF;let e=this.html.charCodeAt(this.pos);return e===H.CARRIAGE_RETURN?(this.isEol=!0,this.skipNextNewLine=!0,H.LINE_FEED):e===H.LINE_FEED&&(this.isEol=!0,this.skipNextNewLine)?(this.line--,this.skipNextNewLine=!1,this._addGap(),this.advance()):(this.skipNextNewLine=!1,Jt(e)&&(e=this._processSurrogate(e)),this.handler.onParseError===null||e>31&&e<127||e===H.LINE_FEED||e===H.CARRIAGE_RETURN||e>159&&e<64976||this._checkForProblematicCharacters(e),e)}_checkForProblematicCharacters(e){Zt(e)?this._err(U.controlCharacterInInputStream):Qt(e)&&this._err(U.noncharacterInInputStream)}retreat(e){for(this.pos-=e;this.pos<this.lastGapPos;)this.lastGapPos=this.gapStack.pop(),this.pos--;this.isEol=!1}},W;(function(e){e[e.CHARACTER=0]=`CHARACTER`,e[e.NULL_CHARACTER=1]=`NULL_CHARACTER`,e[e.WHITESPACE_CHARACTER=2]=`WHITESPACE_CHARACTER`,e[e.START_TAG=3]=`START_TAG`,e[e.END_TAG=4]=`END_TAG`,e[e.COMMENT=5]=`COMMENT`,e[e.DOCTYPE=6]=`DOCTYPE`,e[e.EOF=7]=`EOF`,e[e.HIBERNATION=8]=`HIBERNATION`})(W||={});function en(e,t){for(let n=e.attrs.length-1;n>=0;n--)if(e.attrs[n].name===t)return e.attrs[n].value;return null}let tn=[8364,0,8218,402,8222,8230,8224,8225,710,8240,352,8249,338,0,381,0,0,8216,8217,8220,8221,8226,8211,8212,732,8482,353,8250,339,0,382,376];function nn(e){return e===0||e>=55296&&e<=57343||e>1114111}function rn(e){return nn(e)?65533:e>=128&&e<=159&&tn[e-128]||e}let an=["Q=¨`p0AEligMPacutebrevecircyfrgravelphamacrndogonpfpplyFunctionringscrsigntildeumlBackslashrvwedcyecausernoullistafropfrevescrumpeqCHcyOPYacutepitalDifferentialDyleyscaronedilirconintdotedillanterDotfrhiircleDotMinusPlusTimeslockwiseContourIntegralseCurlyDoubleQuoteQuoteolonengruentinttourIntegralpfroductunterClockwiseContourIntegralrossscrupCapDDotrahdJcyScyZcyaggerrrshvcaronyeltafriacriticalAcuteDotubleAcuteGraveTildemondfferentialDopftDotEqualubleContourIntegralDotwnArrowLeftArrowRightArrowTeeongLeftArrowRightArrowRightArrowRightArrowTeeUpArrowDownArrowVerticalBarwnArrowBarUpArrowBreveLeftRightVectorTeeVectorVectorBarRightTeeVectorVectorBarTeeArrowarrowscrtrokENGTHacutecaronircydotfrgravelementmacrptySmallSquareVerySmallSquareogonpfpsilonqualTildeilibriumscrimtaumlxistsponentialEFcyfrilledSmallSquareVerySmallSquareopfrAlluriertrfscrGJcyTammadbrevecedilircydotfrgopfreaterEqualLessFullEqualGreaterLessSlantEqualTildescrtHARDcyacektcircfrilbertSpaceopfrizontalLinescrtrokumpDownHumpEqualIEcyJligOcyacutecircydotfrgravemacrginaryIpliesntegralrsectionvisibleCommaTimesogonpftascrtildeukcymlJcircyfropfscrercyukcyKHcyJcyappacedilyfropfscrLJcyTacutembdangplacetrfrrcaronedilyeftAngleBracketrrowBarRightArrowCeilingDoubleBracketwnTeeVectorVectorBarFloorRightArrowVectorTeeArrowVectorriangleBarEqualUpDownVectorTeeVectorVectorBarVectorBararrowrightarrowssEqualGreaterFullEqualGreaterLessSlantEqualTildefrleftarrowmidotongLeftArrowRightArrowRightArrowleftarrowrightarrowrightarrowpfwerLeftArrowRightArrowscrhtroktMapcyediumSpacellintrffrinusPlusopfscruNJcyacutecaronedilyegativeMediumSpaceThickSpacenSpaceVeryThinSpacestedGreaterGreaterLessLesswLinefroBreaknBreakingSpacepftCongruentupCapDoubleVerticalBarElementqualTildexistsGreaterEqualFullEqualGreaterLessSlantEqualTildeHumpDownHumpEqualLeftTriangleBarEqualssEqualGreaterLessSlantEqualTildeNestedGreaterGreaterLessLessPrecedesEqualSlantEqualReverseElementightTriangleBarEqualSquareSubsetEqualpersetEqualubsetEqualcceedsEqualSlantEqualTildepersetEqualTildeEqualFullEqualTildeVerticalBarscrtildeuOEligacutecircydblacfrgravemacregaicronopfpenCurlyDoubleQuoteQuoterscrlashtildemesumlverBarraceketParenthesisPartialDcyfrhiilusMinusoincareplanepfrecedesEqualSlantEqualTildeimeoductportionalscriQUOTfropfscrRBarrEGacutengrrtlcaronedilyeverseElementquilibriumUpEquilibriumfrhoightAngleBracketrrowBarLeftArrowCeilingDoubleBracketwnTeeVectorVectorBarFloorTeeArrowVectorriangleBarEqualUpDownVectorTeeVectorVectorBarVectorBararrowopfundImpliesrightarrowscrhuleDelayedSHCHcycyOFTcyacutecaronedilircyfrhortDownArrowLeftArrowRightArrowUpArrowigmamallCircleopfqrtuareIntersectionSubsetEqualpersetEqualUnionscrtarubsetEqualcceedsEqualSlantEqualTildehThatmpersetEqualsetTHORNRADESHcycyabucaronedilyfrhereforetaickSpacenSpaceildeEqualFullEqualTildeopfripleDotscrtrokUacuterrocirbrcyevecircydblacfrgravemacrnderBarraceketParenthesisionPlusogonpfpArrowBarDownArrowDownArrowEquilibriumTeeArrowarrowdownarrowperLeftArrowRightArrowsilonringscrtildeumlVDashbarcydashleerbarticalBarLineSeparatorTildeyThinSpacefropfscrvdashWcircedgefropfscrXfriopfscrYAcyIcyUcyacutecircyfropfscrumlZHcyacutecaronydoteroWidthSpacetafropfscraacutebrevecEdircuteyeligfrgravelefsymphphamacrlgpndanddslopevgelemsdaabcdefghrtvbdsphtzarrogonpfpEacireidosproxeqringscrtympeqtildeumlwconintintbNotackcongepsilonprimesimeqrveewedgebrktbrkcongydquoecausemptyvpsirnoutahweenfrigcapircupodotplustimessqcuptartriangledownupuplusveewedgekarowlacklozengesquaretriangledownleftrightnkk12434ocknequivotopfttomwtiexDLRlrHDUduULRlrVHLRhlrboxdLRlrhDUduminusplustimesuLRlrvHLRhlrprimerevevbarscremiimeolbhsubulletmpEeqcacutepandbrcupcapupdotsretoncapsronedilircupssmdotedilmptyvnterdotfrhcyeckmarkiirEceqlearrowleftrightdRSastcircdashefnintmidscirlubsuitoloneqmmatpfnlementxesngdotintpfrodysrrarrossscrubepetdotudarrlreprsclarrppbrcapcapupdotorsrarrmlyeqprecsuccveewedgerenvearrowleftrightveewedwconintintylctydArrHaraggerlethrrshvbkarowlaccaronydaggerrrotseqegltamptyvfishtrharlriamondsuitsegammasinvideontimesonxjcylcornropollarpfteqdotminusplussquareublebarwedgewnarrowdownarrowsharpoonleftrightrbkarowcornropscryoltroktdotrifuarrharwanglezcyigrarreDDototacutestercaronircolonydotefDotrgravesdotlinterslsdotmacrptysetvsp134ngspogonpfparsllussilonvqcircolonsimlantgtrlessualsestivDDvparslrDotarrscrdotimtahumlroxclistpectationonentialefallingdotseqcyemalefiligligligriligjliglatligtnsnofopfrallkvpartintrac123456823534584556878slownscrgElacutemmadpbrevecircydotelqqslantsccdotollesfrggimeljcylEajnEapproxeqqsimopfravescrimeltccirdotlParquestrapproxrrdoteqlessqlesslesssimvertneqqnEhArrairsplfmiltrdcyrcirwbarcirceartsuitlliprconfrksearowwarowoarrmthtokleftarrowrightarrowpfrbarscrlashtrokybullpheniacutecircyecyxclffrgraveiiintntnfinotajligmacrgelinepartthofpedncarefintieodottcalegersrcallarhkprodocygonpftaprodquestscrinEdotsvvtildeukcymljcircyfrmathopfscrercyukcykappavcedilyfrgreenhcyjcyopfscrlAarrrrtailBarrEgHaracuteemptyvgranmbdangdlepquorrbfsfshklpplsimtltailesbarrbrkracekkeslducaronedililubydcaquorrdharusharsheftarrowtailharpoondownupleftarrowsrightarrowsharpoonssquigarrowthreetimesgqqslantsccdotorgessapproxdoteqgtrqgtrgtrsimfishtloorrgEhardulblkjcylarrcornerhardtrimidotoustachenEapproxeqqsimoangrrbrkngleftarrowrightarrowmapstorightarrowoparrowleftrightparflustimeswastbarzengefparltrarrcornerhardmtrisaquocrhimegqbuortroktccirdothreeimeslarrquestrPariefurdsharuharvertneqqnEmDDotacrletesepstodownleftuprkercommaydasheasuredanglefrhoicrodastcirdotnusbdulcpdrnplusodelspfpscrtposultimapmapnGgtvLeftarrowrightarrowltvRightarrowVDashdashablacutengpEidosproxturalsbspumpecapronedilongdotupydasheArrarhkrowdotquivsearimxistsfrgEeqqslantssimtrhArrarrparisdvjcylArrEarrdreftarrowrightarrowqqslantsssimtriemidopftinEdotvabcnivabcparallelsltolintrcueeceqrArrarrcwightarrowtriesccueerhortmidparallelimeqmidparqsubepeubEeseteqqcceqpEeseteqqtglildelgrianglelefteqrightequmerospvDashHarrapdashgetinfinlArretrierArrtriesimwArrarhkrownearoSacutestcircydashblacivotsoldeligfcirrgonravethbarmintlarrcirrossinetmacregaicrondnusopfparerplusrarrderoffmigoforslopevscrlasholtildemesasumlvbarparallelsimltcyercntiodmilptenkfrhivmmatoneitchforkvlanckhkvusacirbcirdouemnsimtwomointintpfundrEapcueecapproxcurlyeqeqnapproxeqqsimsimimesnEapsimodfalarlinesurfptosimurelscriuncspqfrintopfprimescruaternionsintesteqotrAarrrrtailBarrHaraceutedicemptyvngdelequorrapbfscfshklpplsimtlwtailionalsbarrbrkracekkeslducaronedililubydcaldharquorshealinepartsctgfishtloorrhardulovightarrowtailharpoondownupleftarrowsharpoonsrightarrowssquigarrowthreetimesngsingdotseqlarrharmmoustachenmidoangrrbrkparflustimespargtpolintrarrsaquocrhqbuorthreeimesriefltriuluharxsacutebquocEaproncueedilircnEapsimpolintsimydotbeeArrarhkrowctmiswartminusnxtfrownharpchcyyortmidparallelyigmafvmdoteqgElEneplusrarrlarrmallsetminusshpeparslidletesoftcylbarpfpadesuitrqcapsupssubeseteqpesetequareffrarrscretmnmiletarftarfraightepsilonphinsubEdotedotmultnEeplusrarrseteqqneqqimubpccapproxcurlyeqeqnapproxeqqsimsimmngp123EdotsubedothsolublarrmultnEeplusseteqqneqqimubpwArrarhkrownwarzligtargetubrkcaronedilydotelrecfrhere4foretasymvickapproxsimnspkapsimornildemesbardntoeapbotcirforksaprimeradeiangledownlefteqqrighteqdoteminusplussbtimepeziumscryhcytrokwixtoheadleftarrowrightarrowuArrHaracuterrbrcyevecircydarrblacharfishtrgraveharlrblklcornerroptrimacrlogonpfparrowdownarrowharpoonleftrightlussihlonuparrowsrcornerropingtriscrtdotilderifuarrmlwanglevArrBarvDashangrtrepsilonkappanothingphiiroptorhosigmaubsetneqqpsetneqqthetariangleleftrightcydasheebareqlliprbartfrltrinsubpopfproprtriscrubnEepnEezigzagwcircedbargeqierpfropfpreathscrxcapircupdtrifrhArrarrilArrarrmapnisodotpflustimerArrarrscrqcupuplustriveewedgeyacuteycircyenfricyopfscrucymlzacutecaronydoteetrftafrhcyigrarropfscrwjnjC(D%D($(D'%$$ED($'$'$%$'%E$/D'$F%'D(D&#,%%&&$%$)%+%%$E$F$'$&$(#'D&$(%$&4%($(E'%&%($&$)%*$%$%$+)()')($:&5-($'($%*&&&/%%&)%@$'$F$%&&#%%)$&$&$&$(%%%&$(%$$%&%$E$2.&0,.(.(&'%.$F%$&&&(%6)&+*),---&*/1---)-.&)*+,).%*,&,*'('2+,+)1&'1,)2&'&*('($F%'#&D%D($(E&%$$&$ED($)$'%1(2$'%E$)$'((&+$&%%$%D&$(%-#&$E$3)2$F%'%+$&#'D$$'($$($(%&%$$&$E$$$F$./'*,***'*-*($F$$#)$'%$$'$%$.$&%/$&%'$.'(#'$'$&D(D'%$$&$%D($$%&&*%($%&('+%/,($'%E%%$&$($'E%#(%$$E$F$F%'$'#'$&$'$(%$$E$F$F#'D$$(%'%%%+%%$(%'%$$2(',&,-'*'0).+)1&'('-,)'&*(*)(*/&/('/),))/&')-&'('-%1','*'''-'($E$$%+$($/+-'-',+-'-%E%/(-$&%$%'$$#&$%$-%*$E$+$F$&$$#'$($(%'%$$5+-.)+0%5)+%($E$)%1%%%$&,'(&4&*''+H'(&*-(-L-J-'-M-(&O*H&/2F2((%*(***G*M*(&W,K&+.H.-&1'/3F3(&O2(.I4('H,(().H.-.H(I.(&(+(+,+(&.$FD($$#(D(D'%$$($ED($'%&%($F$6,($$$FE'D(&&D&$)('+&'.#+$%$E$%$$$+$/%%$$%)+(+-+(%&%(&*-%$F%$C'$E$&$F#(D%$(%%%%'%$(%'%$$$%/+-*0$%$%$3)'-&-,(*(0*.,)2&(((&+(+))*0&0((/*,*)0&().&(($&%-$-$&%$$-#)%%$($($$%'%'%&%$$E$0(,(-(*$'$-$F$&%')/))/(+)1()($F$&$%&&)(%)+(+-+(&(%$%$&(+(&&C($'$'%%$%%$$(%'%$$E$+&%%K&)$'(((,(($F$+$F%'C)%%''$'&&D'%$$($ED($'$*)',&(.%&('$'%E$)*&*,%,%.%&((%(%,%/(-%%'&$'$F$(D&#($&$%$'($$%%'&$'*+'+,+(&-$E$F$F$(#($'$E$F$F#F$$$F$F#'$&$&D($'%$$E$F$F$&#'$($(%$$&$0%%$%$&$FC)$($$%D%$E&E&%$D'$$%DD($)&%%&$'&%E$$%&&&$&(&$%$&$&%&&)%*$*$*$*$*$*$*$&%(%*$&&'$&'$'%E$$%$%'%$%%%%%')%D'$F%$%&(%D(D&$*%&#'$*'*'('&*%%'&&)%$&''$'%$$'$()$%(%&%'%%&$&'$E$('&'%&''''(&('&&/.%&(&&&($($.()(+0'0'0(&%%&'$&%%&$E&G%%$F%$&&%'%&'$'$'$&$'$'$'$'$&%'$'$'$&$'$'$'$'$'$'$&&&%'$'$'$&$'$'$'$'$&(&'&(&%'$'$'$&$'$'$'$'$'$'$$($'E'$F%&%%'$%%'$''$&'%%%'$'$($#)%$&&&(&&'%&&&D%&&%$'&&E'%&%&(%$&D'%(E%'($E$&%&('%$$%&$&$'%'..()%*$*&*'*'&$&(&&&'$'(&$'($)$%&($&$'%'))&%%'&&&%E&&F$'%$'%&$F%%'$&$'$$'$))$%&&%%')$%$&(&&'%&&&%&D%')$&+*'(&((F&&.-(%&%&$*%&$(#'$&$(%'%%%%'$$)%&$(%$$$%(&%%(D%%&%($(%D$''$$&'&*''$%$%(%&%$F&)*&&$&$(&&$(%E%$&%(&&(&'&)%/%*'-'..($*%'&&$F&$%%%'$'%%'$$'%&$)$&%)#(%%D(%'$(%%G$%'%$$&$$$'%D$$E'%$&&$$%)%$%$&&$'%&(&($%%'%($$%%%$'%E$&'%%&%%'&'$$(&'%&&**'%'&&&%(%%)$'%&$&%&%%$%E$D&%%$&%&%,&,#0$%$($(%&&&%D$'$G$&%&%&$&$F%'&$'$$*D(($H$($($($'%($G%($($'%'%($'%&%%&$F#%%$$(%&($%$$($'%$$&$$%$%$&$&(%$&%&&)$*$&D'%$E$$%$$'$&$$%$%$%$$%%%''%$&$'$%&$F$'$&%%'$'$D$%%&%%&%'%(%*'%&&&)((&'&&$K%E#'$(%%%'%'&$'&'$$&$'$()&%'%'$E$*&($'%'%.'-%E%'$F%'%'$(%'C)$$E&%$$&E&$%%DD($$%'&%%'%&$'$'&%''''&%%%%&$$%'%&(&%'%$&&&(''&(&'$&%&%E%%$'D($F%%'$'&'$($'$$$%'$'E%#(%$$E$'$F$F%'$'#(($$(%$$E$($&$&$F$F#(%%%'$'$$%$$&$(%)%'%'%%'$'%%$E&%%'$(%'%'%'%'%'&'%%$&&&$'D$'%&%'($&%'&)$$(%'&%%%%$$&%&($%(&(%%$$%*,''..%'-'-1$,+,-'-%$%$&$&(%$&%&&)$*$&D'%&*'&'()''&'&$(%'%D$$%$$''$($%&$&$$%&%)%'%&$(%')'$%%%''%$&$'$%&$'&%%&%.+-')'-%.,(%&&D&&%(%'&&%$&'&$$&'%$'%)%&($%$%&$(%E%$%%'$'$%%&%($%'D$%%&%%&%'%'%'%(%'&$'$'$$*&'$K%E#(D&%%&$'&%$&&)')')%%'$(%$$'$/$E$%D'%$&&&&F&%&($($)$$&%%$($(%E$$$F%'$$%)%&#F%D&D$,(-%D%D&D$-$(%'$'%'%E%$&D&E&%&'%&(%*$D&%F(D$&&&%'%&(F%%%$$'$$%&%''$(%%F%'%'&E%')$$E$E%$&$'D'H&D%&%$&$$'%&%&$$%$&$%$$&$'%D%&%%%$&*(-&$'D'H&D'$%&%$&%($$&$FE$&%(D(F(%)$)$&%(%)$)$$&'('E'D%(%$&&&D'$(E$'%&(D(D%,%&($$%&&&D&D%*)+%%'$($%&%&%((%%%'D'$'F*%,D&%(E&$'D'$'F*%,D$&E'%%%.0%,(1%$$%$&&&%$(%'%E%'%E&D%(%'&D&D'F%'&G%F$'%''$(%%'#%D(%%$&G$%$$'%'%%%%%'$'$'%D$&E'%$$'%$$&$'%&&'%&%$$'%&%(&$&&$F$&%&%&$$%&%$&%(%F$F$%'%%%(%$$&E'%%D(&&)%D&$'#&F$''&&'$&$$%$(&&&&&$&'$E$%&$%'%&$$%*%$$()$'%%%'''$'&'%($'$G%'&'&$$$*%EE&$$%$%%%&%$&$')'*'%'*(&(&'&%&($%%&%&&%%&(''''&$'%%&%'$F%$$(#F$&$F$($F$-'&%&(%E%#(%%%'$'$&$F&&%&%)%%'$'$'%E&%%'%'$(%'$'%'%'%'%'&'%'$%'&%('$'%&%'($&%'&)$$(%'&%%%%$$&%(%&($%%$&'&'''$%%E$$(%'%D$''$($%$&$$,-'(./%(-,+(.(-(-%%%-$'%&%$$()'$'$'&%%&%&&D&&%($&'%%)$'$(%E%$%%&%($$(%'%%'$'$''$)$$#)$'$$%$%%&&%&%$&&%&%%&%&&%)%&%$$&'$'$$'%''$(%E%%%%'%)'$%%$E&&$'%'&$%)(+E$$'($($%$&&&$'$&$'$&$'$&%&'&'$'$/&&%)%%&%%$&$'D$(%$&$'%%E$()&&$$'(D&%(D%&($(&+%'$($(&+%%$&&($&$$'$F%'%'%'$&'$%0+&&%$%&$&&&$'&&'&%'$&'&'&&)%+$)&,$'%'%($%%')'*'%'*(&(&'&%$%%%$F$F$F$&$&&'&&$'&&'(%&'&'&%'$&'&&)%+$)&,$'%'%($$'%''$(%%'D'#)%$$&$(%'%$$&$($E$(('&%(&($%,(&&&%&&&E&$'E&($)%($%%$&%$&&&&&D'&%%$($'%)+'+'/%+$+(0%&&&$&(&'&%&'%)$F&$%&%'$'%1*-#'$&D(%%$'&&D'%$$'%'%&$(%DD($''$%&$()%&&%&$'E$$'%E$)%,%.,(%&%%'$'&%+$()%&&%&%&$F$'%'%%'$$'E%$)#'$&'$$'$(%+&(&*&&'$'(&$'%&('K/D(J/D&('..($%$'$%&&&%%'%'&$$E$'$G'D$F$'$'$F%G(D&F(D$)#($(&%($%'$E$F$$$$%'$F#'%&%%$'$E$'%&$$$'%&$&$&$'%E&&%'$'%&$F%'$(%&$&$(C)&$$'%$D%$E$&$F$F$&E%#)$(%$$&$(%%$E$&$)$F$F$%%%0@0000H8H40H000047P00P@001000@0B0HP@:H9T8P000LB8d@800@I0<110000QQ8400P10030005940@410020000Q02000@0200000@P0101@8000440400000000808000000000@00000000P`0000000040400@0004<000000000008000030000000000P020T400020@0@00000000000000000000000000P0000000400400000400220080000100000000000000000P000000000000P000000@00402000000000@00000000000000000000040000000000000",`Æ&ÁĂÂА𝔄ÀΑĀ⩓Ą𝔸⁡Å𝒜≔ÃÄ∖⫧⌆Б∵ℬΒ𝔅𝔹˘ℬ≎Ч©Ć⋒ⅅℭČÇĈ∰Ċ¸·ℭΧ⊙⊖⊕⊗∲”’∷⩴≡∯∮ℂ∐∳⨯𝒞⋓≍ⅅ⤑ЂЅЏ‡↡⫤ĎД∇Δ𝔇´˙˝\`˜⋄ⅆ𝔻¨⃜≐∯¨⇓⇐⇔⫤⟸⟺⟹⇒⊨⇑⇕∥↓⤓⇵̑⥐⥞↽⥖⥟⇁⥗⊤↧⇓𝒟ĐŊÐÉĚÊЭĖ𝔈È∈Ē◻▫Ę𝔼Ε⩵≂⇌ℰ⩳ΗË∃ⅇФ𝔉◼▪𝔽∀ℱℱЃ>ΓϜĞĢĜГĠ𝔊⋙𝔾≥⋛≧⪢≷⩾≳𝒢≫Ъˇ^Ĥℌℋℍ─ℋĦ≎≏ЕĲЁÍÎИİℑÌℑĪⅈ⇒∬∫⋂⁣⁢Į𝕀ΙℐĨІÏĴЙ𝔍𝕁𝒥ЈЄХЌΚĶК𝔎𝕂𝒦Љ<ĹΛ⟪ℒ↞ĽĻЛ⟨←⇤⇆⌈⟦⥡⇃⥙⌊↔⥎⊣↤⥚⊲⧏⊴⥑⥠↿⥘↼⥒⇐⇔⋚≦≶⪡⩽≲𝔏⋘⇚Ŀ⟵⟷⟶⟸⟺⟹𝕃↙↘ℒ↰Ł≪⤅М ℳ𝔐∓𝕄ℳΜЊŃŇŅН​​​​≫≪
𝔑⁠\xA0ℕ⫬≢≭∦∉≠≂̸∄≯≱≧̸≫̸≹⩾̸≵≎̸≏̸⋪⧏̸⋬≮≰≸≪̸⩽̸≴⪢̸⪡̸⊀⪯̸⋠∌⋫⧐̸⋭⊏̸⋢⊐̸⋣⊂⃒⊈⊁⪰̸⋡≿̸⊃⃒⊉≁≄≇≉∤𝒩ÑΝŒÓÔОŐ𝔒ÒŌΩΟ𝕆“‘⩔𝒪ØÕ⨷Ö‾⏞⎴⏜∂П𝔓ΦΠ±ℌℙ⪻≺⪯≼≾″∏∷∝𝒫Ψ"𝔔ℚ𝒬⤐®Ŕ⟫↠⤖ŘŖРℜ∋⇋⥯ℜΡ⟩→⇥⇄⌉⟧⥝⇂⥕⌋⊢↦⥛⊳⧐⊵⥏⥜↾⥔⇀⥓⇒ℝ⥰⇛ℛ↱⧴ЩШЬŚ⪼ŠŞŜС𝔖↓←→↑Σ∘𝕊√□⊓⊏⊑⊐⊒⊔𝒮⋆⋐⋐⊆≻⪰≽≿∋∑⋑⊃⊇⋑Þ™ЋЦ	ΤŤŢТ𝔗∴Θ   ∼≃≅≈𝕋⃛𝒯ŦÚ↟⥉ЎŬÛУŰ𝔘ÙŪ_⏟⎵⏝⋃⊎Ų𝕌↑⤒⇅↕⥮⊥↥⇑⇕↖↗ϒΥŮ𝒰ŨÜ⊫⫫В⊩⫦⋁‖‖∣|❘≀ 𝔙𝕍𝒱⊪Ŵ⋀𝔚𝕎𝒲𝔛Ξ𝕏𝒳ЯЇЮÝŶЫ𝔜𝕐𝒴ŸЖŹŽЗŻ​Ζℨℤ𝒵áă∾∾̳∿â´аæ⁡𝔞àℵℵαā⨿&∧⩕⩜⩘⩚∠⦤∠∡⦨⦩⦪⦫⦬⦭⦮⦯∟⊾⦝∢Å⍼ą𝕒≈⩰⩯≊≋'≈≊å𝒶*≈≍ãä∳⨑⫭≌϶‵∽⋍⊽⌅⌅⎵⎶≌б„∵∵⦰϶ℬβℶ≬𝔟⋂◯⋃⨀⨁⨂⨆★▽△⨄⋁⋀⤍⧫▪▴▾◂▸␣▒░▓█=⃥≡⃥⌐𝕓⊥⊥⋈╗╔╖╓═╦╩╤╧╝╚╜╙║╬╣╠╫╢╟⧉╕╒┐┌─╥╨┬┴⊟⊞⊠╛╘┘└│╪╡╞┼┤├‵˘¦𝒷⁏∽⋍\\⧅⟈••≎⪮≏≏ć∩⩄⩉⩋⩇⩀∩︀⁁ˇ⩍čçĉ⩌⩐ċ¸⦲¢·𝔠ч✓✓χ○⧃ˆ≗↺↻®Ⓢ⊛⊚⊝≗⨐⫯⧂♣♣:≔≔,@∁∘∁ℂ≅⩭∮𝕔∐©℗↵✗𝒸⫏⫑⫐⫒⋯⤸⤵⋞⋟↶⤽∪⩈⩆⩊⊍⩅∪︀↷⤼⋞⋟⋎⋏¤↶↷⋎⋏∲∱⌭⇓⥥†ℸ↓‐⊣⤏˝ďдⅆ‡⇊⩷°δ⦱⥿𝔡⇃⇂⋄⋄♦♦¨ϝ⋲÷÷⋇⋇ђ⌞⌍$𝕕˙≐≑∸∔⊡⌆↓⇊⇃⇂⤐⌟⌌𝒹ѕ⧶đ⋱▿▾⇵⥯⦦џ⟿⩷≑é⩮ě≖ê≕эėⅇ≒𝔢⪚è⪖⪘⪙⏧ℓ⪕⪗ē∅∅∅   ŋ ę𝕖⋕⧣⩱εεϵ≖≕≂⪖⪕=≟≡⩸⧥≓⥱ℯ≐≂ηðë€!∃ℰⅇ≒ф♀ﬃﬀﬄ𝔣ﬁfj♭ﬂ▱ƒ𝕗∀⋔⫙⨍½⅓¼⅕⅙⅛⅔⅖¾⅗⅜⅘⅚⅝⅞⁄⌢𝒻≧⪌ǵγϝ⪆ğĝгġ≥⋛≥≧⩾⩾⪩⪀⪂⪄⋛︀⪔𝔤≫⋙ℷѓ≷⪒⪥⪤≩⪊⪊⪈⪈≩⋧𝕘\`ℊ≳⪎⪐>⪧⩺⋗⦕⩼⪆⥸⋗⋛⪌≷≳≩︀≩︀⇔ ½ℋъ↔⥈↭ℏĥ♥♥…⊹𝔥⤥⤦⇿∻↩↪𝕙―𝒽ℏħ⁃‐í⁣îие¡⇔𝔦ìⅈ⨌∭⧜℩ĳīℑℐℑı⊷Ƶ∈℅∞⧝ı∫⊺ℤ⊺⨗⨼ёį𝕚ι⨼¿𝒾∈⋹⋵⋴⋳∈⁢ĩіïĵй𝔧ȷ𝕛𝒿јєκϰķк𝔨ĸхќ𝕜𝓀⇚⇐⤛⤎≦⪋⥢ĺ⦴ℒλ⟨⦑⟨⪅«←⇤⤟⤝↩↫⤹⥳↢⪫⤙⪭⪭︀⤌❲{[⦋⦏⦍ľļ⌈{л⤶“„⥧⥋↲≤←↢↽↼⇇↔⇆⇋↭⋋⋚≤≦⩽⩽⪨⩿⪁⪃⋚︀⪓⪅⋖⋚⪋≶≲⥼⌊𝔩≶⪑↽↼⥪▄љ≪⇇⌞⥫◺ŀ⎰⎰≨⪉⪉⪇⪇≨⋦⟬⇽⟦⟵⟷⟼⟶↫↬⦅𝕝⨭⨴∗_◊◊⧫(⦓⇆⌟⇋⥭‎⊿‹𝓁↰≲⪍⪏[‘‚ł<⪦⩹⋖⋋⋉⥶⩻⦖◃⊴◂⥊⥦≨︀≨︀∺¯♂✠✠↦↦↧↤↥▮⨩м—∡𝔪℧µ∣*⫰·−⊟∸⨪⫛…∓⊧𝕞∓𝓂∾μ⊸⊸⋙̸≫⃒≫̸⇍⇎⋘̸≪⃒≪̸⇏⊯⊮∇ń∠⃒≉⩰̸≋̸ŉ≉♮♮ℕ\xA0≎̸≏̸⩃ňņ≇⩭̸⩂н–≠⇗⤤↗↗≐̸≢⤨≂̸∄∄𝔫≧̸≱≱≧̸⩾̸⩾̸≵≯≯⇎↮⫲∋⋼⋺∋њ⇍≦̸↚‥≰↚↮≰≦̸⩽̸⩽̸≮≴≮⋪⋬∤𝕟¬∉⋹̸⋵̸∉⋷⋶∌∌⋾⋽∦∦⫽⃥∂̸⨔⊀⋠⪯̸⊀⪯̸⇏↛⤳̸↝̸↛⋫⋭⊁⋡⪰̸𝓃∤∦≁≄≄∤∦⋢⋣⊄⫅̸⊈⊂⃒⊈⫅̸⊁⪰̸⊅⫆̸⊉⊃⃒⊉⫆̸≹ñ≸⋪⋬⋫⋭ν#№ ⊭⤄≍⃒⊬≥⃒>⃒⧞⤂≤⃒<⃒⊴⃒⤃⊵⃒∼⃒⇖⤣↖↖⤧Ⓢó⊛⊚ôо⊝ő⨸⊙⦼œ⦿𝔬˛ò⧁⦵Ω∮↺⦾⦻‾⧀ōωο⦶⊖𝕠⦷⦹⊕∨↻⩝ℴℴªº⊶⩖⩗⩛ℴø⊘õ⊗⨶ö⌽∥¶∥⫳⫽∂п%.‰⊥‱𝔭φϕℳ☎π⋔ϖℏℎℏ+⨣⊞⨢∔⨥⩲±⨦⨧±⨕𝕡£≺⪳⪷≼⪯≺⪷≼⪯⪹⪵⋨≾′ℙ⪵⪹⋨∏⌮⌒⌓∝∝≾⊰𝓅ψ 𝔮⨌𝕢⁗𝓆ℍ⨖?≟"⇛⇒⤜⤏⥤∽̱ŕ√⦳⟩⦒⦥⟩»→⥵⇥⤠⤳⤞↪↬⥅⥴↣↝⤚∶ℚ⤍❳}]⦌⦎⦐řŗ⌉}р⤷⥩””↳ℜℛℜℝ▭®⥽⌋𝔯⇁⇀⥬ρϱ→↣⇁⇀⇄⇌⇉↝⋌˚≓⇄⇌‏⎱⎱⫮⟭⇾⟧⦆𝕣⨮⨵)⦔⨒⇉›𝓇↱]’’⋌⋊▹⊵▸⧎⥨℞ś‚≻⪴⪸š≽⪰şŝ⪶⪺⋩⨓≿с⋅⊡⩦⇘⤥↘↘§;⤩∖∖✶𝔰⌢♯щш∣∥­σςς∼⩪≃≃⪞⪠⪝⪟≆⨤⥲←∖⨳⧤∣⌣⪪⪬⪬︀ь/⧄⌿𝕤♠♠∥⊓⊓︀⊔⊔︀⊏⊑⊏⊑⊐⊒⊐⊒□□▪▪→𝓈∖⌣⋆☆★ϵϕ¯⊂⫅⪽⊆⫃⫁⫋⊊⪿⥹⊂⊆⫅⊊⫋⫇⫕⫓≻⪸≽⪰⪺⪶⋩≿∑♪⊃¹²³⫆⪾⫘⊇⫄⟉⫗⥻⫂⫌⊋⫀⊃⊇⫆⊋⫌⫈⫔⫖⇙⤦↙↙⤪ß⌖τ⎴ťţт⃛⌕𝔱∴∴θϑϑ≈∼ ≈∼þ˜×⊠⨱⨰∭⤨⊤⌶⫱𝕥⫚⤩‴™▵▿◃⊴≜▹⊵◬≜⨺⨹⧍⨻⏢𝓉цћŧ≬↞↠⇑⥣ú↑ўŭûу⇅ű⥮⥾𝔲ù↿↾▀⌜⌜⌏◸ū¨ų𝕦↑↕↿↾⊎υϒυ⇈⌝⌝⌎ů◹𝓊⋰ũ▵▴⇈ü⦧⇕⫨⫩⊨⦜ϵϰ∅ϕϖ∝↕ϱς⊊︀⫋︀⊋︀⫌︀ϑ⊲⊳в⊢∨⊻≚⋮||𝔳⊲⊂⃒⊃⃒𝕧∝⊳𝓋⫋︀⊊︀⫌︀⊋︀⦚ŵ⩟∧≙℘𝔴𝕨℘≀≀𝓌⋂◯⋃▽𝔵⟺⟷ξ⟸⟵⟼⋻⨀𝕩⨁⨂⟹⟶𝓍⨆⨄△⋁⋀ýяŷы¥𝔶ї𝕪𝓎юÿźžзżℨζ𝔷ж⇝𝕫𝓏‍‌`],on=2654435761,sn=2246822507,cn=1024,ln=(()=>{let e=new Uint8Array(128);for(let t=48;t<=57;t++)e[t]=t-47;for(let t=65;t<=90;t++)e[t]=t-54;for(let t=97;t<=122;t++)e[t]=t-60;return e})();function un(e,t,n){return e.charCodeAt(t)<<25|e.charCodeAt(t+1)<<18|e.charCodeAt(t+n-2)<<11|ln[e.charCodeAt(t+n-1)]<<5|n}function dn(e,t){return(e*3<<3^t)&cn-1}function fn(e,t){return(Math.imul(e,on)>>>16)*t>>>16}function pn(e,t){return(Math.imul(e,sn)>>>16)*t>>>16}function mn(e){let[t,n]=e,r=t.charCodeAt(0)-48<<6|t.charCodeAt(1)-48,i=t.charCodeAt(2)-48<<6|t.charCodeAt(3)-48,a=t.charCodeAt(4)-48<<6|t.charCodeAt(5)-48,o=6+i,s=o+2*r,c=2*a,l=new Int32Array(c),u=new Uint16Array(c),d=new Uint16Array(c),f=new Uint32Array(cn),p=new Map,m=[],h=``,g=6,_=0;for(let e=0;e<r;e++){let n=t.charCodeAt(o+2*e)-35,r=t.charCodeAt(o+2*e+1)-35,i=n&31,c=i+(r&31),v=(r>>5)+1;h=h.slice(0,i)+t.slice(g,g+c-i),g+=c-i;let y=un(h,0,c),b=2*(t.charCodeAt(s+Math.floor(e/6))-48&1<<e%6?pn:fn)(y,a);if(l[b]!==0&&(b+=1),l[b]=y,c>4){let e=h.slice(2,c-2),t=p.get(e);if(t===void 0){p.set(e,m.length),u[b]=m.length;for(let t=0;t<e.length;t+=2)m.push(e.charCodeAt(t)|e.charCodeAt(t+1)<<16)}else u[b]=t}let x=dn(h.charCodeAt(0),h.charCodeAt(1));f[x]|=c<=16?1<<c-2:32768,n&32&&(f[x]|=1<<c-2+16),d[b]=_<<2|v-1|(n&32)>>4,_+=v}return{keys:l,buckets:a,slotMidOff:u,slotValue:d,values:n,lengthBits:f,middles:new Uint32Array(m)}}function hn(e){return e-48>>>0<=9}function gn(e){return hn(e)||(e|32)-97>>>0<=25}function _n(e){return e===61||gn(e)}var vn;(function(e){e[e.Legacy=0]=`Legacy`,e[e.Strict=1]=`Strict`,e[e.Attribute=2]=`Attribute`})(vn||={});let yn=mn(an),bn=yn.keys,xn=yn.buckets,Sn=yn.slotMidOff,Cn=yn.lengthBits,wn=yn.middles,Tn=yn.slotValue,En=yn.values;function Dn(e,t,n){let r=e.charCodeAt(t),i=e.charCodeAt(t+1),a=e.charCodeAt(t+n-2),o=e.charCodeAt(t+n-1);if((r|i|a|o)>127)return-1;let s=r<<25|i<<18|a<<11|ln[o]<<5|n,c=2*((Math.imul(s,on)>>>16)*xn>>>16);for(let r=0;;r++){if(bn[c]===s&&(n<=4||On(c,e,t,n)))return c;if(bn[c+1]===s&&(n<=4||On(c+1,e,t,n)))return c+1;if(r===1)return-1;c=2*((Math.imul(s,sn)>>>16)*xn>>>16)}}function On(e,t,n,r){let i=Sn[e],a=n+2,o=n+r-2;for(;a+1<o;){if((t.charCodeAt(a)|t.charCodeAt(a+1)<<16)!==wn[i++])return!1;a+=2}return a===o||t.charCodeAt(a)===(wn[i]&65535)}let kn=(()=>{let e=new Uint8Array(128).fill(255);for(let t=0;t<10;t++)e[48+t]=t;for(let t=0;t<6;t++)e[65+t]=t+10,e[97+t]=t+10;return e})();function An(e,t,n){let r=Cn[dn(e.charCodeAt(t),e.charCodeAt(t+1))]>>>16&31;for(;r!==0;){let i=31-Math.clz32(r);if(r^=1<<i,i+2>n)continue;let a=Dn(e,t,i+2);if(a>=0&&Tn[a]&2)return a<<3|i+2}return-1}function jn(e,t,n){let r=e.slice(t,t+32).indexOf(`;`);if(r-2>>>0<=29){let n=Dn(e,t,r);if(n>=0)return n<<6|r+1}if(n!==vn.Strict){let r=An(e,t,Math.min(31,e.length-t));if(r>=0){let i=r&7;if(n!==vn.Attribute||t+i>=e.length||!_n(e.charCodeAt(t+i)))return r>>3<<6|i}}return-1}var Mn=class{emitCodePoint;errors;state=0;consumed=1;result=0;decodeMode=vn.Strict;replaceNumericCodePoint=rn;constructor(e,t){this.emitCodePoint=e,this.errors=t}stateNumericStart(e,t){return t>=e.length?-1:(e.charCodeAt(t)|32)==120?(this.state=3,this.consumed+=1,this.stateNumericHex(e,t+1)):(this.state=2,this.stateNumericDecimal(e,t))}stateNumericHex(e,t){let n=e.length,{result:r,consumed:i}=this,a=t;for(;a<n;){let t=e.charCodeAt(a),n=kn[t];if(n<=15)r=r*16+n;else return this.result=r,this.consumed=i,this.emitNumericEntity(t,3);i+=1,a+=1}return this.result=r,this.consumed=i,-1}stateNumericDecimal(e,t){let n=e.length,{result:r,consumed:i}=this,a=t;for(;a<n;){let t=e.charCodeAt(a)-48;if(t>>>0>9)return this.result=r,this.consumed=i,this.emitNumericEntity(t+48,2);r=r*10+t,i+=1,a+=1}return this.result=r,this.consumed=i,-1}emitNumericEntity(e,t){if(this.consumed<=t)return this.errors?.absenceOfDigitsInNumericCharacterReference(this.consumed),0;if(e===59)this.consumed+=1;else if(this.decodeMode===vn.Strict)return 0;return this.emitCodePoint(this.replaceNumericCodePoint(this.result),this.consumed),this.errors&&(e!==59&&this.errors.missingSemicolonAfterCharacterReference(),this.errors.validateNumericCharacterReference(this.result)),this.consumed}startEntity(e){this.decodeMode=e,this.state=0,this.result=0,this.consumed=1}write(e,t){switch(this.state){case 0:return e.charCodeAt(t)===35?(this.state=1,this.consumed+=1,this.stateNumericStart(e,t+1)):(this.state=4,this.stateNamedEntity(e,t));case 1:return this.stateNumericStart(e,t);case 2:return this.stateNumericDecimal(e,t);case 3:return this.stateNumericHex(e,t);default:return this.stateNamedEntity(e,t)}}end(){switch(this.state){case 4:return this.endNamedEntity();case 2:return this.emitNumericEntity(0,2);case 3:return this.emitNumericEntity(0,3);case 1:return this.errors?.absenceOfDigitsInNumericCharacterReference(this.consumed),0;default:return 0}}},Nn=class extends Mn{runLength=0;nameBuffer=new Uint8Array(32);emitSlot(e){let t=Tn[e],n=t>>2;this.emitCodePoint(En.charCodeAt(n),this.consumed),t&1&&this.emitCodePoint(En.charCodeAt(n+1),this.consumed)}startEntity(e){super.startEntity(e),this.runLength=0}stateNamedEntity(e,t){let n=e.length;if(this.runLength===0&&t+17<=n){let r=dn(e.charCodeAt(t),e.charCodeAt(t+1)),i=Cn[r];if(i&32768&&t+32<=n){let n=jn(e,t,this.decodeMode);if(n>=0){let r=n&63;return this.consumed=r+1,this.emitSlot(n>>6),e.charCodeAt(t+r-1)!==59&&this.errors?.missingSemicolonAfterCharacterReference(),this.consumed}return 0}let a=i&32767;for(;a!==0;){let n=a&-a;a^=n;let r=33-Math.clz32(n);if(e.charCodeAt(t+r)===59){let n=Dn(e,t,r);if(n>=0)return this.consumed=r+2,this.emitSlot(n),this.consumed}}if(!(i&32768)){if(this.decodeMode!==vn.Strict){let n=An(e,t,31);if(n>=0){let r=n&7,i=e.charCodeAt(t+r);return this.decodeMode===vn.Attribute&&_n(i)?0:(this.consumed=r+1,this.emitSlot(n>>3),this.errors?.missingSemicolonAfterCharacterReference(),this.consumed)}}return 0}}let r=t,{runLength:i}=this,a=-1,o=Math.min(n,t+32-i);for(;r<o;){let t=e.charCodeAt(r);if(!gn(t)){a=t;break}this.nameBuffer[i++]=t,r++}if(a<0&&i<32)return this.runLength=i,-1;if(a===59&&i-2>>>0<=29){let e=Pn(this.nameBuffer,i);if(e>=0)return this.consumed=i+2,this.emitSlot(e),this.consumed}if(this.decodeMode!==vn.Strict&&i>=2){let e=In(this.nameBuffer,i);if(e>=0){let t=e&7,n=t<i?this.nameBuffer[t]:a;return this.decodeMode===vn.Attribute&&_n(n)?0:(this.consumed=t+1,this.emitSlot(e>>3),this.errors?.missingSemicolonAfterCharacterReference(),this.consumed)}}return 0}endNamedEntity(){if(this.decodeMode===vn.Strict||this.runLength<2)return 0;let e=In(this.nameBuffer,this.runLength);return e<0||this.decodeMode===vn.Attribute&&(e&7)<this.runLength?0:(this.consumed=(e&7)+1,this.emitSlot(e>>3),this.errors?.missingSemicolonAfterCharacterReference(),this.consumed)}};function Pn(e,t){let n=e[0]<<25|e[1]<<18|e[t-2]<<11|ln[e[t-1]]<<5|t,r=2*((Math.imul(n,on)>>>16)*xn>>>16);for(let i=0;;i++){if(bn[r]===n&&(t<=4||Fn(r,e,t)))return r;if(bn[r+1]===n&&(t<=4||Fn(r+1,e,t)))return r+1;if(i===1)return-1;r=2*((Math.imul(n,sn)>>>16)*xn>>>16)}}function Fn(e,t,n){let r=Sn[e],i=2,a=n-2;for(;i+1<a;){if((t[i]|t[i+1]<<16)!==wn[r++])return!1;i+=2}return i===a||t[i]===(wn[r]&65535)}function In(e,t){let n=Cn[dn(e[0],e[1])]>>>16&31;for(;n!==0;){let r=31-Math.clz32(n);if(n^=1<<r,r+2>t)continue;let i=Pn(e,r+2);if(i>=0&&Tn[i]&2)return i<<3|r+2}return-1}var G;(function(e){e.HTML=`http://www.w3.org/1999/xhtml`,e.MATHML=`http://www.w3.org/1998/Math/MathML`,e.SVG=`http://www.w3.org/2000/svg`,e.XLINK=`http://www.w3.org/1999/xlink`,e.XML=`http://www.w3.org/XML/1998/namespace`,e.XMLNS=`http://www.w3.org/2000/xmlns/`})(G||={});var Ln;(function(e){e.TYPE=`type`,e.ACTION=`action`,e.ENCODING=`encoding`,e.PROMPT=`prompt`,e.NAME=`name`,e.COLOR=`color`,e.FACE=`face`,e.SIZE=`size`})(Ln||={});var Rn;(function(e){e.NO_QUIRKS=`no-quirks`,e.QUIRKS=`quirks`,e.LIMITED_QUIRKS=`limited-quirks`})(Rn||={});var K;(function(e){e.A=`a`,e.ADDRESS=`address`,e.ANNOTATION_XML=`annotation-xml`,e.APPLET=`applet`,e.AREA=`area`,e.ARTICLE=`article`,e.ASIDE=`aside`,e.B=`b`,e.BASE=`base`,e.BASEFONT=`basefont`,e.BGSOUND=`bgsound`,e.BIG=`big`,e.BLOCKQUOTE=`blockquote`,e.BODY=`body`,e.BR=`br`,e.BUTTON=`button`,e.CAPTION=`caption`,e.CENTER=`center`,e.CODE=`code`,e.COL=`col`,e.COLGROUP=`colgroup`,e.DD=`dd`,e.DESC=`desc`,e.DETAILS=`details`,e.DIALOG=`dialog`,e.DIR=`dir`,e.DIV=`div`,e.DL=`dl`,e.DT=`dt`,e.EM=`em`,e.EMBED=`embed`,e.FIELDSET=`fieldset`,e.FIGCAPTION=`figcaption`,e.FIGURE=`figure`,e.FONT=`font`,e.FOOTER=`footer`,e.FOREIGN_OBJECT=`foreignObject`,e.FORM=`form`,e.FRAME=`frame`,e.FRAMESET=`frameset`,e.H1=`h1`,e.H2=`h2`,e.H3=`h3`,e.H4=`h4`,e.H5=`h5`,e.H6=`h6`,e.HEAD=`head`,e.HEADER=`header`,e.HGROUP=`hgroup`,e.HR=`hr`,e.HTML=`html`,e.I=`i`,e.IMG=`img`,e.IMAGE=`image`,e.INPUT=`input`,e.IFRAME=`iframe`,e.KEYGEN=`keygen`,e.LABEL=`label`,e.LI=`li`,e.LINK=`link`,e.LISTING=`listing`,e.MAIN=`main`,e.MALIGNMARK=`malignmark`,e.MARQUEE=`marquee`,e.MATH=`math`,e.MENU=`menu`,e.META=`meta`,e.MGLYPH=`mglyph`,e.MI=`mi`,e.MO=`mo`,e.MN=`mn`,e.MS=`ms`,e.MTEXT=`mtext`,e.NAV=`nav`,e.NOBR=`nobr`,e.NOFRAMES=`noframes`,e.NOEMBED=`noembed`,e.NOSCRIPT=`noscript`,e.OBJECT=`object`,e.OL=`ol`,e.OPTGROUP=`optgroup`,e.OPTION=`option`,e.P=`p`,e.PARAM=`param`,e.PLAINTEXT=`plaintext`,e.PRE=`pre`,e.RB=`rb`,e.RP=`rp`,e.RT=`rt`,e.RTC=`rtc`,e.RUBY=`ruby`,e.S=`s`,e.SCRIPT=`script`,e.SEARCH=`search`,e.SECTION=`section`,e.SELECT=`select`,e.SOURCE=`source`,e.SMALL=`small`,e.SPAN=`span`,e.STRIKE=`strike`,e.STRONG=`strong`,e.STYLE=`style`,e.SUB=`sub`,e.SUMMARY=`summary`,e.SUP=`sup`,e.TABLE=`table`,e.TBODY=`tbody`,e.TEMPLATE=`template`,e.TEXTAREA=`textarea`,e.TFOOT=`tfoot`,e.TD=`td`,e.TH=`th`,e.THEAD=`thead`,e.TITLE=`title`,e.TR=`tr`,e.TRACK=`track`,e.TT=`tt`,e.U=`u`,e.UL=`ul`,e.SVG=`svg`,e.VAR=`var`,e.WBR=`wbr`,e.XMP=`xmp`})(K||={});var q;(function(e){e[e.UNKNOWN=0]=`UNKNOWN`,e[e.A=1]=`A`,e[e.ADDRESS=2]=`ADDRESS`,e[e.ANNOTATION_XML=3]=`ANNOTATION_XML`,e[e.APPLET=4]=`APPLET`,e[e.AREA=5]=`AREA`,e[e.ARTICLE=6]=`ARTICLE`,e[e.ASIDE=7]=`ASIDE`,e[e.B=8]=`B`,e[e.BASE=9]=`BASE`,e[e.BASEFONT=10]=`BASEFONT`,e[e.BGSOUND=11]=`BGSOUND`,e[e.BIG=12]=`BIG`,e[e.BLOCKQUOTE=13]=`BLOCKQUOTE`,e[e.BODY=14]=`BODY`,e[e.BR=15]=`BR`,e[e.BUTTON=16]=`BUTTON`,e[e.CAPTION=17]=`CAPTION`,e[e.CENTER=18]=`CENTER`,e[e.CODE=19]=`CODE`,e[e.COL=20]=`COL`,e[e.COLGROUP=21]=`COLGROUP`,e[e.DD=22]=`DD`,e[e.DESC=23]=`DESC`,e[e.DETAILS=24]=`DETAILS`,e[e.DIALOG=25]=`DIALOG`,e[e.DIR=26]=`DIR`,e[e.DIV=27]=`DIV`,e[e.DL=28]=`DL`,e[e.DT=29]=`DT`,e[e.EM=30]=`EM`,e[e.EMBED=31]=`EMBED`,e[e.FIELDSET=32]=`FIELDSET`,e[e.FIGCAPTION=33]=`FIGCAPTION`,e[e.FIGURE=34]=`FIGURE`,e[e.FONT=35]=`FONT`,e[e.FOOTER=36]=`FOOTER`,e[e.FOREIGN_OBJECT=37]=`FOREIGN_OBJECT`,e[e.FORM=38]=`FORM`,e[e.FRAME=39]=`FRAME`,e[e.FRAMESET=40]=`FRAMESET`,e[e.H1=41]=`H1`,e[e.H2=42]=`H2`,e[e.H3=43]=`H3`,e[e.H4=44]=`H4`,e[e.H5=45]=`H5`,e[e.H6=46]=`H6`,e[e.HEAD=47]=`HEAD`,e[e.HEADER=48]=`HEADER`,e[e.HGROUP=49]=`HGROUP`,e[e.HR=50]=`HR`,e[e.HTML=51]=`HTML`,e[e.I=52]=`I`,e[e.IMG=53]=`IMG`,e[e.IMAGE=54]=`IMAGE`,e[e.INPUT=55]=`INPUT`,e[e.IFRAME=56]=`IFRAME`,e[e.KEYGEN=57]=`KEYGEN`,e[e.LABEL=58]=`LABEL`,e[e.LI=59]=`LI`,e[e.LINK=60]=`LINK`,e[e.LISTING=61]=`LISTING`,e[e.MAIN=62]=`MAIN`,e[e.MALIGNMARK=63]=`MALIGNMARK`,e[e.MARQUEE=64]=`MARQUEE`,e[e.MATH=65]=`MATH`,e[e.MENU=66]=`MENU`,e[e.META=67]=`META`,e[e.MGLYPH=68]=`MGLYPH`,e[e.MI=69]=`MI`,e[e.MO=70]=`MO`,e[e.MN=71]=`MN`,e[e.MS=72]=`MS`,e[e.MTEXT=73]=`MTEXT`,e[e.NAV=74]=`NAV`,e[e.NOBR=75]=`NOBR`,e[e.NOFRAMES=76]=`NOFRAMES`,e[e.NOEMBED=77]=`NOEMBED`,e[e.NOSCRIPT=78]=`NOSCRIPT`,e[e.OBJECT=79]=`OBJECT`,e[e.OL=80]=`OL`,e[e.OPTGROUP=81]=`OPTGROUP`,e[e.OPTION=82]=`OPTION`,e[e.P=83]=`P`,e[e.PARAM=84]=`PARAM`,e[e.PLAINTEXT=85]=`PLAINTEXT`,e[e.PRE=86]=`PRE`,e[e.RB=87]=`RB`,e[e.RP=88]=`RP`,e[e.RT=89]=`RT`,e[e.RTC=90]=`RTC`,e[e.RUBY=91]=`RUBY`,e[e.S=92]=`S`,e[e.SCRIPT=93]=`SCRIPT`,e[e.SEARCH=94]=`SEARCH`,e[e.SECTION=95]=`SECTION`,e[e.SELECT=96]=`SELECT`,e[e.SOURCE=97]=`SOURCE`,e[e.SMALL=98]=`SMALL`,e[e.SPAN=99]=`SPAN`,e[e.STRIKE=100]=`STRIKE`,e[e.STRONG=101]=`STRONG`,e[e.STYLE=102]=`STYLE`,e[e.SUB=103]=`SUB`,e[e.SUMMARY=104]=`SUMMARY`,e[e.SUP=105]=`SUP`,e[e.TABLE=106]=`TABLE`,e[e.TBODY=107]=`TBODY`,e[e.TEMPLATE=108]=`TEMPLATE`,e[e.TEXTAREA=109]=`TEXTAREA`,e[e.TFOOT=110]=`TFOOT`,e[e.TD=111]=`TD`,e[e.TH=112]=`TH`,e[e.THEAD=113]=`THEAD`,e[e.TITLE=114]=`TITLE`,e[e.TR=115]=`TR`,e[e.TRACK=116]=`TRACK`,e[e.TT=117]=`TT`,e[e.U=118]=`U`,e[e.UL=119]=`UL`,e[e.SVG=120]=`SVG`,e[e.VAR=121]=`VAR`,e[e.WBR=122]=`WBR`,e[e.XMP=123]=`XMP`})(q||={});let zn=new Map([[K.A,q.A],[K.ADDRESS,q.ADDRESS],[K.ANNOTATION_XML,q.ANNOTATION_XML],[K.APPLET,q.APPLET],[K.AREA,q.AREA],[K.ARTICLE,q.ARTICLE],[K.ASIDE,q.ASIDE],[K.B,q.B],[K.BASE,q.BASE],[K.BASEFONT,q.BASEFONT],[K.BGSOUND,q.BGSOUND],[K.BIG,q.BIG],[K.BLOCKQUOTE,q.BLOCKQUOTE],[K.BODY,q.BODY],[K.BR,q.BR],[K.BUTTON,q.BUTTON],[K.CAPTION,q.CAPTION],[K.CENTER,q.CENTER],[K.CODE,q.CODE],[K.COL,q.COL],[K.COLGROUP,q.COLGROUP],[K.DD,q.DD],[K.DESC,q.DESC],[K.DETAILS,q.DETAILS],[K.DIALOG,q.DIALOG],[K.DIR,q.DIR],[K.DIV,q.DIV],[K.DL,q.DL],[K.DT,q.DT],[K.EM,q.EM],[K.EMBED,q.EMBED],[K.FIELDSET,q.FIELDSET],[K.FIGCAPTION,q.FIGCAPTION],[K.FIGURE,q.FIGURE],[K.FONT,q.FONT],[K.FOOTER,q.FOOTER],[K.FOREIGN_OBJECT,q.FOREIGN_OBJECT],[K.FORM,q.FORM],[K.FRAME,q.FRAME],[K.FRAMESET,q.FRAMESET],[K.H1,q.H1],[K.H2,q.H2],[K.H3,q.H3],[K.H4,q.H4],[K.H5,q.H5],[K.H6,q.H6],[K.HEAD,q.HEAD],[K.HEADER,q.HEADER],[K.HGROUP,q.HGROUP],[K.HR,q.HR],[K.HTML,q.HTML],[K.I,q.I],[K.IMG,q.IMG],[K.IMAGE,q.IMAGE],[K.INPUT,q.INPUT],[K.IFRAME,q.IFRAME],[K.KEYGEN,q.KEYGEN],[K.LABEL,q.LABEL],[K.LI,q.LI],[K.LINK,q.LINK],[K.LISTING,q.LISTING],[K.MAIN,q.MAIN],[K.MALIGNMARK,q.MALIGNMARK],[K.MARQUEE,q.MARQUEE],[K.MATH,q.MATH],[K.MENU,q.MENU],[K.META,q.META],[K.MGLYPH,q.MGLYPH],[K.MI,q.MI],[K.MO,q.MO],[K.MN,q.MN],[K.MS,q.MS],[K.MTEXT,q.MTEXT],[K.NAV,q.NAV],[K.NOBR,q.NOBR],[K.NOFRAMES,q.NOFRAMES],[K.NOEMBED,q.NOEMBED],[K.NOSCRIPT,q.NOSCRIPT],[K.OBJECT,q.OBJECT],[K.OL,q.OL],[K.OPTGROUP,q.OPTGROUP],[K.OPTION,q.OPTION],[K.P,q.P],[K.PARAM,q.PARAM],[K.PLAINTEXT,q.PLAINTEXT],[K.PRE,q.PRE],[K.RB,q.RB],[K.RP,q.RP],[K.RT,q.RT],[K.RTC,q.RTC],[K.RUBY,q.RUBY],[K.S,q.S],[K.SCRIPT,q.SCRIPT],[K.SEARCH,q.SEARCH],[K.SECTION,q.SECTION],[K.SELECT,q.SELECT],[K.SOURCE,q.SOURCE],[K.SMALL,q.SMALL],[K.SPAN,q.SPAN],[K.STRIKE,q.STRIKE],[K.STRONG,q.STRONG],[K.STYLE,q.STYLE],[K.SUB,q.SUB],[K.SUMMARY,q.SUMMARY],[K.SUP,q.SUP],[K.TABLE,q.TABLE],[K.TBODY,q.TBODY],[K.TEMPLATE,q.TEMPLATE],[K.TEXTAREA,q.TEXTAREA],[K.TFOOT,q.TFOOT],[K.TD,q.TD],[K.TH,q.TH],[K.THEAD,q.THEAD],[K.TITLE,q.TITLE],[K.TR,q.TR],[K.TRACK,q.TRACK],[K.TT,q.TT],[K.U,q.U],[K.UL,q.UL],[K.SVG,q.SVG],[K.VAR,q.VAR],[K.WBR,q.WBR],[K.XMP,q.XMP]]);function Bn(e){return zn.get(e)??q.UNKNOWN}let J=q,Vn={[G.HTML]:new Set([J.ADDRESS,J.APPLET,J.AREA,J.ARTICLE,J.ASIDE,J.BASE,J.BASEFONT,J.BGSOUND,J.BLOCKQUOTE,J.BODY,J.BR,J.BUTTON,J.CAPTION,J.CENTER,J.COL,J.COLGROUP,J.DD,J.DETAILS,J.DIR,J.DIV,J.DL,J.DT,J.EMBED,J.FIELDSET,J.FIGCAPTION,J.FIGURE,J.FOOTER,J.FORM,J.FRAME,J.FRAMESET,J.H1,J.H2,J.H3,J.H4,J.H5,J.H6,J.HEAD,J.HEADER,J.HGROUP,J.HR,J.HTML,J.IFRAME,J.IMG,J.INPUT,J.LI,J.LINK,J.LISTING,J.MAIN,J.MARQUEE,J.MENU,J.META,J.NAV,J.NOEMBED,J.NOFRAMES,J.NOSCRIPT,J.OBJECT,J.OL,J.P,J.PARAM,J.PLAINTEXT,J.PRE,J.SCRIPT,J.SECTION,J.SELECT,J.SOURCE,J.STYLE,J.SUMMARY,J.TABLE,J.TBODY,J.TD,J.TEMPLATE,J.TEXTAREA,J.TFOOT,J.TH,J.THEAD,J.TITLE,J.TR,J.TRACK,J.UL,J.WBR,J.XMP]),[G.MATHML]:new Set([J.MI,J.MO,J.MN,J.MS,J.MTEXT,J.ANNOTATION_XML]),[G.SVG]:new Set([J.TITLE,J.FOREIGN_OBJECT,J.DESC]),[G.XLINK]:new Set,[G.XML]:new Set,[G.XMLNS]:new Set},Hn=new Set([J.H1,J.H2,J.H3,J.H4,J.H5,J.H6]),Un=new Set([K.STYLE,K.SCRIPT,K.XMP,K.IFRAME,K.NOEMBED,K.NOFRAMES,K.PLAINTEXT]);function Wn(e,t){return Un.has(e)||t&&e===K.NOSCRIPT}var Y;(function(e){e[e.DATA=0]=`DATA`,e[e.RCDATA=1]=`RCDATA`,e[e.RAWTEXT=2]=`RAWTEXT`,e[e.SCRIPT_DATA=3]=`SCRIPT_DATA`,e[e.PLAINTEXT=4]=`PLAINTEXT`,e[e.TAG_OPEN=5]=`TAG_OPEN`,e[e.END_TAG_OPEN=6]=`END_TAG_OPEN`,e[e.TAG_NAME=7]=`TAG_NAME`,e[e.RCDATA_LESS_THAN_SIGN=8]=`RCDATA_LESS_THAN_SIGN`,e[e.RCDATA_END_TAG_OPEN=9]=`RCDATA_END_TAG_OPEN`,e[e.RCDATA_END_TAG_NAME=10]=`RCDATA_END_TAG_NAME`,e[e.RAWTEXT_LESS_THAN_SIGN=11]=`RAWTEXT_LESS_THAN_SIGN`,e[e.RAWTEXT_END_TAG_OPEN=12]=`RAWTEXT_END_TAG_OPEN`,e[e.RAWTEXT_END_TAG_NAME=13]=`RAWTEXT_END_TAG_NAME`,e[e.SCRIPT_DATA_LESS_THAN_SIGN=14]=`SCRIPT_DATA_LESS_THAN_SIGN`,e[e.SCRIPT_DATA_END_TAG_OPEN=15]=`SCRIPT_DATA_END_TAG_OPEN`,e[e.SCRIPT_DATA_END_TAG_NAME=16]=`SCRIPT_DATA_END_TAG_NAME`,e[e.SCRIPT_DATA_ESCAPE_START=17]=`SCRIPT_DATA_ESCAPE_START`,e[e.SCRIPT_DATA_ESCAPE_START_DASH=18]=`SCRIPT_DATA_ESCAPE_START_DASH`,e[e.SCRIPT_DATA_ESCAPED=19]=`SCRIPT_DATA_ESCAPED`,e[e.SCRIPT_DATA_ESCAPED_DASH=20]=`SCRIPT_DATA_ESCAPED_DASH`,e[e.SCRIPT_DATA_ESCAPED_DASH_DASH=21]=`SCRIPT_DATA_ESCAPED_DASH_DASH`,e[e.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN=22]=`SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN`,e[e.SCRIPT_DATA_ESCAPED_END_TAG_OPEN=23]=`SCRIPT_DATA_ESCAPED_END_TAG_OPEN`,e[e.SCRIPT_DATA_ESCAPED_END_TAG_NAME=24]=`SCRIPT_DATA_ESCAPED_END_TAG_NAME`,e[e.SCRIPT_DATA_DOUBLE_ESCAPE_START=25]=`SCRIPT_DATA_DOUBLE_ESCAPE_START`,e[e.SCRIPT_DATA_DOUBLE_ESCAPED=26]=`SCRIPT_DATA_DOUBLE_ESCAPED`,e[e.SCRIPT_DATA_DOUBLE_ESCAPED_DASH=27]=`SCRIPT_DATA_DOUBLE_ESCAPED_DASH`,e[e.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH=28]=`SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH`,e[e.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN=29]=`SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN`,e[e.SCRIPT_DATA_DOUBLE_ESCAPE_END=30]=`SCRIPT_DATA_DOUBLE_ESCAPE_END`,e[e.BEFORE_ATTRIBUTE_NAME=31]=`BEFORE_ATTRIBUTE_NAME`,e[e.ATTRIBUTE_NAME=32]=`ATTRIBUTE_NAME`,e[e.AFTER_ATTRIBUTE_NAME=33]=`AFTER_ATTRIBUTE_NAME`,e[e.BEFORE_ATTRIBUTE_VALUE=34]=`BEFORE_ATTRIBUTE_VALUE`,e[e.ATTRIBUTE_VALUE_DOUBLE_QUOTED=35]=`ATTRIBUTE_VALUE_DOUBLE_QUOTED`,e[e.ATTRIBUTE_VALUE_SINGLE_QUOTED=36]=`ATTRIBUTE_VALUE_SINGLE_QUOTED`,e[e.ATTRIBUTE_VALUE_UNQUOTED=37]=`ATTRIBUTE_VALUE_UNQUOTED`,e[e.AFTER_ATTRIBUTE_VALUE_QUOTED=38]=`AFTER_ATTRIBUTE_VALUE_QUOTED`,e[e.SELF_CLOSING_START_TAG=39]=`SELF_CLOSING_START_TAG`,e[e.BOGUS_COMMENT=40]=`BOGUS_COMMENT`,e[e.MARKUP_DECLARATION_OPEN=41]=`MARKUP_DECLARATION_OPEN`,e[e.COMMENT_START=42]=`COMMENT_START`,e[e.COMMENT_START_DASH=43]=`COMMENT_START_DASH`,e[e.COMMENT=44]=`COMMENT`,e[e.COMMENT_LESS_THAN_SIGN=45]=`COMMENT_LESS_THAN_SIGN`,e[e.COMMENT_LESS_THAN_SIGN_BANG=46]=`COMMENT_LESS_THAN_SIGN_BANG`,e[e.COMMENT_LESS_THAN_SIGN_BANG_DASH=47]=`COMMENT_LESS_THAN_SIGN_BANG_DASH`,e[e.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH=48]=`COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH`,e[e.COMMENT_END_DASH=49]=`COMMENT_END_DASH`,e[e.COMMENT_END=50]=`COMMENT_END`,e[e.COMMENT_END_BANG=51]=`COMMENT_END_BANG`,e[e.DOCTYPE=52]=`DOCTYPE`,e[e.BEFORE_DOCTYPE_NAME=53]=`BEFORE_DOCTYPE_NAME`,e[e.DOCTYPE_NAME=54]=`DOCTYPE_NAME`,e[e.AFTER_DOCTYPE_NAME=55]=`AFTER_DOCTYPE_NAME`,e[e.AFTER_DOCTYPE_PUBLIC_KEYWORD=56]=`AFTER_DOCTYPE_PUBLIC_KEYWORD`,e[e.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER=57]=`BEFORE_DOCTYPE_PUBLIC_IDENTIFIER`,e[e.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED=58]=`DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED`,e[e.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED=59]=`DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED`,e[e.AFTER_DOCTYPE_PUBLIC_IDENTIFIER=60]=`AFTER_DOCTYPE_PUBLIC_IDENTIFIER`,e[e.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS=61]=`BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS`,e[e.AFTER_DOCTYPE_SYSTEM_KEYWORD=62]=`AFTER_DOCTYPE_SYSTEM_KEYWORD`,e[e.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER=63]=`BEFORE_DOCTYPE_SYSTEM_IDENTIFIER`,e[e.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED=64]=`DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED`,e[e.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED=65]=`DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED`,e[e.AFTER_DOCTYPE_SYSTEM_IDENTIFIER=66]=`AFTER_DOCTYPE_SYSTEM_IDENTIFIER`,e[e.BOGUS_DOCTYPE=67]=`BOGUS_DOCTYPE`,e[e.CDATA_SECTION=68]=`CDATA_SECTION`,e[e.CDATA_SECTION_BRACKET=69]=`CDATA_SECTION_BRACKET`,e[e.CDATA_SECTION_END=70]=`CDATA_SECTION_END`,e[e.CHARACTER_REFERENCE=71]=`CHARACTER_REFERENCE`,e[e.AMBIGUOUS_AMPERSAND=72]=`AMBIGUOUS_AMPERSAND`})(Y||={});let Gn={DATA:Y.DATA,RCDATA:Y.RCDATA,RAWTEXT:Y.RAWTEXT,SCRIPT_DATA:Y.SCRIPT_DATA,PLAINTEXT:Y.PLAINTEXT,CDATA_SECTION:Y.CDATA_SECTION};function Kn(e){return e>=H.DIGIT_0&&e<=H.DIGIT_9}function qn(e){return e>=H.LATIN_CAPITAL_A&&e<=H.LATIN_CAPITAL_Z}function Jn(e){return e>=H.LATIN_SMALL_A&&e<=H.LATIN_SMALL_Z}function Yn(e){return Jn(e)||qn(e)}function Xn(e){return Yn(e)||Kn(e)}function Zn(e){return e+32}function Qn(e){return e===H.SPACE||e===H.LINE_FEED||e===H.TABULATION||e===H.FORM_FEED||e===H.CARRIAGE_RETURN}function $n(e){return Qn(e)||e===H.SOLIDUS||e===H.GREATER_THAN_SIGN}function er(e){return e===H.NULL?U.nullCharacterReference:e>1114111?U.characterReferenceOutsideUnicodeRange:Jt(e)?U.surrogateCharacterReference:Qt(e)?U.noncharacterCharacterReference:Zt(e)||e===H.CARRIAGE_RETURN?U.controlCharacterReference:null}var tr=class{constructor(e,t){this.options=e,this.handler=t,this.paused=!1,this.inLoop=!1,this.inForeignNode=!1,this.lastStartTagName=``,this.active=!1,this.state=Y.DATA,this.returnState=Y.DATA,this.entityStartPos=0,this.consumedAfterSnapshot=-1,this.currentCharacterToken=null,this.currentToken=null,this.currentAttr={name:``,value:``},this.currentAttrLocation=null,this.currentAttrNames=null,this.runStart=0,this.runEnd=0,this.preprocessor=new $t(t),this.currentLocation=this.getCurrentLocation(-1),this.entityDecoder=new Nn((e,t)=>{this.preprocessor.pos=this.entityStartPos+t-1,this._isCharacterReferenceInAttribute()||this._ensureCharacterToken(Qn(e)?W.WHITESPACE_CHARACTER:e===H.NULL?W.NULL_CHARACTER:W.CHARACTER),this._extendRunWith(String.fromCodePoint(e),0),this.entityStartPos=this.preprocessor.pos-t+1},t.onParseError?{missingSemicolonAfterCharacterReference:()=>{this._err(U.missingSemicolonAfterCharacterReference,1)},absenceOfDigitsInNumericCharacterReference:e=>{this._err(U.absenceOfDigitsInNumericCharacterReference,this.entityStartPos-this.preprocessor.pos+e)},validateNumericCharacterReference:e=>{let t=er(e);t&&this._err(t,1)}}:void 0)}_err(e,t=0){var n,r;(r=(n=this.handler).onParseError)==null||r.call(n,this.preprocessor.getError(e,t))}getCurrentLocation(e){return this.options.sourceCodeLocationInfo?{startLine:this.preprocessor.line,startCol:this.preprocessor.col-e,startOffset:this.preprocessor.offset-e,endLine:-1,endCol:-1,endOffset:-1}:null}_runParsingLoop(){if(!this.inLoop){for(this.inLoop=!0;this.active&&!this.paused;){this.consumedAfterSnapshot=0;let e=this._consume();this._ensureHibernation()||this._callState(e)}this.inLoop=!1}}flushCharacters(){if(this.inLoop)throw Error(`Cannot flush characters from a tokenizer callback`);let e=this.currentCharacterToken?.location,t=null;e&&(t=this.getCharacterTokenEndLocation(e),this.currentLocation=t),this.inLoop=!0;try{this._emitCurrentCharacterToken(t)}finally{this.inLoop=!1}this._runParsingLoop()}getCharacterTokenEndLocation(e){let t=this.getCharacterTokenEndOffset(),n=this.preprocessor.html.slice(e.startOffset-this.preprocessor.droppedBufferSize,t-this.preprocessor.droppedBufferSize),r=e.startLine,i=-1;for(let e=n.indexOf(`
`);e!==-1;e=n.indexOf(`
`,e+1))r++,i=e;for(let e=n.indexOf(`\r`);e!==-1;e=n.indexOf(`\r`,e+1))n.charCodeAt(e+1)!==H.LINE_FEED&&(r++,i=Math.max(i,e));return{startLine:r,startCol:i===-1?e.startCol+n.length:n.length-i,startOffset:t,endLine:-1,endCol:-1,endOffset:-1}}getCharacterTokenEndOffset(){let e=this.preprocessor.droppedBufferSize+this.preprocessor.pos+1,t=this.currentToken?.location;switch(this.state){case Y.TAG_OPEN:case Y.RCDATA_LESS_THAN_SIGN:case Y.RAWTEXT_LESS_THAN_SIGN:case Y.SCRIPT_DATA_LESS_THAN_SIGN:case Y.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN:case Y.CDATA_SECTION_BRACKET:return e-1;case Y.END_TAG_OPEN:case Y.MARKUP_DECLARATION_OPEN:case Y.RCDATA_END_TAG_OPEN:case Y.RCDATA_END_TAG_NAME:case Y.RAWTEXT_END_TAG_OPEN:case Y.RAWTEXT_END_TAG_NAME:case Y.SCRIPT_DATA_END_TAG_OPEN:case Y.SCRIPT_DATA_END_TAG_NAME:case Y.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:case Y.SCRIPT_DATA_ESCAPED_END_TAG_NAME:case Y.CDATA_SECTION_END:return e-2;case Y.CHARACTER_REFERENCE:return this._isCharacterReferenceInAttribute()&&t?t.startOffset:this.preprocessor.droppedBufferSize+this.entityStartPos;case Y.DOCTYPE:case Y.BEFORE_DOCTYPE_NAME:return this.currentLocation.startOffset;default:return t&&(this.state===Y.TAG_NAME||this.state>=Y.BEFORE_ATTRIBUTE_NAME&&this.state<=Y.BOGUS_COMMENT||this.state>=Y.COMMENT_START&&this.state<=Y.BOGUS_DOCTYPE)?t.startOffset:e}}pause(){this.paused=!0}resume(e){if(!this.paused)throw Error(`Parser was already resumed`);this.paused=!1,!this.inLoop&&(this._runParsingLoop(),this.paused||e?.())}write(e,t,n){this.active=!0,this.preprocessor.write(e,t),this._runParsingLoop(),this.paused||n?.()}insertHtmlAtCurrentPos(e){this.active=!0,this.preprocessor.insertHtmlAtCurrentPos(e),this._runParsingLoop()}flushCurrentCharacterToken(){if(this.paused||this.active||!this.currentCharacterToken||this.currentToken||this.state===Y.DOCTYPE||this.state===Y.BEFORE_DOCTYPE_NAME||!this.preprocessor.willDropParsedChunk())return;let e=this.preprocessor.droppedBufferSize+this.preprocessor.pos+1-this.getCharacterTokenEndOffset();this.preprocessor.advance(),this.currentLocation=this.getCurrentLocation(e),this.preprocessor.retreat(1),this._emitCurrentCharacterToken(this.currentLocation),this._createCharacterToken(W.CHARACTER),this.preprocessor.dropParsedChunk(Math.max(e-1,0)),this.entityStartPos=this.preprocessor.pos+1-e}_ensureHibernation(){return this.preprocessor.endOfChunkHit?(this.preprocessor.retreat(this.consumedAfterSnapshot),this.consumedAfterSnapshot=0,this.active=!1,!0):!1}_consume(){return this.consumedAfterSnapshot++,this.preprocessor.advance()}_advanceBy(e){this.consumedAfterSnapshot+=e;for(let t=0;t<e;t++)this.preprocessor.advance()}_consumeSequenceIfMatch(e,t){return this.preprocessor.startsWith(e,t)?(this._advanceBy(e.length-1),!0):!1}_createStartTagToken(){this._flushRun(``),this.currentToken={type:W.START_TAG,tagName:``,tagID:q.UNKNOWN,selfClosing:!1,ackSelfClosing:!1,attrs:[],location:this.getCurrentLocation(1)}}_createEndTagToken(){this._flushRun(``),this.currentToken={type:W.END_TAG,tagName:``,tagID:q.UNKNOWN,selfClosing:!1,ackSelfClosing:!1,attrs:[],location:this.getCurrentLocation(2)}}_createCommentToken(e){this._flushRun(``),this.currentToken={type:W.COMMENT,data:``,location:this.getCurrentLocation(e)}}_createDoctypeToken(e){this._flushRun(``),this.currentToken={type:W.DOCTYPE,name:e,forceQuirks:!1,publicId:null,systemId:null,location:this.currentLocation}}_createCharacterToken(e){if(this.currentLocation){let e=this.currentLocation.startOffset-this.preprocessor.droppedBufferSize;this.preprocessor.html[e]===`
`&&this.preprocessor.html[e-1]===`\r`&&this.currentLocation.startOffset++}this.currentCharacterToken={type:e,chars:``,location:this.currentLocation}}_createAttr(e){this._flushRun(``),this.currentAttr={name:e,value:``},this.currentAttrLocation=this.getCurrentLocation(0)}_leaveAttrName(){var e;let t=this.currentToken,{name:n}=this.currentAttr,r=this.currentAttrNames,i;if(r===null?(i=en(t,n)!==null,!i&&t.attrs.length===64&&(this.currentAttrNames=new Set(t.attrs.map(e=>e.name)).add(n))):(i=r.has(n),i||r.add(n)),i)this._err(U.duplicateAttribute);else if(t.attrs.push(this.currentAttr),t.location&&this.currentAttrLocation){let n=(e=t.location).attrs??(e.attrs=Object.create(null));n[this.currentAttr.name]=this.currentAttrLocation,this._leaveAttrValue()}}_leaveAttrValue(){this.currentAttrLocation&&(this.currentAttrLocation.endLine=this.preprocessor.line,this.currentAttrLocation.endCol=this.preprocessor.col,this.currentAttrLocation.endOffset=this.preprocessor.offset)}_flushRun(e){if(this.runEnd===this.runStart&&e.length===0)return;let t=this.preprocessor.html.slice(this.runStart,this.runEnd),n=(t.length<13?t:` ${t}`.slice(1))+e,r=this.currentToken;this.runStart=this.runEnd,r===null?this.currentCharacterToken.chars+=n:r.type===W.COMMENT?r.data+=n:this.currentAttr.value+=n}_extendRun(e){let{preprocessor:t}=this;if(e===H.LINE_FEED&&t.html.charCodeAt(t.pos)!==H.LINE_FEED)this._flushRun(`
`),this.runStart=t.pos+1;else{let n=t.pos-Number(e>65535);n!==this.runEnd&&(this._flushRun(``),this.runStart=n)}this.runEnd=t.pos+1}_extendRunWith(e,t){let{preprocessor:n}=this,r=n.codePointStart+1+t-e.length;r>=0&&n.html.startsWith(e,r)?r!==this.runEnd&&(this._flushRun(``),this.runStart=r):(this._flushRun(e),this.runStart=r+e.length),this.runEnd=r+e.length}prepareToken(e){this._emitCurrentCharacterToken(e.location),this.currentToken=null,e.location&&(e.location.endLine=this.preprocessor.line,e.location.endCol=this.preprocessor.col+1,e.location.endOffset=this.preprocessor.offset+1),this.currentLocation=this.getCurrentLocation(-1)}emitCurrentTagToken(){let e=this.currentToken;this.currentAttrNames=null,this.prepareToken(e),e.tagID=Bn(e.tagName),e.type===W.START_TAG?(this.lastStartTagName=e.tagName,this.handler.onStartTag(e)):(e.attrs.length>0&&this._err(U.endTagWithAttributes),e.selfClosing&&this._err(U.endTagWithTrailingSolidus),this.handler.onEndTag(e)),this.preprocessor.dropParsedChunk()}emitCurrentComment(e){this.prepareToken(e),this.handler.onComment(e),this.preprocessor.dropParsedChunk()}emitCurrentDoctype(e){this.prepareToken(e),this.handler.onDoctype(e),this.preprocessor.dropParsedChunk()}_emitCurrentCharacterToken(e){if(this._flushRun(``),this.currentCharacterToken){switch(e&&this.currentCharacterToken.location&&(this.currentCharacterToken.location.endLine=e.startLine,this.currentCharacterToken.location.endCol=e.startCol,this.currentCharacterToken.location.endOffset=e.startOffset),this.currentCharacterToken.type){case W.CHARACTER:this.handler.onCharacter(this.currentCharacterToken);break;case W.NULL_CHARACTER:this.handler.onNullCharacter(this.currentCharacterToken);break;case W.WHITESPACE_CHARACTER:this.handler.onWhitespaceCharacter(this.currentCharacterToken);break}this.currentCharacterToken=null}}_emitEOFToken(){let e=this.getCurrentLocation(0);e&&(e.endLine=e.startLine,e.endCol=e.startCol,e.endOffset=e.startOffset),this._emitCurrentCharacterToken(this.currentToken?.location??e),this.handler.onEof({type:W.EOF,location:e}),this.active=!1}_ensureCharacterToken(e){if(this.currentCharacterToken){if(this.currentCharacterToken.type===e)return;this.currentLocation=this.getCurrentLocation(0),this._emitCurrentCharacterToken(this.currentLocation),this.preprocessor.dropParsedChunk()}this._createCharacterToken(e)}_emitCodePoint(e){let t=Qn(e)?W.WHITESPACE_CHARACTER:e===H.NULL?W.NULL_CHARACTER:W.CHARACTER,n=this.currentCharacterToken;(n===null||n.type!==t)&&this._ensureCharacterToken(t),this._extendRun(e)}_emitChars(e,t=0){this.options.sourceCodeLocationInfo&&t!==0&&this.currentCharacterToken&&this.currentCharacterToken.type!==W.CHARACTER?(this.currentLocation=this.getCurrentLocation(e.length-1-t),this._emitCurrentCharacterToken(this.currentLocation),this._createCharacterToken(W.CHARACTER)):this._ensureCharacterToken(W.CHARACTER),this._extendRunWith(e,t)}_startCharacterReference(){this.returnState=this.state,this.state=Y.CHARACTER_REFERENCE,this.entityStartPos=this.preprocessor.pos,this.entityDecoder.startEntity(this._isCharacterReferenceInAttribute()?vn.Attribute:vn.Legacy)}_isCharacterReferenceInAttribute(){return this.returnState===Y.ATTRIBUTE_VALUE_DOUBLE_QUOTED||this.returnState===Y.ATTRIBUTE_VALUE_SINGLE_QUOTED||this.returnState===Y.ATTRIBUTE_VALUE_UNQUOTED}_flushCodePointConsumedAsCharacterReference(e){this._isCharacterReferenceInAttribute()?this._extendRun(e):this._emitCodePoint(e)}_callState(e){switch(this.state){case Y.DATA:this._stateData(e);break;case Y.RCDATA:this._stateRcdata(e);break;case Y.RAWTEXT:this._stateRawtext(e);break;case Y.SCRIPT_DATA:this._stateScriptData(e);break;case Y.PLAINTEXT:this._statePlaintext(e);break;case Y.TAG_OPEN:this._stateTagOpen(e);break;case Y.END_TAG_OPEN:this._stateEndTagOpen(e);break;case Y.TAG_NAME:this._stateTagName(e);break;case Y.RCDATA_LESS_THAN_SIGN:this._stateRcdataLessThanSign(e);break;case Y.RCDATA_END_TAG_OPEN:this._stateRcdataEndTagOpen(e);break;case Y.RCDATA_END_TAG_NAME:this._stateRcdataEndTagName(e);break;case Y.RAWTEXT_LESS_THAN_SIGN:this._stateRawtextLessThanSign(e);break;case Y.RAWTEXT_END_TAG_OPEN:this._stateRawtextEndTagOpen(e);break;case Y.RAWTEXT_END_TAG_NAME:this._stateRawtextEndTagName(e);break;case Y.SCRIPT_DATA_LESS_THAN_SIGN:this._stateScriptDataLessThanSign(e);break;case Y.SCRIPT_DATA_END_TAG_OPEN:this._stateScriptDataEndTagOpen(e);break;case Y.SCRIPT_DATA_END_TAG_NAME:this._stateScriptDataEndTagName(e);break;case Y.SCRIPT_DATA_ESCAPE_START:this._stateScriptDataEscapeStart(e);break;case Y.SCRIPT_DATA_ESCAPE_START_DASH:this._stateScriptDataEscapeStartDash(e);break;case Y.SCRIPT_DATA_ESCAPED:this._stateScriptDataEscaped(e);break;case Y.SCRIPT_DATA_ESCAPED_DASH:this._stateScriptDataEscapedDash(e);break;case Y.SCRIPT_DATA_ESCAPED_DASH_DASH:this._stateScriptDataEscapedDashDash(e);break;case Y.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN:this._stateScriptDataEscapedLessThanSign(e);break;case Y.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:this._stateScriptDataEscapedEndTagOpen(e);break;case Y.SCRIPT_DATA_ESCAPED_END_TAG_NAME:this._stateScriptDataEscapedEndTagName(e);break;case Y.SCRIPT_DATA_DOUBLE_ESCAPE_START:this._stateScriptDataDoubleEscapeStart(e);break;case Y.SCRIPT_DATA_DOUBLE_ESCAPED:this._stateScriptDataDoubleEscaped(e);break;case Y.SCRIPT_DATA_DOUBLE_ESCAPED_DASH:this._stateScriptDataDoubleEscapedDash(e);break;case Y.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH:this._stateScriptDataDoubleEscapedDashDash(e);break;case Y.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN:this._stateScriptDataDoubleEscapedLessThanSign(e);break;case Y.SCRIPT_DATA_DOUBLE_ESCAPE_END:this._stateScriptDataDoubleEscapeEnd(e);break;case Y.BEFORE_ATTRIBUTE_NAME:this._stateBeforeAttributeName(e);break;case Y.ATTRIBUTE_NAME:this._stateAttributeName(e);break;case Y.AFTER_ATTRIBUTE_NAME:this._stateAfterAttributeName(e);break;case Y.BEFORE_ATTRIBUTE_VALUE:this._stateBeforeAttributeValue(e);break;case Y.ATTRIBUTE_VALUE_DOUBLE_QUOTED:this._stateAttributeValueDoubleQuoted(e);break;case Y.ATTRIBUTE_VALUE_SINGLE_QUOTED:this._stateAttributeValueSingleQuoted(e);break;case Y.ATTRIBUTE_VALUE_UNQUOTED:this._stateAttributeValueUnquoted(e);break;case Y.AFTER_ATTRIBUTE_VALUE_QUOTED:this._stateAfterAttributeValueQuoted(e);break;case Y.SELF_CLOSING_START_TAG:this._stateSelfClosingStartTag(e);break;case Y.BOGUS_COMMENT:this._stateBogusComment(e);break;case Y.MARKUP_DECLARATION_OPEN:this._stateMarkupDeclarationOpen(e);break;case Y.COMMENT_START:this._stateCommentStart(e);break;case Y.COMMENT_START_DASH:this._stateCommentStartDash(e);break;case Y.COMMENT:this._stateComment(e);break;case Y.COMMENT_LESS_THAN_SIGN:this._stateCommentLessThanSign(e);break;case Y.COMMENT_LESS_THAN_SIGN_BANG:this._stateCommentLessThanSignBang(e);break;case Y.COMMENT_LESS_THAN_SIGN_BANG_DASH:this._stateCommentLessThanSignBangDash(e);break;case Y.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH:this._stateCommentLessThanSignBangDashDash(e);break;case Y.COMMENT_END_DASH:this._stateCommentEndDash(e);break;case Y.COMMENT_END:this._stateCommentEnd(e);break;case Y.COMMENT_END_BANG:this._stateCommentEndBang(e);break;case Y.DOCTYPE:this._stateDoctype(e);break;case Y.BEFORE_DOCTYPE_NAME:this._stateBeforeDoctypeName(e);break;case Y.DOCTYPE_NAME:this._stateDoctypeName(e);break;case Y.AFTER_DOCTYPE_NAME:this._stateAfterDoctypeName(e);break;case Y.AFTER_DOCTYPE_PUBLIC_KEYWORD:this._stateAfterDoctypePublicKeyword(e);break;case Y.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER:this._stateBeforeDoctypePublicIdentifier(e);break;case Y.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED:this._stateDoctypePublicIdentifierDoubleQuoted(e);break;case Y.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED:this._stateDoctypePublicIdentifierSingleQuoted(e);break;case Y.AFTER_DOCTYPE_PUBLIC_IDENTIFIER:this._stateAfterDoctypePublicIdentifier(e);break;case Y.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS:this._stateBetweenDoctypePublicAndSystemIdentifiers(e);break;case Y.AFTER_DOCTYPE_SYSTEM_KEYWORD:this._stateAfterDoctypeSystemKeyword(e);break;case Y.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER:this._stateBeforeDoctypeSystemIdentifier(e);break;case Y.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED:this._stateDoctypeSystemIdentifierDoubleQuoted(e);break;case Y.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED:this._stateDoctypeSystemIdentifierSingleQuoted(e);break;case Y.AFTER_DOCTYPE_SYSTEM_IDENTIFIER:this._stateAfterDoctypeSystemIdentifier(e);break;case Y.BOGUS_DOCTYPE:this._stateBogusDoctype(e);break;case Y.CDATA_SECTION:this._stateCdataSection(e);break;case Y.CDATA_SECTION_BRACKET:this._stateCdataSectionBracket(e);break;case Y.CDATA_SECTION_END:this._stateCdataSectionEnd(e);break;case Y.CHARACTER_REFERENCE:this._stateCharacterReference();break;case Y.AMBIGUOUS_AMPERSAND:this._stateAmbiguousAmpersand(e);break;default:throw Error(`Unknown state`)}}_stateData(e){switch(e){case H.LESS_THAN_SIGN:this.state=Y.TAG_OPEN;break;case H.AMPERSAND:this._startCharacterReference();break;case H.NULL:this._err(U.unexpectedNullCharacter),this._emitCodePoint(e);break;case H.EOF:this._emitEOFToken();break;default:this._emitCodePoint(e)}}_stateRcdata(e){switch(e){case H.AMPERSAND:this._startCharacterReference();break;case H.LESS_THAN_SIGN:this.state=Y.RCDATA_LESS_THAN_SIGN;break;case H.NULL:this._err(U.unexpectedNullCharacter),this._emitChars(`�`);break;case H.EOF:this._emitEOFToken();break;default:this._emitCodePoint(e)}}_stateRawtext(e){switch(e){case H.LESS_THAN_SIGN:this.state=Y.RAWTEXT_LESS_THAN_SIGN;break;case H.NULL:this._err(U.unexpectedNullCharacter),this._emitChars(`�`);break;case H.EOF:this._emitEOFToken();break;default:this._emitCodePoint(e)}}_stateScriptData(e){switch(e){case H.LESS_THAN_SIGN:this.state=Y.SCRIPT_DATA_LESS_THAN_SIGN;break;case H.NULL:this._err(U.unexpectedNullCharacter),this._emitChars(`�`);break;case H.EOF:this._emitEOFToken();break;default:this._emitCodePoint(e)}}_statePlaintext(e){switch(e){case H.NULL:this._err(U.unexpectedNullCharacter),this._emitChars(`�`);break;case H.EOF:this._emitEOFToken();break;default:this._emitCodePoint(e)}}_stateTagOpen(e){if(Yn(e))this._createStartTagToken(),this.state=Y.TAG_NAME,this._stateTagName(e);else switch(e){case H.EXCLAMATION_MARK:this.state=Y.MARKUP_DECLARATION_OPEN;break;case H.SOLIDUS:this.state=Y.END_TAG_OPEN;break;case H.QUESTION_MARK:this._err(U.unexpectedQuestionMarkInsteadOfTagName),this._createCommentToken(1),this.state=Y.BOGUS_COMMENT,this._stateBogusComment(e);break;case H.EOF:this._err(U.eofBeforeTagName),this._emitChars(`<`,-1),this._emitEOFToken();break;default:this._err(U.invalidFirstCharacterOfTagName),this._emitChars(`<`,-1),this.state=Y.DATA,this._stateData(e)}}_stateEndTagOpen(e){if(Yn(e))this._createEndTagToken(),this.state=Y.TAG_NAME,this._stateTagName(e);else switch(e){case H.GREATER_THAN_SIGN:this._err(U.missingEndTagName),this.state=Y.DATA;break;case H.EOF:this._err(U.eofBeforeTagName),this._emitChars(`</`,-1),this._emitEOFToken();break;default:this._err(U.invalidFirstCharacterOfTagName),this._createCommentToken(2),this.state=Y.BOGUS_COMMENT,this._stateBogusComment(e)}}_stateTagName(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:this.state=Y.BEFORE_ATTRIBUTE_NAME;break;case H.SOLIDUS:this.state=Y.SELF_CLOSING_START_TAG;break;case H.GREATER_THAN_SIGN:this.state=Y.DATA,this.emitCurrentTagToken();break;case H.NULL:this._err(U.unexpectedNullCharacter),t.tagName+=`�`;break;case H.EOF:this._err(U.eofInTag),this._emitEOFToken();break;default:t.tagName+=String.fromCodePoint(qn(e)?Zn(e):e)}}_stateRcdataLessThanSign(e){e===H.SOLIDUS?this.state=Y.RCDATA_END_TAG_OPEN:(this._emitChars(`<`,-1),this.state=Y.RCDATA,this._stateRcdata(e))}_stateRcdataEndTagOpen(e){Yn(e)?(this.state=Y.RCDATA_END_TAG_NAME,this._stateRcdataEndTagName(e)):(this._emitChars(`</`,-1),this.state=Y.RCDATA,this._stateRcdata(e))}handleSpecialEndTag(e){if(!this.preprocessor.startsWith(this.lastStartTagName,!1))return!this._ensureHibernation();this._createEndTagToken();let t=this.currentToken;switch(t.tagName=this.lastStartTagName,this.preprocessor.peek(this.lastStartTagName.length)){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:return this._advanceBy(this.lastStartTagName.length),this.state=Y.BEFORE_ATTRIBUTE_NAME,!1;case H.SOLIDUS:return this._advanceBy(this.lastStartTagName.length),this.state=Y.SELF_CLOSING_START_TAG,!1;case H.GREATER_THAN_SIGN:return this._advanceBy(this.lastStartTagName.length),this.emitCurrentTagToken(),this.state=Y.DATA,!1;default:return this.currentToken=null,!this._ensureHibernation()}}_stateRcdataEndTagName(e){this.handleSpecialEndTag(e)&&(this._emitChars(`</`,-1),this.state=Y.RCDATA,this._stateRcdata(e))}_stateRawtextLessThanSign(e){e===H.SOLIDUS?this.state=Y.RAWTEXT_END_TAG_OPEN:(this._emitChars(`<`,-1),this.state=Y.RAWTEXT,this._stateRawtext(e))}_stateRawtextEndTagOpen(e){Yn(e)?(this.state=Y.RAWTEXT_END_TAG_NAME,this._stateRawtextEndTagName(e)):(this._emitChars(`</`,-1),this.state=Y.RAWTEXT,this._stateRawtext(e))}_stateRawtextEndTagName(e){this.handleSpecialEndTag(e)&&(this._emitChars(`</`,-1),this.state=Y.RAWTEXT,this._stateRawtext(e))}_stateScriptDataLessThanSign(e){switch(e){case H.SOLIDUS:this.state=Y.SCRIPT_DATA_END_TAG_OPEN;break;case H.EXCLAMATION_MARK:this.state=Y.SCRIPT_DATA_ESCAPE_START,this._emitChars(`<!`);break;default:this._emitChars(`<`,-1),this.state=Y.SCRIPT_DATA,this._stateScriptData(e)}}_stateScriptDataEndTagOpen(e){Yn(e)?(this.state=Y.SCRIPT_DATA_END_TAG_NAME,this._stateScriptDataEndTagName(e)):(this._emitChars(`</`,-1),this.state=Y.SCRIPT_DATA,this._stateScriptData(e))}_stateScriptDataEndTagName(e){this.handleSpecialEndTag(e)&&(this._emitChars(`</`,-1),this.state=Y.SCRIPT_DATA,this._stateScriptData(e))}_stateScriptDataEscapeStart(e){e===H.HYPHEN_MINUS?(this.state=Y.SCRIPT_DATA_ESCAPE_START_DASH,this._emitChars(`-`)):(this.state=Y.SCRIPT_DATA,this._stateScriptData(e))}_stateScriptDataEscapeStartDash(e){e===H.HYPHEN_MINUS?(this.state=Y.SCRIPT_DATA_ESCAPED_DASH_DASH,this._emitChars(`-`)):(this.state=Y.SCRIPT_DATA,this._stateScriptData(e))}_stateScriptDataEscaped(e){switch(e){case H.HYPHEN_MINUS:this.state=Y.SCRIPT_DATA_ESCAPED_DASH,this._emitChars(`-`);break;case H.LESS_THAN_SIGN:this.state=Y.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;break;case H.NULL:this._err(U.unexpectedNullCharacter),this._emitChars(`�`);break;case H.EOF:this._err(U.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break;default:this._emitCodePoint(e)}}_stateScriptDataEscapedDash(e){switch(e){case H.HYPHEN_MINUS:this.state=Y.SCRIPT_DATA_ESCAPED_DASH_DASH,this._emitChars(`-`);break;case H.LESS_THAN_SIGN:this.state=Y.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;break;case H.NULL:this._err(U.unexpectedNullCharacter),this.state=Y.SCRIPT_DATA_ESCAPED,this._emitChars(`�`);break;case H.EOF:this._err(U.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break;default:this.state=Y.SCRIPT_DATA_ESCAPED,this._emitCodePoint(e)}}_stateScriptDataEscapedDashDash(e){switch(e){case H.HYPHEN_MINUS:this._emitChars(`-`);break;case H.LESS_THAN_SIGN:this.state=Y.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;break;case H.GREATER_THAN_SIGN:this.state=Y.SCRIPT_DATA,this._emitChars(`>`);break;case H.NULL:this._err(U.unexpectedNullCharacter),this.state=Y.SCRIPT_DATA_ESCAPED,this._emitChars(`�`);break;case H.EOF:this._err(U.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break;default:this.state=Y.SCRIPT_DATA_ESCAPED,this._emitCodePoint(e)}}_stateScriptDataEscapedLessThanSign(e){e===H.SOLIDUS?this.state=Y.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:Yn(e)?(this._emitChars(`<`,-1),this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPE_START,this._stateScriptDataDoubleEscapeStart(e)):(this._emitChars(`<`,-1),this.state=Y.SCRIPT_DATA_ESCAPED,this._stateScriptDataEscaped(e))}_stateScriptDataEscapedEndTagOpen(e){Yn(e)?(this.state=Y.SCRIPT_DATA_ESCAPED_END_TAG_NAME,this._stateScriptDataEscapedEndTagName(e)):(this._emitChars(`</`,-1),this.state=Y.SCRIPT_DATA_ESCAPED,this._stateScriptDataEscaped(e))}_stateScriptDataEscapedEndTagName(e){this.handleSpecialEndTag(e)&&(this._emitChars(`</`,-1),this.state=Y.SCRIPT_DATA_ESCAPED,this._stateScriptDataEscaped(e))}_stateScriptDataDoubleEscapeStart(e){if(this.preprocessor.startsWith(qt.SCRIPT,!1)&&$n(this.preprocessor.peek(qt.SCRIPT.length))){this._emitCodePoint(e);for(let e=0;e<qt.SCRIPT.length;e++)this._emitCodePoint(this._consume());this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED}else this._ensureHibernation()||(this.state=Y.SCRIPT_DATA_ESCAPED,this._stateScriptDataEscaped(e))}_stateScriptDataDoubleEscaped(e){switch(e){case H.HYPHEN_MINUS:this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED_DASH,this._emitChars(`-`);break;case H.LESS_THAN_SIGN:this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN,this._emitChars(`<`);break;case H.NULL:this._err(U.unexpectedNullCharacter),this._emitChars(`�`);break;case H.EOF:this._err(U.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break;default:this._emitCodePoint(e)}}_stateScriptDataDoubleEscapedDash(e){switch(e){case H.HYPHEN_MINUS:this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH,this._emitChars(`-`);break;case H.LESS_THAN_SIGN:this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN,this._emitChars(`<`);break;case H.NULL:this._err(U.unexpectedNullCharacter),this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED,this._emitChars(`�`);break;case H.EOF:this._err(U.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break;default:this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED,this._emitCodePoint(e)}}_stateScriptDataDoubleEscapedDashDash(e){switch(e){case H.HYPHEN_MINUS:this._emitChars(`-`);break;case H.LESS_THAN_SIGN:this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN,this._emitChars(`<`);break;case H.GREATER_THAN_SIGN:this.state=Y.SCRIPT_DATA,this._emitChars(`>`);break;case H.NULL:this._err(U.unexpectedNullCharacter),this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED,this._emitChars(`�`);break;case H.EOF:this._err(U.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break;default:this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED,this._emitCodePoint(e)}}_stateScriptDataDoubleEscapedLessThanSign(e){e===H.SOLIDUS?(this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPE_END,this._emitChars(`/`)):(this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED,this._stateScriptDataDoubleEscaped(e))}_stateScriptDataDoubleEscapeEnd(e){if(this.preprocessor.startsWith(qt.SCRIPT,!1)&&$n(this.preprocessor.peek(qt.SCRIPT.length))){this._emitCodePoint(e);for(let e=0;e<qt.SCRIPT.length;e++)this._emitCodePoint(this._consume());this.state=Y.SCRIPT_DATA_ESCAPED}else this._ensureHibernation()||(this.state=Y.SCRIPT_DATA_DOUBLE_ESCAPED,this._stateScriptDataDoubleEscaped(e))}_stateBeforeAttributeName(e){switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.SOLIDUS:case H.GREATER_THAN_SIGN:case H.EOF:this.state=Y.AFTER_ATTRIBUTE_NAME,this._stateAfterAttributeName(e);break;case H.EQUALS_SIGN:this._err(U.unexpectedEqualsSignBeforeAttributeName),this._createAttr(`=`),this.state=Y.ATTRIBUTE_NAME;break;default:this._createAttr(``),this.state=Y.ATTRIBUTE_NAME,this._stateAttributeName(e)}}_stateAttributeName(e){switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:case H.SOLIDUS:case H.GREATER_THAN_SIGN:case H.EOF:this._leaveAttrName(),this.state=Y.AFTER_ATTRIBUTE_NAME,this._stateAfterAttributeName(e);break;case H.EQUALS_SIGN:this._leaveAttrName(),this.state=Y.BEFORE_ATTRIBUTE_VALUE;break;case H.QUOTATION_MARK:case H.APOSTROPHE:case H.LESS_THAN_SIGN:this._err(U.unexpectedCharacterInAttributeName),this.currentAttr.name+=String.fromCodePoint(e);break;case H.NULL:this._err(U.unexpectedNullCharacter),this.currentAttr.name+=`�`;break;default:this.currentAttr.name+=String.fromCodePoint(qn(e)?Zn(e):e)}}_stateAfterAttributeName(e){switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.SOLIDUS:this.state=Y.SELF_CLOSING_START_TAG;break;case H.EQUALS_SIGN:this.state=Y.BEFORE_ATTRIBUTE_VALUE;break;case H.GREATER_THAN_SIGN:this.state=Y.DATA,this.emitCurrentTagToken();break;case H.EOF:this._err(U.eofInTag),this._emitEOFToken();break;default:this._createAttr(``),this.state=Y.ATTRIBUTE_NAME,this._stateAttributeName(e)}}_stateBeforeAttributeValue(e){switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.QUOTATION_MARK:this.state=Y.ATTRIBUTE_VALUE_DOUBLE_QUOTED;break;case H.APOSTROPHE:this.state=Y.ATTRIBUTE_VALUE_SINGLE_QUOTED;break;case H.GREATER_THAN_SIGN:this._err(U.missingAttributeValue),this.state=Y.DATA,this.emitCurrentTagToken();break;default:this.state=Y.ATTRIBUTE_VALUE_UNQUOTED,this._stateAttributeValueUnquoted(e)}}_stateAttributeValueDoubleQuoted(e){switch(e){case H.QUOTATION_MARK:this.state=Y.AFTER_ATTRIBUTE_VALUE_QUOTED;break;case H.AMPERSAND:this._startCharacterReference();break;case H.NULL:this._err(U.unexpectedNullCharacter),this._extendRunWith(`�`,0);break;case H.EOF:this._err(U.eofInTag),this._emitEOFToken();break;default:this._extendRun(e)}}_stateAttributeValueSingleQuoted(e){switch(e){case H.APOSTROPHE:this.state=Y.AFTER_ATTRIBUTE_VALUE_QUOTED;break;case H.AMPERSAND:this._startCharacterReference();break;case H.NULL:this._err(U.unexpectedNullCharacter),this._extendRunWith(`�`,0);break;case H.EOF:this._err(U.eofInTag),this._emitEOFToken();break;default:this._extendRun(e)}}_stateAttributeValueUnquoted(e){switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:this._leaveAttrValue(),this.state=Y.BEFORE_ATTRIBUTE_NAME;break;case H.AMPERSAND:this._startCharacterReference();break;case H.GREATER_THAN_SIGN:this._leaveAttrValue(),this.state=Y.DATA,this.emitCurrentTagToken();break;case H.NULL:this._err(U.unexpectedNullCharacter),this._extendRunWith(`�`,0);break;case H.QUOTATION_MARK:case H.APOSTROPHE:case H.LESS_THAN_SIGN:case H.EQUALS_SIGN:case H.GRAVE_ACCENT:this._err(U.unexpectedCharacterInUnquotedAttributeValue),this._extendRun(e);break;case H.EOF:this._err(U.eofInTag),this._emitEOFToken();break;default:this._extendRun(e)}}_stateAfterAttributeValueQuoted(e){switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:this._leaveAttrValue(),this.state=Y.BEFORE_ATTRIBUTE_NAME;break;case H.SOLIDUS:this._leaveAttrValue(),this.state=Y.SELF_CLOSING_START_TAG;break;case H.GREATER_THAN_SIGN:this._leaveAttrValue(),this.state=Y.DATA,this.emitCurrentTagToken();break;case H.EOF:this._err(U.eofInTag),this._emitEOFToken();break;default:this._err(U.missingWhitespaceBetweenAttributes),this._leaveAttrValue(),this.state=Y.BEFORE_ATTRIBUTE_NAME,this._stateBeforeAttributeName(e)}}_stateSelfClosingStartTag(e){switch(e){case H.GREATER_THAN_SIGN:{let e=this.currentToken;e.selfClosing=!0,this.state=Y.DATA,this.emitCurrentTagToken();break}case H.EOF:this._err(U.eofInTag),this._emitEOFToken();break;default:this._err(U.unexpectedSolidusInTag),this.state=Y.BEFORE_ATTRIBUTE_NAME,this._stateBeforeAttributeName(e)}}_stateBogusComment(e){let t=this.currentToken;switch(e){case H.GREATER_THAN_SIGN:this.state=Y.DATA,this.emitCurrentComment(t);break;case H.EOF:this.emitCurrentComment(t),this._emitEOFToken();break;case H.NULL:this._err(U.unexpectedNullCharacter),this._extendRunWith(`�`,0);break;default:this._extendRun(e)}}_stateMarkupDeclarationOpen(e){this._consumeSequenceIfMatch(qt.DASH_DASH,!0)?(this._createCommentToken(qt.DASH_DASH.length+1),this.state=Y.COMMENT_START):this._consumeSequenceIfMatch(qt.DOCTYPE,!1)?(this.currentLocation=this.getCurrentLocation(qt.DOCTYPE.length+1),this.state=Y.DOCTYPE):this._consumeSequenceIfMatch(qt.CDATA_START,!0)?this.inForeignNode?this.state=Y.CDATA_SECTION:(this._err(U.cdataInHtmlContent),this._createCommentToken(qt.CDATA_START.length+1),this.currentToken.data=`[CDATA[`,this.state=Y.BOGUS_COMMENT):this._ensureHibernation()||(this._err(U.incorrectlyOpenedComment),this._createCommentToken(2),this.state=Y.BOGUS_COMMENT,this._stateBogusComment(e))}_stateCommentStart(e){switch(e){case H.HYPHEN_MINUS:this.state=Y.COMMENT_START_DASH;break;case H.GREATER_THAN_SIGN:{this._err(U.abruptClosingOfEmptyComment),this.state=Y.DATA;let e=this.currentToken;this.emitCurrentComment(e);break}default:this.state=Y.COMMENT,this._stateComment(e)}}_stateCommentStartDash(e){let t=this.currentToken;switch(e){case H.HYPHEN_MINUS:this.state=Y.COMMENT_END;break;case H.GREATER_THAN_SIGN:this._err(U.abruptClosingOfEmptyComment),this.state=Y.DATA,this.emitCurrentComment(t);break;case H.EOF:this._err(U.eofInComment),this.emitCurrentComment(t),this._emitEOFToken();break;default:this._extendRunWith(`-`,-1),this.state=Y.COMMENT,this._stateComment(e)}}_stateComment(e){let t=this.currentToken;switch(e){case H.HYPHEN_MINUS:this.state=Y.COMMENT_END_DASH;break;case H.LESS_THAN_SIGN:this._extendRunWith(`<`,0),this.state=Y.COMMENT_LESS_THAN_SIGN;break;case H.NULL:this._err(U.unexpectedNullCharacter),this._extendRunWith(`�`,0);break;case H.EOF:this._err(U.eofInComment),this.emitCurrentComment(t),this._emitEOFToken();break;default:this._extendRun(e)}}_stateCommentLessThanSign(e){switch(e){case H.EXCLAMATION_MARK:this._extendRunWith(`!`,0),this.state=Y.COMMENT_LESS_THAN_SIGN_BANG;break;case H.LESS_THAN_SIGN:this._extendRunWith(`<`,0);break;default:this.state=Y.COMMENT,this._stateComment(e)}}_stateCommentLessThanSignBang(e){e===H.HYPHEN_MINUS?this.state=Y.COMMENT_LESS_THAN_SIGN_BANG_DASH:(this.state=Y.COMMENT,this._stateComment(e))}_stateCommentLessThanSignBangDash(e){e===H.HYPHEN_MINUS?this.state=Y.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH:(this.state=Y.COMMENT_END_DASH,this._stateCommentEndDash(e))}_stateCommentLessThanSignBangDashDash(e){e!==H.GREATER_THAN_SIGN&&e!==H.EOF&&this._err(U.nestedComment),this.state=Y.COMMENT_END,this._stateCommentEnd(e)}_stateCommentEndDash(e){let t=this.currentToken;switch(e){case H.HYPHEN_MINUS:this.state=Y.COMMENT_END;break;case H.EOF:this._err(U.eofInComment),this.emitCurrentComment(t),this._emitEOFToken();break;default:this._extendRunWith(`-`,-1),this.state=Y.COMMENT,this._stateComment(e)}}_stateCommentEnd(e){let t=this.currentToken;switch(e){case H.GREATER_THAN_SIGN:this.state=Y.DATA,this.emitCurrentComment(t);break;case H.EXCLAMATION_MARK:this.state=Y.COMMENT_END_BANG;break;case H.HYPHEN_MINUS:this._extendRunWith(`-`,-2);break;case H.EOF:this._err(U.eofInComment),this.emitCurrentComment(t),this._emitEOFToken();break;default:this._extendRunWith(`--`,-1),this.state=Y.COMMENT,this._stateComment(e)}}_stateCommentEndBang(e){let t=this.currentToken;switch(e){case H.HYPHEN_MINUS:this._extendRunWith(`--!`,-1),this.state=Y.COMMENT_END_DASH;break;case H.GREATER_THAN_SIGN:this._err(U.incorrectlyClosedComment),this.state=Y.DATA,this.emitCurrentComment(t);break;case H.EOF:this._err(U.eofInComment),this.emitCurrentComment(t),this._emitEOFToken();break;default:this._extendRunWith(`--!`,-1),this.state=Y.COMMENT,this._stateComment(e)}}_stateDoctype(e){switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:this.state=Y.BEFORE_DOCTYPE_NAME;break;case H.GREATER_THAN_SIGN:this.state=Y.BEFORE_DOCTYPE_NAME,this._stateBeforeDoctypeName(e);break;case H.EOF:{this._err(U.eofInDoctype),this._createDoctypeToken(null);let e=this.currentToken;e.forceQuirks=!0,this.emitCurrentDoctype(e),this._emitEOFToken();break}default:this._err(U.missingWhitespaceBeforeDoctypeName),this.state=Y.BEFORE_DOCTYPE_NAME,this._stateBeforeDoctypeName(e)}}_stateBeforeDoctypeName(e){if(qn(e))this._createDoctypeToken(String.fromCharCode(Zn(e))),this.state=Y.DOCTYPE_NAME;else switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.NULL:this._err(U.unexpectedNullCharacter),this._createDoctypeToken(`�`),this.state=Y.DOCTYPE_NAME;break;case H.GREATER_THAN_SIGN:{this._err(U.missingDoctypeName),this._createDoctypeToken(null);let e=this.currentToken;e.forceQuirks=!0,this.emitCurrentDoctype(e),this.state=Y.DATA;break}case H.EOF:{this._err(U.eofInDoctype),this._createDoctypeToken(null);let e=this.currentToken;e.forceQuirks=!0,this.emitCurrentDoctype(e),this._emitEOFToken();break}default:this._createDoctypeToken(String.fromCodePoint(e)),this.state=Y.DOCTYPE_NAME}}_stateDoctypeName(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:this.state=Y.AFTER_DOCTYPE_NAME;break;case H.GREATER_THAN_SIGN:this.state=Y.DATA,this.emitCurrentDoctype(t);break;case H.NULL:this._err(U.unexpectedNullCharacter),t.name+=`�`;break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:t.name+=String.fromCodePoint(qn(e)?Zn(e):e)}}_stateAfterDoctypeName(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.GREATER_THAN_SIGN:this.state=Y.DATA,this.emitCurrentDoctype(t);break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:this._consumeSequenceIfMatch(qt.PUBLIC,!1)?this.state=Y.AFTER_DOCTYPE_PUBLIC_KEYWORD:this._consumeSequenceIfMatch(qt.SYSTEM,!1)?this.state=Y.AFTER_DOCTYPE_SYSTEM_KEYWORD:this._ensureHibernation()||(this._err(U.invalidCharacterSequenceAfterDoctypeName),t.forceQuirks=!0,this.state=Y.BOGUS_DOCTYPE,this._stateBogusDoctype(e))}}_stateAfterDoctypePublicKeyword(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:this.state=Y.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER;break;case H.QUOTATION_MARK:this._err(U.missingWhitespaceAfterDoctypePublicKeyword),t.publicId=``,this.state=Y.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;break;case H.APOSTROPHE:this._err(U.missingWhitespaceAfterDoctypePublicKeyword),t.publicId=``,this.state=Y.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;break;case H.GREATER_THAN_SIGN:this._err(U.missingDoctypePublicIdentifier),t.forceQuirks=!0,this.state=Y.DATA,this.emitCurrentDoctype(t);break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:this._err(U.missingQuoteBeforeDoctypePublicIdentifier),t.forceQuirks=!0,this.state=Y.BOGUS_DOCTYPE,this._stateBogusDoctype(e)}}_stateBeforeDoctypePublicIdentifier(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.QUOTATION_MARK:t.publicId=``,this.state=Y.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;break;case H.APOSTROPHE:t.publicId=``,this.state=Y.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;break;case H.GREATER_THAN_SIGN:this._err(U.missingDoctypePublicIdentifier),t.forceQuirks=!0,this.state=Y.DATA,this.emitCurrentDoctype(t);break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:this._err(U.missingQuoteBeforeDoctypePublicIdentifier),t.forceQuirks=!0,this.state=Y.BOGUS_DOCTYPE,this._stateBogusDoctype(e)}}_stateDoctypePublicIdentifierDoubleQuoted(e){let t=this.currentToken;switch(e){case H.QUOTATION_MARK:this.state=Y.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;break;case H.NULL:this._err(U.unexpectedNullCharacter),t.publicId+=`�`;break;case H.GREATER_THAN_SIGN:this._err(U.abruptDoctypePublicIdentifier),t.forceQuirks=!0,this.emitCurrentDoctype(t),this.state=Y.DATA;break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:t.publicId+=String.fromCodePoint(e)}}_stateDoctypePublicIdentifierSingleQuoted(e){let t=this.currentToken;switch(e){case H.APOSTROPHE:this.state=Y.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;break;case H.NULL:this._err(U.unexpectedNullCharacter),t.publicId+=`�`;break;case H.GREATER_THAN_SIGN:this._err(U.abruptDoctypePublicIdentifier),t.forceQuirks=!0,this.emitCurrentDoctype(t),this.state=Y.DATA;break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:t.publicId+=String.fromCodePoint(e)}}_stateAfterDoctypePublicIdentifier(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:this.state=Y.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS;break;case H.GREATER_THAN_SIGN:this.state=Y.DATA,this.emitCurrentDoctype(t);break;case H.QUOTATION_MARK:this._err(U.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers),t.systemId=``,this.state=Y.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;break;case H.APOSTROPHE:this._err(U.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers),t.systemId=``,this.state=Y.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:this._err(U.missingQuoteBeforeDoctypeSystemIdentifier),t.forceQuirks=!0,this.state=Y.BOGUS_DOCTYPE,this._stateBogusDoctype(e)}}_stateBetweenDoctypePublicAndSystemIdentifiers(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.GREATER_THAN_SIGN:this.emitCurrentDoctype(t),this.state=Y.DATA;break;case H.QUOTATION_MARK:t.systemId=``,this.state=Y.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;break;case H.APOSTROPHE:t.systemId=``,this.state=Y.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:this._err(U.missingQuoteBeforeDoctypeSystemIdentifier),t.forceQuirks=!0,this.state=Y.BOGUS_DOCTYPE,this._stateBogusDoctype(e)}}_stateAfterDoctypeSystemKeyword(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:this.state=Y.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER;break;case H.QUOTATION_MARK:this._err(U.missingWhitespaceAfterDoctypeSystemKeyword),t.systemId=``,this.state=Y.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;break;case H.APOSTROPHE:this._err(U.missingWhitespaceAfterDoctypeSystemKeyword),t.systemId=``,this.state=Y.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;break;case H.GREATER_THAN_SIGN:this._err(U.missingDoctypeSystemIdentifier),t.forceQuirks=!0,this.state=Y.DATA,this.emitCurrentDoctype(t);break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:this._err(U.missingQuoteBeforeDoctypeSystemIdentifier),t.forceQuirks=!0,this.state=Y.BOGUS_DOCTYPE,this._stateBogusDoctype(e)}}_stateBeforeDoctypeSystemIdentifier(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.QUOTATION_MARK:t.systemId=``,this.state=Y.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;break;case H.APOSTROPHE:t.systemId=``,this.state=Y.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;break;case H.GREATER_THAN_SIGN:this._err(U.missingDoctypeSystemIdentifier),t.forceQuirks=!0,this.state=Y.DATA,this.emitCurrentDoctype(t);break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:this._err(U.missingQuoteBeforeDoctypeSystemIdentifier),t.forceQuirks=!0,this.state=Y.BOGUS_DOCTYPE,this._stateBogusDoctype(e)}}_stateDoctypeSystemIdentifierDoubleQuoted(e){let t=this.currentToken;switch(e){case H.QUOTATION_MARK:this.state=Y.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;break;case H.NULL:this._err(U.unexpectedNullCharacter),t.systemId+=`�`;break;case H.GREATER_THAN_SIGN:this._err(U.abruptDoctypeSystemIdentifier),t.forceQuirks=!0,this.emitCurrentDoctype(t),this.state=Y.DATA;break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:t.systemId+=String.fromCodePoint(e)}}_stateDoctypeSystemIdentifierSingleQuoted(e){let t=this.currentToken;switch(e){case H.APOSTROPHE:this.state=Y.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;break;case H.NULL:this._err(U.unexpectedNullCharacter),t.systemId+=`�`;break;case H.GREATER_THAN_SIGN:this._err(U.abruptDoctypeSystemIdentifier),t.forceQuirks=!0,this.emitCurrentDoctype(t),this.state=Y.DATA;break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:t.systemId+=String.fromCodePoint(e)}}_stateAfterDoctypeSystemIdentifier(e){let t=this.currentToken;switch(e){case H.SPACE:case H.LINE_FEED:case H.TABULATION:case H.FORM_FEED:break;case H.GREATER_THAN_SIGN:this.emitCurrentDoctype(t),this.state=Y.DATA;break;case H.EOF:this._err(U.eofInDoctype),t.forceQuirks=!0,this.emitCurrentDoctype(t),this._emitEOFToken();break;default:this._err(U.unexpectedCharacterAfterDoctypeSystemIdentifier),this.state=Y.BOGUS_DOCTYPE,this._stateBogusDoctype(e)}}_stateBogusDoctype(e){let t=this.currentToken;switch(e){case H.GREATER_THAN_SIGN:this.emitCurrentDoctype(t),this.state=Y.DATA;break;case H.NULL:this._err(U.unexpectedNullCharacter);break;case H.EOF:this.emitCurrentDoctype(t),this._emitEOFToken();break;default:}}_stateCdataSection(e){switch(e){case H.RIGHT_SQUARE_BRACKET:this.state=Y.CDATA_SECTION_BRACKET;break;case H.EOF:this._err(U.eofInCdata),this._emitEOFToken();break;default:this._emitCodePoint(e)}}_stateCdataSectionBracket(e){e===H.RIGHT_SQUARE_BRACKET?this.state=Y.CDATA_SECTION_END:(this._emitChars(`]`,-1),this.state=Y.CDATA_SECTION,this._stateCdataSection(e))}_stateCdataSectionEnd(e){switch(e){case H.GREATER_THAN_SIGN:this.state=Y.DATA;break;case H.RIGHT_SQUARE_BRACKET:this._emitChars(`]`,-2);break;default:this._emitChars(`]]`,-1),this.state=Y.CDATA_SECTION,this._stateCdataSection(e)}}_stateCharacterReference(){let e=this.entityDecoder.write(this.preprocessor.html,this.preprocessor.pos);if(e<0)if(this.preprocessor.lastChunkWritten)e=this.entityDecoder.end();else{this.active=!1,this.preprocessor.pos=this.preprocessor.html.length-1,this.consumedAfterSnapshot=0,this.preprocessor.endOfChunkHit=!0;return}e===0?(this.preprocessor.pos=this.entityStartPos,this._flushCodePointConsumedAsCharacterReference(H.AMPERSAND),this.state=!this._isCharacterReferenceInAttribute()&&Xn(this.preprocessor.peek(1))?Y.AMBIGUOUS_AMPERSAND:this.returnState):this.state=this.returnState}_stateAmbiguousAmpersand(e){Xn(e)?this._flushCodePointConsumedAsCharacterReference(e):(e===H.SEMICOLON&&this._err(U.unknownNamedCharacterReference),this.state=this.returnState,this._callState(e))}};let nr=new Set([q.DD,q.DT,q.LI,q.OPTGROUP,q.OPTION,q.P,q.RB,q.RP,q.RT,q.RTC]),rr=new Set([...nr,q.CAPTION,q.COLGROUP,q.TBODY,q.TD,q.TFOOT,q.TH,q.THEAD,q.TR]),ir=[q.H1,q.H2,q.H3,q.H4,q.H5,q.H6],ar=[q.TBODY,q.TFOOT,q.THEAD],or=[q.TR,q.TEMPLATE,q.HTML],sr=[...ar,q.TEMPLATE,q.HTML],cr=[q.TABLE,q.TEMPLATE,q.HTML],lr=[q.TD,q.TH],ur=new Uint8Array(768);for(let[e,t]of[[G.HTML,0],[G.SVG,256],[G.MATHML,512]])for(let n of Vn[e])ur[t+n]=e===G.HTML&&(n===q.ADDRESS||n===q.DIV||n===q.P)?1:3;for(let e of[q.APPLET,q.CAPTION,q.HTML,q.MARQUEE,q.OBJECT,q.TABLE,q.TD,q.TEMPLATE,q.TH,256+q.DESC,256+q.FOREIGN_OBJECT,256+q.TITLE,512+q.ANNOTATION_XML,512+q.MI,512+q.MN,512+q.MO,512+q.MS,512+q.MTEXT])ur[e]|=28;ur[q.OL]|=8,ur[q.UL]|=8,ur[q.BUTTON]|=16,ur[q.TABLE]|=32,ur[q.HTML]|=32;let dr=new Uint8Array(768);for(let e of[q.A,q.B,q.BIG,q.CODE,q.EM,q.FONT,q.I,q.NOBR,q.S,q.SMALL,q.STRIKE,q.STRONG,q.TT,q.U])dr[e]=1;function fr(e,t){if(t===q.UNKNOWN)return-1;switch(e){case G.HTML:return t;case G.SVG:return 256+t;case G.MATHML:return 512+t;default:return-1}}var pr=class{get currentTmplContentOrNode(){return this._isInTemplate()?this.treeAdapter.getTemplateContent(this.current):this.current}constructor(e,t,n){this.treeAdapter=t,this.handler=n,this.items=[],this.tagIDs=[],this.stackTop=-1,this.depth=0,this.tmplCount=0,this.currentTagId=q.UNKNOWN,this.indexed=!1,this.below=[],this.above=[],this.keys=[],this.keyPrev=[],this.keyNext=[],this.keyTops=new Int32Array,this.specials=[],this.listItemBoundaries=[],this.scopeBoundaries=[],this.htmlSlots=[],this.formattingSlots=new Map,this.current=e}_indexOf(e){if(this.indexed){let t=this.formattingSlots.get(e);if(t!==void 0)return t;if(dr[Bn(this.treeAdapter.getTagName(e))])return-1}return this.items.lastIndexOf(e,this.stackTop)}slotBelow(e){return this.indexed?this.below[e]:e-1}slotAbove(e){return this.indexed?this.above[e]:e===this.stackTop?-1:e+1}_isInTemplate(){return this.currentTagId===q.TEMPLATE&&this.treeAdapter.getNamespaceURI(this.current)===G.HTML}_updateCurrentElement(){this.current=this.items[this.stackTop],this.currentTagId=this.tagIDs[this.stackTop]}_nameKey(e,t,n){let r=`${e} ${t}`,i=this.nameKeys?.get(r);if(i===void 0&&n&&(this.nameKeys??=new Map,i=768+this.nameKeys.size,this.nameKeys.set(r,i),i===this.keyTops.length)){let e=new Int32Array(2*i).fill(-1);e.set(this.keyTops),this.keyTops=e}return i??-1}_indexAll(){this.indexed=!0,this.keyTops=new Int32Array(768).fill(-1);for(let e=0;e<=this.stackTop;e++)this._index(e,e-1)}_index(e,t){let n=this.items[e],r=this.tagIDs[e],i=this.treeAdapter.getNamespaceURI(n),a=fr(i,r);a===-1&&(a=this._nameKey(i,this.treeAdapter.getTagName(n),!0));let o=this.keyTops[a];this.keys[e]=a,this.keyPrev[e]=o,this.keyNext[e]=-1,o!==-1&&(this.keyNext[o]=e),this.keyTops[a]=e,this.above[e]=-1,this._link(e,t,i===G.HTML),dr[r]&&this.formattingSlots.set(n,e)}_link(e,t,n){let r=this.keys[e],i=r<768?ur[r]:0;this.below[e]=t,t===-1?(this.specials[e]=i&1,this.listItemBoundaries[e]=(i&2)>>1,this.scopeBoundaries[e]=(i&4)>>2,this.htmlSlots[e]=n?e:-1):(this.above[t]=e,this.specials[e]=this.specials[t]+(i&1),this.listItemBoundaries[e]=this.listItemBoundaries[t]+((i&2)>>1),this.scopeBoundaries[e]=this.scopeBoundaries[t]+((i&4)>>2),this.htmlSlots[e]=n?e:this.htmlSlots[t])}_unindex(e){let t=this.keys[e],n=this.keyPrev[e],r=this.keyNext[e];n!==-1&&(this.keyNext[n]=r),r===-1?this.keyTops[t]=n:this.keyPrev[r]=n,dr[this.tagIDs[e]]&&this.formattingSlots.delete(this.items[e])}_move(e,t){let n=this.items[e],r=this.keys[e],i=this.keyPrev[e],a=this.keyNext[e];this.items[t]=n,this.tagIDs[t]=this.tagIDs[e],this.keys[t]=r,this.keyPrev[t]=i,this.keyNext[t]=a,i!==-1&&(this.keyNext[i]=t),a===-1?this.keyTops[r]=t:this.keyPrev[a]=t,dr[this.tagIDs[t]]&&this.formattingSlots.set(n,t)}indexOfTopmost(e){if(this.indexed)return this.keyTops[e];for(let t=this.stackTop;t>=0;t--)if(this.tagIDs[t]===e&&this.treeAdapter.getNamespaceURI(this.items[t])===G.HTML)return t;return-1}indexOfTopmostOf(e){if(this.indexed){let t=-1;for(let n of e)this.keyTops[n]>t&&(t=this.keyTops[n]);return t}for(let t=this.stackTop;t>=0;t--)if(e.includes(this.tagIDs[t])&&this.treeAdapter.getNamespaceURI(this.items[t])===G.HTML)return t;return-1}indexOfTopmostByName(e,t){if(this.indexed){let n=fr(e,Bn(t));return n===-1&&(n=this._nameKey(e,t,!1)),n===-1?-1:this.keyTops[n]}for(let n=this.stackTop;n>=0;n--){let r=this.items[n];if(this.treeAdapter.getTagName(r)===t&&this.treeAdapter.getNamespaceURI(r)===e)return n}return-1}indexOfTopmostHtmlElement(){if(this.indexed)return this.stackTop===-1?-1:this.htmlSlots[this.stackTop];let e=this.stackTop;for(;e>=0&&this.treeAdapter.getNamespaceURI(this.items[e])!==G.HTML;)e--;return e}_hasAbove(e,t){for(let n=this.stackTop;n>e;n--){let e=fr(this.treeAdapter.getNamespaceURI(this.items[n]),this.tagIDs[n]);if(e!==-1&&ur[e]&t)return!0}return!1}hasSpecialElementAbove(e){return this.indexed?this.specials[this.stackTop]!==this.specials[e]:this._hasAbove(e,1)}hasListItemBoundaryAbove(e){return this.indexed?this.listItemBoundaries[this.stackTop]!==this.listItemBoundaries[e]:this._hasAbove(e,2)}push(e,t){let n=this.stackTop;this.stackTop++,this.depth++,this.items[this.stackTop]=e,this.current=e,this.tagIDs[this.stackTop]=t,this.currentTagId=t,this.indexed?this._index(this.stackTop,n):this.depth===64&&this._indexAll(),this._isInTemplate()&&this.tmplCount++,this.handler.onItemPush(e,t,!0)}_popCurrent(){this.tmplCount>0&&this._isInTemplate()&&this.tmplCount--,this.indexed?(this._unindex(this.stackTop),this.stackTop=this.below[this.stackTop],this.stackTop!==-1&&(this.above[this.stackTop]=-1)):this.stackTop--,this.depth--,this._updateCurrentElement()}pop(){let e=this.current;this._popCurrent(),this.handler.onItemPop(e,!0)}replace(e,t){let n=this._indexOf(e);this.items[n]=t,this.indexed&&dr[this.tagIDs[n]]&&(this.formattingSlots.delete(e),this.formattingSlots.set(t,n)),n===this.stackTop&&(this.current=t)}replaceFormattingElement(e,t,n,r){let i=this.items[e];if(!this.indexed){this.items.splice(e,1),this.tagIDs.splice(e,1),this.handler.onItemPop(i,!1),this.items.splice(t,0,n),this.tagIDs.splice(t,0,r),t===this.stackTop&&this._updateCurrentElement(),this.current&&this.currentTagId!==void 0&&this.handler.onItemPush(this.current,this.currentTagId,t===this.stackTop);return}let a=this.keys[e],o=this.below[e],s=this.above[t],c=[];for(let n=this.above[e];n!==t;n=this.above[n])c.push(n);let l=this.keyNext[e];this._unindex(e),this.items[e]=void 0,this.handler.onItemPop(i,!1);let u=t-1;for(;c.length>0&&c[c.length-1]===u;)c.pop(),u--;for(let e=u+1;e<=t;e++)this._move(e,e-1);let d=l===-1?this.keyTops[a]:this.keyPrev[l];this.items[t]=n,this.tagIDs[t]=r,this.keys[t]=a,this.keyPrev[t]=d,this.keyNext[t]=l,d!==-1&&(this.keyNext[d]=t),l===-1?this.keyTops[a]=t:this.keyPrev[l]=t,dr[r]&&this.formattingSlots.set(n,t);let f=o;for(let e of c)this._link(e,f,!0),f=e;for(let e=u;e<t;e++)this._link(e,f,!0),f=e;this._link(t,f,!0),s===-1&&this._updateCurrentElement(),this.current&&this.currentTagId!==void 0&&this.handler.onItemPush(this.current,this.currentTagId,s===-1)}popUntilTagNamePopped(e){this.shortenToLength(Math.max(this.indexOfTopmost(e),0))}shortenToLength(e){for(;this.stackTop>=e;){let t=this.current;this._popCurrent(),this.handler.onItemPop(t,this.stackTop<e)}}popUntilElementPopped(e){let t=this._indexOf(e);this.shortenToLength(Math.max(t,0))}popUntilNumberedHeaderPopped(){this.shortenToLength(Math.max(this.indexOfTopmostOf(ir),0))}popUntilTableCellPopped(){this.shortenToLength(Math.max(this.indexOfTopmostOf(lr),0))}popAllUpToHtmlElement(){this.tmplCount=0,this.shortenToLength(1)}clearBackToTableContext(){this.shortenToLength(this.indexOfTopmostOf(cr)+1)}clearBackToTableBodyContext(){this.shortenToLength(this.indexOfTopmostOf(sr)+1)}clearBackToTableRowContext(){this.shortenToLength(this.indexOfTopmostOf(or)+1)}remove(e){let t=this._indexOf(e);t!==-1&&this.removeAt(t)}removeAt(e){if(e===this.stackTop){this.pop();return}let t=this.items[e];if(this.depth--,this.indexed){let t=this.keys[e]<768?ur[this.keys[e]]:0,n=this.below[e],r=this.above[e];if(this._unindex(e),this.items[e]=void 0,this.below[r]=n,n!==-1&&(this.above[n]=r),t!==0)for(let e=r;e!==-1;e=this.above[e])this.specials[e]-=t&1,this.listItemBoundaries[e]-=(t&2)>>1,this.scopeBoundaries[e]-=(t&4)>>2;let i=n===-1?-1:this.htmlSlots[n];for(let t=r;t!==-1&&this.htmlSlots[t]===e;t=this.above[t])this.htmlSlots[t]=i}else this.items.splice(e,1),this.tagIDs.splice(e,1),this.stackTop--,this._updateCurrentElement();this.handler.onItemPop(t,!1)}tryPeekProperlyNestedBodyElement(){return this.stackTop>=1&&this.tagIDs[1]===q.BODY?this.items[1]:null}contains(e){return this._indexOf(e)>-1}getCommonAncestor(e){let t=this._indexOf(e),n=t===-1?-1:this.slotBelow(t);return n===-1?null:this.items[n]}isRootHtmlElementCurrent(){return this.stackTop===0&&this.tagIDs[0]===q.HTML}_isInScope(e,t){let n=-1;switch(t){case 8:n=Math.max(this.keyTops[q.OL],this.keyTops[q.UL]);break;case 16:n=this.keyTops[q.BUTTON];break;case 32:return n=Math.max(this.keyTops[q.TABLE],this.keyTops[q.HTML]),e===-1?n===-1:e>=n;default:}return e===-1?n===-1&&(this.stackTop===-1||this.scopeBoundaries[this.stackTop]===0):e>=n&&this.scopeBoundaries[this.stackTop]===this.scopeBoundaries[e]}_scanScope(e,t,n,r){for(let i=this.stackTop;i>=0;i--){let a=fr(this.treeAdapter.getNamespaceURI(this.items[i]),this.tagIDs[i]);if(a!==-1){if((t?t.includes(a):a===e)&&(!r||this.items[i]===r))return!0;if(ur[a]&n)return!1}}return!0}hasInScope(e,t){return this.indexed?this._isInScope(t?this._indexOf(t):this.keyTops[e],4):this._scanScope(e,null,4,t)}hasInListItemScope(e){return this.indexed?this._isInScope(this.keyTops[e],8):this._scanScope(e,null,8)}hasInButtonScope(e){return this.indexed?this._isInScope(this.keyTops[e],16):this._scanScope(e,null,16)}hasNumberedHeaderInScope(){return this.indexed?this._isInScope(this.indexOfTopmostOf(ir),4):this._scanScope(q.UNKNOWN,ir,4)}hasInTableScope(e){return this.indexed?this._isInScope(this.keyTops[e],32):this._scanScope(e,null,32)}hasTableBodyContextInTableScope(){return this.indexed?this._isInScope(this.indexOfTopmostOf(ar),32):this._scanScope(q.UNKNOWN,ar,32)}hasInSelectScope(e){for(let t=this.stackTop;t>=0;t=this.slotBelow(t))if(this.treeAdapter.getNamespaceURI(this.items[t])===G.HTML)switch(this.tagIDs[t]){case e:return!0;case q.OPTION:case q.OPTGROUP:break;default:return!1}return!0}generateImpliedEndTags(){for(;this.currentTagId!==void 0&&nr.has(this.currentTagId)&&this.treeAdapter.getNamespaceURI(this.current)===G.HTML;)this.pop()}generateImpliedEndTagsThoroughly(){for(;this.currentTagId!==void 0&&rr.has(this.currentTagId)&&this.treeAdapter.getNamespaceURI(this.current)===G.HTML;)this.pop()}generateImpliedEndTagsWithExclusion(e){for(;this.currentTagId!==void 0&&this.currentTagId!==e&&rr.has(this.currentTagId)&&this.treeAdapter.getNamespaceURI(this.current)===G.HTML;)this.pop()}},mr;(function(e){e[e.Marker=0]=`Marker`,e[e.Element=1]=`Element`})(mr||={});var hr=class{constructor(){this.newest=null,this.bookmark=null,this.index=null,this.elementEntries=new Map}_insertElementEntry(e,t,n){let r=n===null?null:n.newer,i={type:mr.Element,element:e,token:t,older:n,newer:r,ark:null,olderSameTag:null,newerSameTag:null};return r===null?this.newest=i:r.older=i,n!==null&&(n.newer=i),this.index===null?null:this._addToIndex(this.index,i)}_addToIndex(e,t){let{tagName:n,attrs:r}=t.token,i=n+r.map(({name:e,value:t})=>`\0${e}\0${t}`).sort().join(``),a=e.arks.get(i);a===void 0&&(a={entries:[],key:i},e.arks.set(i,a)),a.entries.push(t),t.ark=a,this.elementEntries.set(t.element,t);let o=e.tagNames.get(n);return o===void 0&&(o={olderSameTag:null},e.tagNames.set(n,o)),t.olderSameTag=o.olderSameTag,t.newerSameTag=o,o.olderSameTag!==null&&(o.olderSameTag.newerSameTag=t),o.olderSameTag=t,a}insertMarker(){if(this.index===null)for(let e=this.newest;e!==null&&e.type===mr.Element;e=e.older)this.elementEntries.set(e.element,e);let e={type:mr.Marker,older:this.newest,newer:null,outerIndex:this.index};this.newest!==null&&(this.newest.newer=e),this.newest=e,this.index=null}pushElement(e,t){if(this.index===null){let e=null,t=0;for(let n=this.newest;n!==null&&n.type===mr.Element;n=n.older)e=n,t++;if(t>=3){this.index={arks:new Map,tagNames:new Map};for(let t=e;t!==null&&t.type===mr.Element;t=t.newer)this._addToIndex(this.index,t)}}let n=this._insertElementEntry(e,t,this.newest);n!==null&&n.entries.length>3&&this.removeEntry(n.entries[0])}insertElementAfterBookmark(e,t){let{bookmark:n}=this;this.bookmark=null,this._insertElementEntry(e,t,n)}removeEntry(e){var t;if(!(e.newer===null?this.newest!==e:e.newer.older!==e)){if(this.elementEntries.delete(e.element),e.newer===null?this.newest=e.older:e.newer.older=e.older,e.older!==null&&(e.older.newer=e.newer),e.ark!==null){let{entries:n,key:r}=e.ark;n.splice(n.indexOf(e),1),n.length===0&&((t=this.index)==null||t.arks.delete(r))}e.newerSameTag!==null&&(e.newerSameTag.olderSameTag=e.olderSameTag,e.olderSameTag!==null&&(e.olderSameTag.newerSameTag=e.newerSameTag))}}replaceElement(e,t){this.elementEntries.delete(e.element)&&this.elementEntries.set(t,e),e.element=t}clearToLastMarker(){let e=this.newest;for(;e!==null&&e.type===mr.Element;e=e.older)this.elementEntries.delete(e.element);this.newest=e===null?null:e.older,this.index=e===null?null:e.outerIndex,this.newest!==null&&(this.newest.newer=null)}getElementEntryInScopeWithTagName(e){if(this.index!==null)return this.index.tagNames.get(e)?.olderSameTag??null;for(let t=this.newest;t!==null&&t.type===mr.Element;t=t.older)if(t.token.tagName===e)return t;return null}getElementEntry(e){if(this.index===null){for(let t=this.newest;t!==null&&t.type===mr.Element;t=t.older)if(t.element===e)return t}return this.elementEntries.get(e)}};let gr=new WeakMap,_r={createDocument(){return{nodeName:`#document`,mode:Rn.NO_QUIRKS,childNodes:[]}},createDocumentFragment(){return{nodeName:`#document-fragment`,childNodes:[]}},createElement(e,t,n){return{nodeName:e,tagName:e,attrs:n,namespaceURI:t,childNodes:[],parentNode:null}},createCommentNode(e){return{nodeName:`#comment`,data:e,parentNode:null}},createTextNode(e){return{nodeName:`#text`,value:e,parentNode:null}},appendChild(e,t){e.childNodes.push(t),t.parentNode=e},insertBefore(e,t,n){let{childNodes:r}=e,i=r[r.length-1]===n?r.length-1:r.indexOf(n);r.splice(i,0,t),t.parentNode=e},setTemplateContent(e,t){e.content=t},getTemplateContent(e){return e.content},setDocumentType(e,t,n,r){let i=e.childNodes.find(e=>e.nodeName===`#documentType`);if(i)i.name=t,i.publicId=n,i.systemId=r;else{let i={nodeName:`#documentType`,name:t,publicId:n,systemId:r,parentNode:null};_r.appendChild(e,i)}},setDocumentMode(e,t){e.mode=t},getDocumentMode(e){return e.mode},detachNode(e){if(e.parentNode){let{childNodes:t}=e.parentNode,n=t[t.length-1]===e?t.length-1:t.indexOf(e);t.splice(n,1),e.parentNode=null}},insertText(e,t){if(e.childNodes.length>0){let n=e.childNodes[e.childNodes.length-1];if(_r.isTextNode(n)){n.value+=t;return}}_r.appendChild(e,_r.createTextNode(t))},insertTextBefore(e,t,n){let{childNodes:r}=e,i=r[(r[r.length-1]===n?r.length-1:r.indexOf(n))-1];i&&_r.isTextNode(i)?i.value+=t:_r.insertBefore(e,_r.createTextNode(t),n)},adoptAttributes(e,t){if(t.length===0||t===e.attrs)return;let n=gr.get(e.attrs),r=n?.size===e.attrs.length&&t.every(({name:t})=>{let r=n.get(t);return r===void 0||e.attrs[r]?.name===t}),i=r?n:new Map;if(!r){for(let t=0;t<e.attrs.length;t++){let n=e.attrs[t];n!==void 0&&i.set(n.name,t)}gr.set(e.attrs,i)}let a=e.attrs.length;for(let n=0;n<t.length;n++)i.has(t[n].name)||e.attrs.push(t[n]);for(let t=a;t<e.attrs.length;t++)i.set(e.attrs[t].name,t);i.size!==e.attrs.length&&gr.delete(e.attrs)},getFirstChild(e){return e.childNodes[0]},getChildNodes(e){return e.childNodes},getParentNode(e){return e.parentNode},getAttrList(e){return e.attrs},getTagName(e){return e.tagName},getNamespaceURI(e){return e.namespaceURI},getTextNodeContent(e){return e.value},getCommentNodeContent(e){return e.data},getDocumentTypeNodeName(e){return e.name},getDocumentTypeNodePublicId(e){return e.publicId},getDocumentTypeNodeSystemId(e){return e.systemId},isTextNode(e){return e.nodeName===`#text`},isCommentNode(e){return e.nodeName===`#comment`},isDocumentTypeNode(e){return e.nodeName===`#documentType`},isElementNode(e){return Object.prototype.hasOwnProperty.call(e,`tagName`)},setNodeSourceCodeLocation(e,t){e.sourceCodeLocation=t},getNodeSourceCodeLocation(e){return e.sourceCodeLocation},updateNodeSourceCodeLocation(e,t){e.sourceCodeLocation={...e.sourceCodeLocation,...t}}},vr=`html`,yr=`+//silmaril//dtd html pro v0r11 19970101//,-//as//dtd html 3.0 aswedit + extensions//,-//advasoft ltd//dtd html 3.0 aswedit + extensions//,-//ietf//dtd html 2.0 level 1//,-//ietf//dtd html 2.0 level 2//,-//ietf//dtd html 2.0 strict level 1//,-//ietf//dtd html 2.0 strict level 2//,-//ietf//dtd html 2.0 strict//,-//ietf//dtd html 2.0//,-//ietf//dtd html 2.1e//,-//ietf//dtd html 3.0//,-//ietf//dtd html 3.2 final//,-//ietf//dtd html 3.2//,-//ietf//dtd html 3//,-//ietf//dtd html level 0//,-//ietf//dtd html level 1//,-//ietf//dtd html level 2//,-//ietf//dtd html level 3//,-//ietf//dtd html strict level 0//,-//ietf//dtd html strict level 1//,-//ietf//dtd html strict level 2//,-//ietf//dtd html strict level 3//,-//ietf//dtd html strict//,-//ietf//dtd html//,-//metrius//dtd metrius presentational//,-//microsoft//dtd internet explorer 2.0 html strict//,-//microsoft//dtd internet explorer 2.0 html//,-//microsoft//dtd internet explorer 2.0 tables//,-//microsoft//dtd internet explorer 3.0 html strict//,-//microsoft//dtd internet explorer 3.0 html//,-//microsoft//dtd internet explorer 3.0 tables//,-//netscape comm. corp.//dtd html//,-//netscape comm. corp.//dtd strict html//,-//o'reilly and associates//dtd html 2.0//,-//o'reilly and associates//dtd html extended 1.0//,-//o'reilly and associates//dtd html extended relaxed 1.0//,-//sq//dtd html 2.0 hotmetal + extensions//,-//softquad software//dtd hotmetal pro 6.0::19990601::extensions to html 4.0//,-//softquad//dtd hotmetal pro 4.0::19971010::extensions to html 4.0//,-//spyglass//dtd html 2.0 extended//,-//sun microsystems corp.//dtd hotjava html//,-//sun microsystems corp.//dtd hotjava strict html//,-//w3c//dtd html 3 1995-03-24//,-//w3c//dtd html 3.2 draft//,-//w3c//dtd html 3.2 final//,-//w3c//dtd html 3.2//,-//w3c//dtd html 3.2s draft//,-//w3c//dtd html 4.0 frameset//,-//w3c//dtd html 4.0 transitional//,-//w3c//dtd html experimental 19960712//,-//w3c//dtd html experimental 970421//,-//w3c//dtd w3 html//,-//w3o//dtd w3 html 3.0//,-//webtechs//dtd mozilla html 2.0//,-//webtechs//dtd mozilla html//`.split(`,`),br=[...yr,`-//w3c//dtd html 4.01 frameset//`,`-//w3c//dtd html 4.01 transitional//`],xr=new Set([`-//w3o//dtd w3 html strict 3.0//en//`,`-/w3c/dtd html 4.0 transitional/en`,`html`]),Sr=[`-//w3c//dtd xhtml 1.0 frameset//`,`-//w3c//dtd xhtml 1.0 transitional//`],Cr=[...Sr,`-//w3c//dtd html 4.01 frameset//`,`-//w3c//dtd html 4.01 transitional//`];function wr(e,t){return t.some(t=>e.startsWith(t))}function Tr(e){return e.name===vr&&e.publicId===null&&(e.systemId===null||e.systemId===`about:legacy-compat`)}function Er(e){if(e.name!==vr)return Rn.QUIRKS;let{systemId:t}=e;if(t&&t.toLowerCase()===`http://www.ibm.com/data/dtd/v11/ibmxhtml1-transitional.dtd`)return Rn.QUIRKS;let{publicId:n}=e;if(n!==null){if(n=n.toLowerCase(),xr.has(n))return Rn.QUIRKS;let e=t===null?br:yr;if(wr(n,e))return Rn.QUIRKS;if(e=t===null?Sr:Cr,wr(n,e))return Rn.LIMITED_QUIRKS}return Rn.NO_QUIRKS}let Dr={TEXT_HTML:`text/html`,APPLICATION_XML:`application/xhtml+xml`},Or=new Map(`attributeName.attributeType.baseFrequency.baseProfile.calcMode.clipPathUnits.diffuseConstant.edgeMode.filterUnits.glyphRef.gradientTransform.gradientUnits.kernelMatrix.kernelUnitLength.keyPoints.keySplines.keyTimes.lengthAdjust.limitingConeAngle.markerHeight.markerUnits.markerWidth.maskContentUnits.maskUnits.numOctaves.pathLength.patternContentUnits.patternTransform.patternUnits.pointsAtX.pointsAtY.pointsAtZ.preserveAlpha.preserveAspectRatio.primitiveUnits.refX.refY.repeatCount.repeatDur.requiredExtensions.requiredFeatures.specularConstant.specularExponent.spreadMethod.startOffset.stdDeviation.stitchTiles.surfaceScale.systemLanguage.tableValues.targetX.targetY.textLength.viewBox.viewTarget.xChannelSelector.yChannelSelector.zoomAndPan`.split(`.`).map(e=>[e.toLowerCase(),e])),kr=new Map([[`xlink:actuate`,{prefix:`xlink`,name:`actuate`,namespace:G.XLINK}],[`xlink:arcrole`,{prefix:`xlink`,name:`arcrole`,namespace:G.XLINK}],[`xlink:href`,{prefix:`xlink`,name:`href`,namespace:G.XLINK}],[`xlink:role`,{prefix:`xlink`,name:`role`,namespace:G.XLINK}],[`xlink:show`,{prefix:`xlink`,name:`show`,namespace:G.XLINK}],[`xlink:title`,{prefix:`xlink`,name:`title`,namespace:G.XLINK}],[`xlink:type`,{prefix:`xlink`,name:`type`,namespace:G.XLINK}],[`xml:lang`,{prefix:`xml`,name:`lang`,namespace:G.XML}],[`xml:space`,{prefix:`xml`,name:`space`,namespace:G.XML}],[`xmlns`,{prefix:``,name:`xmlns`,namespace:G.XMLNS}],[`xmlns:xlink`,{prefix:`xmlns`,name:`xlink`,namespace:G.XMLNS}]]),Ar=new Map(`altGlyph.altGlyphDef.altGlyphItem.animateColor.animateMotion.animateTransform.clipPath.feBlend.feColorMatrix.feComponentTransfer.feComposite.feConvolveMatrix.feDiffuseLighting.feDisplacementMap.feDistantLight.feFlood.feFuncA.feFuncB.feFuncG.feFuncR.feGaussianBlur.feImage.feMerge.feMergeNode.feMorphology.feOffset.fePointLight.feSpecularLighting.feSpotLight.feTile.feTurbulence.foreignObject.glyphRef.linearGradient.radialGradient.textPath`.split(`.`).map(e=>[e.toLowerCase(),e])),jr=new Set([q.B,q.BIG,q.BLOCKQUOTE,q.BODY,q.BR,q.CENTER,q.CODE,q.DD,q.DIV,q.DL,q.DT,q.EM,q.EMBED,q.H1,q.H2,q.H3,q.H4,q.H5,q.H6,q.HEAD,q.HR,q.I,q.IMG,q.LI,q.LISTING,q.MENU,q.META,q.NOBR,q.OL,q.P,q.PRE,q.RUBY,q.S,q.SMALL,q.SPAN,q.STRONG,q.STRIKE,q.SUB,q.SUP,q.TABLE,q.TT,q.U,q.UL,q.VAR]);function Mr(e){let t=e.tagID;return t===q.FONT&&e.attrs.some(({name:e})=>e===Ln.COLOR||e===Ln.SIZE||e===Ln.FACE)||jr.has(t)}function Nr(e){for(let t=0;t<e.attrs.length;t++)if(e.attrs[t].name===`definitionurl`){e.attrs[t].name=`definitionURL`;break}}function Pr(e){for(let t=0;t<e.attrs.length;t++){let n=Or.get(e.attrs[t].name);n!=null&&(e.attrs[t].name=n)}}function Fr(e){for(let t=0;t<e.attrs.length;t++){let n=kr.get(e.attrs[t].name);n&&(e.attrs[t].prefix=n.prefix,e.attrs[t].name=n.name,e.attrs[t].namespace=n.namespace)}}function Ir(e){let t=Ar.get(e.tagName);t!=null&&(e.tagName=t,e.tagID=Bn(e.tagName))}function Lr(e,t){return t===G.MATHML&&(e===q.MI||e===q.MO||e===q.MN||e===q.MS||e===q.MTEXT)}function Rr(e,t,n){if(t===G.MATHML&&e===q.ANNOTATION_XML){for(let e=0;e<n.length;e++)if(n[e].name===Ln.ENCODING){let t=n[e].value.toLowerCase();return t===Dr.TEXT_HTML||t===Dr.APPLICATION_XML}}return t===G.SVG&&(e===q.FOREIGN_OBJECT||e===q.DESC||e===q.TITLE)}function zr(e,t,n,r){return(!r||r===G.HTML)&&Rr(e,t,n)||(!r||r===G.MATHML)&&Lr(e,t)}let Br=[q.TR,q.TBODY,q.THEAD,q.TFOOT,q.CAPTION,q.COLGROUP,q.TABLE,q.FRAMESET,q.SELECT,q.TEMPLATE,q.TD,q.TH,q.HEAD,q.BODY,q.HTML],Vr=[];var X;(function(e){e[e.INITIAL=0]=`INITIAL`,e[e.BEFORE_HTML=1]=`BEFORE_HTML`,e[e.BEFORE_HEAD=2]=`BEFORE_HEAD`,e[e.IN_HEAD=3]=`IN_HEAD`,e[e.IN_HEAD_NO_SCRIPT=4]=`IN_HEAD_NO_SCRIPT`,e[e.AFTER_HEAD=5]=`AFTER_HEAD`,e[e.IN_BODY=6]=`IN_BODY`,e[e.TEXT=7]=`TEXT`,e[e.IN_TABLE=8]=`IN_TABLE`,e[e.IN_TABLE_TEXT=9]=`IN_TABLE_TEXT`,e[e.IN_CAPTION=10]=`IN_CAPTION`,e[e.IN_COLUMN_GROUP=11]=`IN_COLUMN_GROUP`,e[e.IN_TABLE_BODY=12]=`IN_TABLE_BODY`,e[e.IN_ROW=13]=`IN_ROW`,e[e.IN_CELL=14]=`IN_CELL`,e[e.IN_SELECT=15]=`IN_SELECT`,e[e.IN_SELECT_IN_TABLE=16]=`IN_SELECT_IN_TABLE`,e[e.IN_TEMPLATE=17]=`IN_TEMPLATE`,e[e.AFTER_BODY=18]=`AFTER_BODY`,e[e.IN_FRAMESET=19]=`IN_FRAMESET`,e[e.AFTER_FRAMESET=20]=`AFTER_FRAMESET`,e[e.AFTER_AFTER_BODY=21]=`AFTER_AFTER_BODY`,e[e.AFTER_AFTER_FRAMESET=22]=`AFTER_AFTER_FRAMESET`})(X||={});let Hr={startLine:-1,startCol:-1,startOffset:-1,endLine:-1,endCol:-1,endOffset:-1},Ur=new Set([q.TABLE,q.TBODY,q.TFOOT,q.THEAD,q.TR]),Wr={scriptingEnabled:!0,sourceCodeLocationInfo:!1,treeAdapter:_r,onParseError:null};var Gr=class{constructor(e,t,n=null,r=null){this.fragmentContext=n,this.scriptHandler=r,this.currentToken=null,this.stopped=!1,this.insertionMode=X.INITIAL,this.originalInsertionMode=X.INITIAL,this.headElement=null,this.formElement=null,this.currentNotInHTML=!1,this.tmplInsertionModeStack=[],this.pendingCharacterTokens=[],this.hasNonWhitespacePendingCharacterToken=!1,this.framesetOk=!0,this.skipNextNewLine=!1,this.fosterParentingEnabled=!1,this.options={...Wr,...e},this.treeAdapter=this.options.treeAdapter,this.onParseError=this.options.onParseError,this.onParseError&&(this.options.sourceCodeLocationInfo=!0),this.document=t??this.treeAdapter.createDocument(),this.tokenizer=new tr(this.options,this),this.activeFormattingElements=new hr,this.fragmentContextID=n?Bn(this.treeAdapter.getTagName(n)):q.UNKNOWN,this._setContextModes(n??this.document,this.fragmentContextID),this.openElements=new pr(this.document,this.treeAdapter,this)}static parse(e,t){let n=new this(t);return n.tokenizer.write(e,!0),n.document}static getFragmentParser(e,t){let n={...Wr,...t};e??=n.treeAdapter.createElement(K.TEMPLATE,G.HTML,[]);let r=n.treeAdapter.createElement(`documentmock`,G.HTML,[]),i=new this(n,r,e);return i.fragmentContextID===q.TEMPLATE&&i.tmplInsertionModeStack.push(X.IN_TEMPLATE),i._initTokenizerForFragmentParsing(),i._insertFakeRootElement(),i._resetInsertionMode(),i._findFormInFragmentContext(),i}getFragment(){let e=this.treeAdapter.getFirstChild(this.document),t=this.treeAdapter.createDocumentFragment();return this._adoptNodes(e,t),t}_err(e,t,n){if(!this.onParseError)return;let r=e.location??Hr,i={code:t,startLine:r.startLine,startCol:r.startCol,startOffset:r.startOffset,endLine:n?r.startLine:r.endLine,endCol:n?r.startCol:r.endCol,endOffset:n?r.startOffset:r.endOffset};this.onParseError(i)}onItemPush(e,t,n){var r,i;(i=(r=this.treeAdapter).onItemPush)==null||i.call(r,e),n&&this.openElements.stackTop>0&&this._setContextModes(e,t)}onItemPop(e,t){var n,r,i;if(this.options.sourceCodeLocationInfo&&this._setEndLocation(e,this.currentToken),(r=(n=this.treeAdapter).onItemPop)==null||r.call(n,e,this.openElements.current),(i=this.annotationXmlIntegrationPoints)==null||i.delete(e),t){let e,t;this.openElements.stackTop===0&&this.fragmentContext?(e=this.fragmentContext,t=this.fragmentContextID):{current:e,currentTagId:t}=this.openElements,this._setContextModes(e,t)}}_setContextModes(e,t){let n=e===this.document||e&&this.treeAdapter.getNamespaceURI(e)===G.HTML;this.currentNotInHTML=!n,this.tokenizer.inForeignNode=!n&&e!==void 0&&t!==void 0&&!this._isIntegrationPoint(t,e)}_switchToTextParsing(e,t){this._insertElement(e,G.HTML),this.tokenizer.state=t,this.originalInsertionMode=this.insertionMode,this.insertionMode=X.TEXT}switchToPlaintextParsing(){this.insertionMode=X.TEXT,this.originalInsertionMode=X.IN_BODY,this.tokenizer.state=Gn.PLAINTEXT}_getAdjustedCurrentElement(){return this.openElements.stackTop===0&&this.fragmentContext?this.fragmentContext:this.openElements.current}_findFormInFragmentContext(){let e=this.fragmentContext;for(;e;){if(this.treeAdapter.getTagName(e)===K.FORM&&this.treeAdapter.getNamespaceURI(e)===G.HTML){this.formElement=e;break}e=this.treeAdapter.getParentNode(e)}}_initTokenizerForFragmentParsing(){if(!(!this.fragmentContext||this.treeAdapter.getNamespaceURI(this.fragmentContext)!==G.HTML))switch(this.fragmentContextID){case q.TITLE:case q.TEXTAREA:this.tokenizer.state=Gn.RCDATA;break;case q.STYLE:case q.XMP:case q.IFRAME:case q.NOEMBED:case q.NOFRAMES:case q.NOSCRIPT:this.tokenizer.state=Gn.RAWTEXT;break;case q.SCRIPT:this.tokenizer.state=Gn.SCRIPT_DATA;break;case q.PLAINTEXT:this.tokenizer.state=Gn.PLAINTEXT;break;default:}}_setDocumentType(e){let t=e.name||``,n=e.publicId||``,r=e.systemId||``;if(this.treeAdapter.setDocumentType(this.document,t,n,r),e.location){let t=this.treeAdapter.getChildNodes(this.document).find(e=>this.treeAdapter.isDocumentTypeNode(e));t&&this.treeAdapter.setNodeSourceCodeLocation(t,e.location)}}_attachElementToTree(e,t,n){if(this.options.sourceCodeLocationInfo){let n=t&&{...t,startTag:t};this.treeAdapter.setNodeSourceCodeLocation(e,n)}n.beforeElement?this.treeAdapter.insertBefore(n.parent,e,n.beforeElement):this.treeAdapter.appendChild(n.parent,e)}_getInsertionLocation(){return this._shouldFosterParentOnInsertion()?this._findFosterParentingLocation():{parent:this.openElements.currentTmplContentOrNode??this.document,beforeElement:null}}_createElement(e,t,n,r){var i,a;let o=this.treeAdapter.createElement(e,t,n);return(a=(i=this.treeAdapter).onElementCreated)==null||a.call(i,o,{intendedParent:r,formElement:this.formElement,isInTemplate:this.openElements.tmplCount>0}),o}_appendElement(e,t){let n=this._getInsertionLocation(),r=this._createElement(e.tagName,t,e.attrs,n.parent);this._attachElementToTree(r,e.location,n)}_insertElement(e,t){let n=this._getInsertionLocation(),r=this._createElement(e.tagName,t,e.attrs,n.parent);this._attachElementToTree(r,e.location,n),this.openElements.push(r,e.tagID)}_insertFakeElement(e,t){let n=this._getInsertionLocation(),r=this._createElement(e,G.HTML,[],n.parent);this._attachElementToTree(r,null,n),this.openElements.push(r,t)}_insertTemplate(e){let t=this._getInsertionLocation(),n=this._createElement(e.tagName,G.HTML,e.attrs,t.parent),r=this.treeAdapter.createDocumentFragment();this.treeAdapter.setTemplateContent(n,r),this._attachElementToTree(n,e.location,t),this.openElements.push(n,e.tagID),this.options.sourceCodeLocationInfo&&this.treeAdapter.setNodeSourceCodeLocation(r,null)}_insertFakeRootElement(){let e=this._createElement(K.HTML,G.HTML,[],this.document);this.options.sourceCodeLocationInfo&&this.treeAdapter.setNodeSourceCodeLocation(e,null),this.treeAdapter.appendChild(this.document,e),this.openElements.push(e,q.HTML)}_appendCommentNode(e,t){let n=this.treeAdapter.createCommentNode(e.data);this.treeAdapter.appendChild(t,n),this.options.sourceCodeLocationInfo&&this.treeAdapter.setNodeSourceCodeLocation(n,e.location)}_insertCharacters(e){let t,n;if(this._shouldFosterParentOnInsertion()?({parent:t,beforeElement:n}=this._findFosterParentingLocation(),n?this.treeAdapter.insertTextBefore(t,e.chars,n):this.treeAdapter.insertText(t,e.chars)):(t=this.openElements.currentTmplContentOrNode,this.treeAdapter.insertText(t,e.chars)),!e.location)return;let r=this.treeAdapter.getChildNodes(t),i=r[(n?r.lastIndexOf(n):r.length)-1];if(this.treeAdapter.getNodeSourceCodeLocation(i)){let{endLine:t,endCol:n,endOffset:r}=e.location;this.treeAdapter.updateNodeSourceCodeLocation(i,{endLine:t,endCol:n,endOffset:r})}else this.options.sourceCodeLocationInfo&&this.treeAdapter.setNodeSourceCodeLocation(i,e.location)}_adoptNodes(e,t){let n=[...this.treeAdapter.getChildNodes(e)];for(let e=n.length-1;e>=0;e--)this.treeAdapter.detachNode(n[e]);for(let e of n)this.treeAdapter.appendChild(t,e)}_setEndLocation(e,t){if(this.treeAdapter.getNodeSourceCodeLocation(e)&&t.location){let n=t.location,r=this.treeAdapter.getTagName(e),i=t.type===W.END_TAG&&r===t.tagName?{endTag:{...n},endLine:n.endLine,endCol:n.endCol,endOffset:n.endOffset}:{endLine:n.startLine,endCol:n.startCol,endOffset:n.startOffset};this.treeAdapter.updateNodeSourceCodeLocation(e,i)}}shouldProcessStartTagTokenInForeignContent(e){if(!this.currentNotInHTML)return!1;let t,n;return this.openElements.stackTop===0&&this.fragmentContext?(t=this.fragmentContext,n=this.fragmentContextID):{current:t,currentTagId:n}=this.openElements,e.tagID===q.SVG&&this.treeAdapter.getTagName(t)===K.ANNOTATION_XML&&this.treeAdapter.getNamespaceURI(t)===G.MATHML?!1:this.tokenizer.inForeignNode||(e.tagID===q.MGLYPH||e.tagID===q.MALIGNMARK)&&n!==void 0&&!this._isIntegrationPoint(n,t,G.HTML)}_processToken(e){switch(e.type){case W.CHARACTER:this.onCharacter(e);break;case W.NULL_CHARACTER:this.onNullCharacter(e);break;case W.COMMENT:this.onComment(e);break;case W.DOCTYPE:this.onDoctype(e);break;case W.START_TAG:this._processStartTag(e);break;case W.END_TAG:this.onEndTag(e);break;case W.EOF:this.onEof(e);break;case W.WHITESPACE_CHARACTER:this.onWhitespaceCharacter(e);break}}_isIntegrationPoint(e,t,n){let r=this.treeAdapter.getNamespaceURI(t);if(e===q.ANNOTATION_XML&&r===G.MATHML&&n!==G.MATHML){let n=this.annotationXmlIntegrationPoints??=new Map,i=n.get(t);return i===void 0&&(i=zr(e,r,this.treeAdapter.getAttrList(t)),n.set(t,i)),i}return zr(e,r,Vr,n)}_reconstructActiveFormattingElements(){let e=null;for(let t=this.activeFormattingElements.newest;t!==null&&t.type===mr.Element&&!this.openElements.contains(t.element);t=t.older)e=t;for(let t=e;t!==null&&t.type===mr.Element;t=t.newer)this._insertElement(t.token,this.treeAdapter.getNamespaceURI(t.element)),this.activeFormattingElements.replaceElement(t,this.openElements.current)}_closeTableCell(){this.openElements.generateImpliedEndTags(),this.openElements.popUntilTableCellPopped(),this.activeFormattingElements.clearToLastMarker(),this.insertionMode=X.IN_ROW}_closePElement(){this.openElements.generateImpliedEndTagsWithExclusion(q.P),this.openElements.popUntilTagNamePopped(q.P)}_resetInsertionMode(){let e=this.openElements.indexOfTopmostOf(Br),t=e===0&&this.fragmentContext?this.fragmentContextID:this.openElements.tagIDs[e],n=e===0&&this.fragmentContext?this.fragmentContext:this.openElements.items[e];if(n!==void 0&&this.treeAdapter.getNamespaceURI(n)===G.HTML)switch(t){case q.TR:this.insertionMode=X.IN_ROW;return;case q.TBODY:case q.THEAD:case q.TFOOT:this.insertionMode=X.IN_TABLE_BODY;return;case q.CAPTION:this.insertionMode=X.IN_CAPTION;return;case q.COLGROUP:this.insertionMode=X.IN_COLUMN_GROUP;return;case q.TABLE:this.insertionMode=X.IN_TABLE;return;case q.BODY:this.insertionMode=X.IN_BODY;return;case q.FRAMESET:this.insertionMode=X.IN_FRAMESET;return;case q.SELECT:this._resetInsertionModeForSelect(e);return;case q.TEMPLATE:this.insertionMode=this.tmplInsertionModeStack[this.tmplInsertionModeStack.length-1];return;case q.HTML:this.insertionMode=this.headElement?X.AFTER_HEAD:X.BEFORE_HEAD;return;case q.TD:case q.TH:if(e>0){this.insertionMode=X.IN_CELL;return}break;case q.HEAD:if(e>0){this.insertionMode=X.IN_HEAD;return}break}this.insertionMode=X.IN_BODY}_resetInsertionModeForSelect(e){if(e>0){let e=this.openElements.indexOfTopmost(q.TABLE);if(e>0&&e>this.openElements.indexOfTopmost(q.TEMPLATE)){this.insertionMode=X.IN_SELECT_IN_TABLE;return}}this.insertionMode=X.IN_SELECT}_isElementCausesFosterParenting(e){return Ur.has(e)}_shouldFosterParentOnInsertion(){return this.fosterParentingEnabled&&this.openElements.currentTagId!==void 0&&this._isElementCausesFosterParenting(this.openElements.currentTagId)}_findFosterParentingLocation(){let{openElements:e}=this,t=e.indexOfTopmost(q.TABLE),n=e.indexOfTopmost(q.TEMPLATE);if(n>t)return{parent:this.treeAdapter.getTemplateContent(e.items[n]),beforeElement:null};if(t!==-1){let n=e.items[t],r=this.treeAdapter.getParentNode(n);return r?{parent:r,beforeElement:n}:{parent:e.items[e.slotBelow(t)],beforeElement:null}}return{parent:e.items[0],beforeElement:null}}_fosterParentElement(e){let t=this._findFosterParentingLocation();t.beforeElement?this.treeAdapter.insertBefore(t.parent,e,t.beforeElement):this.treeAdapter.appendChild(t.parent,e)}_isSpecialElement(e,t){return Vn[this.treeAdapter.getNamespaceURI(e)].has(t)}onCharacter(e){if(this.skipNextNewLine=!1,this.tokenizer.inForeignNode){lo(this,e);return}switch(this.insertionMode){case X.INITIAL:ii(this,e);break;case X.BEFORE_HTML:si(this,e);break;case X.BEFORE_HEAD:ui(this,e);break;case X.IN_HEAD:mi(this,e);break;case X.IN_HEAD_NO_SCRIPT:_i(this,e);break;case X.AFTER_HEAD:bi(this,e);break;case X.IN_BODY:case X.IN_CAPTION:case X.IN_CELL:case X.IN_TEMPLATE:Ci(this,e);break;case X.TEXT:case X.IN_SELECT:case X.IN_SELECT_IN_TABLE:this._insertCharacters(e);break;case X.IN_TABLE:case X.IN_TABLE_BODY:case X.IN_ROW:va(this,e);break;case X.IN_TABLE_TEXT:ja(this,e);break;case X.IN_COLUMN_GROUP:Ra(this,e);break;case X.AFTER_BODY:eo(this,e);break;case X.AFTER_AFTER_BODY:oo(this,e);break;default:}}onNullCharacter(e){if(this.skipNextNewLine=!1,this.tokenizer.inForeignNode){co(this,e);return}switch(this.insertionMode){case X.INITIAL:ii(this,e);break;case X.BEFORE_HTML:si(this,e);break;case X.BEFORE_HEAD:ui(this,e);break;case X.IN_HEAD:mi(this,e);break;case X.IN_HEAD_NO_SCRIPT:_i(this,e);break;case X.AFTER_HEAD:bi(this,e);break;case X.TEXT:this._insertCharacters(e);break;case X.IN_TABLE:case X.IN_TABLE_BODY:case X.IN_ROW:va(this,e);break;case X.IN_COLUMN_GROUP:Ra(this,e);break;case X.AFTER_BODY:eo(this,e);break;case X.AFTER_AFTER_BODY:oo(this,e);break;default:}}onComment(e){if(this.skipNextNewLine=!1,this.currentNotInHTML){$r(this,e);return}switch(this.insertionMode){case X.INITIAL:case X.BEFORE_HTML:case X.BEFORE_HEAD:case X.IN_HEAD:case X.IN_HEAD_NO_SCRIPT:case X.AFTER_HEAD:case X.IN_BODY:case X.IN_TABLE:case X.IN_CAPTION:case X.IN_COLUMN_GROUP:case X.IN_TABLE_BODY:case X.IN_ROW:case X.IN_CELL:case X.IN_SELECT:case X.IN_SELECT_IN_TABLE:case X.IN_TEMPLATE:case X.IN_FRAMESET:case X.AFTER_FRAMESET:$r(this,e);break;case X.IN_TABLE_TEXT:Ma(this,e);break;case X.AFTER_BODY:ei(this,e);break;case X.AFTER_AFTER_BODY:case X.AFTER_AFTER_FRAMESET:ti(this,e);break;default:}}onDoctype(e){switch(this.skipNextNewLine=!1,this.insertionMode){case X.INITIAL:ri(this,e);break;case X.BEFORE_HEAD:case X.IN_HEAD:case X.IN_HEAD_NO_SCRIPT:case X.AFTER_HEAD:this._err(e,U.misplacedDoctype);break;case X.IN_TABLE_TEXT:Ma(this,e);break;default:}}onStartTag(e){this.skipNextNewLine=!1,this.currentToken=e,this._processStartTag(e),e.selfClosing&&!e.ackSelfClosing&&this._err(e,U.nonVoidHtmlElementStartTagWithTrailingSolidus)}_processStartTag(e){this.shouldProcessStartTagTokenInForeignContent(e)?fo(this,e):this._startTagOutsideForeignContent(e)}_startTagOutsideForeignContent(e){switch(this.insertionMode){case X.INITIAL:ii(this,e);break;case X.BEFORE_HTML:ai(this,e);break;case X.BEFORE_HEAD:ci(this,e);break;case X.IN_HEAD:di(this,e);break;case X.IN_HEAD_NO_SCRIPT:hi(this,e);break;case X.AFTER_HEAD:vi(this,e);break;case X.IN_BODY:na(this,e);break;case X.IN_TABLE:Da(this,e);break;case X.IN_TABLE_TEXT:Ma(this,e);break;case X.IN_CAPTION:Pa(this,e);break;case X.IN_COLUMN_GROUP:Ia(this,e);break;case X.IN_TABLE_BODY:za(this,e);break;case X.IN_ROW:Va(this,e);break;case X.IN_CELL:Ua(this,e);break;case X.IN_SELECT:Ga(this,e);break;case X.IN_SELECT_IN_TABLE:qa(this,e);break;case X.IN_TEMPLATE:Ya(this,e);break;case X.AFTER_BODY:Qa(this,e);break;case X.IN_FRAMESET:to(this,e);break;case X.AFTER_FRAMESET:ro(this,e);break;case X.AFTER_AFTER_BODY:ao(this,e);break;case X.AFTER_AFTER_FRAMESET:so(this,e);break;default:}}onEndTag(e){this.skipNextNewLine=!1,this.currentToken=e,this.currentNotInHTML?po(this,e):this._endTagOutsideForeignContent(e)}_endTagOutsideForeignContent(e){switch(this.insertionMode){case X.INITIAL:ii(this,e);break;case X.BEFORE_HTML:oi(this,e);break;case X.BEFORE_HEAD:li(this,e);break;case X.IN_HEAD:fi(this,e);break;case X.IN_HEAD_NO_SCRIPT:gi(this,e);break;case X.AFTER_HEAD:yi(this,e);break;case X.IN_BODY:ma(this,e);break;case X.TEXT:ga(this,e);break;case X.IN_TABLE:Oa(this,e);break;case X.IN_TABLE_TEXT:Ma(this,e);break;case X.IN_CAPTION:Fa(this,e);break;case X.IN_COLUMN_GROUP:La(this,e);break;case X.IN_TABLE_BODY:Ba(this,e);break;case X.IN_ROW:Ha(this,e);break;case X.IN_CELL:Wa(this,e);break;case X.IN_SELECT:Ka(this,e);break;case X.IN_SELECT_IN_TABLE:Ja(this,e);break;case X.IN_TEMPLATE:Xa(this,e);break;case X.AFTER_BODY:$a(this,e);break;case X.IN_FRAMESET:no(this,e);break;case X.AFTER_FRAMESET:io(this,e);break;case X.AFTER_AFTER_BODY:oo(this,e);break;default:}}onEof(e){switch(this.insertionMode){case X.INITIAL:ii(this,e);break;case X.BEFORE_HTML:si(this,e);break;case X.BEFORE_HEAD:ui(this,e);break;case X.IN_HEAD:mi(this,e);break;case X.IN_HEAD_NO_SCRIPT:_i(this,e);break;case X.AFTER_HEAD:bi(this,e);break;case X.IN_BODY:case X.IN_TABLE:case X.IN_CAPTION:case X.IN_COLUMN_GROUP:case X.IN_TABLE_BODY:case X.IN_ROW:case X.IN_CELL:case X.IN_SELECT:case X.IN_SELECT_IN_TABLE:ha(this,e);break;case X.TEXT:_a(this,e);break;case X.IN_TABLE_TEXT:Ma(this,e);break;case X.IN_TEMPLATE:Za(this,e);break;case X.AFTER_BODY:case X.IN_FRAMESET:case X.AFTER_FRAMESET:case X.AFTER_AFTER_BODY:case X.AFTER_AFTER_FRAMESET:ni(this,e);break;default:}}onWhitespaceCharacter(e){if(this.skipNextNewLine&&(this.skipNextNewLine=!1,e.chars.charCodeAt(0)===H.LINE_FEED)){if(e.chars.length===1)return;e.chars=e.chars.substr(1)}if(this.tokenizer.inForeignNode){this._insertCharacters(e);return}switch(this.insertionMode){case X.IN_HEAD:case X.IN_HEAD_NO_SCRIPT:case X.AFTER_HEAD:case X.TEXT:case X.IN_COLUMN_GROUP:case X.IN_SELECT:case X.IN_SELECT_IN_TABLE:case X.IN_FRAMESET:case X.AFTER_FRAMESET:this._insertCharacters(e);break;case X.IN_BODY:case X.IN_CAPTION:case X.IN_CELL:case X.IN_TEMPLATE:case X.AFTER_BODY:case X.AFTER_AFTER_BODY:case X.AFTER_AFTER_FRAMESET:Si(this,e);break;case X.IN_TABLE:case X.IN_TABLE_BODY:case X.IN_ROW:va(this,e);break;case X.IN_TABLE_TEXT:Aa(this,e);break;default:}}};function Kr(e,t){let n=e.activeFormattingElements.getElementEntryInScopeWithTagName(t.tagName);return n?e.openElements.contains(n.element)?e.openElements.hasInScope(t.tagID,n.element)||(n=null):(e.activeFormattingElements.removeEntry(n),n=null):pa(e,t),n}function qr(e,t){let{openElements:n}=e,r=n._indexOf(t.element);for(let t=n.slotAbove(r);t!==-1;t=n.slotAbove(t))if(e._isSpecialElement(n.items[t],n.tagIDs[t]))return t;return n.shortenToLength(r),e.activeFormattingElements.removeEntry(t),-1}function Jr(e,t,n){let r=e.openElements.items[t],i=r,a=e.openElements.slotBelow(t),o=e.openElements.getCommonAncestor(n);for(let t=0,s=a;e.openElements.items[s]!==n;t++,s=a){let n=e.openElements.items[s];a=e.openElements.slotBelow(s);let c=e.activeFormattingElements.getElementEntry(n),l=c&&t>=3;!c||l?(l&&e.activeFormattingElements.removeEntry(c),e.openElements.removeAt(s)):(n=Yr(e,c,o),i===r&&(e.activeFormattingElements.bookmark=c),e.treeAdapter.detachNode(i),e.treeAdapter.appendChild(n,i),i=n)}return i}function Yr(e,t,n){let r=e.treeAdapter.getNamespaceURI(t.element),i=e._createElement(t.token.tagName,r,t.token.attrs,n);return e.openElements.replace(t.element,i),e.activeFormattingElements.replaceElement(t,i),i}function Xr(e,t,n){let r=Bn(e.treeAdapter.getTagName(t));if(e._isElementCausesFosterParenting(r))e._fosterParentElement(n);else{let i=e.treeAdapter.getNamespaceURI(t);r===q.TEMPLATE&&i===G.HTML&&(t=e.treeAdapter.getTemplateContent(t)),e.treeAdapter.appendChild(t,n)}}function Zr(e,t,n){let r=e.treeAdapter.getNamespaceURI(n.element),{token:i}=n,a=e._createElement(i.tagName,r,i.attrs,t);e._adoptNodes(t,a),e.treeAdapter.appendChild(t,a),e.activeFormattingElements.insertElementAfterBookmark(a,i),e.activeFormattingElements.removeEntry(n);let o=e.openElements._indexOf(n.element),s=e.openElements.slotAbove(o);for(;e.openElements.items[s]!==t;)s=e.openElements.slotAbove(s);e.openElements.replaceFormattingElement(o,s,a,i.tagID)}function Qr(e,t){let{current:n,currentTagId:r}=e.openElements;if(r===t.tagID&&e.treeAdapter.getNamespaceURI(n)===G.HTML&&!e.activeFormattingElements.getElementEntry(n)){e.openElements.pop();return}for(let n=0;n<8;n++){let n=Kr(e,t);if(!n)break;let r=qr(e,n);if(r===-1)break;let i=e.openElements.items[r];e.activeFormattingElements.bookmark=n;let a=Jr(e,r,n.element),o=e.openElements.getCommonAncestor(n.element);e.treeAdapter.detachNode(a),o&&Xr(e,o,a),Zr(e,i,n)}}function $r(e,t){e._appendCommentNode(t,e.openElements.currentTmplContentOrNode)}function ei(e,t){e._appendCommentNode(t,e.openElements.items[0])}function ti(e,t){e._appendCommentNode(t,e.document)}function ni(e,t){if(e.stopped=!0,t.location){let n=e.fragmentContext?0:2;for(let r=e.openElements.stackTop;r>=n;r=e.openElements.slotBelow(r))e._setEndLocation(e.openElements.items[r],t);if(!e.fragmentContext&&e.openElements.stackTop>=0){let n=e.openElements.items[0],r=e.treeAdapter.getNodeSourceCodeLocation(n);if(r&&!r.endTag&&(e._setEndLocation(n,t),e.openElements.stackTop>=1)){let n=e.openElements.items[1],r=e.treeAdapter.getNodeSourceCodeLocation(n);r&&!r.endTag&&e._setEndLocation(n,t)}}}}function ri(e,t){e._setDocumentType(t);let n=t.forceQuirks?Rn.QUIRKS:Er(t);Tr(t)||e._err(t,U.nonConformingDoctype),e.treeAdapter.setDocumentMode(e.document,n),e.insertionMode=X.BEFORE_HTML}function ii(e,t){e._err(t,U.missingDoctype,!0),e.treeAdapter.setDocumentMode(e.document,Rn.QUIRKS),e.insertionMode=X.BEFORE_HTML,e._processToken(t)}function ai(e,t){t.tagID===q.HTML?(e._insertElement(t,G.HTML),e.insertionMode=X.BEFORE_HEAD):si(e,t)}function oi(e,t){let n=t.tagID;(n===q.HTML||n===q.HEAD||n===q.BODY||n===q.BR)&&si(e,t)}function si(e,t){e._insertFakeRootElement(),e.insertionMode=X.BEFORE_HEAD,e._processToken(t)}function ci(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.HEAD:e._insertElement(t,G.HTML),e.headElement=e.openElements.current,e.insertionMode=X.IN_HEAD;break;default:ui(e,t)}}function li(e,t){let n=t.tagID;n===q.HEAD||n===q.BODY||n===q.HTML||n===q.BR?ui(e,t):e._err(t,U.endTagWithoutMatchingOpenElement)}function ui(e,t){e._insertFakeElement(K.HEAD,q.HEAD),e.headElement=e.openElements.current,e.insertionMode=X.IN_HEAD,e._processToken(t)}function di(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.BASE:case q.BASEFONT:case q.BGSOUND:case q.LINK:case q.META:e._appendElement(t,G.HTML),t.ackSelfClosing=!0;break;case q.TITLE:e._switchToTextParsing(t,Gn.RCDATA);break;case q.NOSCRIPT:e.options.scriptingEnabled?e._switchToTextParsing(t,Gn.RAWTEXT):(e._insertElement(t,G.HTML),e.insertionMode=X.IN_HEAD_NO_SCRIPT);break;case q.NOFRAMES:case q.STYLE:e._switchToTextParsing(t,Gn.RAWTEXT);break;case q.SCRIPT:e._switchToTextParsing(t,Gn.SCRIPT_DATA);break;case q.TEMPLATE:e._insertTemplate(t),e.activeFormattingElements.insertMarker(),e.framesetOk=!1,e.insertionMode=X.IN_TEMPLATE,e.tmplInsertionModeStack.push(X.IN_TEMPLATE);break;case q.HEAD:e._err(t,U.misplacedStartTagForHeadElement);break;default:mi(e,t)}}function fi(e,t){switch(t.tagID){case q.HEAD:e.openElements.pop(),e.insertionMode=X.AFTER_HEAD;break;case q.BODY:case q.BR:case q.HTML:mi(e,t);break;case q.TEMPLATE:pi(e,t);break;default:e._err(t,U.endTagWithoutMatchingOpenElement)}}function pi(e,t){e.openElements.tmplCount>0?(e.openElements.generateImpliedEndTagsThoroughly(),e.openElements.currentTagId!==q.TEMPLATE&&e._err(t,U.closingOfElementWithOpenChildElements),e.openElements.popUntilTagNamePopped(q.TEMPLATE),e.activeFormattingElements.clearToLastMarker(),e.tmplInsertionModeStack.pop(),e._resetInsertionMode()):e._err(t,U.endTagWithoutMatchingOpenElement)}function mi(e,t){e.openElements.pop(),e.insertionMode=X.AFTER_HEAD,e._processToken(t)}function hi(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.BASEFONT:case q.BGSOUND:case q.HEAD:case q.LINK:case q.META:case q.NOFRAMES:case q.STYLE:di(e,t);break;case q.NOSCRIPT:e._err(t,U.nestedNoscriptInHead);break;default:_i(e,t)}}function gi(e,t){switch(t.tagID){case q.NOSCRIPT:e.openElements.pop(),e.insertionMode=X.IN_HEAD;break;case q.BR:_i(e,t);break;default:e._err(t,U.endTagWithoutMatchingOpenElement)}}function _i(e,t){let n=t.type===W.EOF?U.openElementsLeftAfterEof:U.disallowedContentInNoscriptInHead;e._err(t,n),e.openElements.pop(),e.insertionMode=X.IN_HEAD,e._processToken(t)}function vi(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.BODY:e._insertElement(t,G.HTML),e.framesetOk=!1,e.insertionMode=X.IN_BODY;break;case q.FRAMESET:e._insertElement(t,G.HTML),e.insertionMode=X.IN_FRAMESET;break;case q.BASE:case q.BASEFONT:case q.BGSOUND:case q.LINK:case q.META:case q.NOFRAMES:case q.SCRIPT:case q.STYLE:case q.TEMPLATE:case q.TITLE:e._err(t,U.abandonedHeadElementChild),e.openElements.push(e.headElement,q.HEAD),di(e,t),e.openElements.remove(e.headElement);break;case q.HEAD:e._err(t,U.misplacedStartTagForHeadElement);break;default:bi(e,t)}}function yi(e,t){switch(t.tagID){case q.BODY:case q.HTML:case q.BR:bi(e,t);break;case q.TEMPLATE:pi(e,t);break;default:e._err(t,U.endTagWithoutMatchingOpenElement)}}function bi(e,t){e._insertFakeElement(K.BODY,q.BODY),e.insertionMode=X.IN_BODY,xi(e,t)}function xi(e,t){switch(t.type){case W.CHARACTER:Ci(e,t);break;case W.WHITESPACE_CHARACTER:Si(e,t);break;case W.COMMENT:$r(e,t);break;case W.START_TAG:na(e,t);break;case W.END_TAG:ma(e,t);break;case W.EOF:ha(e,t);break;default:}}function Si(e,t){e._reconstructActiveFormattingElements(),e._insertCharacters(t)}function Ci(e,t){e._reconstructActiveFormattingElements(),e._insertCharacters(t),e.framesetOk=!1}function wi(e,t){e.openElements.tmplCount===0&&e.treeAdapter.adoptAttributes(e.openElements.items[0],t.attrs)}function Ti(e,t){let n=e.openElements.tryPeekProperlyNestedBodyElement();n&&e.openElements.tmplCount===0&&(e.framesetOk=!1,e.treeAdapter.adoptAttributes(n,t.attrs))}function Ei(e,t){let n=e.openElements.tryPeekProperlyNestedBodyElement();e.framesetOk&&n&&(e.treeAdapter.detachNode(n),e.openElements.popAllUpToHtmlElement(),e._insertElement(t,G.HTML),e.insertionMode=X.IN_FRAMESET)}function Di(e,t){e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e._insertElement(t,G.HTML)}function Oi(e,t){e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e.openElements.currentTagId!==void 0&&Hn.has(e.openElements.currentTagId)&&e.openElements.pop(),e._insertElement(t,G.HTML)}function ki(e,t){e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e._insertElement(t,G.HTML),e.skipNextNewLine=!0,e.framesetOk=!1}function Ai(e,t){let n=e.openElements.tmplCount>0;(!e.formElement||n)&&(e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e._insertElement(t,G.HTML),n||(e.formElement=e.openElements.current))}function ji(e,t){e.framesetOk=!1;let n=t.tagID===q.LI?e.openElements.indexOfTopmost(q.LI):Math.max(e.openElements.indexOfTopmost(q.DD),e.openElements.indexOfTopmost(q.DT));if(n!==-1&&!e.openElements.hasListItemBoundaryAbove(n)){let t=e.openElements.tagIDs[n];e.openElements.generateImpliedEndTagsWithExclusion(t),e.openElements.popUntilTagNamePopped(t)}e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e._insertElement(t,G.HTML)}function Mi(e,t){e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e._insertElement(t,G.HTML),e.tokenizer.state=Gn.PLAINTEXT}function Ni(e,t){e.openElements.hasInScope(q.BUTTON)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(q.BUTTON)),e._reconstructActiveFormattingElements(),e._insertElement(t,G.HTML),e.framesetOk=!1}function Pi(e,t){let n=e.activeFormattingElements.getElementEntryInScopeWithTagName(K.A);n&&(Qr(e,t),e.openElements.remove(n.element),e.activeFormattingElements.removeEntry(n)),e._reconstructActiveFormattingElements(),e._insertElement(t,G.HTML),e.activeFormattingElements.pushElement(e.openElements.current,t)}function Fi(e,t){e._reconstructActiveFormattingElements(),e._insertElement(t,G.HTML),e.activeFormattingElements.pushElement(e.openElements.current,t)}function Ii(e,t){e._reconstructActiveFormattingElements(),e.openElements.hasInScope(q.NOBR)&&(Qr(e,t),e._reconstructActiveFormattingElements()),e._insertElement(t,G.HTML),e.activeFormattingElements.pushElement(e.openElements.current,t)}function Li(e,t){e._reconstructActiveFormattingElements(),e._insertElement(t,G.HTML),e.activeFormattingElements.insertMarker(),e.framesetOk=!1}function Ri(e,t){e.treeAdapter.getDocumentMode(e.document)!==Rn.QUIRKS&&e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e._insertElement(t,G.HTML),e.framesetOk=!1,e.insertionMode=X.IN_TABLE}function zi(e,t){e._reconstructActiveFormattingElements(),e._appendElement(t,G.HTML),e.framesetOk=!1,t.ackSelfClosing=!0}function Bi(e){let t=en(e,Ln.TYPE);return t!=null&&t.toLowerCase()===`hidden`}function Vi(e,t){e._reconstructActiveFormattingElements(),e._appendElement(t,G.HTML),Bi(t)||(e.framesetOk=!1),t.ackSelfClosing=!0}function Hi(e,t){e._appendElement(t,G.HTML),t.ackSelfClosing=!0}function Ui(e,t){e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e._appendElement(t,G.HTML),e.framesetOk=!1,t.ackSelfClosing=!0}function Wi(e,t){t.tagName=K.IMG,t.tagID=q.IMG,zi(e,t)}function Gi(e,t){e._insertElement(t,G.HTML),e.skipNextNewLine=!0,e.tokenizer.state=Gn.RCDATA,e.originalInsertionMode=e.insertionMode,e.framesetOk=!1,e.insertionMode=X.TEXT}function Ki(e,t){e.openElements.hasInButtonScope(q.P)&&e._closePElement(),e._reconstructActiveFormattingElements(),e.framesetOk=!1,e._switchToTextParsing(t,Gn.RAWTEXT)}function qi(e,t){e.framesetOk=!1,e._switchToTextParsing(t,Gn.RAWTEXT)}function Ji(e,t){e._switchToTextParsing(t,Gn.RAWTEXT)}function Yi(e,t){e._reconstructActiveFormattingElements(),e._insertElement(t,G.HTML),e.framesetOk=!1,e.insertionMode=e.insertionMode===X.IN_TABLE||e.insertionMode===X.IN_CAPTION||e.insertionMode===X.IN_TABLE_BODY||e.insertionMode===X.IN_ROW||e.insertionMode===X.IN_CELL?X.IN_SELECT_IN_TABLE:X.IN_SELECT}function Xi(e,t){e.openElements.currentTagId===q.OPTION&&e.openElements.pop(),e._reconstructActiveFormattingElements(),e._insertElement(t,G.HTML)}function Zi(e,t){e.openElements.hasInScope(q.RUBY)&&e.openElements.generateImpliedEndTags(),e._insertElement(t,G.HTML)}function Qi(e,t){e.openElements.hasInScope(q.RUBY)&&e.openElements.generateImpliedEndTagsWithExclusion(q.RTC),e._insertElement(t,G.HTML)}function $i(e,t){e._reconstructActiveFormattingElements(),Nr(t),Fr(t),t.selfClosing?e._appendElement(t,G.MATHML):e._insertElement(t,G.MATHML),t.ackSelfClosing=!0}function ea(e,t){e._reconstructActiveFormattingElements(),Pr(t),Fr(t),t.selfClosing?e._appendElement(t,G.SVG):e._insertElement(t,G.SVG),t.ackSelfClosing=!0}function ta(e,t){e._reconstructActiveFormattingElements(),e._insertElement(t,G.HTML)}function na(e,t){switch(t.tagID){case q.I:case q.S:case q.B:case q.U:case q.EM:case q.TT:case q.BIG:case q.CODE:case q.FONT:case q.SMALL:case q.STRIKE:case q.STRONG:Fi(e,t);break;case q.A:Pi(e,t);break;case q.H1:case q.H2:case q.H3:case q.H4:case q.H5:case q.H6:Oi(e,t);break;case q.P:case q.DL:case q.OL:case q.UL:case q.DIV:case q.DIR:case q.NAV:case q.MAIN:case q.MENU:case q.ASIDE:case q.CENTER:case q.FIGURE:case q.FOOTER:case q.HEADER:case q.HGROUP:case q.DIALOG:case q.DETAILS:case q.ADDRESS:case q.ARTICLE:case q.SEARCH:case q.SECTION:case q.SUMMARY:case q.FIELDSET:case q.BLOCKQUOTE:case q.FIGCAPTION:Di(e,t);break;case q.LI:case q.DD:case q.DT:ji(e,t);break;case q.BR:case q.IMG:case q.WBR:case q.AREA:case q.EMBED:case q.KEYGEN:zi(e,t);break;case q.HR:Ui(e,t);break;case q.RB:case q.RTC:Zi(e,t);break;case q.RT:case q.RP:Qi(e,t);break;case q.PRE:case q.LISTING:ki(e,t);break;case q.XMP:Ki(e,t);break;case q.SVG:ea(e,t);break;case q.HTML:wi(e,t);break;case q.BASE:case q.LINK:case q.META:case q.STYLE:case q.TITLE:case q.SCRIPT:case q.BGSOUND:case q.BASEFONT:case q.TEMPLATE:di(e,t);break;case q.BODY:Ti(e,t);break;case q.FORM:Ai(e,t);break;case q.NOBR:Ii(e,t);break;case q.MATH:$i(e,t);break;case q.TABLE:Ri(e,t);break;case q.INPUT:Vi(e,t);break;case q.PARAM:case q.TRACK:case q.SOURCE:Hi(e,t);break;case q.IMAGE:Wi(e,t);break;case q.BUTTON:Ni(e,t);break;case q.APPLET:case q.OBJECT:case q.MARQUEE:Li(e,t);break;case q.IFRAME:qi(e,t);break;case q.SELECT:Yi(e,t);break;case q.OPTION:case q.OPTGROUP:Xi(e,t);break;case q.NOEMBED:case q.NOFRAMES:Ji(e,t);break;case q.FRAMESET:Ei(e,t);break;case q.TEXTAREA:Gi(e,t);break;case q.NOSCRIPT:e.options.scriptingEnabled?Ji(e,t):ta(e,t);break;case q.PLAINTEXT:Mi(e,t);break;case q.COL:case q.TH:case q.TD:case q.TR:case q.HEAD:case q.FRAME:case q.TBODY:case q.TFOOT:case q.THEAD:case q.CAPTION:case q.COLGROUP:break;default:ta(e,t)}}function ra(e,t){if(e.openElements.hasInScope(q.BODY)&&(e.insertionMode=X.AFTER_BODY,e.options.sourceCodeLocationInfo)){let n=e.openElements.tryPeekProperlyNestedBodyElement();n&&e._setEndLocation(n,t)}}function ia(e,t){e.openElements.hasInScope(q.BODY)&&(e.insertionMode=X.AFTER_BODY,$a(e,t))}function aa(e,t){let n=t.tagID;e.openElements.hasInScope(n)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(n))}function oa(e){let t=e.openElements.tmplCount>0,{formElement:n}=e;t||(e.formElement=null),(n||t)&&e.openElements.hasInScope(q.FORM)&&(e.openElements.generateImpliedEndTags(),t?e.openElements.popUntilTagNamePopped(q.FORM):n&&e.openElements.remove(n))}function sa(e){e.openElements.hasInButtonScope(q.P)||e._insertFakeElement(K.P,q.P),e._closePElement()}function ca(e){e.openElements.hasInListItemScope(q.LI)&&(e.openElements.generateImpliedEndTagsWithExclusion(q.LI),e.openElements.popUntilTagNamePopped(q.LI))}function la(e,t){let n=t.tagID;e.openElements.hasInScope(n)&&(e.openElements.generateImpliedEndTagsWithExclusion(n),e.openElements.popUntilTagNamePopped(n))}function ua(e){e.openElements.hasNumberedHeaderInScope()&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilNumberedHeaderPopped())}function da(e,t){let n=t.tagID;e.openElements.hasInScope(n)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(n),e.activeFormattingElements.clearToLastMarker())}function fa(e){e._reconstructActiveFormattingElements(),e._insertFakeElement(K.BR,q.BR),e.openElements.pop(),e.framesetOk=!1}function pa(e,t){let n=t.tagID,r=n===q.UNKNOWN?e.openElements.indexOfTopmostByName(G.HTML,t.tagName):e.openElements.indexOfTopmost(n);r>0&&!e.openElements.hasSpecialElementAbove(r)&&(e.openElements.generateImpliedEndTagsWithExclusion(n),e.openElements.stackTop>=r&&e.openElements.shortenToLength(r))}function ma(e,t){switch(t.tagID){case q.A:case q.B:case q.I:case q.S:case q.U:case q.EM:case q.TT:case q.BIG:case q.CODE:case q.FONT:case q.NOBR:case q.SMALL:case q.STRIKE:case q.STRONG:Qr(e,t);break;case q.P:sa(e);break;case q.DL:case q.UL:case q.OL:case q.DIR:case q.DIV:case q.NAV:case q.PRE:case q.MAIN:case q.MENU:case q.ASIDE:case q.BUTTON:case q.CENTER:case q.FIGURE:case q.FOOTER:case q.HEADER:case q.HGROUP:case q.DIALOG:case q.ADDRESS:case q.ARTICLE:case q.DETAILS:case q.SEARCH:case q.SECTION:case q.SUMMARY:case q.LISTING:case q.FIELDSET:case q.BLOCKQUOTE:case q.FIGCAPTION:aa(e,t);break;case q.LI:ca(e);break;case q.DD:case q.DT:la(e,t);break;case q.H1:case q.H2:case q.H3:case q.H4:case q.H5:case q.H6:ua(e);break;case q.BR:fa(e);break;case q.BODY:ra(e,t);break;case q.HTML:ia(e,t);break;case q.FORM:oa(e);break;case q.APPLET:case q.OBJECT:case q.MARQUEE:da(e,t);break;case q.TEMPLATE:pi(e,t);break;default:pa(e,t)}}function ha(e,t){e.tmplInsertionModeStack.length>0?Za(e,t):ni(e,t)}function ga(e,t){var n;t.tagID===q.SCRIPT&&((n=e.scriptHandler)==null||n.call(e,e.openElements.current)),e.openElements.pop(),e.insertionMode=e.originalInsertionMode}function _a(e,t){e._err(t,U.eofInElementThatCanContainOnlyText),e.openElements.pop(),e.insertionMode=e.originalInsertionMode,e.onEof(t)}function va(e,t){if(e.openElements.currentTagId!==void 0&&Ur.has(e.openElements.currentTagId))switch(e.pendingCharacterTokens.length=0,e.hasNonWhitespacePendingCharacterToken=!1,e.originalInsertionMode=e.insertionMode,e.insertionMode=X.IN_TABLE_TEXT,t.type){case W.CHARACTER:ja(e,t);break;case W.WHITESPACE_CHARACTER:Aa(e,t);break}else ka(e,t)}function ya(e,t){e.openElements.clearBackToTableContext(),e.activeFormattingElements.insertMarker(),e._insertElement(t,G.HTML),e.insertionMode=X.IN_CAPTION}function ba(e,t){e.openElements.clearBackToTableContext(),e._insertElement(t,G.HTML),e.insertionMode=X.IN_COLUMN_GROUP}function xa(e,t){e.openElements.clearBackToTableContext(),e._insertFakeElement(K.COLGROUP,q.COLGROUP),e.insertionMode=X.IN_COLUMN_GROUP,Ia(e,t)}function Sa(e,t){e.openElements.clearBackToTableContext(),e._insertElement(t,G.HTML),e.insertionMode=X.IN_TABLE_BODY}function Ca(e,t){e.openElements.clearBackToTableContext(),e._insertFakeElement(K.TBODY,q.TBODY),e.insertionMode=X.IN_TABLE_BODY,za(e,t)}function wa(e,t){e.openElements.hasInTableScope(q.TABLE)&&(e.openElements.popUntilTagNamePopped(q.TABLE),e._resetInsertionMode(),e._processStartTag(t))}function Ta(e,t){Bi(t)?e._appendElement(t,G.HTML):ka(e,t),t.ackSelfClosing=!0}function Ea(e,t){!e.formElement&&e.openElements.tmplCount===0&&(e._insertElement(t,G.HTML),e.formElement=e.openElements.current,e.openElements.pop())}function Da(e,t){switch(t.tagID){case q.TD:case q.TH:case q.TR:Ca(e,t);break;case q.STYLE:case q.SCRIPT:case q.TEMPLATE:di(e,t);break;case q.COL:xa(e,t);break;case q.FORM:Ea(e,t);break;case q.TABLE:wa(e,t);break;case q.TBODY:case q.TFOOT:case q.THEAD:Sa(e,t);break;case q.INPUT:Ta(e,t);break;case q.CAPTION:ya(e,t);break;case q.COLGROUP:ba(e,t);break;default:ka(e,t)}}function Oa(e,t){switch(t.tagID){case q.TABLE:e.openElements.hasInTableScope(q.TABLE)&&(e.openElements.popUntilTagNamePopped(q.TABLE),e._resetInsertionMode());break;case q.TEMPLATE:pi(e,t);break;case q.BODY:case q.CAPTION:case q.COL:case q.COLGROUP:case q.HTML:case q.TBODY:case q.TD:case q.TFOOT:case q.TH:case q.THEAD:case q.TR:break;default:ka(e,t)}}function ka(e,t){let n=e.fosterParentingEnabled;e.fosterParentingEnabled=!0,xi(e,t),e.fosterParentingEnabled=n}function Aa(e,t){e.pendingCharacterTokens.push(t)}function ja(e,t){e.pendingCharacterTokens.push(t),e.hasNonWhitespacePendingCharacterToken=!0}function Ma(e,t){let n=0;if(e.hasNonWhitespacePendingCharacterToken)for(;n<e.pendingCharacterTokens.length;n++)ka(e,e.pendingCharacterTokens[n]);else for(;n<e.pendingCharacterTokens.length;n++)e._insertCharacters(e.pendingCharacterTokens[n]);e.insertionMode=e.originalInsertionMode,e._processToken(t)}let Na=new Set([q.CAPTION,q.COL,q.COLGROUP,q.TBODY,q.TD,q.TFOOT,q.TH,q.THEAD,q.TR]);function Pa(e,t){let n=t.tagID;Na.has(n)?e.openElements.hasInTableScope(q.CAPTION)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(q.CAPTION),e.activeFormattingElements.clearToLastMarker(),e.insertionMode=X.IN_TABLE,Da(e,t)):na(e,t)}function Fa(e,t){let n=t.tagID;switch(n){case q.CAPTION:case q.TABLE:e.openElements.hasInTableScope(q.CAPTION)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(q.CAPTION),e.activeFormattingElements.clearToLastMarker(),e.insertionMode=X.IN_TABLE,n===q.TABLE&&Oa(e,t));break;case q.BODY:case q.COL:case q.COLGROUP:case q.HTML:case q.TBODY:case q.TD:case q.TFOOT:case q.TH:case q.THEAD:case q.TR:break;default:ma(e,t)}}function Ia(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.COL:e._appendElement(t,G.HTML),t.ackSelfClosing=!0;break;case q.TEMPLATE:di(e,t);break;default:Ra(e,t)}}function La(e,t){switch(t.tagID){case q.COLGROUP:e.openElements.currentTagId===q.COLGROUP&&(e.openElements.pop(),e.insertionMode=X.IN_TABLE);break;case q.TEMPLATE:pi(e,t);break;case q.COL:break;default:Ra(e,t)}}function Ra(e,t){e.openElements.currentTagId===q.COLGROUP&&(e.openElements.pop(),e.insertionMode=X.IN_TABLE,e._processToken(t))}function za(e,t){switch(t.tagID){case q.TR:e.openElements.clearBackToTableBodyContext(),e._insertElement(t,G.HTML),e.insertionMode=X.IN_ROW;break;case q.TH:case q.TD:e.openElements.clearBackToTableBodyContext(),e._insertFakeElement(K.TR,q.TR),e.insertionMode=X.IN_ROW,Va(e,t);break;case q.CAPTION:case q.COL:case q.COLGROUP:case q.TBODY:case q.TFOOT:case q.THEAD:e.openElements.hasTableBodyContextInTableScope()&&(e.openElements.clearBackToTableBodyContext(),e.openElements.pop(),e.insertionMode=X.IN_TABLE,Da(e,t));break;default:Da(e,t)}}function Ba(e,t){let n=t.tagID;switch(t.tagID){case q.TBODY:case q.TFOOT:case q.THEAD:e.openElements.hasInTableScope(n)&&(e.openElements.clearBackToTableBodyContext(),e.openElements.pop(),e.insertionMode=X.IN_TABLE);break;case q.TABLE:e.openElements.hasTableBodyContextInTableScope()&&(e.openElements.clearBackToTableBodyContext(),e.openElements.pop(),e.insertionMode=X.IN_TABLE,Oa(e,t));break;case q.BODY:case q.CAPTION:case q.COL:case q.COLGROUP:case q.HTML:case q.TD:case q.TH:case q.TR:break;default:Oa(e,t)}}function Va(e,t){switch(t.tagID){case q.TH:case q.TD:e.openElements.clearBackToTableRowContext(),e._insertElement(t,G.HTML),e.insertionMode=X.IN_CELL,e.activeFormattingElements.insertMarker();break;case q.CAPTION:case q.COL:case q.COLGROUP:case q.TBODY:case q.TFOOT:case q.THEAD:case q.TR:e.openElements.hasInTableScope(q.TR)&&(e.openElements.clearBackToTableRowContext(),e.openElements.pop(),e.insertionMode=X.IN_TABLE_BODY,za(e,t));break;default:Da(e,t)}}function Ha(e,t){switch(t.tagID){case q.TR:e.openElements.hasInTableScope(q.TR)&&(e.openElements.clearBackToTableRowContext(),e.openElements.pop(),e.insertionMode=X.IN_TABLE_BODY);break;case q.TABLE:e.openElements.hasInTableScope(q.TR)&&(e.openElements.clearBackToTableRowContext(),e.openElements.pop(),e.insertionMode=X.IN_TABLE_BODY,Ba(e,t));break;case q.TBODY:case q.TFOOT:case q.THEAD:(e.openElements.hasInTableScope(t.tagID)||e.openElements.hasInTableScope(q.TR))&&(e.openElements.clearBackToTableRowContext(),e.openElements.pop(),e.insertionMode=X.IN_TABLE_BODY,Ba(e,t));break;case q.BODY:case q.CAPTION:case q.COL:case q.COLGROUP:case q.HTML:case q.TD:case q.TH:break;default:Oa(e,t)}}function Ua(e,t){let n=t.tagID;Na.has(n)?(e.openElements.hasInTableScope(q.TD)||e.openElements.hasInTableScope(q.TH))&&(e._closeTableCell(),Va(e,t)):na(e,t)}function Wa(e,t){let n=t.tagID;switch(n){case q.TD:case q.TH:e.openElements.hasInTableScope(n)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(n),e.activeFormattingElements.clearToLastMarker(),e.insertionMode=X.IN_ROW);break;case q.TABLE:case q.TBODY:case q.TFOOT:case q.THEAD:case q.TR:e.openElements.hasInTableScope(n)&&(e._closeTableCell(),Ha(e,t));break;case q.BODY:case q.CAPTION:case q.COL:case q.COLGROUP:case q.HTML:break;default:ma(e,t)}}function Ga(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.OPTION:e.openElements.currentTagId===q.OPTION&&e.openElements.pop(),e._insertElement(t,G.HTML);break;case q.OPTGROUP:e.openElements.currentTagId===q.OPTION&&e.openElements.pop(),e.openElements.currentTagId===q.OPTGROUP&&e.openElements.pop(),e._insertElement(t,G.HTML);break;case q.HR:e.openElements.currentTagId===q.OPTION&&e.openElements.pop(),e.openElements.currentTagId===q.OPTGROUP&&e.openElements.pop(),e._appendElement(t,G.HTML),t.ackSelfClosing=!0;break;case q.INPUT:case q.KEYGEN:case q.TEXTAREA:case q.SELECT:e.openElements.hasInSelectScope(q.SELECT)&&(e.openElements.popUntilTagNamePopped(q.SELECT),e._resetInsertionMode(),t.tagID!==q.SELECT&&e._processStartTag(t));break;case q.SCRIPT:case q.TEMPLATE:di(e,t);break;default:}}function Ka(e,t){switch(t.tagID){case q.OPTGROUP:e.openElements.stackTop>0&&e.openElements.currentTagId===q.OPTION&&e.openElements.tagIDs[e.openElements.slotBelow(e.openElements.stackTop)]===q.OPTGROUP&&e.openElements.pop(),e.openElements.currentTagId===q.OPTGROUP&&e.openElements.pop();break;case q.OPTION:e.openElements.currentTagId===q.OPTION&&e.openElements.pop();break;case q.SELECT:e.openElements.hasInSelectScope(q.SELECT)&&(e.openElements.popUntilTagNamePopped(q.SELECT),e._resetInsertionMode());break;case q.TEMPLATE:pi(e,t);break;default:}}function qa(e,t){let n=t.tagID;n===q.CAPTION||n===q.TABLE||n===q.TBODY||n===q.TFOOT||n===q.THEAD||n===q.TR||n===q.TD||n===q.TH?(e.openElements.popUntilTagNamePopped(q.SELECT),e._resetInsertionMode(),e._processStartTag(t)):Ga(e,t)}function Ja(e,t){let n=t.tagID;n===q.CAPTION||n===q.TABLE||n===q.TBODY||n===q.TFOOT||n===q.THEAD||n===q.TR||n===q.TD||n===q.TH?e.openElements.hasInTableScope(n)&&(e.openElements.popUntilTagNamePopped(q.SELECT),e._resetInsertionMode(),e.onEndTag(t)):Ka(e,t)}function Ya(e,t){switch(t.tagID){case q.BASE:case q.BASEFONT:case q.BGSOUND:case q.LINK:case q.META:case q.NOFRAMES:case q.SCRIPT:case q.STYLE:case q.TEMPLATE:case q.TITLE:di(e,t);break;case q.CAPTION:case q.COLGROUP:case q.TBODY:case q.TFOOT:case q.THEAD:e.tmplInsertionModeStack[e.tmplInsertionModeStack.length-1]=X.IN_TABLE,e.insertionMode=X.IN_TABLE,Da(e,t);break;case q.COL:e.tmplInsertionModeStack[e.tmplInsertionModeStack.length-1]=X.IN_COLUMN_GROUP,e.insertionMode=X.IN_COLUMN_GROUP,Ia(e,t);break;case q.TR:e.tmplInsertionModeStack[e.tmplInsertionModeStack.length-1]=X.IN_TABLE_BODY,e.insertionMode=X.IN_TABLE_BODY,za(e,t);break;case q.TD:case q.TH:e.tmplInsertionModeStack[e.tmplInsertionModeStack.length-1]=X.IN_ROW,e.insertionMode=X.IN_ROW,Va(e,t);break;default:e.tmplInsertionModeStack[e.tmplInsertionModeStack.length-1]=X.IN_BODY,e.insertionMode=X.IN_BODY,na(e,t)}}function Xa(e,t){t.tagID===q.TEMPLATE&&pi(e,t)}function Za(e,t){if(e.openElements.tmplCount>0){do e.openElements.popUntilTagNamePopped(q.TEMPLATE),e.activeFormattingElements.clearToLastMarker(),e.tmplInsertionModeStack.pop();while(e.openElements.tmplCount>0);e._resetInsertionMode(),e.onEof(t)}else ni(e,t)}function Qa(e,t){t.tagID===q.HTML?na(e,t):eo(e,t)}function $a(e,t){if(t.tagID===q.HTML){if(e.fragmentContext||(e.insertionMode=X.AFTER_AFTER_BODY),e.options.sourceCodeLocationInfo&&e.openElements.tagIDs[0]===q.HTML){e._setEndLocation(e.openElements.items[0],t);let n=e.openElements.items[1];n&&!e.treeAdapter.getNodeSourceCodeLocation(n)?.endTag&&e._setEndLocation(n,t)}}else eo(e,t)}function eo(e,t){e.insertionMode=X.IN_BODY,xi(e,t)}function to(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.FRAMESET:e._insertElement(t,G.HTML);break;case q.FRAME:e._appendElement(t,G.HTML),t.ackSelfClosing=!0;break;case q.NOFRAMES:di(e,t);break;default:}}function no(e,t){t.tagID===q.FRAMESET&&!e.openElements.isRootHtmlElementCurrent()&&(e.openElements.pop(),!e.fragmentContext&&e.openElements.currentTagId!==q.FRAMESET&&(e.insertionMode=X.AFTER_FRAMESET))}function ro(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.NOFRAMES:di(e,t);break;default:}}function io(e,t){t.tagID===q.HTML&&(e.insertionMode=X.AFTER_AFTER_FRAMESET)}function ao(e,t){t.tagID===q.HTML?na(e,t):oo(e,t)}function oo(e,t){e.insertionMode=X.IN_BODY,xi(e,t)}function so(e,t){switch(t.tagID){case q.HTML:na(e,t);break;case q.NOFRAMES:di(e,t);break;default:}}function co(e,t){t.chars=`�`,e._insertCharacters(t)}function lo(e,t){e._insertCharacters(t),e.framesetOk=!1}function uo(e){for(;e.treeAdapter.getNamespaceURI(e.openElements.current)!==G.HTML&&e.openElements.currentTagId!==void 0&&!e._isIntegrationPoint(e.openElements.currentTagId,e.openElements.current);)e.openElements.pop()}function fo(e,t){if(Mr(t))uo(e),e._startTagOutsideForeignContent(t);else{let n=e._getAdjustedCurrentElement(),r=e.treeAdapter.getNamespaceURI(n);r===G.MATHML?Nr(t):r===G.SVG&&(Ir(t),Pr(t)),Fr(t),t.selfClosing?e._appendElement(t,r):e._insertElement(t,r),t.ackSelfClosing=!0}}function po(e,t){if(t.tagID===q.P||t.tagID===q.BR){uo(e),e._endTagOutsideForeignContent(t);return}if(e.openElements.stackTop===0)return;let{tagName:n}=t,r=Ar.get(n),i=e.fragmentContext?e.treeAdapter.getNamespaceURI(e.fragmentContext):G.HTML,a=Math.max(e.openElements.indexOfTopmostByName(G.SVG,n),e.openElements.indexOfTopmostByName(G.MATHML,n),r===void 0?-1:e.openElements.indexOfTopmostByName(G.SVG,r),i===G.HTML||i===G.SVG||i===G.MATHML?-1:e.openElements.indexOfTopmostByName(i,n));a>e.openElements.indexOfTopmostHtmlElement()?(t.tagName=e.treeAdapter.getTagName(e.openElements.items[a]),e.openElements.shortenToLength(a)):e._endTagOutsideForeignContent(t)}function mo(e){return e===34?`&quot;`:e===38?`&amp;`:e===39?`&apos;`:e===60?`&lt;`:e===62?`&gt;`:`&nbsp;`}function ho(e,t){if(e.lastIndex=0,!e.test(t))return t;let n=``,r=0;do{let i=e.lastIndex-1;r!==i&&(n+=t.substring(r,i));let a=t.charCodeAt(i);n+=mo(a),r=i+1}while(e.test(t));return n+t.substring(r)}let go=/["&<>\u{A0}]/gu;function _o(e){return ho(go,e)}let vo=/[&<>\u{A0}]/gu;function yo(e){return ho(vo,e)}let bo=new Set([K.AREA,K.BASE,K.BASEFONT,K.BGSOUND,K.BR,K.COL,K.EMBED,K.FRAME,K.HR,K.IMG,K.INPUT,K.KEYGEN,K.LINK,K.META,K.PARAM,K.SOURCE,K.TRACK,K.WBR]),xo={treeAdapter:_r,scriptingEnabled:!0};function So(e,t){let n={...xo,...t};return Co([e],n)}function Co(e,t){let{treeAdapter:n}=t,r=[],i=``,a=0;for(;;)if(a<e.length){let o=e[a++];if(n.isElementNode(o)){let s=n.getTagName(o);i+=`<${s}${wo(o,t)}>`;let c=n.getNamespaceURI(o)===G.HTML;c&&bo.has(s)||(r.push({nodes:e,index:a,endTag:`</${s}>`}),e=n.getChildNodes(c&&s===K.TEMPLATE?n.getTemplateContent(o):o)??[],a=0)}else n.isTextNode(o)?i+=To(o,t):n.isCommentNode(o)?i+=Eo(o,t):n.isDocumentTypeNode(o)&&(i+=Do(o,t))}else{let t=r.pop();if(!t)return i;i+=t.endTag,{nodes:e,index:a}=t}}function wo(e,{treeAdapter:t}){let n=``;for(let r of t.getAttrList(e)){if(n+=` `,r.namespace)switch(r.namespace){case G.XML:n+=`xml:${r.name}`;break;case G.XMLNS:r.name!==`xmlns`&&(n+=`xmlns:`),n+=r.name;break;case G.XLINK:n+=`xlink:${r.name}`;break;default:n+=`${r.prefix}:${r.name}`}else n+=r.name;n+=`="${_o(r.value)}"`}return n}function To(e,t){let{treeAdapter:n}=t,r=n.getTextNodeContent(e),i=n.getParentNode(e),a=i&&n.isElementNode(i)&&n.getTagName(i);return a&&n.getNamespaceURI(i)===G.HTML&&Wn(a,t.scriptingEnabled)?r:yo(r)}function Eo(e,{treeAdapter:t}){return`<!--${t.getCommentNodeContent(e)}-->`}function Do(e,{treeAdapter:t}){return`<!DOCTYPE ${t.getDocumentTypeNodeName(e)}>`}function Oo(e,t,n){typeof e==`string`&&(n=t,t=e,e=null);let r=Gr.getFragmentParser(e,n);return r.tokenizer.write(t,!0),r.getFragment()}let ko=new TextEncoder,Ao=`http://www.w3.org/1999/xhtml`,jo=`http://www.w3.org/2000/svg`;function Z(e,t=`invalid`){if(!e)throw Error(t)}function Mo(e){Z(typeof e==`string`&&!/[\0\p{Cs}]/u.test(e)),Z(Ct(e,gt),`too-large`)}function No(e){if(!/[\u0000-\u0020\u007f]/.test(e)){if(/^#[\w-]{1,64}$/.test(e))return e;try{let t=new URL(e);if(t.protocol===`http:`||t.protocol===`https:`||t.protocol===`mailto:`)return t.href}catch{}}}let Po=/^#?[0-9a-fA-F]{6}$/,Fo=new Set([`yellow`,`green`,`cyan`,`magenta`,`blue`,`red`,`darkBlue`,`darkCyan`,`darkGreen`,`darkMagenta`,`darkRed`,`darkYellow`,`darkGray`,`lightGray`,`black`,`white`]);function Io(e,t){return e.type===t.type?e.type===`link`&&t.type===`link`?e.href===t.href&&e.title===t.title:e.type===`color`&&t.type===`color`?e.hex===t.hex:e.type===`highlight`&&t.type===`highlight`?e.color===t.color:!0:!1}function Lo(e,t,n){if(!t)return;let r=e.at(-1);r&&`text`in r&&r.marks.length===n.length&&n.every(e=>r.marks.some(t=>Io(e,t)))?r.text+=t:e.push({text:t,marks:n})}function Ro(e){if(xt(e,[`type`])){let{type:t}=e;return Z(t===`strong`||t===`em`||t===`underline`||t===`strike`||t===`code`),{type:t}}if(xt(e,[`type`,`hex`])&&e.type===`color`)return Z(typeof e.hex==`string`&&Po.test(e.hex)),{type:`color`,hex:e.hex.startsWith(`#`)?e.hex.slice(1).toUpperCase():e.hex.toUpperCase()};if(xt(e,[`type`,`color`])&&e.type===`highlight`)return Z(typeof e.color==`string`&&(Fo.has(e.color)||Po.test(e.color))),{type:`highlight`,color:e.color};Z(xt(e,[`type`,`href`])||xt(e,[`type`,`href`,`title`])),Z(e.type===`link`),Mo(e.href);let t=No(e.href);return Z(t),Object.hasOwn(e,`title`)?(Mo(e.title),{type:`link`,href:t,title:e.title}):{type:`link`,href:t}}function zo(e){Z(e&&typeof e==`object`&&`kind`in e);let t=new Set,n=0,r=0;function i(e){Z((xt(e,[`id`,`runs`])||xt(e,[`id`,`runs`,`bg`]))&&yt(e.id)&&!t.has(e.id)&&Array.isArray(e.runs));let i;if(Object.hasOwn(e,`bg`)&&e.bg!==void 0){let t=e.bg;Z(typeof t==`string`&&Po.test(t)),i=t.startsWith(`#`)?t.slice(1).toUpperCase():t.toUpperCase()}t.add(e.id),n+=e.runs.length+1,Z(n<=5e4,`too-large`);let a=[];for(let t of e.runs)if(xt(t,[`break`])&&t.break===!0)a.push({break:!0});else{Z(xt(t,[`text`,`marks`])&&Array.isArray(t.marks)&&t.marks.length<=8),Mo(t.text);let e=Array.from(t.marks,Ro);Z(new Set(e.map(e=>e.type)).size===e.length);let n=a.length;if(Lo(a,t.text,e),r+=t.text.length,a.length>n)for(let t of e)t.type===`link`&&(r+=t.href.length+(t.title?.length??0));Z(r<=gt,`too-large`)}return i===void 0?{id:e.id,runs:a}:{id:e.id,runs:a,bg:i}}function a(...t){let n=[`kind`,...t];return Z(xt(e,n)||xt(e,[...n,`id`,`revision`,`author`,`updatedAt`])),e}let{kind:o}=e,s;switch(o){case`paragraph`:case`quote`:case`code`:s={kind:o,leaf:i(a(`leaf`).leaf)};break;case`heading`:{let{level:e,leaf:t}=a(`level`,`leaf`);Z(e===1||e===2||e===3||e===4||e===5||e===6),s={kind:o,level:e,leaf:i(t)};break}case`list`:{let{ordered:e,items:t}=a(`ordered`,`items`);Z(typeof e==`boolean`&&Array.isArray(t)&&t.length),s={kind:o,ordered:e,items:Array.from(t,i)};break}case`table`:{let{headers:e,rows:t}=a(`headers`,`rows`);Z(typeof e==`boolean`&&Array.isArray(t)&&t.length);let n=t[0]?.length;s={kind:o,headers:e,rows:Array.from(t,e=>(Z(Array.isArray(e)&&n&&e.length===n),Array.from(e,i)))};break}case`image`:{let{assetId:e,alt:t,caption:n}=a(`assetId`,`alt`,`caption`);Z(yt(e)),Mo(t),s={kind:o,assetId:e,alt:t,caption:i(n)};break}case`html`:{let{html:e}=a(`html`);Z(typeof e==`string`),vs(e),s={kind:o,html:e};break}case`hr`:a(),s={kind:o};break;case`opaque`:{let{ooxmlKind:e,summary:t}=a(`ooxmlKind`,`summary`);Z(e===`chart`||e===`math`||e===`smartart`||e===`drawing`||e===`sdt`||e===`other`),Mo(t),s={kind:o,ooxmlKind:e,summary:t};break}case`slide`:{let t=new Set([`kind`,`slideId`,`index`,`layout`,`bg`,`notes`,`ratio`,`boxes`,`id`,`revision`,`author`,`updatedAt`]);for(let n of Object.keys(e))Z(t.has(n));let{slideId:n,index:r,layout:i,bg:a,notes:o,ratio:c,boxes:l}=e;Z(yt(n)&&bt(r));let u;i!==void 0&&(Z(typeof i==`string`&&Ct(i,128)),u=i);let d;a!==void 0&&(Z(typeof a==`string`&&Po.test(a)),d=a.startsWith(`#`)?a.slice(1).toUpperCase():a.toUpperCase());let f;o!==void 0&&(Z(typeof o==`string`&&Ct(o,8192)&&!/[\0\p{Cs}]/u.test(o)),f=o);let p;c!==void 0&&(Z(typeof c==`number`&&Number.isFinite(c)&&c>=.5&&c<=4),p=c);let m;if(l!==void 0){Z(Array.isArray(l)&&l.length<=120);let e=new Set([`id`,`x`,`y`,`w`,`h`,`fill`,`border`,`rounded`,`valign`,`blockIds`,`paraMeta`]),t=new Set([`align`,`bullet`,`fontPt`]);m=l.map(n=>{Z(typeof n==`object`&&!!n&&!Array.isArray(n));let r=n;for(let t of Object.keys(r))Z(e.has(t));Z(yt(r.id)),Z(typeof r.x==`number`&&Number.isFinite(r.x)&&r.x>=-50&&r.x<=150),Z(typeof r.y==`number`&&Number.isFinite(r.y)&&r.y>=-50&&r.y<=150),Z(typeof r.w==`number`&&Number.isFinite(r.w)&&r.w>=0&&r.w<=150),Z(typeof r.h==`number`&&Number.isFinite(r.h)&&r.h>=0&&r.h<=150),Z(Array.isArray(r.blockIds)&&r.blockIds.length<=200&&r.blockIds.every(yt));let i={id:r.id,x:r.x,y:r.y,w:r.w,h:r.h,blockIds:[...r.blockIds]};return r.fill!==void 0&&(Z(typeof r.fill==`string`&&Po.test(r.fill)),i.fill=r.fill.startsWith(`#`)?r.fill.slice(1).toUpperCase():r.fill.toUpperCase()),r.border!==void 0&&(Z(typeof r.border==`string`&&Po.test(r.border)),i.border=r.border.startsWith(`#`)?r.border.slice(1).toUpperCase():r.border.toUpperCase()),r.rounded!==void 0&&(Z(typeof r.rounded==`boolean`),i.rounded=r.rounded),r.valign!==void 0&&(Z(r.valign===`t`||r.valign===`ctr`||r.valign===`b`),i.valign=r.valign),r.paraMeta!==void 0&&(Z(Array.isArray(r.paraMeta)&&r.paraMeta.length<=200),i.paraMeta=r.paraMeta.map(e=>{Z(typeof e==`object`&&!!e&&!Array.isArray(e));let n=e;for(let e of Object.keys(n))Z(t.has(e));let r={};return n.align!==void 0&&(Z(n.align===`l`||n.align===`ctr`||n.align===`r`||n.align===`just`),r.align=n.align),n.bullet!==void 0&&(Z(typeof n.bullet==`boolean`),r.bullet=n.bullet),n.fontPt!==void 0&&(Z(typeof n.fontPt==`number`&&Number.isFinite(n.fontPt)&&n.fontPt>=4&&n.fontPt<=240),r.fontPt=n.fontPt),r})),i})}s={kind:`slide`,slideId:n,index:r,...u===void 0?{}:{layout:u},...d===void 0?{}:{bg:d},...f===void 0?{}:{notes:f},...p===void 0?{}:{ratio:p},...m===void 0?{}:{boxes:m}};break}default:throw Error(`invalid`)}return Z(Ct(Ko(s),gt),`too-large`),s}function Q(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`)}function Bo(e){return e.replaceAll(`&lt;`,`<`).replaceAll(`&gt;`,`>`).replaceAll(`&quot;`,`"`).replaceAll(`&nbsp;`,`\xA0`).replaceAll(`&amp;`,`&`)}let Vo={strong:`strong`,em:`em`,underline:`u`,strike:`s`,code:`code`};function Ho(e){return e.runs.map(e=>`break`in e?`<br>`:e.marks.reduceRight((e,t)=>{if(t.type===`link`){let n=t.title===void 0?``:` title="${Q(t.title)}"`;return`<a href="${Q(t.href)}"${n} rel="noopener noreferrer">${e}</a>`}return t.type===`color`?`<span style="color:#${Q(t.hex)}">${e}</span>`:t.type===`highlight`?`<mark style="background:${Q(Po.test(t.color)?t.color.startsWith(`#`)?t.color:`#${t.color}`:t.color)};padding:0 2px;border-radius:3px">${e}</mark>`:`<${Vo[t.type]}>${e}</${Vo[t.type]}>`},Q(e.text))).join(``)}function Uo(e){let t=new Set;for(let n of e)if(n.kind===`image`)t.add(n.assetId);else if(n.kind===`html`)for(let e of n.html.matchAll(/\bsrc="asset:([a-f0-9]{64})"/gi))e[1]&&t.add(e[1].toLowerCase());return[...t]}function Wo(e,t,n){return t?e.replace(/<img\b([^>]*?)\bsrc="asset:([a-f0-9]{64})"([^>]*)>/gi,(e,r,i,a)=>{let o=t(i.toLowerCase());if(!o||!/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(o))return e;let s=n&&!/\bdata-asset=/.test(r+a)?` data-asset="${Q(i.toLowerCase())}"`:``;return`<img${r}src="${Q(o)}"${s}${a}>`}):e}function Go(e,t){return`<figure><img src="${Q(t)}" alt="${Q(e.alt)}"><figcaption>${Ho(e.caption)}</figcaption></figure>`}function Ko(e){return e.kind===`image`?Go(e,``):Jo(e)}function qo(e){return e.bg?` style="background:#${Q(e.bg)}"`:``}function Jo(e,t){switch(e.kind){case`hr`:return`<hr>`;case`html`:return e.html;case`paragraph`:return`<p${qo(e.leaf)}>${Ho(e.leaf)}</p>`;case`heading`:return`<h${e.level}${qo(e.leaf)}>${Ho(e.leaf)}</h${e.level}>`;case`quote`:return`<blockquote${qo(e.leaf)}>${Ho(e.leaf)}</blockquote>`;case`code`:return`<pre><code>${Ho(e.leaf)}</code></pre>`;case`list`:{let t=e.ordered?`ol`:`ul`;return`<${t}>${e.items.map(e=>`<li${qo(e)}>${Ho(e)}</li>`).join(``)}</${t}>`}case`table`:return`<table>`+e.rows.map((t,n)=>{let r=e.headers&&!n?`th`:`td`;return`<tr>${t.map(e=>`<${r}${qo(e)}>${Ho(e)}</${r}>`).join(``)}</tr>`}).join(``)+`</table>`;case`image`:{let n=t?.(e.assetId);return!n||!/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(n)?`<p>${Ho(e.caption)||Q(e.alt)}</p>`:Go(e,n)}case`opaque`:{let t={chart:`原生图表 (Chart)`,math:`数学公式 (OMML)`,smartart:`SmartArt 图形`,drawing:`浮动图形`,sdt:`内容控件`,other:`原生 OOXML 对象`}[e.ooxmlKind]??`原生 OOXML 对象`;return`<div class="doc-opaque" data-ooxml-kind="${Q(e.ooxmlKind)}"><span class="doc-opaque-tag">${Q(t)}</span><span class="doc-opaque-summary">${Q(e.summary||`只读保护 · 导出 .docx 原样保留`)}</span></div>`}case`slide`:{let t=e.layout?`<span class="doc-slide-layout">${Q(e.layout)}</span>`:``,n=e.bg?`<span class="doc-slide-swatch" style="background:#${Q(e.bg)}" title="背景 #${Q(e.bg)}"></span>`:``,r=e.notes?`<details class="doc-slide-notes"><summary>演讲者备注</summary><p>${Q(e.notes)}</p></details>`:``;return`<div class="doc-slide-header" data-slide-id="${Q(e.slideId)}" data-slide-index="${e.index}"><div class="doc-slide-bar"><span class="doc-slide-num">Slide ${e.index}</span>${t}${n}</div>${r}</div>`}}}function Yo(e,t){return Jo(zo(e),t)}let Xo=`
:root{
  color-scheme:light;
  --theme-a:#2563eb;--theme-b:#7c3aed;
  --doc-canvas:#f3f5fb;--doc-paper:#ffffff;
  --doc-ink:#141a26;--doc-ink-soft:#44506a;--doc-ink-faint:#66728a;
  --doc-line:#e3e8f1;--doc-wash:#f7f9fc;
  --doc-accent:var(--theme-a);--doc-accent-2:var(--theme-b);
  --doc-accent-soft:color-mix(in srgb,var(--doc-accent) 9%,transparent);
  --doc-heading-font:inherit;
  --doc-shadow:0 1px 2px rgba(15,23,42,.04),0 24px 60px -28px rgba(15,23,42,.22);
}
:root[data-doc-theme="dark"]{
  color-scheme:dark;
  --doc-canvas:#0b0e15;--doc-paper:#141924;
  --doc-ink:#e6e9ef;--doc-ink-soft:#a3adbd;--doc-ink-faint:#768195;
  --doc-line:#252c3a;--doc-wash:#1a2030;
  --doc-accent:color-mix(in srgb,var(--theme-a) 66%,#fff);--doc-accent-2:color-mix(in srgb,var(--theme-b) 66%,#fff);
  --doc-accent-soft:color-mix(in srgb,var(--doc-accent) 13%,transparent);
  --doc-shadow:0 1px 2px rgba(0,0,0,.35),0 26px 60px -26px rgba(0,0,0,.7);
}
@media (prefers-color-scheme:dark){
  :root:not([data-doc-theme]){
    color-scheme:dark;
    --doc-canvas:#0b0e15;--doc-paper:#141924;
    --doc-ink:#e6e9ef;--doc-ink-soft:#a3adbd;--doc-ink-faint:#768195;
    --doc-line:#252c3a;--doc-wash:#1a2030;
    --doc-accent:color-mix(in srgb,var(--theme-a) 66%,#fff);--doc-accent-2:color-mix(in srgb,var(--theme-b) 66%,#fff);
    --doc-accent-soft:color-mix(in srgb,var(--doc-accent) 13%,transparent);
    --doc-shadow:0 1px 2px rgba(0,0,0,.35),0 26px 60px -26px rgba(0,0,0,.7);
  }
}
${st()}
*{box-sizing:border-box}
html{background:var(--doc-canvas);scroll-behavior:smooth}
body{
  margin:0;min-height:100vh;color:var(--doc-ink);overflow-wrap:anywhere;
  background:
    radial-gradient(60% 420px at 12% -80px,color-mix(in srgb,var(--doc-accent) 14%,transparent),transparent 72%),
    radial-gradient(55% 380px at 92% -40px,color-mix(in srgb,var(--doc-accent-2) 12%,transparent),transparent 72%),
    var(--doc-canvas);
  font:16px/1.85 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif;
  -webkit-font-smoothing:antialiased;
}
.doc-shell{
  max-width:1160px;margin:0 auto;
  padding:clamp(16px,3.6vw,48px) clamp(12px,3vw,32px) 72px;
}
.doc-toc{display:none}
.doc-sheet{
  position:relative;max-width:min(920px,100%);width:100%;margin:0 auto;
  background:linear-gradient(90deg,var(--doc-accent),var(--doc-accent-2)) top/100% 4px no-repeat,var(--doc-paper);
  border:1px solid var(--doc-line);border-radius:20px;
  padding:clamp(26px,5vw,56px) clamp(20px,5.6vw,62px);
  box-shadow:var(--doc-shadow);
}
.doc-meta{
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;
  padding-bottom:14px;margin-bottom:26px;border-bottom:1px dashed var(--doc-line);
  font-size:12.5px;color:var(--doc-ink-faint);
}
.doc-badge{
  display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;
  background:linear-gradient(135deg,color-mix(in srgb,var(--doc-accent) 14%,transparent),color-mix(in srgb,var(--doc-accent-2) 12%,transparent));
  color:var(--doc-accent);
  font:650 10.5px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;
}
.doc-badge::before{content:"";width:6px;height:6px;border-radius:50%;background:linear-gradient(135deg,var(--doc-accent),var(--doc-accent-2))}
.doc-toc-inline{
  margin:0 0 26px;padding:10px 14px;border:1px solid var(--doc-line);border-radius:12px;
  background:var(--doc-wash);font-size:13.5px;
}
.doc-toc-inline summary{cursor:pointer;font-weight:650;color:var(--doc-ink-soft);user-select:none}
.doc-toc-links{display:flex;flex-direction:column;gap:4px;margin-top:10px;padding-top:8px;border-top:1px solid var(--doc-line)}
.doc-toc a,.doc-toc-links a{
  display:block;padding:5px 10px;border-radius:8px;border-bottom:0;border-left:2px solid transparent;
  color:var(--doc-ink-soft);text-decoration:none;font-size:13px;line-height:1.45;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.doc-toc a:hover,.doc-toc-links a:hover{color:var(--doc-accent);background:var(--doc-accent-soft);border-left-color:var(--doc-accent)}
.doc-toc a[data-lv="2"],.doc-toc-links a[data-lv="2"]{padding-left:16px}
.doc-toc a[data-lv="3"],.doc-toc-links a[data-lv="3"]{padding-left:28px;font-size:12.5px;color:var(--doc-ink-faint)}
@media (min-width:1100px){
  .doc-shell[data-toc="true"]{
    display:grid;grid-template-columns:232px minmax(0,1fr);
    gap:clamp(22px,3vw,42px);align-items:start;
  }
  .doc-toc{
    display:flex;flex-direction:column;gap:2px;position:sticky;top:28px;
    max-height:calc(100vh - 56px);overflow-y:auto;padding:14px 10px;
    border-radius:16px;background:color-mix(in srgb,var(--doc-paper) 78%,transparent);
    border:1px solid var(--doc-line);backdrop-filter:blur(10px);
    box-shadow:0 12px 30px -24px rgba(15,23,42,.3);
  }
  .doc-toc-label{
    padding:0 10px 8px;margin-bottom:4px;border-bottom:1px solid var(--doc-line);
    font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--doc-accent);
  }
  .doc-toc-inline{display:none}
  .doc-shell[data-toc="true"] .doc-sheet{margin:0}
}
.doc-content{min-width:0;overflow-wrap:break-word;overflow-x:auto}
.doc-opaque{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0;padding:12px 14px;border:1px dashed #9cb7d4;border-radius:10px;background:#f5f8fb;color:#3a526b;font-size:13px;user-select:none}
.doc-opaque-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:#e8f1fb;color:#185abd;font-size:11.5px;font-weight:650}
.doc-opaque-summary{flex:1;min-width:140px}
:root[data-doc-format="markdown"] .doc-badge{background:#ecfdf5;color:#047857}
:root[data-doc-format="markdown"] .doc-badge::before{background:#047857}
:root[data-doc-format="docx"] .doc-sheet{max-width:794px;border-radius:6px;background:linear-gradient(90deg,#185abd,#2b7cd3) top/100% 4px no-repeat,var(--doc-paper)}
:root[data-doc-format="docx"] .doc-badge{background:#e8f1fb;color:#185abd}
:root[data-doc-format="docx"] .doc-badge::before{background:#185abd}
:root[data-doc-format="pptx"] .doc-shell{max-width:1280px}
:root[data-doc-format="pptx"] .doc-sheet{max-width:1020px;border:0;border-radius:0;padding:0;background:transparent;box-shadow:none}
:root[data-doc-format="pptx"] .doc-meta{margin:0 0 18px;padding:10px 16px;border:1px solid var(--doc-line);border-radius:12px;background:var(--doc-paper);box-shadow:0 1px 2px rgba(15,23,42,.04)}
:root[data-doc-format="pptx"] .doc-badge{background:#fbece8;color:#d24726}
:root[data-doc-format="pptx"] .doc-badge::before{background:#d24726}
:root[data-doc-format="pptx"] .doc-content{display:flex;flex-direction:column;gap:28px;overflow:visible}
.doc-slide-card{display:flex;flex-direction:column;gap:8px;content-visibility:auto;contain-intrinsic-size:auto 540px}
.doc-slide-header{margin:0;padding:2px 4px;border:0;background:transparent;user-select:none}
.doc-slide-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.doc-slide-num{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;background:#fbece8;border:1px solid #f0d6cf;font:700 11.5px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d24726;letter-spacing:.04em}
.doc-slide-layout{padding:2px 9px;border-radius:999px;background:var(--doc-paper);border:1px solid var(--doc-line);color:var(--doc-ink-soft);font-size:11.5px;font-weight:600}
.doc-slide-swatch{width:14px;height:14px;border-radius:4px;border:1px solid rgba(15,23,42,.18);display:inline-block}
.doc-slide-stage{position:relative;width:100%;aspect-ratio:var(--slide-ratio,16/9);container-type:inline-size;background:var(--slide-bg,#ffffff);border-radius:10px;border:1px solid rgba(15,23,42,.12);box-shadow:0 2px 6px rgba(15,23,42,.08),0 20px 44px -22px rgba(15,23,42,.32);overflow:hidden;color:var(--slide-ink,#1f2933)}
.doc-slide-stage[data-tone="light"],.doc-slide-box[data-tone="light"]{--slide-ink:#1f2933;--slide-ink-soft:#52606d;--slide-border:#d9e2ec;--slide-accent:#d24726;color:#1f2933}
.doc-slide-stage[data-tone="dark"],.doc-slide-box[data-tone="dark"]{--slide-ink:#f8fafc;--slide-ink-soft:#cbd5e1;--slide-border:#334155;--slide-accent:#38bdf8;color:#f8fafc}
.doc-slide-box{position:absolute;display:flex;flex-direction:column;box-sizing:border-box;padding:.2cqw .45cqw;gap:.18cqw;max-width:100%;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin}
.doc-slide-box.doc-slide-box-card{padding:1.2cqw 1.5cqw}
.doc-slide-box.doc-slide-box-round{border-radius:1.1cqw}
.doc-slide-box.doc-slide-deco{padding:0;pointer-events:none;overflow:hidden}
.doc-slide-box.doc-slide-box-media{padding:0;overflow:hidden}
.doc-slide-box.doc-slide-box-table{padding:0;overflow:auto}
.doc-slide-box.doc-slide-box-table>table{height:100%}
.doc-slide-box.doc-slide-box-media>figure{margin:0;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.doc-slide-box.doc-slide-box-media>figure img{width:100%;height:100%;min-width:0;min-height:0;max-width:100%;max-height:100%;object-fit:contain;margin:0;border:0;border-radius:.6cqw;box-shadow:none}
.doc-slide-box.doc-slide-box-media>figure figcaption:empty{display:none}
.doc-slide-stage h1,.doc-slide-stage h2,.doc-slide-stage h3,.doc-slide-stage h4,.doc-slide-stage h5,.doc-slide-stage h6,.doc-slide-stage p,.doc-slide-stage blockquote,.doc-slide-stage pre{margin:0;color:inherit;line-height:1.22}
.doc-slide-stage h1,.doc-slide-stage h2{font-weight:700;line-height:1.18;letter-spacing:-.015em}
.doc-slide-stage h1::after,.doc-slide-stage h2::before{content:none;display:none}
.doc-slide-box>h1,.doc-slide-box>h2,.doc-slide-box>h3,.doc-slide-box>h4,.doc-slide-box>h5,.doc-slide-box>h6,.doc-slide-box>p,.doc-slide-box>blockquote,.doc-slide-box>pre{font-size:clamp(6px,calc(var(--pt,16)*0.10417cqw),calc(var(--pt,16)*1.333px))}
.doc-slide-stage [data-bullet="true"]{padding-left:1.3em;position:relative}
.doc-slide-stage [data-bullet="true"]::before{content:"•";position:absolute;left:.35em;color:var(--slide-accent);font-weight:700}
.doc-slide-stage table{width:100%;margin:0;border-collapse:collapse;border-spacing:0;border-radius:.55cqw;overflow:hidden;font-size:clamp(9px,1.25cqw,15px);line-height:1.4;border:1px solid var(--slide-border);box-shadow:none}
.doc-slide-stage th,.doc-slide-stage td{padding:.6cqw .95cqw;border-bottom:1px solid var(--slide-border);color:inherit;vertical-align:middle}
.doc-slide-stage tr:last-child td{border-bottom:0}
.doc-slide-stage[data-tone="dark"] th:not([style*="background"]){background:#1e3a5f;color:#f8fafc}
.doc-slide-stage[data-tone="dark"] tr:hover td{background:rgba(255,255,255,.04)}
.doc-slide-stage .doc-opaque{margin:0;padding:1cqw 1.3cqw;font-size:clamp(10px,1.3cqw,14px);height:100%;align-content:center}
.doc-slide-flow{position:relative;z-index:1;width:100%;height:100%;padding:6% 6.5%;display:flex;flex-direction:column;gap:1.4cqw;overflow:auto}
.doc-slide-flow[data-slide-cover="true"]{justify-content:center}
.doc-slide-flow>h1{font-size:clamp(18px,3.6cqw,44px)}
.doc-slide-flow>h2{font-size:clamp(14px,2.3cqw,28px);color:var(--slide-ink-soft)}
.doc-slide-flow>p{font-size:clamp(11px,1.6cqw,19px)}
.doc-slide-notes{margin:0;padding:7px 12px;border-radius:8px;background:var(--doc-paper);border:1px solid var(--doc-line);font-size:12.5px;color:var(--doc-ink-soft)}
.doc-slide-notes>summary{cursor:pointer;font-weight:600;color:var(--doc-ink-soft);user-select:none}
.doc-slide-notes>p{margin:6px 0 0;white-space:pre-wrap}
.doc-content>*{max-width:100%}
:root:not([data-doc-format="pptx"]) .doc-content>*{content-visibility:auto;contain-intrinsic-size:auto 80px}
.doc-content>:first-child{margin-top:0}
.doc-anchor{display:block;height:0;scroll-margin-top:24px}
.doc-doc-title{margin-top:0}
:where(p){margin:0 0 1.1em}
:where(h1,h2,h3,h4,h5,h6){
  color:var(--doc-ink);font-weight:700;line-height:1.34;letter-spacing:-.016em;
  margin:2em 0 .7em;scroll-margin-top:24px;font-family:var(--doc-heading-font);
}
:where(h1){font-size:clamp(1.8rem,3.4vw,2.35rem);margin-top:0;letter-spacing:-.026em;line-height:1.22}
:where(.doc-content>h1:not([class]):not([style]):not(:has(.num)))::after{
  content:"";display:block;width:56px;height:4px;margin-top:.45em;border-radius:4px;
  background:linear-gradient(90deg,var(--doc-accent),var(--doc-accent-2));
}
:where(h2){font-size:1.42rem;margin-top:2.4em}
:where(.doc-content>h2:not([class]):not([style]):not(:has(.num))){padding-left:.75em;position:relative}
:where(.doc-content>h2:not([class]):not([style]):not(:has(.num)))::before{
  content:"";position:absolute;left:0;top:.2em;bottom:.2em;width:5px;border-radius:5px;
  background:linear-gradient(180deg,var(--doc-accent),var(--doc-accent-2));
}
:where(h3){font-size:1.16rem;margin-top:1.8em;color:color-mix(in srgb,var(--doc-accent) 30%,var(--doc-ink))}
:where(h4){font-size:1.02rem}
:where(h5,h6){font-size:.95rem;color:var(--doc-ink-soft)}
:where(ul,ol){margin:0 0 1.15em;padding-left:1.5em}
:where(li){margin:.4em 0}
:where(ul>li)::marker{color:var(--doc-accent)}
:where(ol>li)::marker{color:var(--doc-accent);font-weight:700;font-variant-numeric:tabular-nums}
:where(blockquote){
  position:relative;margin:1.6em 0;padding:1em 1.3em 1em 1.4em;
  border-left:4px solid var(--doc-accent);border-radius:0 14px 14px 0;
  background:linear-gradient(135deg,var(--doc-accent-soft),color-mix(in srgb,var(--doc-accent-2) 5%,transparent));
  color:var(--doc-ink-soft);
}
:where(blockquote)>:last-child{margin-bottom:0}
:where(a){color:var(--doc-accent);text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--doc-accent) 35%,transparent)}
:where(a):hover{border-bottom-color:var(--doc-accent)}
:where(strong){font-weight:700}
:where(mark){
  color:inherit;padding:.02em .22em;border-radius:4px;
  background:linear-gradient(180deg,transparent 40%,color-mix(in srgb,var(--doc-accent-2) 26%,transparent) 40%);
}
:where(code){
  padding:.14em .42em;border-radius:6px;color:color-mix(in srgb,var(--doc-accent) 70%,var(--doc-ink));
  background:var(--doc-accent-soft);border:1px solid color-mix(in srgb,var(--doc-accent) 16%,transparent);
  font:.86em/1.55 ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;overflow-wrap:anywhere;
}
:where(pre){
  position:relative;margin:1.5em 0;padding:1.1rem 1.25rem;max-width:100%;overflow-x:auto;border-radius:14px;
  color:#e2e8f0;background:#0f172a;border:1px solid #1e293b;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.04),0 14px 30px -22px rgba(15,23,42,.6);
  font:13.5px/1.7 ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;
  white-space:pre-wrap;word-break:break-word;
}
:where(pre code){padding:0;background:none;border:0;font:inherit;color:inherit}
:where(kbd){
  display:inline-block;padding:.05em .45em;border-radius:6px;border:1px solid var(--doc-line);border-bottom-width:2px;
  background:var(--doc-wash);font:.82em/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
:where(table){
  width:100%;max-width:100%;margin:1.6em 0;border-collapse:separate;border-spacing:0;font-size:.93em;
  border:1px solid var(--doc-line);border-radius:14px;overflow:hidden;
  box-shadow:0 1px 2px rgba(15,23,42,.03),0 10px 24px -20px rgba(15,23,42,.25);
}
:where(caption){caption-side:top;padding:0 0 .6em;text-align:left;font-weight:650;color:var(--doc-ink-soft)}
:where(th,td){padding:.72em 1em;text-align:left;vertical-align:top;border-bottom:1px solid var(--doc-line)}
:where(th+th,td+td){border-left:1px solid color-mix(in srgb,var(--doc-line) 65%,transparent)}
:where(tr:last-child td){border-bottom:0}
:where(th){
  background:linear-gradient(180deg,color-mix(in srgb,var(--doc-accent) 11%,var(--doc-paper)),color-mix(in srgb,var(--doc-accent) 6%,var(--doc-paper)));
  font-weight:680;font-size:.9em;color:color-mix(in srgb,var(--doc-accent) 55%,var(--doc-ink));
}
:where(tr:hover td){background:color-mix(in srgb,var(--doc-accent) 3.5%,transparent)}
tr[style*="background"]>td:not([style*="background"]),tr[style*="background"]>th:not([style*="background"]){background:transparent}
:where(img){display:block;max-width:100%;height:auto;margin:1.8em auto;border-radius:14px;border:1px solid var(--doc-line);
  box-shadow:0 18px 36px -26px rgba(15,23,42,.45)}
:where(svg){max-width:100%;height:auto}
:where(figure){margin:2em 0;text-align:center}
:where(figure img){margin:0 auto}
:where(figcaption){margin-top:.7em;font-size:.86em;line-height:1.6;color:var(--doc-ink-faint)}
:where(details:not(.doc-toc-inline)){
  margin:1.25em 0;padding:.8em 1.1em;border:1px solid var(--doc-line);border-radius:12px;background:var(--doc-wash);
}
:where(details:not(.doc-toc-inline)[open]){background:var(--doc-paper);box-shadow:0 10px 24px -20px rgba(15,23,42,.3)}
:where(details:not(.doc-toc-inline)>summary){cursor:pointer;font-weight:650;color:var(--doc-ink)}
:where(details:not(.doc-toc-inline)>summary)::marker{color:var(--doc-accent)}
:where(dl){margin:0 0 1.15em}
:where(dt){font-weight:650}
:where(dd){margin:0 0 .6em 1.2em;color:var(--doc-ink-soft)}
:where(hr){
  margin:2.6em auto;height:1px;border:0;overflow:visible;text-align:center;
  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--doc-accent) 35%,var(--doc-line)) 20%,color-mix(in srgb,var(--doc-accent-2) 35%,var(--doc-line)) 80%,transparent);
}
:where(.doc-content>hr:not([class]):not([style]))::after{
  content:"";display:inline-block;position:relative;top:-5px;width:9px;height:9px;transform:rotate(45deg);
  background:linear-gradient(135deg,var(--doc-accent),var(--doc-accent-2));box-shadow:0 0 0 5px var(--doc-paper);
}
:where(progress,meter,input,select,textarea,button){accent-color:var(--doc-accent)}
:where(sub,sup){font-size:.75em;line-height:0}
::selection{background:color-mix(in srgb,var(--doc-accent) 22%,transparent)}
`,Zo=`
@media (max-width:560px){
  .doc-shell{padding:10px 8px 40px}
  .doc-sheet{padding:22px 16px;border-radius:14px}
  body{font-size:15.5px}
  h1{font-size:1.6rem}
  h2{font-size:1.26rem}
  pre{font-size:12.5px;padding:.85rem .95rem}
  th,td{padding:.5em .65em}
  .hero{border-radius:16px}
}
@media print{
  body{background:#fff}
  .doc-shell{max-width:none;padding:0}
  .doc-toc,.doc-toc-inline,.doc-meta{display:none!important}
  .doc-sheet{max-width:none;border:0;border-radius:0;padding:0;box-shadow:none}
  .doc-sheet::before{display:none}
  a{color:inherit;border-bottom:0}
  h2{break-after:avoid}
  pre,blockquote,figure,table,.card,.callout,.stat,.hero{break-inside:avoid}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
`,Qo=`${Xo}${Zo}`,$o=`${Xo}${dt()}${Zo}`;function es(e,t){let n=e.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/,`<$1 data-block="${Q(t.id)}"`);switch(t.kind){case`paragraph`:case`heading`:case`quote`:case`code`:return n.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/,`<$1 data-leaf="${Q(t.leaf.id)}"`);case`list`:{let e=0;return n.replace(/<li(\b[^>]*)>/g,(n,r)=>{let i=t.items[e++];return i?`<li data-leaf="${Q(i.id)}"${r}>`:n})}case`table`:{let e=t.rows.flat(),r=0;return n.replace(/<(th|td)(\b[^>]*)>/g,(t,n,i)=>{let a=e[r++];return a?`<${n} data-leaf="${Q(a.id)}"${i}>`:t})}case`image`:return n.replace(/<img /,`<img data-asset="${Q(t.assetId)}" `).replace(/<figcaption>/,`<figcaption data-leaf="${Q(t.caption.id)}">`);case`html`:return n.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/,`<$1 data-html=""`);case`hr`:return n;case`opaque`:return n.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/,`<$1 data-opaque="true"`);case`slide`:return n.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/,`<$1 data-slide="true"`)}}function ts(e){let t=e.startsWith(`#`)?e.slice(1):e;if(!/^[0-9a-fA-F]{6}$/.test(t))return 1;let n=Number.parseInt(t.slice(0,2),16),r=Number.parseInt(t.slice(2,4),16),i=Number.parseInt(t.slice(4,6),16);return(.299*n+.587*r+.114*i)/255}let ns={l:`left`,ctr:`center`,r:`right`,just:`justify`};function rs(e,t){if(!t)return e;let n=[];t.fontPt!==void 0&&n.push(`--pt:${t.fontPt}`),t.align!==void 0&&n.push(`text-align:${ns[t.align]}`);let r=/^<([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/.exec(e);if(!r)return e;let i=r[1],a=r[2]??``;if(t.bullet&&!/\bdata-bullet=/.test(a)&&(a+=` data-bullet="true"`),n.length>0){let e=n.join(`;`);/\bstyle="([^"]*)"/.test(a)?a=a.replace(/\bstyle="([^"]*)"/,(t,n)=>`style="${n}${n.trim().length>0&&!n.trim().endsWith(`;`)?`;`:``}${e}"`):a+=` style="${e}"`}return`<${i}${a}>${e.slice(r[0].length)}`}function is(e,t,n,r){Z(e.blocks.length<=2e3,`too-large`);let i=r?.annotate===!0,a=r?.trusted===!0,o=0,s=0,c=0,l=[],u=[],d=e.blocks.map((t,r)=>{let d=a?t:zo(t);if(d.kind===`html`&&/^<style[\s>]/i.test(d.html))return u.push(d.html),a||(o+=ko.encode(Ko(d)).length,Z(o<=ht,`too-large`),s+=ko.encode(d.html).length,Z(s<=48*1024*1024,`too-large`)),{block:t,body:d,output:``,tocId:void 0,skip:!0};let f=d.kind===`image`&&a?``:Ko(d);a||(o+=ko.encode(f).length,Z(o<=ht,`too-large`));let p=d.kind===`image`?Jo(d,n):d.kind===`html`?Wo(f,n,i):f;i&&(p=es(p,t));let m=d.kind===`html`?Fs(d.html):_t(d).map(vt).join(` `);c+=m.replace(/\s+/g,``).length;let h;if(d.kind===`slide`){h=`sec-${l.length+1}`;let t=e.blocks[r+1],n=t&&t.kind===`heading`?vt(t.leaf).trim():``,i=n?`Slide ${d.index} · ${n.slice(0,24)}`:`Slide ${d.index}`;l.push({id:h,level:1,text:i}),e.format!==`pptx`&&(p=`<span id="${h}" class="doc-anchor"></span>${p}`)}else if(d.kind===`heading`&&e.format!==`pptx`&&(d.level===1||d.level===2||d.level===3)){let e=vt(d.leaf).trim();e.length>0&&(h=`sec-${l.length+1}`,l.push({id:h,level:d.level,text:e}),p=`<span id="${h}" class="doc-anchor"></span>${p}`)}else if(d.kind===`html`){let e=/^<h([123])[\s>]/.exec(d.html),t=e?Bo(d.html.replace(/<[^>]+>/g,``)).trim():``;e&&t.length>0&&(h=`sec-${l.length+1}`,l.push({id:h,level:Number(e[1]),text:t}),p=`<span id="${h}" class="doc-anchor"></span>${p}`)}return a||(s+=ko.encode(p).length,Z(s<=48*1024*1024,`too-large`)),{block:t,body:d,output:p,tocId:h,skip:!1}}),f=e.format===`pptx`?e.blocks.filter(e=>e.kind===`slide`).length:0,p;if(e.format===`pptx`){let e=[];for(let t of d)t.skip||(t.body.kind===`slide`?e.push({header:{block:t.block,body:t.body,tocId:t.tocId},items:[]}):(e.length===0&&e.push({items:[]}),e.at(-1).items.push({block:t.block,body:t.body,output:t.output})));let t=e=>String(e).padStart(2,`0`),n=t(Math.max(1,f||e.length));p=e.map((e,r)=>{let a=e.header?.body,o=e.header?.block.id??`sld-auto-${r+1}`,s=a?.slideId??String(256+r),c=a?.index??r+1,l=a?.bg??`FFFFFF`,u=ts(l)<.5?`dark`:`light`,d=a?.ratio??1.7778,f=a?.layout?`<span class="doc-slide-layout">${Q(a.layout)}</span>`:``,p=a?.bg?`<span class="doc-slide-swatch" style="background:#${Q(a.bg)}" title="背景 #${Q(a.bg)}"></span>`:``,m=i&&e.header?` data-block="${Q(o)}" data-slide="true"`:``,h=e.header?.tocId?`<span id="${e.header.tocId}" class="doc-anchor"></span>`:``,g=new Map(e.items.map(e=>[e.block.id,e])),_=new Set,v=(a?.boxes??[]).map(e=>{let t=e.blockIds.length===0,n=e.blockIds.length===1?g.get(e.blockIds[0]):void 0,r=n?.body.kind===`image`,i=n?.body.kind===`table`,a=[`doc-slide-box`];t&&a.push(`doc-slide-deco`),(e.fill||e.border)&&a.push(`doc-slide-box-card`),e.rounded&&a.push(`doc-slide-box-round`),r&&a.push(`doc-slide-box-media`),i&&a.push(`doc-slide-box-table`);let o=e.x>=0&&e.x<100?Math.min(e.w,Math.round((100-e.x)*100)/100):e.w,s=e.y>=0&&e.y<100?Math.round((100-e.y)*100)/100:void 0,c=s===void 0?e.h:Math.min(e.h,s),l=[`left:${e.x}%`,`top:${e.y}%`,`width:${o}%`,t||r||i?`height:${c}%`:`min-height:${c}%`];!t&&!r&&s!==void 0&&l.push(`max-height:${s}%`),e.fill&&l.push(`background:#${Q(e.fill)}`),e.border&&l.push(`border:1px solid #${Q(e.border)}`),e.valign&&l.push(`justify-content:${e.valign===`ctr`?`center`:e.valign===`b`?`flex-end`:`flex-start`}`);let u=e.fill?` data-tone="${ts(e.fill)<.5?`dark`:`light`}"`:``,d=e.blockIds.map((t,n)=>{let r=g.get(t);return r?(_.add(t),rs(r.output,e.paraMeta?.[n])):``}).join(``);return`<div class="${a.join(` `)}"${u} style="${l.join(`;`)}">${d}</div>`}).join(``),y=e.items.filter(e=>!_.has(e.block.id)),b=/title|cover|section/i.test(a?.layout??``)&&!/two|content|obj/i.test(a?.layout??``),x=y.length>0?`<div class="doc-slide-flow" data-slide-cover="${b?`true`:`false`}">${y.map(e=>e.output).join(``)}</div>`:``,S=a?.notes?`<details class="doc-slide-notes"><summary>演讲者备注</summary><p>${Q(a.notes)}</p></details>`:``;return`<section class="doc-slide-card"${` data-slide-frame="${Q(o)}"`}>${h}<div class="doc-slide-header"${m} data-slide-id="${Q(s)}" data-slide-index="${c}"><div class="doc-slide-bar"><span class="doc-slide-num">${t(c)} / ${n}</span>${f}${p}</div></div><div class="doc-slide-stage" data-slide-stage="${Q(s)}" data-tone="${u}" style="--slide-bg:#${Q(l)};--slide-ratio:${d}">${v}${x}</div>${S}</section>`}).join(``)}else p=d.filter(e=>!e.skip).map(e=>e.output).join(``);let m=e.lang.toLowerCase().startsWith(`zh`),h=Math.max(1,Math.ceil(c/400)),g=e.blocks.find(e=>!(e.kind===`html`&&/^<style[\s>]/i.test(e.html))),_=g?.kind===`heading`&&g.level===1&&vt(g.leaf).trim().length>0||g?.kind===`html`&&/<h1[\s>]/.test(g.html),v=e.format===`html`?ot(e.blocks.map(e=>e.kind===`html`?e.html:``).join(``)):void 0,y=l.length>=2,b=l.map(e=>`<a href="#${e.id}" data-lv="${e.level}">${Q(e.text)}</a>`).join(``),x=e.format===`pptx`?m?`幻灯片目录`:`Slides`:m?`目录大纲`:`Contents`,S=e.format===`pptx`?m?`共 ${l.length} 页幻灯片`:`${l.length} slides`:m?`目录大纲 · ${l.length} 节`:`Contents · ${l.length} sections`,C=y?`<nav class="doc-toc" aria-label="${m?`文档目录`:`Table of contents`}"><div class="doc-toc-label">${x}</div>${b}</nav>`:``,w=y?`<details class="doc-toc-inline"><summary>${S}</summary><div class="doc-toc-links">${b}</div></details>`:``,T=`<header class="doc-meta"><span class="doc-badge">${e.format===`docx`?`DOCX`:e.format===`pptx`?`PPTX`:e.format===`markdown`?`MD`:`HTML`}</span><span>${e.format===`pptx`?m?`共 ${f} 页 · ${c} 字`:`${f} slides · ${c} chars`:m?`约 ${h} 分钟阅读 · ${c} 字`:`${h} min read · ${c} chars`}</span></header>`,E=e.format!==`pptx`&&!_&&t.trim().length>0?`<h1 class="doc-doc-title">${Q(t)}</h1>`:``,ee=`<div class="doc-shell" data-toc="${y?`true`:`false`}">${C}<article class="doc-sheet">${T}${E}${w}<div class="doc-content">${p}</div></article></div>`,D=e.format===`docx`?` data-doc-format="docx"`:e.format===`pptx`?` data-doc-format="pptx"`:e.format===`markdown`?` data-doc-format="markdown"`:``,O=e.format===`pptx`||e.format===`docx`?Qo:$o,k=`<!doctype html><html lang="${Q(e.lang)}"${v?` data-doc-style="${v}"`:``}${D}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${Q(t)}</title><style>${O}</style>${u.join(``)}</head><body>${ee}</body></html>`;return a||Z(Ct(k,48*1024*1024),`too-large`),k}let as=new Set(`script iframe frame frameset object embed applet param noscript template math video audio canvas source track head title link meta base html body foreignobject animate set animatemotion animatetransform feimage`.split(` `)),os=new Set(`svg g path circle ellipse rect line polyline polygon text tspan textpath defs lineargradient radialgradient stop clippath mask pattern marker symbol use desc filter fedropshadow fegaussianblur feoffset femerge femergenode feblend fecolormatrix feflood fecomposite`.split(` `)),ss=new Set(`viewbox width height x y x1 y1 x2 y2 cx cy r rx ry d points fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset opacity transform offset stop-color stop-opacity gradientunits gradienttransform spreadmethod text-anchor dominant-baseline alignment-baseline font-size font-weight font-family font-style letter-spacing word-spacing writing-mode dx dy rotate preserveaspectratio xmlns xmlns:xlink clip-path clippathunits mask maskunits maskcontentunits patternunits patterntransform patterncontentunits marker-start marker-mid marker-end markerwidth markerheight refx refy orient markerunits filter filterunits stddeviation flood-color flood-opacity in in2 result mode values type k1 k2 k3 k4 operator startoffset textlength lengthadjust shape-rendering color pathlength vector-effect paint-order id class style href xlink:href role aria-label aria-hidden aria-labelledby aria-describedby`.split(` `)),cs=new Set(`div article section main header footer aside address nav hgroup`.split(` `)),ls=new Set(`p h1 h2 h3 h4 h5 h6 blockquote pre ul ol table hr`.split(` `)),us=new Map([[`b`,`strong`],[`strong`,`strong`],[`i`,`em`],[`em`,`em`],[`u`,`underline`],[`ins`,`underline`],[`s`,`strike`],[`strike`,`strike`],[`del`,`strike`],[`code`,`code`],[`a`,`link`]]),ds=new Set(`mark sub sup kbd samp var abbr cite q dfn time small big bdi bdo ruby rt rp wbr span label output meter progress data`.split(` `)),fs=new Set(`style svg dl dt dd figure figcaption details summary dialog fieldset legend form input button select option optgroup textarea datalist menu`.split(` `)),ps=new Set(`lang dir title role aria-label aria-hidden hidden`.split(` `)),ms=new Map([[`a`,new Set(`href rel target hreflang type`.split(` `))],[`ol`,new Set(`start reversed type`.split(` `))],[`ul`,new Set([`type`])],[`li`,new Set([`value`])],[`td`,new Set(`colspan rowspan headers abbr scope align valign width height`.split(` `))],[`th`,new Set(`colspan rowspan headers abbr scope align valign width height`.split(` `))],[`tr`,new Set(`align valign`.split(` `))],[`col`,new Set(`span width`.split(` `))],[`colgroup`,new Set(`span width`.split(` `))],[`time`,new Set([`datetime`])],[`data`,new Set([`value`])],[`blockquote`,new Set([`cite`])],[`q`,new Set(`cite`.split(` `))],[`ins`,new Set(`cite datetime`.split(` `))],[`del`,new Set(`cite datetime`.split(` `))],[`details`,new Set([`open`])],[`dialog`,new Set([`open`])],[`img`,new Set(`src alt width height loading`.split(` `))],[`input`,new Set(`type name value placeholder checked disabled readonly required min max step pattern list size`.split(` `))],[`button`,new Set(`type name value disabled`.split(` `))],[`select`,new Set(`name multiple disabled required size`.split(` `))],[`option`,new Set(`value label selected disabled`.split(` `))],[`optgroup`,new Set([`label`])],[`textarea`,new Set(`name placeholder rows cols disabled readonly required maxlength`.split(` `))],[`label`,new Set([`for`])],[`output`,new Set([`for`,`name`])],[`meter`,new Set(`value min max low high optimum`.split(` `))],[`progress`,new Set(`value max`.split(` `))],[`form`,new Set(`name`.split(` `))],[`fieldset`,new Set(`name disabled`.split(` `))],[`table`,new Set(`summary width cellpadding cellspacing border`.split(` `))],[`menu`,new Set([`type`])]]);function hs(e,t=!1){let n=e.toLowerCase();return t?os.has(n)||n===`title`:!as.has(n)&&!n.includes(`-`)}let gs=new Set(`action formaction enctype method ping srcdoc srcset sizes autofocus formtarget formmethod contenteditable draggable`.split(` `));function _s(e,t,n,r=!1){if(t.startsWith(`on`)||gs.has(t))return!1;if(t===`class`)return Qe(n);if(t===`id`)return $e(n);if(t===`style`)return n.length>0&&at(n,!0);if(r)return ss.has(t)?t===`href`||t===`xlink:href`?/^#[\w-]{1,64}$/.test(n):!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(n):!1;let i=ms.get(e);return!ps.has(t)&&i?.has(t)!==!0?!1:t===`href`||t===`cite`?No(n)!==void 0:t===`rel`?/^[a-z ]+$/i.test(n):t===`target`?n===`_blank`||n===`_self`:t===`for`?/^[\w-]{1,64}$/.test(n):t===`type`?/^[a-z0-9/-]{1,40}$/i.test(n):t===`src`?/^(?:data:image\/(?:png|jpeg|webp|gif);base64,|blob:|asset:[a-f0-9]{64}$)/i.test(n):!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(n)}function vs(e){Z(typeof e==`string`&&Ct(e,102400),`too-large`);let t=Oo(e).childNodes.filter(e=>`tagName`in e||e.nodeName===`#text`);Z(t.length===1,`invalid`);let[n]=t;Z(n!==void 0&&`tagName`in n&&hs(n.tagName,n.tagName.toLowerCase()===`svg`),`invalid`);let r=0;function i(e,t,n,a){if(Z(t<=48&&++r<=2e4,`too-large`),`value`in e){Z(!/[\0\p{Cs}]/u.test(e.value)),a&&Z(at(e.value),`invalid`);return}if(!(`tagName`in e))return;let o=e.tagName,s=o.toLowerCase(),c=n||s===`svg`||e.namespaceURI===jo;Z(hs(o,c));for(let{name:t,value:n}of e.attrs)Z(_s(s,t.toLowerCase(),n,c),`invalid`);Z(s!==`html`&&s!==`body`,`invalid`);for(let n of e.childNodes)i(n,t+1,c,s===`style`)}i(n,0,!1,!1)}function ys(e){return`tagName`in e?So(e):`value`in e?Q(e.value):``}function bs(e){Z(typeof e==`string`&&Ct(e,102400*2),`too-large`);let t=0,n=Oo(e,{treeAdapter:{..._r,createElement(...e){return Z(++t<=2e4,`too-large`),_r.createElement(...e)}}}),r=_r.createElement(`div`,Ao,[]);function i(e,t,n,r,a){Z(n<=48,`too-large`);for(let o of e){if(`value`in o){if(!/[\0\p{Cs}]/u.test(o.value)){let e=a?it(o.value):o.value;(e.length>0||!a)&&_r.appendChild(t,_r.createTextNode(e))}continue}if(!(`tagName`in o))continue;let e=o.tagName,s=e.toLowerCase(),c=r||s===`svg`||o.namespaceURI===jo;if(as.has(s)||s===`html`||s===`body`||c&&!hs(e,!0))continue;if(!c&&!hs(e,!1)){i(o.childNodes,t,n+1,!1,!1);continue}let l=_r.createElement(e,c?jo:Ao,[]),u=!1;for(let{name:e,value:t}of o.attrs){let n=e.toLowerCase();if(n===`class`){let e=Ze(t);e&&!l.attrs.some(e=>e.name===`class`)&&l.attrs.push({name:`class`,value:e});continue}if(n===`style`){let e=it(t,!0);e&&!l.attrs.some(e=>e.name===`style`)&&l.attrs.push({name:`style`,value:e});continue}if(_s(s,n,t,c))if(!c&&(n===`href`||n===`cite`)){let e=No(t);e!==void 0&&(l.attrs.push({name:n,value:e}),u=!0)}else l.attrs.push({name:c?e:n,value:t})}!c&&s===`a`&&u&&!l.attrs.some(e=>e.name===`rel`)&&l.attrs.push({name:`rel`,value:`noopener noreferrer`}),_r.appendChild(t,l),i(o.childNodes,l,n+1,c,s===`style`)}}i(n.childNodes,r,0,!1,!1);let a=_r.getChildNodes(r),o=a.map(e=>ys(e)).join(``);return Z(Ct(o,gt),`too-large`),a.length===1&&a[0]!==void 0&&`tagName`in a[0]?o:`<div>${o}</div>`}function xs(e,t){return e.attrs.find(e=>e.name===t)?.value}function Ss(e){let t=us.get(e.tagName);if(t===`link`){let n=No(xs(e,`href`)??``),r=xs(e,`title`);if(n)return r===void 0?{type:t,href:n}:{type:t,href:n,title:r}}else if(t===`strong`||t===`em`||t===`underline`||t===`strike`||t===`code`)return{type:t}}function Cs(e,t=!1){let n=[];function r(e,i){if(`value`in e)return Lo(n,e.value,i);if(!(`tagName`in e)||as.has(e.tagName))return;let a=e.tagName;if(Z(a!==`table`&&a!==`ul`&&a!==`ol`),a===`br`){n.push({break:!0});return}if(a===`img`){Lo(n,xs(e,`alt`)??``,i);return}n.length&&(a===`div`||a===`p`)&&n.push({break:!0});let o=t&&a===`code`?void 0:Ss(e),s=o&&!i.some(e=>e.type===o.type)?[...i,o]:i;for(let t of e.childNodes)r(t,s)}for(let t of e)r(t,[]);return{id:V(),runs:n}}let ws=new Set(`b strong i em u ins s strike del code a br img span`.split(` `));function Ts(e){return e.childNodes.filter(e=>`tagName`in e&&!as.has(e.tagName))}function Es(e,t=0){if(t>48)return!0;for(let n of e){if(!(`tagName`in n))continue;let e=n.tagName;if(!as.has(e)&&(ds.has(e)||fs.has(e)||Ds(n)||!hs(e)||Es(n.childNodes,t+1)))return!0}return!1}function Ds(e){let t=xs(e,`class`);if(t!==void 0&&Ze(t).length>0)return!0;let n=xs(e,`style`);if(n!==void 0&&it(n,!0).length>0)return!0;let r=xs(e,`id`);return r!==void 0&&$e(r)}function Os(e){return zo({kind:`html`,html:bs(So(e))})}function ks(e){let t=e.tagName;if(t===`hr`)return{kind:`hr`};if(t===`ol`||t===`ul`){let n=Ts(e).map(e=>(Z(e.tagName===`li`),Cs(e.childNodes)));return{kind:`list`,ordered:t===`ol`,items:n}}if(t===`table`){let t=Ts(e).flatMap(e=>e.tagName===`tr`?[e]:(Z([`thead`,`tbody`,`tfoot`].includes(e.tagName)),Ts(e))),n=!!t.length&&Ts(t[0])[0]?.tagName===`th`;return{kind:`table`,headers:n,rows:t.map((e,t)=>(Z(e.tagName===`tr`),Ts(e).map(e=>(Z(e.tagName===(n&&!t?`th`:`td`)),Z([`rowspan`,`colspan`].every(t=>(xs(e,t)??`1`)===`1`)),Cs(e.childNodes)))))}}let n=Cs(e.childNodes,t===`pre`),r=/^h([1-6])$/.exec(t);return r===null?{kind:t===`pre`?`code`:t===`blockquote`?`quote`:`paragraph`,leaf:n}:{kind:`heading`,level:Number(r[1]),leaf:n}}function As(e){if(fs.has(e.tagName)||Ds(e)||Es(e.childNodes))return Os(e);try{return zo(ks(e))}catch(t){if(!(t instanceof Error)||t.message!==`invalid`)throw t;return Os(e)}}function js(e){Z(typeof e==`string`),Z(Ct(e,ht),`too-large`);let t=0,n=Oo(e,{treeAdapter:{..._r,createElement(...e){return Z(++t<=1e5,`too-large`),_r.createElement(...e)},onItemPush(e){let t=0;for(let n=e.parentNode;n&&`parentNode`in n;n=n.parentNode)Z(++t<=64,`too-large`)}}}),r=0;function i(e,t){Z(t<=64,`too-large`);for(let n of e)Z(++r<=1e5,`too-large`),`childNodes`in n&&i(n.childNodes,t+1)}i(n.childNodes,0);let a=[],o=0;function s(e){let t=zo(e);o+=ko.encode(Ko(t)).length,Z(a.length<2e3&&o<=2097152,`too-large`),a.push(t)}function c(e){let t=[];function n(){if(!t.length)return;if(Es(t)){let e=bs(`<p>${t.map(ys).join(``)}</p>`);t=[],e.replace(/<[^>]+>/g,``).trim()&&s({kind:`html`,html:e});return}let e=Cs(t);(vt(e).trim()||e.runs.some(e=>`break`in e))&&s({kind:`paragraph`,leaf:e}),t=[]}for(let r of e){if(`tagName`in r){if(as.has(r.tagName))continue;if(ls.has(r.tagName)||fs.has(r.tagName)){n(),s(As(r));continue}if(cs.has(r.tagName)){if(n(),Ds(r))try{s(Os(r));continue}catch(e){if(!(e instanceof Error)||e.message!==`too-large`)throw e}c(r.childNodes);continue}if(!ws.has(r.tagName)&&!ds.has(r.tagName)){n(),c(r.childNodes);continue}}t.push(r)}n()}return c(n.childNodes),a}function Ms(e,t=pt){return`【HTML 预校验未通过，未写入文档】请根据以下问题自动修复后立即重新调用「${t}」提交，不要直接向用户输出报错或 HTML 源码：\n${e.map((e,t)=>`${t+1}. ${e}`).join(`
`)}`}function Ns(e){if(typeof e!=`string`||e.trim().length===0){let e=[`html 内容为空，请提供完整的 HTML 正文。`];return{ok:!1,errors:e,reason:Ms(e)}}let t=[],n=(e.match(/<style(?:\s[^>]*)?>/gi)??[]).length,r=(e.match(/<\/style\s*>/gi)??[]).length;n!==r&&t.push(`存在未闭合的 <style> 标签（开始 ${n} 个，闭合 ${r} 个），会导致后续页面内容无法渲染，请补全 </style>。`);let i=(e.match(/<svg(?:\s[^>]*)?(?<!\/)>/gi)??[]).length,a=(e.match(/<\/svg\s*>/gi)??[]).length;i!==a&&t.push(`存在未闭合的 <svg> 标签（开始 ${i} 个，闭合 ${a} 个），请补全 </svg>。`);let o=0;for(let n of e.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style\s*>/gi)){o++;let e=(n[1]??``).replace(/\/\*[\s\S]*?\*\//g,``).replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,``),r=0,i=!1;for(let t of e)if(t===`{`)r++;else if(t===`}`&&(r--,r<0)){i=!0;break}i?t.push(`第 ${o} 个 <style> 块中存在多余的闭合花括号 }，会导致后续样式失效，请修复 CSS 语法。`):r!==0&&t.push(`第 ${o} 个 <style> 块中花括号 { } 未配对（缺少 ${r} 个 }），会导致部分样式失效，请修复 CSS 语法。`)}let s=e.replace(/<pre(?:\s[^>]*)?>[\s\S]*?<\/pre\s*>/gi,``).replace(/<code(?:\s[^>]*)?>[\s\S]*?<\/code\s*>/gi,``),c=/&lt;\/?(?:div|section|header|article|footer|main|aside|table|style|svg|span|p|mark|strong|em|h[1-6]|ul|ol|li|blockquote|figure)\b[^&\n]{0,60}/i.exec(s);c!==null&&t.push(`正文检测到被错误转义的 HTML 标签片段（${c[0]}…），会被渲染为原始代码文本；请直接输出未转义的 HTML 标签。`);let l;try{l=js(e)}catch(e){(e instanceof Error?e.message:`invalid`)===`too-large`?t.push(`HTML 内容或单个顶层块超过大小限制（单块上限 100KB），请拆分为多个顶层区块或精简内容。`):t.push(`HTML 结构无效，无法通过解析校验，请检查标签嵌套与属性。`)}if(l!==void 0)if(l.filter(e=>!(e.kind===`html`&&/^<style[\s>]/i.test(e.html))).length===0)t.push(`清洗后没有可渲染的可见内容，请检查是否缺少正文或使用了不支持的标签。`);else try{is({schemaVersion:1,workId:`validate`,format:`html`,lang:`zh-CN`,revision:1,epoch:1,updatedAt:``,blocks:l.map((e,t)=>({...e,id:`v${t}`,revision:1,author:`agent`,updatedAt:``}))},``)}catch{t.push(`HTML 预渲染校验失败，请检查标签与样式是否合法。`)}return t.length>0?{ok:!1,errors:t,reason:Ms(t)}:{ok:!0,blocks:l.length}}function Ps(e){return e.rows.map(e=>e.map(vt).join(` | `)).join(`
`)}function Fs(e){let t=Oo(e),n=[];function r(e){for(let t of e){if(`value`in t){n.push(t.value);continue}if(!(`tagName`in t))continue;let e=t.tagName.toLowerCase();if(!(e===`style`||e===`script`)){if(e===`br`){n.push(`
`);continue}r(t.childNodes)}}}return r(t.childNodes),n.join(``)}function Is(e,t){return t===0||t===e.length?!0:typeof Intl.Segmenter==`function`?new Intl.Segmenter(void 0,{granularity:`grapheme`}).segment(e).containing(t)?.index===t:/^[\x20-\x7e]+$/.test(e)}function Ls(e){Z(xt(e,[`path`,`tag`])),Z(Array.isArray(e.path)&&e.path.length<=64&&e.path.every(e=>typeof e==`number`&&Number.isSafeInteger(e)&&e>=0&&e<=1e4)),Z(typeof e.tag==`string`&&/^[a-z][a-z0-9-]{0,31}$/i.test(e.tag))}function Rs(e){Z(typeof e==`object`&&!!e&&!Array.isArray(e));let t=e,n=new Set([`scope`,`rowIndex`,`colIndex`,`rowCount`,`colCount`,`tablePath`]);for(let e of Object.keys(t))Z(n.has(e));Z(t.scope===`cell`||t.scope===`row`||t.scope===`col`||t.scope===`table`);for(let e of[`rowIndex`,`colIndex`,`rowCount`,`colCount`])t[e]!==void 0&&Z(typeof t[e]==`number`&&Number.isSafeInteger(t[e])&&t[e]>=0&&t[e]<=1e4);t.tablePath!==void 0&&Z(Array.isArray(t.tablePath)&&t.tablePath.length<=64&&t.tablePath.every(e=>typeof e==`number`&&Number.isSafeInteger(e)&&e>=0&&e<=1e4))}function zs(e){Z(typeof e==`object`&&!!e&&!Array.isArray(e));let t=e,n=new Set([`selector`,`tag`,`kind`,`outerHtml`]);for(let e of Object.keys(t))Z(n.has(e));Z(typeof t.selector==`string`&&t.selector.trim().length>0&&Ct(t.selector,1024)&&!/[\0\p{Cs}]/u.test(t.selector)),Z(typeof t.tag==`string`&&/^[a-z][a-z0-9-]{0,31}$/i.test(t.tag)),t.kind!==void 0&&Z(typeof t.kind==`string`&&/^[a-z0-9-]{1,32}$/i.test(t.kind)),t.outerHtml!==void 0&&Z(typeof t.outerHtml==`string`&&Ct(t.outerHtml,16384)&&!/[\0\p{Cs}]/u.test(t.outerHtml))}function Bs(e,t){Z(xt(t,[`id`,`workId`,`epoch`,`revisionSnapshot`,`ranges`,`images`,`createdAt`])),Z(yt(t.id)&&bt(t.epoch)&&bt(t.revisionSnapshot)&&typeof t.createdAt==`string`),Z(t.workId===e.workId&&t.epoch===e.epoch&&t.revisionSnapshot<=e.revision,`stale`),Z(Array.isArray(t.ranges)&&Array.isArray(t.images)&&(t.ranges.length||t.images.length)),Z(t.images.length<=4,`too-large`);let n=new Map(e.blocks.map(e=>[e.id,e])),r=new Set,i=[],a=new Set([`rangeId`,`blockId`,`leafId`,`baseRevision`,`start`,`end`,`quote`,`html`,`domPath`,`table`,`interactive`]),o=[`rangeId`,`blockId`,`leafId`,`baseRevision`,`start`,`end`,`quote`];for(let s of t.ranges){Z(typeof s==`object`&&!!s&&!Array.isArray(s));for(let e of Object.keys(s))Z(a.has(e));for(let e of o)Z(Object.hasOwn(s,e));if(Z(yt(s.rangeId)&&!r.has(s.rangeId)&&yt(s.blockId)&&yt(s.leafId)&&bt(s.baseRevision)&&Number.isSafeInteger(s.start)&&Number.isSafeInteger(s.end)&&s.start>=0&&s.end>s.start&&typeof s.quote==`string`),Z(s.quote.trim()),s.html!==void 0&&Mo(s.html),s.domPath!==void 0&&Ls(s.domPath),s.table!==void 0&&Rs(s.table),s.interactive!==void 0){zs(s.interactive),Z(e.rawHtml!==void 0,`invalid`),Z(s.baseRevision===e.revision,`stale`),Z(s.start===0&&s.end===s.quote.length,`stale`),r.add(s.rangeId),i.push(s);continue}let t=n.get(s.blockId);if(Z(t&&t.revision===s.baseRevision,`stale`),Z(t.kind!==`opaque`&&t.kind!==`slide`,`invalid`),t.kind===`html`)if(Z(s.leafId===t.id,`stale`),s.table&&(s.table.scope===`row`||s.table.scope===`col`||s.table.scope===`cell`))Z(s.start===0&&s.end===s.quote.length,`stale`);else{let e=Fs(t.html);!e.trim()&&/<svg[\s>]/i.test(t.html)?Z(s.start===0&&s.end===s.quote.length,`stale`):(Z(s.end<=e.length&&e.slice(s.start,s.end)===s.quote,`stale`),Z(Is(e,s.start)&&Is(e,s.end)))}else if(t.kind===`table`&&s.leafId===t.id)if(s.table&&(s.table.scope===`row`||s.table.scope===`col`||s.table.scope===`cell`))Z(s.start===0&&s.end===s.quote.length,`stale`);else{let e=Ps(t);Z(s.start===0&&s.end===e.length&&s.quote===e,`stale`)}else{let e=_t(t).find(e=>e.id===s.leafId);Z(e,`stale`);let n=vt(e);Z(s.end<=n.length&&n.slice(s.start,s.end)===s.quote,`stale`),Z(Is(n,s.start)&&Is(n,s.end))}Z(!i.some(e=>s.blockId!==e.blockId||s.leafId!==e.leafId||s.table&&e.table&&s.table.scope===e.table.scope&&(s.table.scope===`row`&&s.table.rowIndex!==e.table.rowIndex||s.table.scope===`col`&&s.table.colIndex!==e.table.colIndex)?!1:s.start<e.end&&e.start<s.end)),r.add(s.rangeId),i.push(s)}let s=new Set,c=new Set,l=new Set([`refId`,`ordinal`,`blockId`,`baseRevision`,`assetId`,`sha256`,`mime`,`width`,`height`,`alt`,`domPath`]),u=[`refId`,`ordinal`,`blockId`,`baseRevision`,`assetId`,`sha256`,`mime`,`width`,`height`,`alt`];for(let e of t.images){Z(typeof e==`object`&&!!e&&!Array.isArray(e));for(let t of Object.keys(e))Z(l.has(t));for(let t of u)Z(Object.hasOwn(e,t));e.domPath!==void 0&&Ls(e.domPath);let t=e.domPath?`${e.blockId}:${e.domPath.path.join(`.`)}`:e.blockId;Z(yt(e.refId)&&!r.has(e.refId)&&yt(e.blockId)&&!c.has(t)&&bt(e.ordinal)&&e.ordinal<=4&&!s.has(e.ordinal)&&bt(e.baseRevision)&&yt(e.assetId)&&typeof e.sha256==`string`&&/^[a-f0-9]{64}$/i.test(e.sha256)&&[`image/png`,`image/jpeg`,`image/webp`].includes(e.mime)&&bt(e.width)&&bt(e.height)),Z(e.width*e.height<=24e6,`too-large`),Mo(e.alt);let i=n.get(e.blockId);if(i?.kind===`html`){let t=e.assetId===i.id||/^[a-f0-9]{64}$/i.test(e.assetId);Z(i.revision===e.baseRevision&&t&&/<img[\s>]/i.test(i.html),`stale`)}else Z(i?.kind===`image`&&i.revision===e.baseRevision&&i.assetId===e.assetId&&i.alt===e.alt,`stale`),/^[a-f0-9]{64}$/.test(i.assetId)&&Z(i.assetId===e.sha256,`stale`);r.add(e.refId),c.add(t),s.add(e.ordinal)}}function Vs(e,{start:t,end:n},r){let i=[],a=[],o,s=0;for(let r of e.runs){let e=s+(`text`in r?r.text.length:1);e<=t?i.push(r):s>=n?a.push(r):`text`in r&&(s<t&&Lo(i,r.text.slice(0,t-s),r.marks),e>n&&Lo(a,r.text.slice(n-s),r.marks),o=o===void 0?r.marks:o.filter(e=>r.marks.some(t=>Io(e,t)))),s=e}Lo(i,r,o??[]),e.runs=i.concat(a)}function Hs(e){return e.childNodes.filter(e=>`tagName`in e)}let Us=new Set(`a abbr b bdi bdo br cite code data del dfn em i img ins kbd mark q s samp small span strong sub sup time u var wbr`.split(` `)),Ws=new Set(`p h1 h2 h3 h4 h5 h6 li td th figcaption dt dd blockquote pre caption button label summary legend`.split(` `));function Gs(e){return Hs(e).every(e=>Us.has(e.tagName.toLowerCase()))}function Ks(e){let t=e.parentNode;if(!t||!(`tagName`in t))return;let n=t.tagName.toLowerCase();if(n===`style`||n===`script`)return;let r=t;for(;Us.has(r.tagName.toLowerCase());){let e=r.parentNode;if(!e||!(`tagName`in e))break;let t=e.tagName.toLowerCase();if(t===`style`||t===`script`)return;if(Us.has(t)||Ws.has(t)||Gs(e)){r=e;continue}break}let i=r.tagName.toLowerCase();if(Us.has(i)||Ws.has(i)||Gs(r))return r}function qs(e){let t=e.parentNode;if(t?.childNodes)return t}function Js(e){let t=qs(e);if(!t)return;let n=t.childNodes.indexOf(e);n>=0&&t.childNodes.splice(n,1)}function Ys(e,t){if(!t)return e.length>0?[_r.createTextNode(e)]:[];let n=e.split(`
`),r=[];return n.forEach((e,t)=>{t>0&&r.push(_r.createElement(`br`,Ao,[])),e.length>0&&r.push(_r.createTextNode(e))}),r}function Xs(e){let t=e.tagName.toLowerCase();return!Us.has(t)||t===`br`||t===`img`?!1:!e.childNodes.some(e=>`value`in e&&e.value.length>0||`tagName`in e)}function Zs(e){for(let t of[...Hs(e)])Zs(t),Xs(t)&&Js(t)}function Qs(e,t,n,r){let i=Oo(e),a=[],o=0;function s(e){for(let r of e){if(`value`in r){let e=r.value.length,i=o+e;if(i>t&&o<n){let i=Math.max(0,t-o),s=Math.min(e,n-o);a.push({kind:`text`,node:r,prefix:r.value.slice(0,i),suffix:r.value.slice(s),blank:r.value.trim().length===0})}o=i;continue}if(!(`tagName`in r))continue;let e=r.tagName.toLowerCase();if(!(e===`style`||e===`script`)){if(e===`br`){o>=t&&o<n&&a.push({kind:`br`,node:r}),o+=1;continue}s(r.childNodes)}}}s(i.childNodes);let c=new Set;for(let e of a){if(e.kind!==`text`||e.blank)continue;let t=Ks(e.node);Z(t,`invalid`),c.add(t)}Z(c.size===1,`invalid`);let l=[...c][0],u=a.find(e=>e.kind===`text`&&!e.blank);Z(u,`invalid`);let d=Ys(r,l.tagName.toLowerCase()!==`pre`);for(let e of a){if(e.kind===`br`){Js(e.node);continue}let t=qs(e.node);Z(t,`invalid`);let n=t.childNodes.indexOf(e.node);Z(n>=0,`invalid`);let r=[];e.prefix&&r.push(_r.createTextNode(e.prefix)),e===u&&r.push(...d),e.suffix&&r.push(_r.createTextNode(e.suffix));for(let e of r)e.parentNode=t;t.childNodes.splice(n,1,...r)}return Zs(l),Xs(l)&&Js(l),i.childNodes.filter(e=>`tagName`in e||e.nodeName===`#text`).map(e=>ys(e)).join(``)}function $s(e,t,n){Z(typeof n==`string`&&!/[\0\p{Cs}]/u.test(n));let r=e.blocks.find(e=>e.id===t.blockId);Z(r&&r.revision===t.baseRevision,`stale`);let i=zo(r);if(i.kind===`html`){Z(t.leafId===r.id,`stale`);let e=Fs(i.html);Z(t.start>=0&&t.end<=e.length&&e.slice(t.start,t.end)===t.quote,`stale`),Z(Is(e,t.start)&&Is(e,t.end));let a=Qs(i.html,t.start,t.end,n);return[{blockId:r.id,baseRevision:r.revision,body:zo({kind:`html`,html:a})}]}Z(i.kind!==`hr`&&i.kind!==`opaque`,`invalid`);let a=_t(i).find(e=>e.id===t.leafId);Z(a,`stale`);let o=vt(a);return Z(t.start>=0&&t.end<=o.length&&o.slice(t.start,t.end)===t.quote,`stale`),Z(Is(o,t.start)&&Is(o,t.end)),i.kind===`code`?Vs(a,t,n):ec(a,t,n),[{blockId:r.id,baseRevision:r.revision,body:zo(i)}]}function ec(e,t,n){let r=[],i=[],a,o=0;for(let n of e.runs){let e=o+(`text`in n?n.text.length:1);e<=t.start?r.push(n):o>=t.end?i.push(n):`text`in n&&(o<t.start&&Lo(r,n.text.slice(0,t.start-o),n.marks),e>t.end&&Lo(i,n.text.slice(t.end-o),n.marks),a=a===void 0?n.marks:a.filter(e=>n.marks.some(t=>Io(e,t)))),o=e}n.split(`
`).forEach((e,t)=>{t>0&&r.push({break:!0}),Lo(r,e,a??[])}),e.runs=r.concat(i)}let tc=/^(#{1,6})\s+(.*)$/,nc=/^(=+|-{2,})\s*$/,rc=/^[-*+]\s+(.*)$/,ic=/^\d+[.)]\s+(.*)$/,ac=/^>\s?(.*)$/,oc=/^```/,sc=/^(?:-{3,}|\*{3,}|_{3,})$/,cc=/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/,lc=/^asset:([a-f0-9]{64})$/i,uc=/^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/,dc=[{open:`**`,close:`**`,type:`strong`},{open:`__`,close:`__`,type:`strong`},{open:`~~`,close:`~~`,type:`strike`},{open:`*`,close:`*`,type:`em`},{open:`_`,close:`_`,type:`em`}];function fc(e,t,n){if(t.length===0)return;let r=e.at(-1);r!==void 0&&`text`in r&&n.length===r.marks.length&&n.every(e=>r.marks.some(t=>t.type===e.type&&(e.type!==`link`||t.type===`link`&&t.href===e.href)))&&r!==void 0&&`text`in r?r.text+=t:e.push({text:t,marks:n})}function pc(e){if(!/[\u0000-\u0020\u007f]/.test(e))try{let t=new URL(e);if(t.protocol===`http:`||t.protocol===`https:`||t.protocol===`mailto:`)return t.href}catch{}}function mc(e){let t=[],n=0,r=``,i=()=>{fc(t,r,[]),r=``};for(;n<e.length;){let a=e.slice(n),o=/^\[([^\][]+)\]\(([^)\s]+)\)/.exec(a);if(o!==null){let e=pc(o[2]??``);if(e!==void 0){i(),fc(t,o[1]??``,[{type:`link`,href:e}]),n+=o[0].length;continue}}if(a.startsWith("`")){let e=a.indexOf("`",1);if(e>1){i(),fc(t,a.slice(1,e),[{type:`code`}]),n+=e+1;continue}}let s=dc.find(e=>a.startsWith(e.open));if(s!==void 0){let e=a.indexOf(s.close,s.open.length),r=e>s.open.length?a.slice(s.open.length,e):``;if(r.length>0&&!r.includes(`
`)){i(),fc(t,r,[{type:s.type}]),n+=e+s.close.length;continue}}r+=e[n],n+=1}return i(),t}function hc(e){return{id:V(),runs:mc(e)}}function gc(e){let t=e.trim();t.startsWith(`|`)&&(t=t.slice(1)),t.endsWith(`|`)&&!t.endsWith(`\\|`)&&(t=t.slice(0,-1));let n=[],r=``;for(let e=0;e<t.length;e++){let i=t[e];if(i===`\\`&&e+1<t.length&&t[e+1]===`|`){r+=`|`,e++;continue}if(i===`|`){n.push(r.trim()),r=``;continue}r+=i}return n.push(r.trim()),n}function _c(e){let t=e.trim();return t.includes(`|`)&&t.length>=3}function vc(e){let t=e.replace(/^\uFEFF/,``).replaceAll(`\r
`,`
`).split(`
`),n=[],r=[],i=[],a,o=!1,s=[],c=e=>{if(!(n.length>=500))try{if(!Ct(JSON.stringify(e),102400))return;n.push(zo(e))}catch{}},l=()=>{let e=r.join(`
`).trim();r=[],e.length>0&&c({kind:`paragraph`,leaf:hc(e)})},u=()=>{let e=i.join(`
`).trim();i=[],e.length>0&&c({kind:`quote`,leaf:hc(e)})},d=()=>{let e=a;a=void 0,e!==void 0&&e.items.length>0&&c({kind:`list`,ordered:e.ordered,items:e.items.map(hc)})},f=()=>{let e=s.join(`
`).replace(/^\n+|\n+$/g,``);s=[],e.length>0&&c({kind:`code`,leaf:{id:V(),runs:[{text:e,marks:[]}]}})},p=()=>{l(),u(),d()};for(let e=0;e<t.length;e++){let n=t[e];if(o){oc.test(n.trim())?(o=!1,f()):s.push(n);continue}let m=n.trim();if(oc.test(m)&&!m.startsWith("```doc-edit-v1")){p(),o=!0;continue}if(m.length===0){p();continue}if(sc.test(m)){p(),c({kind:`hr`});continue}let h=tc.exec(m);if(h!==null){p();let e=(h[2]??``).trim(),t=Math.min(6,Math.max(1,h[1]?.length??1));e.length>0&&c({kind:`heading`,level:t,leaf:hc(e)});continue}if(nc.test(m)&&r.length>0&&i.length===0&&a===void 0){let e=r.join(`
`).trim();r=[],e.length>0&&c({kind:`heading`,level:m.startsWith(`=`)?1:2,leaf:hc(e)});continue}let g=t[e+1]?.trim()??``;if(_c(m)&&uc.test(g)){let n=gc(m),r=gc(g);if(n.length>=2&&r.length>=2){p();let r=n.length,i=e=>{let t=e.slice(0,r);for(;t.length<r;)t.push(``);return t.map(hc)},a=[i(n)];for(e+=1;e+1<t.length;){let n=t[e+1].trim();if(!n||!_c(n)||tc.test(n)||oc.test(n))break;a.push(i(gc(n))),e+=1}c({kind:`table`,headers:!0,rows:a});continue}}let _=cc.exec(m);if(_!==null){p();let e=(_[1]??``).trim(),t=(_[2]??``).trim(),n=lc.exec(t);n?c({kind:`image`,assetId:n[1].toLowerCase(),alt:e,caption:hc(``)}):e.length>0&&c({kind:`paragraph`,leaf:hc(e)});continue}let v=ac.exec(m);if(v!==null){l(),d(),i.push(v[1]??``);continue}let y=rc.exec(m),b=y===null?ic.exec(m):null,x=y?.[1]??b?.[1];if(x!==void 0){l(),u();let e=b!==null;(a===void 0||a.ordered!==e)&&(d(),a={ordered:e,items:[]}),a.items.push(x.trim());continue}d(),u(),r.push(m)}return p(),o&&f(),n}function yc(e){return e.replaceAll(`|`,`\\|`).replaceAll(`
`,` `)}function bc(e){return e.map(e=>{if(`break`in e)return`  
`;let t=e.text;if(!t)return``;if(e.marks.some(e=>e.type===`code`)){let e=t.includes("`")?"``":"`";t=`${e}${t}${e}`}for(let n of e.marks)n.type===`strong`?t=`**${t}**`:n.type===`em`?t=`*${t}*`:n.type===`strike`?t=`~~${t}~~`:n.type===`link`&&(t=`[${t}](${n.href})`);return t}).join(``)}function xc(e,t){let n=[];for(let r of e)switch(r.kind){case`heading`:{let e=bc(r.leaf.runs).trim();n.push(`${`#`.repeat(r.level)} ${e}`);break}case`paragraph`:{let t=bc(r.leaf.runs);(t.trim().length>0||e.length===1)&&n.push(t);break}case`quote`:{let e=bc(r.leaf.runs);n.push(e.split(`
`).map(e=>`> ${e}`).join(`
`));break}case`code`:{let e=vt(r.leaf),t=e.includes("```")?"````":"```";n.push(`${t}\n${e}\n${t}`);break}case`list`:{let e=r.items.map((e,t)=>`${r.ordered?`${t+1}.`:`-`} ${bc(e.runs)}`);n.push(e.join(`
`));break}case`table`:{if(r.rows.length===0)break;let e=Math.max(1,...r.rows.map(e=>e.length)),t=t=>{let n=[];for(let r=0;r<e;r++){let e=t[r];n.push(e?yc(bc(e.runs)):``)}return`| ${n.join(` | `)} |`},i=`| ${Array.from({length:e},()=>`---`).join(` | `)} |`;if(r.headers){let[e,...a]=r.rows;n.push([t(e),i,...a.map(t)].join(`
`))}else{let a=`| ${Array.from({length:e},()=>``).join(` | `)} |`;n.push([a,i,...r.rows.map(t)].join(`
`))}break}case`image`:{let e=t?t(r.assetId):`asset:${r.assetId}`,i=r.alt.replaceAll(`]`,`\\]`),a=bc(r.caption.runs).trim();n.push(a?`![${i}](${e})\n*${a}*`:`![${i}](${e})`);break}case`hr`:n.push(`---`);break;case`html`:n.push(r.html);break;case`opaque`:n.push(`<!-- ${r.ooxmlKind}: ${r.summary} -->`);break;case`slide`:n.push(`<!-- Slide ${r.index} -->`);break}return n.join(`

`)}function Sc(e,t,n){let r=e.retain?.(t),i=e.subscribe(t,n);return n(),()=>{i(),r?.()}}let Cc=2e4;function wc(e){return typeof e!=`object`||!e||Array.isArray(e)?void 0:e}function Tc(e){if(typeof e==`string`)return e;if(!Array.isArray(e))return``;let t=[];for(let n of e){let e=wc(n);e!==void 0&&e.type===`text`&&typeof e.text==`string`&&t.push(e.text)}return t.join(``)}function Ec(e){return Dc(Tc(e))}function Dc(e){return e.length<=Cc?e:`${e.slice(0,Cc)}…`}function Oc(e,t){let n=wc(e)?.id;return typeof n==`string`&&n.length>0?n:t}function kc(e,t){let n=wc(wc(e.data)?.message);if(n===void 0)return;let r=wc(n.source),i=typeof r?.toolName==`string`?r.toolName:typeof n.name==`string`?n.name:``,a=n.isError===!0,o=Ec(n.content).replace(/\s+/g,` `).trim(),s=o.length===0?a?`工具调用失败`:`工具调用完成`:o.length>160?`${o.slice(0,160)}…`:o;return{kind:`tool`,key:`tool-${e.seq??t}`,text:s,...i.length>0?{tool:i}:{},...a?{failed:!0}:{}}}function Ac(e){return/^[[{]/.test(e)||/^["']?[\w.-]+["']?\s*:/.test(e)||/^(?:data|blob|file|https?):/i.test(e)}function jc(e){if(e.kind!==`tool`)return;let t=e.text.trim();if(t.length===0)return e.failed===!0?`调用失败`:`完成`;let n=(t.split(`
`)[0]??``).replace(/\*\*/g,``).replaceAll("`",``).replace(/\s+/g,` `).trim();return n.length===0?e.failed===!0?`调用失败`:`完成`:Ac(n)?e.failed===!0?`调用失败`:`已返回数据`:n.length>48?`${n.slice(0,48)}…`:n}function Mc(e){let t=[],n,r=!1,i,a=0,o=new Map;return e.forEach((e,s)=>{let c=e.event;switch(c.type){case`turn/start`:{a=t.length,o.clear();let e=wc(c.data);typeof e?.turn==`number`&&(n=e.turn),r=!1,i=void 0;break}case`turn/end`:{let e=wc(wc(c.data)?.reason);r=!0,i=typeof e?.kind==`string`?e.kind:`unknown`;let n=i!==`completed`&&i!==`ok`;for(let e=t.length-1;e>=a;e--){let r=t[e];r.kind===`assistant`&&(delete r.streaming,n&&(r.stopped=!0),n=!1)}break}case`user/message`:{let e=wc(c.data),n=wc(e?.message)??e,r=Ec(wc(n)?.content);if(r.trim().length===0)break;t.push({kind:`user`,key:Oc(n,`user-${c.seq??s}`),text:r});break}case`assistant/message`:{let e=wc(c.data),n=wc(e?.message),i=Ec(n?.content);if(i.trim().length===0)break;let a=Oc(n,`assistant-${c.seq??s}`),l=o.get(a)??t.length;o.set(a,l),t[l]={kind:`assistant`,key:a,text:i,...r?{}:{streaming:!0},...e?.interrupted===!0?{stopped:!0}:{}};break}case`tool/result`:case`tool/call`:{let e=kc(c,s);e!==void 0&&t.push(e);break}default:break}}),{rows:t,state:{turn:n,ended:r,...i===void 0?{}:{endedWith:i}}}}function Nc(e){return e.sessionId===void 0||e.sessionId.length===0?{available:!1,reason:`no-session-id`}:e.hasSessionService?e.sessionExists===!1?{available:!1,reason:`missing-session`}:{available:!0}:{available:!1,reason:`no-session-service`}}function Pc(e){let t=wc(wc(e.data)?.reason)?.kind;return t===`completed`||t===`ok`}function Fc(e){return typeof e==`string`?e:Array.isArray(e)?e.map(e=>{let t=wc(e);return t?.type===`text`&&typeof t.text==`string`?t.text:``}).join(``):``}function Ic(e){return e===`matrix_studio_edit_doc`||e===mt(`markdown`)||e===mt(`docx`)||e===mt(`pptx`)||e===`提出文档编辑`}function Lc(e,t){let n=wc(e.source),r=wc(t?.source),i=t?.toolCallId??r?.callId??n?.callId??e.callId;return typeof i==`string`&&i.length>0?i:void 0}function Rc(e,t){return e.error!==void 0||e.isError===!0||e.ok===!1||e.success===!1||t?.isError===!0}function zc(e){if(typeof e==`object`&&e&&!Array.isArray(e)){let t=e;if(t.applied===!0){let{applied:e,revision:n,workId:r,...i}=t,a=Dt(i);if(a)return{kind:`proposal`,proposal:a,applied:!0,...typeof n==`number`?{revision:n}:{}};if(typeof n==`number`||typeof r==`string`)return{kind:`applied`,...typeof n==`number`?{revision:n}:{},...typeof r==`string`?{workId:r}:{}}}}let t=Dt(e);return t?{kind:`proposal`,proposal:t}:null}function Bc(e,t){let n=wc(e.data);if(n===void 0)return null;let r=wc(n.source),i=wc(n.message),a=wc(i?.source);if(Rc(n,i))return null;let o=Lc(n,i),s=r?.toolName??a?.toolName??n.toolName??i?.name??i?.toolName??(o===void 0?void 0:t?.get(o));if(s===void 0)return zc(n.meta);if(!Ic(s))return null;let c=zc(n.meta)??zc(n.result)??zc(i?.result)??zc(i?.content)??zc(n.content);if(c)return c;let l=wt(Fc(i?.content))??wt(Fc(n.content));return l?{kind:`proposal`,proposal:l}:null}function Vc(e){if(typeof e!=`string`)return e;let t=e.trim();if(!t.startsWith(`{`))return e;try{return JSON.parse(t)}catch{return e}}function Hc(e){let t=wc(e.data);if(t===void 0||!Ic(t.toolName??t.name))return null;let n=t.arguments??t.args??t.input;return Dt(n)??Dt(Vc(n))}function Uc(e,t){for(let n=e.length-1;n>=0;n--){let r=e[n]?.event;if(r===void 0||r.type!==`turn/end`||r.sessionId!==void 0&&r.sessionId!==t||!Pc(r))continue;let i=0;for(let r=n-1;r>=0;r--){let n=e[r]?.event;if(n?.type===`turn/start`&&(n.sessionId===void 0||n.sessionId===t)){i=r;break}}return{from:i,to:n}}}function Wc(e,t){let n=Uc(e,t);if(n===void 0)return;let r,i,a,o=new Map;for(let s=n.from;s<=n.to;s++){let n=e[s];if(n===void 0||n.type!==`event`)continue;let c=n.event;if(c.sessionId!==void 0&&c.sessionId!==t)continue;if(c.type===`tool/call`){let e=wc(c.data),t=e===void 0?void 0:Lc(e),n=e?.toolName??e?.name;t!==void 0&&typeof n==`string`&&o.set(t,n);let r=Hc(c);if(r!==null){let n=e?.turn,a=r.requestId??String(c.seq??s);i={key:typeof n==`number`?`${n}:${a}`:`seq:${String(c.seq??s)}`,proposal:r,...t===void 0?{}:{callId:t}}}continue}if(c.type===`tool/result`){let e=wc(c.data),t=wc(e?.message),n=e===void 0?void 0:Lc(e,t);if(e!==void 0&&Rc(e,t)){n!==void 0&&i?.callId===n&&(i=void 0),n!==void 0&&r?.callId===n&&(r=void 0);continue}let a=Bc(c,o);if(a!==null){let t=e?.turn;if(a.kind===`applied`)r={key:typeof t==`number`?`${t}:applied:${String(a.revision??c.seq??s)}`:`seq:${String(c.seq??s)}`,...a.revision===void 0?{}:{revision:a.revision},...a.workId===void 0?{}:{workId:a.workId},...n===void 0?{}:{callId:n}},i=void 0;else{let e=a.proposal.requestId??String(c.seq??s);i={key:typeof t==`number`?`${t}:${e}`:`seq:${String(c.seq??s)}`,proposal:a.proposal,...a.applied?{applied:!0}:{},...a.revision===void 0?{}:{revision:a.revision},...n===void 0?{}:{callId:n}},r=void 0}}continue}if(c.type!==`assistant/message`)continue;let l=wc(wc(c.data)?.message),u=Fc(l?.content);if(u.trim().length===0)continue;let d=wt(u);if(d!==null){i={key:`fence:${String(l?.id??c.seq??s)}`,proposal:d};continue}a={key:`answer:${String(l?.id??c.seq??s)}`,text:u}}if(r!==void 0)return{kind:`applied`,key:r.key,...r.revision===void 0?{}:{revision:r.revision},...r.workId===void 0?{}:{workId:r.workId}};if(i!==void 0)return{kind:`proposal`,...i};if(a!==void 0)return{kind:`answer`,...a}}function Gc(e,t){let n=Uc(e,t);if(n===void 0)return`document`;let r=`document`;for(let i=n.from;i<=n.to;i++){let n=e[i]?.event;if(n===void 0||n.type!==`user/message`||n.sessionId!==void 0&&n.sessionId!==t)continue;let a=Fc(wc(wc(n.data)?.message)?.content)||Fc(wc(n.data)?.content);if(a.includes(`文档编辑上下文`)){if(/"scope":"ranges"/.test(a))return`ranges`;/"scope":"ask"/.test(a)&&(r=`ask`)}}return r}function Kc(e,t,n,r,i){let a={id:V(),workId:t,epoch:e.epoch,revisionSnapshot:e.revision,ranges:r.map(e=>({...e})),images:i.map(e=>({...e})),createdAt:new Date().toISOString()};return{workId:t,sessionId:n,requestId:V(),scope:r.length||i.length?{mode:`ranges`,selection:a}:{mode:`document`,baseDocRevision:e.revision,epoch:e.epoch}}}function qc(e,t){return t===void 0?Gt(e,{workId:e.workId,blocks:[]}):Gt(e,t)}function Jc({id:e,author:t,revision:n,updatedAt:r,...i}){return i}function Yc(e,t){return e.length===t.length&&e.every((e,n)=>e.id===t[n].id)}function Xc(e,t){return e===t||JSON.stringify(Jc(e))===JSON.stringify(Jc(t))}function Zc(e){if(`document`in e)return e.document;throw Error(e.status)}var Qc=class{api;notify;saved;current;timer;running;pending;undo=[];redo=[];error=``;constructor(e,t,n){this.api=t,this.notify=n,this.current=this.saved=e}get dirty(){return this.saved!==this.current||!!this.pending}change(e){this.current={...this.current,blocks:e},this.redo.length=0,this.notify(),clearTimeout(this.timer),this.error||(this.timer=setTimeout(()=>{this.flush().catch(()=>{})},600))}reset(e){clearTimeout(this.timer),this.saved=this.current=e,this.pending=void 0,this.error=``,this.notify()}remember(e){e.revision!==this.saved.revision&&(e.revision===this.saved.revision+1?this.undo.push(this.saved.revision):this.undo.length=0,this.redo.length=0)}request(e){let{blocks:t,workId:n,epoch:r,revision:i}=this.saved,a=V();if(!Yc(t,e.blocks))return{sent:e,send:()=>this.api.saveDocStructure(n,a,r,i,e.blocks)};let o=[];if(e.blocks.forEach((e,n)=>{Xc(e,t[n])||o.push({blockId:e.id,baseRevision:t[n].revision,body:Jc(e)})}),o.length)return{sent:e,send:()=>this.api.saveDocBlocks(n,{opId:a,epoch:r,baseDocRevision:i,changes:o})}}async drain(){for(;this.dirty;){let e=this.pending??=this.request(this.current);if(!e){this.reset(this.saved);break}let t=await e.send();(t.status===`invalid`||t.status===`too-large`)&&(this.pending=void 0);let n=Zc(t);this.pending=void 0,this.remember(n);let r=e.sent.blocks,i=this.current.blocks;if(i===r)this.reset(n);else{let e=new Map,t=new Map(n.blocks.map(e=>[e.id,e])),a=new Map(r.map(e=>[e.id,e]));for(let n of i){let r=a.get(n.id);if(!r||Xc(r,n))continue;let i=t.get(n.id);if(!i||!Xc(i,r))throw Error(`stale`);e.set(n.id,{...n,revision:i.revision,updatedAt:i.updatedAt,author:i.author})}let o=!Yc(i,r);if(o&&(!Yc(r,n.blocks)||n.revision>this.saved.revision+1))throw Error(`stale`);let s=(o?i:n.blocks).map(n=>e.get(n.id)??t.get(n.id)??n);this.saved=n,this.current={...n,blocks:s},this.notify()}}return this.saved}flush(){return clearTimeout(this.timer),this.running?this.running:this.dirty?(this.error=``,this.running=this.drain().catch(e=>{throw this.error=e instanceof Error?e.message:`io-error`,e}).finally(()=>{this.running=void 0,this.notify()}),this.running):Promise.resolve(this.saved)}};function $c(e){return typeof e==`object`&&!!e&&e.nodeType===1}function el(e){let t=e.ownerDocument.getSelection();if(!t?.rangeCount)return;let n=t.getRangeAt(0);if(e.contains(n.commonAncestorContainer))return n}function tl(e){let t=e.startContainer.ownerDocument?.getSelection();t?.removeAllRanges(),t?.addRange(e)}let nl=new Set(`a abbr b bdi bdo br cite code data del dfn em i img ins kbd mark q s samp small span strong sub sup time u var wbr`.split(` `)),rl=new Set(`p h1 h2 h3 h4 h5 h6 li td th figcaption dt dd blockquote pre caption button label summary legend`.split(` `));function il(e){return nl.has(e.toLowerCase())}function al(e){return Array.from(e.children).every(e=>il(e.tagName))}function ol(e,t){if(e===t||!t.contains(e))return;let n=e.nodeType===Node.ELEMENT_NODE?e:e.parentElement;if(!n||n===t||!t.contains(n)||n.closest(`style, script`))return;let r=n;for(;il(r.tagName);){let e=r.parentElement;if(!e||e===t||!t.contains(e))break;if(il(e.tagName)||rl.has(e.tagName.toLowerCase())||al(e)){r=e;continue}break}if(il(r.tagName)||rl.has(r.tagName.toLowerCase())||al(r))return r}function sl(e,t){if(t.collapsed||!e.contains(t.commonAncestorContainer))return;let n=ol(t.startContainer,e),r=ol(t.endContainer,e);if(!(!n||n!==r)&&!n.closest(`[data-opaque],[data-slide]`))return n}function cl(e){if(e.nodeType===Node.TEXT_NODE)return e.nodeValue.length;if(e.nodeName===`STYLE`||e.nodeName===`SCRIPT`)return 0;if(e.nodeName===`BR`)return 1;let t=0;for(let n of e.childNodes)t+=cl(n);return t}function ll(e,t){let n=t;for(;n&&n!==e;){if(n.nodeName===`STYLE`||n.nodeName===`SCRIPT`)return!0;n=n.parentNode}return!1}function ul(e,t,n,r){if(!e.contains(t))return r;let i=t.nodeType===Node.TEXT_NODE?ll(e,t)?0:n:0;if(t.nodeType!==Node.TEXT_NODE&&!ll(e,t))for(let e=0;e<n;e++)i+=cl(t.childNodes[e]);for(;t!==e;){for(let e=t.previousSibling;e;e=e.previousSibling)i+=cl(e);t=t.parentNode}return i}function dl(e,t){let n=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);for(let r=n.nextNode();r;r=n.nextNode())if(!ll(e,r)){if(r.nodeType===Node.TEXT_NODE){if(t<=r.nodeValue.length)return[r,t];t-=r.nodeValue.length}else if(r.nodeName===`BR`){if(!t)return[r.parentNode,Array.prototype.indexOf.call(r.parentNode.childNodes,r)];t--}}return[e,e.childNodes.length]}function fl(e,t,n){let r=e.ownerDocument.createRange();return r.setStart(...dl(e,t)),r.setEnd(...dl(e,n)),r}let pl=typeof Intl<`u`&&typeof Intl.Segmenter==`function`?new Intl.Segmenter(void 0,{granularity:`grapheme`}):void 0;function ml(e,t){return t===0||t===e.length?!0:pl?pl.segment(e).containing(t)?.index===t:/^[\x00-\x7f]*$/.test(e)}function hl(e){return Array.from(e.querySelectorAll(`[data-block]`)).filter(e=>e.parentElement?.closest(`[data-block]`)===null)}function gl(e,t,n,r,i){let a=[];if(n.collapsed||!e.contains(n.commonAncestorContainer))return a;let o=new Map(t.map(e=>[e.id,e]));for(let t of hl(e)){let e=o.get(t.getAttribute(`data-block`));if(!e||!n.intersectsNode(t))continue;if(e.kind===`html`){if(!$c(t))continue;let o=Fs(e.html);if(!o.trim())continue;let s=ul(t,n.startContainer,n.startOffset,0),c=ul(t,n.endContainer,n.endOffset,o.length),l=o.slice(s,c);if(!l.trim())continue;if(!ml(o,s)||!ml(o,c))throw Error(i?`请选取完整字符`:`Select complete characters`);for(let t of r)if(!(t.blockId!==e.id||t.leafId!==e.id||c<=t.start||s>=t.end))throw t.start===s&&t.end===c?Error(i?`已引用`:`Already attached`):Error(i?`选区与已有引用重叠`:`Selection overlaps a reference`);a.push({rangeId:V(),blockId:e.id,baseRevision:e.revision,leafId:e.id,start:s,end:c,quote:l});continue}let s=_t(e),c=t.hasAttribute(`data-leaf`)?[t]:t.querySelectorAll(`[data-leaf]`);for(let[t,o]of Array.from(c).entries()){let c=s[t];if(!$c(o)||!c||!n.intersectsNode(o))continue;let l=vt(c),u=ul(o,n.startContainer,n.startOffset,0),d=ul(o,n.endContainer,n.endOffset,l.length),f=l.slice(u,d);if(f.trim()){if(!ml(l,u)||!ml(l,d))throw Error(i?`请选取完整字符`:`Select complete characters`);for(let t of r)if(!(t.blockId!==e.id||t.leafId!==c.id||d<=t.start||u>=t.end))throw t.start===u&&t.end===d?Error(i?`已引用`:`Already attached`):Error(i?`选区与已有引用重叠`:`Selection overlaps a reference`);a.push({rangeId:V(),blockId:e.id,baseRevision:e.revision,leafId:c.id,start:u,end:d,quote:f})}}}return a}function _l(e,t){let n=[],r=t;for(;r&&r!==e;){let e=r.parentElement;if(!e)break;let t=Array.prototype.indexOf.call(e.children,r);if(t<0)break;n.unshift(t),r=e}return{path:n,tag:t.nodeName.toLowerCase()}}function vl(e,t){let n=e;for(let e of t){let t=n.children[e];if(!$c(t))return;n=t}return n}let yl=new WeakMap;function bl(e){let t=[],n=0;for(let r of Array.from(e.children)){let e=r.nodeName.toLowerCase();if(e===`tr`)t.push(r),n+=r.children.length;else if(e===`thead`||e===`tbody`||e===`tfoot`)for(let e of Array.from(r.children))e.nodeName.toLowerCase()===`tr`&&(t.push(e),n+=e.children.length)}let r=yl.get(e);if(r&&r.rowCount===t.length&&r.cellCount===n)return r.grid;let i=Array.from({length:t.length},()=>[]),a=0,o=new Map;for(let e=0;e<t.length;e++){let n=0;for(let r of Array.from(t[e].children)){let t=r.nodeName.toLowerCase();if(t!==`th`&&t!==`td`)continue;let s=r;for(;i[e][n]!==void 0;)n++;let c=Math.max(1,s.colSpan||Number.parseInt(s.getAttribute(`colspan`)??`1`,10)||1),l=Math.max(1,s.rowSpan||Number.parseInt(s.getAttribute(`rowspan`)??`1`,10)||1),u={cell:s,originRow:e,originCol:n,colspan:c,rowspan:l};o.set(s,u);for(let t=0;t<l;t++){i[e+t]||(i[e+t]=[]);for(let r=0;r<c;r++)i[e+t][n+r]=u}n+=c,n>a&&(a=n)}}let s={rows:t,grid:i,colCount:a,findCell:e=>o.get(e),cellsInCol:e=>{let t=[],n=new Set;for(let r=0;r<i.length;r++){let a=i[r]?.[e];a&&!n.has(a.cell)&&(n.add(a.cell),t.push(a.cell))}return t}};return yl.set(e,{rowCount:t.length,cellCount:n,grid:s}),s}function xl(e,t,n,r,i,a,o,s){if(r===`table`)return Cl(e,t,n,o,s);let c=hl(e).find(e=>e.getAttribute(`data-block`)===t.id);if(!c||!$c(c)||!c.contains(n))return;let l=bl(n),u=_l(c,n),d=u.path.length>0?u.path:void 0;if(r===`row`){let e=l.rows[i];if(!e)return;let n=Array.from(e.children).filter(e=>e.nodeName.toLowerCase()===`th`||e.nodeName.toLowerCase()===`td`).map(e=>(e.textContent??``).trim()).join(` | `)||(s?`表格第 ${i+1} 行`:`Table row ${i+1}`);for(let e of o){if(e.blockId===t.id&&e.table?.scope===`row`&&e.table.rowIndex===i)throw Error(s?`第 ${i+1} 行已引用`:`Row ${i+1} already attached`);if(e.blockId===t.id&&(!e.table||e.table.scope===`table`))throw Error(s?`选区与已有表格引用重叠`:`Selection overlaps an existing table reference`)}let r=e.outerHTML.length<=16e3?e.outerHTML:void 0;return{rangeId:V(),blockId:t.id,leafId:t.id,baseRevision:t.revision,start:0,end:n.length,quote:n,...r?{html:r}:{},table:{scope:`row`,rowIndex:i,rowCount:l.rows.length,colCount:l.colCount,...d?{tablePath:d}:{}}}}if(r===`col`){let e=l.cellsInCol(a);if(e.length===0)return;let n=e.map(e=>(e.textContent??``).trim()).join(` / `)||(s?`表格第 ${a+1} 列`:`Table column ${a+1}`);for(let e of o){if(e.blockId===t.id&&e.table?.scope===`col`&&e.table.colIndex===a)throw Error(s?`第 ${a+1} 列已引用`:`Column ${a+1} already attached`);if(e.blockId===t.id&&(!e.table||e.table.scope===`table`))throw Error(s?`选区与已有表格引用重叠`:`Selection overlaps an existing table reference`)}let r=e.map((e,t)=>`<!-- row ${t+1} -->${e.outerHTML}`).join(`
`),i=r.length<=16e3?r:void 0;return{rangeId:V(),blockId:t.id,leafId:t.id,baseRevision:t.revision,start:0,end:n.length,quote:n,...i?{html:i}:{},table:{scope:`col`,colIndex:a,rowCount:l.rows.length,colCount:l.colCount,...d?{tablePath:d}:{}}}}let f=l.grid[i]?.[a];if(!f)return;let p=f.cell;if(t.kind===`table`&&p.dataset.leaf){let e=_t(t).find(e=>e.id===p.dataset.leaf);if(e){let n=vt(e);if(!n.trim())return;for(let r of o)if(r.blockId===t.id&&r.leafId===e.id&&r.start<n.length&&r.end>0)throw Error(s?`该单元格已引用`:`Cell already attached`);return{rangeId:V(),blockId:t.id,leafId:e.id,baseRevision:t.revision,start:0,end:n.length,quote:n,table:{scope:`cell`,rowIndex:i,colIndex:a,rowCount:l.rows.length,colCount:l.colCount}}}}let m=(p.textContent??``).trim()||(s?`第 ${i+1} 行第 ${a+1} 列`:`R${i+1}C${a+1}`),h=_l(c,p),g=p.outerHTML.length<=16e3?p.outerHTML:void 0;return{rangeId:V(),blockId:t.id,leafId:t.id,baseRevision:t.revision,start:0,end:m.length,quote:m,...g?{html:g}:{},domPath:h,table:{scope:`cell`,rowIndex:i,colIndex:a,rowCount:l.rows.length,colCount:l.colCount,...d?{tablePath:d}:{}}}}function Sl(e,t,n,r,i){if(t.kind===`table`){let e=Ps(t);if(!e.trim())return[];for(let e of r)if(e.blockId===t.id&&e.leafId===t.id)throw Error(i?`该表格已引用`:`Table already attached`);return[{rangeId:V(),blockId:t.id,leafId:t.id,baseRevision:t.revision,start:0,end:e.length,quote:e,table:{scope:`table`}}]}if(t.kind===`paragraph`||t.kind===`heading`||t.kind===`quote`||t.kind===`code`){let e=vt(t.leaf);if(!e.trim())return[];for(let n of r)if(n.blockId===t.id&&n.leafId===t.leaf.id&&n.start<e.length&&n.end>0)throw Error(i?`该区块已引用或与已有引用重叠`:`Block already attached or overlaps a reference`);return[{rangeId:V(),blockId:t.id,leafId:t.leaf.id,baseRevision:t.revision,start:0,end:e.length,quote:e}]}if(t.kind===`list`){let e=n.matches(`li[data-leaf]`)?n:n.closest(`li[data-leaf]`),a=e?.dataset.leaf?t.items.filter(t=>t.id===e.dataset.leaf):t.items,o=[];for(let e of a){let n=vt(e);if(n.trim()){for(let a of r)if(a.blockId===t.id&&a.leafId===e.id&&a.start<n.length&&a.end>0)throw Error(i?`该区块已引用或与已有引用重叠`:`Block already attached or overlaps a reference`);o.push({rangeId:V(),blockId:t.id,leafId:e.id,baseRevision:t.revision,start:0,end:n.length,quote:n})}}return o}if(t.kind===`html`){let a=hl(e).find(e=>e.getAttribute(`data-block`)===t.id);if(!a||!$c(a)||!a.contains(n))return[];let o=Fs(t.html),s=n.outerHTML.length<=16e3?n.outerHTML:void 0,c=_l(a,n),l=n.nodeName.toLowerCase()===`table`;if(!o.trim()&&(n.nodeName.toLowerCase()===`svg`||n.querySelector(`svg`)!==null)){let e=i?`[SVG 图表]`:`[SVG graphic]`;for(let e of r)if(e.blockId===t.id&&e.leafId===t.id)throw Error(i?`该图表已引用`:`Graphic already attached`);return[{rangeId:V(),blockId:t.id,leafId:t.id,baseRevision:t.revision,start:0,end:e.length,quote:e,...s?{html:s}:{},domPath:c}]}let u=ul(a,n,0,0),d=ul(a,n,n.childNodes.length,o.length),f=o.slice(u,d);if(!f.trim())return[];for(let e of r)if(!(e.blockId!==t.id||e.leafId!==t.id||d<=e.start||u>=e.end))throw e.start===u&&e.end===d?Error(i?`该区块已引用`:`Block already attached`):Error(i?`选区与已有引用重叠`:`Selection overlaps a reference`);return[{rangeId:V(),blockId:t.id,leafId:t.id,baseRevision:t.revision,start:u,end:d,quote:f,...s?{html:s}:{},domPath:c,...l?{table:{scope:`table`,...c.path.length>0?{tablePath:c.path}:{}}}:{}}]}return[]}function Cl(e,t,n,r,i){return Sl(e,t,n,r,i)[0]}function wl(e,t,n){let r=t.find(e=>e.id===n.blockId);if(!r||r.revision!==n.baseRevision)return;let i=Array.from(e.querySelectorAll(`[data-block]`)).find(e=>e.dataset.block===r.id);if(n.table&&i){let e=(n.table.tablePath?vl(i,n.table.tablePath):void 0)??(i.nodeName.toLowerCase()===`table`?i:i.querySelector(`table`));if(e&&e.nodeName.toLowerCase()===`table`){let t=bl(e);if(n.table.scope===`row`&&n.table.rowIndex!==void 0){let e=t.rows[n.table.rowIndex];if(e){let t=e.ownerDocument.createRange();return t.selectNodeContents(e),t}}else if(n.table.scope===`col`&&n.table.colIndex!==void 0){let e=t.cellsInCol(n.table.colIndex);if(e.length>0){let t=e[0].ownerDocument.createRange();return t.selectNodeContents(e[0]),t}}else if(n.table.scope===`cell`&&n.table.rowIndex!==void 0&&n.table.colIndex!==void 0){let e=t.grid[n.table.rowIndex]?.[n.table.colIndex]?.cell;if(e){let t=e.ownerDocument.createRange();return t.selectNodeContents(e),t}}else{let t=e.ownerDocument.createRange();return t.selectNodeContents(e),t}}}if(n.domPath&&i){let e=vl(i,n.domPath.path);if(e){let t=e.ownerDocument.createRange();return t.selectNodeContents(e),t}}if(r.kind===`table`&&n.leafId===r.id){if(i){let e=i.ownerDocument.createRange();return e.selectNodeContents(i),e}return}if(r.kind===`html`){let e=Fs(r.html);return n.leafId!==r.id||e.slice(n.start,n.end)!==n.quote?void 0:i?fl(i,n.start,n.end):void 0}let a=_t(r).find(e=>e.id===n.leafId);if(!a||vt(a).slice(n.start,n.end)!==n.quote)return;let o=Array.from(e.querySelectorAll(`[data-leaf]`)).find(e=>e.dataset.leaf===a.id&&e.closest(`[data-block]`)?.dataset.block===r.id);if(o)return fl(o,n.start,n.end)}function Tl(e,t){let n=[],r=e.clientWidth;for(let i of Array.from(e.querySelectorAll(`[data-block]`))){let e=i.dataset.block??``;if(!e)continue;let a=i.nodeName.toLowerCase();if(a!==`style`){if(r>0&&i.clientWidth>0&&i.scrollWidth>Math.max(i.clientWidth,r)+4&&a!==`pre`){let a=Math.round(i.scrollWidth-Math.max(i.clientWidth,r));n.push({kind:`overflow`,blockId:e,message:t?`区块 ${e} 存在横向溢出（超出 ${a}px），可能导致内容被截断或跑版`:`Block ${e} overflows horizontally by ${a}px`})}if(i.hasAttribute(`data-html`)){let r=(i.textContent??``).trim(),a=i.getBoundingClientRect();r.length>0&&a.width>0&&a.height===0&&n.push({kind:`collapsed`,blockId:e,message:t?`区块 ${e} 渲染高度塌陷为 0，存在可见内容被隐藏`:`Block ${e} collapsed to zero height despite having visible text`})}for(let r of Array.from(i.querySelectorAll(`img`)))(r.getAttribute(`src`)??``)&&r.complete&&r.naturalWidth===0&&n.push({kind:`broken-image`,blockId:e,message:t?`区块 ${e} 中存在无法加载的破图（alt: ${r.alt||`无`}）`:`Broken image detected in block ${e}`})}}return n}function El(e){if(!e.matches(`div,section,article,header,aside,dl,ul,ol`))return!1;let t=e.getAttribute(`style`)??``;if(/(?:border|background|box-shadow|display\s*:\s*(?:grid|flex))/i.test(t)||e.classList.length>0&&e.closest(`[data-html]`)!==null)return!0;try{let t=e.ownerDocument.defaultView?.getComputedStyle(e);if(!t)return!1;let n=Number.parseFloat(t.borderTopWidth)>0||Number.parseFloat(t.borderLeftWidth)>0,r=t.backgroundColor!==``&&t.backgroundColor!==`rgba(0, 0, 0, 0)`&&t.backgroundColor!==`transparent`||t.backgroundImage!==``&&t.backgroundImage!==`none`,i=t.boxShadow!==``&&t.boxShadow!==`none`,a=(t.display===`grid`||t.display===`flex`)&&e.children.length>=2;return n||r||i||a}catch{return!1}}function Dl(e){let t=e.nodeName.toLowerCase();if(t===`table`)return`table`;if(t===`svg`)return`svg`;if(t===`pre`)return`code`;if(e.matches(`.hero`))return`hero`;if(e.matches(`.stats,.grid-2,.grid-3,.grid-4`))return`grid`;if(e.matches(`.stat,.card,.frame`))return`card`;if(e.matches(`.callout,.summary-box,.banner,.pull-quote,blockquote`))return`callout`;let n=e.getAttribute(`style`)??``;return/display\s*:\s*(?:grid|flex)/i.test(n)&&e.children.length>=2?`grid`:`block`}function Ol(e,t){let n=e.closest(`[data-block]`),r=n?.dataset.block;if(!n||!r||!t.contains(n))return;let i=n.hasAttribute(`data-html`),a=[],o=e;for(;o&&t.contains(o);){let e=o;if((e.matches(`table,svg,figure,blockquote,pre,details,.hero,.stats,.stat,.card,.callout,.summary-box,.banner,.bar-chart,.pull-quote,.grid-2,.grid-3,.grid-4,.timeline,.steps,.checklist,.crosslist,.kv,.frame`)||i&&El(e))&&a.push(e),o===n)break;o=o.parentElement}if(a.length!==0)return{blockId:r,chain:a}}function kl(e,t){switch(e){case`table`:return t?`添加表格到对话`:`Add table to chat`;case`svg`:return t?`添加图表到对话`:`Add graphic to chat`;case`card`:return t?`添加卡片到对话`:`Add card to chat`;case`grid`:return t?`添加区块组到对话`:`Add group to chat`;case`callout`:return t?`添加提示块到对话`:`Add callout to chat`;case`hero`:return t?`添加封面块到对话`:`Add cover to chat`;case`code`:return t?`添加代码块到对话`:`Add code to chat`;default:return t?`添加该区块到对话`:`Add block to chat`}}let Al=new Map,jl=new Map;function Ml(e,t,n){let r=`${t}:${n}`,i=Al.get(r);if(i!==void 0)return Promise.resolve(i);let a=jl.get(r);if(a)return a;let o=e.getDocThumbnail(t,n).then(e=>{if(e){if(Al.size>=256){let e=Al.keys().next().value;e!==void 0&&Al.delete(e)}Al.set(r,e)}return e}).catch(()=>``).finally(()=>{jl.delete(r)});return jl.set(r,o),o}async function Nl(e,t,n,r){if(t.rawHtml!==void 0&&!r?.annotate)return t.rawHtml;let i=Uo(t.blocks),a=await Promise.all(i.map(async n=>[n,await Ml(e,t.workId,n)])),o=new Map(a);return is(t,n,e=>o.get(e)??``,r)}function Pl(e){return`<script>${`(function(){
var TOKEN=${JSON.stringify(e)};
try{window.localStorage}catch(e){
  var mk=function(){var s=Object.create(null);return{getItem:function(k){return Object.prototype.hasOwnProperty.call(s,k)?s[k]:null},setItem:function(k,v){s[String(k)]=String(v)},removeItem:function(k){delete s[k]},clear:function(){s=Object.create(null)},key:function(i){return Object.keys(s)[i]||null},get length(){return Object.keys(s).length}}};
  try{Object.defineProperty(window,'localStorage',{value:mk(),configurable:true})}catch(_){}
  try{Object.defineProperty(window,'sessionStorage',{value:mk(),configurable:true})}catch(_){}
}
function post(payload){payload.token=TOKEN;try{window.parent.postMessage(payload,'*')}catch(_){}}
var scrolledContainers=Object.create(null);
var scrollRestoreStop=null;
function readRootScroll(){
  var de=document.documentElement,b=document.body;
  var x=window.scrollX||window.pageXOffset||(de&&de.scrollLeft)||(b&&b.scrollLeft)||0;
  var y=window.scrollY||window.pageYOffset||(de&&de.scrollTop)||(b&&b.scrollTop)||0;
  return {x:x,y:y};
}
function snapshotContainers(){
  var out=[],keys=Object.keys(scrolledContainers);
  for(var i=0;i<keys.length&&out.length<8;i++){
    var sel=keys[i],v=scrolledContainers[sel];
    if(v&&(v.x>0||v.y>0))out.push({selector:sel,x:v.x,y:v.y});
  }
  return out;
}
function reportScroll(ev){
  if(ev&&ev.target&&ev.target.nodeType===1&&ev.target!==document.documentElement&&ev.target!==document.body){
    var el=ev.target;
    var sel=selectorOf(el);
    if(sel&&sel!=='body'){
      if((el.scrollLeft||0)>0||(el.scrollTop||0)>0){
        scrolledContainers[sel]={x:el.scrollLeft||0,y:el.scrollTop||0};
      }else{
        delete scrolledContainers[sel];
      }
    }
  }
  var root=readRootScroll();
  post({type:'ms-doc-scroll',x:root.x,y:root.y,containers:snapshotContainers()});
}
function applyScrollOnce(x,y,containers){
  var root=document.documentElement,b=document.body;
  var ok=true;
  if(x>0||y>0){
    try{window.scrollTo({left:x,top:y,behavior:'instant'})}catch(_){window.scrollTo(x,y)}
    if(root&&(root.scrollHeight>root.clientHeight||root.scrollWidth>root.clientWidth)){
      if(y>0&&Math.abs((window.scrollY||root.scrollTop||0)-y)>2)root.scrollTop=y;
      if(x>0&&Math.abs((window.scrollX||root.scrollLeft||0)-x)>2)root.scrollLeft=x;
    }
    if(b&&(b.scrollHeight>b.clientHeight||b.scrollWidth>b.clientWidth)){
      if(y>0&&Math.abs((window.scrollY||root.scrollTop||b.scrollTop||0)-y)>2)b.scrollTop=y;
      if(x>0&&Math.abs((window.scrollX||root.scrollLeft||b.scrollLeft||0)-x)>2)b.scrollLeft=x;
    }
    var now=readRootScroll();
    if((y>0&&Math.abs(now.y-y)>2)||(x>0&&Math.abs(now.x-x)>2))ok=false;
  }
  if(Array.isArray(containers)){
    for(var i=0;i<containers.length;i++){
      var item=containers[i];
      if(!item||typeof item.selector!=='string')continue;
      try{
        var el=document.querySelector(item.selector);
        if(!el){ok=false;continue}
        var prevB=el.style.scrollBehavior;
        el.style.scrollBehavior='auto';
        if(typeof item.x==='number')el.scrollLeft=item.x;
        if(typeof item.y==='number')el.scrollTop=item.y;
        el.style.scrollBehavior=prevB;
        if((item.y>0&&Math.abs(el.scrollTop-item.y)>2)||(item.x>0&&Math.abs(el.scrollLeft-item.x)>2))ok=false;
      }catch(_){}
    }
  }
  return ok;
}
function restoreScroll(x,y,containers){
  if(scrollRestoreStop){scrollRestoreStop();scrollRestoreStop=null}
  var root=document.documentElement;
  var prev=root.style.scrollBehavior;
  root.style.scrollBehavior='auto';
  var timers=[],rafId=0,done=false;
  function finish(){
    if(done)return;
    done=true;
    for(var i=0;i<timers.length;i++)clearTimeout(timers[i]);
    if(rafId&&window.cancelAnimationFrame)window.cancelAnimationFrame(rafId);
    window.removeEventListener('wheel',onUser,true);
    window.removeEventListener('touchstart',onUser,true);
    window.removeEventListener('pointerdown',onUser,true);
    window.removeEventListener('keydown',onUser,true);
    root.style.scrollBehavior=prev;
    scrollRestoreStop=null;
    post({type:'ms-doc-scroll-restored'});
  }
  function onUser(){finish()}
  scrollRestoreStop=finish;
  window.addEventListener('wheel',onUser,{passive:true,capture:true});
  window.addEventListener('touchstart',onUser,{passive:true,capture:true});
  window.addEventListener('pointerdown',onUser,{passive:true,capture:true});
  window.addEventListener('keydown',onUser,{passive:true,capture:true});
  applyScrollOnce(x,y,containers);
  if(window.requestAnimationFrame){
    rafId=window.requestAnimationFrame(function(){
      rafId=0;
      if(done)return;
      if(applyScrollOnce(x,y,containers)){finish();return}
      var delays=[60,180,420];
      for(var i=0;i<delays.length;i++){
        (function(isLast){
          timers.push(setTimeout(function(){
            if(done)return;
            if(applyScrollOnce(x,y,containers)||isLast)finish();
          },delays[i]));
        })(i===delays.length-1);
      }
    });
  }else{
    finish();
  }
}
window.addEventListener('scroll',reportScroll,{passive:true});
document.addEventListener('scroll',reportScroll,{passive:true,capture:true});
if(document.readyState==='complete')reportScroll();
else window.addEventListener('load',reportScroll);
window.addEventListener('error',function(ev){
  var msg=ev&&ev.message?String(ev.message):'Script error';
  post({type:'ms-doc-runtime-error',message:msg+(ev&&ev.lineno?' (L'+ev.lineno+')':'')});
},true);
window.addEventListener('unhandledrejection',function(ev){
  var r=ev&&ev.reason;
  var msg=r&&r.message?String(r.message):String(r||'Unhandled promise rejection');
  post({type:'ms-doc-runtime-error',message:msg});
});
var pickMode=false,overlay=null,tagEl=null,picked=null,parents=[],history=[];
function ensureOverlay(){
  if(overlay||!document.body)return;
  var st=document.createElement('style');
  st.textContent='.ms-int-ov{position:fixed;pointer-events:none;z-index:2147483646;border:2px dashed #2563eb;background:rgba(37,99,235,.08);border-radius:6px;display:none}.ms-int-tag{position:absolute;top:-22px;left:-2px;padding:1px 7px;border-radius:4px;background:#2563eb;color:#fff;font:600 11px/18px -apple-system,BlinkMacSystemFont,sans-serif;white-space:nowrap}[data-ms-picked]{outline:2px solid #2563eb!important;outline-offset:2px;border-radius:4px}';
  (document.head||document.documentElement).appendChild(st);
  overlay=document.createElement('div');overlay.className='ms-int-ov';
  tagEl=document.createElement('span');tagEl.className='ms-int-tag';
  overlay.appendChild(tagEl);document.body.appendChild(overlay);
}
function hideOverlay(){if(overlay)overlay.style.display='none'}
function cssEsc(s){return String(s).replace(/([^a-zA-Z0-9_-])/g,'\\\\$1')}
function selectorOf(el){
  if(!el||el.nodeType!==1)return 'body';
  if(el.id)return '#'+cssEsc(el.id);
  var parts=[],cur=el,depth=0;
  while(cur&&cur.nodeType===1&&cur!==document.body&&cur!==document.documentElement&&depth<6){
    if(cur.id){parts.unshift('#'+cssEsc(cur.id));break}
    var seg=cur.tagName.toLowerCase();
    var p=cur.parentElement;
    if(p){
      var sibs=Array.prototype.filter.call(p.children,function(c){return c.tagName===cur.tagName});
      if(sibs.length>1)seg+=':nth-of-type('+(sibs.indexOf(cur)+1)+')';
    }
    parts.unshift(seg);cur=p;depth++;
  }
  return parts.join(' > ')||'body';
}
function kindOf(el){
  var t=(el.tagName||'').toLowerCase();
  if(t==='table')return 'table';
  if(t==='svg')return 'svg';
  if(t==='pre')return 'code';
  var cls=String(el.className||'');
  if(/\\bcard\\b|\\bstat\\b/.test(cls))return 'card';
  if(/\\bgrid\\b|\\bstats\\b/.test(cls))return 'grid';
  if(/\\bhero\\b|\\btopbar\\b/.test(cls))return 'hero';
  if(/\\balert\\b|\\bcallout\\b/.test(cls))return 'callout';
  return 'block';
}
function clearPicked(){
  if(picked){try{picked.removeAttribute('data-ms-picked')}catch(_){}}
  picked=null;parents=[];history=[];
}
function emitPicked(el){
  reportScroll();
  if(picked&&picked!==el){try{picked.removeAttribute('data-ms-picked')}catch(_){}}
  picked=el;try{picked.setAttribute('data-ms-picked','1')}catch(_){}
  var r=el.getBoundingClientRect();
  var txt=(el.innerText||el.textContent||'').replace(/\\s+/g,' ').trim();
  if(!txt)txt='<'+el.tagName.toLowerCase()+'>';
  post({
    type:'ms-doc-pick',
    selector:selectorOf(el),
    tag:el.tagName.toLowerCase(),
    kind:kindOf(el),
    quote:txt.slice(0,1200),
    outerHtml:(el.outerHTML||'').slice(0,4000),
    rect:{top:r.top,left:r.left,right:r.right,bottom:r.bottom,width:r.width,height:r.height},
    hasParent:parents.length>0,
    hasInner:history.length>0
  });
}
function buildParents(el){
  var list=[],cur=el.parentElement;
  while(cur&&cur!==document.body&&cur!==document.documentElement&&list.length<8){
    if(cur.tagName!=='HTML'&&cur.tagName!=='BODY')list.push(cur);
    cur=cur.parentElement;
  }
  return list;
}
document.addEventListener('mousemove',function(ev){
  if(!pickMode)return;
  ensureOverlay();if(!overlay)return;
  var t=ev.target;
  if(!t||t.nodeType!==1||t===document.body||t===document.documentElement||t===overlay||overlay.contains(t)){hideOverlay();return}
  var r=t.getBoundingClientRect();
  overlay.style.display='block';
  overlay.style.top=r.top+'px';overlay.style.left=r.left+'px';
  overlay.style.width=r.width+'px';overlay.style.height=r.height+'px';
  if(tagEl)tagEl.textContent=t.tagName.toLowerCase()+(t.id?'#'+t.id:'');
},true);
document.addEventListener('click',function(ev){
  if(!pickMode)return;
  var t=ev.target;
  if(!t||t.nodeType!==1||t===document.body||t===document.documentElement)return;
  ev.preventDefault();ev.stopPropagation();
  hideOverlay();
  parents=buildParents(t);history=[];
  emitPicked(t);
},true);
function reportSelection(){
  if(pickMode)return;
  var sel=window.getSelection();
  if(!sel||sel.isCollapsed||!sel.rangeCount){post({type:'ms-doc-clear'});return}
  var quote=String(sel.toString()||'').trim();
  if(!quote){post({type:'ms-doc-clear'});return}
  var range=sel.getRangeAt(0);
  var r=range.getBoundingClientRect();
  if(r.width===0&&r.height===0)return;
  var node=range.commonAncestorContainer;
  var el=node&&node.nodeType===1?node:(node?node.parentElement:null);
  if(!el||el===document.documentElement)el=document.body;
  reportScroll();
  post({
    type:'ms-doc-select',
    selector:selectorOf(el),
    tag:(el&&el.tagName?el.tagName.toLowerCase():'div'),
    quote:quote.slice(0,1200),
    outerHtml:(el&&el.outerHTML?el.outerHTML.slice(0,4000):''),
    rect:{top:r.top,left:r.left,right:r.right,bottom:r.bottom,width:r.width,height:r.height}
  });
}
document.addEventListener('mouseup',function(){setTimeout(reportSelection,10)});
document.addEventListener('keyup',function(ev){
  if(ev.key==='Escape'){clearPicked();hideOverlay();post({type:'ms-doc-clear',escape:true});return}
  setTimeout(reportSelection,10);
});
window.addEventListener('message',function(e){
  if(e.source!==window.parent||!e.data)return;
  var d=e.data;
  if(d.type==='ms-doc-zoom'&&typeof d.zoom==='number'){
    document.documentElement.style.zoom=d.zoom===100?'':d.zoom+'%';
  }else if(d.type==='ms-doc-pick-mode'){
    pickMode=Boolean(d.enabled);
    if(!pickMode){hideOverlay();clearPicked()}
  }else if(d.type==='ms-doc-pick-step'&&picked){
    if(d.dir==='parent'&&parents.length){
      history.push(picked);
      emitPicked(parents.shift());
    }else if(d.dir==='inner'&&history.length){
      parents.unshift(picked);
      emitPicked(history.pop());
    }
  }else if(d.type==='ms-doc-clear'){
    clearPicked();hideOverlay();
    try{var s=window.getSelection();if(s)s.removeAllRanges()}catch(_){}
  }else if(d.type==='ms-doc-reveal'&&typeof d.selector==='string'){
    try{
      var el=document.querySelector(d.selector);
      if(el){
        el.scrollIntoView({block:'center',behavior:'smooth'});
        if(el.animate)el.animate([{outline:'3px solid #d09c2e',outlineOffset:'3px'},{outline:'3px solid transparent',outlineOffset:'3px'}],{duration:900});
      }
    }catch(_){}
  }else if(d.type==='ms-doc-restore-scroll'){
    restoreScroll(Number(d.x)||0,Number(d.y)||0,Array.isArray(d.containers)?d.containers:[]);
  }
});
})();`.replace(/<\/script/gi,`<\\/script`)}<\/script>`}function Fl(e,t=`preview`){let n=Pl(t);return/<head(?:\s[^>]*)?>/i.test(e)?e.replace(/<head(?:\s[^>]*)?>/i,e=>`${e}${n}`):/<html(?:\s[^>]*)?>/i.test(e)?e.replace(/<html(?:\s[^>]*)?>/i,e=>`${e}<head>${n}</head>`):`${n}${e}`}let Il=d.default.forwardRef(function({html:e,title:t,zh:n,zoom:r=100,revision:i=1,pickMode:a=!1,onPickModeChange:o,onRuntimeError:s,onAppend:c},l){let u=(e,t)=>n?e:t,p=(0,d.useRef)(null),m=(0,d.useRef)(null),h=(0,d.useMemo)(()=>V(),[]),g=(0,d.useMemo)(()=>Fl(e,h),[e,h]),[_,v]=(0,d.useState)(),y=(0,d.useRef)({x:0,y:0,containers:[]}),b=(0,d.useRef)(!1),x=(0,d.useRef)(e);x.current!==e&&(x.current=e,b.current=y.current.x>0||y.current.y>0||y.current.containers.length>0);let S=(0,d.useCallback)(e=>{try{m.current?.contentWindow?.postMessage(e,`*`)}catch{}},[]),C=(0,d.useCallback)(()=>{let e=y.current;(e.x>0||e.y>0||e.containers.length>0)&&S({type:`ms-doc-restore-scroll`,x:e.x,y:e.y,containers:e.containers})},[S]);(0,d.useImperativeHandle)(l,()=>({reveal(e){S({type:`ms-doc-reveal`,selector:e})}}),[S]);let w=(0,d.useCallback)(()=>{S({type:`ms-doc-zoom`,zoom:r}),S({type:`ms-doc-pick-mode`,enabled:a})},[S,r,a]);(0,d.useEffect)(()=>{w()},[w]),(0,d.useEffect)(()=>{v(void 0)},[e]),(0,d.useEffect)(()=>{if(!b.current)return;let e=window.setTimeout(()=>{b.current=!1},1200);return()=>window.clearTimeout(e)},[e]),(0,d.useEffect)(()=>{let e=e=>{let t=m.current?.contentWindow;if(!t||e.source!==t)return;let n=e.data;if(!(!n||typeof n!=`object`||n.token!==h)){if(n.type===`ms-doc-runtime-error`&&typeof n.message==`string`){s?.(n.message);return}if(n.type===`ms-doc-scroll-restored`){b.current=!1;return}if(n.type===`ms-doc-scroll`){if(b.current)return;let e=(Array.isArray(n.containers)?n.containers:[]).filter(e=>!!(e&&typeof e==`object`&&typeof e.selector==`string`&&typeof e.x==`number`&&typeof e.y==`number`)).slice(0,8);y.current={x:typeof n.x==`number`?n.x:0,y:typeof n.y==`number`?n.y:0,containers:e};return}if(n.type===`ms-doc-clear`){v(void 0),n.escape===!0&&o?.(!1);return}if((n.type===`ms-doc-select`||n.type===`ms-doc-pick`)&&typeof n.selector==`string`&&typeof n.tag==`string`&&typeof n.quote==`string`&&n.quote.trim().length>0){let e=n.rect,t=p.current?.getBoundingClientRect(),r=m.current?.getBoundingClientRect(),i=(r&&t?r.top-t.top:0)+(typeof e?.top==`number`?e.top:24),a=(r&&t?r.left-t.left:0)+(typeof e?.left==`number`?e.left:24)+(typeof e?.width==`number`?e.width/2:0),o=Math.max(8,i>44?i-38:i+(typeof e?.bottom==`number`&&typeof e?.top==`number`?e.bottom-e.top+8:28)),s=Math.max(80,Math.min((t?.width??600)-80,a)),c=typeof n.kind==`string`?n.kind:`block`,l=[`table`,`svg`,`card`,`grid`,`callout`,`hero`,`code`,`block`].includes(c)?c:`block`;v({mode:n.type===`ms-doc-pick`?`pick`:`select`,selector:n.selector,tag:n.tag,kind:l,quote:n.quote.trim(),outerHtml:typeof n.outerHtml==`string`?n.outerHtml:``,hasParent:!!n.hasParent,hasInner:!!n.hasInner,top:o,left:s})}}};return window.addEventListener(`message`,e),()=>window.removeEventListener(`message`,e)},[h,o,s]);let T=()=>{if(!_||!c)return;let e=V(),t={rangeId:e,blockId:`__raw__`,leafId:`__raw__`,baseRevision:i,start:0,end:_.quote.length,quote:_.quote,interactive:{selector:_.selector,tag:_.tag,kind:_.mode===`pick`?_.kind:`text`,..._.outerHtml?{outerHtml:_.outerHtml}:{}}},n=new Map([[e,_.mode===`pick`?_.kind:`text`]]);c([t],[],void 0,n),v(void 0),S({type:`ms-doc-clear`}),_.mode===`pick`&&o?.(!1)},E=!!(_&&_.mode===`pick`&&(_.hasParent||_.hasInner));return(0,f.jsxs)(`div`,{className:`ms-doc-reader`,"data-reader":`interactive`,ref:p,children:[(0,f.jsx)(`iframe`,{ref:m,className:`ms-doc-reader-frame`,title:n?`交互预览 · ${t}`:`Interactive preview · ${t}`,srcDoc:g,sandbox:`allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox`,referrerPolicy:`no-referrer`,onLoad:()=>{w(),C()}}),_&&c&&(0,f.jsxs)(`div`,{className:`ms-doc-reader-bar`,role:`group`,"aria-label":u(`选区操作`,`Selection`),style:{top:_.top,left:_.left},children:[(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-reader-bar-add`,onMouseDown:e=>{e.preventDefault(),e.stopPropagation(),T()},onClick:e=>{e.detail===0&&T()},children:_.mode===`pick`?kl(_.kind,n):u(`添加到对话`,`Add to chat`)}),E&&(0,f.jsx)(`span`,{className:`ms-doc-reader-bar-rule`,"aria-hidden":`true`}),_.mode===`pick`&&_.hasParent&&(0,f.jsx)(`button`,{type:`button`,onMouseDown:e=>{e.preventDefault(),e.stopPropagation(),S({type:`ms-doc-pick-step`,dir:`parent`})},onClick:e=>{e.detail===0&&S({type:`ms-doc-pick-step`,dir:`parent`})},children:u(`选父级`,`Parent`)}),_.mode===`pick`&&_.hasInner&&(0,f.jsx)(`button`,{type:`button`,onMouseDown:e=>{e.preventDefault(),e.stopPropagation(),S({type:`ms-doc-pick-step`,dir:`inner`})},onClick:e=>{e.detail===0&&S({type:`ms-doc-pick-step`,dir:`inner`})},children:u(`返回子级`,`Inner`)})]})]})});function Ll(e){let t=URL.createObjectURL(new Blob([e],{type:`text/html;charset=utf-8`})),n=document.createElement(`a`);n.href=t,n.target=`_blank`,n.rel=`noopener noreferrer`,n.click(),window.setTimeout(()=>URL.revokeObjectURL(t),6e4)}function Rl(){let e=e=>{let t=e.trim();if(t.length===0)return;if(t.startsWith(`#`)){let e=t.slice(1),n=e.length===3?[...e].map(e=>e+e).join(``):e;if(n.length<6)return;let r=[0,2,4].map(e=>Number.parseInt(n.slice(e,e+2),16));return r.some(Number.isNaN)?void 0:(r[0]*.299+r[1]*.587+r[2]*.114)/255}let n=/rgba?\(([^)]+)\)/.exec(t);if(n===null)return;let r=(n[1]??``).split(/[\s,/]+/).slice(0,3).map(Number);if(!(r.length<3||r.some(Number.isNaN)))return(r[0]*.299+r[1]*.587+r[2]*.114)/255};try{let t=e(getComputedStyle(document.documentElement).getPropertyValue(`--dsw-alias-bg-base`)),n=e(getComputedStyle(document.body).backgroundColor),r=t??n;if(r!==void 0)return r<.5?`dark`:`light`}catch{}return window.matchMedia?.(`(prefers-color-scheme: dark)`).matches===!0?`dark`:`light`}function zl(e){return e.blocks.every(e=>e.kind===`paragraph`&&e.leaf.runs.every(e=>`break`in e?!1:e.text.trim().length===0))}function Bl(e,t,n){let r=Rl(),i=e.replace(`<html `,`<html data-doc-theme="${r}" `).replace(`</style>`,`
::highlight(doc-ref){background:color-mix(in srgb,var(--doc-accent,#2563eb) 26%,transparent)}
img{cursor:zoom-in;transition:outline-color .15s ease}
img[data-asset]{cursor:pointer}
img[data-attached],table[data-attached],[data-attached]{outline:2px solid #d09c2e;outline-offset:3px}
[data-picked]{outline:2px solid var(--doc-accent,#2563eb)!important;outline-offset:2px;border-radius:6px}
td[data-picked],th[data-picked]{background:color-mix(in srgb,var(--doc-accent,#2563eb) 14%,transparent)!important}
tr[data-picked]>td,tr[data-picked]>th{background:color-mix(in srgb,var(--doc-accent,#2563eb) 14%,transparent)!important}
.ms-pick-overlay{position:fixed;pointer-events:none;z-index:9999;border:2px dashed var(--doc-accent,#2563eb);background:color-mix(in srgb,var(--doc-accent,#2563eb) 7%,transparent);border-radius:6px;transition:top .06s ease,left .06s ease,width .06s ease,height .06s ease;display:none}
.ms-pick-tag{position:absolute;top:-22px;left:-2px;padding:1px 7px;border-radius:4px;background:var(--doc-accent,#2563eb);color:#fff;font:600 11px/18px -apple-system,BlinkMacSystemFont,sans-serif;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.16)}
.doc-empty-hint{margin:2.4em 0;padding:1.8em 1.6em;border-radius:16px;border:1.5px dashed var(--doc-line);background:var(--doc-wash);text-align:center;color:var(--doc-ink-faint);font-size:.95em;line-height:1.75}
.doc-empty-hint strong{display:block;margin-bottom:.35em;color:var(--doc-ink-soft);font-size:1.05em}
html.ms-patching .doc-content>*{content-visibility:visible!important}
</style>`).replace(/<a ([^>]*href="(?:https?:|mailto:))/gi,`<a target="_blank" rel="noopener noreferrer" $1`);if(zl(t)){let e=n?`<div class="doc-empty-hint"><strong>准备开始创作</strong>在左侧向写作助手描述你想生成的文档，AI 会自动排版出色彩丰富、层次清晰的 HTML 页面。<br>生成后，选中同一段落中的文字可直接「人工修改」，或「添加到对话」继续局部修改。</div>`:`<div class="doc-empty-hint"><strong>Ready to create</strong>Describe the document you want in the chat panel. Select text in one paragraph to edit it yourself, or add any passage to the chat.</div>`;i=i.replace(`<div class="doc-content">`,`<div class="doc-content">${e}`)}return i}function Vl(e,t,n,r,i){let a=e.querySelector(t),o=n.querySelector(t);if(!(!a&&!o)){if(a&&!o){a.remove();return}if(!a&&o){let t=r&&r.parentNode===e?r:null;e.insertBefore(i.importNode(o,!0),t);return}a&&o&&a.outerHTML!==o.outerHTML&&a.replaceWith(i.importNode(o,!0))}}let Hl=/\sdata-(?:attached|picked)(?:="[^"]*")?/g;function Ul(e){return e.outerHTML.replace(Hl,``)}function Wl(e,t,n,r){let i=e.dataset?.block;if(i&&n&&r){let a=n.get(i),o=r.get(i);if(a!==void 0&&a===o&&e.tagName===t.tagName)return!0}return e.outerHTML===t.outerHTML||Ul(e)===Ul(t)}function Gl(e,t){let n=new Set;for(let r of Array.from(t.attributes))r.name===`data-attached`||r.name===`data-picked`||(n.add(r.name),e.getAttribute(r.name)!==r.value&&e.setAttribute(r.name,r.value));for(let t of Array.from(e.attributes))t.name===`data-attached`||t.name===`data-picked`||n.has(t.name)||e.removeAttribute(t.name)}function Kl(e,t,n,r,i){let a=e.querySelector(`.doc-slide-stage`),o=t.querySelector(`.doc-slide-stage`);if(!a||!o)return!1;Gl(e,t);let s=e.querySelector(`.doc-slide-num`),c=t.querySelector(`.doc-slide-num`);s&&c&&s.textContent!==c.textContent&&(s.textContent=c.textContent);let l=e.querySelector(`.doc-slide-topbar`),u=t.querySelector(`.doc-slide-topbar`);if(l&&u&&Ul(l)!==Ul(u))if(s&&c&&l.children.length===u.children.length)for(let e=0;e<l.children.length;e++){let t=l.children[e],r=u.children[e];t!==s&&Ul(t)!==Ul(r)&&t.replaceWith(n.importNode(r,!0))}else l.replaceWith(n.importNode(u,!0));Gl(a,o);let d=(e,t)=>{if(e.classList.contains(`doc-slide-flow`))return`flow`;if(e.dataset?.block)return`blk:${e.dataset.block}`;let n=e.querySelector(`[data-block]`)?.dataset.block;return e.classList.contains(`doc-slide-box`)?n?`box:${n}`:`box-idx:${t}`:`idx:${t}`},f=new Map;Array.from(a.children).forEach((e,t)=>{let n=e;f.set(d(n,t),n)});let p=a.firstChild;for(Array.from(o.childNodes).forEach((e,t)=>{if(e.nodeType===1){let o=e,s=d(o,t),c=f.get(s);if(c){if(f.delete(s),c.classList.contains(`doc-slide-box`)&&o.classList.contains(`doc-slide-box`)||c.classList.contains(`doc-slide-flow`)&&o.classList.contains(`doc-slide-flow`)){Gl(c,o),ql(c,o,n,r,i),c===p?p=p.nextSibling:a.insertBefore(c,p);return}if(Wl(c,o,r,i)){c===p?p=p.nextSibling:a.insertBefore(c,p);return}}}a.insertBefore(n.importNode(e,!0),p)});p;){let e=p.nextSibling;a.removeChild(p),p=e}return Vl(e,`.doc-slide-notes`,t,null,n),!0}function ql(e,t,n,r,i){let a=new Map;for(let t of Array.from(e.children)){let e=t,n=e.dataset?.block??e.dataset?.slideFrame;n&&!a.has(n)&&a.set(n,e)}let o=e.firstChild;for(let s of Array.from(t.childNodes)){if(s.nodeType===1){let t=s,c=t.dataset?.block??t.dataset?.slideFrame;if(c){let s=a.get(c);if(s){if(s.dataset?.slideFrame&&t.dataset?.slideFrame){if(Kl(s,t,n,r,i)){a.delete(c),s===o?o=o.nextSibling:e.insertBefore(s,o);continue}}else if(Wl(s,t,r,i)){a.delete(c),s===o?o=o.nextSibling:e.insertBefore(s,o);continue}}}if(o&&o.nodeType===1&&Wl(o,t,r,i)){o=o.nextSibling;continue}}else if(o&&o.nodeType===s.nodeType&&o.textContent===s.textContent){o=o.nextSibling;continue}e.insertBefore(n.importNode(s,!0),o)}for(;o;){let t=o.nextSibling;e.removeChild(o),o=t}}function Jl(e,t,n,r){if(typeof DOMParser>`u`||!e.head||!e.body)return!1;let i=e.querySelector(`.doc-shell`),a=i?.querySelector(`.doc-sheet`),o=a?.querySelector(`.doc-content`);if(!i||!a||!o)return!1;let s=new DOMParser().parseFromString(t,`text/html`),c=s.querySelector(`.doc-shell`),l=c?.querySelector(`.doc-sheet`),u=l?.querySelector(`.doc-content`);if(!c||!l||!u)return!1;let d=e.defaultView,f=d?d.scrollX:e.documentElement.scrollLeft,p=d?d.scrollY:e.documentElement.scrollTop,m,h=0;if(p>4)for(let e of Array.from(o.querySelectorAll(`[data-block]`))){let t=e.dataset?.block;if(!t)continue;let n=e.getBoundingClientRect();if(n.bottom>8){m=t,h=n.top;break}}for(let t of[`lang`,`data-doc-style`,`data-doc-theme`,`data-doc-format`]){let n=s.documentElement.getAttribute(t);n===null?e.documentElement.removeAttribute(t):e.documentElement.getAttribute(t)!==n&&e.documentElement.setAttribute(t,n)}e.title!==s.title&&(e.title=s.title);let g=Array.from(e.head.querySelectorAll(`style`)),_=Array.from(s.head.querySelectorAll(`style`));if(!(g.length===_.length&&g.every((e,t)=>e.textContent===_[t].textContent))){for(let t=0;t<_.length;t++){let n=_[t].textContent??``;g[t]?g[t].textContent!==n&&(g[t].textContent=n):e.head.appendChild(e.importNode(_[t],!0))}for(let e=_.length;e<g.length;e++)g[e].remove()}let v=c.getAttribute(`data-toc`);v===null?i.removeAttribute(`data-toc`):i.getAttribute(`data-toc`)!==v&&i.setAttribute(`data-toc`,v);let y=e.documentElement.style.scrollBehavior;e.documentElement.style.scrollBehavior=`auto`,e.documentElement.classList.add(`ms-patching`),Vl(i,`:scope > .doc-toc`,c,a,e),Vl(a,`:scope > .doc-meta`,l,a.firstChild,e);let b=()=>a.querySelector(`:scope > .doc-meta`)?.nextSibling??a.firstChild;Vl(a,`:scope > .doc-doc-title`,l,b(),e),Vl(a,`:scope > .doc-toc-inline`,l,a.querySelector(`:scope > .doc-doc-title`)?.nextSibling??b(),e),ql(o,u,e,n,r);let x=p,S=()=>{!d||typeof d.scrollTo!=`function`||(Math.abs(d.scrollY-x)>.5||Math.abs(d.scrollX-f)>.5)&&d.scrollTo(f,x)};if(d&&typeof d.scrollTo==`function`){if(p>4&&m){let e=Array.from(o.querySelectorAll(`[data-block]`)).find(e=>e.dataset?.block===m);if(e){let t=e.getBoundingClientRect().top-h;Math.abs(t)>.5&&(x=Math.max(0,d.scrollY+t))}}S()}let C=()=>{e.documentElement.classList.remove(`ms-patching`),e.documentElement.style.scrollBehavior=`auto`,S()};if(d&&typeof d.requestAnimationFrame==`function`&&(p>4||f>0)){let t=!1,n=()=>{t=!0};d.addEventListener?.(`wheel`,n,{passive:!0,capture:!0}),d.addEventListener?.(`touchstart`,n,{passive:!0,capture:!0}),d.addEventListener?.(`pointerdown`,n,{passive:!0,capture:!0}),d.addEventListener?.(`keydown`,n,{passive:!0,capture:!0});let r=()=>{d.removeEventListener?.(`wheel`,n,!0),d.removeEventListener?.(`touchstart`,n,!0),d.removeEventListener?.(`pointerdown`,n,!0),d.removeEventListener?.(`keydown`,n,!0),e.documentElement.style.scrollBehavior=y};d.requestAnimationFrame(()=>{t||S(),C();let e=0,n=()=>{if(t){r();return}S(),e+=1,e<8?d.requestAnimationFrame(n):r()};d.requestAnimationFrame(n)})}else C(),e.documentElement.style.scrollBehavior=y;return!0}function Yl(e,t){let n=e.nodeName.toLowerCase();if(n===`img`)return t?`图片`:`Image`;if(n===`td`||n===`th`){let n=e.closest(`table`);if(n){let r=bl(n).findCell(e);if(r)return t?`表格 · 第 ${r.originRow+1} 行 第 ${r.originCol+1} 列`:`Table · R${r.originRow+1}C${r.originCol+1}`}return t?`表格单元格`:`Table cell`}if(n===`table`)return t?`表格`:`Table`;if(n===`svg`)return t?`SVG 图表`:`SVG graphic`;if(n===`pre`)return t?`代码块`:`Code`;if(n===`p`)return t?`段落`:`Paragraph`;if(/^h[1-6]$/.test(n))return t?`标题 (${n.toUpperCase()})`:`Heading (${n.toUpperCase()})`;if(n===`ul`||n===`ol`)return t?`列表`:`List`;switch(Dl(e)){case`card`:return t?`卡片`:`Card`;case`grid`:return t?`区块组`:`Grid`;case`callout`:return t?`提示块`:`Callout`;case`hero`:return t?`封面块`:`Cover`;default:return t?`区块`:`Block`}}function Xl(e,t){switch(e.scope){case`row`:return t?`添加第 ${e.rowIndex+1} 行到对话`:`Add row ${e.rowIndex+1}`;case`col`:return t?`添加第 ${e.colIndex+1} 列到对话`:`Add col ${e.colIndex+1}`;case`cell`:return t?`添加单元格到对话`:`Add cell`;default:return t?`添加表格到对话`:`Add table to chat`}}let Zl=d.default.memo(d.default.forwardRef(function({api:e,doc:t,title:n,zh:r,zoom:i=100,ranges:a=[],images:o=[],pickMode:s=!1,onPickModeChange:c,onLayoutIssue:l,onAppend:u,onManualEdit:p},m){let h=(e,t)=>r?e:t,[g,_]=(0,d.useState)(`loading`),[v,y]=(0,d.useState)(),[b,x]=(0,d.useState)(),[S,C]=(0,d.useState)(),[w,T]=(0,d.useState)(),[E,ee]=(0,d.useState)(),[D,O]=(0,d.useState)(``),[k,A]=(0,d.useState)(!1),[te,ne]=(0,d.useState)(),[re,j]=(0,d.useState)(!1),M=(0,d.useRef)(null),ie=(0,d.useRef)(null),N=(0,d.useRef)(void 0),P=(0,d.useRef)(t),ae=(0,d.useRef)(a),oe=(0,d.useRef)(o),se=(0,d.useRef)(u),ce=(0,d.useRef)(l),le=(0,d.useRef)(c),ue=(0,d.useRef)(s),F=(0,d.useRef)(void 0),de=(0,d.useRef)(void 0),I=(0,d.useRef)(void 0),fe=(0,d.useRef)(!1),pe=(0,d.useRef)(!1),me=(0,d.useRef)(void 0),L=(0,d.useRef)(void 0),he=(0,d.useRef)(g),R=(0,d.useRef)(()=>{}),ge=(0,d.useRef)(void 0);he.current=g,P.current=t,ae.current=a,oe.current=o,se.current=u,ce.current=l,le.current=c,ue.current=s,F.current=b,de.current=S,I.current=w;let _e=()=>{try{return ie.current?.contentDocument??void 0}catch{return}},ve=()=>_e()?.querySelector(`.doc-content`)??void 0,ye=(0,d.useCallback)(()=>{let e=_e(),t=ve();if(!e||!t)return;let n=F.current,r=de.current,i=I.current;for(let e of Array.from(t.querySelectorAll(`[data-picked]`)))delete e.dataset.picked;let a=new Set(oe.current.map(e=>e.assetId)),o=new Set(oe.current.map(e=>e.blockId));for(let e of Array.from(t.querySelectorAll(`img`))){let t=e.dataset.asset??``,r=e.closest(`[data-block]`),i=r?.dataset.block??``,s=e.currentSrc||e.getAttribute(`src`)||``,c=r?.hasAttribute(`data-html`)?_l(r,e):void 0,l=c?`${i}:${c.path.join(`.`)}`:t||`${i}:${s}`;t&&a.has(t)||!t&&i&&o.has(i)?e.dataset.attached=``:delete e.dataset.attached,n?.key===l&&(e.dataset.picked=``)}let s=new Set(ae.current.filter(e=>e.leafId===e.blockId).map(e=>e.blockId));for(let e of Array.from(t.querySelectorAll(`table`))){let t=e.closest(`[data-block]`)?.dataset.block??``;t&&s.has(t)?e.dataset.attached=``:delete e.dataset.attached}if(r?.element&&t.contains(r.element)&&(r.element.dataset.picked=``),i&&t.contains(i.table)){let e=bl(i.table);if(i.scope===`table`)i.table.dataset.picked=``;else if(i.scope===`row`){let t=e.rows[i.rowIndex];t&&(t.dataset.picked=``)}else if(i.scope===`col`)for(let t of e.cellsInCol(i.colIndex))t.dataset.picked=``;else{let t=e.grid[i.rowIndex]?.[i.colIndex]?.cell;t&&(t.dataset.picked=``)}}let c=e.defaultView,l=c?.CSS?.highlights,u=c?.Highlight??globalThis.Highlight;if(!l||!u)return;let d=ae.current.map(e=>wl(t,P.current.blocks,e)).filter(e=>e!==void 0);d.length>0?l.set(`doc-ref`,new u(...d)):l.delete(`doc-ref`)},[]);(0,d.useImperativeHandle)(m,()=>({reveal(e){let t=ve();if(!t)return;let n=ae.current.find(t=>t.rangeId===e);if(n){let e=wl(t,P.current.blocks,n);e&&(tl(e),(e.startContainer.nodeType===1?e.startContainer:e.startContainer.parentElement)?.scrollIntoView({block:`center`,behavior:`smooth`}));return}let r=oe.current.find(t=>t.refId===e);r&&(t.querySelector(`img[data-asset="${CSS.escape(r.assetId)}"]`)??t.querySelector(`[data-block="${CSS.escape(r.blockId)}"] img`))?.scrollIntoView({block:`center`,behavior:`smooth`})}}));let be=(0,d.useRef)(new Map);(0,d.useEffect)(()=>{let i=!0,a=L.current===t.workId&&he.current!==`loading`&&he.current!==`error`;a||(be.current=new Map,_(`loading`),y(void 0),A(!1),ne(void 0),j(!1),pe.current=!1,x(void 0),C(void 0),T(void 0));let o=new Map(t.blocks.map(e=>[e.id,e.revision]));return Nl(e,t,n,{annotate:!0,trusted:!0}).then(e=>{if(!i)return;let n=Bl(e,t,r);if(a){N.current=void 0,y(void 0),A(!1),ne(void 0),j(!1),pe.current=!1,x(void 0),C(void 0),T(void 0);let e=_e();if(e&&Jl(e,n,be.current,o)){be.current=o,R.current();return}let t=e?.defaultView;t&&(t.scrollX>0||t.scrollY>0)&&(ge.current={x:t.scrollX,y:t.scrollY})}L.current=t.workId,be.current=o,_(n)},()=>{i&&(L.current=void 0,be.current=new Map,_(`error`))}),()=>{i=!1}},[e,t,n,r]);let xe=(0,d.useCallback)(e=>{let t=M.current,n=ie.current;if(!t||!n)return;let r=t.getBoundingClientRect(),i=n.getBoundingClientRect();if(e.width===0&&e.height===0){y(void 0);return}let a=i.top-r.top+e.top-50,o=Math.max(8,Math.min(r.height-52,a<8?i.top-r.top+e.bottom+8:a)),s=Math.min(170,Math.max(8,r.width/2)),c=i.left-r.left+e.left+e.width/2,l=Math.max(s,Math.min(Math.max(s,r.width-s),c)),u={top:Math.round(o),left:Math.round(l)};me.current=u,y(e=>e&&e.top===u.top&&e.left===u.left?e:u)},[]),Se=(0,d.useCallback)((e=!0)=>{if(pe.current)return;let t=ve();if(!t){y(void 0),A(!1);return}let n=el(t);if(n&&!n.collapsed&&n.toString().trim().length>0){if(N.current=n.cloneRange(),F.current&&x(void 0),de.current&&C(void 0),I.current&&T(void 0),e){let e=!1;try{sl(t,n)&&(e=gl(t,P.current.blocks,n,[],r).length===1)}catch{e=!1}A(e)}let i=n.getBoundingClientRect(),a=(i.width===0&&i.height===0?n.getClientRects()[0]:void 0)??i;a.width===0&&a.height===0?xe({top:48,left:48,width:120,height:20,right:168,bottom:68,x:48,y:48,toJSON(){return{}}}):xe(a);return}N.current=void 0,A(!1),!F.current&&!de.current&&!I.current&&y(void 0)},[xe,r]),Ce=(0,d.useCallback)(async()=>{if(fe.current)return;fe.current=!0;let t=se.current,n=ve();if(!t||!n){fe.current=!1;return}O(``);try{let i=F.current;if(i){let n=P.current.blocks.find(e=>e.id===i.blockId);if(!n)return;let r=i.domPath?`${n.id}:${i.domPath.path.join(`.`)}`:n.id;if(oe.current.some(e=>(e.domPath?`${e.blockId}:${e.domPath.path.join(`.`)}`:e.blockId)===r))throw Error(h(`该图片已引用`,`Image already attached`));if(oe.current.length>=4)throw Error(h(`最多引用 4 张图`,`Limit: four images`));let a=[1,2,3,4].find(e=>!oe.current.some(t=>t.ordinal===e));if(n.kind===`image`&&i.assetId){let r=await e.getDocAsset(P.current.workId,n.assetId);x(void 0),y(void 0),t([],[{...r,alt:n.alt,ordinal:a,refId:V(),blockId:n.id,baseRevision:n.revision}]);return}if(n.kind===`html`){let e=/^data:(image\/(?:png|jpeg|webp));base64,/i.exec(i.src)?.[1]?.toLowerCase()??`image/png`,r=V(),o={refId:r,ordinal:a,blockId:n.id,baseRevision:n.revision,assetId:i.assetId||n.id,sha256:i.assetId&&/^[a-f0-9]{64}$/i.test(i.assetId)?i.assetId.toLowerCase():`0`.repeat(64),mime:e,width:Math.max(1,Math.round(i.width)),height:Math.max(1,Math.round(i.height)),alt:i.alt,...i.domPath?{domPath:i.domPath}:{}},s=i.src?new Map([[r,i.src]]):void 0;x(void 0),y(void 0),t([],[o],s);return}return}let a=I.current;if(a){let e=P.current.blocks.find(e=>e.id===a.blockId);if(!e)return;let i=xl(n,e,a.table,a.scope,a.rowIndex,a.colIndex,ae.current,r);if(!i)throw Error(h(`该表格选区为空，无法引用`,`This table selection is empty`));let o=a.scope===`row`?`table-row`:a.scope===`col`?`table-col`:a.scope===`cell`?`table-cell`:`table`;T(void 0),y(void 0),t([i],[],void 0,new Map([[i.rangeId,o]]));return}let o=de.current;if(o){let e=P.current.blocks.find(e=>e.id===o.blockId);if(!e)return;let i=Sl(n,e,o.element,ae.current,r);if(i.length===0)throw Error(h(`该区块为空，无法引用`,`This block is empty`));C(void 0),y(void 0),t(i,[],void 0,new Map(i.map(e=>[e.rangeId,o.kind])));return}let s=el(n)??N.current;if(!s||s.collapsed)throw Error(h(`请先选中文字或图片`,`Select text or an image first`));let c=gl(n,P.current.blocks,s,ae.current,r);if(!c.length)throw Error(h(`请先选中正文中的文字`,`Select text inside the document`));_e()?.getSelection()?.removeAllRanges(),N.current=void 0,y(void 0),t(c,[])}catch(e){O(e instanceof Error?e.message:String(e))}finally{fe.current=!1}},[e,r]),we=(0,d.useRef)(``),Te=(0,d.useCallback)(()=>{let e=_e();if(!e)return;e.documentElement.style.zoom=i===100?``:`${i}%`,ye();let t=ve(),n=`${P.current.workId}:${P.current.revision}:${r?`zh`:`en`}`;t&&ce.current&&we.current!==n&&(we.current=n,ce.current(Tl(t,r)))},[ye,i,r]);R.current=Te,(0,d.useEffect)(()=>{let e=_e();e&&(e.documentElement.style.zoom=i===100?``:`${i}%`)},[i,g]),(0,d.useEffect)(()=>{ye()},[a,o,b,S,w,g,ye]),(0,d.useEffect)(()=>{if(!E)return;let e=e=>{e.key===`Escape`&&ee(void 0)};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[E]),(0,d.useEffect)(()=>{if(g===`loading`||g===`error`)return;let e,t=(t=!1)=>{e?.();let n=_e();if(!n)return;if(Te(),t&&ge.current&&n.defaultView&&typeof n.defaultView.scrollTo==`function`){let{x:e,y:t}=ge.current;ge.current=void 0;let r=n.documentElement.style.scrollBehavior;n.documentElement.style.scrollBehavior=`auto`;let i=()=>{n.defaultView?.scrollTo(e,t)};if(i(),typeof n.defaultView.requestAnimationFrame==`function`){let e=0,t=()=>{i(),e+=1,e<8?n.defaultView?.requestAnimationFrame(t):n.documentElement.style.scrollBehavior=r};n.defaultView.requestAnimationFrame(t)}else n.documentElement.style.scrollBehavior=r}let i,a,o,s=null,c=null,l=()=>{i!==void 0&&(cancelAnimationFrame(i),i=void 0),Se(!0)},u=()=>{i===void 0&&(i=requestAnimationFrame(()=>{i=void 0,Se(!1)}))},d=e=>{if((e.ctrlKey||e.metaKey)&&e.key===`Enter`){if(pe.current)return;e.preventDefault(),Ce()}else if(e.key===`Escape`){if(pe.current){e.preventDefault(),pe.current=!1,ne(void 0),j(!1);return}y(void 0),x(void 0),C(void 0),T(void 0),ee(void 0),ue.current&&le.current?.(!1)}},f=n.querySelector(`.ms-pick-overlay`);if(!f){f=n.createElement(`div`),f.className=`ms-pick-overlay`;let e=n.createElement(`span`);e.className=`ms-pick-tag`,f.append(e),n.body.append(f)}let p=()=>{f&&(f.style.display=`none`)},m=(e,t)=>{if(!e||!t.contains(e))return;let n=e;if(n.matches(`img`))return n;let r=n.closest(`td,th`);if(r&&t.contains(r))return r;let i=Ol(n,t);if(i?.chain[0])return i.chain[0];let a=n.closest(`[data-block]`);return a&&t.contains(a)&&!a.hasAttribute(`data-slide`)&&!a.hasAttribute(`data-opaque`)&&a.nodeName.toLowerCase()!==`hr`?a:void 0},h=e=>{if(!ue.current||!f){p(),c=null;return}let t=e.target;t!==c&&(s=t,a===void 0&&(a=requestAnimationFrame(()=>{if(a=void 0,!ue.current||!f){p(),c=null;return}let e=s;if(e===c)return;c=e;let t=ve();if(!t){p();return}let n=m(e,t);if(!n){p();return}let i=n.getBoundingClientRect();if(i.width<=0||i.height<=0){p();return}let o=Yl(n,r);f.style.display=`block`,f.style.top=`${Math.round(i.top)}px`,f.style.left=`${Math.round(i.left)}px`,f.style.width=`${Math.round(i.width)}px`,f.style.height=`${Math.round(i.height)}px`;let l=f.querySelector(`.ms-pick-tag`);l&&l.textContent!==o&&(l.textContent=o)})))},g=()=>{c=null,s=null,a!==void 0&&(cancelAnimationFrame(a),a=void 0),p()},_=e=>{let t=e.target;if(t&&t.nodeType===1&&t.matches(`img`)){let r=t,i=r.currentSrc||r.getAttribute(`src`)||``;i&&(e.preventDefault(),n.getSelection()?.removeAllRanges(),y(void 0),ee({src:i,alt:r.getAttribute(`alt`)??``,actual:!1}))}},v=e=>{let t=e.target;ue.current&&e.preventDefault();let r=ve(),i=r?el(r):void 0,a=!!(i&&!i.collapsed&&i.toString().trim().length>0),o=t&&t.nodeType===1?t:null,s=o?.matches(`img`)?o:!a&&!o?.closest(`figcaption`)?o?.closest(`figure[data-block]`)?.querySelector(`img`)??null:null;if(s){let e=s,t=e.closest(`[data-block]`),r=t?.dataset.block;if(r&&t){let i=e.dataset.asset,a=e.currentSrc||e.getAttribute(`src`)||``,o=t.hasAttribute(`data-html`)?_l(t,e):void 0;n.getSelection()?.removeAllRanges(),N.current=void 0,C(void 0),T(void 0),x({key:o?`${r}:${o.path.join(`.`)}`:i||`${r}:${e.getAttribute(`src`)??``}`,blockId:r,assetId:i,domPath:o,src:a,alt:e.getAttribute(`alt`)??``,width:e.naturalWidth||e.width||1,height:e.naturalHeight||e.height||1}),xe(e.getBoundingClientRect());return}}if(!a&&r&&t&&t.nodeType===1&&(ue.current||!t.closest(`a, button, input, select, textarea`))){let e=t.closest(`td,th`),n=e?.closest(`table`),i=n?.closest(`[data-block]`),a=i?.dataset.block;if(e&&n&&i&&a&&r.contains(n)){let t=bl(n),r=t.findCell(e);if(r){N.current=void 0,x(void 0),C(void 0),T({blockId:a,table:n,rowIndex:r.originRow,colIndex:r.originCol,rowCount:t.rows.length,colCount:t.colCount,scope:`table`});let i=n.getBoundingClientRect();xe(i.width===0&&i.height===0?e.getBoundingClientRect():i);return}}let o=Ol(t,r);if(o){let[e,...t]=o.chain;N.current=void 0,x(void 0),T(void 0),C({blockId:o.blockId,element:e,kind:Dl(e),parents:t,history:[]}),xe(e.getBoundingClientRect());return}if(ue.current){let e=t.closest(`[data-block]`),n=e?.dataset.block;if(e&&n&&r.contains(e)&&!e.hasAttribute(`data-slide`)&&!e.hasAttribute(`data-opaque`)&&e.nodeName.toLowerCase()!==`hr`){N.current=void 0,x(void 0),T(void 0),C({blockId:n,element:e,kind:Dl(e),parents:[],history:[]}),xe(e.getBoundingClientRect());return}}}x(void 0),C(void 0),T(void 0)},b=()=>{p(),o===void 0&&(o=requestAnimationFrame(()=>{o=void 0,N.current?xe(N.current.getBoundingClientRect()):y(void 0)}))};n.addEventListener(`mouseup`,l),n.addEventListener(`keyup`,l),n.addEventListener(`selectionchange`,u),n.addEventListener(`keydown`,d),n.addEventListener(`click`,v),n.addEventListener(`dblclick`,_),n.addEventListener(`mousemove`,h,{passive:!0}),n.addEventListener(`mouseleave`,g),n.defaultView?.addEventListener(`scroll`,b,{passive:!0}),e=()=>{i!==void 0&&cancelAnimationFrame(i),a!==void 0&&cancelAnimationFrame(a),o!==void 0&&cancelAnimationFrame(o),p(),n.removeEventListener(`mouseup`,l),n.removeEventListener(`keyup`,l),n.removeEventListener(`selectionchange`,u),n.removeEventListener(`keydown`,d),n.removeEventListener(`click`,v),n.removeEventListener(`dblclick`,_),n.removeEventListener(`mousemove`,h),n.removeEventListener(`mouseleave`,g),n.defaultView?.removeEventListener(`scroll`,b)}},n=ie.current,i=()=>t(!0);return n?.addEventListener(`load`,i),t(!1),()=>{n?.removeEventListener(`load`,i),e?.()}},[g,Te,Se,Ce,xe]);let Ee=()=>{pe.current=!1,ne(void 0),j(!1)},De=()=>{let e=ve(),t=e?el(e):void 0,n=t&&!t.collapsed?t:N.current;if(!(!e||!n||n.collapsed||!p)){O(``);try{if(!sl(e,n))throw Error(h(`请选中同一段落或同一层次的文字`,`Select text at the same level`));let t=gl(e,P.current.blocks,n,[],r);if(t.length!==1)throw Error(h(`只能修改同一层次的一段文字`,`Edit one passage at the same level`));let i=t[0],a=me.current??{top:8,left:8};pe.current=!0,y(void 0),ne({anchor:i,text:i.quote,top:a.top,left:a.left})}catch(e){O(e instanceof Error?e.message:String(e))}}},Oe=async()=>{if(!(!te||re||!p)&&te.text!==te.anchor.quote){j(!0),O(``);try{await p(te.anchor,te.text),pe.current=!1,ne(void 0)}catch{}finally{j(!1)}}};if(g===`loading`)return(0,f.jsx)(`div`,{className:`ms-doc-reader`,"data-reader":`loading`,"aria-busy":`true`,children:(0,f.jsxs)(`div`,{className:`ms-doc-reader-skeleton`,"aria-hidden":`true`,children:[(0,f.jsx)(`span`,{}),(0,f.jsx)(`span`,{}),(0,f.jsx)(`span`,{}),(0,f.jsx)(`span`,{}),(0,f.jsx)(`span`,{})]})});if(g===`error`)return(0,f.jsx)(`div`,{className:`ms-doc-reader`,"data-reader":`error`,role:`alert`,children:(0,f.jsx)(`p`,{children:r?`当前内容超限或无效，无法渲染阅读视图。`:`This document is too large or invalid to render.`})});let ke=!!(k&&p&&!w&&!S&&!b),Ae=!!w,je=!!(S&&S.parents.length>0),Me=!!(S&&S.history.length>0),Ne=ke||Ae||je||Me;return(0,f.jsxs)(`div`,{className:`ms-doc-reader`,"data-reader":`ready`,ref:M,children:[D&&(0,f.jsxs)(`div`,{className:`ms-doc-reader-note`,role:`status`,children:[(0,f.jsx)(`span`,{children:D}),(0,f.jsx)(`button`,{type:`button`,"aria-label":h(`关闭`,`Dismiss`),onClick:()=>O(``),children:`×`})]}),(0,f.jsx)(`iframe`,{ref:ie,className:`ms-doc-reader-frame`,title:r?`阅读视图 · ${n}`:`Reading view · ${n}`,srcDoc:g,sandbox:`allow-same-origin allow-popups allow-popups-to-escape-sandbox`,referrerPolicy:`no-referrer`}),te&&(0,f.jsxs)(`form`,{className:`ms-doc-reader-edit`,style:{top:te.top,left:te.left},onSubmit:e=>{e.preventDefault(),Oe()},onMouseDown:e=>e.stopPropagation(),children:[(0,f.jsxs)(`label`,{children:[h(`修改选中文字`,`Edit selected text`),(0,f.jsx)(`textarea`,{value:te.text,rows:Math.min(8,Math.max(2,te.text.split(`
`).length+1)),autoFocus:!0,"aria-label":h(`修改选中文字`,`Edit selected text`),onChange:e=>ne(t=>t&&{...t,text:e.target.value}),onKeyDown:e=>{e.key===`Escape`?(e.preventDefault(),Ee()):e.key===`Enter`&&(e.metaKey||e.ctrlKey)&&(e.preventDefault(),Oe())}})]}),(0,f.jsxs)(`div`,{className:`ms-doc-reader-edit-actions`,children:[(0,f.jsx)(`button`,{type:`button`,onClick:Ee,children:h(`取消`,`Cancel`)}),(0,f.jsx)(`button`,{type:`submit`,disabled:re||te.text===te.anchor.quote,children:re?h(`保存中`,`Saving`):h(`保存`,`Save`)})]})]}),v&&!te&&(u||p)&&(0,f.jsxs)(`div`,{className:`ms-doc-reader-bar`,role:`group`,"aria-label":h(`选区操作`,`Selection`),style:v,children:[u&&(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-reader-bar-add`,onMouseDown:e=>{e.preventDefault(),e.stopPropagation(),Ce()},onClick:e=>{e.detail===0&&Ce()},children:w?Xl(w,r):S?kl(S.kind,r):h(`添加到对话`,`Add to chat`)}),u&&Ne&&(0,f.jsx)(`span`,{className:`ms-doc-reader-bar-rule`,"aria-hidden":`true`}),ke&&(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-reader-bar-edit`,"data-action":`manual-edit`,onMouseDown:e=>{e.preventDefault(),e.stopPropagation(),De()},onClick:e=>{e.detail===0&&De()},children:h(`人工修改`,`Edit text`)}),Ae&&w&&(0,f.jsx)(`div`,{className:`ms-doc-reader-bar-scopes`,role:`radiogroup`,"aria-label":h(`表格范围`,`Table scope`),children:[`cell`,`row`,`col`,`table`].map(e=>(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-reader-bar-sub`,role:`radio`,"aria-checked":w.scope===e,"data-active":w.scope===e?`true`:void 0,onMouseDown:t=>{t.preventDefault(),t.stopPropagation(),T(t=>t&&{...t,scope:e})},children:e===`cell`?h(`单元格`,`Cell`):e===`row`?h(`整行`,`Row`):e===`col`?h(`整列`,`Col`):h(`整表`,`Table`)},e))}),S&&S.parents.length>0&&(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-reader-bar-sub`,title:h(`扩大选中外层对象块`,`Select enclosing block`),onMouseDown:e=>{e.preventDefault(),e.stopPropagation();let[t,...n]=S.parents;t&&(C({blockId:S.blockId,element:t,kind:Dl(t),parents:n,history:[S.element,...S.history]}),xe(t.getBoundingClientRect()))},children:h(`↑ 外层`,`↑ Parent`)}),S&&S.history.length>0&&(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-reader-bar-sub`,title:h(`细化选中内层对象块`,`Select inner block`),onMouseDown:e=>{e.preventDefault(),e.stopPropagation();let[t,...n]=S.history;t&&(C({blockId:S.blockId,element:t,kind:Dl(t),parents:[S.element,...S.parents],history:n}),xe(t.getBoundingClientRect()))},children:h(`↓ 内层`,`↓ Inner`)})]}),E&&(0,f.jsxs)(`div`,{className:`ms-doc-lightbox`,role:`dialog`,"aria-modal":`true`,"aria-label":h(`图片预览`,`Image preview`),onClick:()=>ee(void 0),children:[(0,f.jsxs)(`div`,{className:`ms-doc-lightbox-tools`,onClick:e=>e.stopPropagation(),children:[(0,f.jsx)(`button`,{type:`button`,onClick:()=>ee(e=>e&&{...e,actual:!e.actual}),children:E.actual?h(`适应窗口`,`Fit`):h(`原始尺寸`,`100%`)}),(0,f.jsx)(`button`,{type:`button`,"aria-label":h(`关闭`,`Close`),onClick:()=>ee(void 0),children:`×`})]}),(0,f.jsx)(`div`,{className:`ms-doc-lightbox-stage`,onClick:e=>e.stopPropagation(),children:(0,f.jsx)(`img`,{src:E.src,alt:E.alt,"data-actual":E.actual?`true`:`false`,onDoubleClick:()=>ee(e=>e&&{...e,actual:!e.actual})})}),(0,f.jsxs)(`div`,{className:`ms-doc-lightbox-foot`,onClick:e=>e.stopPropagation(),children:[E.alt&&(0,f.jsx)(`span`,{className:`ms-doc-lightbox-alt`,children:E.alt}),(0,f.jsx)(`span`,{className:`ms-doc-lightbox-hint`,children:h(`双击切换缩放 · 点击空白或按 Esc 关闭`,`Double-click to zoom · Click outside or press Esc to close`)})]})]})]})})),Ql={media:!0,stock:!1,office:!0,commerce:!1},$l=[`office`,`media`,`stock`,`commerce`];function eu(e,t){return e.filter(e=>t[e])}let tu=`dsh-matrix-studio:view`,nu=`${tu}:doc`;function ru(e){let{split:t,zoom:n}=Eu(e)?e:{};return{split:typeof t==`number`&&t>=28&&t<=46?t:36,zoom:typeof n==`number`&&n>=80&&n<=150?n:100}}function iu(){try{return ru(JSON.parse(pu().getItem(nu)??`{}`))}catch{return ru({})}}function au(e){try{pu().setItem(nu,JSON.stringify(ru(e)))}catch{}}let ou=/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/;function su(e=Ql){let t=eu($l,e)[0];return t===void 0||t===`media`?cu():du(t)}function cu(){return{space:{domain:`media`,channel:`wx`,page:`create`},openDomains:[`media`],openChannels:[`wx`],lastPage:{},canvasOpen:!1}}function lu(e=Ql){try{let t=pu().getItem(tu);return t===null||t.length===0?uu(su(e),e):uu(_u(JSON.parse(t))??su(e),e)}catch{return uu(su(e),e)}}function uu(e,t){let n=eu($l,t);return n.includes(e.space.domain)||n[0]===void 0?e:su(t)}function du(e){if(e===`office`)return{space:{domain:e,channel:`doc`,page:`create`},openDomains:[e],openChannels:[`doc`],lastPage:{doc:`create`},canvasOpen:!1};let t=F.find(t=>t.id===e),n=t!==void 0&&(t.channels.length>0||t.stages.length>0);return{space:{domain:e},openDomains:n?[e]:[],openChannels:[],lastPage:{},canvasOpen:!1}}function fu(e){let t={version:1,space:{...e.space},openDomains:[...e.openDomains],openChannels:[...e.openChannels],lastPage:{...e.lastPage},canvasOpen:e.canvasOpen,...e.selectedId===void 0?{}:{selectedId:e.selectedId},...e.statusFilter===void 0?{}:{statusFilter:e.statusFilter},...e.wxAccountId===void 0?{}:{wxAccountId:e.wxAccountId}};try{pu().setItem(tu,JSON.stringify(t))}catch{}}function pu(){return gu===void 0&&(gu=mu()??new hu),gu}function mu(){try{let e=globalThis.window?.localStorage;if(e==null||typeof e.getItem!=`function`||typeof e.setItem!=`function`)return;let t=`${tu}:probe`;return e.setItem(t,`1`),e.removeItem(t),e}catch{return}}var hu=class{items=new Map;get length(){return this.items.size}clear(){this.items.clear()}getItem(e){return this.items.get(e)??null}key(e){return[...this.items.keys()][e]??null}removeItem(e){this.items.delete(e)}setItem(e,t){this.items.set(e,t)}};let gu;function _u(e){if(!Eu(e)||e.version!==1)return;let t=vu(e.space);if(t===void 0)return;if(t.domain===`office`&&t.channel===void 0)return du(`office`);let n=xu(e.openDomains,Su)??[t.domain],r=xu(e.openChannels,Cu)??(t.channel===void 0?[]:[t.channel]),i=bu(yu(e.lastPage),t),a=typeof e.selectedId==`string`&&ou.test(e.selectedId)?e.selectedId:void 0,o=Tu(e.statusFilter)?e.statusFilter:void 0,s=typeof e.wxAccountId==`string`&&ou.test(e.wxAccountId)?e.wxAccountId:void 0;return{space:t,openDomains:n,openChannels:r,lastPage:i,canvasOpen:e.canvasOpen===!0&&a!==void 0,...a===void 0?{}:{selectedId:a},...o===void 0?{}:{statusFilter:o},...s===void 0?{}:{wxAccountId:s}}}function vu(e){if(!Eu(e)||!Su(e.domain))return;let t=F.find(t=>t.id===e.domain);if(t===void 0)return;let n=e.channel,r=e.stage,i=e.page;if(!(n!==void 0&&r!==void 0)){if(Cu(n))return!t.channels.includes(n)||!wu(i)||!ue(n).includes(i)?void 0:{domain:t.id,channel:n,page:i};if(n===void 0){if(typeof r==`string`)return t.id===`office`&&r.startsWith(`stageOffice`)&&i===void 0?{domain:`office`}:!t.stages.includes(r)||i!==void 0?void 0:{domain:t.id,stage:r};if(!(r!==void 0||i!==void 0))return{domain:t.id}}}}function yu(e){if(!Eu(e))return{};let t={};for(let n of[`wx`,`xhs`,`doc`]){let r=e[n];!wu(r)||!ue(n).includes(r)||(t[n]=r)}return t}function bu(e,t){return t.channel===void 0||t.page===void 0?e:{...e,[t.channel]:t.page}}function xu(e,t){if(!Array.isArray(e))return;let n=[];for(let r of e)!t(r)||n.includes(r)||n.push(r);return n}function Su(e){return typeof e==`string`&&F.some(t=>t.id===e)}function Cu(e){return e===`xhs`||e===`wx`||e===`doc`}function wu(e){return e===`config`||e===`create`||e===`sources`||e===`board`}function Tu(e){return typeof e==`string`&&I.includes(e)}function Eu(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function Du(e,t){switch(e){case`image`:return{icon:`🖼`,label:t?`图片`:`Image`};case`table`:return{icon:`⊞`,label:t?`表格`:`Table`};case`table-row`:return{icon:`▤`,label:t?`表格行`:`Table row`};case`table-col`:return{icon:`▥`,label:t?`表格列`:`Table col`};case`table-cell`:return{icon:`▫`,label:t?`单元格`:`Cell`};case`svg`:return{icon:`◈`,label:t?`图表`:`Chart`};case`card`:return{icon:`▭`,label:t?`卡片`:`Card`};case`grid`:return{icon:`◫`,label:t?`区块组`:`Group`};case`callout`:return{icon:`❝`,label:t?`提示块`:`Callout`};case`hero`:return{icon:`✦`,label:t?`封面`:`Cover`};case`code`:return{icon:`</>`,label:t?`代码`:`Code`};case`block`:return{icon:`▢`,label:t?`区块`:`Block`};default:return{icon:`≡`,label:t?`文字`:`Text`}}}function Ou(e,t){return t&&t!==`image`?t:e.table?e.table.scope===`row`?`table-row`:e.table.scope===`col`?`table-col`:e.table.scope===`cell`?`table-cell`:`table`:e.html?/^<table[\s>]/i.test(e.html)?`table`:/^<svg[\s>]/i.test(e.html)?`svg`:/^<pre[\s>]/i.test(e.html)?`code`:/class="[^"]*\bhero\b/i.test(e.html)?`hero`:/class="[^"]*\b(?:stats|grid-[234])\b/i.test(e.html)?`grid`:/class="[^"]*\b(?:stat|card|frame)\b/i.test(e.html)?`card`:/class="[^"]*\b(?:callout|summary-box|banner|pull-quote)\b|^<blockquote[\s>]/i.test(e.html)?`callout`:`block`:e.leafId===e.blockId&&e.quote.includes(` | `)?`table`:`text`}let ku=`ms-doc-sent-quotes:`;function Au(){try{let e=globalThis.window?.sessionStorage??globalThis.sessionStorage;if(e&&typeof e.getItem==`function`&&typeof e.setItem==`function`)return e}catch{}}function ju(e){if(!e)return[];let t=`${ku}${e}`;try{let e=pu(),n=e.getItem(t);if(!n){let r=Au()?.getItem(t);if(r){n=r;try{e.setItem(t,r)}catch{}}}if(!n)return[];let r=JSON.parse(n);return Array.isArray(r)?r:[]}catch{return[]}}function Mu(e,t){if(!e)return;let n=`${ku}${e}`,r=JSON.stringify(t.slice(-100));try{pu().setItem(n,r)}catch{}}function Nu(e){return typeof e==`string`?e:Array.isArray(e)?e.map(e=>{let t=wc(e);return t?.type===`text`&&typeof t.text==`string`?t.text:``}).join(``):``}function Pu(e,t){let n=[],r;for(let i of e){if(i.type!==`event`)continue;let e=i.event;if(e.sessionId!==void 0&&e.sessionId!==t)continue;if(e.type===`turn/end`){r=void 0;continue}if(e.type!==`user/message`)continue;let a=wc(e.data),o=wc(a?.message),s=Nu(o?.content??a?.content??a?.text);if(!s)continue;let c=s.indexOf(Ot);if(c<0){let e=o?.id??a?.id??a?.messageId,t=typeof e==`string`&&e.length>0?e:void 0,n=s.trim();(n||t)&&(r={messageId:t,messageText:n});continue}let l=s.slice(0,c).trim(),u=o?.id??a?.id??a?.messageId,d=typeof u==`string`&&u.length>0?u:void 0,f=l?{messageId:d,messageText:l}:r,p=s.slice(c+25).trimStart().split(/\r?\n/,1)[0]?.trim();if(!(!p||!p.startsWith(`{`)))try{let e=JSON.parse(p),t=Array.isArray(e.ranges)?e.ranges:[],r=Array.isArray(e.images)?e.images:[];if(t.length===0&&r.length===0&&Array.isArray(e.targets)&&e.targets.length>0&&(t=e.targets.filter(e=>e.type!==`image`&&typeof e.quote==`string`&&e.quote.length>0).map(e=>({rangeId:`t-${e.target}`,blockId:e.blockId??``,leafId:e.blockId??``,baseRevision:1,start:0,end:(e.quote??``).length,quote:e.quote??``,...e.table?{table:e.table}:{}})),r=e.targets.filter(e=>e.type===`image`).map((e,t)=>({refId:`img-${e.target}`,ordinal:t+1,blockId:e.blockId??``,baseRevision:1,assetId:e.assetId??``,sha256:e.assetId??``,mime:`image/webp`,width:0,height:0,alt:e.alt??``}))),t.length===0&&r.length===0)continue;let i=Lu(t,r);if(i.length===0)continue;n.push({id:typeof e.requestId==`string`&&e.requestId?e.requestId:`rec:${n.length}`,...f?.messageId?{messageId:f.messageId}:{},messageText:f?.messageText??``,items:i})}catch{}}return n}function Fu(e){let t=e.items.map(e=>e.kind===`image`?`img:${e.refId}`:`txt:${e.rangeId}`).join(`,`);return`${e.messageId??``}|${Bu(e.messageText)}|${t}`}function Iu(e,t){if(t.length===0)return[...e];let n=new Set(e.map(e=>e.id)),r=new Set(e.map(e=>e.messageId).filter(e=>!!e)),i=new Set(e.map(Fu)),a=[...e],o=!1;for(let e of t){let t=Fu(e);n.has(e.id)||e.messageId&&r.has(e.messageId)||i.has(t)||(n.add(e.id),e.messageId&&r.add(e.messageId),i.add(t),a.push(e),o=!0)}return o?a:[...e]}function Lu(e,t,n){return[...e.map(e=>({kind:`text`,rangeId:e.rangeId,quote:e.quote,objectKind:Ou(e,n?.get(e.rangeId))})),...t.map(e=>({kind:`image`,refId:e.refId,ordinal:e.ordinal,alt:e.alt}))]}function Ru(e,t){for(let n=t;n<e.length;n++){let t=e[n]?.event;if(t?.type!==`user/message`)continue;let r=wc(t.data),i=wc(r?.message),a=i?.id??r?.id??r?.messageId,o=typeof a==`string`&&a.length>0?a:void 0,s=Nu(i?.content??r?.content??r?.text).trim();if(s.startsWith(`【文档编辑上下文 · 由工作台附带，不是用户指令】`))continue;let c=s.indexOf(Ot),l=c>=0?s.slice(0,c).trim():s;if(l||o)return{messageId:o,messageText:l}}return{messageText:``}}function zu(e){return e.closest(`[contenteditable="true"], textarea, button, svg, .ms-doc-refs, .ms-doc-inline-quotes`)!==null}function Bu(e){return e.replace(/\s+/g,` `).trim()}function Vu(e){let t=``,n=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let e=n.nextNode();e;e=n.nextNode()){let n=e.parentElement;n&&n.closest(`.ms-doc-inline-quotes`)||(t+=e.nodeValue??``)}return Bu(t)}function Hu(e,t){if(!t)return e;let n=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let r=n.nextNode();r;r=n.nextNode()){let n=r.parentElement;if(!n||n.closest(`.ms-doc-inline-quotes`)||n.closest(`button, svg`)||!Bu(r.nodeValue??``))continue;let i=n.closest(`p, div, span, li, pre, blockquote`);return i&&e.contains(i)&&Vu(i).includes(t)?i:n}return e}function Uu(e,t,n){let r=Bu(t.messageText);if(t.messageId){let n=typeof CSS<`u`&&typeof CSS.escape==`function`?CSS.escape(t.messageId):t.messageId.replace(/["\\]/g,`\\$&`),i=e.querySelector(`[data-message-id="${n}"], [data-id="${n}"], #${n}`);if(i&&!zu(i))return Hu(i,r)}let i=new Set,a=[],o=e.querySelectorAll(`[data-role="user"], [data-message-role="user"], [data-sender="user"], [data-author="user"], [class*="user-message" i], [class*="userMessage"], [class*="UserMessage"], [class*="message-user" i]`);for(let e of Array.from(o)){if(zu(e))continue;let t=Vu(e);(!r||t.includes(r))&&!i.has(e)&&(i.add(e),a.push(e))}let s=r?a[n]:a.at(-1);if(s)return Hu(s,r);if(!r)return;let c=[],l=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let t=l.nextNode();t;t=l.nextNode()){let n=t.parentElement;if(!n||zu(n)||!Bu(t.nodeValue??``))continue;let a=n;for(;a&&a!==e;){if(a.matches(`p, div, span, article, li, section, blockquote, pre`)){if((a.textContent?.length??0)>r.length+240)break;let e=Vu(a);if(e===r||e.includes(r)&&e.length<=r.length+60){!Array.from(a.children).some(e=>e.nodeType===1&&!e.classList.contains(`ms-doc-inline-quotes`)&&Vu(e).includes(r))&&!i.has(a)&&(i.add(a),c.push(a));break}if(e.length>r.length+120)break}a=a.parentElement}}return c[n]??c.at(-1)}function Wu(e,t=18){let n=e.replace(/\s+/g,` `).trim(),r=Array.from(n);return r.length<=t?n:`${r.slice(0,t).join(``)}…`}function Gu({record:e,zh:t,onLocate:n}){return(0,f.jsx)(f.Fragment,{children:e.items.map((r,i)=>{if(r.kind===`image`){let i=Du(`image`,t);return(0,f.jsxs)(`button`,{type:`button`,className:`ms-doc-q-chip`,"data-kind":`image`,"data-sent-quote":e.id,title:r.alt||(t?`图片 ${r.ordinal}`:`Image ${r.ordinal}`),onClick:e=>{e.stopPropagation(),n?.(r)},children:[(0,f.jsx)(`span`,{className:`ms-doc-q-ico`,"aria-hidden":`true`,children:i.icon}),(0,f.jsx)(`span`,{className:`ms-doc-q-label`,children:Wu(r.alt||`${i.label}${r.ordinal}`,14)}),(0,f.jsx)(`span`,{className:`ms-doc-q-tag`,children:t?`图片${r.ordinal}`:`Img${r.ordinal}`})]},r.refId)}let a=r.objectKind??`text`,o=Du(a,t),s=a===`text`?`#${i+1}`:o.label;return(0,f.jsxs)(`button`,{type:`button`,className:`ms-doc-q-chip`,"data-kind":a,"data-sent-quote":e.id,title:a===`text`?r.quote:`[${o.label}] ${r.quote}`,onClick:e=>{e.stopPropagation(),n?.(r)},children:[(0,f.jsx)(`span`,{className:`ms-doc-q-ico`,"aria-hidden":`true`,children:o.icon}),(0,f.jsx)(`span`,{className:`ms-doc-q-label`,children:Wu(r.quote)}),(0,f.jsx)(`span`,{className:`ms-doc-q-tag`,children:s})]},r.rangeId)})})}let Ku=(0,d.memo)(function({stageRef:e,records:t,zh:n,onLocate:r}){let[i,a]=(0,d.useState)(()=>new Map);return(0,d.useLayoutEffect)(()=>{let n=e.current;if(!n||t.length===0){a(e=>e.size===0?e:new Map);return}let r=n.querySelector(`.ms-doc-chat-native`)??n,i=new Map,o=new Map,s=!1,c,l,u=0,d=()=>{s||g?.observe(r,{childList:!0,subtree:!0})},f=()=>{if(!s&&(u=Date.now(),!t.every(e=>{let t=o.get(e.id)?.deref()??i.get(e.id);return!!(t&&t.isConnected&&r.contains(t))}))){g?.disconnect();try{let e=new Map,n=new Map,s=new Set;for(let a of t){let t=a.messageId||Bu(a.messageText),c=n.get(t)??0;n.set(t,c+1);let l=Uu(r,a,c);if(!l||s.has(l))continue;s.add(l);let u=o.get(a.id)?.deref()??i.get(a.id);u||(u=document.createElement(`span`),u.className=`ms-doc-inline-quotes`,u.dataset.sentHost=a.id,i.set(a.id,u)),o.set(a.id,new WeakRef(u)),u.parentElement!==l&&l.insertBefore(u,l.firstChild),e.set(a.id,u)}for(let[t,n]of i)e.has(t)||(n.remove(),i.delete(t),o.delete(t));a(t=>t.size===e.size&&Array.from(e.entries()).every(([e,n])=>t.get(e)===n)?t:e)}finally{d()}}},p=()=>{s||c!==void 0||(c=requestAnimationFrame(()=>{c=void 0,f()}))},m=()=>{if(s||c!==void 0||l!==void 0)return;let e=Date.now()-u;e>=150?p():l=setTimeout(()=>{l=void 0,p()},150-e)},h=e=>e?e.closest(`[data-role="assistant"], [data-message-role="assistant"], [class*="assistant-message" i], [class*="assistant_message" i]`)!==null:!1,g=typeof MutationObserver==`function`?new MutationObserver(e=>{e.some(e=>{let t=e.target,n=t.nodeType===1?t:t.parentElement;return!n||!(n.closest(`.ms-doc-inline-quotes`)!==null||h(n))})&&m()}):void 0;return f(),p(),d(),()=>{s=!0,c!==void 0&&cancelAnimationFrame(c),l!==void 0&&clearTimeout(l),g?.disconnect();for(let e of i.values())e.remove();o.clear()}},[t,e]),(0,f.jsx)(f.Fragment,{children:t.map(e=>{let t=i.get(e.id);return t?(0,p.createPortal)((0,f.jsx)(Gu,{record:e,zh:n,onLocate:r},e.id),t,e.id):null})})});async function qu(e,t){try{if(typeof fetch==`function`){let n=await(await fetch(`data:${t};base64,${e}`)).blob();return URL.createObjectURL(n)}}catch{}let n=atob(e),r=new Uint8Array(n.length);for(let e=0;e<n.length;e++)r[e]=n.charCodeAt(e);return URL.createObjectURL(new Blob([r],{type:t}))}function Ju({filename:e,html:t,mime:n,base64:r}){let i=t=>{let n=document.createElement(`a`);n.download=e,n.href=t,n.click(),setTimeout(()=>URL.revokeObjectURL(t),3e4)};r?qu(r,n??`application/octet-stream`).then(i):i(URL.createObjectURL(new Blob([t],{type:n??`text/html;charset=utf-8`})))}function Yu(e){return(0,f.jsx)(nd,{...e},e.work.id)}function Xu(e){return e.kind===`html`?e.html:_t(e).map(vt).join(` `)}function Zu(e){return e.blocks.every(e=>e.kind!==`image`&&e.kind!==`html`&&_t(e).every(e=>vt(e).trim().length===0))}function Qu(e){return e.kind===`html`?String(e.html??``).trim():_t(e).map(e=>vt(e).trim()).join(`|`)}function $u(e,t,n){return t.length===0||e.blocks.length<t.length||n&&e.blocks.length!==t.length?!1:e.blocks.slice(-t.length).every((e,n)=>e.kind===t[n].kind&&Qu(e)===Qu(t[n]))}function ed(e){let t=e.querySelector(`.ms-doc-chat-native`)??e,n=t.querySelector(`[contenteditable="true"], textarea`);if(!n)return;let r=e.getBoundingClientRect(),i=n.getBoundingClientRect();if(r.height<=0||i.height<=0)return;let a=n,o=n;for(;a&&a!==t&&t.contains(a);){let e=a.getBoundingClientRect(),t=i.top-e.top;if(e.height>0&&t>=0&&t<=36&&e.height<r.height*.55){o=a;let e=getComputedStyle(a);if((Number.parseFloat(e.borderTopWidth)>0||e.boxShadow!==`none`&&e.boxShadow!==``)&&Number.parseFloat(e.borderTopLeftRadius)>=8)return a}else if(t>36)break;a=a.parentElement}return o}function td(e,t){if(t.lastEntry!==void 0){let n=e.lastIndexOf(t.lastEntry);if(n>=0)return e.slice(n+1)}if(t.lastSeq!==void 0){let n=e.findIndex(e=>typeof e.event.seq==`number`&&e.event.seq>t.lastSeq);return n>=0?e.slice(n):[]}return e.slice(t.fallbackCount)}function nd({api:e,work:t,onBack:n,onWork:r,zh:i,beforeLeave:a,renderChat:o}){let s=(0,d.useCallback)((e,t)=>i?e:t,[i]),c=t.id,[,l]=(0,d.useReducer)(e=>e+1,0),[u,p]=(0,d.useState)(),[m,h]=(0,d.useReducer)(e=>e+1,0),[g,v]=(0,d.useState)(``),[y,b]=(0,d.useState)(iu),[x,S]=(0,d.useState)(`read`),[C,w]=(0,d.useState)(),[T,E]=(0,d.useState)(),[ee,D]=(0,d.useState)(0),O=(0,d.useRef)(C);O.current=C;let k=(0,d.useRef)(T);k.current=T;let A=(0,d.useRef)(null);(0,d.useEffect)(()=>()=>{O.current?.url&&URL.revokeObjectURL(O.current.url),k.current?.slides?.forEach(e=>URL.revokeObjectURL(e.url)),k.current?.pdfUrl&&URL.revokeObjectURL(k.current.pdfUrl)},[]),(0,d.useEffect)(()=>{x===`paged`&&u?.current.format===`pptx`&&T?.status===`ready`&&T.mode===`images`&&A.current?.focus({preventScroll:!0})},[x,u?.current.format,T?.status,T?.mode]);let[te,ne]=(0,d.useState)(!1),[re,j]=(0,d.useState)([]),[M,ie]=(0,d.useState)(``),[N,P]=(0,d.useState)(),[ae,oe]=(0,d.useState)([]),[se,ce]=(0,d.useState)(),[le,ue]=(0,d.useState)(!1),[F,de]=(0,d.useState)([]),[I,fe]=(0,d.useState)([]),[pe,me]=(0,d.useState)(()=>ju(t.sessionId));(0,d.useEffect)(()=>{me(ju(t.sessionId))},[t.sessionId]);let[L,he]=(0,d.useState)(),[R,ge]=(0,d.useState)(),[_e,ve]=(0,d.useState)(!1),[ye,be]=(0,d.useState)(),[xe,Se]=(0,d.useState)(),Ce=(0,d.useRef)(null),we=(0,d.useRef)(void 0),Te=(0,d.useRef)(null),Ee=(0,d.useRef)(null),De=(0,d.useRef)(null),[Oe,ke]=(0,d.useState)(),Ae=(0,d.useRef)(new Map),je=(0,d.useRef)(new Map),Me=(0,d.useRef)(new Set),Ne=(0,d.useRef)(0),Pe=(0,d.useRef)(new Map),Fe=(0,d.useRef)(),Ie=(0,d.useRef)(null),Le=(0,d.useRef)(!1),Re=(0,d.useRef)(void 0),ze=(0,d.useMemo)(()=>{if(L){if(`kind`in L.proposal&&L.proposal.kind===`document`)try{return js(L.proposal.html)}catch{return[]}if(`mode`in L.proposal&&L.proposal.mode===`regenerate`)try{return js(L.proposal.html)}catch{return[]}}},[L]);(0,d.useEffect)(()=>{if(!ye)return;let e=setTimeout(()=>be(void 0),5e3);return()=>clearTimeout(e)},[ye]);let Be=F.length>0||I.length>0;(0,d.useLayoutEffect)(()=>{if(!Be){ke(void 0);return}let e=De.current;if(!e)return;let t=e.querySelector(`.ms-doc-chat-native`),n,r,i=typeof ResizeObserver==`function`?new ResizeObserver(()=>o()):void 0,a=()=>{let t=n&&n.isConnected&&e.contains(n)?n:ed(e);if(!t){ke(void 0);return}t!==n&&(n&&i?.unobserve(n),n=t,i?.observe(t),s?.disconnect());let r=e.getBoundingClientRect(),a=t.getBoundingClientRect();if(r.height<=0||a.height<=0){ke(void 0);return}let o=Math.max(0,Math.round(r.bottom-a.top))+6,c=Math.max(8,Math.round(a.left-r.left)),l=Math.max(8,Math.round(r.right-a.right));ke(e=>e&&e.bottom===o&&e.left===c&&e.right===l?e:{bottom:o,left:c,right:l})},o=()=>{r===void 0&&(r=requestAnimationFrame(()=>{r=void 0,a()}))},s=typeof MutationObserver==`function`?new MutationObserver(()=>o()):void 0;return a(),i?.observe(e),t&&i?.observe(t),n||s?.observe(e,{childList:!0,subtree:!0}),window.addEventListener(`resize`,o),o(),()=>{r!==void 0&&cancelAnimationFrame(r),window.removeEventListener(`resize`,o),i?.disconnect(),s?.disconnect()}},[Be,y.split]);let Ve=(0,d.useCallback)(e=>{j(t=>t.length===e.length&&t.every((t,n)=>t.blockId===e[n]?.blockId&&t.message===e[n]?.message)?t:e)},[]),He=(0,d.useCallback)(e=>{let t=e instanceof Error?e.message:String(e);v(t.includes(`stale`)?i?`原文已变化，请重新核对`:`The original has changed`:t.includes(`too-large`)?i?`超出大小限制，请拆分文档或压缩图片`:`Too large. Split the document or compress images.`:t.includes(`missing`)?i?`文档或段落已删除`:`Document or paragraph missing`:t.includes(`invalid`)?i?`内容无效，请重新检查`:`Invalid content`:i?`操作失败，请重试`:`Operation failed. Please retry.`)},[i]);(0,d.useEffect)(()=>{let t=!0;return v(``),e.readDoc(c).then(n=>{t&&(p(new Qc(n,e,l)),n.rawHtml!==void 0&&S(`interactive`))},e=>{t&&He(e)}),()=>{t=!1}},[e,c,m,He]),Re.current=u;let z=u?.current.rawHtml!==void 0,Ue=u?.current.revision;(0,d.useEffect)(()=>{!z&&x===`interactive`&&S(`read`)},[z,x]),(0,d.useEffect)(()=>{ie(``)},[Ue]),(0,d.useEffect)(()=>{au(y)},[y]),(0,d.useEffect)(()=>{if(u===void 0)return;let t=!0,n=async()=>{if(u.dirty||Le.current)return;let n=await e.readDoc(c,u.saved.revision);if(`unchanged`in n&&n.unchanged)return;let r=n;t&&!u.dirty&&!Le.current&&r.revision>u.saved.revision&&(u.undo.length=u.redo.length=0,u.reset(r))},r=()=>{n().catch(He)},i=e=>{(u.dirty||Le.current)&&(e.preventDefault(),e.returnValue=!0)};return window.addEventListener(`focus`,r),window.addEventListener(`beforeunload`,i),()=>{t=!1,window.removeEventListener(`focus`,r),window.removeEventListener(`beforeunload`,i),u.dirty&&u.flush().catch(()=>{})}},[e,u,He,c]);let We=(0,d.useCallback)(async()=>{let e=Re.current;if(e===void 0)throw Error(`missing`);return e.flush()},[]),Ge=(0,d.useRef)(new Set),Ke=(0,d.useRef)(0),qe=(0,d.useRef)(()=>{}),Je=u!==void 0,Ye=e.mirror;(0,d.useEffect)(()=>{let n=Ye,r=t.sessionId;if(!n||!r||!Je)return;let i=!0,a=async(n,r)=>{let a=n.requestId?Ae.current.get(n.requestId):void 0;if(a!==void 0){he({turn:a,proposal:n,opId:V()}),ve(!1);return}if(!(`kind`in n)||n.kind!==`document`||!t.sessionId){v(s(`这条局部改动没有对应的选区，请选中文字后再说一次。`,`That rewrite has no selection to land on. Select the text and ask again.`));return}let o=n.baseDocRevision!==r.revision,l={workId:c,sessionId:t.sessionId,requestId:n.requestId,scope:{mode:`document`,epoch:r.epoch,baseDocRevision:o?n.baseDocRevision:r.revision}};if(!o)try{await e.prepareDocTurn(l)}catch{v(s(`这条建议已经过期，请重新提问。`,`That suggestion has expired. Please ask again.`));return}i&&(Ae.current.set(l.requestId,l),he({turn:l,proposal:n,opId:V()}),ve(o))},o=e=>{if(e.status===`stale`)return v(s(`正文已改动，这条回答没有写入。`,`The document changed, so this answer was not written.`)),!1;if(e.status!==`accepted`&&e.status!==`unchanged`)return v(s(`回答未能写入正文。`,`The answer could not be written into the document.`)),!1;let t=Zc(e),n=Re.current;return n===void 0?!0:(n.remember(t),n.reset(t),e.status===`accepted`&&(be(t.revision),v(s(`已写入正文`,`Written into the document`))),!0)},l=(t,n,r)=>{Se({text:t,note:r,take:()=>{let r=Re.current;if(r===void 0)return;let i=vc(t);i.length!==0&&(async()=>{let t=await r.flush();o(await e.writeDocBodies(c,n,t.revision,i,Zu(t)))&&Se(void 0)})().catch(He)}})},u=async(t,i)=>{let l=`rng_${t.requestId.replace(/[^a-zA-Z0-9_-]/g,`_`).slice(0,120)}`,u=await e.applyDocPatch(c,l,t.requestId,t);if(u.status===`accepted`||u.status===`unchanged`){o(u);return}if(u.status===`invalid`&&Ke.current<2){Ke.current+=1,v(s(`该引用跨越多个 HTML 元素，已自动反馈给写作助手改用区块 HTML 替换…`,`This quote spans multiple HTML elements; asking assistant to use block HTML update…`));let e=Ae.current.get(t.requestId),i=`【HTML 预校验未通过，未写入文档】被引用的区块（${e?.scope.mode===`ranges`?[...new Set(e.scope.selection.ranges.map(e=>`${e.blockId} (v${e.baseRevision})`))].join(`、`):``}）包含多个子元素（如多张卡片或表格），不能用 kind="ranges" 做纯文本替换，否则会清空内部卡片留下空框导致跑版。请改用 kind="blocks" 提交该区块更新后的完整 HTML！`;await n.prompt(r,i,V()).catch(He);return}await a(t,i)},d,f=async t=>{let n=Re.current;if(t!==void 0&&n&&t<=Math.max(n.current.revision,Ne.current))return!1;if(d)return d;let r=(async()=>{let t=Re.current?.current.revision,n=t!==void 0&&t>0?await e.readDoc(c,t):await e.readDoc(c);if(`unchanged`in n&&n.unchanged)return Ne.current=Math.max(Ne.current,n.revision),!1;let r=n,i=Re.current;return i&&(r.revision!==i.current.revision||r.updatedAt!==i.current.updatedAt)?(Ne.current=Math.max(Ne.current,r.revision),i.remember(r),i.reset(r),Me.current.clear(),de([]),fe([]),ge(void 0),he(void 0),Se(void 0),i.undo.length&&be(r.revision),!0):!1})();d=r;try{return await r}finally{d===r&&(d=void 0)}},p=async(t,i,d)=>{if(t.kind===`applied`){await f(t.revision);return}if(t.kind===`proposal`){if(t.applied===!0){await f(t.revision);return}if(`mode`in t.proposal){if(await f())return;if(t.proposal.mode===`regenerate`){let a=Ns(t.proposal.html);if(!a.ok){Ke.current<2&&(Ke.current+=1,await n.prompt(r,a.reason,V()).catch(He));return}let s=js(t.proposal.html);s.length>0&&!$u(d,s,!0)&&o(await e.writeDocBodies(c,i,d.revision,s,!0))}return}if(t.proposal.kind===`blocks`){let a=Ae.current.get(t.proposal.requestId);if(a?.scope.mode===`ranges`){let e=new Set([...a.scope.selection.ranges.map(e=>e.blockId),...a.scope.selection.images.map(e=>e.blockId)]),i=t.proposal.blocks.filter(t=>!e.has(t.blockId));if(i.length>0){if(Ke.current<2){Ke.current+=1,v(s(`仅允许修改引用的区块，已自动反馈给写作助手修正…`,`Only quoted blocks may be edited; asking assistant to narrow the patch…`));let t=[...e].join(`、`);await n.prompt(r,`【仅限局部修改，未写入文档】本次只允许修改用户引用的区块（${t}），请勿改动未引用的区块（${i.map(e=>e.blockId).join(`、`)}）。请仅提交被引用区块的 kind="blocks" 更新。`,V()).catch(He)}return}}let l=[];for(let e of t.proposal.blocks){let t=Ns(e.html);if(!t.ok){Ke.current<2&&(Ke.current+=1,v(s(`区块 HTML 预校验未通过，已自动反馈给写作助手修复…`,`Block HTML pre-check failed; sent back to assistant to fix…`)),await n.prompt(r,`块 ${e.blockId} 校验失败：\n${t.reason}`,V()).catch(He));return}let i=js(e.html),a=i.length===1?i[0]:zo({kind:`html`,html:bs(e.html)});l.push({blockId:e.blockId,baseRevision:e.baseRevision,body:a})}Ke.current=0,o(await e.saveDocBlocks(c,{opId:i,epoch:d.epoch,baseDocRevision:d.revision,changes:l}));return}if(t.proposal.kind===`ranges`){let e=t.proposal.edits.find(e=>/<\/?(?:span|div|p|section|table|strong|em|mark|style|svg|h[1-6]|ul|ol|li|blockquote|pre|code)\b[^>]*>/i.test(e.replacementText));if(e!==void 0){if(Ke.current<2){Ke.current+=1,v(s(`检测到局部改写包含 HTML 标签，已自动反馈给写作助手改用区块更新…`,`HTML tags detected in plain-text range edit; asking assistant to use block update…`));let t=`【HTML 预校验未通过，未写入文档】kind="ranges" 的 replacementText 仅支持纯文本，不能包含 HTML 标签（检测到：${e.replacementText.slice(0,80)}）。请改用 kind="blocks" 仅替换目标区块的 HTML，以免丢失文档其余内容。`;await n.prompt(r,t,V()).catch(He)}return}Ke.current=0,Ae.current.has(t.proposal.requestId)?await u(t.proposal,d):await a(t.proposal,d);return}let l=Ns(t.proposal.html);if(!l.ok){Ke.current<2?(Ke.current+=1,v(s(`HTML 预校验未通过，已自动反馈给写作助手修复…`,`HTML pre-check failed; sent back to the assistant to fix…`)),await n.prompt(r,l.reason,V()).catch(He)):v(s(`HTML 多次预校验未通过，请让助手简化或重写`,`HTML failed validation repeatedly. Ask the assistant to simplify or rewrite.`));return}Ke.current=0;let p=js(t.proposal.html);if(p.length===0||$u(d,p,!0))return;if(t.proposal.baseDocRevision!==d.revision){await a(t.proposal,d);return}if(d.blocks.some(e=>e.kind===`image`)){await a(t.proposal,d);return}o(await e.writeDocBodies(c,i,d.revision,p,!0));return}if(await f()||d.format===`docx`||d.format===`pptx`)return;let p=vc(t.text);if(p.length!==0&&!$u(d,p,Zu(d))){if(!Zu(d)){l(t.text,i,s(`这条回答留在对话里。要写进正文就点「写入正文」。`,`This answer stayed in the chat. Use “Write into the document” to keep it.`));return}o(await e.writeDocBodies(c,i,d.revision,p,!0))}},m=0,h,g,_=new Map,y=()=>{let e=Re.current;if(!i||Le.current||e===void 0)return;let t=n.window(r)?.entries??[],a=t.length>0?t[t.length-1]:void 0,o=a?.event.seq,u=t.length<m,d=u?0:m;if(m>0&&t.length>0){if(h!==void 0){let e=-1;for(let n=t.length-1;n>=0;n--)if(t[n]?.event.seq===h){e=n;break}e>=0?(u=!1,d=e+1):(u=!0,d=0)}else if(g!==void 0){let e=t.lastIndexOf(g);e>=0?(u=!1,d=e+1):(u=!0,d=0)}}u&&_.clear();let y=u||m===0,b=u||m===0,x=u||m===0;if(t.length===m&&o===h&&a===g&&m>0)x=!0;else{for(let e=d;e<t.length;e++){let n=t[e]?.event;if(!n||n.sessionId!==void 0&&n.sessionId!==r)continue;let i=n.type;if(i===`tool/call`){let e=n.data,t=e?.toolName??e?.name;typeof e?.callId==`string`&&typeof t==`string`&&_.set(e.callId,t)}else i===`user/message`||i===`turn/start`?y=!0:i===`tool/result`?(b=!0,x=!0):(i===`turn/end`||i===`assistant/message`)&&(x=!0)}if(m=t.length,h=o,g=a,!y&&!b&&!x)return}if(y&&t.length>0){let e=Pu(t,r);e.length>0&&me(t=>{let n=Iu(t,e);return n.length===t.length?t:(Mu(r,n),n)})}if(y&&Fe.current&&!Fe.current.consumed){let e=td(t,Fe.current.cursor);if(e.some(e=>e.event.type===`turn/start`||e.event.type===`user/message`)){let t=Fe.current;if(t.consumed=!0,t.items.length>0){let n=V();t.recordId=n;let{messageId:i,messageText:a}=Ru(e,0);me(e=>{let o=[...e,{id:n,messageId:i,messageText:a,items:t.items}];return Mu(r,o),o})}Me.current.clear(),de([]),fe([]),ge(void 0)}}else if(y&&Fe.current?.consumed&&Fe.current.recordId){let{messageId:e,messageText:n}=Ru(td(t,Fe.current.cursor),0);if(n||e){let t=Fe.current.recordId;me(i=>{let a=i.find(e=>e.id===t);if(!a||a.messageText===n&&a.messageId===e)return i;let o=i.map(r=>r.id===t?{...r,messageId:e??r.messageId,messageText:n||r.messageText}:r);return Mu(r,o),o})}}if(b&&!e.dirty){let n,i=e=>e===`matrix_studio_edit_doc`||e===`matrix_studio_edit_docx`||e===`matrix_studio_edit_pptx`||e===`提出文档编辑`,a=e=>{if(e&&typeof e==`object`&&!Array.isArray(e))return e};for(let o=t.length-1;o>=0;o--){let s=t[o]?.event;if(s&&!(s.sessionId!==void 0&&s.sessionId!==r)&&s.type===`tool/result`){let t=s.data;if(t?.error!==void 0||t?.isError===!0||t?.ok===!1||t?.success===!1)continue;let r=a(t?.meta)??a(t?.result)??a(t?.message?.result);if(r?.applied===!0&&typeof r.revision==`number`&&r.revision>e.current.revision&&(r.workId===void 0||r.workId===c)){n=`live-applied:${r.revision}`;break}let l=typeof t?.message?.toolCallId==`string`?t.message.toolCallId:typeof t?.message?.source?.callId==`string`?t.message.source.callId:typeof t?.source?.callId==`string`?t.source.callId:typeof t?.callId==`string`?t.callId:void 0;if(i(t?.source?.toolName??t?.message?.source?.toolName??t?.toolName??t?.message?.name??t?.message?.toolName??(l?_.get(l):void 0))){n=`live-tool-result:${typeof s.seq==`number`?s.seq:o}`;break}}}if(n&&!Ge.current.has(n)){let e=n,t=/^live-applied:(\d+)$/.exec(e),r=t?Number.parseInt(t[1],10):void 0;r!==void 0&&(Ne.current=Math.max(Ne.current,r)),f().then(()=>{Ge.current.add(e)}).catch(He)}}if(!x)return;let S=Wc(t,r);if(S===void 0||Ge.current.has(S.key)||e.dirty)return;Ge.current.add(S.key);let C=Gc(t,r),w=C===`document`?S.kind===`proposal`?(S.proposal.requestId?Ae.current.get(S.proposal.requestId)?.scope.mode:void 0)??(`mode`in S.proposal?S.proposal.mode===`replace`?`ranges`:`document`:S.proposal.kind===`ranges`?`ranges`:`document`):Fe.current?.consumed?Fe.current.mode:`document`:C;if(Fe.current=void 0,w===`ask`)return;let T=`ans_${S.key.replace(/[^a-zA-Z0-9_-]/g,`_`).slice(0,120)}`;if(S.kind===`applied`){p(S,T,e.current).catch(He);return}if(w===`ranges`&&S.kind===`answer`){(async()=>{await f()||e.current.format===`docx`||e.current.format===`pptx`||l(S.text,T,s(`这条回答没有指明要改哪一段。可以放进正文，或选中文字再说一次。`,`That answer did not name a passage. Keep it in the document, or select the text and ask again.`))})().catch(He);return}if(w===`ranges`&&S.kind===`proposal`&&!S.applied&&`kind`in S.proposal&&S.proposal.kind===`document`){if(Ke.current<2){Ke.current+=1,v(s(`引用局部内容时不允许重写全文，已自动反馈给写作助手改用局部区块更新…`,`Full-document rewrite blocked for a quoted selection; asking assistant to use block update…`));let e=Ae.current.get(S.proposal.requestId),t=e?.scope.mode===`ranges`?[...new Set(e.scope.selection.ranges.map(e=>`${e.blockId} (baseRevision: ${e.baseRevision})`))].join(`、`):``,i=t?`（目标区块：${t}）`:``;n.prompt(r,`【仅限局部修改，已拦截整篇重写】用户只引用了指定区块${i}，不应使用 kind="document" 重写全文。请改用 kind="blocks" 仅替换被引用的区块 HTML（其余文档内容保持不变），然后重新调用 matrix_studio_edit_doc！`,V()).catch(He)}return}p(S,T,e.current).catch(He)},b=n.subscribe(r,y);return qe.current=y,y(),()=>{i=!1,b(),qe.current=()=>{}}},[e,He,Je,c,Ye,s,t.sessionId]);let Xe=u?.dirty===!0;if((0,d.useEffect)(()=>{if(u===void 0||Xe)return;let e=setTimeout(()=>{qe.current()},0);return()=>clearTimeout(e)},[Xe,u]),(0,d.useEffect)(()=>{if(!(!a||!u))return a.current=async()=>{if(Le.current)return!1;try{return await We(),!u.dirty&&!Le.current}catch(e){return He(e),!1}},()=>{a.current=void 0}},[a,u,We,He]),!u)return(0,f.jsxs)(`div`,{role:`status`,children:[(0,f.jsxs)(`button`,{onClick:n,children:[`← `,s(`作品表`,`Works`)]}),` `,g||s(`正在打开…`,`Opening…`),g&&(0,f.jsx)(`button`,{onClick:h,children:s(`重试`,`Retry`)})]});let B=u.current,Ze=()=>{Me.current.clear(),de([]),fe([])},Qe=()=>{let t=L?.turn.requestId;t&&e.cancelDocTurn(c,t).catch(()=>void 0),he(void 0),ve(!1)},$e=async e=>{if(!Le.current){Le.current=!0,ue(!0),v(``);try{await e(await We())}catch(e){He(e)}finally{Le.current=!1,ue(!1)}}},et=t=>$e(async n=>{let r=t===`undo`?u.undo:u.redo,i=t===`history`?se?.revision:r.at(-1);if(!i||t===`history`&&!window.confirm(s(`将 v${i} 恢复为新版本？`,`Restore v${i} as a new version?`)))return;let a=Zc(await e.restoreDocVersion(c,i,n.revision,V()));t===`history`?u.remember(a):(r.pop(),(t===`undo`?u.redo:u.undo).push(n.revision)),Qe(),Ze(),u.reset(a),Ie.current?.close()}),tt=async n=>{let r=_(c);if(!t.sessionId)return v(s(`这篇文档还没有绑定会话`,`This document has no linked conversation`)),!1;try{let i=await We();Bs(i,{id:V(),workId:c,epoch:i.epoch,revisionSnapshot:i.revision,ranges:n.ranges,images:n.images,createdAt:new Date().toISOString()});let a=Kc(i,c,t.sessionId,n.ranges,n.images),o=await e.prepareDocTurn(a);R?.turn.requestId&&R.turn.requestId!==a.requestId&&e.cancelDocTurn(c,R.turn.requestId).catch(()=>void 0),Ae.current.set(a.requestId,a);let s=e.mirror?.window(t.sessionId)?.entries??[],l=s.at(-1);if(Fe.current=a.scope.mode===`ranges`||a.scope.mode===`ask`?{cursor:{lastEntry:l,lastSeq:typeof l?.event.seq==`number`?l.event.seq:void 0,fallbackCount:s.length},mode:a.scope.mode,consumed:!1,items:Lu(n.ranges,n.images,Pe.current)}:void 0,o.hostInjected===!0)R?.text&&r.replace(R.text,``),ge({turn:a,text:``});else{let e=qc(a,i);if(!(R?.text&&r.replace(R.text,e))&&!r.append(e))throw Error(`no-chat`);ge({turn:a,text:e})}return n.images.length&&await nt(r,n.images),v(``),r.focus(),!0}catch(e){return He(e),!1}},nt=async(t,n)=>{let r=n.filter(e=>!Me.current.has(e.refId));if(r.length===0)return;let i=await Promise.all(r.map(async t=>({picture:t,data:je.current.get(t.refId)??await Ml(e,c,t.assetId)}))),a=[];for(let{picture:e,data:t}of i){let n=/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(t);if(!n)continue;let r=Uint8Array.from(atob(n[2]),e=>e.charCodeAt(0));a.push(new File([r],`image-${e.ordinal}.${n[1]===`image/png`?`png`:n[1].split(`/`)[1]}`,{type:n[1]})),Me.current.add(e.refId)}a.length&&t.attach(a)},rt=()=>{Me.current.clear(),de([]),fe([]),Fe.current=void 0,R&&(R.turn.requestId&&e.cancelDocTurn(c,R.turn.requestId).catch(()=>void 0),R.text&&_(c).replace(R.text,``),ge(void 0)),v(s(`已移除引用，范围回到全文`,`References cleared. Scope reset to the entire document.`))},it=async t=>{Me.current.delete(t);let n={ranges:F.filter(e=>e.rangeId!==t),images:I.filter(e=>e.refId!==t)};if(de(n.ranges),fe(n.images),!n.ranges.length&&!n.images.length){Fe.current=void 0,R&&(R.turn.requestId&&e.cancelDocTurn(c,R.turn.requestId).catch(()=>void 0),R.text&&_(c).replace(R.text,``),ge(void 0)),v(s(`已移除最后一项，范围回到全文`,`Scope reset to the entire document`));return}await tt(n)},at=async(e,t,n,r)=>{if(e.some(e=>F.some(t=>e.interactive&&t.interactive?e.interactive.selector===t.interactive.selector&&e.quote===t.quote:!e.interactive&&!t.interactive&&e.leafId===t.leafId&&e.start<t.end&&t.start<e.end))||t.some(e=>I.some(t=>e.blockId===t.blockId))){v(s(`已引用或选区重叠，请重新选择`,`Duplicate or overlapping reference`));return}if(I.length+t.length>4){v(s(`最多引用 4 张图`,`Limit: four images`));return}if(n)for(let[e,t]of n)je.current.set(e,t);if(r)for(let[e,t]of r)Pe.current.set(e,t);try{let n=u.current,r=u.dirty?await We():n,i=n===r,a=e=>{let t=n.blocks.find(t=>t.id===e),a=i?t:r.blocks.find(t=>t.id===e);if(!t||!a||n.epoch!==r.epoch||!i&&JSON.stringify(zo(t))!==JSON.stringify(zo(a)))throw Error(`stale`);return a.revision},o=e.map(e=>{if(e.interactive){if(n.epoch!==r.epoch||n.rawHtml!==r.rawHtml||r.rawHtml===void 0)throw Error(`stale`);return{...e,baseRevision:r.revision}}return{...e,baseRevision:a(e.blockId)}}),s=t.map(e=>({...e,baseRevision:a(e.blockId)}));if(!await tt({ranges:[...F,...o],images:[...I,...s]}))return;de(e=>[...e,...o]),fe(e=>[...e,...s])}catch(e){He(e)}},ot=async(t,n)=>{if(Le.current||!Re.current)throw Error(`busy`);Le.current=!0,ue(!0),v(``);try{let r=await We(),i=r.blocks.find(e=>e.id===t.blockId);if(!i)throw Error(`stale`);let a=$s(r,{...t,baseRevision:i.revision},n),o=await e.saveDocBlocks(c,{opId:V(),epoch:r.epoch,baseDocRevision:r.revision,changes:a});if(o.status===`stale`)throw Error(`stale`);if(o.status!==`accepted`&&o.status!==`unchanged`)throw Error(o.status);let l=Zc(o),u=Re.current;u&&(u.remember(l),u.reset(l),o.status===`accepted`&&be(l.revision));let d=R?.turn.scope,f=d&&d.mode!==`document`&&d.selection.ranges.some(e=>e.blockId===t.blockId);de(e=>e.filter(e=>e.blockId!==t.blockId)),f&&R&&(R.turn.requestId&&e.cancelDocTurn(c,R.turn.requestId).catch(()=>void 0),R.text&&_(c).replace(R.text,``),ge(void 0),Fe.current=void 0),v(s(`已修改选中文字`,`Updated the selected text`))}catch(e){throw He(e),e}finally{Le.current=!1,ue(!1)}},st=L?.turn.scope,ct=st&&st.mode!==`document`?st.selection:void 0,lt=_e||(st?.mode===`document`?st.epoch!==B.epoch||st.baseDocRevision!==B.revision||u.dirty:ct&&(ct.epoch!==B.epoch||[...ct.ranges,...ct.images].some(e=>`interactive`in e&&e.interactive?e.baseRevision!==B.revision:B.blocks.find(t=>t.id===e.blockId)?.revision!==e.baseRevision))),ut=t=>$e(async n=>{let{opId:r,proposal:i,turn:a}=t;if(a.scope.mode===`ranges`)try{Bs(n,a.scope.selection)}catch(e){throw ve(!0),e}let o=`kind`in i&&i.kind===`document`||`mode`in i&&i.mode===`regenerate`,l=B.blocks.flatMap((e,t)=>e.kind===`image`?[`#${t+1} ${e.alt}`]:[]),d=l.length?s(`将移除以下图片：`,`Images to be removed: `)+l.join(`、`):``;if(o&&!window.confirm(s(`替换全文并保留旧版？`,`Replace the entire document and keep the previous version?`)+`
`+d)||`kind`in i&&i.kind===`ranges`&&i.edits.some(e=>!e.replacementText)&&!window.confirm(s(`建议中包含删除，确认采用？`,`This proposal deletes text. Apply?`)))return;let f=`mode`in i?i.mode===`regenerate`?await e.writeDocBodies(c,r,n.revision,js(i.html),!0):{status:`invalid`,ids:[]}:o?await e.adoptDoc(c,r,i.requestId,i):i.kind===`ranges`?await e.applyDocPatch(c,r,i.requestId,i):await e.saveDocBlocks(c,{opId:r,epoch:n.epoch,baseDocRevision:n.revision,changes:i.blocks.map(e=>{let t=js(e.html),n=t.length===1?t[0]:zo({kind:`html`,html:bs(e.html)});return{blockId:e.blockId,baseRevision:e.baseRevision,body:n}})});(f.status===`stale`||f.status===`missing`)&&ve(!0);let p=Zc(f);u.remember(p),u.reset(p),Ze(),Qe(),f.status===`accepted`&&u.undo.length&&be(p.revision)}),dt=e=>b({...y,split:Math.max(28,Math.min(46,Math.round(e)))}),ft=async()=>{let n=await Nl(e,B,t.title);Ju({filename:`${t.title}.html`,html:n}),B.blocks.some(e=>e.kind===`image`)&&!n.includes(`data:image/`)&&v(s(`副本中有图片不可用`,`Some images were unavailable in the copy`))},pt=async()=>{try{Ll(await Nl(e,B,t.title))}catch{v(s(`当前内容超限或无效，无法在浏览器打开`,`This document is too large or invalid to open`))}},mt=()=>$e(async()=>{if(!e.createSession||!window.confirm(s(`清空当前对话上下文并开启新对话？文档正文和版本历史会完整保留。`,`Clear conversation context and start a new chat? The document and its version history will be kept.`)))return;let n=await e.createSession().catch(()=>void 0);if(!n){v(s(`当前无法创建新对话，请稍后重试`,`Unable to start a new conversation. Please retry.`));return}let i=await e.rebindDocSession(c,t.sessionId??``,n);Qe(),Ze(),ge(void 0),Se(void 0),me([]),Ge.current.clear(),Fe.current=void 0,Ke.current=0,je.current.clear(),Pe.current.clear(),r(i),v(s(`已清空上下文并开启新对话`,`Context cleared. Started a new conversation.`))}),ht=async t=>{let n=await e.listDocVersions(c,t);oe(t?ae.concat(n):n),t||(ce(u.saved),Ie.current?.showModal())};return(0,f.jsxs)(`div`,{ref:Ce,className:`ms-doc`,"data-pane":x,style:{"--doc-split":`${y.split}%`},children:[(0,f.jsx)(`style`,{children:`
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
.ms-doc-tip-wrap { position:relative; display:inline-flex; align-items:center }
.ms-doc-tip-wrap::after {
  content:attr(data-tip); position:absolute; top:calc(100% + 6px); left:50%; transform:translateX(-50%) translateY(-2px);
  padding:4px 8px; border-radius:6px; white-space:nowrap; pointer-events:none; z-index:30;
  font-size:11.5px; font-weight:500; line-height:1.35;
  background:#1e293b; color:#f8fafc; box-shadow:0 4px 12px rgba(15,23,42,.22);
  opacity:0; transition:opacity 120ms ease, transform 120ms ease;
}
.ms-doc-tip-wrap:hover::after,
.ms-doc-tip-wrap:focus-within::after {
  opacity:1; transform:translateX(-50%) translateY(0);
}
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
.ms-doc .ms-doc-head .ms-doc-pick-toggle { gap:6px }
.ms-doc .ms-doc-head .ms-doc-pick-mark {
  width:13px; height:13px; box-sizing:border-box; flex:none;
  border-radius:3px; border:1.5px solid color-mix(in srgb, currentColor 55%, var(--ms-line-strong));
  background:var(--dsw-alias-bg-base); display:inline-grid; place-items:center;
}
.ms-doc .ms-doc-head .ms-doc-pick-mark::after {
  content:''; width:3px; height:6px; border:solid transparent; border-width:0 1.7px 1.7px 0;
  transform:rotate(40deg) translate(-0.5px, -1px);
}
.ms-doc .ms-doc-head .ms-doc-pick-toggle[aria-pressed="true"] {
  border-color:#6a5ae0;
  background:color-mix(in srgb, #6a5ae0 88%, var(--dsw-alias-bg-base));
  color:#fff; font-weight:650;
  box-shadow:0 1px 2px color-mix(in srgb, #6a5ae0 42%, transparent);
}
.ms-doc .ms-doc-head .ms-doc-pick-toggle[aria-pressed="true"]:hover:not(:disabled) {
  border-color:#5848c9;
  background:color-mix(in srgb, #5848c9 90%, var(--dsw-alias-bg-base));
  color:#fff;
}
.ms-doc .ms-doc-head .ms-doc-pick-toggle[aria-pressed="true"] .ms-doc-pick-mark {
  background:#fff; border-color:#fff;
}
.ms-doc .ms-doc-head .ms-doc-pick-toggle[aria-pressed="true"] .ms-doc-pick-mark::after {
  border-color:#6a5ae0;
}
.ms-doc .ms-doc-head .ms-doc-switch { display:none }

.ms-doc-note {
  display:flex; align-items:center; flex-wrap:wrap; gap:6px 10px; padding:8px 14px;
  border-bottom:1px solid var(--ms-line); background:var(--ms-panel); font-size:13px; overflow-wrap:anywhere;
}
.ms-doc-pending { flex-direction:column; align-items:stretch; gap:6px; background:color-mix(in srgb, var(--ms-brand) 6%, var(--ms-panel)) }
.ms-doc-pending-bar { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px }
.ms-doc-pending-note { font-weight:500; color:var(--dsw-alias-label-primary) }
.ms-doc-pending-btns { display:flex; align-items:center; gap:6px }
.ms-doc-pending-preview { font-size:12px; color:var(--dsw-alias-label-secondary) }
.ms-doc-pending-preview summary { cursor:pointer; user-select:none; color:var(--dsw-alias-label-tertiary) }
.ms-doc-pending-preview pre { margin-top:6px; max-height:11rem; border-radius:8px; border:1px solid var(--ms-line) }
.ms-doc-error { color:var(--ms-rose) }
.ms-doc-body { flex:1; display:flex; overflow:hidden; min-height:0 }
.ms-doc-chat,.ms-doc-side { min-width:0; min-height:0; display:flex; flex-direction:column; overflow:hidden }
.ms-doc-chat { flex:0 0 var(--doc-split); position:relative; background:var(--dsw-alias-bg-base) }

/* --- Chat column: clean header, reference pills, and native Conversation --- */
.ms-doc-chat-head {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:8px 12px; min-height:42px; box-sizing:border-box;
  border-bottom:1px solid color-mix(in srgb, var(--ms-line) 82%, transparent);
  background:color-mix(in srgb, var(--ms-panel) 55%, var(--dsw-alias-bg-base));
}
.ms-doc-chat-brand { display:inline-flex; align-items:center; gap:7px; min-width:0; flex:none }
.ms-doc-chat-head-right { display:inline-flex; align-items:center; gap:6px; min-width:0; justify-content:flex-end }
.ms-doc-chat-reset {
  flex:none; padding:2px 8px; min-height:24px; border-radius:999px; cursor:pointer;
  font-size:11px; font-weight:560; white-space:nowrap;
  color:var(--dsw-alias-label-secondary); background:transparent;
  border:1px solid color-mix(in srgb, var(--ms-line) 85%, transparent);
  transition:border-color 120ms ease, color 120ms ease, background-color 120ms ease;
}
.ms-doc-chat-reset:hover:not(:disabled) {
  color:var(--ms-brand); border-color:color-mix(in srgb, var(--ms-brand) 40%, var(--ms-line));
  background:color-mix(in srgb, var(--ms-brand) 8%, transparent);
}
.ms-doc-chat-reset:disabled { opacity:.45; cursor:default }
.ms-doc-chat-dot {
  width:7px; height:7px; border-radius:999px; flex:none;
  background:var(--ms-brand); box-shadow:0 0 0 3px color-mix(in srgb, var(--ms-brand) 16%, transparent);
}
.ms-doc-chat-title { font-size:12px; font-weight:650; letter-spacing:.01em; color:var(--dsw-alias-label-primary); white-space:nowrap }
.ms-doc-chat-scope {
  flex:0 1 auto; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  padding:2px 8px; border-radius:999px; font-size:11px; font-weight:500;
  color:var(--dsw-alias-label-tertiary); background:var(--ms-panel-2);
  border:1px solid color-mix(in srgb, var(--ms-line) 75%, transparent);
}
.ms-doc-chat-scope[data-active="true"] {
  color:var(--ms-brand); background:color-mix(in srgb, var(--ms-brand) 10%, var(--dsw-alias-bg-base));
  border-color:color-mix(in srgb, var(--ms-brand) 30%, transparent); font-weight:600;
}
.ms-doc-chat-stage {
  flex:1; position:relative; display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden;
}
.ms-doc-refs {
  position:absolute; left:12px; right:12px; bottom:12px; z-index:6;
  display:flex; flex-direction:column; gap:6px; padding:8px 12px 9px;
  border:1px solid color-mix(in srgb, var(--ms-brand) 26%, var(--ms-line));
  border-radius:12px;
  background:color-mix(in srgb, var(--dsw-alias-bg-base) 96%, transparent);
  backdrop-filter:blur(10px);
  box-shadow:0 -4px 18px -8px rgb(15 23 42 / 14%), 0 2px 10px -2px rgb(15 23 42 / 8%);
}
.ms-doc-refs-head {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  font-size:11px; color:var(--dsw-alias-label-secondary);
}
.ms-doc .ms-doc-refs-clear {
  font:inherit; font-size:11px; color:var(--dsw-alias-label-tertiary);
  background:transparent; border:0; padding:1px 6px; border-radius:6px; cursor:pointer;
}
.ms-doc .ms-doc-refs-clear:hover { color:var(--dsw-alias-label-primary); background:var(--ms-panel-2) }
.ms-doc-refs-list {
  display:flex; flex-wrap:wrap; gap:5px; max-height:84px; overflow-y:auto;
}
.ms-doc-chip {
  display:inline-flex; align-items:center; max-width:100%; border-radius:8px;
  background:var(--dsw-alias-bg-base); border:1px solid color-mix(in srgb, var(--ms-brand) 26%, var(--ms-line));
  box-shadow:0 1px 2px rgb(16 24 40 / 4%); overflow:hidden;
}
.ms-doc-chip button {
  font:inherit; font-size:11.5px; color:inherit; background:transparent; border:0; cursor:pointer;
  transition:background-color 120ms ease, color 120ms ease;
}
.ms-doc-chip button:first-child {
  display:inline-flex; align-items:center; gap:5px; min-width:0; max-width:220px;
  padding:3px 7px; text-align:left;
}
.ms-doc-chip button:first-child:hover { background:color-mix(in srgb, var(--ms-brand) 8%, transparent) }
.ms-doc-chip-idx {
  flex:none; font:600 10.5px/1.3 ui-monospace, monospace; color:var(--ms-brand);
}
.ms-doc-chip-text {
  min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  color:var(--dsw-alias-label-primary);
}
.ms-doc-chip-del {
  flex:none; padding:3px 6px; color:var(--dsw-alias-label-tertiary);
  border-left:1px solid color-mix(in srgb, var(--ms-line) 70%, transparent) !important;
}
.ms-doc-chip-del:hover { color:var(--ms-rose); background:color-mix(in srgb, var(--ms-rose) 10%, transparent) }
/* The host's own Conversation fills the column; the studio only sizes it. */
.ms-doc-chat-native { flex:1; display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden }
.ms-doc-chat-native > * { flex:1; min-height:0 }
/* Keep a pasted payload or code fence from turning one tool result into a full-screen wall. */
.ms-doc-chat-native pre {
  max-height:10rem; overflow:auto; padding:8px 10px; border-radius:8px;
  border:1px solid color-mix(in srgb, var(--ms-line) 85%, transparent);
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--ms-panel));
  font-size:11.5px; line-height:1.55; white-space:pre-wrap; word-break:break-word;
}
.ms-doc-chat-native code { overflow-wrap:anywhere }
.ms-doc-chat-note { margin:0; padding:14px; color:var(--dsw-alias-label-secondary); font-size:13px }
.ms-doc-actions { display:flex; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px; border-top:1px solid var(--ms-line); border-bottom:0 }
.ms-doc-actions { background:var(--ms-brand-wash); justify-content:flex-end }
.ms-doc-actions span { margin-right:auto; font-size:12.5px; font-weight:550 }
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

/* --- Reading face: full-bleed Cursor-style standalone page in a frame ---- */
.ms-doc-reader {
  position:relative; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden; padding:0;
  background:var(--dsw-alias-bg-base);
}
.ms-doc-reader-frame {
  flex:1; width:100%; height:100%; border:0; background:transparent;
}
.ms-doc-reader-note {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:6px 14px; font-size:12.5px;
  background:color-mix(in srgb, var(--ms-brand) 10%, var(--ms-panel));
  border-bottom:1px solid var(--ms-line);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar {
  position:absolute; z-index:4; display:flex; align-items:center; gap:2px;
  width:max-content; max-width:calc(100% - 16px); padding:4px; border-radius:999px;
  background:color-mix(in srgb, var(--dsw-alias-bg-base) 92%, transparent);
  border:1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, white 72%, transparent),
    0 1px 2px rgb(15 23 42 / 5%),
    0 14px 36px -14px rgb(15 23 42 / 38%);
  backdrop-filter:blur(16px) saturate(1.35);
  -webkit-backdrop-filter:blur(16px) saturate(1.35);
  transform:translateX(-50%);
  user-select:none;
  animation:ms-doc-bar-in 180ms cubic-bezier(.2,.7,.3,1);
}
@keyframes ms-doc-bar-in {
  from { opacity:0; transform:translateX(-50%) translateY(6px) }
  to { opacity:1; transform:translateX(-50%) translateY(0) }
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar button {
  appearance:none; display:inline-flex; align-items:center; justify-content:center; gap:6px;
  height:30px; margin:0; padding:0 12px; border:0; border-radius:999px; cursor:pointer;
  background:transparent; color:var(--dsw-alias-label-secondary);
  font-family:inherit; font-size:12.5px; font-weight:600; line-height:1; letter-spacing:-0.01em;
  white-space:nowrap;
  transition:background-color 140ms ease, color 140ms ease, box-shadow 140ms ease, filter 140ms ease;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar button:focus-visible {
  outline:2px solid var(--ms-brand); outline-offset:2px;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-add {
  padding:0 13px 0 11px; color:#fff;
  background:linear-gradient(180deg, color-mix(in srgb, white 20%, var(--ms-brand)), var(--ms-brand) 46%, color-mix(in srgb, #000 14%, var(--ms-brand)));
  box-shadow:inset 0 1px 0 rgb(255 255 255 / 32%), 0 1px 2px color-mix(in srgb, var(--ms-brand) 42%, transparent);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-add:hover { filter:brightness(1.08) }
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-add:active { filter:brightness(.96) }
.ms-doc .ms-doc-reader .ms-doc-reader-bar-add,
.ms-doc .ms-doc-reader .ms-doc-reader-bar-edit { --ms-bar-ico:none }
.ms-doc .ms-doc-reader .ms-doc-reader-bar-add {
  --ms-bar-ico:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill%3D%22%23000%22%20d%3D%22M2.15%203.35c0-.8.65-1.45%201.45-1.45h8.8c.8%200%201.45.65%201.45%201.45v5.15c0%20.8-.65%201.45-1.45%201.45H6.55L4.15%2012.4c-.42.38-1.1.08-1.1-.48V9.95h-.45c-.8%200-1.45-.65-1.45-1.45V3.35z%22%2F%3E%3C%2Fsvg%3E");
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-edit {
  --ms-bar-ico:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill%3D%22%23000%22%20d%3D%22M10.72%201.86a1.45%201.45%200%200%201%202.05%200l1.37%201.37a1.45%201.45%200%200%201%200%202.05L6.22%2013.2l-3.15.79a.6.6%200%200%201-.73-.73l.79-3.15%207.59-7.25z%22%2F%3E%3C%2Fsvg%3E");
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-add::before,
.ms-doc .ms-doc-reader .ms-doc-reader-bar-edit::before {
  content:""; width:14px; height:14px; flex:none; background:currentColor;
  -webkit-mask:var(--ms-bar-ico) center / contain no-repeat;
  mask:var(--ms-bar-ico) center / contain no-repeat;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-rule {
  width:1px; align-self:stretch; margin:7px 4px; border-radius:1px;
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-edit {
  padding:0 12px 0 10px; background:transparent; color:var(--dsw-alias-label-secondary);
  box-shadow:none; font-weight:560;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-edit:hover {
  background:color-mix(in srgb, var(--ms-brand) 9%, transparent); color:var(--ms-brand);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-sub {
  height:30px; padding:0 11px; background:transparent; color:var(--dsw-alias-label-secondary);
  box-shadow:none; font-weight:560;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-sub:hover {
  background:color-mix(in srgb, var(--ms-brand) 9%, transparent); color:var(--ms-brand);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-scopes {
  display:flex; align-items:center; height:30px; padding:2px; gap:1px; border-radius:999px;
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-scopes .ms-doc-reader-bar-sub {
  height:26px; min-width:4.8em; padding:0 8px; border-radius:999px;
  background:transparent; color:var(--dsw-alias-label-secondary);
  font-size:12px; font-weight:560; box-shadow:none;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-scopes .ms-doc-reader-bar-sub:hover {
  background:color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent);
  color:var(--dsw-alias-label-primary);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-scopes .ms-doc-reader-bar-sub[data-active="true"] {
  background:var(--dsw-alias-bg-base); color:var(--ms-brand); font-weight:650;
  box-shadow:0 1px 2px rgb(15 23 42 / 10%), 0 0 0 0.5px color-mix(in srgb, var(--ms-brand) 32%, transparent);
}
.ms-doc-reader-edit {
  position:absolute; z-index:5; width:min(320px, calc(100% - 16px));
  display:flex; flex-direction:column; gap:8px; padding:8px; border-radius:12px;
  background:var(--dsw-alias-bg-base);
  border:1px solid color-mix(in srgb, var(--ms-line) 90%, transparent);
  box-shadow:0 10px 28px rgb(15 23 42 / 20%);
  transform:translateX(-50%);
}
.ms-doc-reader-edit label {
  display:flex; flex-direction:column; gap:6px;
  font-size:12px; font-weight:600; color:var(--dsw-alias-label-secondary);
}
.ms-doc-reader-edit textarea {
  width:100%; min-height:68px; max-height:180px; resize:vertical; box-sizing:border-box;
  border-radius:8px; border:1px solid var(--ms-line); padding:8px;
  font:400 13.5px/1.55 inherit; color:var(--dsw-alias-label-primary); background:var(--ms-panel);
}
.ms-doc-reader-edit-actions { display:flex; justify-content:flex-end; gap:6px }
.ms-doc-reader-edit-actions button {
  padding:5px 12px; border-radius:7px; border:0; cursor:pointer;
  background:var(--ms-panel-2); color:var(--dsw-alias-label-secondary); font:600 12.5px/1.3 inherit;
}
.ms-doc-reader-edit-actions button[type="submit"] { background:var(--ms-brand); color:#fff }
.ms-doc-reader-edit-actions button:disabled { opacity:.5; cursor:default }
.ms-doc-reader[data-reader="error"] {
  align-items:center; justify-content:center; padding:24px; color:var(--dsw-alias-label-secondary); font-size:13px;
}
.ms-doc-reader[data-reader="loading"] {
  align-items:stretch; justify-content:center; padding:clamp(16px, 3cqw, 36px);
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 4%, var(--ms-panel));
}
.ms-doc-reader-skeleton {
  width:min(100%, 820px); margin:0 auto; padding:36px clamp(24px, 6cqw, 58px);
  display:flex; flex-direction:column; gap:14px; border-radius:16px;
  border:1px solid var(--ms-line); background:var(--dsw-alias-bg-base);
  box-shadow:0 18px 42px -24px rgb(15 23 42 / 14%);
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

/* --- Cursor-style inline quote chips inside sent user message bubbles --- */
.ms-doc-inline-quotes {
  display:inline; vertical-align:baseline;
}
.ms-doc-q-chip {
  display:inline-flex; align-items:center; gap:4px; max-width:220px;
  margin:0 6px 2px 0; padding:1px 6px 1px 4px; border-radius:6px; border:0;
  background:color-mix(in srgb, var(--ms-brand) 9%, transparent);
  color:var(--dsw-alias-link, #3b82f6); font:500 12.5px/1.45 inherit;
  vertical-align:baseline; cursor:pointer; text-decoration:none;
  transition:background-color 120ms ease;
}
.ms-doc-q-chip:hover {
  background:color-mix(in srgb, var(--ms-brand) 16%, transparent);
}
.ms-doc-q-ico {
  flex:none; font-size:11px; line-height:1; opacity:.65;
  color:var(--dsw-alias-label-secondary);
}
.ms-doc-q-label {
  overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  color:var(--dsw-alias-link, #3b82f6);
}
.ms-doc-q-tag {
  flex:none; padding:0 4px; border-radius:4px; font-size:10.5px; font-weight:600;
  color:var(--dsw-alias-label-secondary);
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.ms-doc-q-chip[data-kind="text"] .ms-doc-q-tag {
  padding:0; background:transparent; font-weight:500; opacity:.72;
  color:var(--dsw-alias-label-tertiary);
}

/* --- Fullscreen image lightbox in reading view -------------------------- */
.ms-doc-lightbox {
  position:fixed; inset:0; z-index:40; display:flex; flex-direction:column;
  align-items:center; justify-content:center; gap:12px; padding:54px 24px 48px;
  background:rgba(8, 12, 20, 0.84); backdrop-filter:blur(8px);
}
.ms-doc-lightbox-tools {
  position:fixed; top:14px; right:18px; display:flex; align-items:center; gap:8px; z-index:2;
}
.ms-doc .ms-doc-lightbox .ms-doc-lightbox-tools button {
  min-width:34px; height:34px; padding:0 13px; border-radius:999px; cursor:pointer;
  border:1px solid rgba(255,255,255,.32); background:rgba(15,23,42,.82); color:#f8fafc;
  font:600 13px/1 inherit; backdrop-filter:blur(8px);
  box-shadow:0 4px 14px rgba(0,0,0,.35);
}
.ms-doc .ms-doc-lightbox .ms-doc-lightbox-tools button:hover {
  background:rgba(30,41,59,.96); border-color:rgba(255,255,255,.55); color:#ffffff;
}
.ms-doc-lightbox-stage {
  max-width:94vw; max-height:80vh; overflow:auto; display:grid; place-items:center;
  border-radius:12px;
}
.ms-doc-lightbox-stage img {
  display:block; max-width:92vw; max-height:78vh; width:auto; height:auto;
  object-fit:contain; border-radius:12px; cursor:zoom-in;
  box-shadow:0 24px 64px rgba(0,0,0,.55);
}
.ms-doc-lightbox-stage img[data-actual="true"] {
  max-width:none; max-height:none; cursor:zoom-out;
}
.ms-doc-lightbox-foot {
  display:flex; flex-direction:column; align-items:center; gap:3px; text-align:center;
  color:rgba(241,245,249,.9); font-size:12.5px; max-width:min(680px, 90vw);
}
.ms-doc-lightbox-alt { font-weight:600 }
.ms-doc-lightbox-hint { font-size:11.5px; color:rgba(203,213,225,.72) }

/* --- Version dialog ------------------------------------------------------ */
.ms-doc-dialog {
  width:min(760px,calc(100vw - 32px)); max-height:85vh; border-radius:16px; border:1px solid var(--ms-line);
  color:inherit; background:var(--dsw-alias-bg-base); box-shadow:var(--ms-shadow-2); padding:16px;
}
.ms-doc-dialog::backdrop { background:#17152466 }
.ms-doc-versions { display:flex; gap:6px; overflow:auto; padding:10px 0 }
.ms-doc-versions button { flex:none; text-align:left }
.ms-doc-versions button[aria-pressed=true] { border-color:var(--ms-brand) }

.ms-doc-layout-warn {
  border-color:#d97706; background:color-mix(in srgb,#d97706 10%,var(--dsw-alias-bg-base));
}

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
`}),(0,f.jsxs)(`div`,{className:`ms-doc-head`,children:[(0,f.jsxs)(`div`,{className:`ms-doc-head-main`,children:[(0,f.jsxs)(`button`,{className:`ms-doc-back`,disabled:le,onClick:()=>void $e(async()=>n()),title:s(`返回作品表`,`Back to works`),children:[(0,f.jsx)(`span`,{"aria-hidden":`true`,children:`←`}),(0,f.jsx)(`span`,{className:`ms-doc-back-label`,children:s(`作品表`,`Works`)})]}),N===void 0?(0,f.jsx)(`button`,{className:`ms-doc-title`,title:t.title,onClick:()=>P(t.title),children:t.title}):(0,f.jsx)(`input`,{className:`ms-doc-title-input`,autoFocus:!0,"aria-label":s(`标题`,`Title`),value:N,onChange:e=>P(e.target.value),onKeyDown:e=>{e.nativeEvent.isComposing||(e.key===`Escape`&&P(void 0),e.key===`Enter`&&e.currentTarget.blur())},onBlur:()=>{N.trim()&&N.trim()!==t.title&&e.renameWork(c,N.trim()).then(r,He),P(void 0)}}),(0,f.jsx)(`span`,{className:`ms-doc-format`,"data-format":B.format,children:B.format===`markdown`?`MD`:B.format===`docx`?`DOCX`:B.format===`pptx`?`PPTX`:`HTML`}),(0,f.jsx)(`span`,{className:`ms-doc-status`,role:`status`,"data-dirty":u.dirty?`true`:`false`,children:u.error?s(`未保存`,`Unsaved`):u.dirty?s(`正在保存…`,`Saving…`):s(`已保存`,`Saved`)})]}),(0,f.jsxs)(`div`,{className:`ms-doc-head-tools`,children:[(0,f.jsx)(`div`,{className:`ms-doc-views`,role:`tablist`,"aria-label":s(`视图`,`View`),children:B.format===`docx`?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`button`,{role:`tab`,"aria-selected":x===`read`,onClick:()=>S(`read`),children:s(`协作阅读`,`Read`)}),(0,f.jsx)(`button`,{role:`tab`,"aria-selected":x===`paged`,onClick:()=>{if(ne(!1),S(`paged`),!(C?.revision===B.revision&&C.status!==`loading`)){if(!e.renderDocxPdf){w({revision:B.revision,status:`unavailable`});return}w({revision:B.revision,status:`loading`}),e.renderDocxPdf(c,B.revision).then(async e=>{if(!e.available||!e.pdfBase64){w({revision:B.revision,status:`unavailable`});return}let t=await qu(e.pdfBase64,`application/pdf`);w(n=>(n?.url&&URL.revokeObjectURL(n.url),{revision:B.revision,status:`ready`,url:t,missingFonts:e.missingFonts}))},()=>w({revision:B.revision,status:`unavailable`}))}},children:s(`分页预览`,`Pages`)})]}):B.format===`pptx`?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`button`,{role:`tab`,"aria-selected":x===`read`,onClick:()=>S(`read`),children:s(`协作编辑`,`Edit`)}),(0,f.jsx)(`button`,{role:`tab`,"aria-selected":x===`paged`,onClick:()=>{if(ne(!1),S(`paged`),!(T?.revision===B.revision&&T.status!==`loading`)){if(!e.renderPptxPreview){E({revision:B.revision,status:`unavailable`});return}E({revision:B.revision,status:`loading`}),D(0),e.renderPptxPreview(c,B.revision).then(async e=>{if(!e.available){E({revision:B.revision,status:`unavailable`});return}if(e.mode===`images`&&e.slides&&e.slides.length>0){let t=await Promise.all(e.slides.map(async e=>({page:e.page,url:await qu(e.pngBase64,`image/png`),width:e.width,height:e.height})));E(n=>(n?.slides?.forEach(e=>URL.revokeObjectURL(e.url)),n?.pdfUrl&&URL.revokeObjectURL(n.pdfUrl),{revision:B.revision,status:`ready`,mode:`images`,slides:t,missingFonts:e.missingFonts}));return}if(e.pdfBase64){let t=await qu(e.pdfBase64,`application/pdf`);E(n=>(n?.slides?.forEach(e=>URL.revokeObjectURL(e.url)),n?.pdfUrl&&URL.revokeObjectURL(n.pdfUrl),{revision:B.revision,status:`ready`,mode:`pdf`,pdfUrl:t,missingFonts:e.missingFonts}));return}E({revision:B.revision,status:`unavailable`})},()=>E({revision:B.revision,status:`unavailable`}))}},children:s(`幻灯片预览`,`Slides`)})]}):(0,f.jsxs)(f.Fragment,{children:[z&&(0,f.jsx)(`button`,{role:`tab`,"aria-selected":x===`interactive`,onClick:()=>S(`interactive`),children:s(`交互预览`,`Interactive`)}),(0,f.jsx)(`button`,{role:`tab`,"aria-selected":x===`read`,onClick:()=>S(`read`),children:s(`阅读`,`Read`)}),(0,f.jsx)(`button`,{role:`tab`,"aria-selected":x===`source`,onClick:()=>{ne(!1),S(`source`)},children:s(`源码`,`Source`)})]})}),(x===`read`||x===`interactive`)&&(0,f.jsxs)(`button`,{type:`button`,className:`ms-doc-pick-toggle`,"aria-pressed":te,"data-active":te?`true`:void 0,title:te?s(`拾取已开启：悬停查看虚边框，单击添加到对话（再次点击或 Esc 退出）`,`Pick is on: hover for dashed bounds, click to quote (click again or Esc to exit)`):s(`开启后悬停显示虚边框，单击即可将任意区块/表格行列/图片添加到对话（Esc 退出）`,`Hover to inspect dashed bounds and click to quote blocks, table rows/cols, or images (Esc to exit)`),onClick:()=>ne(e=>!e),children:[(0,f.jsx)(`span`,{className:`ms-doc-pick-mark`,"aria-hidden":`true`}),s(`拾取区块`,`Pick block`)]}),(u.undo.length>0||u.redo.length>0)&&(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`span`,{className:`ms-doc-tip-wrap`,"data-tip":u.undo.length?s(`撤销上一次修改`,`Undo last change`):s(`暂无可撤销的修改`,`Nothing to undo`),children:(0,f.jsx)(`button`,{type:`button`,disabled:le||!u.undo.length,title:s(`撤销`,`Undo`),"aria-label":s(`撤销`,`Undo`),onClick:()=>void et(`undo`),children:`↶`})}),(0,f.jsx)(`span`,{className:`ms-doc-tip-wrap`,"data-tip":u.redo.length?s(`重做已撤销的修改`,`Redo change`):s(`暂无可重做的修改`,`Nothing to redo`),children:(0,f.jsx)(`button`,{type:`button`,disabled:le||!u.redo.length,title:s(`重做`,`Redo`),"aria-label":s(`重做`,`Redo`),onClick:()=>void et(`redo`),children:`↷`})})]}),B.format!==`docx`&&B.format!==`pptx`&&(0,f.jsxs)(`button`,{className:`ms-doc-open`,disabled:le,onClick:()=>void pt(),title:s(`在浏览器中打开这一页`,`Open this page in a browser`),children:[(0,f.jsx)(`span`,{"aria-hidden":`true`,children:`↗`}),(0,f.jsx)(`span`,{className:`ms-doc-open-label`,children:s(`在浏览器打开`,`Open in browser`)})]}),(0,f.jsxs)(`button`,{className:`ms-doc-history`,disabled:le,onClick:()=>void $e(()=>ht()),title:s(`版本历史`,`Version history`),children:[`v`,B.revision]}),(0,f.jsx)(`select`,{className:`ms-doc-zoom`,"aria-label":s(`缩放`,`Zoom`),value:y.zoom,onChange:e=>b({...y,zoom:Number(e.target.value)}),children:[80,90,100,110,125,150].map(e=>(0,f.jsxs)(`option`,{value:e,children:[e,`%`]},e))}),(0,f.jsx)(`button`,{className:`ms-doc-export`,disabled:le,onClick:()=>void $e(async t=>Ju(await e.exportDoc(c,t.revision))),children:s(`导出`,`Export`)}),(0,f.jsx)(`button`,{className:`ms-doc-switch`,onClick:()=>_(c).focus(),children:s(`对话`,`Chat`)})]})]}),u.error&&(0,f.jsxs)(`div`,{className:`ms-doc-note ms-doc-error`,role:`alert`,children:[u.error===`stale`?s(`原文已变化，请先下载副本`,`Conflict. Download your copy first.`):s(`保存失败`,`Save failed`),(0,f.jsx)(`button`,{onClick:()=>void $e(async()=>{}),children:s(`重试`,`Retry`)}),(0,f.jsx)(`button`,{onClick:()=>void ft().catch(He),children:s(`下载副本`,`Download copy`)}),(0,f.jsx)(`button`,{onClick:()=>{window.confirm(s(`舍弃未保存的改动并重新加载？`,`Discard local changes and reload?`))&&e.readDoc(c).then(e=>{u.undo.length=u.redo.length=0,u.reset(e),Ze(),Qe()},He)},children:s(`重新加载`,`Reload`)})]}),g&&(0,f.jsxs)(`div`,{className:`ms-doc-note`,role:`status`,children:[g,(0,f.jsx)(`button`,{"aria-label":s(`关闭`,`Dismiss`),onClick:()=>v(``),children:`×`})]}),xe!==void 0&&(0,f.jsxs)(`div`,{className:`ms-doc-note ms-doc-pending`,role:`status`,"data-pending":``,children:[(0,f.jsxs)(`div`,{className:`ms-doc-pending-bar`,children:[(0,f.jsx)(`span`,{className:`ms-doc-pending-note`,children:xe.note}),(0,f.jsxs)(`div`,{className:`ms-doc-pending-btns`,children:[xe.take!==void 0&&(0,f.jsx)(`button`,{className:`ms-doc-accept`,onClick:xe.take,children:s(`写入正文`,`Write into the document`)}),(0,f.jsx)(`button`,{onClick:()=>{navigator.clipboard?.writeText(xe.text).catch(He)},children:s(`复制`,`Copy`)}),(0,f.jsx)(`button`,{"aria-label":s(`关闭`,`Dismiss`),onClick:()=>Se(void 0),children:`×`})]})]}),(0,f.jsxs)(`details`,{className:`ms-doc-pending-preview`,children:[(0,f.jsxs)(`summary`,{children:[s(`查看待写入内容预览`,`Preview content`),`（`,Array.from(xe.text).slice(0,42).join(``),xe.text.length>42?`…`:``,`）`]}),(0,f.jsx)(`pre`,{className:`ms-doc-source`,"data-pending-text":``,children:xe.text})]})]}),ye===B.revision&&!u.dirty&&(0,f.jsxs)(`div`,{className:`ms-doc-note`,role:`status`,children:[s(`已写入正文`,`Written into the document`),` `,(0,f.jsx)(`button`,{onClick:()=>void et(`undo`),children:s(`撤销`,`Undo`)})]}),re.length>0&&(0,f.jsxs)(`div`,{className:`ms-doc-note ms-doc-layout-warn`,role:`alert`,children:[(0,f.jsxs)(`span`,{children:[s(`检测到 ${re.length} 处排版异常：`,`${re.length} layout issue(s) detected: `),re[0].message]}),e.mirror&&t.sessionId&&(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-accept`,onClick:()=>{let n=re.map((e,t)=>`${t+1}. ${e.message}`).join(`
`);j([]),e.mirror?.prompt(t.sessionId,`【渲染后布局探针检测到排版异常】请修复以下问题并确保不跑版、不改动非调整区：\n${n}`,V()).catch(He)},children:s(`让助手修复`,`Ask assistant to fix`)}),u.undo.length>0&&(0,f.jsx)(`button`,{type:`button`,onClick:()=>{j([]),et(`undo`)},children:s(`撤销本次修改`,`Undo`)}),(0,f.jsx)(`button`,{type:`button`,"aria-label":s(`忽略`,`Dismiss`),onClick:()=>j([]),children:`×`})]}),M&&(0,f.jsxs)(`div`,{className:`ms-doc-note ms-doc-layout-warn`,role:`alert`,"data-runtime-error":``,children:[(0,f.jsxs)(`span`,{children:[s(`检测到交互脚本运行异常：`,`Interactive script runtime error: `),M]}),e.mirror&&t.sessionId&&(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-accept`,onClick:()=>{let n=M;ie(``),e.mirror?.prompt(t.sessionId,`【交互预览检测到脚本运行异常】请定位并修复以下运行时错误，并保持页面原有交互功能：\n${n}`,V()).catch(He)},children:s(`让助手修复`,`Ask assistant to fix`)}),u.undo.length>0&&(0,f.jsx)(`button`,{type:`button`,onClick:()=>{ie(``),et(`undo`)},children:s(`撤销本次修改`,`Undo`)}),(0,f.jsx)(`button`,{type:`button`,"aria-label":s(`忽略`,`Dismiss`),onClick:()=>ie(``),children:`×`})]}),(0,f.jsxs)(`div`,{className:`ms-doc-body`,children:[(0,f.jsxs)(`div`,{className:`ms-doc-chat`,children:[(0,f.jsxs)(`div`,{className:`ms-doc-chat-head`,children:[(0,f.jsxs)(`div`,{className:`ms-doc-chat-brand`,children:[(0,f.jsx)(`span`,{className:`ms-doc-chat-dot`,"aria-hidden":`true`}),(0,f.jsx)(`span`,{className:`ms-doc-chat-title`,children:s(`写作助手`,`Writing Assistant`)})]}),(0,f.jsxs)(`div`,{className:`ms-doc-chat-head-right`,children:[(0,f.jsx)(`span`,{className:`ms-doc-chat-scope`,"data-active":F.length+I.length>0?`true`:`false`,title:s(`对话会自动附带当前文档上下文，无需手动复制粘贴`,`Document context is attached automatically on each turn`),children:F.length>0?s(`已引用 ${F.length} 段${I.length?` · ${I.length} 图`:``}`,`${F.length} quoted${I.length?` · ${I.length} img`:``}`):I.length>0?s(`已引用 ${I.length} 图 · 可替换`,`${I.length} image · editable`):s(`全文上下文 · 选中可引用`,`Full doc context · select to quote`)}),e.createSession&&(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-chat-reset`,disabled:le,title:s(`清空对话历史并开启新对话（当前文档内容会完整保留）`,`Clear chat history and start a new conversation (keeps the document)`),onClick:()=>void mt(),children:s(`清空上下文`,`Clear context`)})]})]}),(0,f.jsxs)(`div`,{ref:De,className:`ms-doc-chat-stage`,children:[o?o({workId:c,sessionId:t.sessionId??``,zh:i}):(0,f.jsx)(`p`,{className:`ms-doc-chat-note`,children:s(`当前宿主没有会话界面，仍可手写、保存和导出。`,`Chat is unavailable. Editing and export still work.`)}),(0,f.jsx)(Ku,{stageRef:De,records:pe,zh:i,onLocate:e=>{S(`read`);let t=e.kind===`text`?e.rangeId:e.refId;requestAnimationFrame(()=>Te.current?.reveal(t))}}),Be&&(0,f.jsxs)(`div`,{className:`ms-doc-refs`,"data-docked":Oe===void 0?`flow`:`composer`,style:Oe===void 0?void 0:{bottom:`${Oe.bottom}px`,left:`${Oe.left}px`,right:`${Oe.right}px`},"aria-label":s(`已引用的文档片段`,`Quoted passages`),children:[(0,f.jsxs)(`div`,{className:`ms-doc-refs-head`,children:[(0,f.jsx)(`span`,{children:s(`已附 ${F.length+I.length} 处引用（下条消息自动携带）`,`${F.length+I.length} attached for next message`)}),(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-refs-clear`,onClick:rt,children:s(`清空`,`Clear`)})]}),(0,f.jsxs)(`div`,{className:`ms-doc-refs-list`,children:[F.map((e,t)=>{let n=Ou(e,Pe.current.get(e.rangeId)),r=Du(n,i),a=n===`text`?`#${t+1}`:`${r.icon} ${r.label}`;return(0,f.jsxs)(`div`,{className:`ms-doc-chip`,title:e.quote,children:[(0,f.jsxs)(`button`,{type:`button`,onClick:()=>{e.interactive?.selector&&z?(S(`interactive`),requestAnimationFrame(()=>Ee.current?.reveal(e.interactive.selector))):(S(`read`),requestAnimationFrame(()=>Te.current?.reveal(e.rangeId)))},children:[(0,f.jsx)(`span`,{className:`ms-doc-chip-idx`,children:a}),(0,f.jsx)(`span`,{className:`ms-doc-chip-text`,children:Array.from(e.quote.replace(/\s+/g,` `).trim()).slice(0,36).join(``)})]}),(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-chip-del`,"aria-label":s(`移除引用`,`Remove reference`),onClick:()=>void it(e.rangeId),children:`×`})]},e.rangeId)}),I.map(e=>(0,f.jsxs)(`div`,{className:`ms-doc-chip`,children:[(0,f.jsxs)(`button`,{type:`button`,onClick:()=>{S(`read`),requestAnimationFrame(()=>Te.current?.reveal(e.refId))},children:[(0,f.jsx)(`span`,{className:`ms-doc-chip-idx`,children:s(`🖼 图片 ${e.ordinal}`,`🖼 Img ${e.ordinal}`)}),(0,f.jsx)(`span`,{className:`ms-doc-chip-text`,children:e.alt||s(`图片目标`,`Image target`)})]}),(0,f.jsx)(`button`,{type:`button`,className:`ms-doc-chip-del`,"aria-label":s(`移除引用`,`Remove reference`),onClick:()=>void it(e.refId),children:`×`})]},e.refId))]})]})]}),L&&(0,f.jsxs)(`div`,{className:`ms-doc-actions ms-doc-patch-bar`,children:[(0,f.jsx)(`span`,{children:lt?s(`原文已变化`,`Original changed`):s(`建议待确认`,`Review suggestion`)}),lt&&(0,f.jsx)(`button`,{onClick:()=>{let e=L.proposal,t=`mode`in e?e.mode===`regenerate`?e.html:e.mode===`replace`?e.edits.map(e=>e.replace??e.html??e.text??e.cells?.join(` | `)??e.imageSrc??``).join(`
`):``:e.kind===`document`?e.html:e.kind===`blocks`?e.blocks.map(e=>e.html).join(`
`):e.edits.map(e=>e.replacementText).join(`
`);navigator.clipboard?.writeText(t).catch(He)},children:s(`复制建议`,`Copy`)}),(0,f.jsx)(`button`,{disabled:le,onClick:Qe,children:s(`放弃`,`Discard`)}),(0,f.jsx)(`button`,{disabled:le||!!lt||ze?.length===0,className:`ms-doc-accept`,onClick:()=>void ut(L),children:s(`采用`,`Apply`)})]})]}),(0,f.jsx)(`div`,{role:`separator`,tabIndex:0,"aria-orientation":`vertical`,"aria-valuenow":y.split,"aria-valuemin":28,"aria-valuemax":46,className:`ms-doc-split`,"aria-label":s(`调整对话宽度`,`Resize chat`),onDoubleClick:()=>dt(36),onPointerDown:e=>e.currentTarget.setPointerCapture(e.pointerId),onPointerMove:e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))return;let t=e.currentTarget.parentElement.getBoundingClientRect();if(t.width<=0)return;let n=Math.max(28,Math.min(46,Math.round(100*(e.clientX-t.left)/t.width)));we.current=n,Ce.current?.style.setProperty(`--doc-split`,`${n}%`)},onPointerUp:()=>{if(we.current!==void 0){let e=we.current;we.current=void 0,dt(e)}},onLostPointerCapture:()=>{if(we.current!==void 0){let e=we.current;we.current=void 0,dt(e)}},onKeyDown:e=>{e.key===`ArrowLeft`&&dt(y.split-1),e.key===`ArrowRight`&&dt(y.split+1),e.key===`Enter`&&dt(36)}}),(0,f.jsxs)(`div`,{className:`ms-doc-side`,children:[L&&(0,f.jsxs)(`aside`,{className:`ms-doc-preview`,children:[(0,f.jsx)(`strong`,{children:s(`建议 · 尚未写入`,`Suggestion · Not applied`)}),`mode`in L.proposal?L.proposal.mode===`regenerate`?(0,f.jsx)(`p`,{children:ze?.length?ze.map(Xu).join(`
`):s(`建议内容无效`,`Invalid proposal`)}):L.proposal.mode===`replace`?L.proposal.edits.map((e,t)=>(0,f.jsx)(`p`,{children:e.replace??e.html??e.text??e.cells?.join(` | `)??e.imageSrc??``},t)):null:L.proposal.kind===`document`?(0,f.jsx)(`p`,{children:ze?.length?ze.map(Xu).join(`
`):s(`建议内容无效`,`Invalid proposal`)}):L.proposal.kind===`blocks`?L.proposal.blocks.map(e=>(0,f.jsx)(`p`,{children:e.html},e.blockId)):L.proposal.edits.map(e=>{let t=ct?.ranges.find(t=>t.rangeId===e.rangeId);return(0,f.jsxs)(`p`,{children:[(0,f.jsxs)(`button`,{onClick:()=>{S(`read`),requestAnimationFrame(()=>Te.current?.reveal(e.rangeId))},children:[`#`,B.blocks.findIndex(e=>e.id===t?.blockId)+1,` · v`,e.baseRevision]}),` `,s(`原文`,`Original`),` `,(0,f.jsx)(`del`,{children:t?.quote}),` → `,s(`建议`,`Proposed`),` `,(0,f.jsx)(`ins`,{children:e.replacementText||s(`删除`,`Delete`)})]},e.rangeId)})]}),x===`source`&&B.format!==`docx`&&B.format!==`pptx`&&(0,f.jsx)(rd,{doc:B,title:t.title,zh:i}),x===`paged`&&B.format===`pptx`&&(0,f.jsxs)(`div`,{ref:A,className:`ms-doc-paper-pane ms-pptx-preview`,tabIndex:0,style:{display:`flex`,flexDirection:`column`,gap:10,padding:14,outline:`none`,overflow:`hidden`},onKeyDown:e=>{let t=T?.slides?.length??0;t<=1||(e.key===`ArrowLeft`&&(e.preventDefault(),D(e=>Math.max(0,e-1))),e.key===`ArrowRight`&&(e.preventDefault(),D(e=>Math.min(t-1,e+1))))},children:[T?.missingFonts&&T.missingFonts.length>0&&(0,f.jsx)(`div`,{className:`ms-doc-note`,role:`status`,children:s(`以下字体未安装已自动替换：${T.missingFonts.join(`、`)}（导出 .pptx 原字体设置不变）`,`Missing fonts substituted: ${T.missingFonts.join(`, `)} (original .pptx fonts preserved on export)`)}),T?.status===`loading`&&(0,f.jsx)(`p`,{role:`status`,children:s(`正在通过宿主引擎渲染幻灯片预览…`,`Rendering slide preview…`)}),T?.status===`unavailable`&&(0,f.jsx)(`div`,{className:`ms-doc-note`,role:`status`,children:s(`当前环境未启用幻灯片渲染引擎（officeKit），请使用「协作编辑」或直接导出 .pptx 查看真实排版。`,`Slide preview is unavailable without officeKit. Continue editing or export .pptx.`)}),T?.status===`ready`&&T.mode===`images`&&T.slides&&T.slides.length>0&&(()=>{let e=T.slides,t=Math.min(ee,e.length-1),n=e[t];return(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`div`,{style:{flex:1,minHeight:0,display:`flex`,alignItems:`center`,justifyContent:`center`,background:`var(--dsw-alias-bg-layer-2, #f1f5f9)`,borderRadius:10,padding:12},children:(0,f.jsx)(`img`,{src:n.url,alt:s(`第 ${n.page} 页幻灯片`,`Slide ${n.page}`),style:{maxWidth:`100%`,maxHeight:`100%`,objectFit:`contain`,borderRadius:6,boxShadow:`0 8px 28px rgba(15,23,42,.18)`,background:`#fff`}})}),(0,f.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,justifyContent:`center`,gap:12,fontSize:13},children:[(0,f.jsx)(`button`,{type:`button`,disabled:t<=0,onClick:()=>D(e=>Math.max(0,e-1)),children:s(`上一页`,`Prev`)}),(0,f.jsx)(`span`,{role:`status`,children:s(`第 ${t+1} / ${e.length} 页`,`Slide ${t+1} / ${e.length}`)}),(0,f.jsx)(`button`,{type:`button`,disabled:t>=e.length-1,onClick:()=>D(t=>Math.min(e.length-1,t+1)),children:s(`下一页`,`Next`)})]}),(0,f.jsx)(`div`,{style:{display:`flex`,gap:8,overflowX:`auto`,paddingBottom:4},children:e.map((e,n)=>(0,f.jsx)(`button`,{type:`button`,"aria-current":n===t?`true`:void 0,onClick:()=>D(n),style:{flex:`none`,padding:2,borderRadius:6,background:`#fff`,border:n===t?`2px solid #d24726`:`1px solid var(--ms-line, #e2e8f0)`,cursor:`pointer`},children:(0,f.jsx)(`img`,{src:e.url,alt:`${e.page}`,loading:`lazy`,decoding:`async`,style:{display:`block`,width:96,height:54,objectFit:`cover`,borderRadius:4}})},e.page))})]})})(),T?.status===`ready`&&T.mode===`pdf`&&T.pdfUrl&&(0,f.jsx)(`iframe`,{title:s(`PPT 分页预览`,`PPT PDF preview`),src:T.pdfUrl,style:{flex:1,width:`100%`,border:0,borderRadius:8}})]}),x===`paged`&&B.format===`docx`&&(0,f.jsxs)(`div`,{className:`ms-doc-paper-pane`,style:{display:`flex`,flexDirection:`column`,gap:8,padding:12},children:[C?.missingFonts&&C.missingFonts.length>0&&(0,f.jsx)(`div`,{className:`ms-doc-note`,role:`status`,children:s(`以下字体未安装已自动替换：${C.missingFonts.join(`、`)}（导出 .docx 原字体设置不变）`,`Missing fonts substituted: ${C.missingFonts.join(`, `)} (original .docx fonts preserved on export)`)}),C?.status===`loading`&&(0,f.jsx)(`p`,{role:`status`,children:s(`正在通过宿主引擎渲染分页预览…`,`Rendering paginated preview…`)}),C?.status===`unavailable`&&(0,f.jsx)(`div`,{className:`ms-doc-note`,role:`status`,children:s(`当前环境未启用分页渲染引擎（officeKit），请使用「协作阅读」进行编辑或直接导出 .docx 查看真实分页。`,`Paginated PDF preview is unavailable without officeKit. Continue editing in Read view or export .docx.`)}),C?.status===`ready`&&C.url&&(0,f.jsx)(`iframe`,{title:s(`Word 分页预览`,`Word paginated preview`),src:C.url,style:{flex:1,width:`100%`,border:0,borderRadius:8}})]}),B.rawHtml!==void 0&&(0,f.jsx)(`div`,{className:`ms-doc-paper-pane`,style:{display:x===`interactive`?`flex`:`none`},children:(0,f.jsx)(Il,{ref:Ee,html:B.rawHtml,title:t.title,zh:i,zoom:y.zoom,revision:B.revision,pickMode:x===`interactive`&&te,onPickModeChange:ne,onRuntimeError:ie,onAppend:at})}),(0,f.jsx)(`div`,{className:`ms-doc-paper-pane`,style:{display:x===`read`?`flex`:`none`},children:(0,f.jsx)(Zl,{ref:Te,api:e,doc:B,title:t.title,zh:i,zoom:y.zoom,pickMode:x===`read`&&te,onPickModeChange:ne,onLayoutIssue:Ve,ranges:ct?.ranges??F,images:ct?.images??I,onAppend:at,onManualEdit:B.rawHtml===void 0?ot:void 0})})]})]}),(0,f.jsxs)(`dialog`,{className:`ms-doc-dialog`,ref:Ie,"aria-label":s(`版本历史`,`History`),children:[(0,f.jsx)(`strong`,{children:s(`版本历史`,`History`)}),(0,f.jsxs)(`div`,{className:`ms-doc-versions`,children:[ae.map(t=>(0,f.jsxs)(`button`,{"aria-pressed":t.revision===se?.revision,onClick:()=>void e.getDocVersion(c,t.revision).then(ce,He),children:[`v`,t.revision,` · `,t.author,(0,f.jsx)(`br`,{}),new Date(t.updatedAt).toLocaleString()]},t.revision)),ae.length>=20&&ae.at(-1).revision>1&&(0,f.jsx)(`button`,{onClick:()=>void ht(ae.at(-1).revision).catch(He),children:s(`更早`,`Earlier`)})]}),se&&(0,f.jsx)(id,{api:e,doc:se}),(0,f.jsxs)(`div`,{className:`ms-doc-actions`,children:[(0,f.jsx)(`span`,{role:`status`,children:g}),(0,f.jsx)(`button`,{onClick:()=>Ie.current?.close(),children:s(`关闭`,`Close`)}),(0,f.jsx)(`button`,{className:`ms-doc-accept`,disabled:le||!se||se.revision===B.revision,onClick:()=>void et(`history`),children:s(`恢复为新版本`,`Restore as new version`)})]})]})]})}function rd({doc:e,title:t,zh:n}){if(e.format===`markdown`)return(0,f.jsx)(`pre`,{className:`ms-doc-source`,children:xc(e.blocks,e=>`../assets/${e}.webp`)});if(e.rawHtml!==void 0)return(0,f.jsx)(`pre`,{className:`ms-doc-source`,children:e.rawHtml});try{return(0,f.jsx)(`pre`,{className:`ms-doc-source`,children:is(e,t,e=>`blob:managed/${e}.webp`).replaceAll(`<img src="blob:managed/`,`<img src="../assets/`)})}catch{return(0,f.jsx)(`p`,{role:`alert`,children:n?`当前内容超限或无效，请缩小后重试`:`Content is too large or invalid.`})}}function id({doc:e,api:t}){let[n,r]=(0,d.useState)(new Map);return(0,d.useEffect)(()=>{let n=!0,i=new Set(e.blocks.flatMap(e=>e.kind===`image`?[e.assetId]:[]));return Promise.all([...i].map(async n=>[n,await t.getDocThumbnail(e.workId,n).catch(()=>``)])).then(e=>{n&&r(new Map(e))}),()=>{n=!1}},[t,e]),(0,f.jsx)(`div`,{className:`ms-doc-reading`,dangerouslySetInnerHTML:{__html:e.blocks.map(e=>Yo(e,e=>n.get(e)??``)).join(``)}})}let ad={media:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M12 2.15 3.15 6.85 12 11.55 20.85 6.85 12 2.15Z`}),(0,f.jsx)(`path`,{opacity:`0.62`,d:`M3.15 10.35 12 15.05 20.85 10.35v2.15L12 17.2 3.15 12.5Z`}),(0,f.jsx)(`path`,{opacity:`0.36`,d:`M3.15 15.05 12 19.75 20.85 15.05v2.15L12 21.9 3.15 17.2Z`})]}),stock:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`rect`,{x:`5.62`,y:`9.15`,width:`1.16`,height:`9.7`,rx:`0.58`}),(0,f.jsx)(`rect`,{x:`4.25`,y:`11.7`,width:`3.9`,height:`4.65`,rx:`0.55`}),(0,f.jsx)(`rect`,{x:`11.42`,y:`3.7`,width:`1.16`,height:`15.9`,rx:`0.58`}),(0,f.jsx)(`rect`,{x:`10.05`,y:`6.85`,width:`3.9`,height:`7.05`,rx:`0.55`}),(0,f.jsx)(`rect`,{x:`17.22`,y:`5.85`,width:`1.16`,height:`10.35`,rx:`0.58`}),(0,f.jsx)(`rect`,{x:`15.85`,y:`8.3`,width:`3.9`,height:`4.8`,rx:`0.55`})]}),office:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{fillRule:`evenodd`,d:`M4.15 8.15A1.85 1.85 0 0 1 6 6.3h12a1.85 1.85 0 0 1 1.85 1.85v10.15A1.85 1.85 0 0 1 18 20.15H6a1.85 1.85 0 0 1-1.85-1.85V8.15Zm.15 4.15h15.4v1.7H4.3v-1.7Z`}),(0,f.jsx)(`path`,{fill:`none`,stroke:`currentColor`,strokeWidth:`1.75`,strokeLinecap:`round`,d:`M9.15 6.5V5.25A1.55 1.55 0 0 1 10.7 3.7h2.6a1.55 1.55 0 0 1 1.55 1.55V6.5`})]}),commerce:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M7.15 8.45h9.7l.85 10.35a1.65 1.65 0 0 1-1.64 1.78H7.94a1.65 1.65 0 0 1-1.64-1.78l.85-10.35Z`}),(0,f.jsx)(`path`,{fill:`none`,stroke:`currentColor`,strokeWidth:`1.75`,strokeLinecap:`round`,d:`M9.35 8.45V6.55a2.65 2.65 0 0 1 5.3 0v1.9`})]})},od={xhs:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M6 4.5h9.5A2.5 2.5 0 0 1 18 7v12.5H8.5A2.5 2.5 0 0 0 6 22V4.5z`}),(0,f.jsx)(`path`,{d:`M6 19.5A2.5 2.5 0 0 1 8.5 17H18`})]}),wx:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M6.2 17.6 4 20.2l.7-3.2A7.2 7.2 0 1 1 12.2 19a7.4 7.4 0 0 1-6-1.4z`}),(0,f.jsx)(`path`,{d:`M9 11.2h.01M13.2 11.2h.01`})]}),config:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M4 7h3`}),(0,f.jsx)(`path`,{d:`M13 7h7`}),(0,f.jsx)(`circle`,{cx:`9`,cy:`7`,r:`2.15`}),(0,f.jsx)(`path`,{d:`M4 12h8`}),(0,f.jsx)(`path`,{d:`M18 12h2`}),(0,f.jsx)(`circle`,{cx:`15`,cy:`12`,r:`2.15`}),(0,f.jsx)(`path`,{d:`M4 17h2`}),(0,f.jsx)(`path`,{d:`M12 17h8`}),(0,f.jsx)(`circle`,{cx:`8`,cy:`17`,r:`2.15`})]}),create:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M4 20h4l10.2-10.2a1.8 1.8 0 0 0-2.5-2.6L5.5 17.4 4 20z`}),(0,f.jsx)(`path`,{d:`m13.2 6.8 2.6 2.6`})]}),board:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M4 19.5h16`}),(0,f.jsx)(`path`,{d:`M7 16.5V10`}),(0,f.jsx)(`path`,{d:`M12 16.5V6`}),(0,f.jsx)(`path`,{d:`M17 16.5v-4`})]}),plus:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M12 5v14`}),(0,f.jsx)(`path`,{d:`M5 12h14`})]}),search:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`circle`,{cx:`11`,cy:`11`,r:`6.25`}),(0,f.jsx)(`path`,{d:`m16 16 4 4`})]}),pin:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M8 4.5h8l-1 5.2 2.2 2.3H6.8L9 9.7 8 4.5z`}),(0,f.jsx)(`path`,{d:`M12 12v7.5`})]}),check:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`circle`,{cx:`12`,cy:`12`,r:`8.25`}),(0,f.jsx)(`path`,{d:`m8.2 12.2 2.6 2.6 5-5.2`})]}),alert:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`circle`,{cx:`12`,cy:`12`,r:`8.25`}),(0,f.jsx)(`path`,{d:`M12 8v4.5`}),(0,f.jsx)(`path`,{d:`M12 16.2h.01`})]}),file:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M7 3.5h6.8L19 8.8V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7.5 3.5H7z`}),(0,f.jsx)(`path`,{d:`M13.5 3.8V9H18.7`}),(0,f.jsx)(`path`,{d:`M9 13h6.5`}),(0,f.jsx)(`path`,{d:`M9 16.5h4.5`})]}),plug:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M8.5 7.5v4`}),(0,f.jsx)(`path`,{d:`M15.5 7.5v4`}),(0,f.jsx)(`path`,{d:`M7 11.5h10v1.8a5 5 0 0 1-10 0v-1.8z`}),(0,f.jsx)(`path`,{d:`M12 18.3V21`})]}),phone:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`rect`,{x:`6.8`,y:`3.2`,width:`10.4`,height:`17.6`,rx:`2.2`}),(0,f.jsx)(`path`,{d:`M10.4 6.1h3.2`}),(0,f.jsx)(`path`,{d:`M11 17.6h2`})]}),user:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`circle`,{cx:`12`,cy:`8.2`,r:`3.1`}),(0,f.jsx)(`path`,{d:`M5.6 19.4a6.4 6.4 0 0 1 12.8 0`})]}),chevron:(0,f.jsx)(`path`,{d:`m6.5 9.5 5.5 5.5 5.5-5.5`}),image:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`rect`,{x:`3.5`,y:`4.5`,width:`17`,height:`15`,rx:`2.5`}),(0,f.jsx)(`circle`,{cx:`9`,cy:`9.5`,r:`1.5`}),(0,f.jsx)(`path`,{d:`m5.5 17 4.2-4.2a1.2 1.2 0 0 1 1.7 0l2.1 2.1 2.2-2.2a1.2 1.2 0 0 1 1.7 0L20.5 16`})]}),sparkles:(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`path`,{d:`M12 3.5 13.7 8.3 18.5 10l-4.8 1.7L12 16.5l-1.7-4.8L5.5 10l4.8-1.7L12 3.5Z`}),(0,f.jsx)(`path`,{d:`M18.5 15.5 19.3 17.7 21.5 18.5l-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z`})]})};function sd({name:e,size:t=15}){let n=ad[e];return n?(0,f.jsx)(`svg`,{className:`dsh-matrix-studio-glyph`,width:t,height:t,viewBox:`0 0 24 24`,fill:`currentColor`,"aria-hidden":`true`,children:n}):(0,f.jsx)(`svg`,{className:`dsh-matrix-studio-glyph`,width:t,height:t,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.75`,strokeLinecap:`round`,strokeLinejoin:`round`,"aria-hidden":`true`,children:od[e]})}function cd(){let e,t,n=new Set,r=()=>{for(let e of[...n])try{e()}catch{}},i=()=>{if(t?.(),t=void 0,!(e===void 0||n.size===0))try{t=e.subscribe(r)}catch{t=void 0}};return{getSnapshot(){try{return e?.getSnapshot()}catch{return}},subscribe(e){return n.add(e),n.size===1&&i(),()=>{n.delete(e),n.size===0&&(t?.(),t=void 0)}},set(t){t!==e&&(e=t,i(),r())}}}function ld(e){let t=e?.entries;if(!(!t||t.length===0))for(let e=t.length-1;e>=0;e--){let n=t[e]?.event?.type;if(n===`turn/end`)return!1;if(n===`turn/start`)return!0}}function ud(e,t){return e?.pendingInteraction==null?e?.running===!0||e?.running===void 0&&t===!0?`running`:e?.completionFailed===!0?`failed`:e?.completionUnread===!0?`unread`:`idle`:`waiting`}function dd(e,t,n){let[r,i]=(0,d.useReducer)(e=>e+1,0),a=(0,d.useMemo)(()=>[...new Set(e)],[e.join(`|`)]),o=a.join(`|`),s=(0,d.useRef)(``),c=()=>{if(a.length===0)return``;let e=t?.getSnapshot();return a.map(t=>{let r;try{r=ld(n?.window(t))}catch{r=void 0}return`${t}:${ud(e?.get(t),r)}`}).join(`|`)};return(0,d.useEffect)(()=>{if(a.length===0){s.current=``;return}s.current=c();let e=()=>{let e=c();e!==s.current&&(s.current=e,i())},r=[];if(t)try{r.push(t.subscribe(e))}catch{}if(n)for(let t of a)try{r.push(n.subscribe(t,e))}catch{}return()=>{for(let e of r)e()}},[t,n,o]),(0,d.useMemo)(()=>{let e=t?.getSnapshot();return t=>{if(!t)return`idle`;let r;try{r=ld(n?.window(t))}catch{r=void 0}return ud(e?.get(t),r)}},[t,n,o,r])}let fd={running:`docActivityRunning`,waiting:`docActivityWaiting`},pd={html:`docHtml`,markdown:`docMarkdown`,docx:`docWord`,pptx:`docPpt`};function md(e,t){let n=new Set(t.map(e=>e.title));if(!n.has(e))return e;let r=Array.from(new Intl.Segmenter().segment(e),e=>e.segment);for(let e=2;;e++){let t=` (${e})`,i=r.slice(0,80-t.length).join(``)+t;if(!n.has(i))return i}}function hd({t:e,api:t,works:n,onCancel:r,onCreated:i}){let a=(0,d.useRef)(null),[o,s]=(0,d.useState)(``),[c,l]=(0,d.useState)(),[u,p]=(0,d.useState)(`html`),[m,h]=(0,d.useState)(0),[g,_]=(0,d.useState)(!1),[v,y]=(0,d.useState)(!1),b=(0,d.useRef)(!1),x=(0,d.useRef)(!1),S=(0,d.useRef)(void 0),C=L(o),w=c?.some(e=>e.id===u&&e.available);(0,d.useLayoutEffect)(()=>{let e=a.current;return e.showModal(),e.querySelector(`input`)?.focus(),()=>e.close()},[]),(0,d.useEffect)(()=>{let e=!1;return t.listDocFormats().then(t=>{e||l(t)},()=>{e||l([])}),()=>{e=!0}},[t,m]);async function T(r){if(r.preventDefault(),!(b.current||x.current||!w||!C)){b.current=!0,_(!0),y(!1);try{let r=md(o.trim()||e(`docUntitled`),n);if(S.current?.title!==r||S.current.format!==u){let e=await t.createSession?.().catch(()=>void 0);S.current={title:r,format:u,opId:V(),sessionId:e}}let{opId:a,sessionId:s}=S.current,{work:c,document:l}=await t.createDocWork(a,u,r,s);i({...c,updatedAt:l.updatedAt})}catch{b.current=!1,y(!0),_(!1)}}}return(0,f.jsx)(`dialog`,{className:`ms-new-doc`,ref:a,"aria-label":e(`docNew`),onCancel:e=>{e.preventDefault(),b.current||r()},onKeyDown:e=>{e.key===`Enter`&&(x.current||e.nativeEvent.isComposing||e.keyCode===229)&&e.preventDefault(),e.key===`Escape`&&!e.nativeEvent.isComposing&&!b.current&&(e.preventDefault(),r())},children:(0,f.jsxs)(`form`,{onSubmit:T,children:[(0,f.jsx)(`h2`,{children:e(`docNew`)}),(0,f.jsxs)(`label`,{children:[e(`docTitle`),(0,f.jsx)(`input`,{value:o,disabled:g,"aria-invalid":!C,placeholder:e(`docUntitled`),onChange:e=>{s(e.target.value),y(!1)},onCompositionStart:()=>{x.current=!0},onCompositionEnd:()=>{x.current=!1}})]}),!C&&(0,f.jsx)(`p`,{role:`alert`,children:e(`docInvalidTitle`)}),(0,f.jsxs)(`fieldset`,{children:[(0,f.jsx)(`legend`,{children:e(`docFormat`)}),(0,f.jsx)(`div`,{className:`ms-doc-formats`,children:c?.map(t=>{let n=t.id===u&&t.available,r=t.available?t.id===`markdown`?`docMarkdownHint`:t.id===`docx`?`docWordHint`:t.id===`pptx`?`docPptHint`:`docHtmlHint`:t.disabledReasonKey||`docFormatFailed`;return(0,f.jsxs)(`label`,{"data-format":t.id,"data-active":n,children:[(0,f.jsx)(`input`,{type:`radio`,name:`doc-format`,checked:n,disabled:!t.available||g,onChange:()=>{t.available&&p(t.id)}}),(0,f.jsxs)(`span`,{children:[e(pd[t.id]),n&&` ✓`,(0,f.jsx)(`small`,{children:e(r)})]})]},t.id)})})]}),c===void 0?(0,f.jsx)(`p`,{role:`status`,children:e(`loading`)}):!w&&(0,f.jsxs)(`p`,{role:`alert`,children:[e(`docFormatFailed`),(0,f.jsx)(`button`,{type:`button`,onClick:()=>{l(void 0),h(e=>e+1)},children:e(`docReload`)})]}),v&&(0,f.jsx)(`p`,{role:`alert`,children:e(`docCreateFailed`)}),(0,f.jsxs)(`footer`,{children:[(0,f.jsx)(`button`,{type:`button`,onClick:r,disabled:g,children:e(`cancelEdit`)}),(0,f.jsx)(`button`,{type:`submit`,className:`dsh-matrix-studio-primary`,disabled:g||!C||!w,children:e(g?`docCreating`:u===`markdown`?`docCreateMarkdown`:u===`docx`?`docCreateWord`:u===`pptx`?`docCreatePpt`:`docCreate`)})]})]})})}function gd(e){let t=e.replace(/\p{Cc}/gu,``).trim();return Array.from(new Intl.Segmenter().segment(t),e=>e.segment).slice(0,80).join(``)}function _d(e){return gd(e.replace(/\.[^.]+$/,``))}function vd(e){try{let t=new URL(e.trim());return t.protocol!==`http:`&&t.protocol!==`https:`||t.username||t.password?void 0:t.toString()}catch{return}}let yd=20*1024*1024;function bd(e,t=`html`){let n=e instanceof Error?e.message:``;return n.includes(`doc-requires-officekit`)?`docOpenDocRequiresKit`:n.includes(`ppt-requires-officekit`)?`docOpenPptRequiresKit`:n.includes(`too-large`)?t===`docx`?`docOpenWordTooLarge`:t===`pptx`?`docOpenPptTooLarge`:`docOpenTooLarge`:n.includes(`network`)?`docOpenNetwork`:n.includes(`empty`)?t===`markdown`?`docOpenMarkdownEmpty`:`docOpenEmpty`:n.includes(`invalid`)?t===`markdown`?`docOpenNotMarkdown`:t===`docx`?`docOpenNotDocx`:t===`pptx`?`docOpenNotPptx`:`docOpenNotHtml`:`docOpenFailed`}async function xd(e){let t=new Uint8Array(await e.arrayBuffer()),n=``,r=32768;for(let e=0;e<t.length;e+=r)n+=String.fromCharCode(...t.subarray(e,e+r));return btoa(n)}function Sd({t:e,api:t,works:n,onCancel:r,onOpened:i}){let a=(0,d.useRef)(null),o=(0,d.useRef)(null),[s,c]=(0,d.useState)(`file`),[l,u]=(0,d.useState)(),[p,m]=(0,d.useState)(!1),[h,g]=(0,d.useState)(``),[_,v]=(0,d.useState)(!1),[y,b]=(0,d.useState)(),x=(0,d.useRef)(!1),S=(0,d.useRef)(!1),C=(0,d.useRef)(void 0),w=vd(h),T=s===`link`?w!==void 0:l!==void 0;(0,d.useLayoutEffect)(()=>{let e=a.current;return e.showModal(),()=>e.close()},[]);function E(e){if(b(void 0),e===void 0){u(void 0);return}let t=e.name.toLowerCase();if(s===`pptx`||t.endsWith(`.pptx`)||t.endsWith(`.ppt`)){if(!t.endsWith(`.pptx`)&&!t.endsWith(`.ppt`)){u(void 0),b(`docOpenNotPptx`);return}if(e.size>yd){u(void 0),b(`docOpenPptTooLarge`);return}s!==`pptx`&&c(`pptx`),u(e);return}if(s===`docx`||t.endsWith(`.docx`)||t.endsWith(`.doc`)){if(!t.endsWith(`.docx`)&&!t.endsWith(`.doc`)){u(void 0),b(`docOpenNotDocx`);return}if(e.size>yd){u(void 0),b(`docOpenWordTooLarge`);return}s!==`docx`&&c(`docx`),u(e);return}if(s===`markdown`||t.endsWith(`.md`)||t.endsWith(`.markdown`)){if(!t.endsWith(`.md`)&&!t.endsWith(`.markdown`)){u(void 0),b(`docOpenNotMarkdown`);return}if(e.size>2097152){u(void 0),b(`docOpenTooLarge`);return}s!==`markdown`&&c(`markdown`),u(e);return}if(!t.endsWith(`.html`)&&!t.endsWith(`.htm`)){u(void 0),b(`docOpenNotHtml`);return}if(e.size>2097152){u(void 0),b(`docOpenTooLarge`);return}u(e)}async function ee(r){if(r.preventDefault(),!(x.current||S.current||!T)){x.current=!0,v(!0),b(void 0);try{if(s===`pptx`){let r=l;if(r===void 0||!t.importPptxWork){x.current=!1,v(!1);return}let a=r.name.toLowerCase().endsWith(`.ppt`)?`.ppt`:`.pptx`,o=await xd(r),s=_d(r.name),c=`pptx:${r.name}:${r.size}:${r.lastModified}`,u=md(gd(s)||e(`docUntitled`),n);if(C.current?.key!==c||C.current.title!==u){let e=await t.createSession?.().catch(()=>void 0);C.current={key:c,title:u,opId:V(),sessionId:e}}let{opId:d,sessionId:f}=C.current,{work:p,document:m}=await t.importPptxWork(d,u,o,a,f);i({...p,updatedAt:m.updatedAt});return}if(s===`docx`){let r=l;if(r===void 0||!t.importDocxWork){x.current=!1,v(!1);return}let a=r.name.toLowerCase().endsWith(`.doc`)?`.doc`:`.docx`,o=await xd(r),s=_d(r.name),c=`docx:${r.name}:${r.size}:${r.lastModified}`,u=md(gd(s)||e(`docUntitled`),n);if(C.current?.key!==c||C.current.title!==u){let e=await t.createSession?.().catch(()=>void 0);C.current={key:c,title:u,opId:V(),sessionId:e}}let{opId:d,sessionId:f}=C.current,{work:p,document:m}=await t.importDocxWork(d,u,o,a,f);i({...p,updatedAt:m.updatedAt});return}if(s===`markdown`){let r=l;if(r===void 0||!t.importMarkdownWork){x.current=!1,v(!1);return}let a=await r.text();if(!Ct(a,2097152))throw Error(`too-large`);let o=_d(r.name),s=`md:${r.name}:${r.size}:${r.lastModified}`,c=md(gd(o)||e(`docUntitled`),n);if(C.current?.key!==s||C.current.title!==c){let e=await t.createSession?.().catch(()=>void 0);C.current={key:s,title:c,opId:V(),sessionId:e}}let{opId:u,sessionId:d}=C.current,{work:f,document:p}=await t.importMarkdownWork(u,c,a,d);i({...f,updatedAt:p.updatedAt});return}let r,a,o;if(s===`file`){let e=l;if(e===void 0){x.current=!1,v(!1);return}if(r=await e.text(),!Ct(r,2097152))throw Error(`too-large`);a=_d(e.name),o=`file:${e.name}:${e.size}:${e.lastModified}`}else{if(w===void 0){x.current=!1,v(!1);return}let e=await t.fetchDocHtml(w);r=e.html,a=e.title,o=`link:${w}`}let c=md(gd(a)||e(`docUntitled`),n);if(C.current?.key!==o||C.current.title!==c){let e=await t.createSession?.().catch(()=>void 0);C.current={key:o,title:c,opId:V(),sessionId:e}}let{opId:u,sessionId:d}=C.current,{work:f,document:p}=await t.importDocWork(u,c,r,d);i({...f,updatedAt:p.updatedAt})}catch(e){x.current=!1,b(bd(e,s===`markdown`?`markdown`:s===`docx`?`docx`:s===`pptx`?`pptx`:`html`)),v(!1)}}}return(0,f.jsx)(`dialog`,{className:`ms-new-doc`,ref:a,"aria-label":e(`docOpen`),onCancel:e=>{e.preventDefault(),x.current||r()},onKeyDown:e=>{e.key===`Enter`&&(S.current||e.nativeEvent.isComposing||e.keyCode===229)&&e.preventDefault(),e.key===`Escape`&&!e.nativeEvent.isComposing&&!x.current&&(e.preventDefault(),r())},children:(0,f.jsxs)(`form`,{onSubmit:ee,children:[(0,f.jsx)(`h2`,{children:e(`docOpen`)}),(0,f.jsxs)(`fieldset`,{children:[(0,f.jsx)(`legend`,{children:e(`docOpenSource`)}),(0,f.jsxs)(`div`,{className:`ms-doc-formats`,children:[(0,f.jsxs)(`label`,{"data-format":`html-file`,"data-active":s===`file`,children:[(0,f.jsx)(`input`,{type:`radio`,name:`open-source`,checked:s===`file`,disabled:_,onChange:()=>c(`file`)}),(0,f.jsxs)(`span`,{children:[e(`docOpenFile`),s===`file`&&` ✓`,(0,f.jsx)(`small`,{children:e(`docOpenFileHint`)})]})]}),(0,f.jsxs)(`label`,{"data-format":`markdown`,"data-active":s===`markdown`,children:[(0,f.jsx)(`input`,{type:`radio`,name:`open-source`,checked:s===`markdown`,disabled:_,onChange:()=>{c(`markdown`),u(void 0),b(void 0)}}),(0,f.jsxs)(`span`,{children:[e(`docOpenMarkdown`),s===`markdown`&&` ✓`,(0,f.jsx)(`small`,{children:e(`docOpenMarkdownHint`)})]})]}),(0,f.jsxs)(`label`,{"data-format":`html-link`,"data-active":s===`link`,children:[(0,f.jsx)(`input`,{type:`radio`,name:`open-source`,checked:s===`link`,disabled:_,onChange:()=>c(`link`)}),(0,f.jsxs)(`span`,{children:[e(`docOpenLink`),s===`link`&&` ✓`,(0,f.jsx)(`small`,{children:e(`docOpenLinkHint`)})]})]}),(0,f.jsxs)(`label`,{"data-format":`docx`,"data-active":s===`docx`,children:[(0,f.jsx)(`input`,{type:`radio`,name:`open-source`,checked:s===`docx`,disabled:_,onChange:()=>{c(`docx`),u(void 0),b(void 0)}}),(0,f.jsxs)(`span`,{children:[e(`docOpenWord`),s===`docx`&&` ✓`,(0,f.jsx)(`small`,{children:e(`docOpenWordHint`)})]})]}),(0,f.jsxs)(`label`,{"data-format":`pptx`,"data-active":s===`pptx`,children:[(0,f.jsx)(`input`,{type:`radio`,name:`open-source`,checked:s===`pptx`,disabled:_,onChange:()=>{c(`pptx`),u(void 0),b(void 0)}}),(0,f.jsxs)(`span`,{children:[e(`docOpenPpt`),s===`pptx`&&` ✓`,(0,f.jsx)(`small`,{children:e(`docOpenPptHint`)})]})]})]})]}),s===`link`?(0,f.jsxs)(`label`,{children:[e(`docOpenLink`),(0,f.jsx)(`input`,{value:h,disabled:_,placeholder:e(`docOpenLinkPlaceholder`),inputMode:`url`,onChange:e=>{g(e.target.value),b(void 0)},onCompositionStart:()=>{S.current=!0},onCompositionEnd:()=>{S.current=!1}})]}):(0,f.jsxs)(`div`,{className:`ms-open-file-slot`,onDragEnter:e=>{e.preventDefault(),_||m(!0)},onDragOver:e=>{e.preventDefault(),_||m(!0)},onDragLeave:e=>{e.currentTarget.contains(e.relatedTarget)||m(!1)},onDrop:e=>{e.preventDefault(),m(!1),_||E(e.dataTransfer.files[0])},children:[(0,f.jsx)(`input`,{hidden:!0,type:`file`,accept:s===`markdown`?`.md,.markdown,text/markdown,text/plain`:s===`docx`?`.docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword`:s===`pptx`?`.pptx,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint`:`.html,.htm,text/html`,ref:o,"aria-label":e(s===`markdown`?`docOpenMarkdownChoose`:s===`docx`?`docOpenWordChoose`:s===`pptx`?`docOpenPptChoose`:`docOpenChoose`),onChange:e=>{E(e.target.files?.[0]),e.target.value=``}}),(0,f.jsxs)(`button`,{type:`button`,className:`ms-open-file`,"data-chosen":l?`true`:`false`,"data-over":p?`true`:`false`,disabled:_,onClick:()=>o.current?.click(),children:[(0,f.jsx)(`span`,{className:`ms-open-file-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`file`,size:18})}),(0,f.jsxs)(`span`,{className:`ms-open-file-copy`,children:[(0,f.jsx)(`strong`,{title:l?.name,children:l?.name??e(s===`markdown`?`docOpenMarkdownChoose`:s===`docx`?`docOpenWordChoose`:s===`pptx`?`docOpenPptChoose`:`docOpenChoose`)}),(0,f.jsx)(`small`,{children:e(l?s===`markdown`?`docMarkdown`:s===`docx`?`docWord`:s===`pptx`?`docPpt`:`docHtml`:`docOpenDrop`)})]}),l?(0,f.jsx)(`span`,{className:`ms-open-file-action`,children:e(`docOpenReplace`)}):null]})]}),y!==void 0&&(0,f.jsx)(`p`,{role:`alert`,children:e(y)}),(0,f.jsxs)(`footer`,{children:[(0,f.jsx)(`button`,{type:`button`,onClick:r,disabled:_,children:e(`cancelEdit`)}),(0,f.jsx)(`button`,{type:`submit`,className:`dsh-matrix-studio-primary`,disabled:_||!T,children:e(_?`docOpening`:`docOpenAction`)})]})]})})}function Cd({t:e,works:t,controls:n,canvas:r,loading:i,failed:a,notice:o,selectedId:s,statusSource:c,mirror:l,onOpen:u,onCopy:p,onReload:m}){let[h,g]=(0,d.useState)(``),[_,v]=(0,d.useState)(`recent`),[y,b]=(0,d.useState)(),[x,S]=(0,d.useState)(!1),C=(0,d.useRef)(null),w=(0,d.useRef)(null),T=(0,d.useRef)(0),E=(0,d.useRef)(r);(0,d.useLayoutEffect)(()=>{E.current&&!r&&C.current&&(C.current.scrollTop=T.current,w.current?.focus({preventScroll:!0})),E.current=r},[r]);let ee=dd(r?[]:t.flatMap(e=>e.sessionId?[e.sessionId]:[]),r?void 0:c,r?void 0:l);if(r)return null;let D=e(`channelDoc`)===`写文档`?`zh-CN`:`en`,O=new Intl.DateTimeFormat(D,{dateStyle:`medium`,timeStyle:`short`}),k=t.filter(e=>e.title.toLowerCase().includes(h.trim().toLowerCase())).sort((e,t)=>{if(_===`title`)return e.title.localeCompare(t.title,D);let n=(Date.parse(e.updatedAt??``)||0)-(Date.parse(t.updatedAt??``)||0);return _===`recent`?-n:n}),A=t.reduce((e,t)=>e+ +(ee(t.sessionId)===`running`),0);return(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-page ms-doc-list`,"data-page":`create`,children:[(0,f.jsx)(`style`,{children:wd}),o&&(0,f.jsx)(`p`,{role:`alert`,children:o}),i?(0,f.jsx)(`p`,{role:`status`,children:e(`loading`)}):(0,f.jsxs)(f.Fragment,{children:[a&&(0,f.jsxs)(`div`,{role:`alert`,children:[e(`docLoadFailed`),` `,(0,f.jsx)(`button`,{onClick:m,children:e(`docReload`)})]}),t.length===0?!a&&(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-empty`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-empty-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`file`,size:20})}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-muted`,children:e(`docEmpty`)})]}):(0,f.jsxs)(f.Fragment,{children:[(0,f.jsxs)(`div`,{className:`ms-doc-filters`,children:[(0,f.jsx)(`h2`,{children:e(`docList`)}),A>0&&(0,f.jsxs)(`span`,{className:`ms-doc-running-count`,role:`status`,"data-activity":`running`,children:[(0,f.jsx)(`i`,{"aria-hidden":`true`}),e(`docActivityRunningCount`).replace(`{count}`,String(A))]}),(0,f.jsx)(`input`,{type:`search`,"aria-label":e(`docSearch`),placeholder:e(`docSearch`),value:h,onChange:e=>g(e.target.value)}),(0,f.jsxs)(`select`,{"aria-label":e(`docSort`),value:_,onChange:e=>v(e.target.value),children:[(0,f.jsx)(`option`,{value:`recent`,children:e(`docRecent`)}),(0,f.jsx)(`option`,{value:`oldest`,children:e(`docOldest`)}),(0,f.jsx)(`option`,{value:`title`,children:e(`docTitle`)})]})]}),k.length===0&&(0,f.jsxs)(`div`,{children:[e(`docNoResults`),` `,(0,f.jsx)(`button`,{onClick:()=>g(``),children:e(`docClear`)})]}),(0,f.jsx)(`div`,{className:`ms-doc-rows`,ref:C,onScroll:e=>{T.current=e.currentTarget.scrollTop},children:k.map(t=>{let r=ee(t.sessionId);return(0,f.jsx)(`div`,{className:`ms-doc-row`,"data-work-id":t.id,"data-activity":r,children:n.editingId===t.id?(0,f.jsxs)(`form`,{onSubmit:e=>{e.preventDefault(),L(n.draftTitle)&&n.onSaveTitle()},children:[(0,f.jsx)(`input`,{autoFocus:!0,"aria-label":e(`docTitle`),value:n.draftTitle,onKeyDown:e=>{e.nativeEvent.isComposing&&e.key===`Enter`&&e.preventDefault()},onChange:e=>n.onDraftTitle(e.target.value)}),!L(n.draftTitle)&&(0,f.jsx)(`span`,{role:`alert`,children:e(`docInvalidTitle`)}),(0,f.jsx)(`button`,{type:`submit`,children:e(`saveEdit`)}),(0,f.jsx)(`button`,{type:`button`,onClick:n.onCancelEdit,children:e(`cancelEdit`)})]}):(0,f.jsxs)(f.Fragment,{children:[(0,f.jsxs)(`button`,{className:`ms-doc-open`,ref:s===t.id?w:void 0,onClick:()=>{b(void 0),u(t.id)},children:[(0,f.jsx)(`strong`,{children:t.title||e(`docUntitled`)}),(0,f.jsx)(`span`,{"data-format":t.docFormat??`html`,children:t.docFormat===`markdown`?`MD`:t.docFormat===`docx`?`DOCX`:t.docFormat===`pptx`?`PPTX`:`HTML`}),r===`running`||r===`waiting`?(0,f.jsxs)(`span`,{className:`ms-doc-status`,"data-activity":r,role:`status`,"aria-live":`polite`,children:[(0,f.jsx)(`i`,{"aria-hidden":`true`}),e(fd[r])]}):(0,f.jsx)(`span`,{className:`ms-doc-status`,"aria-hidden":`true`}),(0,f.jsx)(`time`,{dateTime:t.updatedAt,children:t.updatedAt?O.format(new Date(t.updatedAt)):`—`})]}),n.confirmId===t.id?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`button`,{className:`dsh-matrix-studio-danger`,onClick:()=>n.onConfirmDelete(t.id),children:e(`confirmDelete`)}),(0,f.jsx)(`button`,{onClick:n.onCancelDelete,children:e(`cancelEdit`)})]}):(0,f.jsxs)(`div`,{className:`ms-doc-more`,onBlur:e=>{e.currentTarget.contains(e.relatedTarget)||b(void 0)},onKeyDown:e=>{e.key===`Escape`&&b(void 0)},children:[(0,f.jsx)(`button`,{"aria-expanded":y===t.id,"aria-label":`${e(`docMore`)} · ${t.title}`,onClick:()=>b(y===t.id?void 0:t.id),children:`•••`}),y===t.id&&(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`button`,{onClick:()=>{b(void 0),n.onEdit(t)},children:e(`docRename`)}),(0,f.jsx)(`button`,{disabled:x,onClick:()=>{b(void 0),S(!0),p(t.id).finally(()=>S(!1))},children:e(`docCopy`)}),(0,f.jsx)(`button`,{onClick:()=>{b(void 0),n.onAskDelete(t)},children:e(`deleteWork`)})]})]})]})},t.id)})})]})]})]})}let wd=`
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
.ms-doc-open .ms-doc-status { display:inline-flex; align-items:center; gap:6px; white-space:nowrap }
.ms-doc-status > i,.ms-doc-running-count > i { width:7px; height:7px; border-radius:50%; flex:none; background:var(--dsw-alias-label-tertiary, #b0b6c2) }
.ms-doc-open .ms-doc-status[data-activity=running] { color:var(--dsw-alias-link, #4f46e5); font-weight:600 }
.ms-doc-status[data-activity=running] > i,.ms-doc-running-count > i { background:var(--dsw-alias-link, #4f46e5); animation:ms-doc-pulse 1.2s ease-in-out infinite }
.ms-doc-open .ms-doc-status[data-activity=waiting] { color:#b7791f; font-weight:600 }
.ms-doc-status[data-activity=waiting] > i { background:#d69e2e; animation:ms-doc-pulse 1.6s ease-in-out infinite }
.ms-doc-row[data-activity=running] { background:linear-gradient(90deg,color-mix(in srgb,var(--dsw-alias-link, #4f46e5) 7%,transparent),transparent 60%) }
.ms-doc-running-count { display:inline-flex; align-items:center; gap:6px; padding:3px 10px; border-radius:999px; font-size:12px; font-weight:600;
  color:var(--dsw-alias-link, #4f46e5); background:color-mix(in srgb,var(--dsw-alias-link, #4f46e5) 10%,transparent) }
@keyframes ms-doc-pulse { 0%,100% { opacity:1; transform:scale(1); box-shadow:0 0 0 0 color-mix(in srgb,currentColor 40%,transparent) } 50% { opacity:.45; transform:scale(.8); box-shadow:0 0 0 4px transparent } }
@media (prefers-reduced-motion:reduce) { .ms-doc-status > i,.ms-doc-running-count > i { animation:none } }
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
.ms-new-doc input[type=file] { display:none }
.ms-open-file-slot { min-width:0 }
.dsh-matrix-studio button.ms-open-file {
  display:flex; align-items:center; justify-content:flex-start; gap:12px;
  width:100%; min-height:68px; padding:12px 14px; text-align:left;
  border:1px dashed var(--ms-card-line-strong, var(--ms-line)); border-radius:12px;
  background:var(--ms-surface, color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent));
  font-weight:500;
}
.dsh-matrix-studio button.ms-open-file[data-chosen=true] {
  border-style:solid; background:var(--dsw-alias-bg-base);
}
.dsh-matrix-studio button.ms-open-file[data-over=true],
.dsh-matrix-studio button.ms-open-file:hover:not(:disabled) {
  border-color:var(--dsw-alias-link); border-style:solid; background:var(--ms-accent-soft);
}
.ms-open-file-mark {
  display:grid; place-items:center; flex:none; width:36px; height:36px; border-radius:10px;
  color:var(--dsw-alias-link); background:var(--ms-accent-soft);
}
.ms-open-file-copy { display:flex; flex-direction:column; gap:2px; min-width:0; flex:1 }
.ms-open-file-copy strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:620 }
.ms-open-file-copy small { font-size:12px; color:var(--dsw-alias-label-secondary) }
.ms-open-file-action { flex:none; color:var(--dsw-alias-link); font-size:13px; font-weight:620 }
.ms-new-doc fieldset { margin:0; padding:0; border:0; min-width:0 }
.ms-doc-formats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:6px }
.ms-doc-formats label { display:flex; align-items:center; gap:8px; padding:12px 8px; border:1px solid var(--ms-line); border-radius:10px }
.ms-doc-formats label[data-active=true] { border-color:var(--dsw-alias-link); background:var(--ms-accent-soft) }
.ms-doc-formats small { display:block; margin-top:2px }
.ms-new-doc footer { position:sticky; bottom:0; background:var(--dsw-alias-bg-base); justify-content:flex-end; padding:12px 0 20px }
@media(max-width:399px) { .ms-doc-formats { grid-template-columns:1fr } }
`,Td={requirements:`信息清楚、语气平实`,audience:`对该话题有兴趣的普通读者`,tone:`克制可信`,length:`1000–1500 字`},Ed=[`克制可信`,`温和亲切`,`直接犀利`,`轻松有趣`],Dd=[`800–1000 字`,`1000–1500 字`,`1500–2200 字`];function Od(e,t={}){let n=(t.instruction??``).trim();if(e===void 0)return n;let r=[`【选题】`,`主题：${e.topic}`,`要求：${e.requirements??Td.requirements}`,`受众：${e.audience??Td.audience}`,`语气：${e.tone??Td.tone}`,`篇幅：${e.length??Td.length}`].join(`
`);return n.length===0?r:`${r}\n\n【这一轮】\n${n}`}function kd(e){let t=[],n=Od(e.brief);n.length>0&&t.push(n);let r=e.materials??[];r.forEach((e,n)=>{if(e.text.trim().length===0){t.push(`【素材 ${n+1}/${r.length} · ${e.title}（超出预算，未发送）】`);return}let i=e.partial?`节选`:`全文`;t.push(`【素材 ${n+1}/${r.length} · ${e.title}（${i}）】\n${e.text}`)});let i=(e.instruction??``).trim();return i.length>0&&t.push(`【这一轮】\n${i}`),t.join(`

`)}function Ad(e){return{fields:{topic:e?.topic??``,requirements:e?.requirements??``,audience:e?.audience??``,tone:e?.tone??Td.tone,length:e?.length??Td.length},chosen:{requirements:(e?.requirements??``).length>0,audience:(e?.audience??``).length>0,tone:e?.tone!==void 0,length:e?.length!==void 0}}}function jd({t:e,brief:t,collapsed:n,saving:r,error:i,onSave:a,onStart:o,onExpand:s,sources:c,onAddMaterial:l,onRemoveMaterial:u,estimateChars:p,addingMaterial:m,materialError:h}){let[g,_]=(0,d.useState)(()=>Ad(t)),[v,y]=(0,d.useState)(t?.topic??``),[b,x]=(0,d.useState)(void 0),[S,C]=(0,d.useState)(``),[w,T]=(0,d.useState)(!1),[E,ee]=(0,d.useState)(``);(t?.topic??``)!==v&&b===void 0&&(y(t?.topic??``),_(Ad(t)));let D=g.fields,O=g.chosen,k=D.topic.trim(),A=pe(D.topic),te=pe(k)>fe.topic,ne=k.length>0&&!te&&!r,re=c?.length??0,j=re>0||m===!0||h!==void 0||w;if(n)return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-brief`,"data-brief":`collapsed`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-brief-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`sparkles`,size:14})}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-brief-summary`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-brief-summary-label`,children:e(`briefTopic`)}),(0,f.jsx)(`span`,{"data-brief-topic":``,children:t?.topic??e(`briefTitle`)})]}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-brief-tags`,children:[t?.tone===void 0?null:(0,f.jsx)(`span`,{className:`dsh-matrix-studio-brief-tag`,"data-tone":``,children:t.tone}),t?.length===void 0?null:(0,f.jsx)(`span`,{className:`dsh-matrix-studio-brief-tag`,children:t.length}),re>0?(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-brief-tag`,children:[e(`materialsTitle`),` `,e(`materialsCount`,{n:re})]}):null]}),(0,f.jsxs)(`button`,{type:`button`,"data-action":`edit-brief`,onClick:s,children:[(0,f.jsx)(sd,{name:`config`,size:12}),e(`briefEdit`)]})]});function M(){if(!ne){x(te?e(`briefTopicTooLong`,{max:fe.topic}):e(`briefTopicRequired`));return}return x(void 0),{topic:k,...O.requirements&&D.requirements.trim().length>0?{requirements:D.requirements.trim()}:{},...O.audience&&D.audience.trim().length>0?{audience:D.audience.trim()}:{},...O.tone&&D.tone.trim().length>0?{tone:D.tone.trim()}:{},...O.length&&D.length.trim().length>0?{length:D.length.trim()}:{}}}function ie(e){e.preventDefault();let t=M();t!==void 0&&a(t)}function N(){let e=M();e!==void 0&&o(e)}function P(e){_(t=>({fields:{...t.fields,tone:e},chosen:{...t.chosen,tone:!0}}))}function ae(e){_(t=>({fields:{...t.fields,length:e},chosen:{...t.chosen,length:!0}}))}return(0,f.jsxs)(`form`,{className:`dsh-matrix-studio-brief`,"data-brief":`open`,onSubmit:ie,children:[(0,f.jsxs)(`header`,{className:`dsh-matrix-studio-brief-head`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-brief-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`sparkles`,size:16})}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-brief-intro`,children:[(0,f.jsx)(`h3`,{children:e(`briefTitle`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`briefLead`)})]}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-brief-required`,children:e(`briefRequired`)})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-field dsh-matrix-studio-field-topic`,children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-field-head`,children:[(0,f.jsx)(`span`,{children:e(`briefTopic`)}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-char-count`,"data-over":te?`true`:`false`,children:[A,`/`,fe.topic]})]}),(0,f.jsx)(`input`,{"aria-label":e(`briefTopic`),"data-field":`topic`,value:D.topic,maxLength:fe.topic,placeholder:e(`briefTopicHint`),autoFocus:!0,onChange:e=>{x(void 0),_(t=>({...t,fields:{...t.fields,topic:e.target.value}}))}})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-brief-picks`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-field`,children:[(0,f.jsx)(`span`,{children:e(`briefTone`)}),(0,f.jsx)(`div`,{className:`dsh-matrix-studio-pill-group`,role:`group`,"aria-label":e(`briefTone`),children:Ed.map(e=>(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-pill-pick`,"aria-pressed":D.tone===e,"data-chosen":O.tone&&D.tone===e?`true`:`false`,onClick:()=>{P(e)},children:e},e))}),(0,f.jsx)(`select`,{"aria-label":e(`briefTone`),"data-field":`tone`,className:`dsh-matrix-studio-sr-only`,tabIndex:-1,"aria-hidden":`true`,value:D.tone,onChange:e=>{P(e.target.value)},children:Ed.map(e=>(0,f.jsx)(`option`,{value:e,children:e},e))})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-field`,children:[(0,f.jsx)(`span`,{children:e(`briefLength`)}),(0,f.jsx)(`div`,{className:`dsh-matrix-studio-pill-group`,role:`group`,"aria-label":e(`briefLength`),children:Dd.map(e=>(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-pill-pick`,"aria-pressed":D.length===e,"data-chosen":O.length&&D.length===e?`true`:`false`,onClick:()=>{ae(e)},children:e},e))}),(0,f.jsx)(`select`,{"aria-label":e(`briefLength`),"data-field":`length`,className:`dsh-matrix-studio-sr-only`,tabIndex:-1,"aria-hidden":`true`,value:D.length,onChange:e=>{ae(e.target.value)},children:Dd.map(e=>(0,f.jsx)(`option`,{value:e,children:e},e))})]})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-brief-grid`,children:[(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-field`,children:[(0,f.jsx)(`span`,{children:e(`briefRequirements`)}),(0,f.jsx)(`textarea`,{"aria-label":e(`briefRequirements`),"data-field":`requirements`,rows:2,maxLength:fe.requirements,placeholder:Td.requirements,value:D.requirements,onChange:e=>{let t=e.target.value;_(e=>({fields:{...e.fields,requirements:t},chosen:{...e.chosen,requirements:t.trim().length>0}}))}})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-field`,children:[(0,f.jsx)(`span`,{children:e(`briefAudience`)}),(0,f.jsx)(`input`,{"aria-label":e(`briefAudience`),"data-field":`audience`,maxLength:fe.audience,placeholder:Td.audience,value:D.audience,onChange:e=>{let t=e.target.value;_(e=>({fields:{...e.fields,audience:t},chosen:{...e.chosen,audience:t.trim().length>0}}))}})]})]}),t===void 0?null:(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint dsh-matrix-studio-brief-note`,children:e(`briefOnlyNextTurn`)}),l===void 0?null:(0,f.jsxs)(`details`,{className:`dsh-matrix-studio-brief-materials`,"data-materials":j?`open`:`closed`,open:j,children:[(0,f.jsxs)(`summary`,{children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-brief-materials-title`,children:e(`materialsTitle`)}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,"data-material-count":``,children:e(`materialsCount`,{n:re})}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-brief-materials-add`,children:e(`materialsAdd`)})]}),re===0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`materialsEmpty`)}):null,(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-actions dsh-matrix-studio-material-row`,children:[(0,f.jsx)(`input`,{"aria-label":e(`materialLink`),"data-field":`material-link`,placeholder:e(`materialLinkPlaceholder`),value:S,onChange:e=>{C(e.target.value)},onKeyDown:e=>{e.key===`Enter`&&(e.preventDefault(),S.trim().length>0&&m!==!0&&(l({kind:`cloud-doc`,url:S.trim()}),C(``)))}}),(0,f.jsx)(`button`,{type:`button`,"data-action":`add-link`,disabled:S.trim().length===0||m===!0,onClick:()=>{l({kind:`cloud-doc`,url:S.trim()}),C(``)},children:e(`materialAddLink`)}),(0,f.jsx)(`button`,{type:`button`,"data-action":`toggle-paste`,"aria-expanded":w,onClick:()=>{T(e=>!e)},children:e(`materialPaste`)})]}),w?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-brief-paste`,children:[(0,f.jsx)(`textarea`,{"aria-label":e(`materialPaste`),"data-field":`material-paste`,rows:3,value:E,onChange:e=>{ee(e.target.value)}}),(0,f.jsx)(`button`,{type:`button`,"data-action":`add-paste`,disabled:E.trim().length===0||m===!0,onClick:()=>{l({kind:`pasted`,text:E}),ee(``),T(!1)},children:e(`materialAddPaste`)})]}):null,re>0?(0,f.jsx)(`ul`,{className:`dsh-matrix-studio-materials`,"aria-label":e(`materialsTitle`),children:c?.map(t=>(0,f.jsxs)(`li`,{"data-material":t.id,"data-kind":t.kind,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-material-title`,children:t.title}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,"data-material-size":``,children:e(`materialChars`,{n:t.chars})}),t.truncated?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-chip`,"data-truncated":`true`,children:e(`materialTruncated`)}):null,u===void 0?null:(0,f.jsx)(`button`,{type:`button`,"data-action":`remove-material`,"data-material-id":t.id,"aria-label":`${e(`materialRemove`)} ${t.title}`,onClick:()=>{u(t.id)},children:`×`})]},t.id))}):null,m===!0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-material":`adding`,children:e(`materialAdding`)}):null,p!==void 0&&p>0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-material-estimate":``,children:e(`materialEstimate`,{n:p})}):null,h===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:h})})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-brief-foot`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint dsh-matrix-studio-brief-defaults`,children:e(`briefStartHint`)}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-brief-actions`,children:[(0,f.jsx)(`button`,{type:`submit`,"data-action":`save-brief`,disabled:!ne,children:e(`briefSave`)}),(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`start-writing`,disabled:!ne,title:e(`briefStartHint`),onClick:N,children:[e(t===void 0?`briefStart`:`briefContinue`),(0,f.jsx)(`span`,{"aria-hidden":`true`,children:`→`})]})]})]}),b===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:b})}),i===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:i})})]})}let Md={office:`toolOffice`,feishu:`toolFeishu`,"tencent-docs":`toolTencent`,wps:`toolWps`},Nd={ready:`ok`,"needs-auth":`warn`,"not-installed":`bad`,unavailable:`off`};function Pd({t:e,api:t,action:n,label:r,toolId:i}){let a=t.openPlugins;return a===void 0?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,"data-unavailable":n,children:e(`toolOpenPluginsManual`)}):(0,f.jsx)(`button`,{type:`button`,"data-action":n,...i===void 0?{}:{"data-tool-id":i},onClick:()=>{a()},children:r})}function Fd({t:e,tool:t,action:n}){let r=Nd[t.state];return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-tool-row`,"data-tool":t.id,"data-state":t.state,children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-tool-name`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-tool-dot`,"data-tone":r,"aria-hidden":`true`}),e(Md[t.id])]}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-tool-detail`,"data-tool-detail":``,children:Id(e,t)}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-tool-action`,children:t.state===`ready`?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-chip`,"data-tone":`ok`,children:e(`toolReady`)}):n})]})}function Id(e,t){return t.id===`office`?Ld(e,t):t.state===`ready`?t.id===`wps`?t.via===`wps-cli`?e(`toolWpsViaCli`):e(`toolWpsViaMcp`):e(`toolReadyHint`):t.state===`needs-auth`?t.id===`wps`&&t.reason===`no-app`?e(`officeWpsNoApp`):t.id===`wps`&&t.reason===`logged-out`?e(`officeWpsLoggedOut`):e(`toolNeedsAuthHint`):t.state===`unavailable`?e(`toolOfficeMissing`):e(`toolMissingHint`)}function Ld(e,t){return t.state===`ready`&&t.engine===`wps-cli`?e(`officeWpsReady`):t.state===`ready`&&t.engine===`tencent-lke`?e(`officeTencentReady`):t.state===`ready`?e(`toolOfficeReady`):t.reason===`no-cli`?e(`officeWpsMissing`):t.reason===`no-app`?e(`officeWpsNoApp`):t.reason===`logged-out`?e(`officeWpsLoggedOut`):t.reason===`no-secret`?e(`officeTencentNoSecret`):t.state===`unavailable`?e(`toolOfficeMissing`):e(`toolMissingHint`)}function Rd({t:e,api:t,cached:n}){let[r,i]=(0,d.useState)(n),[a,o]=(0,d.useState)(n===void 0),[s,c]=(0,d.useState)(void 0),[l,u]=(0,d.useState)(void 0),[p,m]=(0,d.useState)(void 0),[h,g]=(0,d.useState)(``),[_,v]=(0,d.useState)(``),[y,b]=(0,d.useState)(`ap-guangzhou`),[x,S]=(0,d.useState)(!1),[C,w]=(0,d.useState)(!1),T=(0,d.useRef)(t.toolStatus);T.current=t.toolStatus;let E=(0,d.useCallback)(async()=>{o(!0),c(void 0);try{i(await T.current())}catch{c(e(`toolsCheckFailed`))}finally{o(!1)}},[e]);(0,d.useEffect)(()=>{E()},[E]),(0,d.useEffect)(()=>{let e=t.officeSettings;e!==void 0&&e().then(e=>{u(e),e.region!==void 0&&b(e.region)}).catch(()=>void 0)},[t]),(0,d.useEffect)(()=>{let e=t.wpsAuthState;e!==void 0&&e().then(e=>{e.phase!==`idle`&&m(e)}).catch(()=>void 0)},[t]),(0,d.useEffect)(()=>{if(p?.phase!==`waiting`||t.wpsAuthState===void 0)return;let e=setInterval(()=>{t.wpsAuthState?.().then(e=>{m(e),e.phase===`success`&&E()}).catch(()=>void 0)},1500);return()=>{clearInterval(e)}},[p?.phase,t,E]);let ee=r?.tools??[],D=new Map(ee.map(e=>[e.id,e])),O=l?.engine??`host`;async function k(e){let n=await t.setOfficeEngine?.(e);n!==void 0&&u(n),await E()}async function A(e){let n=await t.beginWpsAuth?.(e);n!==void 0&&m(n)}async function te(e){if(e.preventDefault(),t.saveTencentParser!==void 0){S(!0),w(!1);try{let e=await t.saveTencentParser({secretId:h,secretKey:_,region:y});u(e),g(``),v(``),await E()}catch{w(!0)}finally{S(!1)}}}function ne(n){if(t.beginWpsAuth===void 0)return null;let r=n===`no-app`?`bind`:`login`;return(0,f.jsx)(`button`,{type:`button`,"data-action":r===`bind`?`bind-wps`:`login-wps`,onClick:()=>{A(r)},children:e(r===`bind`?`officeBind`:`officeLogin`)})}return(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-page`,"data-page":`sources`,children:[(0,f.jsxs)(`header`,{className:`dsh-matrix-studio-page-tools`,children:[(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-lead`,children:e(`sourcesLead`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`sourcesHint`)})]}),(0,f.jsx)(`button`,{type:`button`,"data-action":`recheck-tools`,disabled:a,onClick:()=>{E()},children:e(a?`toolsChecking`:`toolsRecheck`)})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-card`,"data-tools":`cloud`,children:[(0,f.jsx)(`h3`,{children:e(`toolsCloudGroup`)}),[`feishu`,`tencent-docs`,`wps`].map(n=>{let r=D.get(n);return r===void 0?null:(0,f.jsx)(Fd,{t:e,tool:r,action:(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-tool-buttons`,children:[r.state===`needs-auth`?n===`wps`&&(r.reason===`no-app`||r.reason===`logged-out`)&&t.beginWpsAuth!==void 0?ne(r.reason):(0,f.jsx)(Pd,{t:e,api:t,action:`authorize-tool`,label:e(`toolAuthorize`),toolId:n}):null,n===`wps`&&r.state===`not-installed`?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(Pd,{t:e,api:t,action:`install-wps-cli`,label:e(`toolInstallCli`)}),(0,f.jsx)(Pd,{t:e,api:t,action:`use-wps-mcp`,label:e(`toolUseMcp`)})]}):null,n!==`wps`&&r.state===`not-installed`?(0,f.jsx)(Pd,{t:e,api:t,action:`install-tool`,label:e(`toolInstall`),toolId:n}):null]})},n)})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-card`,"data-tools":`local`,children:[(0,f.jsx)(`h3`,{children:e(`toolsLocalGroup`)}),t.setOfficeEngine===void 0?null:(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-field`,children:[(0,f.jsx)(`span`,{children:e(`officeEngineLabel`)}),(0,f.jsxs)(`select`,{"aria-label":e(`officeEngineLabel`),"data-field":`office-engine`,value:O,onChange:e=>{k(e.target.value)},children:[(0,f.jsx)(`option`,{value:`host`,children:e(`officeEngineHost`)}),(0,f.jsx)(`option`,{value:`wps-cli`,children:e(`officeEngineWps`)}),(0,f.jsx)(`option`,{value:`tencent-lke`,children:e(`officeEngineTencent`)})]})]}),[`office`].map(t=>{let n=D.get(t);if(n===void 0)return null;let r=n.state===`needs-auth`&&(n.reason===`no-app`||n.reason===`logged-out`)?ne(n.reason):null;return(0,f.jsx)(Fd,{t:e,tool:n,...r===null?{}:{action:r}},t)}),p!==void 0&&p.phase!==`idle`?(0,f.jsxs)(`div`,{"data-wps-auth":p.phase,children:[p.userCode===void 0?null:(0,f.jsx)(`p`,{"data-wps-code":``,children:e(`officeAuthCode`,{code:p.userCode})}),p.verifyUrl===void 0?null:(0,f.jsx)(`a`,{href:p.verifyUrl,target:`_blank`,rel:`noreferrer`,children:e(`officeOpenAuth`)}),p.phase===`waiting`?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`officeAuthWaiting`)}):null,p.phase===`success`?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`officeAuthDone`)}):null,p.phase===`failed`?(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:p.reason===`expired`?e(`officeAuthExpired`):e(`officeAuthFailed`)})}):null]}):null,O===`tencent-lke`&&t.saveTencentParser!==void 0?(0,f.jsxs)(`form`,{className:`dsh-matrix-studio-fields`,"data-office-tencent":``,onSubmit:e=>{te(e)},children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`officeTencentLead`)}),l?.tencentConfigured===!0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`officeTencentSaved`)}):null,(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-field`,children:[(0,f.jsx)(`span`,{children:e(`officeTencentId`)}),(0,f.jsx)(`input`,{"aria-label":e(`officeTencentId`),"data-field":`tencent-id`,value:h,autoComplete:`off`,onChange:e=>{g(e.target.value)}})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-field`,children:[(0,f.jsx)(`span`,{children:e(`officeTencentKey`)}),(0,f.jsx)(`input`,{"aria-label":e(`officeTencentKey`),"data-field":`tencent-key`,type:`password`,value:_,autoComplete:`off`,onChange:e=>{v(e.target.value)}})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-field`,children:[(0,f.jsx)(`span`,{children:e(`officeTencentRegion`)}),(0,f.jsxs)(`select`,{"aria-label":e(`officeTencentRegion`),"data-field":`tencent-region`,value:y,onChange:e=>{b(e.target.value)},children:[(0,f.jsx)(`option`,{value:`ap-guangzhou`,children:e(`officeRegionGuangzhou`)}),(0,f.jsx)(`option`,{value:`ap-beijing`,children:e(`officeRegionBeijing`)})]})]}),(0,f.jsx)(`button`,{type:`submit`,"data-action":`save-tencent`,disabled:x,children:e(`officeTencentSave`)}),C?(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:e(`officeTencentSaveFailed`)})}):null]}):null,(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-tool-row`,"data-tool":`image`,"data-state":`ready`,children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-tool-name`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-tool-dot`,"data-tone":`ok`,"aria-hidden":`true`}),e(`toolImage`)]}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-tool-detail`,children:e(`toolImageHint`)}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-tool-action`,children:(0,f.jsx)(`span`,{className:`dsh-matrix-studio-chip`,"data-tone":`ok`,children:e(`toolReady`)})})]})]}),s===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:s})}),r===void 0?null:(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-tools":`checked-at`,children:e(`toolsCheckedAt`,{time:r.checkedAt})})]})}function zd(e){return{blockId:e.id,quote:e.text,revision:e.revision}}function Bd(e,t){if(e===void 0)return t.map(e=>({...e}));let n=t.find(t=>t.blockId===e.blockId);return n===void 0?[]:[{...n}]}let Vd=[`paragraph`,`heading`,`quote`,`list`,`image`];function Hd(e,t){let n={cover:void 0,title:void 0,digest:void 0,source:void 0,body:[],paragraphs:[],tags:void 0};for(let r of t)r.kind===`cover`&&n.cover===void 0?n.cover=r:r.kind===`title`&&n.title===void 0?n.title=r:r.kind===`paragraph`?(n.paragraphs.push(r),n.body.push(r)):e===`wx`&&Vd.includes(r.kind)?n.body.push(r):e===`wx`&&r.kind===`digest`&&n.digest===void 0?n.digest=r:e===`wx`&&r.kind===`source`&&n.source===void 0?n.source=r:e===`xhs`&&r.kind===`tags`&&n.tags===void 0&&(n.tags=r);return n}let Ud=/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/,Wd=/^\s{0,3}(?:```+|~~~+)\s*([\w+-]*)\s*$/,Gd=/^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/,Kd=/^\s{0,3}>\s?(.*)$/,qd=/^([ \t]*)(?:([-*+])|(\d{1,9})[.)])\s+(.*)$/;function Jd(e){return Math.min(3,Math.floor(e.replaceAll(`	`,`  `).length/2))}function Yd(e){let t=e.replaceAll(`\r
`,`
`).replaceAll(`\r`,`
`).split(`
`),n=[],r=[],i,a=[],o,s=()=>{let e=r.join(`
`).trim();r=[],e.length>0&&n.push({kind:`paragraph`,text:e})},c=()=>{i!==void 0&&n.push(i),i=void 0},l=()=>{let e=a.join(`
`).trim();a=[],e.length>0&&n.push({kind:`quote`,text:e})};for(let e of t){if(o!==void 0){Wd.test(e)?(n.push({kind:`code`,lang:o.lang,text:o.body.join(`
`)}),o=void 0):o.body.push(e);continue}let t=Wd.exec(e);if(t!==null){s(),c(),l(),o={lang:(t[1]??``).toLowerCase(),body:[]};continue}if(e.trim().length===0){s(),c(),l();continue}let u=Ud.exec(e);if(u!==null){s(),c(),l();let e=(u[2]??``).trim();e.length>0&&n.push({kind:`heading`,level:(u[1]??`#`).length,text:e});continue}if(Gd.test(e)){s(),c(),l(),n.push({kind:`rule`});continue}let d=Kd.exec(e);if(d!==null){s(),c(),a.push(d[1]??``);continue}let f=qd.exec(e);if(f!==null){s(),l();let e=f[3]!==void 0;(i===void 0||i.ordered!==e)&&(c(),i={kind:`list`,ordered:e,items:[]}),i.items.push({depth:Jd(f[1]??``),text:(f[4]??``).trim()});continue}c(),l(),r.push(e)}return s(),c(),l(),o!==void 0&&n.push({kind:`code`,lang:o.lang,text:o.body.join(`
`)}),n}function Xd(e,t){let n=[],r=``,i=0,a=0,o=()=>{r.length!==0&&(n.push(r),r=``)};for(;i<e.length;){let s=e[i];if(s==="`"){let r=e.indexOf("`",i+1);if(r>i+1){o(),n.push((0,f.jsx)(`code`,{children:e.slice(i+1,r)},`${t}-c${a++}`)),i=r+1;continue}}if(s===`*`&&e[i+1]===`*`){let r=e.indexOf(`**`,i+2);if(r>i+2){o(),n.push((0,f.jsx)(`strong`,{children:Xd(e.slice(i+2,r),`${t}b${a}`)},`${t}-b${a++}`)),i=r+2;continue}}if(s===`*`){let r=e.indexOf(`*`,i+1);if(r>i+1&&e[r+1]!==`*`){o(),n.push((0,f.jsx)(`em`,{children:Xd(e.slice(i+1,r),`${t}i${a}`)},`${t}-i${a++}`)),i=r+1;continue}}if(s===`[`){let r=/^\[([^[\]]+)]\((https?:\/\/[^)\s]+)\)/.exec(e.slice(i));if(r!==null){o(),n.push((0,f.jsx)(`a`,{href:r[2],target:`_blank`,rel:`noopener noreferrer`,children:Xd(r[1]??``,`${t}a${a}`)},`${t}-a${a++}`)),i+=r[0].length;continue}}r+=s,i+=1}return o(),n}function Zd(e){let t=e.trim();return t.length<240||!/^[{[]/.test(t)||!/[\]}]$/.test(t)?!1:/"\s*:/.test(t)||/","/.test(t)}function Qd(e){try{return JSON.stringify(JSON.parse(e),null,2)}catch{return e}}function $d({lang:e,text:t}){let n=t.split(`
`),r=(e.length>0?e:`code`).toUpperCase(),i=(0,f.jsx)(`pre`,{className:`dsh-matrix-studio-md-pre`,children:(0,f.jsx)(`code`,{children:t})});return n.length<=12&&t.length<=520?i:(0,f.jsxs)(`details`,{className:`dsh-matrix-studio-md-code`,"data-folded":`true`,children:[(0,f.jsxs)(`summary`,{children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-md-code-lang`,children:r}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-md-code-lines`,children:[n.length,` 行`]})]}),i]})}function ef(e,t){switch(e.kind){case`paragraph`:{let n=e.text.trim();return Zd(n)?(0,f.jsx)($d,{lang:`json`,text:Qd(n)},`json-${t}`):(0,f.jsx)(`p`,{children:Xd(n,`p${t}`)},t)}case`heading`:{let n=Math.min(6,Math.max(1,e.level));return(0,f.jsx)(`h${n}`,{"data-level":n,children:Xd(e.text,`h${t}`)},t)}case`list`:return(0,f.jsx)(e.ordered?`ol`:`ul`,{children:e.items.map((e,n)=>(0,f.jsx)(`li`,{style:e.depth>0?{marginLeft:`${e.depth*1.1}rem`}:void 0,children:Xd(e.text,`l${t}-${n}`)},n))},t);case`quote`:return(0,f.jsx)(`blockquote`,{children:Xd(e.text,`q${t}`)},t);case`code`:return(0,f.jsx)($d,{lang:e.lang,text:e.text},t);case`rule`:return(0,f.jsx)(`hr`,{},t)}}function tf({text:e}){return(0,f.jsx)(`div`,{className:`dsh-matrix-studio-md`,children:Yd(e).map(ef)})}function nf({t:e,versions:t,current:n,loading:r,error:i,reading:a,comparing:o,onRead:s,onRestore:c,onCompare:l}){if(r&&t.length===0)return(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-versions":`loading`,children:e(`loading`)});if(i!==void 0)return(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,"data-versions":`error`,children:(0,f.jsx)(`span`,{children:i})});if(t.length===0)return null;let u=a!==void 0&&a!==n;return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-versions`,"data-versions":`list`,children:[(0,f.jsx)(`div`,{className:`dsh-matrix-studio-version-track`,role:`tablist`,"aria-label":e(`versions`),children:t.map(t=>{let r=t.n===n;return(0,f.jsx)(`button`,{type:`button`,role:`tab`,className:`dsh-matrix-studio-version`,"data-version":t.n,"data-current":r?`true`:`false`,"aria-selected":r,onClick:()=>{s(t.n)},children:e(r?`versionCurrent`:`versionPast`,{n:t.n})},t.n)})}),u?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-version-banner`,"data-versions":`reading`,children:[(0,f.jsx)(`span`,{children:e(`versionReading`,{n:a})}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-version-actions`,children:[(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`restore-version`,onClick:()=>{c(a)},children:e(`versionRestore`)}),(0,f.jsx)(`button`,{type:`button`,"data-action":`compare-version`,onClick:()=>{l(o===a?void 0:a)},children:e(o===a?`versionCompareOff`:`versionCompare`)})]})]}):null]})}function rf({t:e,rows:t}){return(0,f.jsx)(`ul`,{className:`dsh-matrix-studio-version-diff`,"data-versions":`diff`,"aria-label":e(`versionCompare`),children:t.map((e,t)=>(0,f.jsxs)(`li`,{"data-diff":e.kind,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-diff-mark`,"aria-hidden":`true`,children:e.kind===`added`?`+`:e.kind===`removed`?`−`:`·`}),(0,f.jsx)(`span`,{children:e.text})]},`${e.kind}-${t}`))})}function af({t:e,nextVersion:t,fromVersion:n,disabled:r,onAdopt:i}){let[a,o]=(0,d.useState)(!1),s=n===void 0?`—`:`v${n}`;return(0,f.jsx)(`div`,{className:`dsh-matrix-studio-adopt`,"data-adopt":`ready`,children:a?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`adoptHint`,{from:s,to:`v${t}`})}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-actions`,children:[(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`confirm-adopt`,onClick:()=>{o(!1),i()},children:e(`adoptVersion`,{n:t})}),(0,f.jsx)(`button`,{type:`button`,"data-action":`cancel-adopt`,onClick:()=>{o(!1)},children:e(`cancelEdit`)})]})]}):(0,f.jsx)(`button`,{type:`button`,"data-action":`adopt`,disabled:r,onClick:()=>{o(!0)},children:e(`adoptVersion`,{n:t})})})}function of(e){return e.kind===`user`?`dsh-matrix-studio-live-row dsh-matrix-studio-live-mine`:e.kind===`tool`?`dsh-matrix-studio-live-row dsh-matrix-studio-live-tool`:`dsh-matrix-studio-live-row dsh-matrix-studio-live-assistant`}function sf(e,t){if(t===void 0)return e;let n=t.quote.trim();return[e,`【这一轮只改这一段 · block ${t.blockId} · revision ${t.revision}】`,n.length>0?n:`（空段落）`].join(`

`)}function cf({t:e,work:t,port:n,buildPrompt:r,selectionQuote:i,selection:a,onClearSelection:o,nextVersion:s,currentVersion:c,onAdopt:l,onRebuild:u,materialChars:p,materialKey:m,startSignal:h,startInstruction:g}){let _=t.sessionId??``,[v,y]=(0,d.useState)(()=>Mc(n.window(_)?.entries??[])),[b,x]=(0,d.useState)(``),[S,C]=(0,d.useState)(!1),[w,T]=(0,d.useState)(void 0),[ee,D]=(0,d.useState)(!1),[O,k]=(0,d.useState)(void 0),A=(0,d.useRef)(null),te=(0,d.useRef)(null),ne=_.length>0&&!n.exists(_);(0,d.useEffect)(()=>{let e=()=>{y(Mc(n.window(_)?.entries??[]))};return _.length===0?e():Sc(n,_,e)},[n,_]),(0,d.useEffect)(()=>{let e=A.current;e!==null&&(e.scrollTop=e.scrollHeight)},[v.rows.length]);async function re(t){if(!(t.trim().length===0||S||ne)){if(oe){T(e(`materialConfirmNeeded`));return}C(!0),T(void 0);try{await n.prompt(_,sf(r(t),a),E()),x(``),o()}catch{T(e(`turnFailed`))}finally{C(!1)}}}async function j(e){e.preventDefault(),await re(b)}let M=(0,d.useRef)(0);(0,d.useEffect)(()=>{h===void 0||h<=M.current||(M.current=h,re(g??``))},[h]);async function ie(){T(void 0);try{await n.cancel(_)}catch{T(e(`turnFailed`))}}async function N(){if(!ee){D(!0);try{await n.loadOlder(_)}catch{T(e(`turnFailed`))}finally{D(!1)}}}let P=Nc({sessionId:t.sessionId,hasSessionService:!0,sessionExists:_.length===0?void 0:!ne}),ae=v.state.turn!==void 0&&!v.state.ended,oe=p!==void 0&&p>0&&m!==void 0&&O!==m;if(!P.available&&P.reason===`missing-session`)return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-talk`,"data-talk":`missing`,children:[(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,"data-mirror":`missing`,children:(0,f.jsx)(`span`,{children:e(`mirrorSessionLost`)})}),u===void 0?null:(0,f.jsx)(`button`,{type:`button`,"data-action":`rebuild-session`,onClick:u,children:e(`mirrorRebuild`)})]});let se=[e(`quickFirst`),e(`quickTighten`),e(`quickVoice`)];return(0,f.jsxs)(`form`,{className:`dsh-matrix-studio-talk`,"data-talk":`live`,"aria-label":e(`talk`),onSubmit:e=>{j(e)},children:[(0,f.jsxs)(`header`,{className:`dsh-matrix-studio-talk-head`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-talk-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`create`,size:15})}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-talk-intro`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-talk-title`,children:e(`assistant`)}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,"data-bound-session":_,children:e(`boundSession`,{id:_})})]}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-talk-state`,"data-streaming":ae?`true`:`false`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-pulse`,"aria-hidden":`true`}),e(ae?`mirrorStreaming`:`talkReady`)]})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-transcript`,"aria-label":e(`transcript`),ref:A,"data-mirror":`live`,onScroll:e=>{e.currentTarget.scrollTop<=8&&N()},children:[v.rows.length===0?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-talk-empty`,"data-empty-transcript":``,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-talk-empty-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`sparkles`,size:22})}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-talk-empty-title`,children:e(`assistantLead`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`mirrorEmpty`)}),(0,f.jsx)(`div`,{className:`dsh-matrix-studio-quick`,children:se.map(e=>(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-quick-prompt`,onClick:()=>{x(e),te.current?.focus()},children:e},e))})]}):v.rows.map(t=>(0,f.jsx)(`div`,{className:of(t),"data-role":t.kind,"data-tool":t.tool??``,"data-stopped":t.stopped===!0?`true`:``,"data-streaming":t.streaming===!0?`true`:``,"data-failed":t.failed===!0?`true`:``,children:t.kind===`tool`?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-live-tool-mark`,"aria-hidden":`true`,"data-failed":t.failed===!0?`true`:`false`,children:(0,f.jsx)(sd,{name:t.failed===!0?`alert`:`check`,size:11})}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-live-tool-name`,children:t.tool??`tool`}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-live-tool-summary`,children:jc(t)}),(0,f.jsxs)(`details`,{className:`dsh-matrix-studio-live-tool-more`,children:[(0,f.jsx)(`summary`,{children:e(`toolDetail`)}),(0,f.jsx)(`pre`,{className:`dsh-matrix-studio-live-tool-detail`,children:t.text})]})]}):t.kind===`user`?(0,f.jsx)(`div`,{className:`dsh-matrix-studio-live-bubble`,children:(0,f.jsx)(`p`,{className:`dsh-matrix-studio-live-text`,children:t.text})}):(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-live-bubble`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-live-avatar`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`sparkles`,size:13})}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-live-answer`,children:[(0,f.jsx)(tf,{text:t.text}),t.streaming===!0?(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-live-typing`,"aria-label":e(`mirrorStreaming`),children:[(0,f.jsx)(`i`,{}),(0,f.jsx)(`i`,{}),(0,f.jsx)(`i`,{})]}):null,t.stopped===!0?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-live-stopped`,"data-stopped-note":``,children:e(`mirrorStopped`)}):null,l!==void 0&&s!==void 0&&t.stopped!==!0?(0,f.jsx)(`div`,{className:`dsh-matrix-studio-live-adopt`,children:(0,f.jsx)(af,{t:e,nextVersion:s,fromVersion:c,disabled:t.streaming===!0,onAdopt:()=>{l(t.text)}})}):null]})]})},t.key)),ee?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-loading-older":``,children:e(`loading`)}):null]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-composer`,children:[(0,f.jsx)(`div`,{className:`dsh-matrix-studio-composer-head`,children:i===void 0?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,"data-selection":`none`,children:e(`noBlockSelected`)}):(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-quote`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-quote-text`,children:i}),(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-quote-clear`,onClick:o,children:e(`clearSelection`)})]})}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-ask`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-ask-label`,children:e(`askBlock`)}),(0,f.jsx)(`textarea`,{ref:te,"aria-label":e(`askBlock`),placeholder:e(`askPlaceholder`),rows:3,value:b,onChange:e=>{x(e.target.value)},onKeyDown:e=>{e.key===`Enter`&&!e.shiftKey&&!e.nativeEvent.isComposing&&(e.preventDefault(),e.currentTarget.form?.requestSubmit())}})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-actions dsh-matrix-studio-composer-actions`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint dsh-matrix-studio-composer-hint`,children:e(`composerKeyHint`)}),ae?(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-stop`,"data-action":`stop-turn`,onClick:()=>{ie()},children:e(`stopTurn`)}):null,(0,f.jsxs)(`button`,{type:`submit`,className:`dsh-matrix-studio-primary dsh-matrix-studio-send`,"data-action":`send-turn`,disabled:S||oe,children:[e(`sendTurn`),(0,f.jsx)(`span`,{"aria-hidden":`true`,children:`→`})]})]})]}),oe?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-material-confirm`,"data-material":`confirm`,children:[(0,f.jsx)(`span`,{children:e(`materialConfirmAsk`,{n:p??0})}),(0,f.jsx)(`button`,{type:`button`,"data-action":`confirm-material`,onClick:()=>{k(m),T(void 0)},children:e(`materialConfirmOk`)})]}):null,w===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:w})})]})}let lf=[`small`,`standard`,`large`],uf=[`white`,`paper`,`dark`],df={small:`0.882`,standard:`1`,large:`1.118`},ff={white:{page:`#ffffff`,ink:`#333333`},paper:{page:`#fbf7ef`,ink:`#3a352c`},dark:{page:`#1f2124`,ink:`#dddddd`}},pf={small:`previewSmall`,standard:`previewStandard`,large:`previewLarge`},mf={white:`previewWhite`,paper:`previewPaper`,dark:`previewDark`};function hf({t:e,title:t,blocks:n,imageUrl:r,theme:i,linksKept:a=!0}){let[o,s]=(0,d.useState)(`standard`),[c,l]=(0,d.useState)(`white`),u=ff[c],p=Oe({blocks:n,theme:i??ge,...a?{}:{linksKept:!1},allowRefFallback:!0,...r===void 0?{}:{imageUrl:r}});return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-device-wrap`,"data-preview":`frame`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-device-controls`,children:[(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`previewSize`)}),(0,f.jsx)(`select`,{"aria-label":e(`previewSize`),"data-preview-size":``,value:o,onChange:e=>{s(e.target.value)},children:lf.map(t=>(0,f.jsx)(`option`,{value:t,children:e(pf[t])},t))})]}),(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`previewBackground`)}),(0,f.jsx)(`select`,{"aria-label":e(`previewBackground`),"data-preview-background":``,value:c,onChange:e=>{l(e.target.value)},children:uf.map(t=>(0,f.jsx)(`option`,{value:t,children:e(mf[t])},t))})]}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,children:e(`previewHint`)}),a?null:(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-preview":`links-plain`,children:e(`linksPlain`)})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-device`,"data-device-width":`375`,"data-preview-paper":c,"data-preview-scale":o,style:{width:`375px`,background:u.page,color:u.ink,transform:`scale(${df[o]})`,transformOrigin:`top center`},children:[(0,f.jsx)(`div`,{className:`dsh-matrix-studio-device-notch`,"aria-hidden":`true`}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-device-title`,style:{color:u.ink},children:p.title.length>0?p.title:t}),p.html.length>0?(0,f.jsx)(`div`,{className:`dsh-matrix-studio-device-body`,"data-preview-body":``,dangerouslySetInnerHTML:{__html:p.html}}):(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`previewEmpty`)})]})]})}let gf={"missing-bold":`diffMissingBold`,"missing-italic":`diffMissingItalic`,"missing-link":`diffMissingLink`,"missing-style":`diffMissingStyle`,"missing-block":`diffMissingBlock`,"text-changed":`diffTextChanged`,"image-lost":`diffImageLost`};function _f({t:e,work:t,onRecheck:n}){let r=t.receipt?.fidelity;if(t.status===`待复核`&&r===`unread`)return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-receipt`,"data-draft":`unread`,children:[(0,f.jsx)(sd,{name:`alert`,size:16}),(0,f.jsx)(`p`,{children:e(`draftUnread`)}),n===void 0?null:(0,f.jsx)(`button`,{type:`button`,"data-action":`recheck-draft`,onClick:n,children:e(`draftRecheck`)})]});if(r===`mismatch`){let n=t.receipt?.differences??[];return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-receipt`,"data-draft":`mismatch`,children:[(0,f.jsx)(`p`,{children:e(`draftStyleChanged`)}),n.length>0?(0,f.jsx)(`ul`,{children:n.map(t=>(0,f.jsx)(`li`,{children:e(gf[t]??`diffMissingStyle`)},t))}):null]})}return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-receipt`,"data-draft":`done`,children:[(0,f.jsx)(sd,{name:`check`,size:16}),(0,f.jsx)(`p`,{children:e(`draftSaved`,{id:t.receipt?.draftId??``})})]})}function vf({t:e,work:t,title:n,actions:r,completeTurn:i,onAccept:a,publish:o,wxDraft:s,mirror:c,buildPrompt:l,versions:u,versionsLoading:p,versionsError:m,currentVersion:h,readingVersion:g,comparingVersion:_,onReadVersion:v,onRestoreVersion:y,onCompareVersion:b,onAdopt:x,onRebuildSession:S,reading:C,diff:w,materialChars:T,materialKey:E,previewTheme:ee,linksKept:D,brief:O,startSignal:k,startInstruction:A}){let[te,ne]=(0,d.useState)(t.id),[re,j]=(0,d.useState)(void 0),[M,ie]=(0,d.useState)(``),[N,P]=(0,d.useState)([]),[ae,oe]=(0,d.useState)([]),[se,ce]=(0,d.useState)(void 0),[le,ue]=(0,d.useState)(!1),[F,de]=(0,d.useState)(`draft`);t.id!==te&&(ne(t.id),j(void 0),ie(``),P([]),oe([]),ce(void 0),de(`draft`));let I=(0,d.useRef)(k??0);(0,d.useEffect)(()=>{k===void 0||k<=I.current||(I.current=k,ie(A??``))},[k,A]);let fe=Hd(t.channel,t.blocks),pe=re===void 0?void 0:t.blocks.find(e=>e.id===re),me=pe===void 0?void 0:zd(pe);function L(e){t.blocks.some(t=>t.id===e)&&(j(e),ce(void 0))}function he(){j(void 0)}async function R(n){n.preventDefault();let r=M.trim();if(r.length===0||le)return;let a=me;ue(!0),ce(void 0),P(e=>[...e,{role:`user`,text:r,...a===void 0?{}:{selection:a}}]);try{let n=await i(t.id,r,a);if(n.unavailable!==void 0){ce(e(`turnUnavailable`));return}let o=Bd(a,n.patches);if(n.prose.trim().length>0&&P(e=>[...e,{role:`assistant`,text:n.prose}]),o.length===0)return;oe(o),ie(``)}catch{ce(e(`turnFailed`))}finally{ue(!1)}}async function ge(t){if((await a(t)).status!==`accepted`){ce(e(`stalePatch`));return}oe(e=>e.filter(e=>e.blockId!==t.blockId||e.baseRevision!==t.baseRevision)),ce(void 0)}function _e(e){oe(t=>t.filter(t=>t!==e)),ce(void 0)}let ve=t.blocks.reduce((e,t)=>e+[...t.text.trim()].length,0),ye=t.blocks.some(e=>e.kind!==`cover`&&e.text.trim().length>0),be=t.channel===`wx`,xe=be&&F===`preview`?`preview`:`draft`;return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-canvas`,"data-canvas":`open`,children:[c!==void 0&&t.sessionId!==void 0&&t.sessionId.length>0?(0,f.jsx)(cf,{t:e,work:t,port:c,buildPrompt:l??(e=>Od(t.brief,{instruction:e})),selectionQuote:me?.quote,...me===void 0?{}:{selection:me},onClearSelection:he,...x===void 0?{}:{onAdopt:x},...S===void 0?{}:{onRebuild:S},...u===void 0?{}:{nextVersion:(u[0]?.n??0)+1},...h===void 0?{}:{currentVersion:h},...T===void 0?{}:{materialChars:T},...E===void 0?{}:{materialKey:E},...k===void 0?{}:{startSignal:k},...A===void 0?{}:{startInstruction:A}}):(0,f.jsxs)(`form`,{className:`dsh-matrix-studio-talk`,"aria-label":e(`talk`),onSubmit:e=>{R(e)},"data-talk":`offline`,children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-bound-session":t.sessionId??``,children:t.sessionId===void 0?e(`sessionMissing`):e(`boundSession`,{id:t.sessionId})}),(0,f.jsx)(`div`,{className:`dsh-matrix-studio-transcript`,"aria-label":e(`transcript`),children:N.map((e,t)=>(0,f.jsx)(`p`,{"data-role":e.role,"data-line-block":e.selection?.blockId??``,"data-line-revision":e.selection===void 0?``:String(e.selection.revision),"data-line-quote":e.selection?.quote??``,children:e.text},`${e.role}-${t}`))}),me===void 0?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,"data-selection":`none`,children:e(`noBlockSelected`)}):(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-quote`,"data-selection":me.blockId,"data-revision":me.revision,"data-quote":me.quote,children:[(0,f.jsx)(`span`,{children:me.quote}),(0,f.jsx)(`button`,{type:`button`,onClick:he,children:e(`clearSelection`)})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-ask`,children:[(0,f.jsx)(`span`,{children:e(`askBlock`)}),(0,f.jsx)(`textarea`,{"aria-label":e(`askBlock`),placeholder:e(`askPlaceholder`),rows:3,value:M,onChange:e=>{ie(e.target.value)},onKeyDown:e=>{e.key===`Enter`&&!e.shiftKey&&!e.nativeEvent.isComposing&&(e.preventDefault(),e.currentTarget.form?.requestSubmit())}})]}),(0,f.jsx)(`div`,{className:`dsh-matrix-studio-actions`,children:(0,f.jsx)(`button`,{type:`submit`,className:`dsh-matrix-studio-primary`,disabled:le,children:e(`sendTurn`)})}),se===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:se})})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-canvas-main`,children:[O,(0,f.jsxs)(`article`,{className:`dsh-matrix-studio-sheet`,"aria-label":e(`draft`),children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-sheet-head`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-sheet-title`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-sheet-view`,role:`tablist`,"aria-label":e(`viewSwitch`),children:[(0,f.jsxs)(`button`,{type:`button`,role:`tab`,"data-view":`draft`,"aria-selected":xe===`draft`,onClick:()=>{de(`draft`)},children:[(0,f.jsx)(sd,{name:`file`,size:12}),e(`draft`)]}),be?(0,f.jsxs)(`button`,{type:`button`,role:`tab`,"data-view":`preview`,"aria-selected":xe===`preview`,title:e(`previewToggleHint`),onClick:()=>{de(`preview`)},children:[(0,f.jsx)(sd,{name:`phone`,size:12}),e(`previewToggle`)]}):null]}),ve>0?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-sheet-count`,children:e(`workChars`,{n:ve})}):null]}),r]}),u!==void 0&&v!==void 0&&y!==void 0&&b!==void 0?(0,f.jsx)(nf,{t:e,versions:u,current:h,loading:p===!0,error:m,reading:g,comparing:_,onRead:v,onRestore:y,onCompare:b}):null,(0,f.jsx)(`div`,{className:`dsh-matrix-studio-sheet-body`,"data-sheet-view":xe,role:`tabpanel`,children:xe===`preview`?(0,f.jsx)(hf,{t:e,title:n,blocks:C??t.blocks,...ee===void 0?{}:{theme:ee},...D===void 0?{}:{linksKept:D}}):(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(Sf,{t:e,work:t,arranged:fe,selectedId:C===void 0?me?.blockId:void 0,pending:C===void 0?ae:[],onChoose:C===void 0?L:()=>void 0,onAccept:ge,onReject:_e,...C===void 0?{}:{readonlyBlocks:C}}),w===void 0?null:(0,f.jsx)(rf,{t:e,rows:[...w]})]})}),t.evidence.length>0?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-evidence-block`,children:[(0,f.jsx)(`h3`,{children:e(`evidence`)}),(0,f.jsx)(`ul`,{className:`dsh-matrix-studio-evidence`,"aria-label":e(`evidence`),children:t.evidence.map(e=>(0,f.jsxs)(`li`,{children:[(0,f.jsx)(sd,{name:`pin`,size:13}),(0,f.jsx)(`span`,{children:e.excerpt})]},e.id))})]}):null,o===void 0?null:(0,f.jsx)(xf,{t:e,work:t,title:n,locked:ae.length>0,publish:o}),s===void 0?null:(0,f.jsx)(yf,{t:e,work:t,locked:ae.length>0,hasBody:ye,draft:s})]})]})]})}function yf({t:e,work:t,locked:n,hasBody:r,draft:i}){let[a,o]=(0,d.useState)(void 0),[s,c]=(0,d.useState)(!1),l=t.blocks.find(e=>e.kind===`source`)?.text??``,[u,p]=(0,d.useState)(t.id),[m,h]=(0,d.useState)(l),[g,_]=(0,d.useState)(i.author??``),[v,y]=(0,d.useState)(i.openComment===!0),[b,x]=(0,d.useState)(i.fansOnlyComment===!0),[S,C]=(0,d.useState)(i.digest??``);if(t.id!==u&&(p(t.id),h(t.blocks.find(e=>e.kind===`source`)?.text??``),_(i.author??``),y(i.openComment===!0),x(i.fansOnlyComment===!0),C(i.digest??``)),!i.available)return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-closed`,"data-draft":`closed`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-closed-copy`,children:[(0,f.jsx)(sd,{name:`alert`,size:15}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`draftUnavailable`)})]}),(0,f.jsx)(`button`,{type:`button`,"data-action":`open-config`,onClick:i.onOpenConfig,children:e(`openConfig`)})]});if(t.status===`已交付`||t.status===`待复核`&&t.receipt?.fidelity===`unread`)return(0,f.jsx)(_f,{t:e,work:t,...i.onRecheck===void 0?{}:{onRecheck:i.onRecheck}});async function w(e){let t=e.target.files?.[0];if(t===void 0||t.type!==`image/jpeg`&&t.type!==`image/png`){o(void 0),c(!0);return}let n=new Uint8Array(await t.arrayBuffer());if(n.length===0||n.length>2e6){o(void 0),c(!0);return}let r=``;for(let e of n)r+=String.fromCharCode(e);o({filename:t.name,mime:t.type,base64:btoa(r)}),c(!1)}let T=(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-draft-gate`,"data-draft":`ready`,children:[(0,f.jsxs)(`header`,{className:`dsh-matrix-studio-draft-head`,children:[(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`h3`,{children:e(`draftGateTitle`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`draftGateHint`)})]}),i.version===void 0?null:(0,f.jsx)(`span`,{className:`dsh-matrix-studio-chip`,"data-draft-version":i.version,children:e(`draftVersion`,{n:i.version})})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-layout`,children:[(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-cover-drop`,"data-has-cover":a===void 0?`false`:`true`,children:[(0,f.jsx)(`input`,{type:`file`,accept:`image/jpeg,image/png`,"data-action":`upload-cover`,"aria-label":e(`uploadCover`),onChange:e=>{w(e)}}),a===void 0?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-cover-empty`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-cover-icon`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`image`,size:20})}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-cover-title`,children:e(`coverDropTitle`)}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,children:e(`coverDropHint`)})]}):(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-cover-preview`,children:[(0,f.jsx)(`img`,{src:`data:${a.mime};base64,${a.base64}`,alt:a.filename,className:`dsh-matrix-studio-cover-thumb`}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-cover-meta`,children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-cover-badge`,"data-cover":`chosen`,children:[(0,f.jsx)(sd,{name:`check`,size:12}),e(`coverChosen`)]}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-cover-name`,children:a.filename}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-cover-replace`,children:e(`coverReplace`)})]})]})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-fields`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-grid`,children:[(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-cover-picker`,children:[(0,f.jsx)(`span`,{children:e(`authorLabel`)}),(0,f.jsx)(`input`,{"aria-label":e(`authorLabel`),"data-action":`draft-author`,maxLength:16,value:g,onChange:e=>{let t=e.target.value;_(t),i.onSettings?.({author:t,openComment:v,fansOnlyComment:b})}})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-cover-picker`,children:[(0,f.jsx)(`span`,{children:e(`sourceUrl`)}),(0,f.jsx)(`input`,{"aria-label":e(`sourceUrl`),"data-action":`source-url`,value:m,placeholder:i.defaultSourceUrl??e(`sourceUrlHint`),onChange:e=>{h(e.target.value)}})]})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-cover-picker`,children:[(0,f.jsx)(`span`,{children:e(`digestLabel`)}),(0,f.jsx)(`input`,{"aria-label":e(`digestLabel`),"data-action":`draft-digest`,maxLength:120,value:S,placeholder:e(`digestPlaceholder`),onChange:e=>{C(e.target.value)}})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-toggles`,children:[(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-check`,children:[(0,f.jsx)(`span`,{children:e(`openComment`)}),(0,f.jsx)(`input`,{"aria-label":e(`openComment`),"data-action":`draft-open-comment`,type:`checkbox`,checked:v,onChange:e=>{let t=e.target.checked;y(t),i.onSettings?.({author:g,openComment:t,fansOnlyComment:b})}})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-check`,"data-locked":v?`false`:`true`,children:[(0,f.jsx)(`span`,{children:e(`fansOnlyComment`)}),(0,f.jsx)(`input`,{"aria-label":e(`fansOnlyComment`),"data-action":`draft-fans-only`,type:`checkbox`,checked:v&&b,disabled:!v,onChange:e=>{let t=e.target.checked;x(t),i.onSettings?.({author:g,openComment:v,fansOnlyComment:t})}})]})]})]})]}),i.staleVersion===!0?(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,"data-draft":`stale-version`,children:(0,f.jsx)(`span`,{children:e(`draftStaleVersion`)})}):null,i.styleUnverified===!0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-draft":`style-unverified`,children:e(`styleUnverified`)}):null,n?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`deliverNeedsClean`)}):null,s?(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,"data-draft":`needs-cover`,children:(0,f.jsx)(`span`,{children:e(`needCover`)})}):null,i.notice===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:i.notice})}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-draft-foot`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,children:e(`draftStop`)}),(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary dsh-matrix-studio-wx-deliver`,"data-action":`write-draft`,disabled:n,onClick:()=>{if(!n){if(a===void 0){c(!0);return}c(!1),i.onWrite(a,m,i.version,{author:g,openComment:v,fansOnlyComment:b,digest:S})}},children:e(`writeDraft`)})]})]});return!r&&t.status===`创作中`?(0,f.jsxs)(`details`,{className:`dsh-matrix-studio-draft-fold`,"data-draft-fold":`collapsed`,children:[(0,f.jsxs)(`summary`,{children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-draft-fold-title`,children:e(`draftGateTitle`)}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,children:e(`draftGateFold`)})]}),T]}):T}function bf(e){return e.blocks.filter(e=>e.kind===`paragraph`).map(e=>e.text.trim()).filter(e=>e.length>0).join(`

`)}function xf({t:e,work:t,title:n,locked:r,publish:i}){if(i.blocked!==void 0){let t=i.blocked===`captcha`?e(`failureCaptcha`):e(`failureLoggedOut`);return(0,f.jsxs)(`div`,{"data-publish":`blocked`,"data-failure":i.blocked,children:[(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:t})}),(0,f.jsx)(`button`,{type:`button`,"data-action":`open-config`,onClick:i.onOpenConfig,children:e(`openConfig`)})]})}return t.status===`待复核`?(0,f.jsx)(`p`,{"data-publish":`review`,children:e(`reviewStopped`)}):t.status===`已交付`?null:t.status===`待确认`?(0,f.jsxs)(`div`,{"data-publish":`ready`,children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`publishReady`)}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-preview`,children:[(0,f.jsxs)(`p`,{children:[(0,f.jsx)(`span`,{children:e(`publishAccount`)}),` `,(0,f.jsx)(`strong`,{"data-publish-account":``,children:i.account??``})]}),(0,f.jsx)(`p`,{children:(0,f.jsx)(`strong`,{"data-publish-title":``,children:n})}),(0,f.jsx)(`p`,{"data-publish-body":``,children:bf(t)})]}),(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`confirm-submit`,disabled:r,onClick:i.onSubmit,children:e(`confirmSubmit`)}),r?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`deliverNeedsClean`)}):null,i.notice===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:i.notice})})]}):(0,f.jsxs)(`div`,{"data-publish":`fill`,children:[(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`deliver`,disabled:r,onClick:i.onFill,children:e(`deliver`)}),r?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`deliverNeedsClean`)}):null,i.notice===void 0?null:(0,f.jsx)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:(0,f.jsx)(`span`,{children:i.notice})})]})}function Sf({t:e,work:t,arranged:n,selectedId:r,pending:i,onChoose:a,onAccept:o,onReject:s,readonlyBlocks:c}){if(c!==void 0){let n=Hd(t.channel,c.map(e=>({...e}))),r=[n.title,n.digest,n.source,...n.body,n.tags].filter(e=>e!==void 0);return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-note`,"data-layout":t.channel,"data-note":`readonly`,children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-readonly-note":``,children:e(`versionReadonly`)}),r.length===0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`noBlocks`)}):null,r.map(e=>(0,f.jsx)(`div`,{className:`dsh-matrix-studio-block-wrap`,"data-kind":e.kind,"data-readonly":`true`,children:(0,f.jsx)(`div`,{className:`dsh-matrix-studio-block`,"data-block-id":e.id,"data-kind":e.kind,"data-revision":e.revision,children:e.text})},e.id))]})}let l=[n.cover,n.title,n.digest,n.source,...n.paragraphs,n.tags].filter(e=>e!==void 0);return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-note`,"data-layout":t.channel,children:[n.cover===void 0?null:(0,f.jsx)(`div`,{className:`dsh-matrix-studio-cover`,"data-kind":`cover`,children:(0,f.jsx)(Cf,{t:e,block:n.cover,selected:r===n.cover.id,pending:i,onChoose:a,onAccept:o,onReject:s})}),l.filter(e=>e.kind!==`cover`).map(t=>(0,f.jsx)(Cf,{t:e,block:t,selected:r===t.id,pending:i,onChoose:a,onAccept:o,onReject:s},t.id)),l.length===0?t.channel===`wx`?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-sheet-empty`,"data-empty":`blocks`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-sheet-empty-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`file`,size:20})}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-sheet-empty-title`,children:e(`sheetEmptyTitle`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`sheetEmptyHint`)})]}):(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`noBlocks`)}):null]})}function Cf({t:e,block:t,selected:n,pending:r,onChoose:i,onAccept:a,onReject:o}){let s=r.find(e=>e.blockId===t.id),c=s!==void 0&&s.baseRevision!==t.revision;return(0,f.jsxs)(t.kind===`title`?`h3`:`div`,{className:`dsh-matrix-studio-block-wrap`,"data-kind":t.kind,children:[(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-block`,"data-block-id":t.id,"data-kind":t.kind,"data-revision":t.revision,"aria-pressed":n,"aria-label":t.text.length>0?void 0:e(`emptyCover`),onClick:()=>{i(t.id)},children:t.text}),s===void 0?null:(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-suggest`,"data-suggest":t.id,"data-state":c?`stale`:`pending`,children:[(0,f.jsx)(`p`,{children:s.replacement}),c?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`stalePatch`)}):null,(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-actions`,children:[(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`accept`,"data-block-id":t.id,onClick:()=>{a(s)},children:e(`acceptPatch`)}),(0,f.jsx)(`button`,{type:`button`,"data-action":`reject`,"data-block-id":t.id,onClick:()=>{o(s)},children:e(`rejectPatch`)})]})]})]})}function wf(e){return!Number.isFinite(e)||e<720?`stack`:`split`}let Tf=`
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
.dsh-matrix-studio button:not(.ms-doc-chat-native *) {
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
.dsh-matrix-studio button:not(.ms-doc-chat-native *):hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *):focus-visible,
.dsh-matrix-studio input:not(.ms-doc-chat-native *):focus-visible,
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus-visible {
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
  color: var(--dsw-alias-state-error-primary);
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
.dsh-matrix-studio-head-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.dsh-matrix-studio button.dsh-matrix-studio-head-open {
  border-radius: 999px;
  white-space: nowrap;
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio button.dsh-matrix-studio-head-new {
  margin-left: 0;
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
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent);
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
.dsh-matrix-studio input:not(.ms-doc-chat-native *) {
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
.dsh-matrix-studio input:not(.ms-doc-chat-native *)::placeholder {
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
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *) {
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
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *)::placeholder {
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
.dsh-matrix-studio button:not(.ms-doc-chat-native *):disabled {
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
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-kind="stage"] .dsh-matrix-studio-caret-space,
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-kind="page"] .dsh-matrix-studio-caret-space {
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
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *) {
  border: 1px solid var(--ms-line-strong);
  border-radius: 10px;
  background: var(--ms-field);
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus,
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus-visible {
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
/* A page drawn directly under 工作台 keeps the page highlight, not the channel one. */
.dsh-matrix-studio-node[data-level="2"][data-page-tab][aria-current="true"] {
  color: var(--dsw-alias-label-primary);
  background: linear-gradient(90deg, var(--ms-brand-wash-2), var(--ms-brand-wash));
  box-shadow: inset 2.5px 0 0 var(--ms-brand);
  font-weight: 520;
}
.dsh-matrix-studio-node[data-level="2"][data-page-tab][aria-current="true"]:hover {
  background: linear-gradient(90deg, var(--ms-brand-wash-2), var(--ms-brand-wash));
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
.dsh-matrix-studio button:not(.ms-doc-chat-native *) {
  border-radius: 10px;
  font-weight: 550;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease,
    box-shadow 160ms ease, transform 140ms ease;
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *):hover {
  background: var(--ms-panel-2);
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *):active:not(:disabled) {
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
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *) {
  min-height: 4.2rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--ms-line);
  border-radius: 12px;
  background: var(--ms-field);
  line-height: 1.6;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):hover {
  border-color: var(--ms-line-strong);
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus,
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus-visible {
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
.dsh-matrix-studio input:not(.ms-doc-chat-native *),
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *),
.dsh-matrix-studio select:not(.ms-doc-chat-native *) {
  font-family: inherit;
}
.dsh-matrix-studio input:not(.ms-doc-chat-native *)::placeholder,
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *)::placeholder {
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
`,Ef=!1;function Df(){if(Ef||typeof document>`u`)return;let e=document.querySelector(`style[data-dsh-matrix-studio]`);if(e!==null){e.textContent!==Tf&&(e.textContent=Tf),Ef=!0;return}let t=document.createElement(`style`);t.dataset.matrixStudio=``,t.textContent=Tf,document.head.appendChild(t),Ef=!0}let Of=`dsh-matrix-studio:wx-config`,kf=new Set([`ok`,`unconfigured`]);function Af(e){let t=e.reason!==void 0&&kf.has(e.reason)?e.reason:void 0;return{status:e.status,...e.loggedIn===void 0?{}:{loggedIn:e.loggedIn},...t===void 0?{}:{reason:t},...e.appIdMask===void 0?{}:{appIdMask:e.appIdMask},...e.secretMask===void 0?{}:{secretMask:e.secretMask},...e.draftAuthor===void 0?{}:{draftAuthor:e.draftAuthor},...e.draftSourceUrl===void 0?{}:{draftSourceUrl:e.draftSourceUrl},...e.openComment===void 0?{}:{openComment:e.openComment},...e.fansOnlyComment===void 0?{}:{fansOnlyComment:e.fansOnlyComment},...e.mpAppIdMask===void 0?{}:{mpAppIdMask:e.mpAppIdMask},...e.mpSecretMask===void 0?{}:{mpSecretMask:e.mpSecretMask}}}function jf(){try{let e=pu().getItem(Of);if(e===null||e.length===0)return;let t=Nf(JSON.parse(e));return t===void 0?void 0:Af(t)}catch{return}}function Mf(e){if(e.status===`unavailable`)return;let t=Af(e),n={version:1,status:t.status,...t.loggedIn===void 0?{}:{loggedIn:t.loggedIn},...Ff(t.reason)===void 0?{}:{reason:Ff(t.reason)},...Ff(t.appIdMask)===void 0?{}:{appIdMask:Ff(t.appIdMask)},...Ff(t.secretMask)===void 0?{}:{secretMask:Ff(t.secretMask)},...Ff(t.draftAuthor,16)===void 0?{}:{draftAuthor:Ff(t.draftAuthor,16)},...Ff(t.draftSourceUrl,200)===void 0?{}:{draftSourceUrl:Ff(t.draftSourceUrl,200)},...t.openComment===void 0?{}:{openComment:t.openComment===!0},...t.fansOnlyComment===void 0?{}:{fansOnlyComment:t.fansOnlyComment===!0},...Ff(t.mpAppIdMask)===void 0?{}:{mpAppIdMask:Ff(t.mpAppIdMask)},...Ff(t.mpSecretMask)===void 0?{}:{mpSecretMask:Ff(t.mpSecretMask)}};try{pu().setItem(Of,JSON.stringify(n))}catch{}}function Nf(e){if(!If(e)||e.version!==1||typeof e.status!=`string`||e.status.length===0)return;let t={status:e.status};return typeof e.loggedIn==`boolean`&&(t.loggedIn=e.loggedIn),Pf(t,`reason`,e.reason),Pf(t,`detail`,e.detail,80),Pf(t,`appIdMask`,e.appIdMask),Pf(t,`secretMask`,e.secretMask),Pf(t,`draftAuthor`,e.draftAuthor,16),Pf(t,`draftSourceUrl`,e.draftSourceUrl,200),typeof e.openComment==`boolean`&&(t.openComment=e.openComment),typeof e.fansOnlyComment==`boolean`&&(t.fansOnlyComment=e.fansOnlyComment),Pf(t,`mpAppIdMask`,e.mpAppIdMask),Pf(t,`mpSecretMask`,e.mpSecretMask),Pf(t,`mpReason`,e.mpReason),t}function Pf(e,t,n,r=200){let i=Ff(n,r);i!==void 0&&(e[t]=i)}function Ff(e,t=200){if(typeof e!=`string`)return;let n=e.trim();if(!(n.length===0||n.length>t))return n}function If(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}let Lf={media:`domainMedia`,commerce:`domainCommerce`,office:`domainOffice`,stock:`domainStock`},Rf={xhs:`channelXhs`,wx:`channelWx`,doc:`channelDoc`},zf={config:`pageConfig`,create:`pageCreate`,sources:`pageSources`,board:`pageBoard`},Bf={media:`media`,commerce:`commerce`,office:`office`,stock:`stock`},Vf={xhs:`xhs`,wx:`wx`,doc:`file`},Hf={config:`config`,create:`create`,sources:`plug`,board:`board`},Uf={创作中:`statusDrafting`,待确认:`statusPending`,已交付:`statusDelivered`,待复核:`statusReview`},Wf=[`创作中`,`待确认`,`已交付`,`待复核`];function Gf(e){return F.find(t=>t.id===e)}function Kf(e){return F.find(t=>t.channels.includes(e))?.id}function qf(e){return e.id===`office`}function Jf(e,t){return e.includes(t)?e.filter(e=>e!==t):[...e,t]}function Yf(e,t){return e.includes(t)?e:[...e,t]}function Xf(e){let{t,listWorks:n,createWork:r,createSession:i,ensureSession:a,addEvidence:o,saveBrief:s,adoptVersion:c,listVersions:l,getVersion:u,copyWork:p,cachedToolStatus:m,restoreVersion:h,addMaterial:g,removeMaterial:_,listMaterials:v,resolveLink:y,toolStatus:b,renameWork:x,deleteWork:S,acceptPatch:C,completeTurn:w,callAdapter:T,renderSlot:E,entries:ee}=e,D=(0,d.useRef)(e);return D.current=e,(0,f.jsx)(Zf,{t,api:(0,d.useMemo)(()=>({...e,get mirror(){return D.current.mirror},get openPlugins(){return D.current.openPlugins}}),[e.rebindDocSession,e.listDocFormats,e.createDocWork,e.fetchDocHtml,e.importDocWork,e.importMarkdownWork,e.readDoc,e.saveDocBlocks,e.saveDocStructure,e.prepareDocTurn,e.cancelDocTurn,e.importDocImage,e.getDocAsset,e.getDocThumbnail,e.prepareDocImages,e.applyDocPatch,e.adoptDoc,e.listDocVersions,e.getDocVersion,e.restoreDocVersion,e.exportDoc,n,r,i,a,o,s,c,l,u,p,m,h,g,_,v,y,b,x,S,C,w,T]),host:`main`,...ee===void 0?{}:{entries:ee},...E===void 0?{}:{renderChat:e=>E(`dsh-matrix-studio.doc-chat`,e)}})}function Zf({t:e,api:t,host:n,width:r,entries:i,renderChat:a}){Df();let o=i??Ql,s=(0,d.useRef)(null),c=(0,d.useRef)(),l=vp(s,r),u=wf(r??l),p=n===`main`?`dsh-matrix-studio dsh-matrix-studio-main`:`dsh-matrix-studio`,[m]=(0,d.useState)(()=>lu(o)),[h,g]=(0,d.useState)(m.space),[_,v]=(0,d.useState)(m.openDomains),[y,b]=(0,d.useState)(m.openChannels),[x,S]=(0,d.useState)(m.lastPage),[C,w]=(0,d.useState)(m.canvasOpen),[T,E]=(0,d.useState)(m.statusFilter),[ee,D]=(0,d.useState)([]),[O,k]=(0,d.useState)([]),[A,te]=(0,d.useState)(!0),[ne,re]=(0,d.useState)(!1),[j,M]=(0,d.useState)(0),[ie,N]=(0,d.useState)(!1),[P,ae]=(0,d.useState)(!1),[oe,se]=(0,d.useState)(),[ce,le]=(0,d.useState)(m.selectedId),[ue,F]=(0,d.useState)(void 0),[de,I]=(0,d.useState)(void 0),[fe,pe]=(0,d.useState)(``),[me,L]=(0,d.useState)(void 0),[he,R]=(0,d.useState)(m.wxAccountId),[ge,_e]=(0,d.useState)(void 0),[ve,ye]=(0,d.useState)(!1),[be,xe]=(0,d.useState)(!1),[Se,Ce]=(0,d.useState)([]),[we,Te]=(0,d.useState)(!1),[Ee,De]=(0,d.useState)(void 0),[Oe,ke]=(0,d.useState)(void 0),[Ae,je]=(0,d.useState)(!1),[Me,Pe]=(0,d.useState)([]),[Fe,Ie]=(0,d.useState)(void 0),Le=(0,d.useRef)(!1),[Re,ze]=(0,d.useState)(!1),Be=(0,d.useRef)(void 0),Ve=eu($l,o).map(Gf).filter(e=>e!==void 0),He=Ve.find(e=>e.id===h.domain),z=h.channel,Ue=z===void 0?void 0:h.page,We=ge!==void 0,Ge=z===void 0?[]:ee.filter(e=>e.channel===z?z===`wx`&&We&&he!==void 0?e.accountId===he:!0:!1),Ke=Ge.find(e=>e.id===ce),qe=T===void 0?Ge:Ge.filter(e=>e.status===T),Je=C&&Ue===`create`&&Ke===void 0&&ce!==void 0&&A,Ye=C&&Ue===`create`&&Ke!==void 0,Xe=Ye&&Ke!==void 0&&Ke.channel!==`doc`&&Ke.sessionId===void 0?Ke.id:void 0;(0,d.useEffect)(()=>{if(Xe===void 0)return;let n=!1;return(async()=>{let r=t.createSession===void 0?void 0:await t.createSession().catch(()=>void 0);if(!n)try{let e=await t.ensureSession(Xe,r);if(n||e.sessionId===void 0)return;let i=e.sessionId;D(t=>t.map(t=>t.id===e.id&&t.sessionId===void 0?{...t,sessionId:i}:t))}catch{n||F(e(`sessionMissing`))}})(),()=>{n=!0}},[t,Xe,e]),(0,d.useEffect)(()=>{let n=!1;return t.listWorks().then(e=>{n||(re(!1),D(e.works),k(e.errors),te(!1))},()=>{n||(re(!0),te(!1),F(e(`noProfile`)))}),()=>{n=!0}},[t,e,j]),(0,d.useEffect)(()=>{fu({space:h,openDomains:_,openChannels:y,lastPage:x,canvasOpen:C,...ce===void 0?{}:{selectedId:ce},...T===void 0?{}:{statusFilter:T},...he===void 0?{}:{wxAccountId:he}})},[h,_,y,x,C,ce,T,he]);function B(e){let n=e??``,r=Be.current;if(r!==void 0&&r.key===n)return r.pending;let i=t.callAdapter(`wx`,`loginStatus`,n.length>0?JSON.stringify({accountId:e}):``);return Be.current={key:n,pending:i},i.catch(()=>{Be.current?.pending===i&&(Be.current=void 0)}),i}if((0,d.useEffect)(()=>{if(z!==`wx`)return;let e=!1;return B(he).then(t=>{if(e||t.accounts===void 0)return;_e(t.accounts);let n=t.accountId!==void 0&&t.accounts.some(e=>e.id===t.accountId)?t.accountId:t.accounts[0]?.id;R(e=>e!==void 0&&t.accounts?.some(t=>t.id===e)?e:n)},()=>void 0),()=>{e=!0}},[t,z,he]),(0,d.useEffect)(()=>{A||ce===void 0||ee.some(e=>e.id===ce)||(le(void 0),w(!1))},[A,ee,ce]),Ve.length===0)return(0,f.jsx)(`div`,{ref:s,className:p,"data-studio":`shell`,"data-layout":u,"data-session":`none`,children:(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-shell`,children:[(0,f.jsx)(ep,{t:e,space:h,openDomains:_,openChannels:y,domainsInOrder:Ve,onDomain:()=>void 0,onToggleDomain:()=>void 0,onChannel:()=>void 0,onToggleChannel:()=>void 0,onStage:()=>void 0,onPage:()=>void 0}),(0,f.jsx)(`div`,{className:`dsh-matrix-studio-desk`})]})});if(He===void 0)return null;let Ze=He;function Qe(e){if(e.accounts===void 0)return;let t=e.accounts;_e(t),R(n=>{if(t.length!==0)return e.accountId!==void 0&&t.some(t=>t.id===e.accountId)?e.accountId:n!==void 0&&t.some(e=>e.id===n)?n:t[0]?.id})}function $e(e){ye(!1),R(e);let t=ee.find(e=>e.id===ce);t!==void 0&&t.accountId!==void 0&&t.accountId!==e&&w(!1)}async function et(){if(!(!Ze.enabled||z===void 0||Le.current)){if(z===`doc`){F(void 0),N(!0);return}Le.current=!0,ze(!0),F(void 0);try{let e=he;if(z===`wx`){let t=ge,n=e!==void 0&&t?.some(t=>t.id===e)===!0;if(!We||!n){let n=await B(e);n.accounts!==void 0&&(t=n.accounts,Qe(n),e=n.accountId!==void 0&&t.some(e=>e.id===n.accountId)?n.accountId:t.some(e=>e.id===he)?he:t[0]?.id)}if(t!==void 0&&t.length===0){xe(!0);return}}let n=t.createSession===void 0?void 0:await t.createSession().catch(()=>void 0),r=await t.createWork(z,z===`wx`?e:void 0,n);D(e=>[...e,r]),le(r.id),I(void 0),L(void 0),w(!0)}catch{F(e(`createFailed`))}finally{Le.current=!1,ze(!1)}}}function tt(e){if(e===z&&y.includes(e)){b(t=>Jf(t,e));return}let t=Kf(e);g(n=>({domain:t??n.domain,channel:e,page:x[e]??`create`})),b(t=>Yf(t,e)),e!==z&&F(void 0),I(void 0),L(void 0),E(void 0),ee.find(e=>e.id===ce)?.channel!==e&&(le(void 0),w(!1))}function nt(e){v(t=>Jf(t,e))}function rt(e){b(t=>Jf(t,e))}function it(e,t){if(e!==void 0&&(e.channels.length>0||e.stages.length>0)){nt(t);return}g({domain:t}),I(void 0),L(void 0),w(!1)}function at(e,t){g({domain:e,stage:t}),I(void 0),L(void 0),w(!1)}function ot(e,t){e!==z&&(E(void 0),le(void 0),w(!1),F(void 0));let n=Kf(e);g(r=>({domain:n??r.domain,channel:e,page:t})),S(n=>({...n,[e]:t})),I(void 0),L(void 0)}function st(e){de!==void 0&&de!==e&&I(void 0),me!==void 0&&me!==e&&L(void 0),le(e)}function ct(e){se(void 0),st(e),w(!0)}function lt(){Ke?.channel===`doc`&&t.listDocVersions(Ke.id).then(([e])=>{e&&D(t=>t.map(t=>t.id===Ke.id&&(!t.updatedAt||t.updatedAt<e.updatedAt)?{...t,updatedAt:e.updatedAt}:t))},()=>{}),se(void 0),w(!1)}function ut(e){E(t=>t===e?void 0:e)}function dt(e){F(void 0),L(void 0),le(e.id),de!==e.id&&(pe(e.title),I(e.id))}function ft(){I(void 0),pe(``)}async function pt(){if(!(de===void 0||Le.current)){Le.current=!0,F(void 0);try{let n=z===`doc`?fe.trim()||e(`docUntitled`):fe,r=await t.renameWork(de,n);D(e=>e.map(e=>e.id===r.id?r:e)),I(void 0),pe(``)}catch{F(e(`renameFailed`))}finally{Le.current=!1}}}function mt(e){F(void 0),I(void 0),le(e.id),L(e.id)}function ht(){L(void 0)}async function gt(n){if(!Le.current){Le.current=!0,F(void 0);try{await t.deleteWork(n),D(e=>e.filter(e=>e.id!==n)),le(e=>e===n?void 0:e),L(void 0),I(e=>e===n?void 0:e)}catch{F(e(`deleteFailed`))}finally{Le.current=!1}}}function V(e){D(t=>t.map(t=>t.id===e.id?e:t))}async function _t(n){Te(!0),De(void 0);try{Ce(await t.listVersions(n))}catch{Ce([]),De(e(`versionListFailed`))}finally{Te(!1)}}async function vt(n,r){F(void 0);try{V((await t.adoptVersion(n,r)).work),await _t(n)}catch{F(e(`adoptFailed`))}}async function yt(n,r){F(void 0);try{V((await t.restoreVersion(n,r)).work),await _t(n)}catch{F(e(`versionRestoreFailed`))}}async function bt(n,r){try{return await t.getVersion(n,r)}catch{F(e(`versionListFailed`));return}}let xt=(0,d.useRef)(!1);(0,d.useEffect)(()=>{if(Ue!==`sources`||xt.current||t.cachedToolStatus===void 0)return;xt.current=!0;let e=!1;return t.cachedToolStatus().then(t=>{!e&&t!==void 0&&Ie(t)}).catch(()=>void 0),()=>{e=!0}},[Ue,t]);async function St(n){F(void 0);try{let e=t.createSession===void 0?void 0:await t.createSession().catch(()=>void 0),r=await t.copyWork(n,e);D(e=>[r,...e]),le(r.id),w(!0)}catch{F(e(`copyFailed`))}}async function Ct(n){F(void 0);try{let e=t.createSession===void 0?void 0:await t.createSession().catch(()=>void 0);V(await t.ensureSession(n,e))}catch{F(e(`turnFailed`))}}async function wt(n,r){ke(void 0),je(!0);try{let i=await t.addMaterial(n,r);if(!i.ok){ke(pp(e,i.failure));return}i.updated===!0&&ke(e(`mirrorSourceUpdated`));let a=(await t.listWorks()).works.find(e=>e.id===n);a!==void 0&&V(a),await Et(n)}catch{ke(e(`materialAddFailed`))}finally{je(!1)}}async function Tt(n,r){ke(void 0);try{V(await t.removeMaterial(n,r)),await Et(n)}catch{ke(e(`materialRemoveFailed`))}}async function Et(e){try{let n=[...await t.listMaterials(e)].reverse();Pe(Ne(n.map(e=>({id:e.id,title:e.title,markdown:e.markdown,outline:e.outline,kind:e.kind}))).excerpts)}catch{Pe([])}}async function Dt(e,n){let r=await t.acceptPatch(e,n);return r.status===`accepted`&&D(e=>e.map(e=>e.id===r.work.id?r.work:e)),r}let Ot={editingId:de,draftTitle:fe,confirmId:me,onDraftTitle:pe,onEdit:dt,onSaveTitle:()=>{pt()},onCancelEdit:ft,onAskDelete:mt,onConfirmDelete:e=>{gt(e)},onCancelDelete:ht};function kt(e){let t=c.current;t?t().then(n=>{n&&t===c.current&&e()}):e()}let At=Qf(e,h,Ze);return(0,f.jsx)(`div`,{ref:s,className:p,"data-studio":`shell`,"data-layout":u,"data-domain":Ze.id,"data-space-channel":z??`none`,"data-space-page":Ue??`none`,"data-session":`none`,children:(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-shell`,children:[(0,f.jsx)(ep,{t:e,space:h,openDomains:_,openChannels:y,domainsInOrder:Ve,onDomain:(e,t)=>kt(()=>it(e,t)),onToggleDomain:nt,onChannel:e=>kt(()=>tt(e)),onToggleChannel:rt,onStage:(e,t)=>kt(()=>at(e,t)),onPage:(e,t)=>kt(()=>ot(e,t))}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-desk`,children:[z===`doc`&&Ye?null:(0,f.jsx)(np,{t:e,path:At,page:Ue,canvas:Ye||Je,enabled:Ze.enabled&&z!==void 0&&!(z===`doc`&&(A||ne)),onBack:lt,onCreate:()=>{et()},createLabel:z===`doc`?e(`docNew`):z===`wx`&&We&&ge.length===0?e(`addAccount`):void 0,onOpen:z===`doc`?()=>{F(void 0),ae(!0)}:void 0,openLabel:z===`doc`?e(`docOpen`):void 0,createBusy:Re,accounts:z===`wx`?ge:void 0,accountId:he,menuOpen:ve,onToggleMenu:()=>{ye(e=>!e)},onAccount:$e,onAddAccount:()=>{ye(!1),xe(!0)},offerAdd:z===`wx`&&We&&ge.length===0&&(Ue!==`create`||Ye||Je)}),z===`doc`&&ie?(0,f.jsx)(hd,{t:e,api:t,works:Ge,onCancel:()=>N(!1),onCreated:e=>{N(!1),D(t=>[e,...t.filter(t=>t.id!==e.id)]),ct(e.id),se(e.id)}}):null,z===`doc`&&P?(0,f.jsx)(Sd,{t:e,api:t,works:Ge,onCancel:()=>ae(!1),onOpened:e=>{ae(!1),D(t=>[e,...t.filter(t=>t.id!==e.id)]),ct(e.id),se(e.id)}}):null,be?(0,f.jsx)(ip,{t:e,api:t,onClose:()=>{xe(!1)},onCreated:e=>{xe(!1),$e(e)}}):null,Je?(0,f.jsx)(`section`,{className:`dsh-matrix-studio-page`,"data-page":`create`,"data-restoring":`canvas`,children:(0,f.jsx)(`p`,{className:`dsh-matrix-studio-muted`,children:e(`loading`)})}):z===`doc`?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(Cd,{t:e,works:Ge,controls:Ot,canvas:Ye,selectedId:ce,loading:A,failed:ne||O.length>0,notice:ne?void 0:ue,onReload:()=>{F(void 0),te(!0),M(e=>e+1)},onOpen:ct,onCopy:St,statusSource:t.sessionStatus,mirror:t.mirror}),Ye&&Ke?(0,f.jsx)(Yu,{api:t,work:Ke,zh:e(`channelDoc`)===`写文档`,...a===void 0?{}:{renderChat:a},onBack:lt,beforeLeave:c,autoFocus:Ke.id===oe,onWork:V},Ke.id):null]}):Ze.enabled?(0,f.jsx)(ap,{t:e,api:t,channel:z,page:Ue,canvas:Ye,listed:qe,counts:$f(Ge),statusFilter:T,selected:Ke,selectedId:ce,loading:A,errors:O,notice:ue,onPage:e=>{z!==void 0&&ot(z,e)},onOpen:ct,onStatus:ut,onAccept:Dt,onReplace:V,controls:Ot,account:z===`wx`?ge?.find(e=>e.id===he):void 0,accounts:z===`wx`?ge:void 0,onRoster:Qe,wxAccountId:z===`wx`?he:void 0,rosterReady:z===`wx`&&We,onAddAccount:()=>{ye(!1),xe(!0)},emptyAccount:z===`wx`&&We?ge.length===0?`roster`:`account`:void 0,onSaveBrief:async(e,n)=>{V(await t.saveBrief(e,n))},onAdoptVersion:vt,onRestoreVersion:yt,versions:Se,versionsLoading:we,versionsError:Ee,onLoadVersions:e=>{_t(e)},onAddMaterial:wt,onRemoveMaterial:Tt,onLoadMaterials:e=>{Et(e)},materials:Me,materialError:Oe,addingMaterial:Ae,onReadVersion:bt,onCopyWork:St,onRebuildSession:Ct,toolCache:Fe}):(0,f.jsx)(`section`,{className:`dsh-matrix-studio-soon`,"data-domain-state":`soon`,children:(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-soon-hero`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-soon-mark`,"data-tone":Ze.id,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:Bf[Ze.id],size:22})}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-soon-title`,children:e(`comingSoon`)})]})})]})]})})}function Qf(e,t,n){let r=[e(Lf[n.id])];return t.channel!==void 0&&!qf(n)&&r.push(e(Rf[t.channel])),t.stage!==void 0&&r.push(e(t.stage)),t.page!==void 0&&r.push(e(zf[t.page])),r}function $f(e){let t={创作中:0,待确认:0,已交付:0,待复核:0};for(let n of e)t[n.status]+=1;return t}function ep({t:e,space:t,openDomains:n,openChannels:r,domainsInOrder:i,onDomain:a,onToggleDomain:o,onChannel:s,onToggleChannel:c,onStage:l,onPage:u}){return(0,f.jsxs)(`nav`,{className:`dsh-matrix-studio-catalog`,"aria-label":e(`catalog`),"data-catalog":`tree`,children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-brand`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-logo`,"aria-hidden":`true`,children:(0,f.jsx)(b,{size:15})}),e(`panel`)]}),(0,f.jsx)(`ul`,{className:`dsh-matrix-studio-tree`,role:`tree`,"aria-label":e(`catalog`),children:i.map(i=>{let d=n.includes(i.id),p=t.domain===i.id&&t.channel===void 0&&t.stage===void 0,m=i.channels.length>0||i.stages.length>0;return(0,f.jsxs)(`li`,{role:`treeitem`,"aria-expanded":m?d:void 0,"data-node":i.id,"data-enabled":i.enabled?`true`:`false`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-row`,"data-level":`1`,children:[m?(0,f.jsx)(tp,{open:d,label:`${e(d?`collapse`:`expand`)}${e(Lf[i.id])}`,onToggle:()=>{o(i.id)},dataToggle:i.id}):(0,f.jsx)(`span`,{className:`dsh-matrix-studio-caret-space`,"aria-hidden":`true`}),(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-node`,"data-level":`1`,"data-domain-node":i.id,"data-enabled":i.enabled?`true`:`false`,"aria-current":p?`true`:void 0,onClick:()=>{a(i,i.id)},children:[(0,f.jsx)(sd,{name:Bf[i.id]}),e(Lf[i.id])]})]}),d?(0,f.jsx)(`ul`,{role:`group`,children:i.enabled?qf(i)?i.channels.flatMap(n=>ue(n).map(r=>(0,f.jsx)(`li`,{role:`treeitem`,"data-node":n,children:(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-row`,"data-level":`2`,"data-kind":`page`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-caret-space`,"aria-hidden":`true`}),(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-node dsh-matrix-studio-leaf`,"data-level":`2`,"data-channel":n,"data-page-tab":r,"aria-current":t.channel===n&&t.page===r?`true`:void 0,onClick:()=>{u(n,r)},children:[(0,f.jsx)(sd,{name:Hf[r]}),e(zf[r])]})]})},`${n}:${r}`))):i.channels.map(n=>{let i=r.includes(n),a=t.channel===n&&t.page!==void 0;return(0,f.jsxs)(`li`,{role:`treeitem`,"aria-expanded":i,"data-node":n,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-row`,"data-level":`2`,children:[(0,f.jsx)(tp,{open:i,label:`${e(i?`collapse`:`expand`)}${e(Rf[n])}`,onToggle:()=>{c(n)},dataToggle:n}),(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-node`,"data-level":`2`,"data-channel":n,"aria-current":a?`true`:void 0,onClick:()=>{s(n)},children:[(0,f.jsx)(sd,{name:Vf[n]}),e(Rf[n])]})]}),i?(0,f.jsx)(`ul`,{role:`group`,children:ue(n).map(r=>(0,f.jsx)(`li`,{role:`treeitem`,"data-node":r,children:(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-row`,"data-level":`3`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-caret-space`,"aria-hidden":`true`}),(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-node dsh-matrix-studio-leaf`,"data-level":`3`,"data-page-tab":r,"aria-current":t.channel===n&&t.page===r?`true`:void 0,onClick:()=>{u(n,r)},children:[(0,f.jsx)(sd,{name:Hf[r]}),e(zf[r])]})]})},r))}):null]},n)}):i.stages.map(n=>(0,f.jsx)(`li`,{role:`treeitem`,"data-node":n,children:(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-row`,"data-level":`2`,"data-kind":`stage`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-caret-space`,"aria-hidden":`true`}),(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-node dsh-matrix-studio-leaf`,"data-level":`2`,"data-stage":n,"data-enabled":`false`,"aria-current":t.domain===i.id&&t.stage===n?`true`:void 0,onClick:()=>{l(i.id,n)},children:e(n)})]})},n))}):null]},i.id)})})]})}function tp({open:e,label:t,onToggle:n,dataToggle:r}){return(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-caret`,"data-open":e?`true`:`false`,"data-toggle":r,"aria-expanded":e,"aria-label":t,onClick:n})}function np({t:e,path:t,page:n,canvas:r,enabled:i,onBack:a,onCreate:o,createLabel:s,createBusy:c,onOpen:l,openLabel:u,accounts:d,accountId:p,menuOpen:m,onToggleMenu:h,onAccount:g,onAddAccount:_,offerAdd:v}){let y=t[t.length-1]??``,b=t.slice(0,-1);return(0,f.jsxs)(`header`,{className:`dsh-matrix-studio-head`,"data-head":`workspace`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-heading`,children:[r?(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-back`,"data-action":`back-to-works`,onClick:a,children:[`← `,e(`backToWorks`)]}):null,(0,f.jsxs)(`p`,{className:`dsh-matrix-studio-path`,"data-path":t.join(` / `),children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-title`,children:y}),b.length>0?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-crumb`,children:b.flatMap((e,t)=>{let n=(0,f.jsx)(`span`,{className:t===b.length-1?`dsh-matrix-studio-crumb-here`:void 0,children:e},`${e}-${t}`);return t===0?[n]:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-slash`,"aria-hidden":`true`,children:`›`},`sep-${e}-${t}`),n]})}):null]})]}),d!==void 0&&d.length>0?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-account-bar`,children:[(0,f.jsx)(rp,{t:e,accounts:d,accountId:p,open:m,onToggle:h,onAccount:g}),(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-account-add`,"data-action":`add-account`,onClick:_,children:[(0,f.jsx)(sd,{name:`plus`,size:13}),e(`addAccount`)]})]}):null,v?(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`add-account`,onClick:_,children:e(`addAccount`)}):null,i&&n===`create`&&!r?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-head-actions`,children:[l!==void 0&&u!==void 0?(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-head-open`,"data-action":`open-work`,onClick:l,children:[(0,f.jsx)(sd,{name:`file`,size:14}),u]}):null,(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-primary dsh-matrix-studio-head-new`,"data-action":`new-work`,disabled:c===!0,"aria-busy":c===!0,onClick:o,children:[(0,f.jsx)(sd,{name:`plus`}),c===!0?e(`workCreating`):s??e(`newWork`)]})]}):null]})}function rp({t:e,accounts:t,accountId:n,open:r,onToggle:i,onAccount:a}){let o=t.find(e=>e.id===n)??t[0],s=[o?.label,o?.appIdMask].filter(Boolean).join(` `);return(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-accounts`,"data-account-switch":``,children:[(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-account-trigger`,"aria-expanded":r,"aria-haspopup":`menu`,"aria-label":s.length>0?`${e(`switchAccount`)}: ${s}`:e(`switchAccount`),"data-action":`account-menu`,onClick:i,children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-account-current`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-account-label`,children:o?.label}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-account-mask`,children:o?.appIdMask})]}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-account-cue`,children:[e(`switchAccount`),(0,f.jsx)(sd,{name:`chevron`,size:12})]})]}),r?(0,f.jsx)(`div`,{className:`dsh-matrix-studio-account-menu`,role:`menu`,children:t.map(e=>(0,f.jsxs)(`button`,{type:`button`,role:`menuitem`,"data-account-id":e.id,"aria-current":e.id===o?.id?`true`:void 0,onClick:()=>{a(e.id)},children:[e.label,` `,e.appIdMask]},e.id))}):null]})}function ip({t:e,api:t,onClose:n,onCreated:r}){let[i,a]=(0,d.useState)(``),[o,s]=(0,d.useState)(``),[c,l]=(0,d.useState)(``),[u,p]=(0,d.useState)(void 0),[m,h]=(0,d.useState)(!1);async function g(e){if(e.preventDefault(),!m){h(!0);try{let e=await t.callAdapter(`wx`,`startLogin`,JSON.stringify({op:`create`,label:i,appId:o,appSecret:c}));if(e.reason===`duplicate`||e.reason===`unconfigured`||e.accountId===void 0){p(e.reason??`unconfigured`);return}r(e.accountId)}finally{h(!1)}}}return(0,f.jsxs)(`form`,{className:`dsh-matrix-studio-dialog`,"data-dialog":`add-account`,onSubmit:e=>{g(e)},children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-dialog-title`,children:e(`addAccount`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`addAccountHint`)}),u===`duplicate`?(0,f.jsx)(`p`,{"data-probe":`duplicate`,children:e(`duplicateAppId`)}):null,u!==void 0&&u!==`duplicate`?(0,f.jsx)(`p`,{"data-probe":u,children:mp(e,{status:`denied`,reason:u})}):null,(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`accountName`)}),(0,f.jsx)(`input`,{"aria-label":e(`accountName`),autoComplete:`off`,value:i,onChange:e=>{a(e.target.value)}})]}),(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`appId`)}),(0,f.jsx)(`input`,{"aria-label":e(`appId`),autoComplete:`off`,spellCheck:!1,value:o,onChange:e=>{s(e.target.value)}})]}),(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`appSecret`)}),(0,f.jsx)(`input`,{"aria-label":e(`appSecret`),type:`password`,autoComplete:`off`,value:c,onChange:e=>{l(e.target.value)}})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-field-actions`,children:[(0,f.jsx)(`button`,{type:`button`,onClick:n,children:e(`cancelEdit`)}),(0,f.jsx)(`button`,{type:`submit`,className:`dsh-matrix-studio-primary`,disabled:m,children:e(`addAccount`)})]})]})}function ap(e){let{t,channel:n,page:r,canvas:i,selected:a,loading:o,errors:s,notice:c}=e;return n===void 0||r===void 0?null:r===`create`&&!i?(0,f.jsx)(op,{t,works:e.listed,counts:e.counts,statusFilter:e.statusFilter,selectedId:e.selectedId,loading:o,errors:s,notice:c,onOpen:e.onOpen,onStatus:e.onStatus,controls:e.controls,emptyAccount:e.emptyAccount}):(0,f.jsx)(sp,{t,api:e.api,channel:n,page:r,selected:a,controls:e.controls,onAccept:e.onAccept,onPage:e.onPage,onReplace:e.onReplace,wxAccount:e.account,accounts:e.accounts,onRoster:e.onRoster,wxAccountId:e.wxAccountId,rosterReady:e.rosterReady,onAddAccount:e.onAddAccount,onSaveBrief:e.onSaveBrief,onAdoptVersion:e.onAdoptVersion,onRestoreVersion:e.onRestoreVersion,versions:e.versions,versionsLoading:e.versionsLoading,versionsError:e.versionsError,onLoadVersions:e.onLoadVersions,onAddMaterial:e.onAddMaterial,onRemoveMaterial:e.onRemoveMaterial,onLoadMaterials:e.onLoadMaterials,materials:e.materials,materialError:e.materialError,addingMaterial:e.addingMaterial,onReadVersion:e.onReadVersion,onCopyWork:e.onCopyWork,onRebuildSession:e.onRebuildSession,toolCache:e.toolCache})}function op({t:e,works:t,counts:n,statusFilter:r,selectedId:i,loading:a,errors:o,notice:s,onOpen:c,onStatus:l,controls:u,emptyAccount:d}){let p=e(r===void 0?d===`roster`?`addAccountFirst`:d===`account`?`thisAccountEmpty`:`emptyWorks`:`emptyStatus`);return(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-page dsh-matrix-studio-board`,"data-page":`create`,"data-board":`works`,children:[(0,f.jsx)(`div`,{className:`dsh-matrix-studio-counts-cards`,role:`group`,"aria-label":e(`statusFilter`),children:Wf.map(t=>(0,f.jsxs)(`button`,{type:`button`,className:`dsh-matrix-studio-card`,"data-status-card":t,"aria-pressed":r===t,onClick:()=>{l(t)},children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-count`,children:n[t]}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-dot`,"aria-hidden":`true`,"data-status":t}),(0,f.jsx)(`span`,{children:e(Uf[t])})]},t))}),s===void 0?null:(0,f.jsx)(_p,{children:s}),o.map(t=>(0,f.jsx)(_p,{children:e(`corruptWork`,{id:t.id})},t.id)),a?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-muted`,children:e(`loading`)}):null,a?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-skeletons`,"aria-hidden":`true`,children:[(0,f.jsx)(`span`,{}),(0,f.jsx)(`span`,{}),(0,f.jsx)(`span`,{})]}):null,!a&&t.length===0?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-empty`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-empty-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`file`,size:20})}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-muted`,"data-empty":`works`,children:p}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(r===void 0?`emptyWorksHint`:`emptyStatusHint`)})]}):null,t.length>0?(0,f.jsxs)(`table`,{className:`dsh-matrix-studio-table`,children:[(0,f.jsx)(`thead`,{children:(0,f.jsxs)(`tr`,{children:[(0,f.jsx)(`th`,{scope:`col`,children:e(`workTitle`)}),(0,f.jsx)(`th`,{scope:`col`,children:e(`workStatus`)})]})}),(0,f.jsx)(`tbody`,{children:t.map(t=>(0,f.jsx)(cp,{t:e,work:t,selected:t.id===i,controls:u,onOpen:()=>{c(t.id)}},t.id))})]}):null]})}function sp({t:e,api:t,channel:n,page:r,selected:i,controls:a,onAccept:o,onPage:s,onReplace:c,wxAccount:l,accounts:u,onRoster:p,wxAccountId:m,rosterReady:h,onAddAccount:g,onSaveBrief:_,onAdoptVersion:v,onRestoreVersion:y,versions:b,versionsLoading:x,versionsError:S,onLoadVersions:C,onAddMaterial:w,onRemoveMaterial:T,onLoadMaterials:E,materials:ee,materialError:D,addingMaterial:O,onReadVersion:k,onCopyWork:A,onRebuildSession:te,toolCache:ne}){let[re,j]=(0,d.useState)(void 0),[M,ie]=(0,d.useState)(void 0),[N,P]=(0,d.useState)(void 0);(0,d.useEffect)(()=>{if(r!==`create`)return;let e=!1;j(void 0);let i=l===void 0?``:JSON.stringify({accountId:l.id});return t.callAdapter(n,`loginStatus`,i).then(t=>{e||j(t)}),()=>{e=!0}},[t,n,r,l]);function ae(e){j(e),p(e),e.loggedIn===!0&&P(void 0)}return r===`config`?(0,f.jsx)(up,{t:e,api:t,channel:n,onLogin:ae,activeAccountId:n===`wx`?m:l?.id,activeLabel:l?.label,workCount:l?.workCount,rosterReady:h,onAddAccount:g}):r===`sources`?(0,f.jsx)(Rd,{t:e,api:t,...ne===void 0?{}:{cached:ne}}):r===`board`?(0,f.jsx)(Ie,{t:e,api:t,accountId:l?.id,accountLabel:l?.label}):(0,f.jsx)(gp,{t:e,api:t,channel:n,selected:i,controls:a,login:re,publishNotice:M,publishFailure:N,onAccept:o,accountLabel:u?.find(e=>e.id===i?.accountId)?.label,onOpenConfig:()=>{s(`config`)},onDeliver:async r=>{if(i===void 0||n!==`xhs`)return;ie(void 0);let a=await t.callAdapter(`xhs`,`deliver`,JSON.stringify({workId:i.id,phase:r}));if(a.work!==void 0&&c(a.work),a.nickname!==void 0&&j(e=>({...e,status:`logged-in`,loggedIn:!0,nickname:a.nickname})),a.failure===`captcha`||a.failure===`logged-out`||a.failure===`not-installed`){P(a.failure);return}P(void 0),a.publish===`submitted_unconfirmed`&&ie(e(`reviewStopped`))},onWriteDraft:async(r,a,o,s)=>{if(i===void 0||n!==`wx`)return;ie(void 0);let l=await t.callAdapter(`wx`,`deliver`,JSON.stringify({workId:i.id,cover:r,author:s.author,openComment:s.openComment,fansOnlyComment:s.fansOnlyComment,...s.digest!==void 0&&s.digest.trim().length>0?{digest:s.digest.trim()}:{},...a.trim().length>0?{contentSourceUrl:a.trim()}:{},...o===void 0?{}:{confirmedVersion:o}}));if(l.work!==void 0&&c(l.work),l.work?.status===`已交付`||l.work?.status===`待复核`){C(i.id);return}ie(l.reason===`stale-version`?e(`draftStaleVersion`):mp(e,l))},onSaveBrief:async(e,n)=>{c(await t.saveBrief(e,n))},onReplace:c,onAdoptVersion:v,onRestoreVersion:y,versions:b,versionsLoading:x,versionsError:S,onLoadVersions:C,onAddMaterial:w,onRemoveMaterial:T,onLoadMaterials:E,materials:ee,materialError:D,addingMaterial:O,onReadVersion:k,onCopyWork:A,onRebuildSession:te})}function cp({t:e,work:t,selected:n,controls:r,onOpen:i}){let a=r.editingId===t.id,o=t.title.length>0?t.title:e(`untitled`);return a?(0,f.jsx)(`tr`,{className:`dsh-matrix-studio-rename-row`,"data-editing":t.id,children:(0,f.jsx)(`td`,{colSpan:2,children:(0,f.jsxs)(`form`,{className:`dsh-matrix-studio-rename`,onSubmit:e=>{e.preventDefault(),r.onSaveTitle()},children:[(0,f.jsx)(`input`,{"aria-label":e(`workTitle`),placeholder:e(`untitled`),maxLength:80,value:r.draftTitle,autoFocus:!0,onChange:e=>{r.onDraftTitle(e.target.value)},onKeyDown:e=>{e.key===`Escape`&&(e.preventDefault(),r.onCancelEdit())}}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-rename-actions`,children:[(0,f.jsx)(`button`,{type:`submit`,className:`dsh-matrix-studio-primary`,"data-action":`save-title`,children:e(`saveEdit`)}),(0,f.jsx)(`button`,{type:`button`,"data-action":`cancel-edit`,onClick:r.onCancelEdit,children:e(`cancelEdit`)})]})]})})}):(0,f.jsxs)(`tr`,{className:`dsh-matrix-studio-work-row`,"data-current":n?`true`:`false`,children:[(0,f.jsxs)(`td`,{children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-work-title`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-dot`,"aria-hidden":`true`,"data-status":t.status}),(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-work`,"data-work-id":t.id,"data-status":t.status,"aria-current":n?`true`:void 0,onClick:i,children:o})]}),(0,f.jsx)(lp,{t:e,work:t,controls:r})]}),(0,f.jsx)(`td`,{children:(0,f.jsx)(`span`,{className:`dsh-matrix-studio-status`,"data-status":t.status,children:e(Uf[t.status])})})]})}function lp({t:e,work:t,controls:n}){return n.confirmId===t.id?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-work-actions`,children:[(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-danger`,"data-action":`confirm-delete`,onClick:()=>{n.onConfirmDelete(t.id)},children:e(`confirmDelete`)}),(0,f.jsx)(`button`,{type:`button`,"data-action":`cancel-delete`,onClick:n.onCancelDelete,children:e(`cancelEdit`)})]}):(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-work-actions`,children:[(0,f.jsx)(`button`,{type:`button`,"data-action":`edit`,onClick:()=>{n.onEdit(t)},children:e(`editWork`)}),(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-danger`,"data-action":`delete`,onClick:()=>{n.onAskDelete(t)},children:e(`deleteWork`)})]})}function up({t:e,api:t,channel:n,onLogin:r,activeAccountId:i,activeLabel:a,workCount:o,rosterReady:s,onAddAccount:c}){let[l,u]=(0,d.useState)(void 0),[p,m]=(0,d.useState)(void 0),[h,g]=(0,d.useState)(void 0),[_,v]=(0,d.useState)(!1),[y,b]=(0,d.useState)(void 0),[x,S]=(0,d.useState)(!1),[C,w]=(0,d.useState)(!1),T=(0,d.useRef)(void 0),E=(0,d.useRef)(!1),ee=(0,d.useRef)(r);ee.current=r;function D(){T.current!==void 0&&clearInterval(T.current),T.current=void 0}if((0,d.useEffect)(()=>()=>{D(),E.current&&(E.current=!1,t.callAdapter(n,`startLogin`,`cancel`))},[t,n]),(0,d.useEffect)(()=>{if(n===`wx`)return;let e=!1;return g(void 0),v(!1),b(void 0),w(!1),D(),t.callAdapter(n,`installStatus`).then(t=>{e||u(t)}),t.callAdapter(n,`loginStatus`).then(t=>{e||(m(t),ee.current(t))}),()=>{e=!0}},[t,n]),n===`wx`)return(0,f.jsx)(dp,{t:e,api:t,onLogin:r,activeAccountId:i,activeLabel:a,workCount:o,rosterReady:s===!0,onAddAccount:c??(()=>void 0)});if(!(n===`xhs`&&l!==void 0&&p!==void 0&&l.status!==`unavailable`&&p.status!==`unavailable`))return(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-page dsh-matrix-studio-config`,"data-page":`config`,children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-lead`,children:e(`configLead`)}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-stats`,children:[(0,f.jsx)(hp,{t:e,glyph:`plug`,label:e(`install`),outcome:l}),(0,f.jsx)(hp,{t:e,glyph:`user`,label:e(`login`),outcome:p})]})]});let O=l?.installed===!0,k=p?.loggedIn===!0;async function A(){if(!x){S(!0),b(void 0);try{let r=await t.callAdapter(n,`install`);u(r),r.failure===`not-installed`&&b(e(`installNeedsRuntime`,{runtime:r.runtime??`xiaohongshu-skill`}))}finally{S(!1)}}}async function te(){if(!x){S(!0),v(!1),b(void 0),D();try{let i=await t.callAdapter(n,`startLogin`);if(i.qrImage!==void 0&&(g(i.qrImage),E.current=!0),i.loggedIn===!0){E.current=!1,m(i),r(i),g(void 0);return}if(i.status===`timeout`||i.failure!==void 0){v(i.status===`timeout`),i.failure===`not-installed`&&b(e(`installNeedsRuntime`,{runtime:i.runtime??`xiaohongshu-skill`})),i.failure===`captcha`&&b(e(`failureCaptcha`));return}let a=Date.now();w(!0),T.current=setInterval(()=>{(async()=>{if(Date.now()-a>=12e4){D(),w(!1),E.current=!1,g(void 0),v(!0),await t.callAdapter(n,`startLogin`,`cancel`);return}let i=await t.callAdapter(n,`loginStatus`);i.loggedIn===!0?(D(),w(!1),E.current=!1,g(void 0),v(!1),m(i),r(i)):i.failure===`captcha`&&(D(),w(!1),E.current=!1,g(void 0),b(e(`failureCaptcha`)),m(i),r(i))})()},2e3)}finally{S(!1)}}}async function ne(){D(),w(!1),E.current=!1,g(void 0);let e=await t.callAdapter(n,`logout`);m(e),r(e)}return(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-page dsh-matrix-studio-config`,"data-page":`config`,"data-installed":O?`true`:`false`,"data-logged-in":k?`true`:`false`,children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-lead`,children:e(`configLead`)}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-stats`,children:[(0,f.jsxs)(`article`,{className:`dsh-matrix-studio-stat`,"data-state":O?`installed`:`missing`,children:[(0,f.jsxs)(`header`,{children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-stat-icon`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`plug`})}),(0,f.jsx)(`span`,{children:e(`install`)})]}),(0,f.jsx)(`p`,{children:e(O?`installed`:`notInstalled`)})]}),(0,f.jsxs)(`article`,{className:`dsh-matrix-studio-stat`,"data-state":k?`logged-in`:`logged-out`,children:[(0,f.jsxs)(`header`,{children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-stat-icon`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`user`})}),(0,f.jsx)(`span`,{children:e(`login`)})]}),(0,f.jsx)(`p`,{children:e(k?`loggedIn`:`loggedOut`)}),k&&p?.nickname!==void 0?(0,f.jsxs)(`p`,{"data-nickname":p.nickname,children:[e(`nickname`),` `,p.nickname]}):null]})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-actions`,children:[O?null:(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`install`,disabled:x,onClick:()=>{A()},children:e(`installAction`)}),O&&!k?(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`login`,disabled:x||C,onClick:()=>{te()},children:e(_?`loginAgain`:`loginAction`)}):null,k?(0,f.jsx)(`button`,{type:`button`,"data-action":`logout`,onClick:()=>{ne()},children:e(`logoutAction`)}):null]}),h===void 0?null:(0,f.jsx)(`img`,{className:`dsh-matrix-studio-qr`,"data-qr":`shown`,alt:e(`qrAlt`),src:h}),_?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-login":`timeout`,children:e(`loginTimeout`)}):null,y===void 0?null:(0,f.jsx)(_p,{children:y})]})}function dp({t:e,api:t,onLogin:n,activeAccountId:r,activeLabel:i,workCount:a,rosterReady:o,onAddAccount:s}){let[c,l]=(0,d.useState)(``),[u,p]=(0,d.useState)(``),[m,h]=(0,d.useState)(i??``),[g,_]=(0,d.useState)(!1),[v,y]=(0,d.useState)(()=>jf()?.draftAuthor??``),[b,x]=(0,d.useState)(()=>jf()?.draftSourceUrl??``),[S,C]=(0,d.useState)(()=>jf()?.openComment===!0),[w,T]=(0,d.useState)(()=>jf()?.fansOnlyComment===!0),[E,ee]=(0,d.useState)(``),[D,O]=(0,d.useState)(``),[k,A]=(0,d.useState)(!1),[te,ne]=(0,d.useState)(!1),[re,j]=(0,d.useState)(!1),[M,ie]=(0,d.useState)(()=>jf()),[N,P]=(0,d.useState)(!1),[ae,oe]=(0,d.useState)(void 0),se=(0,d.useRef)(n),ce=(0,d.useRef)(0);se.current=n;function le(e){e.draftAuthor!==void 0&&y(e.draftAuthor),e.draftSourceUrl!==void 0&&x(e.draftSourceUrl),e.openComment!==void 0&&C(e.openComment),e.fansOnlyComment!==void 0&&T(e.fansOnlyComment)}function ue(e){e.status===`unavailable`&&jf()!==void 0||(ie(e),le(e),Mf(e),se.current(e))}(0,d.useEffect)(()=>{let e=jf();e!==void 0&&Mf(e);let n=++ce.current,i=!1,a=r===void 0?``:JSON.stringify({accountId:r});return t.callAdapter(`wx`,`loginStatus`,a).then(e=>{i||n!==ce.current||ue(e)},()=>void 0),()=>{i=!0}},[t,r]),(0,d.useEffect)(()=>{h(i??``)},[i]),(0,d.useEffect)(()=>{A(!1),ne(!1),l(``),p(``),_(!1),ie(e=>e?.reason===void 0?e:{...e,reason:void 0}),oe(void 0)},[r]);async function F(){if(!(r===void 0||t.verifyStyle===void 0)){P(!0),oe(void 0);try{let n=await t.verifyStyle(r);oe(n.ok?e(`styleVerified`):e(`styleVerifyFailed`))}catch{oe(e(`styleVerifyFailed`))}finally{P(!1)}}}function de(e){ie(t=>({...t??{status:`denied`},status:`denied`,loggedIn:t?.loggedIn,reason:e}))}function I(){let e={},t=v.trim().slice(0,16),n=b.trim(),r=S,i=S&&w;return t!==(M?.draftAuthor??``)&&(e.author=t),n!==(M?.draftSourceUrl??``)&&(e.contentSourceUrl=n),r!==(M?.openComment===!0)&&(e.openComment=r),i!==(M?.fansOnlyComment===!0)&&(e.fansOnlyComment=i),e}function fe(){return b.trim().length>0&&!/^https?:\/\//i.test(b.trim())?(de(`source-url`),!0):!1}async function pe(e,n){P(!0);let i=++ce.current;try{let a=Object.keys(e).length===0?await t.callAdapter(`wx`,`loginStatus`,r===void 0?``:JSON.stringify({accountId:r})):await t.callAdapter(`wx`,`startLogin`,JSON.stringify(e));if(i!==ce.current)return;ue(a),n.account&&(l(``),p(``),A(!1),ne(!1)),n.mini&&(ee(``),O(``),j(!1)),_(!1)}finally{P(!1)}}async function me(e){if(e.preventDefault(),N||r===void 0||fe())return;let t=k?c.trim():``,n=te?u.trim():``;if(t.length>0&&n.length===0){de(`pair`);return}let o={op:`update`,accountId:r},s=I();Object.keys(s).length>0&&(o.settings=s);let l=m.trim();l.length>0&&l!==(i??``)&&(o.label=l),a===0&&t.length>0&&(o.appId=t),n.length>0&&(o.appSecret=n),await pe(o,{account:!0,mini:!1})}async function L(){if(N)return;let e=E.trim(),t=D.trim();if(e.length>0!=t.length>0){de(`pair`);return}let n={op:`save-mini`};r!==void 0&&(n.accountId=r),re&&e.length===0&&t.length===0?n.clearMp=!0:e.length>0&&t.length>0&&(n.mpAppId=e,n.mpAppSecret=t),await pe(n,{account:!1,mini:!0})}async function he(){if(N||r===void 0||a!==0)return;P(!0);let e=++ce.current;try{let n=await t.callAdapter(`wx`,`startLogin`,JSON.stringify({op:`remove`,accountId:r}));if(e!==ce.current)return;ue(n),_(!1)}finally{P(!1)}}let R=r!==void 0,ge=o&&!R,_e=R||ge,ve=M?.reason,ye=ve!==void 0&&ve!==`unconfigured`&&ve!==`whitelist`&&(R||ve===`pair`);return(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-page dsh-matrix-studio-config`,"data-page":`config`,"data-roster":ge?`empty`:R?`account`:`loading`,"data-probe":M?.reason??`pending`,"data-logged-in":M?.loggedIn===!0?`true`:`false`,children:[ge?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-config-empty`,"data-empty":`roster`,children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-lead`,children:e(`wxConfigEmpty`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`wxConfigEmptyHint`)}),(0,f.jsx)(`button`,{type:`button`,className:`dsh-matrix-studio-primary`,"data-action":`add-account`,onClick:s,children:e(`addAccount`)})]}):R?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-lead`,children:e(`wxConfigLead`)}):null,ye&&M!==void 0?(0,f.jsx)(`div`,{className:`dsh-matrix-studio-banner`,"data-tone":fp(M),children:(0,f.jsx)(`p`,{"data-probe":ve,children:mp(e,M)})}):null,R?(0,f.jsxs)(`form`,{className:`dsh-matrix-studio-fields`,onSubmit:e=>{me(e)},children:[(0,f.jsxs)(`fieldset`,{children:[(0,f.jsx)(`legend`,{children:e(`accountSection`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`accountIdentityHint`)}),(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`accountName`)}),(0,f.jsx)(`input`,{"aria-label":e(`accountName`),value:m,onChange:e=>{h(e.target.value)}})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-masks`,children:[M?.appIdMask===void 0?null:(0,f.jsx)(`p`,{"data-app-id-mask":M.appIdMask,children:e(`appIdMasked`,{mask:M.appIdMask})}),M?.secretMask===void 0?null:(0,f.jsx)(`p`,{"data-secret-mask":M.secretMask,children:e(`secretMasked`,{mask:M.secretMask})})]}),a===0&&!k?(0,f.jsx)(`div`,{className:`dsh-matrix-studio-field-actions`,children:(0,f.jsx)(`button`,{type:`button`,"data-action":`replace-app-id`,onClick:()=>{A(!0)},children:e(`replaceAppId`)})}):null,a===0&&k?(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`appId`)}),(0,f.jsx)(`input`,{"aria-label":e(`appId`),autoComplete:`off`,spellCheck:!1,placeholder:M?.appIdMask??``,value:c,onChange:e=>{l(e.target.value)}})]}):null,a!==void 0&&a>0?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-app-id":`locked`,children:e(`appIdLocked`)}):null,te?(0,f.jsxs)(f.Fragment,{children:[(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`appSecret`)}),(0,f.jsx)(`input`,{"aria-label":e(`appSecret`),type:`password`,autoComplete:`off`,placeholder:M?.secretMask??``,value:u,onChange:e=>{p(e.target.value)}})]}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`secretKeep`)})]}):(0,f.jsx)(`div`,{className:`dsh-matrix-studio-field-actions`,children:(0,f.jsx)(`button`,{type:`button`,"data-action":`replace-secret`,onClick:()=>{ne(!0)},children:e(`replaceSecret`)})}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-field-actions`,children:[(0,f.jsx)(`button`,{type:`button`,"data-action":`remove-account`,disabled:a!==0||N,onClick:()=>{_(!0)},children:e(`removeAccount`)}),a!==void 0&&a>0?(0,f.jsx)(`p`,{"data-remove":`blocked`,children:e(`removeAccountBlocked`,{count:a})}):null,g&&a===0?(0,f.jsxs)(`div`,{"data-confirm":`remove-account`,children:[(0,f.jsx)(`p`,{children:e(`removeAccountConfirm`)}),(0,f.jsx)(`button`,{type:`button`,"data-action":`confirm-remove`,disabled:N,onClick:()=>{he()},children:e(`removeAccountNow`)})]}):null]})]}),(0,f.jsxs)(`fieldset`,{children:[(0,f.jsx)(`legend`,{children:e(`draftDefaults`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`draftAccountHint`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`draftStop`)}),r!==void 0&&t.verifyStyle!==void 0?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-field-actions`,children:[(0,f.jsx)(`button`,{type:`button`,"data-action":`verify-style`,disabled:N,onClick:()=>{F()},children:e(`styleVerify`)}),ae===void 0?null:(0,f.jsx)(`p`,{"data-style-note":``,children:ae})]}):null,(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`authorLabel`)}),(0,f.jsx)(`input`,{"aria-label":e(`authorLabel`),autoComplete:`off`,maxLength:16,value:v,onChange:e=>{y(e.target.value)}})]}),(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`contentSourceUrl`)}),(0,f.jsx)(`input`,{"aria-label":e(`contentSourceUrl`),autoComplete:`off`,inputMode:`url`,spellCheck:!1,placeholder:`https://`,value:b,onChange:e=>{x(e.target.value)}})]}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-checks`,children:[(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-check`,children:[(0,f.jsx)(`span`,{children:e(`openComment`)}),(0,f.jsx)(`input`,{"aria-label":e(`openComment`),type:`checkbox`,checked:S,onChange:e=>{C(e.target.checked)}})]}),(0,f.jsxs)(`label`,{className:`dsh-matrix-studio-check`,"data-locked":S?`false`:`true`,children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-check-copy`,children:[(0,f.jsx)(`span`,{children:e(`fansOnlyComment`)}),S?null:(0,f.jsx)(`span`,{className:`dsh-matrix-studio-hint`,children:e(`fansOnlyNeedsComment`)})]}),(0,f.jsx)(`input`,{"aria-label":e(`fansOnlyComment`),type:`checkbox`,checked:S&&w,disabled:!S,onChange:e=>{T(e.target.checked)}})]})]})]}),(0,f.jsx)(`div`,{className:`dsh-matrix-studio-form-bar`,children:(0,f.jsx)(`button`,{type:`submit`,className:`dsh-matrix-studio-primary`,"data-action":`save-account`,disabled:N,children:e(`saveAccount`)})})]}):null,_e?(0,f.jsx)(`form`,{className:`dsh-matrix-studio-fields`,onSubmit:e=>{e.preventDefault(),L()},children:(0,f.jsxs)(`fieldset`,{children:[(0,f.jsx)(`legend`,{children:e(`miniProgram`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`miniHint`)}),M?.mpAppIdMask!==void 0||M?.mpSecretMask!==void 0?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-masks`,children:[M?.mpAppIdMask===void 0?null:(0,f.jsxs)(`p`,{"data-mp-app-id-mask":M.mpAppIdMask,children:[e(`mpAppId`),` `,M.mpAppIdMask]}),M?.mpSecretMask===void 0?null:(0,f.jsxs)(`p`,{"data-mp-secret-mask":M.mpSecretMask,children:[e(`mpAppSecret`),` `,M.mpSecretMask]})]}):null,M?.mpReason===void 0&&M?.mpSecretMask!==void 0?(0,f.jsx)(`p`,{"data-mp-probe":`ok`,children:e(`mpSaved`)}):null,M?.mpReason===void 0?null:(0,f.jsx)(`p`,{"data-mp-probe":M.mpReason,children:mp(e,{...M,reason:M.mpReason})}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-field-grid`,children:[(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`mpAppId`)}),(0,f.jsx)(`input`,{"aria-label":e(`mpAppId`),autoComplete:`off`,spellCheck:!1,placeholder:re?``:M?.mpAppIdMask??``,value:E,onChange:e=>{j(!1),ee(e.target.value)}})]}),(0,f.jsxs)(`label`,{children:[(0,f.jsx)(`span`,{children:e(`mpAppSecret`)}),(0,f.jsx)(`input`,{"aria-label":e(`mpAppSecret`),type:`password`,autoComplete:`off`,placeholder:re?``:M?.mpSecretMask??``,value:D,onChange:e=>{j(!1),O(e.target.value)}})]})]}),M?.mpAppIdMask!==void 0||M?.mpSecretMask!==void 0?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-field-actions`,children:[(0,f.jsx)(`button`,{type:`button`,"data-action":`clear-mini`,"aria-pressed":re,onClick:()=>{j(e=>!e),ee(``),O(``)},children:e(re?`undoClear`:`clearCredentials`)}),re?(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,"data-clear":`mini`,children:e(`clearMiniPending`)}):null]}):null,(0,f.jsx)(`div`,{className:`dsh-matrix-studio-form-bar`,children:(0,f.jsx)(`button`,{type:`submit`,"data-action":`save-mini`,disabled:N,children:e(`saveMini`)})})]})}):null]})}function fp(e){return e.reason===`ok`||e.reason===void 0&&e.status===`ready`?`ok`:e.reason===`unconfigured`||e.reason===void 0?`idle`:`warn`}function pp(e,t){switch(t){case`tool-missing`:return e(`materialFailToolMissing`);case`logged-out`:return e(`materialFailLoggedOut`);case`not-connected`:return e(`materialFailNotConnected`);case`not-authorized`:return e(`materialFailNotAuthorized`);case`denied`:return e(`materialFailDenied`);case`unsupported-format`:return e(`materialFailUnsupportedFormat`);case`unsupported-link`:return e(`materialFailUnsupportedLink`);case`drive-required`:return e(`materialFailDriveRequired`);case`too-large`:return e(`materialFailTooLarge`);case`image-too-large`:return e(`materialFailImageTooLarge`);case`image-unsupported`:return e(`materialFailImageUnsupported`);case`office-unavailable`:return e(`materialFailOfficeUnavailable`);case`unreadable`:return e(`materialFailUnreadable`);case`network`:return e(`materialFailNetwork`);default:return e(`materialFailFailed`)}}function mp(e,t){switch(t.reason){case`ok`:return e(`probeOk`);case`credentials`:return e(`probeCredentials`);case`permission`:return e(`probePermission`);case`whitelist`:return e(`probeWhitelist`);case`platform`:return e(`probePlatform`,{detail:t.detail??``});case`network`:return e(`probeNetwork`);case`cover`:return e(`needCover`);case`pending`:return e(`deliverNeedsClean`);case`empty`:return e(`draftEmpty`);case`unconfigured`:return e(`probeUnconfigured`);case`source-url`:return e(`sourceUrlInvalid`);case`pair`:return e(`credentialPair`);case`duplicate`:return e(`duplicateAppId`);case`has-works`:return e(`hasWorks`);default:return t.status===`ready`?e(`probeOk`):e(`draftFailed`)}}function hp({t:e,glyph:t,label:n,outcome:r}){let i=r?.status??`pending`,a=r===void 0?e(`loading`):r.status===`unavailable`?e(`unavailable`):r.reason??``;return(0,f.jsxs)(`article`,{className:`dsh-matrix-studio-stat`,"data-state":i,children:[(0,f.jsxs)(`header`,{children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-stat-icon`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:t})}),(0,f.jsx)(`span`,{children:n}),r?.status===`unavailable`?(0,f.jsx)(`span`,{className:`dsh-matrix-studio-badge`,children:e(`unavailableShort`)}):null]}),(0,f.jsx)(`p`,{children:a})]})}function gp({t:e,api:t,channel:n,selected:r,controls:i,login:a,publishNotice:o,publishFailure:s,onAccept:c,onOpenConfig:l,onDeliver:u,onWriteDraft:p,accountLabel:m,onSaveBrief:h,onReplace:g,onAdoptVersion:_,onRestoreVersion:v,versions:y,versionsLoading:b,versionsError:x,onLoadVersions:S,onAddMaterial:C,onRemoveMaterial:w,onLoadMaterials:T,materials:E,materialError:ee,addingMaterial:D,onReadVersion:O,onCopyWork:k,onRebuildSession:A}){let te=r!==void 0&&i.editingId===r.id,ne=i.draftTitle.trim(),re=r===void 0?``:te?ne.length>0?ne:e(`untitled`):r.title.length>0?r.title:e(`untitled`);if(r===void 0)return(0,f.jsx)(`section`,{className:`dsh-matrix-studio-page`,"data-page":`create`,children:(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-empty`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-empty-mark`,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:`create`,size:20})}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-muted`,children:e(`noSelection`)}),(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`createLead`)})]})});let j=r,[M,ie]=(0,d.useState)(void 0),[N,P]=(0,d.useState)(!1),[ae,oe]=(0,d.useState)(!1),[se,ce]=(0,d.useState)(0),[le,ue]=(0,d.useState)(void 0),[F,de]=(0,d.useState)(void 0),[I,fe]=(0,d.useState)(void 0),[pe,me]=(0,d.useState)(j.id),[L,he]=(0,d.useState)(void 0);(0,d.useEffect)(()=>{let e=j.channel===`wx`?j.accountId:void 0;if(e===void 0||t.styleCertificate===void 0){he(void 0);return}let n=!1;return t.styleCertificate(e).then(e=>{n||he(je(ge,e))},()=>{n||he(void 0)}),()=>{n=!0}},[t,j.channel,j.accountId]),j.id!==pe&&(me(j.id),ue(void 0),de(void 0),fe(void 0),ce(0));let R=new Set([`paragraph`,`heading`,`quote`,`list`,`image`]),_e=j.channel===`wx`?j.blocks.some(e=>R.has(e.kind)&&e.text.trim().length>0):j.blocks.some(e=>e.kind===`paragraph`&&e.text.trim().length>0),ve=_e&&!ae,ye=y[0]?.n,be=(0,d.useRef)(S);be.current=S,(0,d.useEffect)(()=>{be.current(j.id)},[j.id]);let xe=(j.sources??[]).map(e=>e.id).join(`,`),Se=(0,d.useRef)(T);Se.current=T,(0,d.useEffect)(()=>{Se.current(j.id)},[j.id,xe]);async function Ce(t){P(!0),ie(void 0);try{await h(j.id,t)}catch{ie(e(`briefSaveFailed`))}finally{P(!1)}}async function we(t){P(!0),ie(void 0);try{await h(j.id,t)}catch{ie(e(`briefSaveFailed`));return}finally{P(!1)}oe(!1),ce(e=>e+1)}async function Te(e){if(e===ye){ue(void 0),fe(void 0),de(void 0);return}let t=await O(j.id,e);t!==void 0&&(ue(e),fe(t.blocks))}let Ee=F!==void 0&&I!==void 0&&F===le?Me(I,j.blocks):void 0,De=Pe(E),Oe=E.map(e=>`${e.id}:${e.text.length}`).join(`|`),ke=n===`wx`&&j.channel===`wx`&&a!==void 0&&a.status!==`unavailable`?{available:a.loggedIn===!0,...o===void 0?{}:{notice:o},...a.draftSourceUrl!==void 0&&a.draftSourceUrl.length>0?{defaultSourceUrl:a.draftSourceUrl}:{},onOpenConfig:l,...ye===void 0?{}:{version:ye},...a.draftAuthor===void 0?{}:{author:a.draftAuthor},...a.openComment===void 0?{}:{openComment:a.openComment},...a.fansOnlyComment===void 0?{}:{fansOnlyComment:a.fansOnlyComment},onWrite:(e,t,n,r)=>{p(e,t,n,r)},...L!==void 0&&L.verified===!1?{styleUnverified:!0}:{},onRecheck:()=>{t.callAdapter(`wx`,`deliver`,JSON.stringify({workId:j.id,recheck:!0})).then(e=>{e.work!==void 0&&g(e.work)},()=>void 0)}}:void 0,Ae=j.channel===`xhs`&&a!==void 0&&a.status!==`unavailable`?{...a.nickname===void 0?{}:{account:a.nickname},...o===void 0?{}:{notice:o},...s===`captcha`||s===`logged-out`||s===`not-installed`?{blocked:s}:a.loggedIn===!1?{blocked:`logged-out`}:{},onFill:()=>{u(`fill`)},onSubmit:()=>{u(`submit`)},onOpenConfig:l}:void 0,Ne=j.status===`已交付`?4:j.status===`待确认`||j.status===`待复核`?2:+!!_e,Fe=[e(`stepBrief`),e(`stepDraft`),e(`stepPolish`),e(`stepDeliver`)];return(0,f.jsxs)(`section`,{className:`dsh-matrix-studio-page dsh-matrix-studio-create`,"data-page":`create`,"data-channel":j.channel,children:[(0,f.jsxs)(`header`,{className:`dsh-matrix-studio-create-head`,children:[(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-create-id`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-channel-badge`,"data-channel":j.channel,"aria-hidden":`true`,children:(0,f.jsx)(sd,{name:Vf[j.channel],size:15})}),(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-create-who`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-create-title`,"data-work-title":``,children:re}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-create-meta`,children:[(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-create-kicker`,children:[e(Rf[j.channel]),m===void 0?null:(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-create-account`,children:[` · `,m]})]}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-status`,"data-status":j.status,children:e(Uf[j.status])})]})]})]}),(0,f.jsx)(`ol`,{className:`dsh-matrix-studio-steps`,"aria-label":e(`stepsLabel`),children:Fe.map((e,t)=>(0,f.jsxs)(`li`,{className:`dsh-matrix-studio-step`,"data-step":t,"data-state":t<Ne?`done`:t===Ne?`now`:`next`,children:[(0,f.jsx)(`span`,{className:`dsh-matrix-studio-step-dot`,"aria-hidden":`true`,children:t<Ne?(0,f.jsx)(sd,{name:`check`,size:10}):t+1}),(0,f.jsx)(`span`,{className:`dsh-matrix-studio-step-label`,children:e})]},e))})]}),te?(0,f.jsxs)(`form`,{className:`dsh-matrix-studio-rename`,"data-editing":j.id,onSubmit:e=>{e.preventDefault(),i.onSaveTitle()},children:[(0,f.jsx)(`input`,{"aria-label":e(`workTitle`),placeholder:e(`untitled`),maxLength:80,value:i.draftTitle,autoFocus:!0,onChange:e=>{i.onDraftTitle(e.target.value)},onKeyDown:e=>{e.key===`Escape`&&(e.preventDefault(),i.onCancelEdit())}}),(0,f.jsxs)(`span`,{className:`dsh-matrix-studio-rename-actions`,children:[(0,f.jsx)(`button`,{type:`submit`,className:`dsh-matrix-studio-primary`,"data-action":`save-title`,children:e(`saveEdit`)}),(0,f.jsx)(`button`,{type:`button`,"data-action":`cancel-edit`,onClick:i.onCancelEdit,children:e(`cancelEdit`)})]})]}):null,(0,f.jsx)(vf,{t:e,work:j,title:re,actions:(0,f.jsx)(lp,{t:e,work:j,controls:i}),brief:j.channel===`wx`?(0,f.jsx)(jd,{t:e,brief:j.brief,collapsed:ve,saving:N,error:M,onSave:e=>{Ce(e)},onStart:e=>{we(e)},onExpand:()=>{oe(!0)},...j.sources===void 0?{}:{sources:j.sources},onAddMaterial:e=>{C(j.id,e)},onRemoveMaterial:e=>{w(j.id,e)},estimateChars:Pe(E)||(j.sources??[]).reduce((e,t)=>e+t.chars,0),addingMaterial:D,...ee===void 0?{}:{materialError:ee}}):void 0,startSignal:se,startInstruction:e(`startInstruction`),completeTurn:t.completeTurn,onAccept:e=>c(j.id,e),...Ae===void 0?{}:{publish:Ae},...ke===void 0?{}:{wxDraft:ke},...t.mirror===void 0?{}:{mirror:t.mirror},versions:y,versionsLoading:b,...x===void 0?{}:{versionsError:x},...ye===void 0?{}:{currentVersion:ye},...le===void 0?{}:{readingVersion:le},...F===void 0?{}:{comparingVersion:F},onReadVersion:e=>{Te(e)},onRestoreVersion:e=>{v(j.id,e)},onCompareVersion:e=>{de(e)},onAdopt:e=>{_(j.id,e)},onRebuildSession:()=>{A(j.id)},...le!==void 0&&I!==void 0?{reading:I}:{},...Ee===void 0?{}:{diff:Ee},materialChars:De,materialKey:Oe,...L===void 0?{}:{previewTheme:L.theme,linksKept:L.linksKept},buildPrompt:e=>kd({brief:j.brief,materials:E,instruction:e})}),j.status===`已交付`?(0,f.jsxs)(`div`,{className:`dsh-matrix-studio-copy`,children:[(0,f.jsx)(`p`,{className:`dsh-matrix-studio-hint`,children:e(`deliveredHint`)}),(0,f.jsx)(`button`,{type:`button`,"data-action":`copy-as-new`,onClick:()=>{k(j.id)},children:e(`copyAsNew`)})]}):null]})}function _p({children:e}){return(0,f.jsxs)(`p`,{role:`alert`,className:`dsh-matrix-studio-alert`,children:[(0,f.jsx)(sd,{name:`alert`,size:14}),(0,f.jsx)(`span`,{children:e})]})}function vp(e,t){let[n,r]=(0,d.useState)(t??0);return(0,d.useEffect)(()=>{if(t!==void 0){r(t);return}let n=e.current;if(n===null)return;let i=()=>{let e=n.getBoundingClientRect().width;e>0&&r(e)};if(i(),typeof ResizeObserver>`u`)return;let a=new ResizeObserver(()=>{i()});return a.observe(n),()=>{a.disconnect()}},[t,e]),n}function yp(e){if(!e.startsWith(`dsh-resource://file/session/`))return;let t=e.slice(28),n=t.indexOf(`/`);if(n<0)return;let r=t.slice(n+1);if(r)try{let e=decodeURIComponent(r);return e.length>0?e:void 0}catch{return r}}function bp(e,t){let n=e=>{let n=e.get(`sidebarRight`,!1);if(!n||typeof n.openResource!=`function`)return!1;let r=n.openResource.bind(n),i=(n,i)=>{try{r(n,i);return}catch(r){let i=r instanceof Error?r.message:String(r);if(!/no session surface is mounted/i.test(i))throw r;let a=e.get(`layout`,!1)?.panelInfo?.getSnapshot?.()?.activePanelId;if(a!==void 0&&a!==t)throw r;let o=yp(n);if(!o)return;let s=e.get(`remote`,!1),c=s?.desktopFiles?.open;typeof c==`function`&&c.call(s.desktopFiles,{path:o}).catch(()=>void 0)}};return e.effect(()=>(n.openResource=i,()=>{n.openResource===i&&(n.openResource=r)}),`dsh-matrix-studio: sidebarRight file-open fallback`),!0};n(e)||e.inject([`sidebarRight`],e=>{n(e)})}let xp=`dsh-matrix-studio`,Sp=[`slots`,`locale`,`remote`],Cp=[`sessions`];function wp(e){for(let t of[`pluginManager`,`pluginsUi`,`plugins`]){let n=e.get(t,!1);if(n!==void 0)for(let e of[`open`,`show`,`openPage`]){let t=n[e];if(typeof t==`function`)return()=>{t.call(n)}}}}async function $(e){let t=await e;if(t.ok!==!0)throw Error(`dsh-matrix-studio remote failed: ${t.error.message}`);return t.value}async function Tp(e){await e.remote.$mount(ce),e.effect(()=>e.locale.register(C,{zh:x,en:S}),`dsh-matrix-studio: dictionaries`),bp(e,xp);let t=e.locale.bind(C),n=e.get(`remote:studio`,!1)!==void 0,r=n?`remote:studio`:`remote.studio`,i=n?`uiSession:sessionStatus`:`uiSession.sessionStatus`;e.inject([r],e=>{let n,r,a=cd();e.inject([`uiSession`,i],e=>{let t;try{t=e.uiSession?.sessionStatus}catch{t=void 0}t===void 0||typeof t.getSnapshot!=`function`||typeof t.subscribe!=`function`||e.effect(()=>(a.set(t),()=>{a.set(void 0)}),`dsh-matrix-studio: session status table`)}),e.inject(Cp,e=>{let t=e.get(`sessions`,!1);n=T(t),r=t});let o={get mirror(){return n},sessionStatus:a,get openPlugins(){return wp(e)},rebindDocSession:(t,n,r)=>$(e.remote.studio.rebindDocSession(t,n,r)),getDocAsset:(t,n)=>$(e.remote.studio.getDocAsset(t,n)),listDocFormats:()=>$(e.remote.studio.listDocFormats()),createDocWork:(t,n,r,i)=>$(e.remote.studio.createDocWork(t,n,r,i??``)),fetchDocHtml:t=>$(e.remote.studio.fetchDocHtml(t)),importDocWork:(t,n,r,i)=>$(e.remote.studio.importDocWork(t,n,r,i??``)),importMarkdownWork:(t,n,r,i)=>$(e.remote.studio.importMarkdownWork(t,n,r,i??``)),importDocxWork:async(t,n,r,i,a)=>{let o=256*1024,s=``;for(let t=0;t<r.length;t+=o)s=await $(e.remote.studio.uploadDocFileChunk(s,r.slice(t,t+o)));return $(e.remote.studio.importDocxWork(t,n,s,i,a??``))},renderDocxPdf:(t,n)=>$(e.remote.studio.renderDocxPdf(t,n)),importPptxWork:async(t,n,r,i,a)=>{let o=256*1024,s=``;for(let t=0;t<r.length;t+=o)s=await $(e.remote.studio.uploadDocFileChunk(s,r.slice(t,t+o)));return $(e.remote.studio.importPptxWork(t,n,s,i,a??``))},renderPptxPreview:(t,n)=>$(e.remote.studio.renderPptxPreview(t,n)),readDoc:((t,n)=>$(e.remote.studio.readDoc(t,n??0))),saveDocBlocks:(t,n)=>$(e.remote.studio.saveDocBlocks(t,n)),saveDocStructure:(t,n,r,i,a)=>$(e.remote.studio.saveDocStructure(t,n,r,i,a)),prepareDocTurn:t=>$(e.remote.studio.prepareDocTurn(t)),cancelDocTurn:(t,n)=>$(e.remote.studio.cancelDocTurn(t,n)),importDocImage:async(t,n)=>{let r=256*1024,i=``;for(let a=0;a<n.length;a+=r)i=await $(e.remote.studio.uploadDocChunk(t,i,n.slice(a,a+r)));return $(e.remote.studio.importDocImage(t,i))},getDocThumbnail:(t,n)=>$(e.remote.studio.getDocThumbnail(t,n)),prepareDocImages:async(t,n)=>{let r=await $(e.remote.studio.prepareDocImages(t,n));return Promise.all(r.map(async r=>({...r,handle:await $(e.remote.studio.takeDocImage(t,n,r.handle))})))},applyDocPatch:(t,n,r,i)=>$(e.remote.studio.applyDocPatch(t,n,r,i)),adoptDoc:(t,n,r,i)=>$(e.remote.studio.adoptDoc(t,n,r,i)),writeDocBodies:(t,n,r,i,a)=>$(e.remote.studio.writeDocBodies(t,n,r,i,a)),listDocVersions:(t,n)=>$(e.remote.studio.listDocVersions(t,n??2**53-1)),getDocVersion:(t,n)=>$(e.remote.studio.getDocVersion(t,n)),restoreDocVersion:(t,n,r,i)=>$(e.remote.studio.restoreDocVersion(t,n,r,i)),exportDoc:(t,n)=>$(e.remote.studio.exportDoc(t,n)),listWorks:()=>$(e.remote.studio.listWorks()),createWork:(t,n,r)=>$(e.remote.studio.createWork(t,n??``,r??``)),createSession:async()=>{let e=r;if(e?.create!==void 0)try{return await e.create()}catch{return}},ensureSession:(t,n)=>$(e.remote.studio.ensureSession(t,n??``)),addEvidence:(t,n)=>$(e.remote.studio.addEvidence(t,n)),saveBrief:(t,n)=>$(e.remote.studio.saveBrief(t,n)),adoptVersion:(t,n,r=``)=>$(e.remote.studio.adoptVersion(t,n,r)),listVersions:t=>$(e.remote.studio.listVersions(t)),getVersion:(t,n)=>$(e.remote.studio.getVersion(t,n)),copyWork:(t,n)=>$(e.remote.studio.copyWork(t,n??``)),cachedToolStatus:()=>$(e.remote.studio.cachedToolStatus()),restoreVersion:(t,n)=>$(e.remote.studio.restoreVersion(t,n)),addMaterial:(t,n)=>$(e.remote.studio.addMaterial(t,n)),removeMaterial:(t,n)=>$(e.remote.studio.removeMaterial(t,n)),listMaterials:t=>$(e.remote.studio.listMaterials(t)),resolveLink:t=>$(e.remote.studio.resolveLink(t)),toolStatus:()=>$(e.remote.studio.toolStatus()),styleCertificate:t=>$(e.remote.studio.styleCertificate(t)),verifyStyle:t=>$(e.remote.studio.verifyStyle(t)),officeSettings:()=>$(e.remote.studio.officeSettings()),setOfficeEngine:t=>$(e.remote.studio.setOfficeEngine(t)),saveTencentParser:t=>$(e.remote.studio.saveTencentParser(t)),beginWpsAuth:t=>$(e.remote.studio.beginWpsAuth(t)),wpsAuthState:()=>$(e.remote.studio.wpsAuthState()),renameWork:(t,n)=>$(e.remote.studio.renameWork(t,n)),deleteWork:async t=>{await $(e.remote.studio.deleteWork(t))},acceptPatch:(t,n)=>$(e.remote.studio.acceptPatch(t,n)),completeTurn:(t,n,r)=>$(e.remote.studio.completeTurn(t,n,r??null)),callAdapter:(t,n,r=``)=>$(e.remote.studio.callAdapter(t,n,r))};e.slots.inject(`sidebar.panellist`,()=>e.slots.register({name:`sidebar.panellist`,id:xp,order:40,locale:C,label:()=>t(`panel`)},b)),e.slots.inject(`main`,()=>e.slots.register({name:`main`,key:xp,locale:C,children:{"dsh-matrix-studio.doc-chat":{kind:`single`,scope:`root`}},inject:()=>o},Xf)),e.slots.inject(`dsh-matrix-studio.doc-chat`,()=>e.slots.register({name:`dsh-matrix-studio.doc-chat`,children:{"dsh-matrix-studio.doc-chat.body":{kind:`single`,scope:`session`}},inject:()=>({retain:t=>{let n=e.get(`sessions`,!1);if(!(n===void 0||typeof n.retain!=`function`))try{return n.retain(t,{source:`matrixStudioDoc`,facets:{conversation:!0}})}catch{return}}})},v)),e.slots.inject(`dsh-matrix-studio.doc-chat.body`,()=>e.slots.register({name:`dsh-matrix-studio.doc-chat.body`,inject:()=>({stage:(t,n)=>{let r=e.get(`conversation`,!1);if(r===void 0)return[];try{let i=(e.get(`sessions`,!1)?.binding?.(t))?.session.getSnapshot?.().subagent==null;return r.createDrafts(t,n,i).map(e=>e.id)}catch{return[]}}})},y))})}return n.PANEL_ID=xp,n.apply=Tp,n.inject=Sp,t.exports}});
//# sourceMappingURL=index.js.map