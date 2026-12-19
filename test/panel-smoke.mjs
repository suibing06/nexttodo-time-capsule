// Render the built next.html with a mock nt host; check the new capsule plaque structure.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const html = readFileSync(join(ROOT, "dist/plugin/next.html"), "utf8");
const future = new Date(Date.now() + 364 * 86400000).toISOString().slice(0, 10);
const capsule = { id: "c1", title: "给明年的自己", body: "hi", note: { mood: "", weather: "", city: "" }, createdAt: "2026-01-01", openAt: future, status: "sealed", openedAt: null };
const mock = `<script>
window.__store = { "capsule:c1": ${JSON.stringify(capsule)} };
function JD(v){return JSON.parse(JSON.stringify(v===undefined?null:v));}
const nt = {
  context:{ language:"zh", place:"panel", id:"capsule-next", user:"t", theme:{base:"plain",controls:"plain",motion:"plain",dark:false}, layout:"wide",
    can:{notify:true,notifyActions:true,notifyWindow:false,paste:false,share:false,vibrate:false,keepAwake:false,location:false} },
  on(){return ()=>{};},
  async data(){return {tasks:[],dependencies:[],folders:[],completions:[],shares:[],people:[],attachments:[]};},
  storage:{ async get(k){return JD(window.__store[k]);}, async set(k,v){window.__store[k]=JD(v);}, async remove(k){delete window.__store[k];}, async keys(){return Object.keys(window.__store);} },
  marks:{async set(){},async list(){return [];}}, badges:{async set(){},async list(){return [];}},
  notify:{async schedule(){},async cancel(){},async list(){return [];}},
  ui:{async toast(){},async confirm(){return true;},async pickTask(){return null;},async pickDate(){return null;},async pickTime(){return "20:00";},async pickFolder(){return null;},async choose(){return null;},async openUrl(){},async close(){},async dialog(){return null;},async open(){},async onBack(){return ()=>{};}},
  ai:{async available(){return null;},async complete(){return {text:""};}},
  device:{async location(){return {latitude:0,longitude:0};},async copy(){},async paste(){return null;},async share(){},async vibrate(){},async keepAwake(){}},
  dates:{async next(){return null;},async times(){return [];},async day(){return {};}},
  format:{async date(){return "";},async due(){return "";},async markdown(t){return t;}},
  actions:{handle(){}},async history(){return [];},async backup(){return {name:"b",file:new Blob()};},
  plugins:{async keys(){return [];},async get(){return undefined;}}
};
window.nt = nt;
</script>`;
const page = html.replace('<script type="module">', `${mock}<script type="module">`);
const path = join(ROOT, "test/_panel_smoke.html");
writeFileSync(path, page, "utf8");
const dom = execFileSync(EDGE, ["--headless","--disable-gpu","--no-sandbox","--virtual-time-budget=2500","--dump-dom",`file:///${path.replace(/\\/g,"/")}`], {encoding:"utf8", maxBuffer:2e7});

const checks = [
  ["卡片渲染", /class="capsule-panel sealed"/.test(dom)],
  ["蜡封印章", /class="seal"/.test(dom) && /<svg/.test(dom)],
  ["倒计时徽章", /class="count"/.test(dom)],
  ["最近一封文案", dom.includes("最近一封")],
  ["标题显示", dom.includes("给明年的自己")],
  ["倒计时天数", /还有 \d+ 天/.test(dom)],
];
let fail = false;
for (const [name, ok] of checks) { console.log(`${ok?"PASS":"FAIL"} ${name}`); if (!ok) fail = true; }
if (fail) process.exitCode = 1;
