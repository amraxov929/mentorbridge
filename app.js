(function() {
'use strict';

// ── DATABASE ──
// In-memory cache - veriyi bir kez parse et, hep bellekten oku
var _cache = { users: null, mr: null, ap: null };

var DB = {
  // Ham veriyi cache'e yukle
  _load: function(k) {
    if (_cache[k] === null) {
      try { _cache[k] = JSON.parse(localStorage.getItem('mb_'+k)) || []; }
      catch(e) { _cache[k] = []; }
    }
    return _cache[k];
  },
  // Cache'i temizle ve localStorage'a yaz
  _save: function(k, v) {
    _cache[k] = v;
    localStorage.setItem('mb_'+k, JSON.stringify(v));
  },

  getUsers: function() { return this._load('users'); },
  saveUsers: function(u) { this._save('users', u); },
  addUser: function(u) {
    var list = this.getUsers();
    u.id = 'u_' + Date.now() + Math.random().toString(36).slice(2,5);
    u.createdAt = new Date().toISOString();
    list.push(u); this.saveUsers(list); return u;
  },
  findByEmail: function(email) {
    var e = email.trim().toLowerCase();
    // Admin icin direkt id ile bul - cok daha hizli
    if (e === 'admin') return { id:'u_admin', name:'Admin', surname:'', email:'admin', password:'admin', role:'admin', faculty:'', dept:'' };
    var users = this.getUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].email && users[i].email.toLowerCase() === e) return users[i];
    }
    return undefined;
  },
  byId: function(id) {
    var users = this.getUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === id) return users[i];
    }
    return undefined;
  },
  getMR: function() { return this._load('mr'); },
  saveMR: function(r) { this._save('mr', r); },
  addMR: function(r) {
    var l = this.getMR();
    r.id = 'mr_' + Date.now(); r.createdAt = new Date().toISOString(); r.status = 'pending';
    l.push(r); this.saveMR(l); return r;
  },
  updateMR: function(id, ch) { this.saveMR(this.getMR().map(function(r){ return r.id===id ? Object.assign({},r,ch) : r; })); },
  acceptedMentorFor: function(sid) {
    var mrs = this.getMR();
    for (var i = 0; i < mrs.length; i++) {
      if (mrs[i].studentId === sid && mrs[i].status === 'accepted') return mrs[i];
    }
    return undefined;
  },
  getAP: function() { return this._load('ap'); },
  saveAP: function(a) { this._save('ap', a); },
  addAP: function(a) {
    var l = this.getAP();
    a.id = 'ap_' + Date.now(); a.createdAt = new Date().toISOString(); a.status = 'pending';
    l.push(a); this.saveAP(l); return a;
  },
  updateAP: function(id, ch) { this._save('ap', this.getAP().map(function(a){ return a.id===id ? Object.assign({},a,ch) : a; })); },
  slotBooked: function(tid, date, time) {
    var aps = this.getAP();
    for (var i = 0; i < aps.length; i++) {
      var a = aps[i];
      if (a.teacherId===tid && a.date===date && a.time===time && (a.status==='confirmed'||a.status==='pending')) return true;
    }
    return false;
  },
  seed: function() {
    var existing = this.getUsers();
    if (existing.some(function(u){ return u.email === 'admin' && u.role === 'admin'; })) return;

    // ── Veri havuzlari ──
    var tNames = ['Ahmet','Mehmet','Mustafa','Ali','Hasan','Huseyin','Ibrahim','Ismail','Yusuf','Omer',
      'Ayse','Fatma','Hatice','Zeynep','Emine','Elif','Merve','Selin','Gulcan','Nurdan',
      'Kemal','Orhan','Serkan','Burak','Emre','Murat','Hakan','Tolga','Volkan','Umut',
      'Derya','Pinar','Tugba','Esra','Sibel','Nihal','Ceren','Banu','Aysun','Gonul',
      'Ramazan','Cemal','Ferhat','Selcuk','Levent','Cagri','Tarik','Onur','Gurkan','Fikret',
      'Ozlem','Hulya','Burcu','Asli','Didem','Serap','Neslihan','Yasemin','Filiz','Cigdem',
      'Osman','Recep','Erdogan','Kadir','Metin','Ilhan','Necati','Vedat','Bulent','Adnan',
      'Semra','Naciye','Nuriye','Gulsah','Melike','Sevgi','Havva','Rabiye','Kezban','Zuhal',
      'Erkan','Ufuk','Oguz','Kaan','Baris','Alper','Harun','Ilker','Mesut','Sahin'];
    var tSurnames = ['Yilmaz','Kaya','Demir','Celik','Sahin','Yildiz','Yildirim','Ozturk','Aydin','Ozdemir',
      'Arslan','Dogan','Kilic','Aslan','Koc','Cetin','Kurt','Ozkan','Simsek','Polat',
      'Bulut','Erdem','Gunay','Karaca','Tekin','Unal','Erdogan','Gunduz','Akbas','Kaplan',
      'Sari','Cakir','Kucuk','Aksoy','Karakas','Akay','Guler','Gunes','Demirci','Tosun',
      'Turk','Korkmaz','Acar','Kara','Yavuz','Basar','Sezer','Dinc','Ercan','Altan',
      'Bayrak','Karakus','Uysal','Toprak','Coban','Baran','Kiran','Arikan','Ozcan','Bildik',
      'Tunc','Keskin','Cinar','Dursun','Yuce','Ozgur','Balci','Uzun','Durmaz','Kizilkaya',
      'Ates','Erol','Bas','Karademir','Aydogan','Sevinc','Ozlem','Yenidogan','Ucar','Tan',
      'Karaduman','Ozer','Bozkurt','Akgul','Karatas','Akin','Berk','Bilgin','Ciftci','Dagci'];
    var titles = ['Prof. Dr.','Prof. Dr.','Prof. Dr.','Doc. Dr.','Doc. Dr.','Dr. Ogr. Uyesi','Dr. Ogr. Uyesi','Dr. Ogr. Uyesi','Arst. Gor. Dr.','Arst. Gor.','Ogr. Gor.'];
    var faculties = [
      'Muhendislik Fakultesi','Tip Fakultesi','Iktisadi ve Idari Bilimler',
      'Fen-Edebiyat Fakultesi','Hukuk Fakultesi','Egitim Fakultesi'
    ];
    var deptMap = {
      'Muhendislik Fakultesi':['Bilgisayar Muhendisligi','Elektrik-Elektronik','Makine','Insaat','Endustri'],
      'Tip Fakultesi':['Cerrahi','Dahiliye','Pediatri','Psikiyatri','Radyoloji'],
      'Iktisadi ve Idari Bilimler':['Isletme','Iktisat','Kamu Yonetimi','Uluslararasi Iliskiler'],
      'Fen-Edebiyat Fakultesi':['Matematik','Fizik','Kimya','Biyoloji','Tarih'],
      'Hukuk Fakultesi':['Ozel Hukuk','Kamu Hukuku'],
      'Egitim Fakultesi':['Sinif Ogretmenligi','Matematik Ogretmenligi','Fen Bilgisi Ogretmenligi']
    };
    var expertisePool = [
      'Yapay Zeka','Makine Ogrenmesi','Derin Ogrenme','Dogal Dil Isleme','Bilgisayarlı Goru',
      'Veri Bilimi','Buyuk Veri','Bulut Bilisim','Siber Guvenlik','Ag Guvenligi',
      'Gomulu Sistemler','IoT','Robotik','Kontrol Sistemleri','Elektrik Makineleri',
      'Yenilenebilir Enerji','Guc Elektroniği','Sinyal Isleme','Telekomunikasyon','Antenler',
      'Yapisal Mekanik','Termodinamik','Akiskanlar Mekanigi','Malzeme Bilimi','Uretim Sistemleri',
      'Insaat Mekânigi','Deprem Muhendisligi','Geoteknik','Ulasim Planlama','Su Kaynaklari',
      'Endustri 4.0','Simulasyon','Lojistik','Ergonomi','Kalite Yonetimi',
      'Onkoloji','Kardiyoloji','Noroloji','Pediatri','Psikiyatri',
      'Radyoloji','Anesteziyoloji','Ortopedi','Dermatoloji','Enfeksiyon Hastaliklari',
      'Isletme Yonetimi','Finansal Analiz','Pazarlama','Insan Kaynaklari','Uluslararasi Ticaret',
      'Makroekonomi','Mikroekonomik Teori','Kamu Maliyesi','Econometri','Kalkinma Ekonomisi',
      'Ceza Hukuku','Medeni Hukuk','Anayasa Hukuku','Ticaret Hukuku','Is Hukuku',
      'Istatistik','Topoloji','Cebir','Diferansiyel Denklemler','Sayisal Analiz',
      'Kuantum Fizigi','Astrofizik','Termal Fizik','Optic','Parçacik Fizigi',
      'Organik Kimya','Analitik Kimya','Biyokimya','Polimer Bilimi','Katalizor Kimyasi',
      'Genetik','Mikrobiyoloji','Ekosistem Biyolojisi','Hucre Biyolojisi','Evrimsel Biyoloji',
      'Tarih Metodolojisi','Osmanli Tarihi','Cumhuriyet Tarihi','Dunya Tarihi','Arkeoloji',
      'Egitim Psikolojisi','Ogretim Tasarimi','Ozel Egitim','Okul Oncesi Egitim','Rehberlik'
    ];
    var floors = ['Zemin Kat','1. Kat','2. Kat','3. Kat','4. Kat','5. Kat'];
    var grades = ['1. Sinif','2. Sinif','3. Sinif','4. Sinif'];
    var mrStatuses = ['accepted','accepted','accepted','pending','rejected'];
    var apStatuses = ['confirmed','confirmed','pending','rejected'];
    var apTimes = ['09:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00'];

    function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function rndInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
    function pad(n) { return String(n).padStart(2,'0'); }

    var now = Date.now();
    var users = [];
    var mrs = [];
    var aps = [];

    // Admin
    users.push({id:'u_admin', createdAt:new Date().toISOString(), name:'Admin', surname:'',
      email:'admin', password:'admin', role:'admin', faculty:'', dept:''});
    // Demo teacher (giris yapilabilir)
    users.push({id:'u_t_demo1', createdAt:new Date().toISOString(), name:'Ayse', surname:'Kaya',
      email:'ayse.kaya@uni.edu.tr', password:'kaya123', role:'teacher', title:'Prof. Dr.',
      faculty:'Muhendislik Fakultesi', dept:'Bilgisayar Muhendisligi',
      expertise:'Yapay Zeka, Makine Ogrenmesi', floor:'2. Kat', room:'208'});
    // Demo student (giris yapilabilir)
    users.push({id:'u_s_demo1', createdAt:new Date().toISOString(), name:'Ali', surname:'Yilmaz',
      email:'ali.yilmaz@std.uni.edu.tr', password:'ali123', role:'student',
      faculty:'Muhendislik Fakultesi', dept:'Bilgisayar Muhendisligi', grade:'3. Sinif'});

    // Demo mentor eslesmesi
    mrs.push({id:'mr_demo1', createdAt:new Date().toISOString(), studentId:'u_s_demo1', teacherId:'u_t_demo1', status:'accepted'});
    var demoDate = new Date(); demoDate.setDate(demoDate.getDate()+3);
    aps.push({id:'ap_demo1', createdAt:new Date().toISOString(), studentId:'u_s_demo1', teacherId:'u_t_demo1',
      date:demoDate.toISOString().split('T')[0], time:'10:00', status:'confirmed'});

    // ── 3000 OGRETMEN ──
    var teacherIds = ['u_t_demo1'];
    for (var ti = 0; ti < 3000; ti++) {
      var tFac = rnd(faculties);
      var tDepts = deptMap[tFac];
      var tDept = rnd(tDepts);
      var tName = rnd(tNames);
      var tSurname = rnd(tSurnames);
      var tTitle = rnd(titles);
      var tFloor = rnd(floors);
      var tRoom = String(rndInt(100, 599));
      var exp1 = rnd(expertisePool);
      var exp2 = rnd(expertisePool);
      var tEmail = tName.toLowerCase()+'.'+tSurname.toLowerCase()+ti+'@uni.edu.tr';
      var tId = 'u_t_'+ti+'_'+(now+ti).toString(36);
      users.push({
        id: tId, createdAt: new Date(now - ti*1000).toISOString(),
        name: tName, surname: tSurname, email: tEmail, password: 'pass123',
        role: 'teacher', title: tTitle, faculty: tFac, dept: tDept,
        expertise: exp1+(exp1!==exp2?', '+exp2:''), floor: tFloor, room: tRoom
      });
      teacherIds.push(tId);
    }

    // ── 2000 OGRENCI ──
    var studentIds = ['u_s_demo1'];
    for (var si = 0; si < 2000; si++) {
      var sFac = rnd(faculties);
      var sDept = rnd(deptMap[sFac]);
      var sName = rnd(tNames);
      var sSurname = rnd(tSurnames);
      var sGrade = rnd(grades);
      var sEmail = sName.toLowerCase()+'.'+sSurname.toLowerCase()+si+'@std.uni.edu.tr';
      var sId = 'u_s_'+si+'_'+(now+3000+si).toString(36);
      users.push({
        id: sId, createdAt: new Date(now - si*800).toISOString(),
        name: sName, surname: sSurname, email: sEmail, password: 'pass123',
        role: 'student', faculty: sFac, dept: sDept, grade: sGrade
      });
      studentIds.push(sId);

      // Her ogrenci icin mentor eslesmesi
      var mTeacherId = teacherIds[rndInt(0, teacherIds.length-1)];
      var mrStatus = rnd(mrStatuses);
      var mrId = 'mr_'+si+'_'+(now+si).toString(36);
      mrs.push({id:mrId, createdAt:new Date(now - si*700).toISOString(),
        studentId:sId, teacherId:mTeacherId, status:mrStatus});

      // Kabul edilmis eslesmeler icin randevu olustur
      if (mrStatus === 'accepted') {
        var numAp = rndInt(1,3);
        for (var ai=0; ai<numAp; ai++) {
          var apDate = new Date(now - rndInt(0,180)*86400000);
          var apDateStr = apDate.getFullYear()+'-'+pad(apDate.getMonth()+1)+'-'+pad(apDate.getDate());
          var apId = 'ap_'+si+'_'+ai+'_'+(now+si+ai).toString(36);
          aps.push({id:apId, createdAt:new Date(now-si*600).toISOString(),
            studentId:sId, teacherId:mTeacherId,
            date:apDateStr, time:rnd(apTimes), status:rnd(apStatuses)});
        }
      }
    }

    // Toplu kayit - tek set cagrisi, sonra cache'e yukle (parse maliyeti yok)
    localStorage.setItem('mb_users', JSON.stringify(users));
    localStorage.setItem('mb_mr', JSON.stringify(mrs));
    localStorage.setItem('mb_ap', JSON.stringify(aps));
    // Cache'e direkt ata - tekrar parse etmeye gerek yok
    _cache.users = users;
    _cache.mr = mrs;
    _cache.ap = aps;
  }
};
DB.seed();

// ── STATE ──
var CU = null, pendingBooking = null, pendingMentorTid = null;
var sCS = {year:new Date().getFullYear(), month:new Date().getMonth(), selDate:null, selTime:null};
var tCS = {year:new Date().getFullYear(), month:new Date().getMonth(), selDate:null};
var TIMES = ['09:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00'];
var FDEPTS = {
  'Muhendislik Fakultesi':['Bilgisayar Muhendisligi','Elektrik-Elektronik','Makine','Insaat','Endustri'],
  'Tip Fakultesi':['Cerrahi','Dahiliye','Pediatri','Psikiyatri','Radyoloji'],
  'Iktisadi ve Idari Bilimler':['Isletme','Iktisat','Kamu Yonetimi','Uluslararasi Iliskiler'],
  'Fen-Edebiyat Fakultesi':['Matematik','Fizik','Kimya','Biyoloji','Tarih'],
  'Hukuk Fakultesi':['Ozel Hukuk','Kamu Hukuku'],
  'Egitim Fakultesi':['Sinif Ogretmenligi','Matematik Ogretmenligi','Fen Bilgisi Ogretmenligi']
};

// ── HELPERS ──
function showPage(id) {
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  document.getElementById(id).classList.add('active');
}
function notif(msg, type) {
  type = type || 'success';
  var w = document.getElementById('notif-wrap');
  var e = document.createElement('div');
  e.className = 'notif ' + type;
  e.innerHTML = '<div class="ndot"></div><span style="font-size:14px;">'+msg+'</span>';
  w.appendChild(e);
  setTimeout(function(){ e.remove(); }, 3000);
}
function openModal(id) { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }
function fullName(u) { if (!u) return '—'; return [u.title||'', u.name, u.surname].filter(Boolean).join(' '); }
// innerHTML'e yazilan her kullanici verisi bundan gecmeli (XSS korumasi)
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function hName(u) { return esc(fullName(u)); }
function initial(u) { return esc(u && u.name ? u.name[0] : '?'); }
function sbadge(s) { return s==='accepted'||s==='confirmed' ? 'badge-green' : s==='rejected' ? 'badge-red' : 'badge-yellow'; }
function slabel(s) { return s==='accepted' ? 'Kabul Edildi' : s==='rejected' ? 'Reddedildi' : 'Beklemede'; }
function salabel(s) { return s==='confirmed' ? 'Onaylandi' : s==='rejected' ? 'Reddedildi' : 'Beklemede'; }
function formatDate(d) {
  if (!d) return '—';
  var parts = d.split('-');
  var months = ['Oca','Sub','Mar','Nis','May','Haz','Tem','Agu','Eyl','Eki','Kas','Ara'];
  return parseInt(parts[2]) + ' ' + months[parseInt(parts[1])-1] + ' ' + parts[0];
}
function updateDepts() {
  var fac = document.getElementById('reg-faculty').value;
  var sel = document.getElementById('reg-dept');
  sel.innerHTML = '<option value="">Bolum Secin</option>';
  (FDEPTS[fac]||[]).forEach(function(d){ var o=document.createElement('option'); o.textContent=d; sel.appendChild(o); });
}

// ── NAV ──
document.querySelectorAll('.nav-item[data-section]').forEach(function(item){
  item.addEventListener('click', function(){
    var dash = item.dataset.dash;
    var secId = item.dataset.section;
    document.querySelectorAll('#page-'+dash+' .section').forEach(function(s){ s.classList.remove('active'); });
    document.getElementById(secId).classList.add('active');
    document.querySelectorAll('#page-'+dash+' .nav-item').forEach(function(n){ n.classList.remove('active'); });
    item.classList.add('active');
  });
});

document.querySelectorAll('.admin-tab[data-atab]').forEach(function(tab){
  tab.addEventListener('click', function(){
    document.querySelectorAll('.admin-tab-content').forEach(function(t){ t.classList.remove('active'); });
    document.querySelectorAll('.admin-tab').forEach(function(t){ t.classList.remove('active'); });
    document.getElementById(tab.dataset.atab).classList.add('active');
    tab.classList.add('active');
  });
});

// ── AUTH LINKS ──
document.getElementById('goto-register').addEventListener('click', function(){ showPage('page-register'); });
document.getElementById('goto-login').addEventListener('click', function(){ showPage('page-login'); });

// ── ROLE TABS ──
var cRole = 'student';
document.getElementById('tab-student').addEventListener('click', function(){
  cRole = 'student';
  document.getElementById('tab-student').classList.add('active');
  document.getElementById('tab-teacher').classList.remove('active');
  document.getElementById('student-field-class').style.display = '';
  document.getElementById('teacher-fields').style.display = 'none';
  document.getElementById('teacher-field-title').style.display = 'none';
});
document.getElementById('tab-teacher').addEventListener('click', function(){
  cRole = 'teacher';
  document.getElementById('tab-teacher').classList.add('active');
  document.getElementById('tab-student').classList.remove('active');
  document.getElementById('student-field-class').style.display = 'none';
  document.getElementById('teacher-fields').style.display = '';
  document.getElementById('teacher-field-title').style.display = '';
});
document.getElementById('reg-faculty').addEventListener('change', updateDepts);

// ── REGISTER ──
document.getElementById('btn-register').addEventListener('click', function(){
  var name = document.getElementById('reg-name').value.trim();
  var surname = document.getElementById('reg-surname').value.trim();
  var email = document.getElementById('reg-email').value.trim();
  var pass = document.getElementById('reg-password').value;
  var fac = document.getElementById('reg-faculty').value;
  var dept = document.getElementById('reg-dept').value;
  var eEl = document.getElementById('reg-error');
  var sEl = document.getElementById('reg-success');
  eEl.className = 'error-msg'; sEl.className = 'success-msg';
  function err(m){ eEl.textContent=m; eEl.className='error-msg show'; }
  if (!name||!surname) return err('Ad ve Soyad zorunludur.');
  if (!email.includes('@')) return err('Gecerli bir e-posta giriniz ("@" icermelidir).');
  if (pass.length < 6) return err('Parola en az 6 karakter olmalidir.');
  if (!fac) return err('Fakulte seciniz.');
  if (!dept) return err('Bolum seciniz.');
  if (DB.findByEmail(email)) return err('Bu e-posta zaten kayitli.');
  var u = {name:name, surname:surname, email:email, password:pass, role:cRole, faculty:fac, dept:dept};
  if (cRole === 'student') {
    u.grade = document.getElementById('reg-class').value;
    if (!u.grade) return err('Sinif seciniz.');
  } else {
    u.title = document.getElementById('reg-title').value;
    u.expertise = document.getElementById('reg-expertise').value.trim();
    u.floor = document.getElementById('reg-floor').value;
    u.room = document.getElementById('reg-room').value.trim();
    if (!u.title) return err('Unvan seciniz.');
    if (!u.expertise) return err('Uzmanlik alani giriniz.');
    if (!u.floor) return err('Kat seciniz.');
    if (!u.room) return err('Oda numarasi giriniz.');
  }
  DB.addUser(u);
  sEl.textContent = 'Kayit basarili! Yonlendiriliyor...';
  sEl.className = 'success-msg show';
  setTimeout(function(){ showPage('page-login'); }, 1400);
});

// ── LOGIN ──
function doLogin(){
  var email = document.getElementById('login-email').value.trim();
  var pass = document.getElementById('login-password').value;
  var eEl = document.getElementById('login-error');
  eEl.className = 'error-msg';
  var u = DB.findByEmail(email);
  if (!u) { eEl.textContent='Mailiniz yanlis.'; eEl.className='error-msg show'; return; }
  if (u.password !== pass) { eEl.textContent='Parola yanlis.'; eEl.className='error-msg show'; return; }
  CU = u;
  if (u.role === 'student') { loadS(); showPage('page-student'); }
  else if (u.role === 'teacher') { loadT(); showPage('page-teacher'); }
  else { loadA(); showPage('page-admin'); }
}
document.getElementById('btn-login').addEventListener('click', doLogin);

document.getElementById('login-password').addEventListener('keydown', function(e){ if(e.key==='Enter') doLogin(); });

// ── LOGOUT ──
function doLogout(){
  CU = null;
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
  document.getElementById('login-error').className = 'error-msg';
  showPage('page-login');
}
document.getElementById('s-logout').addEventListener('click', doLogout);
document.getElementById('t-logout').addEventListener('click', doLogout);
document.getElementById('a-logout').addEventListener('click', doLogout);

// ── MODALS ──
document.getElementById('modal-appt-cancel').addEventListener('click', function(){ closeModal('modal-appt'); });
document.getElementById('modal-mentor-cancel').addEventListener('click', function(){ closeModal('modal-mentor'); });
document.getElementById('modal-appt-confirm').addEventListener('click', function(){
  if (!pendingBooking) return;
  DB.addAP(Object.assign({}, pendingBooking, {studentId: CU.id}));
  closeModal('modal-appt');
  notif('Randevu talebi gonderildi!');
  sCS.selTime = null;
  loadS();
  var bb = document.getElementById('s-book-btn');
  if (bb) bb.style.display = 'none';
});
document.getElementById('modal-mentor-confirm').addEventListener('click', function(){
  if (!pendingMentorTid) return;
  DB.addMR({studentId: CU.id, teacherId: pendingMentorTid});
  closeModal('modal-mentor');
  notif('Mentor talebi gonderildi!');
  loadS();
});

// ── FILTERS ──
document.getElementById('mentor-search').addEventListener('input', filterMentors);
document.getElementById('filter-faculty').addEventListener('change', function(){
  var fac = this.value;
  var sel = document.getElementById('filter-dept');
  sel.innerHTML = '<option value="">Tum Bolumler</option>';
  (FDEPTS[fac]||[]).forEach(function(d){ var o=document.createElement('option'); o.textContent=d; sel.appendChild(o); });
  filterMentors();
});
document.getElementById('filter-dept').addEventListener('change', filterMentors);
document.getElementById('filter-title').addEventListener('change', filterMentors);
document.getElementById('filter-floor').addEventListener('change', filterMentors);
document.getElementById('s-book-btn').addEventListener('click', function(){
  if (!sCS.selDate||!sCS.selTime) { notif('Tarih ve saat secin','error'); return; }
  var mr = DB.acceptedMentorFor(CU.id);
  if (!mr) { notif('Once bir mentor atamaniz gerekiyor','error'); return; }
  var t = DB.byId(mr.teacherId);
  pendingBooking = {teacherId: mr.teacherId, date: sCS.selDate, time: sCS.selTime};
  document.getElementById('modal-appt-detail').innerHTML =
    '<b>Ogretim Uyesi:</b> '+hName(t)+'<br><b>Tarih:</b> '+formatDate(sCS.selDate)+'<br><b>Saat:</b> '+esc(sCS.selTime);
  openModal('modal-appt');
});

// ── STUDENT ──
function loadS(){
  document.getElementById('s-username').textContent = CU.name+' '+CU.surname;
  var mr = DB.acceptedMentorFor(CU.id);
  var mentor = mr ? DB.byId(mr.teacherId) : null;
  var appts = DB.getAP().filter(function(a){ return a.studentId===CU.id; });
  var pend = DB.getMR().filter(function(r){ return r.studentId===CU.id && r.status==='pending'; });
  document.getElementById('s-stat-mentor').textContent = mentor ? mentor.surname : 'Yok';
  document.getElementById('s-stat-appt').textContent = appts.length;
  document.getElementById('s-stat-pending').textContent = pend.length;
  document.getElementById('s-stat-class').textContent = CU.grade||'—';
  var today = new Date().toISOString().split('T')[0];
  var upcoming = appts.filter(function(a){ return a.status==='confirmed' && a.date>=today; })
    .sort(function(a,b){ return a.date>b.date?1:-1; });
  document.getElementById('s-upcoming-list').innerHTML = upcoming.length
    ? upcoming.map(function(a){ return apptHTML(a, DB.byId(a.teacherId)); }).join('')
    : '<div class="empty-state"><p>Yaklasan randevun yok</p></div>';
  document.getElementById('s-appt-list').innerHTML = appts.length
    ? appts.sort(function(a,b){return a.date>b.date?-1:1;}).map(function(a){ return apptHTML(a, DB.byId(a.teacherId)); }).join('')
    : '<div class="empty-state"><p>Randevun bulunmuyor</p></div>';
  loadSRequests();
  renderMentors();
  renderCal('s', sCS);
}
function apptHTML(a, p) {
  if (!p) return '';
  var d = new Date(a.date+'T00:00:00');
  var mons = ['Oca','Sub','Mar','Nis','May','Haz','Tem','Agu','Eyl','Eki','Kas','Ara'];
  return '<div class="appt-item"><div class="appt-date"><div class="aday">'+d.getDate()+'</div><div class="amon">'+mons[d.getMonth()]+'</div></div>'
    +'<div class="appt-info"><div class="appt-title">'+hName(p)+'</div><div class="appt-time">'+esc(a.time)+' — '+esc(p.faculty||'')+'</div></div>'
    +'<span class="badge '+sbadge(a.status)+'">'+salabel(a.status)+'</span></div>';
}
function loadSRequests(){
  var html = '';
  DB.getMR().filter(function(r){ return r.studentId===CU.id; }).forEach(function(r){
    var t = DB.byId(r.teacherId); if (!t) return;
    html += reqItem(t, 'Mentor Talebi', sbadge(r.status), slabel(r.status));
  });
  DB.getAP().filter(function(a){ return a.studentId===CU.id; }).forEach(function(a){
    var t = DB.byId(a.teacherId); if (!t) return;
    html += reqItem(t, 'Randevu: '+esc(formatDate(a.date)+' - '+a.time), sbadge(a.status), salabel(a.status), 'var(--accent3)', 'var(--accent)');
  });
  document.getElementById('s-requests-list').innerHTML = html||'<div class="empty-state"><p>Talep bulunmuyor</p></div>';
}
function reqItem(p, detail, bc, bl, g1, g2) {
  g1 = g1||'#43e8b0'; g2 = g2||'#6c63ff';
  return '<div class="request-item"><div class="req-av" style="background:linear-gradient(135deg,'+g1+','+g2+')">'+initial(p)+'</div>'
    +'<div class="req-info"><div class="req-name">'+hName(p)+'</div><div class="req-detail">'+detail+'</div></div>'
    +'<span class="badge '+bc+'">'+bl+'</span></div>';
}

// MENTOR GRID
function renderMentors(){
  filterMentors();
}
function filterMentors(){
  var q = document.getElementById('mentor-search').value.toLowerCase();
  var fac = document.getElementById('filter-faculty').value;
  var dept = document.getElementById('filter-dept').value;
  var title = document.getElementById('filter-title').value;
  var floor = document.getElementById('filter-floor').value;
  var ts = DB.getUsers().filter(function(u){ return u.role==='teacher'; });
  if (q) ts = ts.filter(function(t){ return (t.name+' '+t.surname+' '+(t.expertise||'')+' '+(t.title||'')).toLowerCase().indexOf(q)>=0; });
  if (fac) ts = ts.filter(function(t){ return t.faculty===fac; });
  if (dept) ts = ts.filter(function(t){ return t.dept===dept; });
  if (title) ts = ts.filter(function(t){ return t.title===title; });
  if (floor) ts = ts.filter(function(t){ return t.floor===floor; });
  renderMentorGrid(ts);
}
function renderMentorGrid(ts){
  var mr = DB.acceptedMentorFor(CU.id);
  var grid = document.getElementById('mentor-grid');
  if (!ts.length) { grid.innerHTML='<div class="empty-state" style="grid-column:1/-1"><p>Sonuc bulunamadi</p></div>'; return; }
  grid.innerHTML = ts.map(function(t){
    var isM = mr && mr.teacherId===t.id;
    var isPend = DB.getMR().some(function(r){ return r.studentId===CU.id && r.teacherId===t.id && r.status==='pending'; });
    var btn = isM
      ? '<span class="badge badge-green" style="display:block;text-align:center;">Mentorunuz</span>'
      : isPend
        ? '<span class="badge badge-yellow" style="display:block;text-align:center;">Talep Gonderildi</span>'
        : '<button class="btn btn-primary" style="font-size:13px;padding:10px;" data-mentor-req="'+esc(t.id)+'">Mentor Talebi Gonder</button>';
    return '<div class="mentor-card '+(isM?'selected-mentor':'')+'"><div class="mentor-avatar">'+initial(t)+'</div>'
      +'<div class="mentor-name">'+hName(t)+'</div><div class="mentor-dept">'+esc(t.faculty)+' / '+esc(t.dept)+'</div>'
      +'<div class="mentor-tags">'+(t.expertise||'').split(',').map(function(e){ return '<span class="mentor-tag">'+esc(e.trim())+'</span>'; }).join('')+'</div>'
      +'<div class="mentor-meta">Kat: '+esc(t.floor||'—')+' &nbsp;|&nbsp; Oda: '+esc(t.room||'—')+'</div>'
      +'<hr class="divider">'+btn+'</div>';
  }).join('');
  grid.querySelectorAll('[data-mentor-req]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var tid = btn.dataset.mentorReq;
      var t = DB.byId(tid);
      pendingMentorTid = tid;
      document.getElementById('modal-mentor-sub').textContent = fullName(t)+' adli ogretim uyesine mentor talebi gondermek istiyor musunuz?';
      openModal('modal-mentor');
    });
  });
}

// CALENDAR
function renderCal(p, state){
  var year=state.year, month=state.month;
  var calEl = document.getElementById(p+'-cal');
  var days = ['Pzt','Sal','Car','Per','Cum','Cmt','Paz'];
  var first = new Date(year,month,1), last = new Date(year,month+1,0);
  var sdow = first.getDay(); sdow = sdow===0?6:sdow-1;
  var mnames=['Ocak','Subat','Mart','Nisan','Mayis','Haziran','Temmuz','Agustos','Eylul','Ekim','Kasim','Aralik'];
  var tod = new Date().toISOString().split('T')[0];
  var myAP = p==='s'
    ? DB.getAP().filter(function(a){ return a.studentId===CU.id; })
    : DB.getAP().filter(function(a){ return a.teacherId===CU.id; });
  var evDays = {};
  myAP.forEach(function(a){ evDays[a.date]=true; });
  var h = '<div class="cal-header"><h3>'+mnames[month]+' '+year+'</h3><div class="cal-nav">'
    +'<button data-cal-nav="'+p+'" data-dir="-1">&#8249;</button>'
    +'<button data-cal-nav="'+p+'" data-dir="1">&#8250;</button></div></div>'
    +'<div class="cal-grid">'+days.map(function(d){ return '<div class="cal-day-name">'+d+'</div>'; }).join('');
  for (var i=0;i<sdow;i++) h+='<div class="cal-day empty"></div>';
  for (var d=1;d<=last.getDate();d++){
    var ds=year+'-'+String(month+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    var cls='cal-day'+(ds===tod?' today':'')+(state.selDate===ds?' selected':'')+(evDays[ds]?' has-event':'');
    h+='<div class="'+cls+'" data-cal-day="'+p+'" data-date="'+ds+'">'+d+'</div>';
  }
  h+='</div>';
  calEl.innerHTML=h;
  calEl.querySelectorAll('[data-cal-nav]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var st = btn.dataset.calNav==='s'?sCS:tCS;
      st.month += parseInt(btn.dataset.dir);
      if(st.month>11){st.month=0;st.year++;} if(st.month<0){st.month=11;st.year--;}
      renderCal(btn.dataset.calNav, st);
    });
  });
  calEl.querySelectorAll('[data-cal-day]').forEach(function(cell){
    cell.addEventListener('click', function(){
      var pr = cell.dataset.calDay, date = cell.dataset.date;
      if (pr==='s'){sCS.selDate=date;sCS.selTime=null;renderCal('s',sCS);}
      else{tCS.selDate=date;renderCal('t',tCS);}
      renderSlots(pr, date);
    });
  });
  if (state.selDate) renderSlots(p, state.selDate);
}
function renderSlots(p, date){
  var wrap=document.getElementById(p+'-time-slots');
  var grid=document.getElementById(p+'-slots-grid');
  var label=document.getElementById(p+'-slot-label');
  wrap.style.display='';
  label.textContent=formatDate(date)+' — Saat Secin';
  var tid = p==='s'
    ? (function(){ var mr=DB.acceptedMentorFor(CU.id); return mr?mr.teacherId:null; })()
    : CU.id;
  if (p==='s'&&!tid){
    grid.innerHTML='<div style="color:var(--text2);font-size:13px;grid-column:1/-1;">Once mentor secmelisiniz.</div>';
    return;
  }
  grid.innerHTML = TIMES.map(function(t){
    var bkd=DB.slotBooked(tid,date,t);
    var mine=p==='s'&&DB.getAP().some(function(a){ return a.studentId===CU.id&&a.date===date&&a.time===t; });
    var sel=p==='s'&&sCS.selTime===t;
    var cls='slot'+(bkd&&!mine?' booked':'')+(mine?' mine':'')+(sel?' selected':'');
    var label2=t+(bkd&&!mine?' [Dolu]':mine?' [Sen]':'');
    return '<div class="'+cls+'"'+(p==='s'&&!bkd&&!mine?' data-pick-slot="'+t+'"':'')+'>'+label2+'</div>';
  }).join('');
  grid.querySelectorAll('[data-pick-slot]').forEach(function(el){
    el.addEventListener('click', function(){
      sCS.selTime = el.dataset.pickSlot;
      renderCal('s',sCS);
      document.getElementById('s-book-btn').style.display='';
    });
  });
  if (p==='s'){
    var bb=document.getElementById('s-book-btn');
    if(bb) bb.style.display=sCS.selTime?'':'none';
  }
  if (p==='t'){
    var dayAP=DB.getAP().filter(function(a){ return a.teacherId===CU.id&&a.date===date; });
    var re=document.getElementById('t-appt-requests');
    if(!dayAP.length){re.innerHTML='<div class="empty-state"><p>Bu gun icin randevu yok</p></div>';return;}
    re.innerHTML=dayAP.map(function(a){
      var s=DB.byId(a.studentId);
      var actions=a.status==='pending'
        ?'<button class="btn btn-success btn-sm" data-resp-appt="'+esc(a.id)+'" data-resp-status="confirmed">Evet</button>'
         +'<button class="btn btn-danger btn-sm" data-resp-appt="'+esc(a.id)+'" data-resp-status="rejected">Hayir</button>'
        :'<span class="badge '+sbadge(a.status)+'">'+salabel(a.status)+'</span>';
      return '<div class="request-item" style="margin-bottom:8px;">'
        +'<div class="req-av" style="background:linear-gradient(135deg,var(--accent3),var(--accent));">'+initial(s)+'</div>'
        +'<div class="req-info"><div class="req-name">'+(s?esc(s.name+' '+s.surname):'—')+'</div><div class="req-detail">'+esc(a.time)+'</div></div>'
        +'<div class="req-actions">'+actions+'</div></div>';
    }).join('');
    re.querySelectorAll('[data-resp-appt]').forEach(function(btn){
      btn.addEventListener('click', function(){
        DB.updateAP(btn.dataset.respAppt, {status:btn.dataset.respStatus});
        notif(btn.dataset.respStatus==='confirmed'?'Randevu onaylandi':'Randevu reddedildi', btn.dataset.respStatus==='confirmed'?'success':'error');
        renderSlots('t', date);
        loadT();
      });
    });
  }
}

// ── TEACHER ──
function loadT(){
  document.getElementById('t-username').textContent = fullName(CU);
  var mySt=DB.getMR().filter(function(r){ return r.teacherId===CU.id&&r.status==='accepted'; });
  var myAP=DB.getAP().filter(function(a){ return a.teacherId===CU.id; });
  var myPend=DB.getMR().filter(function(r){ return r.teacherId===CU.id&&r.status==='pending'; });
  document.getElementById('t-stat-students').textContent=mySt.length;
  document.getElementById('t-stat-appts').textContent=myAP.length;
  document.getElementById('t-stat-pending').textContent=myPend.length;
  document.getElementById('t-stat-room').textContent=CU.room||'—';

  var pendEl=document.getElementById('t-pending-requests');
  pendEl.innerHTML=myPend.length?myPend.map(function(r){
    var s=DB.byId(r.studentId);
    return s?'<div class="request-item"><div class="req-av">'+initial(s)+'</div>'
      +'<div class="req-info"><div class="req-name">'+esc(s.name+' '+s.surname)+'</div><div class="req-detail">'+esc(s.faculty)+' - '+esc(s.grade||'')+'</div></div>'
      +'<div class="req-actions">'
      +'<button class="btn btn-success btn-sm" data-resp-mr="'+esc(r.id)+'" data-resp-status="accepted">Evet</button>'
      +'<button class="btn btn-danger btn-sm" data-resp-mr="'+esc(r.id)+'" data-resp-status="rejected">Hayir</button>'
      +'</div></div>':'';
  }).join(''):'<div class="empty-state"><p>Bekleyen talep yok</p></div>';

  pendEl.querySelectorAll('[data-resp-mr]').forEach(function(btn){
    btn.addEventListener('click', function(){
      DB.updateMR(btn.dataset.respMr, {status:btn.dataset.respStatus});
      notif(btn.dataset.respStatus==='accepted'?'Talep kabul edildi':'Talep reddedildi', btn.dataset.respStatus==='accepted'?'success':'error');
      loadT();
    });
  });

  var stEl=document.getElementById('t-students-list');
  stEl.innerHTML=mySt.length?mySt.map(function(r){
    var s=DB.byId(r.studentId);
    return s?'<div class="request-item"><div class="req-av" style="background:linear-gradient(135deg,var(--accent3),var(--accent))">'+initial(s)+'</div>'
      +'<div class="req-info"><div class="req-name">'+esc(s.name+' '+s.surname)+'</div><div class="req-detail">'+esc(s.email)+' - '+esc(s.grade||'')+'</div></div>'
      +'<span class="badge badge-green">Aktif</span></div>':'';
  }).join(''):'<div class="empty-state"><p>Henuz ogreciniz yok</p></div>';

  var allMR=DB.getMR().filter(function(r){ return r.teacherId===CU.id; });
  var allEl=document.getElementById('t-all-requests');
  allEl.innerHTML=allMR.length?allMR.map(function(r){
    var s=DB.byId(r.studentId);
    var actions=r.status==='pending'
      ?'<button class="btn btn-success btn-sm" data-resp-mr="'+esc(r.id)+'" data-resp-status="accepted">Kabul</button>'
       +'<button class="btn btn-danger btn-sm" data-resp-mr="'+esc(r.id)+'" data-resp-status="rejected">Reddet</button>'
      :'<span class="badge '+sbadge(r.status)+'">'+slabel(r.status)+'</span>';
    return s?'<div class="request-item"><div class="req-av">'+initial(s)+'</div>'
      +'<div class="req-info"><div class="req-name">'+esc(s.name+' '+s.surname)+'</div><div class="req-detail">Mentor Talebi</div></div>'
      +'<div class="req-actions">'+actions+'</div></div>':'';
  }).join(''):'<div class="empty-state"><p>Talep yok</p></div>';

  allEl.querySelectorAll('[data-resp-mr]').forEach(function(btn){
    btn.addEventListener('click', function(){
      DB.updateMR(btn.dataset.respMr, {status:btn.dataset.respStatus});
      notif(btn.dataset.respStatus==='accepted'?'Talep kabul edildi':'Talep reddedildi', btn.dataset.respStatus==='accepted'?'success':'error');
      loadT();
    });
  });

  renderCal('t', tCS);
}

// ── ADMIN ──
// ── ADMIN PAGINATED TABLES ──
var _adminData = { stu:[], tea:[], mrs:[], aps:[], uMap:{} };
var _pages = { stu:0, tea:0, mat:0, ap:0 };
var _queries = { stu:'', tea:'', mat:'', ap:'' };
var PAGE_SIZE = 50;

function buildUserMap(users) {
  var map = {};
  for (var i = 0; i < users.length; i++) map[users[i].id] = users[i];
  return map;
}

function loadA(){
  var us = DB.getUsers();
  var stu = [], tea = [];
  for (var i = 0; i < us.length; i++) {
    if (us[i].role === 'student') stu.push(us[i]);
    else if (us[i].role === 'teacher') tea.push(us[i]);
  }
  var mrs = DB.getMR();
  var aps = DB.getAP();
  var mat = 0;
  for (var j = 0; j < mrs.length; j++) { if (mrs[j].status === 'accepted') mat++; }

  document.getElementById('a-stat-s').textContent = stu.length;
  document.getElementById('a-stat-t').textContent = tea.length;
  document.getElementById('a-stat-m').textContent = mat;
  document.getElementById('a-stat-a').textContent = aps.length;

  var uMap = buildUserMap(us);
  // Mentor map
  var mrByStudent = {};
  for (var k = 0; k < mrs.length; k++) {
    if (mrs[k].status === 'accepted') mrByStudent[mrs[k].studentId] = mrs[k].teacherId;
  }

  _adminData = { stu:stu, tea:tea, mrs:mrs, aps:aps, uMap:uMap, mrByStudent:mrByStudent };
  _pages = { stu:0, tea:0, mat:0, ap:0 };
  _queries = { stu:'', tea:'', mat:'', ap:'' };

  renderAdminTable('stu');
  renderAdminTable('tea');
  renderAdminTable('mat');
  renderAdminTable('ap');
}

function filterAdminData(key) {
  var q = _queries[key].toLowerCase();
  var uMap = _adminData.uMap;
  if (key === 'stu') {
    if (!q) return _adminData.stu;
    return _adminData.stu.filter(function(s){
      return (s.name+' '+s.surname+' '+s.email+' '+(s.faculty||'')+' '+(s.dept||'')).toLowerCase().indexOf(q) >= 0;
    });
  }
  if (key === 'tea') {
    if (!q) return _adminData.tea;
    return _adminData.tea.filter(function(t){
      return (fullName(t)+' '+t.email+' '+(t.faculty||'')+' '+(t.dept||'')+' '+(t.expertise||'')).toLowerCase().indexOf(q) >= 0;
    });
  }
  if (key === 'mat') {
    if (!q) return _adminData.mrs;
    return _adminData.mrs.filter(function(r){
      var s=uMap[r.studentId], t=uMap[r.teacherId];
      return ((s?s.name+' '+s.surname:'')+' '+(t?fullName(t):'')+' '+(t?t.faculty:'')).toLowerCase().indexOf(q) >= 0;
    });
  }
  if (key === 'ap') {
    if (!q) return _adminData.aps;
    return _adminData.aps.filter(function(a){
      var s=uMap[a.studentId], t=uMap[a.teacherId];
      return ((s?s.name+' '+s.surname:'')+' '+(t?fullName(t):'')+' '+a.date+' '+a.time).toLowerCase().indexOf(q) >= 0;
    });
  }
  return [];
}

function renderAdminTable(key) {
  var data = filterAdminData(key);
  var page = _pages[key];
  var total = data.length;
  var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page >= totalPages) { page = totalPages - 1; _pages[key] = page; }
  var start = page * PAGE_SIZE;
  var slice = data.slice(start, start + PAGE_SIZE);
  var uMap = _adminData.uMap;
  var mrByStudent = _adminData.mrByStudent || {};

  var infoText = total === 0 ? 'Kayit yok' : (start+1)+'-'+Math.min(start+PAGE_SIZE,total)+' / Toplam: '+total;

  if (key === 'stu') {
    document.getElementById('stu-info').textContent = infoText;
    document.querySelector('#tbl-students tbody').innerHTML = slice.map(function(s){
      var mId = mrByStudent[s.id], m = mId ? uMap[mId] : null;
      return '<tr><td>'+esc(s.name+' '+s.surname)+'</td><td>'+esc(s.email)+'</td><td>'+esc(s.faculty||'—')+'</td><td>'+esc(s.dept||'—')+'</td><td>'+esc(s.grade||'—')+'</td>'
        +'<td>'+(m ? hName(m) : '<span class="badge badge-red">Yok</span>')+'</td></tr>';
    }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text3);padding:16px;">Sonuc bulunamadi</td></tr>';
  }
  if (key === 'tea') {
    document.getElementById('tea-info').textContent = infoText;
    document.querySelector('#tbl-teachers tbody').innerHTML = slice.map(function(t){
      return '<tr><td>'+hName(t)+'</td><td>'+esc(t.email)+'</td><td>'+esc(t.faculty||'—')+'</td><td>'+esc(t.dept||'—')+'</td><td>'+esc(t.expertise||'—')+'</td><td>'+esc(t.floor||'—')+' / '+esc(t.room||'—')+'</td></tr>';
    }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text3);padding:16px;">Sonuc bulunamadi</td></tr>';
  }
  if (key === 'mat') {
    document.getElementById('mat-info').textContent = infoText;
    document.querySelector('#tbl-matches tbody').innerHTML = slice.map(function(r){
      var s=uMap[r.studentId], t=uMap[r.teacherId];
      return '<tr><td>'+(s?esc(s.name+' '+s.surname):'—')+'</td><td>'+hName(t)+'</td><td>'+(t?esc(t.faculty):'—')+'</td>'
        +'<td><span class="badge '+sbadge(r.status)+'">'+slabel(r.status)+'</span></td></tr>';
    }).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text3);padding:16px;">Sonuc bulunamadi</td></tr>';
  }
  if (key === 'ap') {
    document.getElementById('ap-info').textContent = infoText;
    document.querySelector('#tbl-appts tbody').innerHTML = slice.map(function(a){
      var s=uMap[a.studentId], t=uMap[a.teacherId];
      return '<tr><td>'+(s?esc(s.name+' '+s.surname):'—')+'</td><td>'+hName(t)+'</td><td>'+esc(formatDate(a.date))+'</td><td>'+esc(a.time)+'</td>'
        +'<td><span class="badge '+sbadge(a.status)+'">'+salabel(a.status)+'</span></td></tr>';
    }).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text3);padding:16px;">Sonuc bulunamadi</td></tr>';
  }

  // Buton durumları
  var prevId = {stu:'stu-prev',tea:'tea-prev',mat:'mat-prev',ap:'ap-prev'}[key];
  var nextId = {stu:'stu-next',tea:'tea-next',mat:'mat-next',ap:'ap-next'}[key];
  if (document.getElementById(prevId)) document.getElementById(prevId).disabled = page <= 0;
  if (document.getElementById(nextId)) document.getElementById(nextId).disabled = page >= totalPages - 1;
}

// Admin tablo event listeners - DOM hazir olduktan sonra baglayacagiz
function bindAdminControls() {
  var controls = [
    {searchId:'search-students', key:'stu', prevId:'stu-prev', nextId:'stu-next'},
    {searchId:'search-teachers', key:'tea', prevId:'tea-prev', nextId:'tea-next'},
    {searchId:'search-matches',  key:'mat', prevId:'mat-prev', nextId:'mat-next'},
    {searchId:'search-appts',    key:'ap',  prevId:'ap-prev',  nextId:'ap-next'},
  ];
  controls.forEach(function(c){
    var sEl = document.getElementById(c.searchId);
    var pEl = document.getElementById(c.prevId);
    var nEl = document.getElementById(c.nextId);
    if (sEl) sEl.addEventListener('input', function(){
      _queries[c.key] = this.value;
      _pages[c.key] = 0;
      renderAdminTable(c.key);
    });
    if (pEl) pEl.addEventListener('click', function(){
      if (_pages[c.key] > 0) { _pages[c.key]--; renderAdminTable(c.key); }
    });
    if (nEl) nEl.addEventListener('click', function(){
      _pages[c.key]++; renderAdminTable(c.key);
    });
  });
}
bindAdminControls();

})();