const cfg=window.SITE_CONFIG||{};
const ready=cfg.supabaseUrl&&cfg.supabaseAnonKey&&!cfg.supabaseUrl.includes("YOUR_")&&!cfg.supabaseAnonKey.includes("YOUR_");
const db=ready&&window.supabase?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
const $=id=>document.getElementById(id);
const loginPanel=$("login-panel"),dashboard=$("dashboard");
if(!db)$("setup-warning").classList.remove("hidden");
function msg(id,text,cls=""){ $(id).textContent=text;$(id).className="notice "+cls; }
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function showSession(){
  if(!db)return;
  const {data:{session}}=await db.auth.getSession();
  loginPanel.classList.toggle("hidden",!!session);dashboard.classList.toggle("hidden",!session);
  if(session)await listPosts();
}
$("login-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!db){msg("login-msg","ابتدا اتصال Supabase را طبق راهنما تنظیم کن.","error");return;}
  msg("login-msg","در حال ورود…");
  const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});
  if(error)msg("login-msg","ورود ناموفق بود: "+error.message,"error");else{msg("login-msg","ورود موفق بود.","success");await showSession();}
});
$("logout").addEventListener("click",async()=>{await db.auth.signOut();await showSession();});
$("reset-form").addEventListener("click",()=>{$("post-form").reset();$("post-id").value="";});
$("post-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!db)return;
  const id=$("post-id").value;
  const row={title:$("title").value.trim(),category:$("category").value,excerpt:$("excerpt").value.trim(),image_url:$("image-url").value.trim()||null,content:$("content").value,published:$("published").checked};
  msg("save-msg","در حال ذخیره…");
  const result=id?await db.from("posts").update(row).eq("id",id):await db.from("posts").insert(row);
  if(result.error)msg("save-msg","خطا: "+result.error.message,"error");
  else{$("post-form").reset();$("post-id").value="";msg("save-msg","نوشته ذخیره شد.","success");await listPosts();}
});
async function listPosts(){
  const {data,error}=await db.from("posts").select("*").order("created_at",{ascending:false});
  if(error){$("managed-posts").textContent="خطا در دریافت نوشته‌ها: "+error.message;return;}
  $("managed-posts").innerHTML="<h3>همه نوشته‌ها</h3>"+(data.length?data.map(p=>`<div class="post-row"><div><strong>${esc(p.title)}</strong><div class="muted">${esc(p.category)} · ${p.published?"منتشرشده":"پیش‌نویس"}</div></div><div class="row-actions"><button class="btn secondary" data-edit="${p.id}">ویرایش</button><button class="btn danger" data-delete="${p.id}">حذف</button></div></div>`).join(""):"<p class='muted'>هنوز نوشته‌ای ثبت نشده است.</p>");
  $("managed-posts").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editPost(data.find(p=>p.id===b.dataset.edit))));
  $("managed-posts").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deletePost(b.dataset.delete)));
}
function editPost(p){$("post-id").value=p.id;$("title").value=p.title;$("category").value=p.category;$("excerpt").value=p.excerpt||"";$("image-url").value=p.image_url||"";$("content").value=p.content;$("published").checked=p.published;window.scrollTo({top:0,behavior:"smooth"});}
async function deletePost(id){if(!confirm("این نوشته حذف شود؟"))return;const {error}=await db.from("posts").delete().eq("id",id);if(error)alert("خطا: "+error.message);else await listPosts();}
showSession();