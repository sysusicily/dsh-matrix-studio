import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The reading face of a document: the same page the export writes, drawn in a
 * real browser document inside a scriptless iframe.
 *
 * The sandbox keeps the document inert (`allow-scripts` is never granted),
 * while `allow-same-origin` lets this shell read the user's text selection so
 * any passage — inside headings, cards, callouts, tables, or custom HTML — can
 * be quoted directly into the conversation. A selection that stays inside one
 * text container (one paragraph, heading, cell, or inline-only box) can also
 * be rewritten by hand.
 */
import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { docId } from '../shared/doc.js';
import { extractManagedAssets, renderDocument } from '../shared/doc-sanitize.js';
import { buildDomTableGrid, captureElementAnchors, captureRanges, captureTableScopeAnchor, computeElementLocator, findHighlight, paperRange, sameLevelTextHost, selectRange, } from './doc-selection.js';
/** Lightweight visual layout probe run inside the rendered reader iframe. */
export function probeReaderLayout(root, zh) {
    const issues = [];
    const rootWidth = root.clientWidth;
    for (const el of Array.from(root.querySelectorAll('[data-block]'))) {
        const blockId = el.dataset.block ?? '';
        if (!blockId)
            continue;
        const tag = el.nodeName.toLowerCase();
        if (tag === 'style')
            continue;
        if (rootWidth > 0 && el.clientWidth > 0 && el.scrollWidth > Math.max(el.clientWidth, rootWidth) + 4 && tag !== 'pre') {
            const overflowPx = Math.round(el.scrollWidth - Math.max(el.clientWidth, rootWidth));
            issues.push({
                kind: 'overflow',
                blockId,
                message: zh
                    ? `区块 ${blockId} 存在横向溢出（超出 ${overflowPx}px），可能导致内容被截断或跑版`
                    : `Block ${blockId} overflows horizontally by ${overflowPx}px`,
            });
        }
        if (el.hasAttribute('data-html')) {
            const text = (el.textContent ?? '').trim();
            const rect = el.getBoundingClientRect();
            if (text.length > 0 && rect.width > 0 && rect.height === 0) {
                issues.push({
                    kind: 'collapsed',
                    blockId,
                    message: zh
                        ? `区块 ${blockId} 渲染高度塌陷为 0，存在可见内容被隐藏`
                        : `Block ${blockId} collapsed to zero height despite having visible text`,
                });
            }
        }
        for (const img of Array.from(el.querySelectorAll('img'))) {
            const src = img.getAttribute('src') ?? '';
            if (src && img.complete && img.naturalWidth === 0) {
                issues.push({
                    kind: 'broken-image',
                    blockId,
                    message: zh
                        ? `区块 ${blockId} 中存在无法加载的破图（alt: ${img.alt || '无'}）`
                        : `Broken image detected in block ${blockId}`,
                });
            }
        }
    }
    return issues;
}
const OBJECT_SELECTOR = 'table,svg,figure,blockquote,pre,details,'
    + '.hero,.stats,.stat,.card,.callout,.summary-box,.banner,.bar-chart,.pull-quote,'
    + '.grid-2,.grid-3,.grid-4,.timeline,.steps,.checklist,.crosslist,.kv,.frame';
function isVisualBox(el) {
    if (!el.matches('div,section,article,header,aside,dl,ul,ol'))
        return false;
    // Inside a rich HTML block, a styled container (border/background/shadow/grid/flex) is a distinct visual object.
    const styleAttr = el.getAttribute('style') ?? '';
    if (/(?:border|background|box-shadow|display\s*:\s*(?:grid|flex))/i.test(styleAttr))
        return true;
    if (el.classList.length > 0 && el.closest('[data-html]') !== null)
        return true;
    try {
        const cs = el.ownerDocument.defaultView?.getComputedStyle(el);
        if (!cs)
            return false;
        const hasBorder = Number.parseFloat(cs.borderTopWidth) > 0 || Number.parseFloat(cs.borderLeftWidth) > 0;
        const hasBg = (cs.backgroundColor !== '' && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent')
            || (cs.backgroundImage !== '' && cs.backgroundImage !== 'none');
        const hasShadow = cs.boxShadow !== '' && cs.boxShadow !== 'none';
        const isLayout = (cs.display === 'grid' || cs.display === 'flex') && el.children.length >= 2;
        return hasBorder || hasBg || hasShadow || isLayout;
    }
    catch {
        return false;
    }
}
function classifyObject(el) {
    const tag = el.nodeName.toLowerCase();
    if (tag === 'table')
        return 'table';
    if (tag === 'svg')
        return 'svg';
    if (tag === 'pre')
        return 'code';
    if (el.matches('.hero'))
        return 'hero';
    if (el.matches('.stats,.grid-2,.grid-3,.grid-4'))
        return 'grid';
    if (el.matches('.stat,.card,.frame'))
        return 'card';
    if (el.matches('.callout,.summary-box,.banner,.pull-quote,blockquote'))
        return 'callout';
    const styleAttr = el.getAttribute('style') ?? '';
    if (/display\s*:\s*(?:grid|flex)/i.test(styleAttr) && el.children.length >= 2)
        return 'grid';
    return 'block';
}
/** Collect selectable HTML object blocks from innermost to outermost within the clicked `[data-block]`. */
function findObjectChain(target, root) {
    const blockEl = target.closest('[data-block]');
    const blockId = blockEl?.dataset.block;
    if (!blockEl || !blockId || !root.contains(blockEl))
        return undefined;
    const isRichHtml = blockEl.hasAttribute('data-html');
    const chain = [];
    let cur = target;
    while (cur && root.contains(cur)) {
        const el = cur;
        if (el.matches(OBJECT_SELECTOR) || (isRichHtml && isVisualBox(el))) {
            chain.push(el);
        }
        if (cur === blockEl)
            break;
        cur = cur.parentElement;
    }
    if (chain.length === 0)
        return undefined;
    return { blockId, chain };
}
function objectButtonLabel(kind, zh) {
    switch (kind) {
        case 'table': return zh ? '添加表格到对话' : 'Add table to chat';
        case 'svg': return zh ? '添加图表到对话' : 'Add graphic to chat';
        case 'card': return zh ? '添加卡片到对话' : 'Add card to chat';
        case 'grid': return zh ? '添加区块组到对话' : 'Add group to chat';
        case 'callout': return zh ? '添加提示块到对话' : 'Add callout to chat';
        case 'hero': return zh ? '添加封面块到对话' : 'Add cover to chat';
        case 'code': return zh ? '添加代码块到对话' : 'Add code to chat';
        default: return zh ? '添加该区块到对话' : 'Add block to chat';
    }
}
const READER_EXTRA_CSS = `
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
`;
const MAX_THUMBNAIL_CACHE = 256;
const thumbnailCache = new Map();
const thumbnailInflight = new Map();
/** Fetch a document image thumbnail with content-addressed caching and in-flight coalescing. */
export function cachedDocThumbnail(api, workId, assetId) {
    const key = `${workId}:${assetId}`;
    const hit = thumbnailCache.get(key);
    if (hit !== undefined)
        return Promise.resolve(hit);
    const inflight = thumbnailInflight.get(key);
    if (inflight)
        return inflight;
    const req = api.getDocThumbnail(workId, assetId)
        .then(url => {
        if (url) {
            if (thumbnailCache.size >= MAX_THUMBNAIL_CACHE) {
                const oldest = thumbnailCache.keys().next().value;
                if (oldest !== undefined)
                    thumbnailCache.delete(oldest);
            }
            thumbnailCache.set(key, url);
        }
        return url;
    })
        .catch(() => '')
        .finally(() => { thumbnailInflight.delete(key); });
    thumbnailInflight.set(key, req);
    return req;
}
/** Clear client-side thumbnail cache (for tests). */
export function clearDocThumbnailCache() {
    thumbnailCache.clear();
    thumbnailInflight.clear();
}
/** Render the whole standalone page, with stored images inlined. */
export async function documentHtml(api, doc, title, options) {
    if (doc.rawHtml !== undefined && !options?.annotate)
        return doc.rawHtml;
    const assetIds = extractManagedAssets(doc.blocks);
    const pairs = await Promise.all(assetIds.map(async (assetId) => [assetId, await cachedDocThumbnail(api, doc.workId, assetId)]));
    const urls = new Map(pairs);
    return renderDocument(doc, title, id => urls.get(id) ?? '', options);
}
/**
 * Build the preview-only bootstrap script injected into isolated
 * `sandbox="allow-scripts"` interactive HTML previews.
 *
 * Security: `nonce` is closed over inside the IIFE so untrusted page scripts
 * cannot easily forge bridge events, and the parent shell verifies both
 * `event.source === frame.contentWindow` and `event.data.token === nonce`.
 */
function buildInteractiveBridgeScript(nonce) {
    const tokenJson = JSON.stringify(nonce);
    const code = `(function(){
var TOKEN=${tokenJson};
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
})();`;
    return `<script>${code.replace(/<\/script/gi, '<\\/script')}</script>`;
}
export function prepareInteractiveHtml(rawHtml, nonce = 'preview') {
    const shim = buildInteractiveBridgeScript(nonce);
    if (/<head(?:\s[^>]*)?>/i.test(rawHtml)) {
        return rawHtml.replace(/<head(?:\s[^>]*)?>/i, match => `${match}${shim}`);
    }
    if (/<html(?:\s[^>]*)?>/i.test(rawHtml)) {
        return rawHtml.replace(/<html(?:\s[^>]*)?>/i, match => `${match}<head>${shim}</head>`);
    }
    return `${shim}${rawHtml}`;
}
/**
 * Isolated interactive preview for imported HTML pages that rely on `<script>`.
 *
 * Security boundary: `allow-scripts` is NEVER combined with `allow-same-origin`,
 * so scripts execute inside a unique opaque origin and cannot access the host
 * shell DOM, cookies, storage, or same-origin APIs.
 */
export const DocInteractivePreview = React.forwardRef(function DocInteractivePreview({ html, title, zh, zoom = 100, revision = 1, pickMode = false, onPickModeChange, onRuntimeError, onAppend }, ref) {
    const t = (cn, en) => zh ? cn : en;
    const containerRef = useRef(null);
    const frameRef = useRef(null);
    const nonce = useMemo(() => docId(), []);
    const srcDoc = useMemo(() => prepareInteractiveHtml(html, nonce), [html, nonce]);
    const [candidate, setCandidate] = useState();
    const scrollRef = useRef({ x: 0, y: 0, containers: [] });
    const restoringRef = useRef(false);
    const htmlRef = useRef(html);
    if (htmlRef.current !== html) {
        htmlRef.current = html;
        restoringRef.current = scrollRef.current.x > 0 || scrollRef.current.y > 0 || scrollRef.current.containers.length > 0;
    }
    const postToFrame = useCallback((msg) => {
        try {
            frameRef.current?.contentWindow?.postMessage(msg, '*');
        }
        catch { /* Opaque frame not ready yet. */ }
    }, []);
    const restoreFrameScroll = useCallback(() => {
        const keep = scrollRef.current;
        if (keep.x > 0 || keep.y > 0 || keep.containers.length > 0) {
            postToFrame({ type: 'ms-doc-restore-scroll', x: keep.x, y: keep.y, containers: keep.containers });
        }
    }, [postToFrame]);
    useImperativeHandle(ref, () => ({
        reveal(selector) {
            postToFrame({ type: 'ms-doc-reveal', selector });
        },
    }), [postToFrame]);
    const syncFrameState = useCallback(() => {
        postToFrame({ type: 'ms-doc-zoom', zoom });
        postToFrame({ type: 'ms-doc-pick-mode', enabled: pickMode });
    }, [postToFrame, zoom, pickMode]);
    useEffect(() => {
        syncFrameState();
    }, [syncFrameState]);
    useEffect(() => {
        setCandidate(undefined);
    }, [html]);
    useEffect(() => {
        if (!restoringRef.current)
            return;
        const timer = window.setTimeout(() => { restoringRef.current = false; }, 1200);
        return () => window.clearTimeout(timer);
    }, [html]);
    useEffect(() => {
        const onMessage = (event) => {
            const win = frameRef.current?.contentWindow;
            if (!win || event.source !== win)
                return;
            const data = event.data;
            if (!data || typeof data !== 'object' || data.token !== nonce)
                return;
            if (data.type === 'ms-doc-runtime-error' && typeof data.message === 'string') {
                onRuntimeError?.(data.message);
                return;
            }
            if (data.type === 'ms-doc-scroll-restored') {
                restoringRef.current = false;
                return;
            }
            if (data.type === 'ms-doc-scroll') {
                if (restoringRef.current)
                    return;
                const rawContainers = Array.isArray(data.containers) ? data.containers : [];
                const containers = rawContainers
                    .filter((item) => Boolean(item && typeof item === 'object'
                    && typeof item.selector === 'string'
                    && typeof item.x === 'number'
                    && typeof item.y === 'number'))
                    .slice(0, 8);
                scrollRef.current = {
                    x: typeof data.x === 'number' ? data.x : 0,
                    y: typeof data.y === 'number' ? data.y : 0,
                    containers,
                };
                return;
            }
            if (data.type === 'ms-doc-clear') {
                setCandidate(undefined);
                if (data.escape === true)
                    onPickModeChange?.(false);
                return;
            }
            if ((data.type === 'ms-doc-select' || data.type === 'ms-doc-pick')
                && typeof data.selector === 'string'
                && typeof data.tag === 'string'
                && typeof data.quote === 'string'
                && data.quote.trim().length > 0) {
                const rect = data.rect;
                const box = containerRef.current?.getBoundingClientRect();
                const fbox = frameRef.current?.getBoundingClientRect();
                const rawTop = (fbox && box ? fbox.top - box.top : 0) + (typeof rect?.top === 'number' ? rect.top : 24);
                const rawLeft = (fbox && box ? fbox.left - box.left : 0) + (typeof rect?.left === 'number' ? rect.left : 24) + (typeof rect?.width === 'number' ? rect.width / 2 : 0);
                const top = Math.max(8, rawTop > 44 ? rawTop - 38 : rawTop + (typeof rect?.bottom === 'number' && typeof rect?.top === 'number' ? (rect.bottom - rect.top) + 8 : 28));
                const left = Math.max(80, Math.min((box?.width ?? 600) - 80, rawLeft));
                const rawKind = typeof data.kind === 'string' ? data.kind : 'block';
                const kind = (['table', 'svg', 'card', 'grid', 'callout', 'hero', 'code', 'block'].includes(rawKind) ? rawKind : 'block');
                setCandidate({
                    mode: data.type === 'ms-doc-pick' ? 'pick' : 'select',
                    selector: data.selector,
                    tag: data.tag,
                    kind,
                    quote: data.quote.trim(),
                    outerHtml: typeof data.outerHtml === 'string' ? data.outerHtml : '',
                    hasParent: Boolean(data.hasParent),
                    hasInner: Boolean(data.hasInner),
                    top,
                    left,
                });
            }
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [nonce, onPickModeChange, onRuntimeError]);
    const addCandidate = () => {
        if (!candidate || !onAppend)
            return;
        const rangeId = docId();
        const anchor = {
            rangeId,
            blockId: '__raw__',
            leafId: '__raw__',
            baseRevision: revision,
            start: 0,
            end: candidate.quote.length,
            quote: candidate.quote,
            interactive: {
                selector: candidate.selector,
                tag: candidate.tag,
                kind: candidate.mode === 'pick' ? candidate.kind : 'text',
                ...(candidate.outerHtml ? { outerHtml: candidate.outerHtml } : {}),
            },
        };
        const kinds = new Map([[rangeId, candidate.mode === 'pick' ? candidate.kind : 'text']]);
        onAppend([anchor], [], undefined, kinds);
        setCandidate(undefined);
        postToFrame({ type: 'ms-doc-clear' });
        if (candidate.mode === 'pick')
            onPickModeChange?.(false);
    };
    const showAside = Boolean(candidate && candidate.mode === 'pick' && (candidate.hasParent || candidate.hasInner));
    return (_jsxs("div", { className: "ms-doc-reader", "data-reader": "interactive", ref: containerRef, children: [_jsx("iframe", { ref: frameRef, className: "ms-doc-reader-frame", title: zh ? `交互预览 · ${title}` : `Interactive preview · ${title}`, srcDoc: srcDoc, sandbox: "allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox", referrerPolicy: "no-referrer", onLoad: () => {
                    syncFrameState();
                    restoreFrameScroll();
                } }), candidate && onAppend && (_jsxs("div", { className: "ms-doc-reader-bar", role: "group", "aria-label": t('选区操作', 'Selection'), style: { top: candidate.top, left: candidate.left }, children: [_jsx("button", { type: "button", className: "ms-doc-reader-bar-add", onMouseDown: e => { e.preventDefault(); e.stopPropagation(); addCandidate(); }, onClick: e => { if (e.detail === 0)
                            addCandidate(); }, children: candidate.mode === 'pick' ? objectButtonLabel(candidate.kind, zh) : t('添加到对话', 'Add to chat') }), showAside && _jsx("span", { className: "ms-doc-reader-bar-rule", "aria-hidden": "true" }), candidate.mode === 'pick' && candidate.hasParent && (_jsx("button", { type: "button", onMouseDown: e => { e.preventDefault(); e.stopPropagation(); postToFrame({ type: 'ms-doc-pick-step', dir: 'parent' }); }, onClick: e => { if (e.detail === 0)
                            postToFrame({ type: 'ms-doc-pick-step', dir: 'parent' }); }, children: t('选父级', 'Parent') })), candidate.mode === 'pick' && candidate.hasInner && (_jsx("button", { type: "button", onMouseDown: e => { e.preventDefault(); e.stopPropagation(); postToFrame({ type: 'ms-doc-pick-step', dir: 'inner' }); }, onClick: e => { if (e.detail === 0)
                            postToFrame({ type: 'ms-doc-pick-step', dir: 'inner' }); }, children: t('返回子级', 'Inner') }))] }))] }));
});
/**
 * Open the page in a browser tab, the way an editor's “Open in browser” does.
 * The blob URL is kept alive long enough for the new tab to load it.
 */
export function openDocument(html) {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
/** Parse the host colour tokens; unknown values fall back to the OS scheme. */
function hostTheme() {
    const read = (input) => {
        const value = input.trim();
        if (value.length === 0)
            return undefined;
        if (value.startsWith('#')) {
            const hex = value.slice(1);
            const full = hex.length === 3 ? [...hex].map(char => char + char).join('') : hex;
            if (full.length < 6)
                return undefined;
            const channels = [0, 2, 4].map(at => Number.parseInt(full.slice(at, at + 2), 16));
            if (channels.some(Number.isNaN))
                return undefined;
            return (channels[0] * 0.299 + channels[1] * 0.587 + channels[2] * 0.114) / 255;
        }
        const rgb = /rgba?\(([^)]+)\)/.exec(value);
        if (rgb === null)
            return undefined;
        const channels = (rgb[1] ?? '').split(/[\s,/]+/).slice(0, 3).map(Number);
        if (channels.length < 3 || channels.some(Number.isNaN))
            return undefined;
        return (channels[0] * 0.299 + channels[1] * 0.587 + channels[2] * 0.114) / 255;
    };
    try {
        const root = getComputedStyle(document.documentElement);
        const token = read(root.getPropertyValue('--dsw-alias-bg-base'));
        const page = read(getComputedStyle(document.body).backgroundColor);
        const luminance = token ?? page;
        if (luminance !== undefined)
            return luminance < 0.5 ? 'dark' : 'light';
    }
    catch { /* A host without computed styles still gets a readable page. */ }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches === true ? 'dark' : 'light';
}
function isBlankDoc(doc) {
    return doc.blocks.every(block => block.kind === 'paragraph' && block.leaf.runs.every(run => 'break' in run ? false : run.text.trim().length === 0));
}
/**
 * Pin the page to the studio's theme, inject reader-only highlight styles, and
 * send external links to a new tab so a click never replaces the document.
 */
function prepareReaderHtml(html, doc, zh) {
    const theme = hostTheme();
    let out = html
        .replace('<html ', `<html data-doc-theme="${theme}" `)
        .replace('</style>', `${READER_EXTRA_CSS}</style>`)
        .replace(/<a ([^>]*href="(?:https?:|mailto:))/gi, '<a target="_blank" rel="noopener noreferrer" $1');
    if (isBlankDoc(doc)) {
        const hint = zh
            ? '<div class="doc-empty-hint"><strong>准备开始创作</strong>在左侧向写作助手描述你想生成的文档，AI 会自动排版出色彩丰富、层次清晰的 HTML 页面。<br>生成后，选中同一段落中的文字可直接「人工修改」，或「添加到对话」继续局部修改。</div>'
            : '<div class="doc-empty-hint"><strong>Ready to create</strong>Describe the document you want in the chat panel. Select text in one paragraph to edit it yourself, or add any passage to the chat.</div>';
        out = out.replace('<div class="doc-content">', `<div class="doc-content">${hint}`);
    }
    return out;
}
/**
 * Patch an already-loaded reader iframe document in place so same-document
 * updates (AI edits, manual edits, undo/redo) never flash a skeleton, reload
 * the iframe, or jump the scroll position back to the top.
 *
 * Returns `false` when the iframe is not yet populated (e.g. initial load or
 * a DOM environment that does not parse `srcDoc`), so the caller can fall back
 * to setting `srcDoc`.
 */
function syncElementSlot(parent, selector, nextParent, before, idoc) {
    const cur = parent.querySelector(selector);
    const next = nextParent.querySelector(selector);
    if (!cur && !next)
        return;
    if (cur && !next) {
        cur.remove();
        return;
    }
    if (!cur && next) {
        const safeBefore = before && before.parentNode === parent ? before : null;
        parent.insertBefore(idoc.importNode(next, true), safeBefore);
        return;
    }
    if (cur && next && cur.outerHTML !== next.outerHTML) {
        cur.replaceWith(idoc.importNode(next, true));
    }
}
const TRANSIENT_ATTRS_RE = /\sdata-(?:attached|picked)(?:="[^"]*")?/g;
function normalizedOuterHtml(el) {
    return el.outerHTML.replace(TRANSIENT_ATTRS_RE, '');
}
function sameBlockElement(existing, nextEl, prevBlockRevs, nextBlockRevs) {
    const blockId = existing.dataset?.block;
    if (blockId && prevBlockRevs && nextBlockRevs) {
        const prevRev = prevBlockRevs.get(blockId);
        const nextRev = nextBlockRevs.get(blockId);
        if (prevRev !== undefined && prevRev === nextRev && existing.tagName === nextEl.tagName) {
            return true;
        }
    }
    if (existing.outerHTML === nextEl.outerHTML)
        return true;
    return normalizedOuterHtml(existing) === normalizedOuterHtml(nextEl);
}
function syncElementAttributes(cur, next) {
    const nextNames = new Set();
    for (const attr of Array.from(next.attributes)) {
        if (attr.name === 'data-attached' || attr.name === 'data-picked')
            continue;
        nextNames.add(attr.name);
        if (cur.getAttribute(attr.name) !== attr.value)
            cur.setAttribute(attr.name, attr.value);
    }
    for (const attr of Array.from(cur.attributes)) {
        if (attr.name === 'data-attached' || attr.name === 'data-picked')
            continue;
        if (!nextNames.has(attr.name))
            cur.removeAttribute(attr.name);
    }
}
/** Patch a PPTX `<section class="doc-slide-card">` in place without tearing down unchanged blocks/images. */
function patchSlideCardInPlace(existing, nextEl, idoc, prevBlockRevs, nextBlockRevs) {
    const curStage = existing.querySelector('.doc-slide-stage');
    const nextStage = nextEl.querySelector('.doc-slide-stage');
    if (!curStage || !nextStage)
        return false;
    syncElementAttributes(existing, nextEl);
    // Update slide number badge textContent in place (so adding/deleting slides never rebuilds untouched slides)
    const curNum = existing.querySelector('.doc-slide-num');
    const nextNum = nextEl.querySelector('.doc-slide-num');
    if (curNum && nextNum && curNum.textContent !== nextNum.textContent) {
        curNum.textContent = nextNum.textContent;
    }
    // Sync topbar metadata (e.g. layout badge, bg dot) without disturbing slide stage
    const curTop = existing.querySelector('.doc-slide-topbar');
    const nextTop = nextEl.querySelector('.doc-slide-topbar');
    if (curTop && nextTop && normalizedOuterHtml(curTop) !== normalizedOuterHtml(nextTop)) {
        if (curNum && nextNum && curTop.children.length === nextTop.children.length) {
            for (let i = 0; i < curTop.children.length; i++) {
                const c = curTop.children[i];
                const n = nextTop.children[i];
                if (c === curNum)
                    continue;
                if (normalizedOuterHtml(c) !== normalizedOuterHtml(n)) {
                    c.replaceWith(idoc.importNode(n, true));
                }
            }
        }
        else {
            curTop.replaceWith(idoc.importNode(nextTop, true));
        }
    }
    // Sync stage attributes (background, aspect-ratio, etc.) and diff inner .doc-slide-box / .doc-slide-flow / [data-block]
    syncElementAttributes(curStage, nextStage);
    const stageChildKey = (el, idx) => {
        if (el.classList.contains('doc-slide-flow'))
            return 'flow';
        if (el.dataset?.block)
            return `blk:${el.dataset.block}`;
        const firstBlock = el.querySelector('[data-block]')?.dataset.block;
        if (el.classList.contains('doc-slide-box'))
            return firstBlock ? `box:${firstBlock}` : `box-idx:${idx}`;
        return `idx:${idx}`;
    };
    const existingStageChildren = new Map();
    Array.from(curStage.children).forEach((child, idx) => {
        const el = child;
        existingStageChildren.set(stageChildKey(el, idx), el);
    });
    let curStageNode = curStage.firstChild;
    Array.from(nextStage.childNodes).forEach((nextChild, idx) => {
        if (nextChild.nodeType === 1) {
            const nextElChild = nextChild;
            const key = stageChildKey(nextElChild, idx);
            const existingChild = existingStageChildren.get(key);
            if (existingChild) {
                existingStageChildren.delete(key);
                if ((existingChild.classList.contains('doc-slide-box') && nextElChild.classList.contains('doc-slide-box'))
                    || (existingChild.classList.contains('doc-slide-flow') && nextElChild.classList.contains('doc-slide-flow'))) {
                    syncElementAttributes(existingChild, nextElChild);
                    diffContentChildren(existingChild, nextElChild, idoc, prevBlockRevs, nextBlockRevs);
                    if (existingChild === curStageNode)
                        curStageNode = curStageNode.nextSibling;
                    else
                        curStage.insertBefore(existingChild, curStageNode);
                    return;
                }
                if (sameBlockElement(existingChild, nextElChild, prevBlockRevs, nextBlockRevs)) {
                    if (existingChild === curStageNode)
                        curStageNode = curStageNode.nextSibling;
                    else
                        curStage.insertBefore(existingChild, curStageNode);
                    return;
                }
            }
        }
        curStage.insertBefore(idoc.importNode(nextChild, true), curStageNode);
    });
    while (curStageNode) {
        const n = curStageNode.nextSibling;
        curStage.removeChild(curStageNode);
        curStageNode = n;
    }
    // Sync speaker notes footer in place
    syncElementSlot(existing, '.doc-slide-notes', nextEl, null, idoc);
    return true;
}
function diffContentChildren(curContent, nextContent, idoc, prevBlockRevs, nextBlockRevs) {
    const existingByKey = new Map();
    for (const child of Array.from(curContent.children)) {
        const el = child;
        const key = el.dataset?.block ?? el.dataset?.slideFrame;
        if (key && !existingByKey.has(key))
            existingByKey.set(key, el);
    }
    let curNode = curContent.firstChild;
    for (const nextChild of Array.from(nextContent.childNodes)) {
        if (nextChild.nodeType === 1) {
            const nextEl = nextChild;
            const key = nextEl.dataset?.block ?? nextEl.dataset?.slideFrame;
            if (key) {
                const existing = existingByKey.get(key);
                if (existing) {
                    if (existing.dataset?.slideFrame && nextEl.dataset?.slideFrame) {
                        if (patchSlideCardInPlace(existing, nextEl, idoc, prevBlockRevs, nextBlockRevs)) {
                            existingByKey.delete(key);
                            if (existing === curNode)
                                curNode = curNode.nextSibling;
                            else
                                curContent.insertBefore(existing, curNode);
                            continue;
                        }
                    }
                    else if (sameBlockElement(existing, nextEl, prevBlockRevs, nextBlockRevs)) {
                        existingByKey.delete(key);
                        if (existing === curNode) {
                            curNode = curNode.nextSibling;
                        }
                        else {
                            curContent.insertBefore(existing, curNode);
                        }
                        continue;
                    }
                }
            }
            if (curNode && curNode.nodeType === 1 && sameBlockElement(curNode, nextEl, prevBlockRevs, nextBlockRevs)) {
                curNode = curNode.nextSibling;
                continue;
            }
        }
        else if (curNode && curNode.nodeType === nextChild.nodeType && curNode.textContent === nextChild.textContent) {
            curNode = curNode.nextSibling;
            continue;
        }
        curContent.insertBefore(idoc.importNode(nextChild, true), curNode);
    }
    while (curNode) {
        const next = curNode.nextSibling;
        curContent.removeChild(curNode);
        curNode = next;
    }
}
export function patchIframeDocument(idoc, nextHtml, prevBlockRevs, nextBlockRevs) {
    if (typeof DOMParser === 'undefined' || !idoc.head || !idoc.body)
        return false;
    const curShell = idoc.querySelector('.doc-shell');
    const curSheet = curShell?.querySelector('.doc-sheet');
    const curContent = curSheet?.querySelector('.doc-content');
    if (!curShell || !curSheet || !curContent)
        return false;
    const parsed = new DOMParser().parseFromString(nextHtml, 'text/html');
    const nextShell = parsed.querySelector('.doc-shell');
    const nextSheet = nextShell?.querySelector('.doc-sheet');
    const nextContent = nextSheet?.querySelector('.doc-content');
    if (!nextShell || !nextSheet || !nextContent)
        return false;
    // 1. Capture scroll position and topmost visible block anchor before mutating DOM.
    const win = idoc.defaultView;
    const prevScrollX = win ? win.scrollX : idoc.documentElement.scrollLeft;
    const prevScrollY = win ? win.scrollY : idoc.documentElement.scrollTop;
    let anchorBlockId;
    let anchorTop = 0;
    if (prevScrollY > 4) {
        for (const el of Array.from(curContent.querySelectorAll('[data-block]'))) {
            const blockId = el.dataset?.block;
            if (!blockId)
                continue;
            const rect = el.getBoundingClientRect();
            if (rect.bottom > 8) {
                anchorBlockId = blockId;
                anchorTop = rect.top;
                break;
            }
        }
    }
    // 2. Sync root attributes without disturbing zoom inline style.
    for (const attr of ['lang', 'data-doc-style', 'data-doc-theme', 'data-doc-format']) {
        const val = parsed.documentElement.getAttribute(attr);
        if (val === null)
            idoc.documentElement.removeAttribute(attr);
        else if (idoc.documentElement.getAttribute(attr) !== val)
            idoc.documentElement.setAttribute(attr, val);
    }
    // 3. Sync <title> and <style> blocks only when changed.
    if (idoc.title !== parsed.title)
        idoc.title = parsed.title;
    const curStyles = Array.from(idoc.head.querySelectorAll('style'));
    const nextStyles = Array.from(parsed.head.querySelectorAll('style'));
    const stylesUnchanged = curStyles.length === nextStyles.length
        && curStyles.every((el, idx) => el.textContent === nextStyles[idx].textContent);
    if (!stylesUnchanged) {
        for (let i = 0; i < nextStyles.length; i++) {
            const nextText = nextStyles[i].textContent ?? '';
            if (curStyles[i]) {
                if (curStyles[i].textContent !== nextText)
                    curStyles[i].textContent = nextText;
            }
            else {
                idoc.head.appendChild(idoc.importNode(nextStyles[i], true));
            }
        }
        for (let i = nextStyles.length; i < curStyles.length; i++) {
            curStyles[i].remove();
        }
    }
    // 4. Patch shell metadata, TOC, and block-diffed content in place.
    const nextTocAttr = nextShell.getAttribute('data-toc');
    if (nextTocAttr === null)
        curShell.removeAttribute('data-toc');
    else if (curShell.getAttribute('data-toc') !== nextTocAttr)
        curShell.setAttribute('data-toc', nextTocAttr);
    const prevScrollBehavior = idoc.documentElement.style.scrollBehavior;
    idoc.documentElement.style.scrollBehavior = 'auto';
    idoc.documentElement.classList.add('ms-patching');
    syncElementSlot(curShell, ':scope > .doc-toc', nextShell, curSheet, idoc);
    syncElementSlot(curSheet, ':scope > .doc-meta', nextSheet, curSheet.firstChild, idoc);
    const afterMeta = () => curSheet.querySelector(':scope > .doc-meta')?.nextSibling ?? curSheet.firstChild;
    syncElementSlot(curSheet, ':scope > .doc-doc-title', nextSheet, afterMeta(), idoc);
    const afterTitle = curSheet.querySelector(':scope > .doc-doc-title')?.nextSibling ?? afterMeta();
    syncElementSlot(curSheet, ':scope > .doc-toc-inline', nextSheet, afterTitle, idoc);
    diffContentChildren(curContent, nextContent, idoc, prevBlockRevs, nextBlockRevs);
    // 5. Restore viewport position so the reader stays anchored without jumping.
    let targetY = prevScrollY;
    const applyScroll = () => {
        if (!win || typeof win.scrollTo !== 'function')
            return;
        if (Math.abs(win.scrollY - targetY) > 0.5 || Math.abs(win.scrollX - prevScrollX) > 0.5) {
            win.scrollTo(prevScrollX, targetY);
        }
    };
    if (win && typeof win.scrollTo === 'function') {
        if (prevScrollY > 4 && anchorBlockId) {
            const nextAnchor = Array.from(curContent.querySelectorAll('[data-block]'))
                .find(el => el.dataset?.block === anchorBlockId);
            if (nextAnchor) {
                const delta = nextAnchor.getBoundingClientRect().top - anchorTop;
                if (Math.abs(delta) > 0.5) {
                    targetY = Math.max(0, win.scrollY + delta);
                }
            }
        }
        applyScroll();
    }
    const finishPatch = () => {
        idoc.documentElement.classList.remove('ms-patching');
        // content-visibility:auto comes back here. A replaced HTML block can briefly
        // collapse to its intrinsic placeholder, which clamps the iframe to the top.
        idoc.documentElement.style.scrollBehavior = 'auto';
        applyScroll();
    };
    if (win && typeof win.requestAnimationFrame === 'function' && (prevScrollY > 4 || prevScrollX > 0)) {
        let userScrolled = false;
        const onUser = () => { userScrolled = true; };
        win.addEventListener?.('wheel', onUser, { passive: true, capture: true });
        win.addEventListener?.('touchstart', onUser, { passive: true, capture: true });
        win.addEventListener?.('pointerdown', onUser, { passive: true, capture: true });
        win.addEventListener?.('keydown', onUser, { passive: true, capture: true });
        const stopWatching = () => {
            win.removeEventListener?.('wheel', onUser, true);
            win.removeEventListener?.('touchstart', onUser, true);
            win.removeEventListener?.('pointerdown', onUser, true);
            win.removeEventListener?.('keydown', onUser, true);
            idoc.documentElement.style.scrollBehavior = prevScrollBehavior;
        };
        win.requestAnimationFrame(() => {
            if (!userScrolled)
                applyScroll();
            finishPatch();
            let frames = 0;
            const pin = () => {
                if (userScrolled) {
                    stopWatching();
                    return;
                }
                applyScroll();
                frames += 1;
                if (frames < 8)
                    win.requestAnimationFrame(pin);
                else
                    stopWatching();
            };
            win.requestAnimationFrame(pin);
        });
    }
    else {
        finishPatch();
        idoc.documentElement.style.scrollBehavior = prevScrollBehavior;
    }
    return true;
}
function hoverLabel(el, zh) {
    const tag = el.nodeName.toLowerCase();
    if (tag === 'img')
        return zh ? '图片' : 'Image';
    if (tag === 'td' || tag === 'th') {
        const table = el.closest('table');
        if (table) {
            const grid = buildDomTableGrid(table);
            const entry = grid.findCell(el);
            if (entry)
                return zh ? `表格 · 第 ${entry.originRow + 1} 行 第 ${entry.originCol + 1} 列` : `Table · R${entry.originRow + 1}C${entry.originCol + 1}`;
        }
        return zh ? '表格单元格' : 'Table cell';
    }
    if (tag === 'table')
        return zh ? '表格' : 'Table';
    if (tag === 'svg')
        return zh ? 'SVG 图表' : 'SVG graphic';
    if (tag === 'pre')
        return zh ? '代码块' : 'Code';
    if (tag === 'p')
        return zh ? '段落' : 'Paragraph';
    if (/^h[1-6]$/.test(tag))
        return zh ? `标题 (${tag.toUpperCase()})` : `Heading (${tag.toUpperCase()})`;
    if (tag === 'ul' || tag === 'ol')
        return zh ? '列表' : 'List';
    const kind = classifyObject(el);
    switch (kind) {
        case 'card': return zh ? '卡片' : 'Card';
        case 'grid': return zh ? '区块组' : 'Grid';
        case 'callout': return zh ? '提示块' : 'Callout';
        case 'hero': return zh ? '封面块' : 'Cover';
        default: return zh ? '区块' : 'Block';
    }
}
function tableScopeLabel(picked, zh) {
    switch (picked.scope) {
        case 'row': return zh ? `添加第 ${picked.rowIndex + 1} 行到对话` : `Add row ${picked.rowIndex + 1}`;
        case 'col': return zh ? `添加第 ${picked.colIndex + 1} 列到对话` : `Add col ${picked.colIndex + 1}`;
        case 'cell': return zh ? '添加单元格到对话' : 'Add cell';
        default: return zh ? '添加表格到对话' : 'Add table to chat';
    }
}
export const DocReader = React.memo(React.forwardRef(function DocReader({ api, doc, title, zh, zoom = 100, ranges = [], images = [], pickMode = false, onPickModeChange, onLayoutIssue, onAppend, onManualEdit }, ref) {
    const t = (cn, en) => zh ? cn : en;
    const [state, setState] = useState('loading');
    const [bar, setBar] = useState();
    const [pickedImage, setPickedImage] = useState();
    const [pickedBlock, setPickedBlock] = useState();
    const [pickedTable, setPickedTable] = useState();
    const [lightbox, setLightbox] = useState();
    const [notice, setNotice] = useState('');
    const [sameLevel, setSameLevel] = useState(false);
    const [textEdit, setTextEdit] = useState();
    const [savingEdit, setSavingEdit] = useState(false);
    const containerRef = useRef(null);
    const frameRef = useRef(null);
    const bookmarkRef = useRef(undefined);
    const docRef = useRef(doc);
    const rangesRef = useRef(ranges);
    const imagesRef = useRef(images);
    const onAppendRef = useRef(onAppend);
    const onLayoutIssueRef = useRef(onLayoutIssue);
    const onPickModeChangeRef = useRef(onPickModeChange);
    const pickModeRef = useRef(pickMode);
    const pickedImageRef = useRef(undefined);
    const pickedBlockRef = useRef(undefined);
    const pickedTableRef = useRef(undefined);
    const quotingRef = useRef(false);
    const editingRef = useRef(false);
    const barPos = useRef(undefined);
    const loadedWorkIdRef = useRef(undefined);
    const stateRef = useRef(state);
    const bindFrameRef = useRef(() => { });
    const pendingScrollRef = useRef(undefined);
    stateRef.current = state;
    docRef.current = doc;
    rangesRef.current = ranges;
    imagesRef.current = images;
    onAppendRef.current = onAppend;
    onLayoutIssueRef.current = onLayoutIssue;
    onPickModeChangeRef.current = onPickModeChange;
    pickModeRef.current = pickMode;
    pickedImageRef.current = pickedImage;
    pickedBlockRef.current = pickedBlock;
    pickedTableRef.current = pickedTable;
    const frameDoc = () => {
        try {
            return frameRef.current?.contentDocument ?? undefined;
        }
        catch {
            return undefined;
        }
    };
    const contentRoot = () => frameDoc()?.querySelector('.doc-content') ?? undefined;
    const syncHighlights = useCallback(() => {
        const idoc = frameDoc();
        const root = contentRoot();
        if (!idoc || !root)
            return;
        const curPickedImage = pickedImageRef.current;
        const curPickedBlock = pickedBlockRef.current;
        const curPickedTable = pickedTableRef.current;
        for (const el of Array.from(root.querySelectorAll('[data-picked]'))) {
            delete el.dataset.picked;
        }
        const attachedAssets = new Set(imagesRef.current.map(item => item.assetId));
        const attachedBlocks = new Set(imagesRef.current.map(item => item.blockId));
        for (const img of Array.from(root.querySelectorAll('img'))) {
            const assetId = img.dataset.asset ?? '';
            const blockEl = img.closest('[data-block]');
            const blockId = blockEl?.dataset.block ?? '';
            const src = img.currentSrc || img.getAttribute('src') || '';
            const domPath = blockEl?.hasAttribute('data-html') ? computeElementLocator(blockEl, img) : undefined;
            const key = domPath ? `${blockId}:${domPath.path.join('.')}` : (assetId || `${blockId}:${src}`);
            const isAttached = (assetId && attachedAssets.has(assetId)) || (!assetId && blockId && attachedBlocks.has(blockId));
            if (isAttached)
                img.dataset.attached = '';
            else
                delete img.dataset.attached;
            if (curPickedImage?.key === key)
                img.dataset.picked = '';
        }
        const attachedTableBlocks = new Set(rangesRef.current.filter(r => r.leafId === r.blockId).map(r => r.blockId));
        for (const table of Array.from(root.querySelectorAll('table'))) {
            const blockId = table.closest('[data-block]')?.dataset.block ?? '';
            if (blockId && attachedTableBlocks.has(blockId))
                table.dataset.attached = '';
            else
                delete table.dataset.attached;
        }
        if (curPickedBlock?.element && root.contains(curPickedBlock.element)) {
            curPickedBlock.element.dataset.picked = '';
        }
        if (curPickedTable && root.contains(curPickedTable.table)) {
            const grid = buildDomTableGrid(curPickedTable.table);
            if (curPickedTable.scope === 'table') {
                curPickedTable.table.dataset.picked = '';
            }
            else if (curPickedTable.scope === 'row') {
                const tr = grid.rows[curPickedTable.rowIndex];
                if (tr)
                    tr.dataset.picked = '';
            }
            else if (curPickedTable.scope === 'col') {
                for (const cell of grid.cellsInCol(curPickedTable.colIndex))
                    cell.dataset.picked = '';
            }
            else {
                const cell = grid.grid[curPickedTable.rowIndex]?.[curPickedTable.colIndex]?.cell;
                if (cell)
                    cell.dataset.picked = '';
            }
        }
        const win = idoc.defaultView;
        const registry = win?.CSS?.highlights;
        const HighlightCtor = win?.Highlight ?? globalThis.Highlight;
        if (!registry || !HighlightCtor)
            return;
        const found = rangesRef.current
            .map(anchor => findHighlight(root, docRef.current.blocks, anchor))
            .filter((r) => r !== undefined);
        if (found.length > 0)
            registry.set('doc-ref', new HighlightCtor(...found));
        else
            registry.delete('doc-ref');
    }, []);
    useImperativeHandle(ref, () => ({
        reveal(id) {
            const root = contentRoot();
            if (!root)
                return;
            const anchor = rangesRef.current.find(item => item.rangeId === id);
            if (anchor) {
                const range = findHighlight(root, docRef.current.blocks, anchor);
                if (range) {
                    selectRange(range);
                    const target = range.startContainer.nodeType === 1
                        ? range.startContainer
                        : range.startContainer.parentElement;
                    target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                }
                return;
            }
            const image = imagesRef.current.find(item => item.refId === id);
            if (image) {
                const img = root.querySelector(`img[data-asset="${CSS.escape(image.assetId)}"]`)
                    ?? root.querySelector(`[data-block="${CSS.escape(image.blockId)}"] img`);
                img?.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }
        },
    }));
    const prevBlockRevsRef = useRef(new Map());
    useEffect(() => {
        let alive = true;
        const sameWork = loadedWorkIdRef.current === doc.workId
            && stateRef.current !== 'loading'
            && stateRef.current !== 'error';
        if (!sameWork) {
            prevBlockRevsRef.current = new Map();
            setState('loading');
            setBar(undefined);
            setSameLevel(false);
            setTextEdit(undefined);
            setSavingEdit(false);
            editingRef.current = false;
            setPickedImage(undefined);
            setPickedBlock(undefined);
            setPickedTable(undefined);
        }
        const nextBlockRevs = new Map(doc.blocks.map(b => [b.id, b.revision]));
        void documentHtml(api, doc, title, { annotate: true, trusted: true }).then(html => {
            if (!alive)
                return;
            const nextHtml = prepareReaderHtml(html, doc, zh);
            if (sameWork) {
                bookmarkRef.current = undefined;
                setBar(undefined);
                setSameLevel(false);
                setTextEdit(undefined);
                setSavingEdit(false);
                editingRef.current = false;
                setPickedImage(undefined);
                setPickedBlock(undefined);
                setPickedTable(undefined);
                const idoc = frameDoc();
                if (idoc && patchIframeDocument(idoc, nextHtml, prevBlockRevsRef.current, nextBlockRevs)) {
                    prevBlockRevsRef.current = nextBlockRevs;
                    bindFrameRef.current();
                    return;
                }
                // Fallback to srcDoc reload when the iframe DOM isn't ready yet,
                // preserving the current scroll offset across the reload.
                const win = idoc?.defaultView;
                if (win && (win.scrollX > 0 || win.scrollY > 0)) {
                    pendingScrollRef.current = { x: win.scrollX, y: win.scrollY };
                }
            }
            loadedWorkIdRef.current = doc.workId;
            prevBlockRevsRef.current = nextBlockRevs;
            setState(nextHtml);
        }, () => {
            if (!alive)
                return;
            loadedWorkIdRef.current = undefined;
            prevBlockRevsRef.current = new Map();
            setState('error');
        });
        return () => { alive = false; };
    }, [api, doc, title, zh]);
    const measureBar = useCallback((rect) => {
        const container = containerRef.current;
        const frame = frameRef.current;
        if (!container || !frame)
            return;
        const cBox = container.getBoundingClientRect();
        const fBox = frame.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
            setBar(undefined);
            return;
        }
        const rawTop = fBox.top - cBox.top + rect.top - 50;
        const top = Math.max(8, Math.min(cBox.height - 52, rawTop < 8 ? fBox.top - cBox.top + rect.bottom + 8 : rawTop));
        const half = Math.min(170, Math.max(8, cBox.width / 2));
        const center = fBox.left - cBox.left + rect.left + rect.width / 2;
        const left = Math.max(half, Math.min(Math.max(half, cBox.width - half), center));
        const pos = { top: Math.round(top), left: Math.round(left) };
        barPos.current = pos;
        setBar(prev => (prev && prev.top === pos.top && prev.left === pos.left ? prev : pos));
    }, []);
    const updateSelection = useCallback((computeEditable = true) => {
        if (editingRef.current)
            return;
        const root = contentRoot();
        if (!root) {
            setBar(undefined);
            setSameLevel(false);
            return;
        }
        const range = paperRange(root);
        if (range && !range.collapsed && range.toString().trim().length > 0) {
            bookmarkRef.current = range.cloneRange();
            if (pickedImageRef.current)
                setPickedImage(undefined);
            if (pickedBlockRef.current)
                setPickedBlock(undefined);
            if (pickedTableRef.current)
                setPickedTable(undefined);
            if (computeEditable) {
                let editable = false;
                try {
                    if (sameLevelTextHost(root, range)) {
                        editable = captureRanges(root, docRef.current.blocks, range, [], zh).length === 1;
                    }
                }
                catch {
                    editable = false;
                }
                setSameLevel(editable);
            }
            const rect = range.getBoundingClientRect();
            const box = (rect.width === 0 && rect.height === 0 ? range.getClientRects()[0] : undefined) ?? rect;
            if (box.width === 0 && box.height === 0) {
                measureBar({ top: 48, left: 48, width: 120, height: 20, right: 168, bottom: 68, x: 48, y: 48, toJSON() { return {}; } });
            }
            else
                measureBar(box);
            return;
        }
        bookmarkRef.current = undefined;
        setSameLevel(false);
        if (!pickedImageRef.current && !pickedBlockRef.current && !pickedTableRef.current)
            setBar(undefined);
    }, [measureBar, zh]);
    const quoteCurrent = useCallback(async () => {
        if (quotingRef.current)
            return;
        quotingRef.current = true;
        const append = onAppendRef.current;
        const root = contentRoot();
        if (!append || !root) {
            quotingRef.current = false;
            return;
        }
        setNotice('');
        try {
            const picked = pickedImageRef.current;
            if (picked) {
                const block = docRef.current.blocks.find(b => b.id === picked.blockId);
                if (!block)
                    return;
                const pickedKey = picked.domPath ? `${block.id}:${picked.domPath.path.join('.')}` : block.id;
                if (imagesRef.current.some(item => (item.domPath ? `${item.blockId}:${item.domPath.path.join('.')}` : item.blockId) === pickedKey)) {
                    throw new Error(t('该图片已引用', 'Image already attached'));
                }
                if (imagesRef.current.length >= 4) {
                    throw new Error(t('最多引用 4 张图', 'Limit: four images'));
                }
                const ordinal = [1, 2, 3, 4].find(n => !imagesRef.current.some(item => item.ordinal === n));
                if (block.kind === 'image' && picked.assetId) {
                    const asset = await api.getDocAsset(docRef.current.workId, block.assetId);
                    setPickedImage(undefined);
                    setBar(undefined);
                    append([], [{ ...asset, alt: block.alt, ordinal, refId: docId(), blockId: block.id, baseRevision: block.revision }]);
                    return;
                }
                if (block.kind === 'html') {
                    const mimeMatch = /^data:(image\/(?:png|jpeg|webp));base64,/i.exec(picked.src);
                    const mime = (mimeMatch?.[1]?.toLowerCase() ?? 'image/png');
                    const refId = docId();
                    const imageRef = {
                        refId,
                        ordinal,
                        blockId: block.id,
                        baseRevision: block.revision,
                        assetId: picked.assetId || block.id,
                        sha256: picked.assetId && /^[a-f0-9]{64}$/i.test(picked.assetId) ? picked.assetId.toLowerCase() : '0'.repeat(64),
                        mime,
                        width: Math.max(1, Math.round(picked.width)),
                        height: Math.max(1, Math.round(picked.height)),
                        alt: picked.alt,
                        ...(picked.domPath ? { domPath: picked.domPath } : {}),
                    };
                    const inlineUrls = picked.src ? new Map([[refId, picked.src]]) : undefined;
                    setPickedImage(undefined);
                    setBar(undefined);
                    append([], [imageRef], inlineUrls);
                    return;
                }
                return;
            }
            const tbl = pickedTableRef.current;
            if (tbl) {
                const block = docRef.current.blocks.find(b => b.id === tbl.blockId);
                if (!block)
                    return;
                const anchor = captureTableScopeAnchor(root, block, tbl.table, tbl.scope, tbl.rowIndex, tbl.colIndex, rangesRef.current, zh);
                if (!anchor)
                    throw new Error(t('该表格选区为空，无法引用', 'This table selection is empty'));
                const kind = tbl.scope === 'row' ? 'table-row' : tbl.scope === 'col' ? 'table-col' : tbl.scope === 'cell' ? 'table-cell' : 'table';
                setPickedTable(undefined);
                setBar(undefined);
                append([anchor], [], undefined, new Map([[anchor.rangeId, kind]]));
                return;
            }
            const obj = pickedBlockRef.current;
            if (obj) {
                const block = docRef.current.blocks.find(b => b.id === obj.blockId);
                if (!block)
                    return;
                const anchors = captureElementAnchors(root, block, obj.element, rangesRef.current, zh);
                if (anchors.length === 0)
                    throw new Error(t('该区块为空，无法引用', 'This block is empty'));
                setPickedBlock(undefined);
                setBar(undefined);
                append(anchors, [], undefined, new Map(anchors.map(a => [a.rangeId, obj.kind])));
                return;
            }
            const range = paperRange(root) ?? bookmarkRef.current;
            if (!range || range.collapsed)
                throw new Error(t('请先选中文字或图片', 'Select text or an image first'));
            const selected = captureRanges(root, docRef.current.blocks, range, rangesRef.current, zh);
            if (!selected.length)
                throw new Error(t('请先选中正文中的文字', 'Select text inside the document'));
            frameDoc()?.getSelection()?.removeAllRanges();
            bookmarkRef.current = undefined;
            setBar(undefined);
            append(selected, []);
        }
        catch (error) {
            setNotice(error instanceof Error ? error.message : String(error));
        }
        finally {
            quotingRef.current = false;
        }
    }, [api, zh]);
    const lastProbedRevRef = useRef('');
    const bindFrame = useCallback(() => {
        const idoc = frameDoc();
        if (!idoc)
            return;
        idoc.documentElement.style.zoom = zoom === 100 ? '' : `${zoom}%`;
        syncHighlights();
        const root = contentRoot();
        const revKey = `${docRef.current.workId}:${docRef.current.revision}:${zh ? 'zh' : 'en'}`;
        if (root && onLayoutIssueRef.current && lastProbedRevRef.current !== revKey) {
            lastProbedRevRef.current = revKey;
            onLayoutIssueRef.current(probeReaderLayout(root, zh));
        }
    }, [syncHighlights, zoom, zh]);
    bindFrameRef.current = bindFrame;
    useEffect(() => {
        const idoc = frameDoc();
        if (!idoc)
            return;
        idoc.documentElement.style.zoom = zoom === 100 ? '' : `${zoom}%`;
    }, [zoom, state]);
    useEffect(() => {
        syncHighlights();
    }, [ranges, images, pickedImage, pickedBlock, pickedTable, state, syncHighlights]);
    useEffect(() => {
        if (!lightbox)
            return;
        const onKey = (event) => {
            if (event.key === 'Escape')
                setLightbox(undefined);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [lightbox]);
    useEffect(() => {
        if (state === 'loading' || state === 'error')
            return;
        let cleanup;
        const attach = (fromLoad = false) => {
            cleanup?.();
            const idoc = frameDoc();
            if (!idoc)
                return;
            bindFrame();
            if (fromLoad && pendingScrollRef.current && idoc.defaultView && typeof idoc.defaultView.scrollTo === 'function') {
                const { x, y } = pendingScrollRef.current;
                pendingScrollRef.current = undefined;
                const prevBehavior = idoc.documentElement.style.scrollBehavior;
                idoc.documentElement.style.scrollBehavior = 'auto';
                const pin = () => { idoc.defaultView?.scrollTo(x, y); };
                pin();
                if (typeof idoc.defaultView.requestAnimationFrame === 'function') {
                    let frames = 0;
                    const again = () => {
                        pin();
                        frames += 1;
                        if (frames < 8)
                            idoc.defaultView?.requestAnimationFrame(again);
                        else
                            idoc.documentElement.style.scrollBehavior = prevBehavior;
                    };
                    idoc.defaultView.requestAnimationFrame(again);
                }
                else {
                    idoc.documentElement.style.scrollBehavior = prevBehavior;
                }
            }
            let selRaf;
            let moveRaf;
            let scrollRaf;
            let pendingHoverTarget = null;
            let lastHoverTarget = null;
            const onPointerUp = () => {
                if (selRaf !== undefined) {
                    cancelAnimationFrame(selRaf);
                    selRaf = undefined;
                }
                updateSelection(true);
            };
            const onSelectionChange = () => {
                if (selRaf !== undefined)
                    return;
                selRaf = requestAnimationFrame(() => {
                    selRaf = undefined;
                    updateSelection(false);
                });
            };
            const onKeyDown = (event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                    if (editingRef.current)
                        return;
                    event.preventDefault();
                    void quoteCurrent();
                }
                else if (event.key === 'Escape') {
                    if (editingRef.current) {
                        event.preventDefault();
                        editingRef.current = false;
                        setTextEdit(undefined);
                        setSavingEdit(false);
                        return;
                    }
                    setBar(undefined);
                    setPickedImage(undefined);
                    setPickedBlock(undefined);
                    setPickedTable(undefined);
                    setLightbox(undefined);
                    if (pickModeRef.current)
                        onPickModeChangeRef.current?.(false);
                }
            };
            // Create a non-intrusive hover dashed-border overlay inside the iframe for pickMode.
            let overlay = idoc.querySelector('.ms-pick-overlay');
            if (!overlay) {
                overlay = idoc.createElement('div');
                overlay.className = 'ms-pick-overlay';
                const tag = idoc.createElement('span');
                tag.className = 'ms-pick-tag';
                overlay.append(tag);
                idoc.body.append(overlay);
            }
            const hideOverlay = () => {
                if (overlay)
                    overlay.style.display = 'none';
            };
            const resolveHoverTarget = (raw, rootEl) => {
                if (!raw || !rootEl.contains(raw))
                    return undefined;
                const el = raw;
                if (el.matches('img'))
                    return el;
                const cell = el.closest('td,th');
                if (cell && rootEl.contains(cell))
                    return cell;
                const obj = findObjectChain(el, rootEl);
                if (obj?.chain[0])
                    return obj.chain[0];
                const blockEl = el.closest('[data-block]');
                return blockEl && rootEl.contains(blockEl) && !blockEl.hasAttribute('data-slide') && !blockEl.hasAttribute('data-opaque') && blockEl.nodeName.toLowerCase() !== 'hr' ? blockEl : undefined;
            };
            const onMouseMove = (event) => {
                if (!pickModeRef.current || !overlay) {
                    hideOverlay();
                    lastHoverTarget = null;
                    return;
                }
                const target = event.target;
                if (target === lastHoverTarget)
                    return;
                pendingHoverTarget = target;
                if (moveRaf !== undefined)
                    return;
                moveRaf = requestAnimationFrame(() => {
                    moveRaf = undefined;
                    if (!pickModeRef.current || !overlay) {
                        hideOverlay();
                        lastHoverTarget = null;
                        return;
                    }
                    const nextTarget = pendingHoverTarget;
                    if (nextTarget === lastHoverTarget)
                        return;
                    lastHoverTarget = nextTarget;
                    const rootEl = contentRoot();
                    if (!rootEl) {
                        hideOverlay();
                        return;
                    }
                    const hit = resolveHoverTarget(nextTarget, rootEl);
                    if (!hit) {
                        hideOverlay();
                        return;
                    }
                    const rect = hit.getBoundingClientRect();
                    if (rect.width <= 0 || rect.height <= 0) {
                        hideOverlay();
                        return;
                    }
                    const label = hoverLabel(hit, zh);
                    overlay.style.display = 'block';
                    overlay.style.top = `${Math.round(rect.top)}px`;
                    overlay.style.left = `${Math.round(rect.left)}px`;
                    overlay.style.width = `${Math.round(rect.width)}px`;
                    overlay.style.height = `${Math.round(rect.height)}px`;
                    const tagEl = overlay.querySelector('.ms-pick-tag');
                    if (tagEl && tagEl.textContent !== label)
                        tagEl.textContent = label;
                });
            };
            const onMouseLeave = () => {
                lastHoverTarget = null;
                pendingHoverTarget = null;
                if (moveRaf !== undefined) {
                    cancelAnimationFrame(moveRaf);
                    moveRaf = undefined;
                }
                hideOverlay();
            };
            const onDblClick = (event) => {
                const target = event.target;
                if (target && target.nodeType === 1 && target.matches('img')) {
                    const img = target;
                    const src = img.currentSrc || img.getAttribute('src') || '';
                    if (src) {
                        event.preventDefault();
                        idoc.getSelection()?.removeAllRanges();
                        setBar(undefined);
                        setLightbox({ src, alt: img.getAttribute('alt') ?? '', actual: false });
                    }
                }
            };
            const onClick = (event) => {
                const target = event.target;
                if (pickModeRef.current) {
                    event.preventDefault();
                }
                const rootEl = contentRoot();
                const currentRange = rootEl ? paperRange(rootEl) : undefined;
                const hasTextSelection = Boolean(currentRange && !currentRange.collapsed && currentRange.toString().trim().length > 0);
                const targetEl = target && target.nodeType === 1 ? target : null;
                const clickedImg = targetEl?.matches('img')
                    ? targetEl
                    : (!hasTextSelection && !targetEl?.closest('figcaption')
                        ? targetEl?.closest('figure[data-block]')?.querySelector('img') ?? null
                        : null);
                if (clickedImg) {
                    const img = clickedImg;
                    const blockEl = img.closest('[data-block]');
                    const blockId = blockEl?.dataset.block;
                    if (blockId && blockEl) {
                        const assetId = img.dataset.asset;
                        const src = img.currentSrc || img.getAttribute('src') || '';
                        const domPath = blockEl.hasAttribute('data-html') ? computeElementLocator(blockEl, img) : undefined;
                        idoc.getSelection()?.removeAllRanges();
                        bookmarkRef.current = undefined;
                        setPickedBlock(undefined);
                        setPickedTable(undefined);
                        setPickedImage({
                            key: domPath ? `${blockId}:${domPath.path.join('.')}` : (assetId || `${blockId}:${img.getAttribute('src') ?? ''}`),
                            blockId,
                            assetId,
                            domPath,
                            src,
                            alt: img.getAttribute('alt') ?? '',
                            width: img.naturalWidth || img.width || 1,
                            height: img.naturalHeight || img.height || 1,
                        });
                        measureBar(img.getBoundingClientRect());
                        return;
                    }
                }
                // Clicking a table cell without dragging text selects that table with Cell / Row / Col / Table switcher.
                if (!hasTextSelection && rootEl && target && target.nodeType === 1
                    && (pickModeRef.current || !target.closest('a, button, input, select, textarea'))) {
                    const cell = target.closest('td,th');
                    const table = cell?.closest('table');
                    const blockEl = table?.closest('[data-block]');
                    const blockId = blockEl?.dataset.block;
                    if (cell && table && blockEl && blockId && rootEl.contains(table)) {
                        const grid = buildDomTableGrid(table);
                        const entry = grid.findCell(cell);
                        if (entry) {
                            bookmarkRef.current = undefined;
                            setPickedImage(undefined);
                            setPickedBlock(undefined);
                            setPickedTable({
                                blockId,
                                table,
                                rowIndex: entry.originRow,
                                colIndex: entry.originCol,
                                rowCount: grid.rows.length,
                                colCount: grid.colCount,
                                scope: 'table',
                            });
                            const rect = table.getBoundingClientRect();
                            measureBar(rect.width === 0 && rect.height === 0 ? cell.getBoundingClientRect() : rect);
                            return;
                        }
                    }
                    // Clicking an HTML object block (card, stat grid, callout, SVG, code, etc.) or any block in pickMode.
                    const found = findObjectChain(target, rootEl);
                    if (found) {
                        const [element, ...parents] = found.chain;
                        bookmarkRef.current = undefined;
                        setPickedImage(undefined);
                        setPickedTable(undefined);
                        setPickedBlock({ blockId: found.blockId, element: element, kind: classifyObject(element), parents, history: [] });
                        measureBar(element.getBoundingClientRect());
                        return;
                    }
                    if (pickModeRef.current) {
                        const blockEl2 = target.closest('[data-block]');
                        const bid = blockEl2?.dataset.block;
                        if (blockEl2 && bid && rootEl.contains(blockEl2) && !blockEl2.hasAttribute('data-slide') && !blockEl2.hasAttribute('data-opaque') && blockEl2.nodeName.toLowerCase() !== 'hr') {
                            bookmarkRef.current = undefined;
                            setPickedImage(undefined);
                            setPickedTable(undefined);
                            setPickedBlock({ blockId: bid, element: blockEl2, kind: classifyObject(blockEl2), parents: [], history: [] });
                            measureBar(blockEl2.getBoundingClientRect());
                            return;
                        }
                    }
                }
                setPickedImage(undefined);
                setPickedBlock(undefined);
                setPickedTable(undefined);
            };
            const onScroll = () => {
                hideOverlay();
                if (scrollRaf !== undefined)
                    return;
                scrollRaf = requestAnimationFrame(() => {
                    scrollRaf = undefined;
                    if (bookmarkRef.current)
                        measureBar(bookmarkRef.current.getBoundingClientRect());
                    else
                        setBar(undefined);
                });
            };
            idoc.addEventListener('mouseup', onPointerUp);
            idoc.addEventListener('keyup', onPointerUp);
            idoc.addEventListener('selectionchange', onSelectionChange);
            idoc.addEventListener('keydown', onKeyDown);
            idoc.addEventListener('click', onClick);
            idoc.addEventListener('dblclick', onDblClick);
            idoc.addEventListener('mousemove', onMouseMove, { passive: true });
            idoc.addEventListener('mouseleave', onMouseLeave);
            idoc.defaultView?.addEventListener('scroll', onScroll, { passive: true });
            cleanup = () => {
                if (selRaf !== undefined)
                    cancelAnimationFrame(selRaf);
                if (moveRaf !== undefined)
                    cancelAnimationFrame(moveRaf);
                if (scrollRaf !== undefined)
                    cancelAnimationFrame(scrollRaf);
                hideOverlay();
                idoc.removeEventListener('mouseup', onPointerUp);
                idoc.removeEventListener('keyup', onPointerUp);
                idoc.removeEventListener('selectionchange', onSelectionChange);
                idoc.removeEventListener('keydown', onKeyDown);
                idoc.removeEventListener('click', onClick);
                idoc.removeEventListener('dblclick', onDblClick);
                idoc.removeEventListener('mousemove', onMouseMove);
                idoc.removeEventListener('mouseleave', onMouseLeave);
                idoc.defaultView?.removeEventListener('scroll', onScroll);
            };
        };
        const frame = frameRef.current;
        const onFrameLoad = () => attach(true);
        frame?.addEventListener('load', onFrameLoad);
        attach(false);
        return () => {
            frame?.removeEventListener('load', onFrameLoad);
            cleanup?.();
        };
    }, [state, bindFrame, updateSelection, quoteCurrent, measureBar]);
    const closeTextEdit = () => {
        editingRef.current = false;
        setTextEdit(undefined);
        setSavingEdit(false);
    };
    const beginManualEdit = () => {
        const root = contentRoot();
        const live = root ? paperRange(root) : undefined;
        const range = live && !live.collapsed ? live : bookmarkRef.current;
        if (!root || !range || range.collapsed || !onManualEdit)
            return;
        setNotice('');
        try {
            if (!sameLevelTextHost(root, range)) {
                throw new Error(t('请选中同一段落或同一层次的文字', 'Select text at the same level'));
            }
            const selected = captureRanges(root, docRef.current.blocks, range, [], zh);
            if (selected.length !== 1) {
                throw new Error(t('只能修改同一层次的一段文字', 'Edit one passage at the same level'));
            }
            const anchor = selected[0];
            const pos = barPos.current ?? { top: 8, left: 8 };
            editingRef.current = true;
            setBar(undefined);
            setTextEdit({ anchor, text: anchor.quote, top: pos.top, left: pos.left });
        }
        catch (error) {
            setNotice(error instanceof Error ? error.message : String(error));
        }
    };
    const saveTextEdit = async () => {
        if (!textEdit || savingEdit || !onManualEdit)
            return;
        if (textEdit.text === textEdit.anchor.quote)
            return;
        setSavingEdit(true);
        setNotice('');
        try {
            await onManualEdit(textEdit.anchor, textEdit.text);
            editingRef.current = false;
            setTextEdit(undefined);
        }
        catch {
            // The document canvas already reported why the write failed.
        }
        finally {
            setSavingEdit(false);
        }
    };
    if (state === 'loading') {
        return (_jsx("div", { className: "ms-doc-reader", "data-reader": "loading", "aria-busy": "true", children: _jsxs("div", { className: "ms-doc-reader-skeleton", "aria-hidden": "true", children: [_jsx("span", {}), _jsx("span", {}), _jsx("span", {}), _jsx("span", {}), _jsx("span", {})] }) }));
    }
    if (state === 'error') {
        return (_jsx("div", { className: "ms-doc-reader", "data-reader": "error", role: "alert", children: _jsx("p", { children: zh ? '当前内容超限或无效，无法渲染阅读视图。' : 'This document is too large or invalid to render.' }) }));
    }
    const showEdit = Boolean(sameLevel && onManualEdit && !pickedTable && !pickedBlock && !pickedImage);
    const showScopes = Boolean(pickedTable);
    const showParent = Boolean(pickedBlock && pickedBlock.parents.length > 0);
    const showInner = Boolean(pickedBlock && pickedBlock.history.length > 0);
    const showAside = showEdit || showScopes || showParent || showInner;
    return (_jsxs("div", { className: "ms-doc-reader", "data-reader": "ready", ref: containerRef, children: [notice && _jsxs("div", { className: "ms-doc-reader-note", role: "status", children: [_jsx("span", { children: notice }), _jsx("button", { type: "button", "aria-label": t('关闭', 'Dismiss'), onClick: () => setNotice(''), children: "\u00D7" })] }), _jsx("iframe", { ref: frameRef, className: "ms-doc-reader-frame", title: zh ? `阅读视图 · ${title}` : `Reading view · ${title}`, srcDoc: state, sandbox: "allow-same-origin allow-popups allow-popups-to-escape-sandbox", referrerPolicy: "no-referrer" }), textEdit && _jsxs("form", { className: "ms-doc-reader-edit", style: { top: textEdit.top, left: textEdit.left }, onSubmit: e => { e.preventDefault(); void saveTextEdit(); }, onMouseDown: e => e.stopPropagation(), children: [_jsxs("label", { children: [t('修改选中文字', 'Edit selected text'), _jsx("textarea", { value: textEdit.text, rows: Math.min(8, Math.max(2, textEdit.text.split('\n').length + 1)), autoFocus: true, "aria-label": t('修改选中文字', 'Edit selected text'), onChange: e => setTextEdit(prev => prev && { ...prev, text: e.target.value }), onKeyDown: e => {
                                    if (e.key === 'Escape') {
                                        e.preventDefault();
                                        closeTextEdit();
                                    }
                                    else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                                        e.preventDefault();
                                        void saveTextEdit();
                                    }
                                } })] }), _jsxs("div", { className: "ms-doc-reader-edit-actions", children: [_jsx("button", { type: "button", onClick: closeTextEdit, children: t('取消', 'Cancel') }), _jsx("button", { type: "submit", disabled: savingEdit || textEdit.text === textEdit.anchor.quote, children: savingEdit ? t('保存中', 'Saving') : t('保存', 'Save') })] })] }), bar && !textEdit && (onAppend || onManualEdit) && _jsxs("div", { className: "ms-doc-reader-bar", role: "group", "aria-label": t('选区操作', 'Selection'), style: bar, children: [onAppend && _jsx("button", { type: "button", className: "ms-doc-reader-bar-add", onMouseDown: e => { e.preventDefault(); e.stopPropagation(); void quoteCurrent(); }, onClick: e => { if (e.detail === 0)
                            void quoteCurrent(); }, children: pickedTable
                            ? tableScopeLabel(pickedTable, zh)
                            : pickedBlock
                                ? objectButtonLabel(pickedBlock.kind, zh)
                                : t('添加到对话', 'Add to chat') }), onAppend && showAside && _jsx("span", { className: "ms-doc-reader-bar-rule", "aria-hidden": "true" }), showEdit && (_jsx("button", { type: "button", className: "ms-doc-reader-bar-edit", "data-action": "manual-edit", onMouseDown: e => { e.preventDefault(); e.stopPropagation(); beginManualEdit(); }, onClick: e => { if (e.detail === 0)
                            beginManualEdit(); }, children: t('人工修改', 'Edit text') })), showScopes && pickedTable && (_jsx("div", { className: "ms-doc-reader-bar-scopes", role: "radiogroup", "aria-label": t('表格范围', 'Table scope'), children: ['cell', 'row', 'col', 'table'].map(scope => (_jsx("button", { type: "button", className: "ms-doc-reader-bar-sub", role: "radio", "aria-checked": pickedTable.scope === scope, "data-active": pickedTable.scope === scope ? 'true' : undefined, onMouseDown: e => {
                                e.preventDefault();
                                e.stopPropagation();
                                setPickedTable(prev => prev ? { ...prev, scope } : prev);
                            }, children: scope === 'cell' ? t('单元格', 'Cell')
                                : scope === 'row' ? t('整行', 'Row')
                                    : scope === 'col' ? t('整列', 'Col')
                                        : t('整表', 'Table') }, scope))) })), pickedBlock && pickedBlock.parents.length > 0 && (_jsx("button", { type: "button", className: "ms-doc-reader-bar-sub", title: t('扩大选中外层对象块', 'Select enclosing block'), onMouseDown: e => {
                            e.preventDefault();
                            e.stopPropagation();
                            const [next, ...rest] = pickedBlock.parents;
                            if (!next)
                                return;
                            setPickedBlock({
                                blockId: pickedBlock.blockId,
                                element: next,
                                kind: classifyObject(next),
                                parents: rest,
                                history: [pickedBlock.element, ...pickedBlock.history],
                            });
                            measureBar(next.getBoundingClientRect());
                        }, children: t('↑ 外层', '↑ Parent') })), pickedBlock && pickedBlock.history.length > 0 && (_jsx("button", { type: "button", className: "ms-doc-reader-bar-sub", title: t('细化选中内层对象块', 'Select inner block'), onMouseDown: e => {
                            e.preventDefault();
                            e.stopPropagation();
                            const [prev, ...restHistory] = pickedBlock.history;
                            if (!prev)
                                return;
                            setPickedBlock({
                                blockId: pickedBlock.blockId,
                                element: prev,
                                kind: classifyObject(prev),
                                parents: [pickedBlock.element, ...pickedBlock.parents],
                                history: restHistory,
                            });
                            measureBar(prev.getBoundingClientRect());
                        }, children: t('↓ 内层', '↓ Inner') }))] }), lightbox && _jsxs("div", { className: "ms-doc-lightbox", role: "dialog", "aria-modal": "true", "aria-label": t('图片预览', 'Image preview'), onClick: () => setLightbox(undefined), children: [_jsxs("div", { className: "ms-doc-lightbox-tools", onClick: e => e.stopPropagation(), children: [_jsx("button", { type: "button", onClick: () => setLightbox(prev => prev && { ...prev, actual: !prev.actual }), children: lightbox.actual ? t('适应窗口', 'Fit') : t('原始尺寸', '100%') }), _jsx("button", { type: "button", "aria-label": t('关闭', 'Close'), onClick: () => setLightbox(undefined), children: "\u00D7" })] }), _jsx("div", { className: "ms-doc-lightbox-stage", onClick: e => e.stopPropagation(), children: _jsx("img", { src: lightbox.src, alt: lightbox.alt, "data-actual": lightbox.actual ? 'true' : 'false', onDoubleClick: () => setLightbox(prev => prev && { ...prev, actual: !prev.actual }) }) }), _jsxs("div", { className: "ms-doc-lightbox-foot", onClick: e => e.stopPropagation(), children: [lightbox.alt && _jsx("span", { className: "ms-doc-lightbox-alt", children: lightbox.alt }), _jsx("span", { className: "ms-doc-lightbox-hint", children: t('双击切换缩放 · 点击空白或按 Esc 关闭', 'Double-click to zoom · Click outside or press Esc to close') })] })] })] }));
}));
//# sourceMappingURL=doc-reader.js.map