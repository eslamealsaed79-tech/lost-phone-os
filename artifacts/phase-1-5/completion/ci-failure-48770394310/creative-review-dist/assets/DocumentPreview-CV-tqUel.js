import{D as e,R as t,et as n,k as r,nt as i,tt as a,z as o}from"./index-VV3l6zzd.js";var s={name:`send`,size:24,node:[[`path`,{d:`M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z`,key:`16rpl6`}],[`path`,{d:`M20.7 3.3 9.34 14.66`,key:`zlf921`}]]};s.node;var c=n(s),l=i(a(),1),u=e(),d={"cafe-receipt.pdf":{page:`assets/documents/pages/cafe-receipt.png`,text:`BEAN & BRICK
Zamalek - Cairo
14 April 2025, 18:40
Receipt B204
Flat white — 75.00 EGP
Iced latte — 85.00 EGP
Service — 25.00 EGP
Total — 185.00 EGP
Thank you. See you again soon.
Fictional sample - Qamar OS demo`},"seminar-notes.pdf":{page:`assets/documents/pages/seminar-notes.png`,text:`Cairo Transit
Presentation notes - 17 April 2025
Seminar room B204
1. Everyday routes
Ask how students choose between metro, bus and a short walk.
2. A student journey
Follow one morning trip from home to Cairo University. Compare the time spent waiting with the time spent on the train.
3. Better connections
Use simple route signs and explain where an interchange is.
Maya: introduction and route example.
Omar: survey results and closing slides.
Fictional sample - Qamar OS demo`},"maya-cv.pdf":{page:`assets/documents/pages/maya-cv.png`,text:`Maya Hassan
Media student and junior designer
Cairo | maya.hassan@example.com
Education
Cairo University - Media and communication
Student projects in visual communication and everyday transport.
Project experience
Cairo transit: research, slide design and a short presentation.
Community newsletter: page layout and editorial illustrations.
Skills
Presentation design, writing, basic photography, Arabic and English.
Interests
Books, coffee, city walks and learning piano.
Fictional sample - Qamar OS demo`}};function f({id:e,name:t,kind:n,src:r,text:i,pages:a,onReady:o,appId:s=`files`}){return(0,u.jsx)(p,{id:e,name:t,kind:n,src:r,text:i,pages:a,onReady:o,appId:s},`${e}:${r??``}`)}function p({id:e,name:n,kind:i,src:a,text:s,pages:c,onReady:f,appId:p}){let m=r(e=>e.settings.language===`ar`),h=r(e=>e.sessionId),g=r(e=>!e.locked&&e.current===p),[_,v]=(0,l.useState)(!1),[y,b]=(0,l.useState)(``),[x,S]=(0,l.useState)(!1),[C,w]=(0,l.useState)(null),T=(0,l.useEffectEvent)(e=>f?.(e)),E=(e,t)=>m?t:e,D=a?d[a.split(`/`).at(-1)??``]:void 0,O=c?.length?c:D?[D.page]:[],k=D?.text??s,A=[`audio`,`video`].includes(i),j;try{a&&(j=t(a))}catch{}let M=e=>{let n=t(e);if(!y)return n;let r=new URL(n,window.location.href);return r.searchParams.set(`qamar-preview-retry`,y),`${r.pathname}${r.search}${r.hash}`};return(0,l.useEffect)(()=>{T(!1)},[e,y]),(0,l.useEffect)(()=>{!A&&i!==`image`&&k&&!O.length&&T(!0)},[e,i,A,k,O.length]),(0,l.useEffect)(()=>{if(C)return o(C,{id:e,title:n,sessionId:h,kind:i===`video`?`video`:`audio`})},[C,e,n,h,i]),(0,l.useEffect)(()=>{g||C?.pause()},[C,g]),_||!j&&!k&&!O.length?(0,u.jsxs)(`div`,{className:`document-unavailable`,role:`status`,children:[(0,u.jsx)(`b`,{children:E(`Preview unavailable`,`المعاينة مش متاحة`)}),(0,u.jsx)(`p`,{children:E(`This local file could not be opened. Try again or return to your files.`,`الملف المحلي ده مش بيفتح دلوقتي. جرب تاني أو ارجع للملفات.`)}),(0,u.jsx)(`button`,{onClick:()=>{v(!1),b(crypto.randomUUID())},children:E(`Retry`,`حاول تاني`)}),k&&(0,u.jsx)(`pre`,{dir:`auto`,children:k})]}):(0,u.jsxs)(`div`,{className:`document-renderer`,children:[O.length?(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(`div`,{className:`document-pages`,children:O.map((e,t)=>(0,u.jsx)(`img`,{src:M(e),alt:E(`${n}, page ${t+1}`,`${n}، صفحة ${t+1}`),onLoad:()=>{t===0&&f?.(!0)},onError:()=>{v(!0),f?.(!1)}},e))}),!!k&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(`button`,{className:`document-text-toggle`,onClick:()=>S(e=>!e),"aria-expanded":x,children:E(`Selectable text`,`نص قابل للتحديد`)}),x&&(0,u.jsx)(`pre`,{className:`document-text`,dir:`auto`,children:k})]})]}):i===`image`&&j?(0,u.jsx)(`img`,{className:`document-image`,src:M(a),alt:n,onLoad:()=>f?.(!0),onError:()=>{v(!0),f?.(!1)}}):A&&j?i===`video`?(0,u.jsx)(`video`,{ref:w,controls:!0,playsInline:!0,preload:`metadata`,"aria-label":n,src:j,onLoadedMetadata:()=>f?.(!0),onError:()=>{v(!0),f?.(!1)}}):(0,u.jsx)(`audio`,{ref:w,controls:!0,preload:`metadata`,"aria-label":n,src:j,onLoadedMetadata:()=>f?.(!0),onError:()=>{v(!0),f?.(!1)}}):k?(0,u.jsx)(`pre`,{className:`document-text`,dir:`auto`,children:k}):(0,u.jsx)(`div`,{className:`document-unavailable`,children:(0,u.jsx)(`p`,{children:E(`No in-device preview is authored for this file type.`,`نوع الملف ده مالوش معاينة على الموبايل.`)})}),i===`document`&&(0,u.jsx)(`small`,{className:`document-format-note`,children:E(`Authored document preview`,`معاينة محتوى المستند`)}),j&&(0,u.jsx)(`a`,{className:`document-download`,href:j,download:n,children:E(`Download original file`,`تنزيل الملف الأصلي`)})]},`${e}:${y}`)}export{c as n,f as t};