const DB_NAME = "personal-life-management-lite";
const DB_VERSION = 1;
const STORE = "days";
const CATEGORY_INFO = {
  work: { label: "工作", weight: 25 },
  study: { label: "学习", weight: 30 },
  health: { label: "健康", weight: 20 },
  life: { label: "生活", weight: 15 },
  planning: { label: "总结与计划", weight: 10 }
};

const DEFAULT_TASKS = [
  { id:"t01", time:"07:00–08:00", name:"起床、洗漱、早餐", category:"life", priority:true },
  { id:"t02", time:"08:00–09:00", name:"每日计划、工作准备", category:"planning", priority:true },
  { id:"t03", time:"09:00–10:00", name:"Produzione（生产工作）", category:"work", priority:true },
  { id:"t04", time:"10:00–11:00", name:"Produzione（生产工作）", category:"work" },
  { id:"t05", time:"11:00–12:00", name:"生产检查与整理", category:"work" },
  { id:"t06", time:"12:00–13:00", name:"Preparazione、午餐", category:"life" },
  { id:"t07", time:"13:00–14:00", name:"Gestione di conti（账目管理）", category:"work", priority:true },
  { id:"t08", time:"14:00–15:00", name:"休息、冥想", category:"health" },
  { id:"t09", time:"15:00–16:00", name:"娱乐、个人时间", category:"life" },
  { id:"t10", time:"16:00–17:00", name:"运动", category:"health", priority:true },
  { id:"t11", time:"17:00–18:00", name:"课程复习", category:"study", priority:true },
  { id:"t12", time:"18:00–19:00", name:"晚餐、休息", category:"life" },
  { id:"t13", time:"19:00–20:00", name:"学习新知识", category:"study", priority:true },
  { id:"t14", time:"20:00–21:00", name:"练习题、实践", category:"study", priority:true },
  { id:"t15", time:"21:00–22:00", name:"阅读、放松", category:"life" },
  { id:"t16", time:"22:00–22:30", name:"今日总结、明日计划", category:"planning" },
  { id:"t17", time:"22:30–23:00", name:"洗漱、睡前放松", category:"health" },
  { id:"t18", time:"23:00–07:00", name:"睡眠（8小时目标）", category:"health" }
];

let db;
let currentDay;
let editingId = null;
let toastTimer;

function localDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth()+1).padStart(2,"0");
  const d = String(date.getDate()).padStart(2,"0");
  return `${y}-${m}-${d}`;
}
function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat("zh-CN",{year:"numeric",month:"long",day:"numeric",weekday:"long"}).format(date);
}
function openDatabase() {
  return new Promise((resolve,reject) => {
    const request = indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE,{keyPath:"date"});
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function getDay(date) {
  return new Promise((resolve,reject) => {
    const tx = db.transaction(STORE,"readonly");
    const req = tx.objectStore(STORE).get(date);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}
function saveDay(day) {
  return new Promise((resolve,reject) => {
    const tx = db.transaction(STORE,"readwrite");
    tx.objectStore(STORE).put(day);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function loadToday() {
  const date = localDateKey();
  let day = await getDay(date);
  if (!day) {
    day = { date, tasks: DEFAULT_TASKS.map(t=>({...t,done:false,custom:false})) };
    await saveDay(day);
  }
  currentDay = day;
  render();
}
function calculateScore(tasks) {
  const result = {};
  Object.keys(CATEGORY_INFO).forEach(key => {
    const group = tasks.filter(t=>t.category===key);
    const ratio = group.length ? group.filter(t=>t.done).length/group.length : 0;
    result[key] = Math.round(ratio * CATEGORY_INFO[key].weight);
  });
  const total = Object.values(result).reduce((a,b)=>a+b,0);
  return { total, result };
}
function render() {
  if (!currentDay) return;
  const tasks = currentDay.tasks;
  const done = tasks.filter(t=>t.done).length;
  const completion = tasks.length ? Math.round(done/tasks.length*100) : 0;
  const score = calculateScore(tasks);
  document.getElementById("todayLabel").textContent = formatDate().replace(/星期/,"周");
  document.getElementById("scheduleDate").textContent = formatDate();
  document.getElementById("completionValue").textContent = `${completion}%`;
  document.getElementById("completionBar").style.width = `${completion}%`;
  document.getElementById("completedCount").textContent = done;
  document.getElementById("totalCount").textContent = ` / ${tasks.length}`;
  document.getElementById("scoreValue").textContent = score.total;
  document.getElementById("scoreCircle").style.borderColor = score.total>=80 ? "#bdebd7" : "#dce7ff";
  document.getElementById("scheduleProgressText").textContent = `今日完成 ${done} / ${tasks.length}`;
  document.getElementById("scheduleProgressBar").style.width = `${completion}%`;
  renderPriorities(tasks);
  renderSchedule(tasks);
  renderBreakdown(score.result);
}
function renderPriorities(tasks) {
  const list = document.getElementById("priorityList");
  const selected = tasks.filter(t=>t.priority).slice(0,6);
  list.innerHTML = selected.length ? selected.map(t=>`
    <div class="priority-item ${t.done?"done":""}">
      <span class="priority-dot"></span>
      <span class="priority-name">${escapeHtml(t.name)}</span>
      <span class="priority-time">${escapeHtml(t.time)}</span>
    </div>`).join("") : `<p class="muted small">还没有重点任务。可以在日程中添加任务。</p>`;
}
function renderSchedule(tasks) {
  const list = document.getElementById("scheduleList");
  list.innerHTML = tasks.map(t=>`
    <article class="schedule-item ${t.done?"done":""}">
      <span class="schedule-time">${escapeHtml(t.time)}</span>
      <div class="schedule-main">
        <span class="schedule-name">${escapeHtml(t.name)}</span>
        <span class="schedule-category">${CATEGORY_INFO[t.category]?.label || "其他"}</span>
      </div>
      <div class="item-actions">
        <button class="check-button ${t.done?"checked":""}" data-action="toggle" data-id="${escapeHtml(t.id)}" aria-label="${t.done?"取消完成":"标记完成"}">${t.done?"✓":"○"}</button>
        <button class="edit-button" data-action="edit" data-id="${escapeHtml(t.id)}" aria-label="编辑任务">✎</button>
      </div>
    </article>`).join("");
}
function renderBreakdown(parts) {
  const labels = {work:"工作",study:"学习",health:"健康",life:"生活",planning:"总结与计划"};
  document.getElementById("scoreBreakdown").innerHTML = Object.entries(parts).map(([key,value])=>{
    const max = CATEGORY_INFO[key].weight;
    return `<div class="score-row"><span>${labels[key]}</span><div class="progress-track"><div class="progress-fill" style="width:${Math.round(value/max*100)}%"></div></div><strong>${value}/${max}</strong></div>`;
  }).join("");
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
async function updateTask(id, updater) {
  const task = currentDay.tasks.find(t=>t.id===id);
  if (!task) return;
  updater(task);
  await saveDay(currentDay);
  render();
}
function showToast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>el.classList.remove("show"),2200);
}
function showPage(pageId) {
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===pageId));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===pageId));
  window.scrollTo({top:0,behavior:"smooth"});
}
function openTaskDialog(task=null) {
  editingId = task?.id || null;
  document.getElementById("dialogTitle").textContent = task ? "编辑任务" : "添加任务";
  document.getElementById("taskTime").value = task?.time || "";
  document.getElementById("taskName").value = task?.name || "";
  document.getElementById("taskCategory").value = task?.category || "life";
  document.getElementById("deleteTaskBtn").style.display = task ? "inline-block" : "none";
  document.getElementById("taskDialog").showModal();
}
function closeTaskDialog() { document.getElementById("taskDialog").close(); }
function bindEvents() {
  document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
  document.getElementById("scheduleList").addEventListener("click",async e=>{
    const button = e.target.closest("button[data-action]");
    if (!button) return;
    const task = currentDay.tasks.find(t=>t.id===button.dataset.id);
    if (!task) return;
    if (button.dataset.action==="toggle") {
      await updateTask(task.id,t=>t.done=!t.done);
    } else openTaskDialog(task);
  });
  document.getElementById("addTaskBtn").addEventListener("click",()=>openTaskDialog());
  document.getElementById("closeDialog").addEventListener("click",closeTaskDialog);
  document.getElementById("cancelDialog").addEventListener("click",closeTaskDialog);
  document.getElementById("taskForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const time = document.getElementById("taskTime").value.trim();
    const name = document.getElementById("taskName").value.trim();
    const category = document.getElementById("taskCategory").value;
    if (!time || !name) return;
    if (editingId) {
      await updateTask(editingId,t=>{t.time=time;t.name=name;t.category=category;});
      showToast("任务已更新");
    } else {
      currentDay.tasks.push({id:`custom-${Date.now()}`,time,name,category,done:false,custom:true,priority:false});
      await saveDay(currentDay);
      render();
      showToast("已添加任务");
    }
    closeTaskDialog();
  });
  document.getElementById("deleteTaskBtn").addEventListener("click",async()=>{
    if (!editingId || !confirm("确定删除这个任务吗？")) return;
    currentDay.tasks = currentDay.tasks.filter(t=>t.id!==editingId);
    await saveDay(currentDay); render(); closeTaskDialog(); showToast("任务已删除");
  });
  document.getElementById("backupBtn").addEventListener("click",backupData);
  document.getElementById("restoreBtn").addEventListener("click",()=>document.getElementById("restoreInput").click());
  document.getElementById("restoreInput").addEventListener("change",restoreData);
}
async function backupData() {
  const tx = db.transaction(STORE,"readonly");
  const req = tx.objectStore(STORE).getAll();
  req.onsuccess = () => {
    const payload = {app:"Personal Life Management Lite",version:1,exportedAt:new Date().toISOString(),days:req.result};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href=url; a.download=`life-management-backup-${localDateKey()}.json`; a.click();
    URL.revokeObjectURL(url);
    showToast("备份文件已生成");
  };
}
async function restoreData(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const payload = JSON.parse(await file.text());
    if (payload.app!=="Personal Life Management Lite" || !Array.isArray(payload.days)) throw new Error("备份文件格式不正确");
    if (!confirm(`将导入 ${payload.days.length} 天的数据。相同日期的数据会被覆盖，是否继续？`)) return;
    const tx = db.transaction(STORE,"readwrite");
    payload.days.forEach(day=>{
      if (day && /^\d{4}-\d{2}-\d{2}$/.test(day.date) && Array.isArray(day.tasks)) tx.objectStore(STORE).put(day);
    });
    tx.oncomplete = async()=>{await loadToday();showToast("数据恢复完成");};
    tx.onerror = ()=>showToast("恢复失败，请检查备份文件");
  } catch(err) { alert(err.message || "无法读取备份文件"); }
  finally { event.target.value=""; }
}
async function init() {
  try {
    db = await openDatabase();
    bindEvents();
    await loadToday();
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
    }
  } catch(err) {
    console.error(err);
    document.body.innerHTML = `<main style="padding:24px;font-family:sans-serif"><h2>无法启动应用</h2><p>请使用 Safari 或 Chrome 的 HTTPS 地址打开，并确认浏览器允许网站存储数据。</p></main>`;
  }
}
init();
