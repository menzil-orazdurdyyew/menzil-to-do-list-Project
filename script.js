let tasks = JSON.parse(localStorage.getItem('visionTasks')) || [];
let currentLang = localStorage.getItem('visionLang') || 'tr';
let activeFilter = 'all';

const dictionary = {
    tr: { progress: "İlerleme", add: "Ekle", empty: "Listeniz boş.", all: "Tümü", pending: "Bekleyen", completed: "Biten", clear: "Tümünü Sil", confirmMsg: "Tüm görevleri silmek istediğinizden emin misiniz?", yes: "Evet, Sil", no: "İptal", congratsTitle: "Harika!", congratsBody: "Tüm görevler tamamlandı!", infoDesc: "Vision Planner Pro v3.5 - Gelişmiş Animasyon & Responsive." },
    tkm: { progress: "Ösüş", add: "Goş", empty: "Sanawyňyz boş.", all: "Ählisi", pending: "Garaşýan", completed: "Biten", clear: "Ählisini Poz", confirmMsg: "Pozmak isleýärsiňizmi?", yes: "Hawa", no: "Ýok", congratsTitle: "Tüweleme!", congratsBody: "Ähli işler tamamlandy!", infoDesc: "Vision Planner Pro v3.5" },
    en: { progress: "Progress", add: "Add", empty: "List is empty.", all: "All", pending: "Pending", completed: "Done", clear: "Clear All", confirmMsg: "Are you sure?", yes: "Yes", no: "Cancel", congratsTitle: "Congrats!", congratsBody: "All done!", infoDesc: "Vision Planner Pro v3.5" },
    ru: { progress: "Прогресс", add: "Добавить", empty: "Пусто.", all: "Все", pending: "Ожидают", completed: "Готово", clear: "Удалить все", confirmMsg: "Удалить все?", yes: "Да", no: "Нет", congratsTitle: "Поздравляем!", congratsBody: "Все готово!", infoDesc: "Vision Planner Pro v3.5" }
};

const taskForm = document.getElementById('taskForm');
const langToggle = document.getElementById('langToggle');
const langMenu = document.getElementById('langMenu');

langToggle.onclick = (e) => { e.stopPropagation(); langMenu.classList.toggle('show'); };
document.onclick = () => langMenu.classList.remove('show');

taskForm.onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('taskInput');
    const time = document.getElementById('taskTime');

    if(!input.value.trim()) return;

    const newTask = {
        id: Date.now(),
        text: input.value.trim(),
        time: time.value || "--:--",
        completed: false
    };

    tasks.push(newTask);
    input.value = '';
    time.value = '';
    saveAndRender();
};

function renderTasks() {
    const list = document.getElementById('taskList');
    const emptyMsg = document.getElementById('emptyMsg');
    list.innerHTML = '';
    
    const filtered = tasks.filter(t => {
        if (activeFilter === 'pending') return !t.completed;
        if (activeFilter === 'completed') return t.completed;
        return true;
    });

    emptyMsg.style.display = filtered.length === 0 ? 'block' : 'none';

    filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        // Tıklama olayını (onclick) tüm satıra veriyoruz:
        li.onclick = () => toggleTask(task.id);

        li.innerHTML = `
            <div class="task-content">
                <i class="fa-solid ${task.completed ? 'fa-circle-check' : 'fa-circle'}" style="color:var(--neon-blue); font-size:1.3rem;"></i>
                <div style="display:flex; flex-direction:column; overflow-wrap:anywhere;">
                    <span style="font-size:1rem; font-weight:500;">${task.text}</span>
                    <small style="opacity:0.6; font-size:0.75rem;">${task.time}</small>
                </div>
            </div>
            <i class="fa-solid fa-trash-can trash-btn" onclick="event.stopPropagation(); deleteTask(${task.id})"></i>
        `;
        list.appendChild(li);
    });
    updateProgress();
}

function toggleTask(id) {
    tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
    saveAndRender();
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
}

function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressPercent').innerText = percent + '%';

    // SADECE görev varsa ve hepsi bittiyse tebrik et
    if (total > 0 && completed === total) {
        showSuccess();
    }
}

let isShowingSuccess = false; // Döngüyü engellemek için anahtar

function showSuccess() {
    if (isShowingSuccess) return; 
    isShowingSuccess = true; 

    const d = dictionary[currentLang];
    document.getElementById('msgTitle').innerText = d.congratsTitle;
    document.getElementById('msgBody').innerText = d.congratsBody;
    
    const modal = document.getElementById('successMessage');
    modal.style.display = 'flex';

    // KONFETİ GARANTİ ÇÖZÜM:
    // Kütüphane yüklenmiş mi kontrol et, yüklendiyse patlat
    if (window.confetti) {
        window.confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            zIndex: 10001 // Modaldan daha üstte görünmesi için
        });
    } else {
        console.error("Konfeti kütüphanesi yüklenemedi! HTML dosyanızı kontrol edin.");
    }

    setTimeout(() => {
        modal.style.display = 'none';
        tasks = []; 
        localStorage.setItem('visionTasks', JSON.stringify(tasks));
        renderTasks(); 
        isShowingSuccess = false; 
    }, 2000);
}
function changeLang(l) {
    currentLang = l;
    localStorage.setItem('visionLang', l);
    document.getElementById('currentLangText').innerText = l.toUpperCase();
    updateUILanguage();
    renderTasks();
}

function updateUILanguage() {
    const d = dictionary[currentLang];
    document.getElementById('txtProgress').innerText = d.progress;
    document.getElementById('btnAddText').innerText = d.add;
    document.getElementById('txtEmpty').innerText = d.empty;
    document.getElementById('btnAll').innerText = d.all;
    document.getElementById('btnPending').innerText = d.pending;
    document.getElementById('btnCompleted').innerText = d.completed;
    document.getElementById('txtClear').innerText = d.clear;
}

function askClearAll() {
    const d = dictionary[currentLang];
    const modal = document.getElementById('confirmModal');
    document.getElementById('confirmText').innerText = d.confirmMsg;
    document.getElementById('confirmYes').innerText = d.yes;
    document.getElementById('confirmNo').innerText = d.no;
    modal.style.display = 'flex';
    document.getElementById('confirmYes').onclick = () => { tasks = []; saveAndRender(); modal.style.display = 'none'; };
    document.getElementById('confirmNo').onclick = () => modal.style.display = 'none';
}

function setFilter(f) {
    activeFilter = f;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(f === 'all' ? 'btnAll' : f === 'pending' ? 'btnPending' : 'btnCompleted').classList.add('active');
    renderTasks();
}

function saveAndRender() {
    localStorage.setItem('visionTasks', JSON.stringify(tasks));
    renderTasks();
}

function openInfo() {
    document.getElementById('infoDesc').innerText = dictionary[currentLang].infoDesc;
    document.getElementById('infoModal').style.display = 'flex';
}
function closeInfo() { document.getElementById('infoModal').style.display = 'none'; }

updateUILanguage();
renderTasks();