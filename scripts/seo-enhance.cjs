const fs=require("node:fs");
const path=require("node:path");
const root=process.cwd();
const base="https://rezzapouya.github.io/soloflow-lab/";
const langs=["en","fa","zh","es","pt","de","ja","ko","hi","ar","fr","ru"];
const files=fs.readdirSync(root).filter(f=>f.endsWith(".html"));
const groups=new Map();
for(const file of files){const m=file.match(/^([a-z]{2})(?:-(.+))?\.html$/);if(!m||!langs.includes(m[1]))continue;const key=m[2]||"__hub__";if(!groups.has(key))groups.set(key,[]);groups.get(key).push({lang:m[1],file});}
const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
let updated=0;
for(const file of files){const m=file.match(/^([a-z]{2})(?:-(.+))?\.html$/);if(!m||!langs.includes(m[1]))continue;let html=fs.readFileSync(path.join(root,file),"utf8");const group=groups.get(m[2]||"__hub__")||[];const title=(html.match(/<title>([\s\S]*?)<\/title>/i)||[,"SoloFlow Lab"])[1].trim();const description=(html.match(/<meta\s+name=["\']description["\']\s+content=["\']([^"\']*)["\']/i)||[,"Practical AI workflows, templates and playbooks for creators and small teams."])[1];const canonical=(html.match(/<link\s+rel=["\']canonical["\']\s+href=["\']([^"\']+)["\']/i)||[ ,base+file])[1];const tags=[];
if(!/hreflang=["\']x-default["\']/i.test(html)){for(const item of group)tags.push("<link rel=\"alternate\" hreflang=\""+item.lang+"\" href=\""+base+item.file+"\">");const english=group.find(x=>x.lang==="en");tags.push("<link rel=\"alternate\" hreflang=\"x-default\" href=\""+base+(english?english.file:"en.html")+"\">");}
if(!/rel=["\']icon["\']/i.test(html))tags.push("<link rel=\"icon\" type=\"image/svg+xml\" href=\""+base+"favicon.svg\">");
if(!/rel=["\']manifest["\']/i.test(html))tags.push("<link rel=\"manifest\" href=\""+base+"manifest.webmanifest\">");
if(!/property=["\']og:title["\']/i.test(html)){tags.push("<meta property=\"og:type\" content=\"website\">","<meta property=\"og:site_name\" content=\"SoloFlow Lab\">","<meta property=\"og:title\" content=\""+esc(title)+"\">","<meta property=\"og:description\" content=\""+esc(description)+"\">","<meta property=\"og:url\" content=\""+esc(canonical)+"\">");}
if(!/name=["\']twitter:card["\']/i.test(html))tags.push("<meta name=\"twitter:card\" content=\"summary\">");
if(!/name=["\']twitter:title["\']/i.test(html))tags.push("<meta name=\"twitter:title\" content=\""+esc(title)+"\">");
if(!/name=["\']twitter:description["\']/i.test(html))tags.push("<meta name=\"twitter:description\" content=\""+esc(description)+"\">");
if(tags.length){html=html.replace(/<\/head>/i,"\n"+tags.join("\n")+"\n</head>");fs.writeFileSync(path.join(root,file),html);updated++;}}
let index=fs.readFileSync(path.join(root,"index.html"),"utf8");
if(!index.includes("\"@type\":\"WebSite\"")){const schema={"@context":"https://schema.org","@graph":[{"@type":"Organization","name":"SoloFlow Lab","url":base,"email":"rezza.pouya@gmail.com","description":"Practical AI workflows, templates and playbooks for independent creators and small teams."},{"@type":"WebSite","name":"SoloFlow Lab","url":base,"description":"Practical AI workflows, honest tool comparisons, and smarter systems for independent creators and small teams.","inLanguage":langs}]};index=index.replace(/<\/head>/i,"\n<script type=\"application/ld+json\">"+JSON.stringify(schema)+"</script>\n</head>");fs.writeFileSync(path.join(root,"index.html"),index);}
const manifest={name:"SoloFlow Lab",short_name:"SoloFlow",description:"Practical AI workflows, templates and playbooks for creators and small teams.",start_url:"/soloflow-lab/",scope:"/soloflow-lab/",display:"standalone",background_color:"#0b1020",theme_color:"#0b1020",icons:[{src:"favicon.svg",sizes:"any",type:"image/svg+xml",purpose:"any"}]};
fs.writeFileSync(path.join(root,"manifest.webmanifest"),JSON.stringify(manifest,null,2)+"\n");
fs.writeFileSync(path.join(root,"favicon.svg"),"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#77a7ff\"/><stop offset=\"1\" stop-color=\"#78e3c2\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"18\" fill=\"#0b1020\"/><path d=\"M42 16H27c-8 0-13 5-13 12s5 11 13 11h10c3 0 5 2 5 4s-2 5-5 5H14v8h24c8 0 13-5 13-13S46 32 38 32H27c-3 0-5-1-5-4s2-4 5-4h15z\" fill=\"url(#g)\"/></svg>\n");
console.log("Enhanced SEO on "+updated+" localized pages; created manifest, favicon and homepage structured data.");