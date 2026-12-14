const ADMIN_EMAIL = "ahmedbinrashid2004@gmail.com";
const STORAGE_KEYS = { donors: "srw_donors_v2", banks: "srw_banks_v2" };
const ICONS = {
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h4l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v4c0 1-1 2-2 2C10 20 4 14 4 5c0-1 1-2 2-2Z"/></svg>'
};
const readStore = (key, fallback = []) => {
  try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : fallback; }
  catch { return fallback; }
};
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3500);
}
function setupNavigation() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("navLinks");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    nav.classList.toggle("is-open", !expanded);
  });
}
function setupDirectory() {
  const form = document.getElementById("quickSearchForm");
  const results = document.getElementById("bloodBankGrid");
  if (!form || !results) return;
  const banks = readStore(STORAGE_KEYS.banks);
  const render = (group = "ALL", city = "") => {
    const matches = banks.filter(bank => {
      const cityMatch = !city || [bank.city, bank.name].some(value => String(value || "").toLowerCase().includes(city.toLowerCase()));
      const groupMatch = group === "ALL" || Number(bank.stock?.[group] || 0) > 0;
      return cityMatch && groupMatch;
    });
    if (!matches.length) {
      results.innerHTML = '<p class="empty-state">No verified blood-bank listings match this search. Please contact a licensed local blood service or hospital directly to confirm availability.</p>';
      return;
    }
    results.replaceChildren();
    matches.forEach(bank => {
      const card = document.createElement("article");
      card.className = "bank-result";
      const name = document.createElement("h3"); name.textContent = bank.name;
      const cityLine = document.createElement("p"); cityLine.className = "bank-meta"; cityLine.innerHTML = ICONS.pin; cityLine.append(document.createTextNode(" " + (bank.city || "Location not provided")));
      const phoneLine = document.createElement("p"); phoneLine.className = "bank-meta"; phoneLine.innerHTML = ICONS.phone; phoneLine.append(document.createTextNode(" " + (bank.phone || "Contact not provided")));
      const status = document.createElement("span"); status.className = "pending-label"; status.textContent = "Confirm availability directly";
      card.append(name, cityLine, phoneLine, status); results.append(card);
    });
  };
  form.addEventListener("submit", event => { event.preventDefault(); render(document.getElementById("searchBloodGroup").value, document.getElementById("searchCity").value.trim()); });
  render();
}
function setupDonorForm() {
  const form = document.getElementById("donorForm");
  if (!form) return;
  const steps = [...form.querySelectorAll(".form-step")];
  const prev = document.getElementById("prevStep");
  const next = document.getElementById("nextStep");
  const submit = document.getElementById("submitDonor");
  const label = document.getElementById("stepLabel");
  const percent = document.getElementById("progressPercent");
  const bar = document.getElementById("progressBar");
  const feedback = document.getElementById("formFeedback");
  let current = 0;
  const stepNames = ["Your details", "Donation information", "Review & consent"];
  const field = id => document.getElementById(id);
  const value = id => field(id).value.trim();
  function showStep(index) {
    current = index;
    steps.forEach((step, i) => step.classList.toggle("active", i === current));
    const progress = Math.round(((current + 1) / steps.length) * 100);
    label.textContent = "Step " + (current + 1) + " of " + steps.length + " · " + stepNames[current];
    percent.textContent = progress + "%"; bar.style.width = progress + "%";
    prev.disabled = current === 0;
    next.hidden = current === steps.length - 1;
    submit.hidden = current !== steps.length - 1;
    feedback.textContent = "";
  }
  function validateStep() {
    const inputs = [...steps[current].querySelectorAll("input:not([type=checkbox]), select")];
    for (const input of inputs) {
      if (!input.checkValidity()) { input.reportValidity(); return false; }
    }
    return true;
  }
  function showReview() {
    const details = [
      ["Full name", value("donorName")], ["Email", value("donorEmail") || "Not provided"],
      ["Phone", value("donorPhone")], ["Blood group", value("donorGroup")],
      ["City", value("donorCity")], ["Contact preference", value("donorAvailability")]
    ];
    const box = document.getElementById("reviewDetails"); box.replaceChildren();
    details.forEach(([labelText, detail]) => {
      const row = document.createElement("div"); row.className = "review-row";
      const term = document.createElement("span"); term.textContent = labelText;
      const val = document.createElement("strong"); val.textContent = detail;
      row.append(term, val); box.append(row);
    });
  }
  next.addEventListener("click", () => {
    if (!validateStep()) return;
    if (current === 1) showReview();
    showStep(Math.min(current + 1, steps.length - 1));
  });
  prev.addEventListener("click", () => showStep(Math.max(current - 1, 0)));
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!validateStep() || !field("donorConsent").checked) {
      feedback.textContent = "Please confirm the consent checkbox before submitting."; return;
    }
    const application = {
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
      name: value("donorName"), email: value("donorEmail"), phone: value("donorPhone"),
      group: value("donorGroup"), city: value("donorCity"),
      availability: value("donorAvailability"), submittedAt: new Date().toISOString(),
      status: "Saved in this browser; email not yet sent"
    };
    try {
      const saved = readStore(STORAGE_KEYS.donors);
      saved.unshift(application);
      localStorage.setItem(STORAGE_KEYS.donors, JSON.stringify(saved));
    } catch {
      feedback.textContent = "Your browser could not save this application. Check available site storage and try again."; return;
    }
    const subject = encodeURIComponent("New blood donor application — " + application.name);
    const body = encodeURIComponent(
      "New donor application for Rashid Memorial Blood Link\n\n" +
      "Name: " + application.name + "\nEmail: " + (application.email || "Not provided") +
      "\nPhone: " + application.phone + "\nBlood group: " + application.group +
      "\nCity: " + application.city + "\nContact preference: " + application.availability +
      "\nSubmitted: " + application.submittedAt +
      "\n\nPlease review this application and contact the donor if appropriate."
    );
    feedback.textContent = "Application saved in this browser. Your email app will open with the details; press Send there to deliver it.";
    const mailLink = "mailto:" + ADMIN_EMAIL + "?subject=" + subject + "&body=" + body;
    window.location.href = mailLink;
    form.reset(); showStep(0);
  });
  showStep(0);
}
document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupDirectory();
  setupDonorForm();
});