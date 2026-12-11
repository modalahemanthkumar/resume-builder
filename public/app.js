const $ = (id) => document.getElementById(id);
const fields = ["name","email","phone","address","website","summary","degree","college","year","grade","skills","experience","resumeTitle"];
let currentResumeId = null;
let toastTimer;

function value(id) { return $(id).value.trim(); }
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}
function getResumeData() {
  return {
    name:value("name"), email:value("email"), phone:value("phone"),
    address:value("address"), website:value("website"), summary:value("summary"),
    degree:value("degree"), college:value("college"), year:value("year"),
    grade:value("grade"), skills:value("skills"), experience:value("experience")
  };
}
function setForm(data, title) {
  fields.forEach(id => { if ($(id)) $(id).value = id === "resumeTitle" ? (title || "My Professional Resume") : (data[id] || ""); });
  currentResumeId = null;
  updatePreview();
}
function setText(id, text) { $(id).textContent = text || ""; }
function updatePreview() {
  const d = getResumeData();
  setText("pName", d.name || "Your Name");
  setText("pContact", [d.email,d.phone,d.address].filter(Boolean).join(" · ") || "Email · Phone · Location");
  setText("pWebsite", d.website);
  setText("pSummary", d.summary || "Your professional summary will appear here.");
  setText("pDegree", d.degree || "Your degree");
  setText("pCollege", d.college || "College or university");
  setText("pYear", d.year ? `Graduation: ${d.year}` : "");
  setText("pGrade", d.grade ? `Grade: ${d.grade}` : "");
  setText("pSkills", d.skills || "Your skills will appear here.");
  setText("pExperience", d.experience || "Your projects and experience will appear here.");
}
fields.filter(id => id !== "resumeTitle").forEach(id => $(id).addEventListener("input", updatePreview));

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type":"application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

async function generateAI(type) {
  const button = document.querySelector(`[data-ai="${type}"]`);
  const details = getResumeData();
  if (type === "summary" && !details.name && !details.degree && !details.skills) {
    showToast("Enter some personal, education or skills details first."); return;
  }
  if (type === "experience" && !details.experience) {
    showToast("Add a project or experience description first."); return;
  }
  if (type === "skills" && !details.degree && !details.experience) {
    showToast("Add your education or project details first."); return;
  }
  const original = button.textContent;
  button.disabled = true;
  button.textContent = "✦ Generating…";
  try {
    const data = await api("/api/ai/generate", {
      method:"POST", body:JSON.stringify({ type, details })
    });
    const target = type === "summary" ? "summary" : type;
    if (type === "skills" && value("skills")) {
      $("skills").value = `${value("skills")}\nAI suggestions to verify: ${data.result}`;
    } else {
      $(target).value = data.result;
    }
    updatePreview();
    showToast("AI content generated. Review it before using it.");
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}

document.querySelectorAll("[data-ai]").forEach(button =>
  button.addEventListener("click", () => generateAI(button.dataset.ai))
);

$("resumeForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = value("resumeTitle");
  if (!title) return showToast("Please enter a resume title.");
  const saveButton = event.submitter;
  saveButton.disabled = true;
  try {
    const result = await api("/api/resumes", {
      method:"POST",
      body:JSON.stringify({ title, resume_data:getResumeData() })
    });
    currentResumeId = result.resume.id;
    showToast("Resume saved successfully.");
    await loadResumes();
  } catch (error) {
    showToast(error.message);
  } finally {
    saveButton.disabled = false;
  }
});

async function loadResumes() {
  const container = $("savedResumes");
  try {
    const data = await api("/api/resumes");
    container.replaceChildren();
    if (!data.resumes.length) {
      container.innerHTML = '<p class="muted">No saved resumes yet. Save your first resume above.</p>';
      return;
    }
    data.resumes.forEach(resume => {
      const row = document.createElement("div");
      row.className = "saved-item";
      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = resume.title;
      const date = document.createElement("small");
      date.textContent = new Date(resume.created_at).toLocaleString();
      info.append(title,date);
      const actions = document.createElement("div");
      actions.className = "saved-actions";
      const open = document.createElement("button");
      open.className = "mini-btn"; open.textContent = "Open";
      open.addEventListener("click", () => openResume(resume.id));
      const del = document.createElement("button");
      del.className = "mini-btn delete"; del.textContent = "Delete";
      del.addEventListener("click", () => deleteResume(resume.id));
      actions.append(open,del); row.append(info,actions); container.append(row);
    });
  } catch (error) {
    container.textContent = error.message;
  }
}
async function openResume(id) {
  try {
    const data = await api(`/api/resumes/${id}`);
    setForm(data.resume.resume_data, data.resume.title);
    currentResumeId = id;
    showToast("Resume loaded.");
    window.scrollTo({top:0,behavior:"smooth"});
  } catch (error) { showToast(error.message); }
}
async function deleteResume(id) {
  if (!confirm("Delete this saved resume?")) return;
  try {
    await api(`/api/resumes/${id}`, {method:"DELETE"});
    if (currentResumeId === id) currentResumeId = null;
    showToast("Resume deleted.");
    loadResumes();
  } catch (error) { showToast(error.message); }
}
$("refreshBtn").addEventListener("click", loadResumes);
$("printBtn").addEventListener("click", () => window.print());
$("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  $("themeBtn").textContent = document.body.classList.contains("dark") ? "☀ Light" : "☾ Theme";
});
updatePreview();
loadResumes();