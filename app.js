const cfg = window.SITE_CONFIG || {};
const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
  !cfg.supabaseUrl.includes("YOUR_") && !cfg.supabaseAnonKey.includes("YOUR_");
let client = null;
if (ready && window.supabase) client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);

const demoPosts = [
  {id:"demo1",title:"چرا نوشتن، شیوه‌ای برای فکر کردن است؟",category:"اندیشه",excerpt:"نوشتن فقط ثبت دانسته‌ها نیست؛ راهی است برای مرتب کردن پرسش‌ها و روشن‌تر دیدن موضوعات.",content:"این یک نوشته نمونه است. پس از راه‌اندازی پایگاه داده، مقاله‌های واقعی از پنل مدیریت در اینجا نمایش داده می‌شوند.",created_at:new Date().toISOString()},
  {id:"demo2",title:"رابطه نرخ بهره و بازارهای مالی",category:"اقتصاد",excerpt:"چرا تغییر نرخ بهره می‌تواند بر ارزش دارایی‌ها و تصمیم سرمایه‌گذاران اثر بگذارد؟",content:"این متن نمونه است. می‌توانی آن را از پنل مدیریت با مقاله خودت جایگزین کنی.",created_at:new Date().toISOString()},
  {id:"demo3",title:"احساس حقارت از دیدگاه آدلر",category:"روان‌شناسی",excerpt:"نگاهی مقدماتی به یکی از مفاهیم مهم روان‌شناسی فردنگر.",content:"این متن نمونه است. پس از اتصال سرویس، نوشته‌های تو اینجا دیده می‌شوند.",created_at:new Date().toISOString()}
];
let allPosts = demoPosts;
const postsEl = document.getElementById("posts");
const countEl = document.getElementById("post-count");
function safe(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function dateFa(v){try{return new Intl.DateTimeFormat("fa-IR",{year:"numeric",month:"long",day:"numeric"}).format(new Date(v));}catch{return "";}}
function renderPosts(category="همه"){
  const items=allPosts.filter(p=>category==="همه"||p.category===category);
  countEl.textContent=`${allPosts.length} نوشته`;
  postsEl.innerHTML=items.length?items.map(p=>`<article class="post-card">
    <div class="post-meta"><span class="tag">${safe(p.category)}</span><span>${dateFa(p.created_at)}</span></div>
    <h3>${safe(p.title)}</h3><p>${safe(p.excerpt||"برای خواندن این نوشته باز کنید.")}</p>
    <button class="read-more" data-id="${safe(p.id)}">ادامه نوشته ←</button></article>`).join(""):`<div class="empty-state">در این دسته هنوز نوشته‌ای منتشر نشده است.</div>`;
}
async function loadPosts(){
  if(client){
    const {data,error}=await client.from("posts").select("*").eq("published",true).order("created_at",{ascending:false});
    if(!error) allPosts=data||[];
  }
  renderPosts();
}
document.getElementById("filters").addEventListener("click",e=>{
  const b=e.target.closest("button[data-category]");if(!b)return;
  document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderPosts(b.dataset.category);
});
postsEl.addEventListener("click",e=>{
  const b=e.target.closest("[data-id]");if(!b)return;
  const p=allPosts.find(x=>String(x.id)===b.dataset.id);if(!p)return;
  document.getElementById("article-content").innerHTML=`<div class="post-meta"><span class="tag">${safe(p.category)}</span><span>${dateFa(p.created_at)}</span></div><h2>${safe(p.title)}</h2>${p.image_url?`<img class="article-cover" src="${safe(p.image_url)}" alt="">`:""}<div class="article-body">${safe(p.content||"")}</div>`;
  document.getElementById("article-dialog").showModal();
});
document.getElementById("dialog-close").addEventListener("click",()=>document.getElementById("article-dialog").close());
loadPosts();