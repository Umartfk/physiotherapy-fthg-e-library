(() => {
  const $ = (id) => document.getElementById(id);
  const config = window.APP_CONFIG || {};
  const configured = config.supabaseUrl && config.supabaseAnonKey &&
    !config.supabaseUrl.includes("YOUR_") && !config.supabaseAnonKey.includes("YOUR_");
  const supabase = configured && window.supabase
    ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey)
    : null;

  const demoResources = [
    {id:"demo-1",title:"Introduction to Physiotherapy Practice",author:"Department Learning Resource",category:"General",year:"2024",description:"An introductory resource covering the scope, principles and professional practice of physiotherapy.",demo:true},
    {id:"demo-2",title:"Foundations of Musculoskeletal Rehabilitation",author:"Clinical Education Unit",category:"Orthopaedics",year:"2023",description:"Core concepts in assessment, clinical reasoning and rehabilitation of musculoskeletal conditions.",demo:true},
    {id:"demo-3",title:"Neurological Rehabilitation: Principles and Practice",author:"Department Learning Resource",category:"Neurology",year:"2022",description:"A learning resource on neurological assessment and evidence-informed rehabilitation approaches.",demo:true}
  ];
  let resources = [];
  let user = null, role = "user", authMode = "login";

  $("year").textContent = new Date().getFullYear();
  const escapeHtml = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const notify = (msg) => { $("toast").textContent=msg; $("toast").classList.remove("hidden"); setTimeout(()=>$("toast").classList.add("hidden"),3000); };

  async function loadResources() {
    if (!supabase) { resources = demoResources; renderResources(); return; }
    const {data,error} = await supabase.from("resources").select("*").eq("is_published",true).order("created_at",{ascending:false});
    if (error) { console.error(error); resources=[]; renderResources(); notify("Could not load the catalogue. Check the Supabase setup."); return; }
    resources = data || []; renderResources();
  }
  function renderResources() {
    const q=$("searchInput").value.trim().toLowerCase(), cat=$("categoryFilter").value;
    const filtered=resources.filter(r => (!cat || r.category===cat) &&
      [r.title,r.author,r.description,r.category].join(" ").toLowerCase().includes(q));
    $("resourceCount").textContent=resources.length;
    $("resultCount").textContent=`Showing ${filtered.length} of ${resources.length} resources`;
    $("resourceGrid").innerHTML=filtered.map(r=>`
      <article class="resource-card">
        <div class="resource-top"><div class="resource-icon">▤</div><span class="category-pill">${escapeHtml(r.category||"General")}</span></div>
        <h3>${escapeHtml(r.title)}</h3><div class="resource-author">${escapeHtml(r.author||"Author not listed")}</div>
        <p class="resource-desc">${escapeHtml(r.description||"No description provided.")}</p>
        <div class="resource-footer"><span class="resource-year">${escapeHtml(r.year||"")}</span>
          <button class="resource-link" data-resource="${escapeHtml(r.id)}">Read / Download ↗</button></div>
      </article>`).join("");
    $("emptyState").classList.toggle("hidden",filtered.length!==0);
    $("resourceGrid").classList.toggle("hidden",filtered.length===0);
    $("resourceGrid").querySelectorAll("[data-resource]").forEach(b=>b.addEventListener("click",()=>openResource(b.dataset.resource)));
  }
  async function openResource(id) {
    const r=resources.find(x=>String(x.id)===String(id)); if(!r)return;
    if(r.demo){notify("Sample catalogue item — upload a PDF through the admin dashboard.");return;}
    if(!supabase){notify("Connect Supabase to open library files.");return;}
    const {data,error}=await supabase.storage.from(config.storageBucket||"library-pdfs").createSignedUrl(r.file_path,300);
    if(error){notify("Unable to open this PDF.");console.error(error);return;}
    window.open(data.signedUrl,"_blank","noopener");
  }
  $("searchInput").addEventListener("input",renderResources);
  $("categoryFilter").addEventListener("change",renderResources);

  function setAuthMode(mode){
    authMode=mode; const login=mode==="login";
    $("authTitle").textContent=login?"Welcome back":"Create your account";
    $("authSubtitle").textContent=login?"Sign in to your library account.":"Register to access library resources.";
    $("authSubmit").textContent=login?"Log in":"Create account";
    $("nameField").classList.toggle("hidden",login);
    $("fullName").required=!login;
    $("authSwitch").innerHTML=login?'New here? <button type="button" id="switchToSignup">Create an account</button>':'Already registered? <button type="button" id="switchToLogin">Log in</button>';
    const switchBtn=$("switchToSignup")||$("switchToLogin");
    switchBtn.addEventListener("click",()=>setAuthMode(login?"signup":"login"));
    $("authMessage").textContent="";
  }
  function openModal(id){$(id).classList.remove("hidden");}
  function closeModal(id){$(id).classList.add("hidden");}
  document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
  $("loginOpen").addEventListener("click",()=>{setAuthMode("login");openModal("authModal");});
  $("signupOpen").addEventListener("click",()=>{setAuthMode("signup");openModal("authModal");});
  $("authForm").addEventListener("submit",async e=>{
    e.preventDefault(); const msg=$("authMessage"); msg.textContent="";
    if(!supabase){msg.textContent="Authentication is not configured yet. Add your Supabase URL and anon key to config.js.";return;}
    const email=$("email").value.trim(),password=$("password").value;
    let result;
    if(authMode==="signup"){
      result=await supabase.auth.signUp({email,password,options:{data:{full_name:$("fullName").value.trim()}}});
    }else result=await supabase.auth.signInWithPassword({email,password});
    if(result.error){msg.textContent=result.error.message;return;}
    if(authMode==="signup" && !result.data.session){msg.textContent="Account created. Check your email to confirm registration.";return;}
    user=result.data.user; await refreshUser(); closeModal("authModal"); notify("Signed in successfully.");
  });
 async function refreshUser(){
    if(!supabase)return;

    const {data,error}=await supabase.auth.getSession();

    if(error){
      console.error("Session error:",error);
      return;
    }

    user=data.session?.user||null;
    role="user";

    if(user){
      const {data:p,error:profileError}=await supabase
        .from("profiles")
        .select("role")
        .eq("id",user.id)
        .single();

      if(profileError){
        console.error("Profile error:",profileError);
        notify("Could not verify administrator access.");
      }else{
        role=p?.role||"user";
      }
    }

    $("loginOpen").classList.toggle("hidden",!!user);
    $("signupOpen").classList.toggle("hidden",!!user);
    $("logoutBtn").classList.toggle("hidden",!user);
    $("adminOpen").classList.toggle("hidden",!user||role!=="admin");
  }
  }
  $("logoutBtn").addEventListener("click",async()=>{if(supabase)await supabase.auth.signOut();user=null;role="user";await refreshUser();notify("You have logged out.");});
  $("adminOpen").addEventListener("click",()=>openModal("adminModal"));
  $("resourceForm").addEventListener("submit",async e=>{
    e.preventDefault();const msg=$("resourceMessage");
    if(!supabase||!user||role!=="admin"){msg.textContent="Administrator access and Supabase configuration are required.";return;}
    const file=$("resourceFile").files[0];if(!file||file.type!=="application/pdf"){msg.textContent="Select a valid PDF file.";return;}
    if(file.size>25*1024*1024){msg.textContent="PDF must be 25 MB or smaller.";return;}
    $("resourceSubmit").disabled=true;msg.textContent="Uploading PDF…";
    const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
    const path=`${user.id}/${crypto.randomUUID()}-${safeName}`;
    const up=await supabase.storage.from(config.storageBucket||"library-pdfs").upload(path,file,{contentType:"application/pdf",upsert:false});
    if(up.error){msg.textContent=up.error.message;$("resourceSubmit").disabled=false;return;}
    const ins=await supabase.from("resources").insert({title:$("resourceTitle").value.trim(),author:$("resourceAuthor").value.trim(),category:$("resourceCategory").value,year:$("resourceYear").value||null,description:$("resourceDescription").value.trim(),file_path:path,uploaded_by:user.id,is_published:true});
    if(ins.error){await supabase.storage.from(config.storageBucket||"library-pdfs").remove([path]);msg.textContent=ins.error.message;$("resourceSubmit").disabled=false;return;}
    $("resourceForm").reset();$("resourceSubmit").disabled=false;msg.textContent="Resource uploaded.";await loadResources();notify("Resource added to the library.");
  });
  (async()=>{await refreshUser();await loadResources();if(supabase)supabase.auth.onAuthStateChange(()=>setTimeout(refreshUser,0));})();
})();
