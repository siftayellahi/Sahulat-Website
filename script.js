// Provider records load from providers.json in this folder.
let providers = [];
async function loadProviders(){
  try {
    const response = await fetch("providers.json");
    if (!response.ok) throw new Error("Could not load providers.json");
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Provider data must be an array");
    providers = data;
    renderProviders();
  } catch (error) {
    console.error(error);
    document.getElementById("providerGrid").innerHTML =
      '<p class="data-error">Provider data could not be loaded. Keep providers.json beside the other files and run with VS Code Live Server.</p>';
    document.getElementById("resultsCount").textContent = "Provider data unavailable";
  }
}
let activeCategory = "All";
let searchTerm = "";
let currentProvider = null;
let toastTimer;

const providerGrid = document.getElementById("providerGrid");
const resultsCount = document.getElementById("resultsCount");
const areaFilter = document.getElementById("areaFilter");
const sortFilter = document.getElementById("sortFilter");

function money(amount){return "Rs. "+Number(amount).toLocaleString("en-PK");}
function renderProviders(){
 let list = providers.filter(p => {
   const matchesCategory = activeCategory==="All" || p.service===activeCategory;
   const matchesArea = areaFilter.value==="All" || p.area===areaFilter.value;
   const text = (p.name+" "+p.service+" "+p.specialty+" "+p.area).toLowerCase();
   return matchesCategory && matchesArea && text.includes(searchTerm.toLowerCase());
 });
 if(sortFilter.value==="price-low") list.sort((a,b)=>a.price-b.price);
 if(sortFilter.value==="rating") list.sort((a,b)=>b.rating-a.rating);
 resultsCount.textContent = `Showing ${list.length} provider${list.length===1?"":"s"}`;
 providerGrid.innerHTML = list.map(p=>`
  <article class="provider-card">
   <div class="provider-top">
    <div class="provider-avatar ${p.tone}" aria-hidden="true">${p.emoji}</div>
    <div class="provider-info"><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.specialty)}</p></div>
    <span class="verified">✓ Verified</span>
   </div>
   <div class="provider-meta"><span>★ ${p.rating.toFixed(1)}</span><span>⌖ ${escapeHTML(p.area)}</span><span>◷ ${escapeHTML(p.experience)}</span></div>
   <p class="provider-desc">${escapeHTML(p.description)}</p>
   <div class="provider-bottom"><div><div class="price-label">ESTIMATED PRICE</div><div class="price-value">${money(p.price)} – ${money(p.priceMax)}</div></div><button class="view-btn" type="button" onclick="openProfile(${p.id})">View profile →</button></div>
  </article>`).join("");
 document.getElementById("emptyState").classList.toggle("hidden",list.length!==0);
 providerGrid.classList.toggle("hidden",list.length===0);
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function resetFilters(){activeCategory="All";searchTerm="";areaFilter.value="All";sortFilter.value="recommended";document.getElementById("searchInput").value="";document.querySelectorAll(".category-card").forEach(b=>b.classList.toggle("active",b.dataset.category==="All"));renderProviders();}
document.querySelectorAll(".category-card").forEach(button=>button.addEventListener("click",()=>{activeCategory=button.dataset.category;document.querySelectorAll(".category-card").forEach(b=>b.classList.toggle("active",b===button));renderProviders();document.getElementById("providers").scrollIntoView({behavior:"smooth"});}));
areaFilter.addEventListener("change",renderProviders);sortFilter.addEventListener("change",renderProviders);
document.getElementById("clearFilters").addEventListener("click",resetFilters);
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();searchTerm=document.getElementById("searchInput").value.trim();activeCategory="All";document.querySelectorAll(".category-card").forEach(b=>b.classList.toggle("active",b.dataset.category==="All"));renderProviders();document.getElementById("providers").scrollIntoView({behavior:"smooth"});});

function openProfile(id){
 const p=providers.find(item=>item.id===id);if(!p)return;currentProvider=p;
 document.getElementById("profileContent").innerHTML=`
  <div class="provider-avatar ${p.tone}" style="width:58px;height:58px;font-size:27px;margin-bottom:15px">${p.emoji}</div>
  <p class="profile-category">${escapeHTML(p.service)} · ${escapeHTML(p.specialty)}</p>
  <h2 id="profileName">${escapeHTML(p.name)}</h2>
  <p class="profile-description">${escapeHTML(p.description)}</p>
  <div class="profile-details">
   <div class="detail-box"><small>Customer rating</small><strong>★ ${p.rating.toFixed(1)} / 5</strong></div>
   <div class="detail-box"><small>Areas served</small><strong>${escapeHTML(p.area)}</strong></div>
   <div class="detail-box"><small>Experience</small><strong>${escapeHTML(p.experience)}</strong></div>
   <div class="detail-box"><small>Price range</small><strong>${money(p.price)} – ${money(p.priceMax)}</strong></div>
  </div>
  <button class="btn btn-primary" onclick="openBooking(${p.id})">Book now <span>→</span></button>`;
 document.getElementById("profileModal").classList.remove("hidden");document.body.style.overflow="hidden";
}
function closeModal(){document.getElementById("profileModal").classList.add("hidden");document.body.style.overflow="";}
function openBooking(id){
 const p=providers.find(item=>item.id===id);if(!p)return;currentProvider=p;closeModal();
 document.getElementById("providerId").value=p.id;
 document.getElementById("bookingProvider").textContent=`Booking request for ${p.name} · ${p.specialty}`;
 document.getElementById("bookingForm").reset();document.getElementById("providerId").value=p.id;
 const today=new Date();const localDate=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().split("T")[0];
 document.getElementById("bookingDate").min=localDate;
 document.getElementById("formError").classList.add("hidden");
 document.getElementById("bookingModal").classList.remove("hidden");document.body.style.overflow="hidden";
}
function closeBookingModal(){document.getElementById("bookingModal").classList.add("hidden");document.body.style.overflow="";}
document.getElementById("bookingForm").addEventListener("submit",e=>{
 e.preventDefault();const form=e.currentTarget;const error=document.getElementById("formError");
 const name=document.getElementById("customerName").value.trim(),phone=document.getElementById("customerPhone").value.trim(),area=document.getElementById("customerArea").value,date=document.getElementById("bookingDate").value,time=document.getElementById("bookingTime").value;
 const phoneValid=/^(03\d{9}|\+923\d{9})$/.test(phone.replace(/[\s-]/g,""));
 if(!name||!phone||!area||!date||!time){error.textContent="Please complete all required fields.";error.classList.remove("hidden");return;}
 if(!phoneValid){error.textContent="Please enter a valid Pakistani mobile number, e.g. 03001234567.";error.classList.remove("hidden");document.getElementById("customerPhone").focus();return;}
 const today=new Date();today.setHours(0,0,0,0);const chosen=new Date(date+"T00:00:00");
 if(chosen<today){error.textContent="Please choose today or a future date.";error.classList.remove("hidden");return;}
 const p=providers.find(item=>item.id===Number(document.getElementById("providerId").value));
 const booking={id:Date.now(),providerId:p.id,provider:p.name,service:p.specialty,name,phone,area,date,time,notes:document.getElementById("bookingNotes").value.trim(),status:"Pending"};
 const bookings=getBookings();bookings.unshift(booking);localStorage.setItem("sahulatBookings",JSON.stringify(bookings));
 closeBookingModal();showToast("Your booking request has been saved!");showBookings();
});
function getBookings(){try{return JSON.parse(localStorage.getItem("sahulatBookings")||"[]");}catch{return [];}}
function updateBooking(id,status){const list=getBookings().map(b=>b.id===id?{...b,status}:b);localStorage.setItem("sahulatBookings",JSON.stringify(list));renderBookings();showToast("Booking updated.");}
function renderBookings(){
 const list=getBookings(),container=document.getElementById("bookingList");
 if(!list.length){container.innerHTML='<div class="no-bookings">You have no bookings yet.<br>Find a provider and make your first booking.</div>';return;}
 container.innerHTML=list.map(b=>`
 <article class="booking-item"><div><h3>${escapeHTML(b.provider)} <span style="font-weight:500;color:#829087">· ${escapeHTML(b.service)}</span></h3><p>${escapeHTML(b.date)} · ${escapeHTML(b.time)} · ${escapeHTML(b.area)}</p><p>Booked by ${escapeHTML(b.name)}${b.notes?" · "+escapeHTML(b.notes):""}</p></div><div class="booking-actions"><span class="status ${b.status.toLowerCase()}">${escapeHTML(b.status)}</span>${b.status==="Pending"?`<button class="mini-btn" onclick="updateBooking(${b.id},'Confirmed')">Mark confirmed</button>`:""}${b.status==="Confirmed"?`<button class="mini-btn" onclick="updateBooking(${b.id},'Completed')">Mark completed</button>`:""}${!["Completed","Cancelled"].includes(b.status)?`<button class="mini-btn" onclick="updateBooking(${b.id},'Cancelled')">Cancel</button>`:""}</div></article>`).join("");
}
function showBookings(){document.getElementById("home").classList.add("hidden");document.querySelectorAll("main>section:not(#bookings)").forEach(s=>s.classList.add("hidden"));document.getElementById("bookings").classList.remove("hidden");renderBookings();window.scrollTo({top:0,behavior:"smooth"});}
function showHome(){document.getElementById("home").classList.remove("hidden");document.querySelectorAll("main>section:not(#bookings)").forEach(s=>s.classList.remove("hidden"));document.getElementById("bookings").classList.add("hidden");window.scrollTo({top:0,behavior:"smooth"});}
function showToast(message){const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2800);}
let urduMode = false;
const bilingualText = [
  [".main-nav a:nth-child(1)", "Services", "خدمات"],
  [".main-nav a:nth-child(2)", "Find providers", "سروس فراہم کرنے والے"],
  [".main-nav a:nth-child(3)", "How it works", "طریقہ کار"],
  [".header-bookings", "My bookings", "میری بکنگ"],
  [".hero-copy", "Book trusted home services, health appointments and tutors — all with a few simple clicks.", "گھریلو خدمات، صحت کی اپائنٹمنٹس اور ٹیوٹرز آسانی سے بک کریں۔"],
  [".hero-search .btn", "Search providers", "سروس تلاش کریں"]
];
document.getElementById("languageToggle").addEventListener("click",()=>{
  urduMode = !urduMode;
  document.documentElement.lang = urduMode ? "ur" : "en";
  bilingualText.forEach(([selector, english, urdu])=>{
    const element = document.querySelector(selector);
    if (!element) return;
    if (!element.dataset.englishText) element.dataset.englishText = english;
    element.textContent = urduMode ? urdu : element.dataset.englishText;
  });
  document.getElementById("languageToggle").textContent = urduMode ? "English" : "اردو";
  showToast(urduMode ? "اردو موڈ فعال ہے" : "English mode enabled");
});
document.getElementById("profileModal").addEventListener("click",e=>{if(e.target.id==="profileModal")closeModal();});
document.getElementById("bookingModal").addEventListener("click",e=>{if(e.target.id==="bookingModal")closeBookingModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();closeBookingModal();}});
loadProviders();
