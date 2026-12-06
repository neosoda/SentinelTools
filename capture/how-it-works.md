# How it works

Deep mode: what the site's JavaScript is made of and what its start page did while we watched.

## Its JavaScript

Analysed 20 script(s) from https://jellykit.site/: 19 module(s), 26 endpoint(s), 0 route(s).

Evidence ev_947ed423cc08047a83ba44b07fe80cc5974e4039b70a2df389859eeb7d7158b8.

```json
{
  "api_operations": [],
  "app_kind": "unknown",
  "bundlers": [],
  "edges": [
    {
      "from": "event:analytics.jellykit.site/script.js#t.document:click",
      "kind": "handled-by",
      "to": "fn:analytics.jellykit.site/script.js#t.document.addEventListener(click)@1"
    },
    {
      "from": "event:analytics.jellykit.site/script.js#t.document:readystatechange",
      "kind": "handled-by",
      "to": "fn:analytics.jellykit.site/script.js#F@1"
    },
    {
      "from": "event:analytics.jellykit.site/script.js#t.document:visibilitychange",
      "kind": "handled-by",
      "to": "fn:analytics.jellykit.site/script.js#t.document.addEventListener(visibilitychange)@1"
    },
    {
      "from": "event:analytics.jellykit.site/script.js#t:pagehide",
      "kind": "handled-by",
      "to": "fn:analytics.jellykit.site/script.js#p@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#a:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#a.addEventListener(error)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#a:message",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#a.addEventListener(message)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#a:messageerror",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#a.addEventListener(messageerror)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#c.signal:abort",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#f@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#r:change",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#window:everything-theme",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#window:paste",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0ejfx90ft42q6.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#a:blocked",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#a.addEventListener(blocked)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#a:upgradeneeded",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#a.addEventListener(upgradeneeded)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e:abort",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#a@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e:close",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e.addEventListener(close)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e:complete",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#i@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#a@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e:success",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#i@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e:versionchange",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e.addEventListener(versionchange)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#window:keydown",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#t@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#window:pointerdown",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#window:resize",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#window:scroll",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0mgkeu9orylvf.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/0orbntuk79rbk.js#o:ce",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/0orbntuk79rbk.js#y@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#e:change",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#t@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#g:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#g.addEventListener(error)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#g:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#g.addEventListener(load)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#window:dragover",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#window:drop",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#window:keydown",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#t@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#window:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2rd76d3o6804c.js#window.addEventListener(load)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#a:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#a.onerror@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#a:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#r@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#a:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#a.onload@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#document:DOMContentLoaded",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#R@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e.ownerDocument:focus",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#n@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e:click",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#tz@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#i:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#i.addEventListener(error)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#i:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#i:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#i:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#i.addEventListener(load)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#l:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#r@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#l:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#r@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#n:DOMContentLoaded",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#r@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#n:click",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#tz@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#navigation:navigate",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#navigation:navigateerror",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#navigation:navigatesuccess",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#o:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#o:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t:click",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#tz@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#n@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t.addEventListener(error)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#n@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#t.addEventListener(load)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#this:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#this:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#window:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#window:pageshow",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#window:popstate",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#r@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#window:unhandledrejection",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#z.port1:message",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js#O@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#a:change",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#d.signal:abort",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#m@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#s:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#s.addEventListener(error)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#s:message",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#s.addEventListener(message)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#s:messageerror",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#s.addEventListener(messageerror)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#window:everything-theme",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/2td_grddv_4rq.js#e@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/3c8v9t-unecm8.js#a:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/3c8v9t-unecm8.js#a.addEventListener(error)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/3c8v9t-unecm8.js#a:message",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/3c8v9t-unecm8.js#a.addEventListener(message)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/3c8v9t-unecm8.js#a:messageerror",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/3c8v9t-unecm8.js#a.addEventListener(messageerror)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/3c8v9t-unecm8.js#d.signal:abort",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/3c8v9t-unecm8.js#p@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/3qyj6223gkpvi.js#u:abort",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/3qyj6223gkpvi.js#i@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/3qyj6223gkpvi.js#window:pagehide",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/3qyj6223gkpvi.js#window.addEventListener(pagehide)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/3qyj6223gkpvi.js#window:pageshow",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/3qyj6223gkpvi.js#window.addEventListener(pageshow)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js#n:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js#n.addEventListener(error)@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js#n:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js#n.onerror@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js#o:error",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js#o.onerror@1"
    },
    {
      "from": "event:jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js#o:load",
      "kind": "handled-by",
      "to": "fn:jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js#o.onload@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#F@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#G@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#F@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#Q@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#G@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#J@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#G@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#t@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#G@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#z@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#H@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#J@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#H@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#z@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#Q@1",
      "kind": "listens",
      "to": "event:analytics.jellykit.site/script.js#t.document:visibilitychange"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#Q@1",
      "kind": "listens",
      "to": "event:analytics.jellykit.site/script.js#t:pagehide"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#Q@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#s@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#U@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#C@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#U@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#X@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#X@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#p@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#p@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#J@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#p@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#z@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#t.document.addEventListener(click)@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#t@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#t.document.addEventListener(visibilitychange)@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#p@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#t@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#G@1"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#z@1",
      "kind": "requests",
      "to": "endpoint:POST {R}"
    },
    {
      "from": "fn:analytics.jellykit.site/script.js#z@1",
      "kind": "calls",
      "to": "fn:analytics.jellykit.site/script.js#q@1"
    },
    {
      "from": "fn:jellykit.site/_next/static/chunks/03_nylhfnz023.js#b@1",
      "kind": "uses",
      "to": "effect:navigator.clipboard.read"
    },
    {
      "from": "fn:jellykit.site/_next/static/chunks/03_nylhfnz023.js#b@1",
      "kind": "uses",
      "to": "effect:navigator.clipboard.readText"
    },
    {
      "from": "fn:jellykit.site/_next/static/chunks/03_nylhfnz023.js#ed@1"
```

## Ten seconds of it

Watched https://jellykit.site/ for 10000ms: 0 request outline(s), 0 console entr(y/ies).

Evidence ev_b461a5091545a9ffb2067eacf10345ee85cbc3dd7a05724c5bf76570f27485b8.

```json
{
  "accessibility": null,
  "console": {
    "count": 0,
    "entries": [],
    "has_text": false
  },
  "dom": {
    "attribute_names": [
      "alt",
      "aria-atomic",
      "aria-controls",
      "aria-current",
      "aria-expanded",
      "aria-haspopup",
      "aria-hidden",
      "aria-label",
      "aria-labelledby",
      "aria-live",
      "as",
      "async",
      "charset",
      "class",
      "content",
      "crossorigin",
      "cx",
      "cy",
      "d",
      "data-cat",
      "data-nscript",
      "data-precedence",
      "data-sponsor-link",
      "data-support-link",
      "data-theme",
      "data-tool",
      "data-umami-event",
      "data-umami-event-slot",
      "data-umami-event-sponsor",
      "data-website-id",
      "dir",
      "fetchpriority",
      "fill",
      "height",
      "hidden",
      "href",
      "hreflang",
      "id",
      "lang",
      "multiple",
      "name",
      "nomodule",
      "points",
      "preserveaspectratio",
      "property",
      "r",
      "rel",
      "rx",
      "ry",
      "src",
      "stroke",
      "stroke-linecap",
      "stroke-linejoin",
      "stroke-width",
      "style",
      "tabindex",
      "target",
      "title",
      "type",
      "viewbox",
      "width",
      "x",
      "x1",
      "x2",
      "xmlns",
      "y",
      "y1",
      "y2"
    ],
    "elements_by_name": {
      "a": 272,
      "aside": 1,
      "b": 2,
      "body": 1,
      "br": 4,
      "button": 23,
      "circle": 86,
      "dialog": 3,
      "div": 358,
      "ellipse": 4,
      "footer": 1,
      "h1": 1,
      "h2": 17,
      "h3": 65,
      "head": 1,
      "header": 12,
      "html": 1,
      "i": 1,
      "img": 12,
      "input": 1,
      "kbd": 6,
      "li": 93,
      "line": 25,
      "link": 44,
      "main": 1,
      "mark": 2,
      "meta": 19,
      "nav": 5,
      "next-route-announcer": 1,
      "ol": 1,
      "p": 110,
      "path": 1018,
      "polyline": 1,
      "rect": 57,
      "script": 25,
      "section": 18,
      "span": 950,
      "svg": 397,
      "title": 1,
      "ul": 9
    },
    "text_nodes": 790,
    "total_nodes": 4492,
    "truncated": false
  },
  "dropped_events": 0,
  "frame_origins": [
    "https://jellykit.site"
  ],
  "network": {
    "request_count": 0,
    "requests": []
  },
  "origin": "https://jellykit.site/",
  "resources": [
    {
      "mime_type": "text/javascript",
      "type": "Script",
      "url": "https://analytics.jellykit.site/script.js"
    },
    {
      "mime_type": "image/svg+xml",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/switch-ai.svg"
    },
    {
      "mime_type": "font/woff2",
      "type": "Font",
      "url": "https://jellykit.site/_next/static/media/inter-latin-opsz-normal.34fk6-9m1aguk.woff2"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/epic-desk.png"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/clave.png"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/doomers-ai.png"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/codecrafters.png"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/aspen.png"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/mojoz-gummishooter.png"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/slipscore.png"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/hydradb.png"
    },
    {
      "mime_type": "image/jpeg",
      "type": "Image",
      "url": "https://jellykit.site/x-avatar.jpg"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/context-dev.png"
    },
    {
      "mime_type": "image/png",
      "type": "Image",
      "url": "https://jellykit.site/sponsors/the-assembly.png"
    }
  ],
  "scripts": [
    {
      "length": 263,
      "source_map_url": null,
      "url": "https://jellykit.site/"
    },
    {
      "length": 13894,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/3p7gnnvnrg033.js"
    },
    {
      "length": 31519,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/0orbntuk79rbk.js"
    },
    {
      "length": 9722,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/turbopack-1cjz8nyjp9_8g.js"
    },
    {
      "length": 34187,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/14e91sw76wfsf.js"
    },
    {
      "length": 46798,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/22wp9qqj869pr.js"
    },
    {
      "length": 155815,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/3qyj6223gkpvi.js"
    },
    {
      "length": 204555,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/1zme0pwsddiwy.js"
    },
    {
      "length": 30338,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/0mgkeu9orylvf.js"
    },
    {
      "length": 14445,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/42g4keemyscee.js"
    },
    {
      "length": 15103,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/0ejfx90ft42q6.js"
    },
    {
      "length": 27720,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/2rd76d3o6804c.js"
    },
    {
      "length": 101262,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/03_nylhfnz023.js"
    },
    {
      "length": 228089,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/2ry38hiwbkyv7.js"
    },
    {
      "length": 1115840,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/2u0-zdb85kcy1.js"
    },
    {
      "length": 4773,
      "source_map_url": null,
      "url": "https://analytics.jellykit.site/script.js"
    },
    {
      "length": 18658,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/3c8v9t-unecm8.js"
    },
    {
      "length": 19914,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/36rz85r30p5l_.js"
    },
    {
      "length": 12677,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/28njvhsp8gr8s.js"
    },
    {
      "length": 31332,
      "source_map_url": null,
      "url": "https://jellykit.site/_next/static/chunks/2td_grddv_4rq.js"
    }
  ],
  "scripts_truncated": false,
  "secret_redactions": 0,
  "storage_keys": null,
  "watch_ms": 10000,
  "websockets": {
    "connections": [],
    "frames": []
  }
}
```
