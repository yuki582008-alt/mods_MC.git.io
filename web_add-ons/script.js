// Data storage
let contents = JSON.parse(localStorage.getItem('minecraftContents')) || [];

// Room system
const rooms = {
    home: 'room-home',
    addons: 'room-addons',
    maps: 'room-maps',
    skins: 'room-skins',
    resource: 'room-resource',
    upload: 'room-upload'
};

const roomTitles = {
    home: 'Beranda',
    addons: 'Addons',
    maps: 'Maps',
    skins: 'Skins',
    resource: 'Resource Packs',
    upload: 'Upload Konten'
};

// Initialize SPA
document.addEventListener('DOMContentLoaded', function() {
    initRoomSystem();
    renderAllRooms();
    setupMobileMenu();
});

// Room navigation system
function initRoomSystem() {
    // Navbar links
    document.querySelectorAll('.nav-link[data-room]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            switchRoom(this.dataset.room);
        });
    });

    // Category cards
    document.querySelectorAll('.category-card[data-room]').forEach(card => {
        card.addEventListener('click', function() {
            switchRoom(this.dataset.room);
        });
    });

    // Hero buttons
    document.querySelectorAll('[data-room]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            switchRoom(this.dataset.room);
        });
    });
}

function switchRoom(roomKey) {
    // Update active nav
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector(`[data-room="${roomKey}"]`).classList.add('active');
    
    // Hide all rooms
    document.querySelectorAll('.room').forEach(room => room.classList.remove('active'));
    
    // Show target room
    const targetRoom = document.getElementById(`room-${roomKey}`);
    targetRoom.classList.add('active');
    
    // Update room indicator
    document.getElementById('currentRoom').textContent = `Ruangan: ${roomTitles[roomKey]}`;
    
    // Render content if content room
    if (roomKey !== 'home' && roomKey !== 'upload') {
        renderRoomContent(roomKey);
    }
    
    // Close mobile menu
    document.querySelector('.nav-menu').classList.remove('active');
    document.querySelector('.hamburger').classList.remove('active');
}

// Render content for specific room
function renderRoomContent(roomKey) {
    const filteredContents = contents.filter(item => item.category === roomKey);
    const gridId = `${roomKey}Grid`;
    const grid = document.getElementById(gridId);
    
    grid.innerHTML = '';
    
    if (filteredContents.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox" style="font-size: 4rem; color: #94a3b8; margin-bottom: 1rem;"></i>
                <h3>Belum ada konten</h3>
                <p>Masuk ke <strong>Ruangan Upload</strong> untuk menambahkan konten pertama!</p>
                <button class="btn btn-primary" onclick="switchRoom('upload')">
                    <i class="fas fa-upload"></i> Upload Sekarang
                </button>
            </div>
        `;
        return;
    }
    
    filteredContents.forEach(item => {
        const card = createContentCard(item);
        grid.appendChild(card);
    });
}

// Create content card
function createContentCard(item) {
    const card = document.createElement('div');
    card.className = 'content-card';
    card.innerHTML = `
        <img src="${item.thumbnail}" alt="${item.title}" onerror="this.src='https://via.placeholder.com/320x200/4ade80/ffffff?text=${encodeURIComponent(item.title.substring(0,20))}...'">
        <div class="content-card-body">
            <h3>${item.title}</h3>
            <p><strong>Minecraft ${item.version || 'All'}</strong></p>
            ${item.description ? `<p>${item.description.substring(0, 100)}${item.description.length > 100 ? '...' : ''}</p>` : ''}
            <div style="display: flex; gap: 1rem; margin-top: 1rem; font-size: 0.9rem; color: #666;">
                <span><i class="fas fa-calendar"></i> ${item.date}</span>
                <span><i class="fas fa-download"></i> ${item.downloads || 0}</span>
            </div>
            <button class="download-btn" onclick="downloadFile('${item.downloadLink}')">
                <i class="fas fa-download"></i> Download
            </button>
        </div>
    `;
    return card;
}

// Render all rooms on init
function renderAllRooms() {
    Object.keys(rooms).forEach(roomKey => {
        if (roomKey !== 'home' && roomKey !== 'upload') {
            renderRoomContent(roomKey);
        }
    });
}

// Upload form
document.getElementById('uploadForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = {
        id: Date.now(),
        title: document.getElementById('title').value,
        category: document.getElementById('category').value,
        version: document.getElementById('version').value,
        downloadLink: document.getElementById('downloadLink').value,
        description: document.getElementById('description').value,
        thumbnail: document.getElementById('thumbnail').value || `https://via.placeholder.com/320x200/4ade80/ffffff?text=${encodeURIComponent(document.getElementById('title').value.substring(0,15))}`,
        date: new Date().toLocaleDateString('id-ID'),
        downloads: 0
    };
    
    contents.unshift(formData);
    localStorage.setItem('minecraftContents', JSON.stringify(contents));
    
    // Reset form
    this.reset();
    
    // Success message
    alert('🎉 Konten berhasil diunggah ke ruangan ' + roomTitles[formData.category] + '!');
    
    // Switch back to content room
    switchRoom(formData.category);
});

// Download function
function downloadFile(url) {
    window.open(url, '_blank');
    
    // Update download count
    const itemIndex = contents.findIndex(item => item.downloadLink === url);
    if (itemIndex !== -1) {
        contents[itemIndex].downloads = (contents[itemIndex].downloads || 0) + 1;
        localStorage.setItem('minecraftContents', JSON.stringify(contents));
        renderAllRooms();
    }
}

// Mobile menu
function setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
}