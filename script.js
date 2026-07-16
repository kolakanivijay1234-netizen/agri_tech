// Initialize Icons
lucide.createIcons();

// Setup "Database" in Browser Local Storage
const db = JSON.parse(localStorage.getItem('agriTechDb')) || {
    users: [], crops: [], engineers: [], notifications: []
};
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

function saveDb() {
    localStorage.setItem('agriTechDb', JSON.stringify(db));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
}

// Generate QR Code dynamically
new QRCode(document.getElementById("qr-container"), {
    text: "upi://pay?pa=9014752539-e352@ybl&pn=AgriDirect&am=50.00&cu=INR",
    width: 150,
    height: 150,
});

// Navigation Logic & Authentication Guard
function navigate(viewId) {
    // Protected Routes
    const protectedRoutes = ['farmer', 'buyer', 'engineer', 'talents', 'admin'];
    if (protectedRoutes.includes(viewId) && !currentUser) {
        alert("You must Sign In / Pay ₹50 Registration to access this area.");
        viewId = 'auth';
    }

    // Hide all, show target
    document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
    document.getElementById('view-' + viewId).classList.add('active');

    // Render Data based on View
    if (viewId === 'buyer') renderCrops();
    if (viewId === 'talents') renderTalents();
    if (viewId === 'admin') renderAdmin();
    
    updateHeader();
}

function updateHeader() {
    if (currentUser) {
        document.getElementById('nav-login').classList.add('hidden');
        document.getElementById('nav-logout').classList.remove('hidden');
        if(currentUser.name === "Admin") document.getElementById('nav-admin').classList.remove('hidden');
    } else {
        document.getElementById('nav-login').classList.remove('hidden');
        document.getElementById('nav-logout').classList.add('hidden');
        document.getElementById('nav-admin').classList.add('hidden');
    }
}

function logout() {
    currentUser = null;
    saveDb();
    navigate('home');
}

// Auth / Signup Handler
document.getElementById('auth-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('auth-name').value;
    const phone = document.getElementById('auth-phone').value;
    const role = document.getElementById('auth-role').value;
    const utr = document.getElementById('auth-utr').value;

    const newUser = { id: Date.now(), name, phone, role, utr };
    db.users.push(newUser);
    
    // Create Admin Alert
    db.notifications.push(`🚨 New Registration: ${name} (${role}) Paid via UTR: ${utr} | Phone: ${phone}`);
    
    currentUser = newUser;
    saveDb();
    
    alert("Payment Verified! Welcome " + name);
    navigate(role === 'engineer' || role === 'recruiter' ? 'engineer' : 'farmer');
});

// Crop Posting Handler
document.getElementById('crop-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const crop = {
        id: Date.now(),
        farmer: currentUser.name,
        name: document.getElementById('crop-name').value,
        location: document.getElementById('crop-location').value,
        price: document.getElementById('crop-price').value,
        moisture: document.getElementById('crop-moisture').value
    };
    db.crops.push(crop);
    saveDb();
    alert("Crop Listed Successfully!");
    e.target.reset();
    navigate('buyer');
});

// Engineer Posting Handler
document.getElementById('engineer-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const eng = {
        id: Date.now(),
        name: currentUser.name,
        category: document.getElementById('eng-category').value,
        skills: document.getElementById('eng-skills').value,
        experience: document.getElementById('eng-experience').value
    };
    db.engineers.push(eng);
    saveDb();
    alert("Talent Profile Published!");
    e.target.reset();
    navigate('talents');
});

// Renders
function renderCrops() {
    const list = document.getElementById('crop-list');
    list.innerHTML = db.crops.map(c => `
        <div class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
            <h3 class="font-bold text-lg text-green-800">${c.name}</h3>
            <p class="text-sm text-stone-600 mb-2">Farmer: ${c.farmer} | 📍 ${c.location}</p>
            <div class="flex justify-between bg-stone-50 p-3 rounded-lg font-medium text-sm">
                <span class="text-green-700">₹${c.price}/Qtl</span>
                <span class="text-blue-600">💧 ${c.moisture}% Moisture</span>
            </div>
            <button class="w-full mt-3 bg-green-100 text-green-800 font-bold py-2 rounded-lg" onclick="alert('Offer sent!')">Make Offer</button>
        </div>
    `).join('') || `<p class="col-span-full text-center text-stone-500 py-10">No crops listed yet.</p>`;
}

function renderTalents() {
    const list = document.getElementById('talent-list');
    list.innerHTML = db.engineers.map(e => `
        <div class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm border-t-4 border-t-blue-600">
            <h3 class="font-bold text-lg">${e.name}</h3>
            <p class="text-xs font-bold bg-blue-100 text-blue-800 inline-block px-2 py-1 rounded mb-3">${e.category}</p>
            <p class="text-sm text-stone-600 mb-1"><b>Skills:</b> ${e.skills}</p>
            <p class="text-sm text-stone-600"><b>Experience:</b> ${e.experience} Years</p>
            <button class="w-full mt-4 bg-blue-600 text-white font-bold py-2 rounded-lg" onclick="alert('Contact Request Sent!')">Contact Talent</button>
        </div>
    `).join('') || `<p class="col-span-full text-center text-stone-500 py-10">No talents listed yet.</p>`;
}

function renderAdmin() {
    const list = document.getElementById('notification-list');
    list.innerHTML = [...db.notifications].reverse().map(n => `
        <div class="p-4 bg-red-50 text-red-900 border border-red-100 rounded-lg flex items-center gap-3">
            <b>ALERT:</b> ${n}
        </div>
    `).join('') || `<p class="text-stone-500">No alerts yet.</p>`;
}

// Init
updateHeader();