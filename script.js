// Blood Compatibility Map (Recipient -> Compatible Donors)
const COMPATIBILITY = {
  "A+": "Can receive from: A+, A-, O+, O-",
  "A-": "Can receive from: A-, O-",
  "B+": "Can receive from: B+, B-, O+, O-",
  "B-": "Can receive from: B-, O-",
  "AB+": "Universal Recipient! Can receive from ALL blood groups.",
  "AB-": "Can receive from: AB-, A-, B-, O-",
  "O+": "Can receive from: O+, O-",
  "O-": "Can receive from: O- only (Universal Donor to others!)"
};

// Initial Seed Data for Demonstration
const DEFAULT_BANKS = [
  {
    id: 1,
    name: "Shaheed Rashid Wani Memorial Blood Center",
    city: "Srinagar",
    address: "Central Medical Enclave, Main Road",
    phone: "+91 194 245 0011",
    stock: { "A+": 14, "A-": 4, "B+": 18, "B-": 3, "AB+": 7, "AB-": 2, "O+": 22, "O-": 6 }
  },
  {
    id: 2,
    name: "District Hospital Blood Bank",
    city: "Anantnag",
    address: "Hospital Road, Sector 2",
    phone: "+91 193 222 1199",
    stock: { "A+": 9, "A-": 2, "B+": 11, "B-": 0, "AB+": 5, "AB-": 1, "O+": 15, "O-": 3 }
  },
  {
    id: 3,
    name: "Red Crescent Emergency Blood Bank",
    city: "Baramulla",
    address: "Near Civil Hospital Campus",
    phone: "+91 195 223 4400",
    stock: { "A+": 6, "A-": 1, "B+": 8, "B-": 2, "AB+": 3, "AB-": 0, "O+": 10, "O-": 4 }
  }
];

const DEFAULT_REQUESTS = [
  {
    id: 101,
    patientName: "Tariq Ahmad",
    bloodGroup: "O-",
    units: 2,
    urgency: "Critical",
    hospital: "SMHS Hospital, Srinagar",
    phone: "+91 99061 12345",
    time: "15 mins ago"
  },
  {
    id: 102,
    patientName: "Sana Parveen",
    bloodGroup: "B+",
    units: 3,
    urgency: "Urgent",
    hospital: "District Hospital, Anantnag",
    phone: "+91 94190 54321",
    time: "1 hour ago"
  }
];

const DEFAULT_DONORS = [
  { name: "Ahmed Hassan Wani", group: "O+", city: "Srinagar", phone: "+91 98765 00001" },
  { name: "Bilal Bhat", group: "A-", city: "Anantnag", phone: "+91 98765 00002" },
  { name: "Zoya Khan", group: "B+", city: "Baramulla", phone: "+91 98765 00003" }
];

// Load from localStorage or use defaults
let bloodBanks = JSON.parse(localStorage.getItem("srw_banks")) || DEFAULT_BANKS;
let emergencyRequests = JSON.parse(localStorage.getItem("srw_requests")) || DEFAULT_REQUESTS;
let donors = JSON.parse(localStorage.getItem("srw_donors")) || DEFAULT_DONORS;

function saveData() {
  localStorage.setItem("srw_banks", JSON.stringify(bloodBanks));
  localStorage.setItem("srw_requests", JSON.stringify(emergencyRequests));
  localStorage.setItem("srw_donors", JSON.stringify(donors));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3200);
}

// Update Hero Counters
function updateStats() {
  document.getElementById("stat-banks").textContent = bloodBanks.length;
  const totalUnits = bloodBanks.reduce((sum, bank) => {
    return sum + Object.values(bank.stock).reduce((a, b) => a + b, 0);
  }, 0);
  document.getElementById("stat-units").textContent = totalUnits;
  document.getElementById("stat-requests").textContent = emergencyRequests.length;
}

// Render Blood Banks
function renderBloodBanks(filterGroup = "ALL", filterCity = "") {
  const grid = document.getElementById("bloodBankGrid");
  grid.innerHTML = "";

  const filtered = bloodBanks.filter(bank => {
    const cityMatch = bank.city.toLowerCase().includes(filterCity.toLowerCase()) ||
                      bank.name.toLowerCase().includes(filterCity.toLowerCase());
    const groupMatch = filterGroup === "ALL" || (bank.stock[filterGroup] && bank.stock[filterGroup] > 0);
    return cityMatch && groupMatch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="card"><p>No blood banks matched your search criteria. Please post an <strong>Emergency SOS Request</strong> below so donors can respond.</p></div>`;
    return;
  }

  filtered.forEach(bank => {
    const stockHTML = Object.entries(bank.stock).map(([grp, qty]) => {
      const isHighlight = filterGroup === grp ? "highlight" : "";
      const isEmpty = qty === 0 ? "empty" : "";
      return `
        <div class="stock-pill ${isHighlight} ${isEmpty}">
          <span class="grp">${grp}</span>
          <span class="qty">${qty} u</span>
        </div>
      `;
    }).join("");

    const card = document.createElement("div");
    card.className = "card bank-card";
    card.innerHTML = `
      <div>
        <div class="bank-header">
          <div class="bank-title">${bank.name}</div>
          <span class="verified-tag">✔ Connected</span>
        </div>
        <p class="bank-meta">📍 ${bank.city} — ${bank.address}</p>
        <p class="bank-meta">📞 ${bank.phone}</p>
      </div>
      <div class="stock-grid">${stockHTML}</div>
      <button class="btn btn-outline full-width" onclick="contactBank('${bank.name}', '${bank.phone}')">
        Request Emergency Hold
      </button>
    `;
    grid.appendChild(card);
  });
}

window.contactBank = function(name, phone) {
  showToast(`Emergency call/hold initiated with ${name} (${phone})`);
};

// Populate Blood Bank Dropdown for Updates
function populateBankDropdown() {
  const select = document.getElementById("selectBankUpdate");
  select.innerHTML = "";
  bloodBanks.forEach(bank => {
    const opt = document.createElement("option");
    opt.value = bank.id;
    opt.textContent = `${bank.name} (${bank.city})`;
    select.appendChild(opt);
  });
}

// Render Emergency Requests
function renderRequests() {
  const list = document.getElementById("emergencyList");
  list.innerHTML = "";
  emergencyRequests.forEach(req => {
    const item = document.createElement("div");
    item.className = "req-item";
    item.innerHTML = `
      <div class="req-top">
        <strong>${req.patientName} (${req.units} Units)</strong>
        <span class="blood-badge">${req.bloodGroup}</span>
      </div>
      <div class="urgency-tag">⚠️ ${req.urgency} • ${req.time}</div>
      <div class="bank-meta">🏥 ${req.hospital}</div>
      <div class="bank-meta">📞 Attendant: ${req.phone}</div>
    `;
    list.appendChild(item);
  });
}

// Render Donors
function renderDonors() {
  const list = document.getElementById("donorList");
  list.innerHTML = "";
  donors.forEach(donor => {
    const item = document.createElement("div");
    item.className = "donor-item";
    item.innerHTML = `
      <div>
        <strong>${donor.name}</strong>
        <div class="bank-meta">📍 ${donor.city} • 📞 ${donor.phone}</div>
      </div>
      <span class="blood-badge">${donor.group}</span>
    `;
    list.appendChild(item);
  });
}

// Event Listeners
document.getElementById("searchBloodGroup").addEventListener("change", (e) => {
  const grp = e.target.value;
  const info = document.getElementById("compatibilityInfo");
  info.textContent = grp === "ALL"
    ? "Select a blood group to see compatible donor types."
    : COMPATIBILITY[grp];
});

document.getElementById("quickSearchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const grp = document.getElementById("searchBloodGroup").value;
  const city = document.getElementById("searchCity").value.trim();
  renderBloodBanks(grp, city);
  document.getElementById("search-banks").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("resetSearchBtn").addEventListener("click", () => {
  document.getElementById("searchBloodGroup").value = "ALL";
  document.getElementById("searchCity").value = "";
  renderBloodBanks("ALL", "");
});

// Post Emergency SOS Request
document.getElementById("sosRequestForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newReq = {
    id: Date.now(),
    patientName: document.getElementById("patientName").value.trim(),
    bloodGroup: document.getElementById("reqBloodGroup").value,
    units: document.getElementById("reqUnits").value,
    urgency: document.getElementById("reqUrgency").value,
    hospital: document.getElementById("hospitalName").value.trim(),
    phone: document.getElementById("attendantPhone").value.trim(),
    time: "Just now"
  };
  emergencyRequests.unshift(newReq);
  saveData();
  renderRequests();
  updateStats();
  e.target.reset();
  showToast("🚨 Emergency SOS Request Broadcasted to All Blood Banks!");
});

// Register New Blood Bank
document.getElementById("registerBankForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newBank = {
    id: Date.now(),
    name: document.getElementById("bankName").value.trim(),
    city: document.getElementById("bankCity").value.trim(),
    phone: document.getElementById("bankPhone").value.trim(),
    address: document.getElementById("bankAddress").value.trim(),
    stock: { "A+": 5, "A-": 2, "B+": 5, "B-": 1, "AB+": 2, "AB-": 0, "O+": 8, "O-": 2 }
  };
  bloodBanks.unshift(newBank);
  saveData();
  renderBloodBanks();
  populateBankDropdown();
  updateStats();
  e.target.reset();
  showToast(`🏥 ${newBank.name} is now connected to the network!`);
});

// Update Blood Bank Stock
document.getElementById("updateStockForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const bankId = Number(document.getElementById("selectBankUpdate").value);
  const group = document.getElementById("updateBloodGroup").value;
  const units = Number(document.getElementById("updateUnits").value);

  const targetBank = bloodBanks.find(b => b.id === bankId);
  if (targetBank) {
    targetBank.stock[group] = units;
    saveData();
    renderBloodBanks();
    updateStats();
    e.target.reset();
    showToast(`✅ Updated ${group} stock to ${units} units at ${targetBank.name}`);
  }
});

// Register Volunteer Donor
document.getElementById("donorForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newDonor = {
    name: document.getElementById("donorName").value.trim(),
    group: document.getElementById("donorGroup").value,
    city: document.getElementById("donorCity").value.trim(),
    phone: document.getElementById("donorPhone").value.trim()
  };
  donors.unshift(newDonor);
  saveData();
  renderDonors();
  e.target.reset();
  showToast("❤️ Thank you for joining the Shaheed Rashid Wani Donor Network!");
});

// Initial Render
updateStats();
renderBloodBanks();
populateBankDropdown();
renderRequests();
renderDonors();