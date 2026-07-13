// =============================
// Contact Manager
// =============================

let contacts = JSON.parse(localStorage.getItem("contacts")) || [];

const DEFAULT_WA_MESSAGE =
`Hello {name}, 👋

Today's fresh leads are available.

Reply YES if interested.`;

let waMessage = localStorage.getItem("waMessage") || DEFAULT_WA_MESSAGE;

const contactList = document.getElementById("contactList");
const popup = document.getElementById("popup");
const editPopup = document.getElementById("editPopup");
const confirmModal = document.getElementById("confirmModal");

const addBtn = document.getElementById("addBtn");
const saveBtn = document.getElementById("saveContact");

const search = document.getElementById("search");

const total = document.getElementById("total");
const pending = document.getElementById("pending");
const done = document.getElementById("done");

let editingId = null;
let confirmResolve = null;

// =============================
// WhatsApp Message
// =============================

const waMessageBox = document.getElementById("waMessage");

waMessageBox.value = waMessage;

document.getElementById("saveMessageBtn").onclick = () => {

waMessage = waMessageBox.value.trim();

if(waMessage === ""){

toastWarning("Message cannot be empty");

return;

}

localStorage.setItem("waMessage", waMessage);

toast("WhatsApp message saved");

};

// =============================
// Custom Confirm Modal
// =============================

function showConfirm(title, message, okLabel = "Delete") {

return new Promise((resolve) => {

document.getElementById("confirmTitle").textContent = title;
document.getElementById("confirmMessage").textContent = message;
document.getElementById("confirmOk").textContent = okLabel;

confirmModal.style.display = "flex";
confirmResolve = resolve;

});

}

document.getElementById("confirmOk").onclick = () => {

confirmModal.style.display = "none";

if(confirmResolve) confirmResolve(true);
confirmResolve = null;

};

document.getElementById("confirmCancel").onclick = () => {

confirmModal.style.display = "none";

if(confirmResolve) confirmResolve(false);
confirmResolve = null;

};

// =============================
// Open Popup
// =============================

addBtn.onclick = () => {

popup.style.display = "flex";

};

// Close popup on backdrop click

window.onclick = (e)=>{

if(e.target === popup) popup.style.display = "none";
if(e.target === editPopup) editPopup.style.display = "none";
if(e.target === confirmModal) {

confirmModal.style.display = "none";
if(confirmResolve) confirmResolve(false);
confirmResolve = null;

}

};

// =============================
// Save Contact
// =============================

saveBtn.onclick = ()=>{

const name=document.getElementById("name").value.trim();

const phone=document.getElementById("phone").value.trim();

const note=document.getElementById("note").value.trim();

if(name=="" || phone==""){

toastWarning("Please Fill All Details");

return;

}

contacts.push({

id:Date.now(),

name,

phone,

note,

status:"Pending"

});

saveStorage();

popup.style.display="none";

document.getElementById("name").value="";
document.getElementById("phone").value="";
document.getElementById("note").value="";

render();

toast("Contact saved successfully");

};

// =============================
// Save Local Storage
// =============================

function saveStorage(){

localStorage.setItem(

"contacts",

JSON.stringify(contacts)

);

}

// =============================
// Delete Contact
// =============================

async function deleteContact(id){

const c = contacts.find(x=>x.id==id);
const name = c ? c.name : "this contact";

if(!await showConfirm("Delete Contact", `Delete ${name}?`)) return;

contacts = contacts.filter(

c=>c.id!=id

);

saveStorage();

render();

toast("Contact deleted");

}

// =============================
// Complete Contact
// =============================

function completeContact(id){

contacts = contacts.map(c=>{

if(c.id==id){

c.status="Completed";

}

return c;

});

saveStorage();

render();

toast("Contact marked as completed");

}

// =============================
// Edit Contact
// =============================

function editContact(id){

const c = contacts.find(x=>x.id==id);

if(!c) return;

editingId = id;

document.getElementById("editName").value = c.name;
document.getElementById("editPhone").value = c.phone;
document.getElementById("editNote").value = c.note || "";

editPopup.style.display = "flex";

}

document.getElementById("cancelEdit").onclick = () => {

editPopup.style.display = "none";
editingId = null;

};

document.getElementById("saveEdit").onclick = () => {

const name = document.getElementById("editName").value.trim();
const phone = document.getElementById("editPhone").value.trim();
const note = document.getElementById("editNote").value.trim();

if(name==="" || phone===""){

toastWarning("Please Fill All Details");

return;

}

const c = contacts.find(x=>x.id==editingId);

if(!c) return;

c.name = name;
c.phone = phone;
c.note = note;

saveStorage();

editPopup.style.display = "none";
editingId = null;

render();

toast("Contact updated successfully");

};

// =============================
// Dashboard
// =============================

function dashboard(){

total.innerHTML = contacts.length;

pending.innerHTML = contacts.filter(

c=>c.status=="Pending"

).length;

done.innerHTML = contacts.filter(

c=>c.status=="Completed"

).length;

}

// =============================
// Render
// =============================

function render(){

contactList.innerHTML="";

const sortedContacts = [...contacts].sort((a,b)=>{

if(a.status==="Pending" && b.status==="Completed") return -1;

if(a.status==="Completed" && b.status==="Pending") return 1;

return 0;

});

sortedContacts.forEach(c=>{

contactList.innerHTML += `

<div class="contact">

<h3>${c.name}</h3>

<p>

<b>📞</b>

${c.phone}

</p>

<p>

${c.note}

</p>

<span class="status ${c.status=="Completed" ? "done":"pending"}">

${c.status}

</span>

<div class="actions">

<button
class="edit"
onclick="editContact(${c.id})">
<i class="fa-solid fa-pen"></i>
Edit
</button>

${
c.status=="Pending"
?
`
<button
class="complete"
onclick="completeContact(${c.id})">
<i class="fa-solid fa-check"></i>
Done
</button>

<button
class="whatsapp"
onclick="sendWhatsApp('${c.name}','${c.phone}',${c.id})">
<i class="fa-brands fa-whatsapp"></i>
WhatsApp
</button>
`
:
""
}

<button
class="delete"
onclick="deleteContact(${c.id})">
<i class="fa-solid fa-trash"></i>
Delete
</button>

</div>



</div>

`;

});

dashboard();

}

// =============================
// Search
// =============================

search.onkeyup=()=>{

let value=search.value.toLowerCase();

let cards=document.querySelectorAll(".contact");

cards.forEach(card=>{

card.style.display=

card.innerText.toLowerCase().includes(value)

?

"block"

:

"none";

});

};

// =============================
// Reset Status
// =============================

document.getElementById("resetBtn").onclick = async () => {

if(!await showConfirm("Reset Status", "Reset all contacts to Pending?", "Reset")) return;

contacts.forEach(c=>{
c.status="Pending";
});

saveStorage();
render();
toast("All contacts reset to Pending");

};

// =============================
// Clear All Contacts
// =============================

document.getElementById("clearBtn").onclick = async () => {

if(!await showConfirm("Clear All", "Delete ALL contacts?", "Delete All")) return;

contacts = [];

saveStorage();

render();

toast("All contacts deleted");

};

// =============================
// Export CSV
// =============================

document.getElementById("exportBtn").onclick=()=>{

let csv="Name,Phone,Note,Status\n";

contacts.forEach(c=>{

csv+=`${c.name},${c.phone},${c.note},${c.status}\n`;

});

let blob=new Blob([csv]);

let a=document.createElement("a");

a.href=URL.createObjectURL(blob);

a.download="contacts.csv";

a.click();

toast("Contacts exported");

};

// =============================
// Import CSV
// =============================

document.getElementById("csvFile").addEventListener(

"change",

function(e){

let file=e.target.files[0];

if(!file) return;

let reader=new FileReader();

reader.onload=function(){

let rows=reader.result.split("\n");

rows.shift();

rows.forEach(r=>{

let cols=r.split(",");

if(cols.length>=2){

contacts.push({

id:Date.now()+Math.random(),

name:cols[0],

phone:cols[1],

note:cols[2]||"",

status:cols[3]||"Pending"

});

}

});

saveStorage();

render();

toast("Contacts imported");

};

reader.readAsText(file);

e.target.value="";

}

);

// =============================
// Start
// =============================

render();


// ============================
// Progress Bar
// ============================

function updateProgress(){

let completed = contacts.filter(

c=>c.status=="Completed"

).length;

let percent=0;

if(contacts.length>0){

percent=Math.round(

(completed/contacts.length)*100

);

}

document.getElementById("progressBar").style.width=percent+"%";

document.getElementById("progressText").innerHTML=percent+"%";

}

// ============================
// Toast
// ============================

function toast(msg){

const t=document.getElementById("toast");

t.innerHTML=msg;
t.className="toast";

t.style.display="block";

setTimeout(()=>{

t.style.display="none";

},2000);

}

function toastWarning(msg){

const t=document.getElementById("toast");

t.innerHTML=msg;
t.className="toast toast-warning";

t.style.display="block";

setTimeout(()=>{

t.style.display="none";

},2500);

}

// ============================
// Theme
// ============================

document.getElementById("themeBtn").onclick=()=>{

document.body.classList.toggle("light");

toast("Theme Changed");

};

// ============================
// Dashboard Update
// ============================

const oldDashboard = dashboard;

dashboard=function(){

oldDashboard();

updateProgress();

};

// =============================
// WhatsApp
// =============================

function sendWhatsApp(name, phone, id){

const message = waMessage.replace(/\{name\}/g, name);

const isMobile =
/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

const url = isMobile
? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
: `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;

contacts = contacts.map(c=>{
if(c.id==id){
c.status="Completed";
}
return c;
});

saveStorage();
render();

window.open(url,"_blank");

}
