
      (function(){
        "use strict";
        var errbox = document.getElementById('errbox');
        function showErr(msg){
          errbox.style.display='block';
          errbox.textContent = 'Ada masalah saat menggambar 3D: ' + msg;
        }
        window.addEventListener('error', function(e){ showErr(e.message || 'kesalahan tidak dikenal'); });

        /* ---------- Data komponen ---------- */
        var PARTS = [
          { id:'talang', no:'01', name:'Talang V', price:'buat sendiri',
            desc:'Pemilah mekanis pengganti segitiga: dua lembar akrilik/plastik tebal membentuk huruf V, sampah terkumpul di tengah dan tidak lari ke samping. Berputar pada poros di tengahnya, digerakkan 1 servo saja. Ini mekanisme bawaan; ada 4 pilihan lain di bawah (Papan Datar, Corong Putar, Lengan Pendorong, Pintu Ayun Ganda) — pilih lewat tombol “Mekanisme pemilah”.',
            wire:'<b>Poros:</b> baut/as besi di tengah talang · <b>Posisi servo:</b> datar 90°, organik 45°, anorganik 135°' },
          { id:'lembap', no:'02', name:'Sensor Kelembapan v1.2', price:'Rp8.500–15.600',
            desc:'Sensor kelembapan kapasitif yang dipasang di dasar talang V. Sampah harus menyentuh permukaannya: sampah basah (sisa makanan, kulit buah) terbaca organik, sampah kering terbaca anorganik. Tidak karatan karena permukaan probe tertutup.',
            wire:'<b>VCC</b> → 5V · <b>GND</b> → GND · <b>AOUT</b> → pin A0 (analog, perlu ambang kalibrasi)' },
          { id:'servo', no:'03', name:'Servo MG90S', price:'sudah ada',
            desc:'Satu-satunya motor penggerak. LETAK: di belakang talang V, nempel di tiang rangka belakang, segaris satu sumbu dengan poros talang — putar model ke belakang atau tekan “Fokus Servo” untuk melihatnya. Poros keluarannya menyambung langsung ke poros talang lewat piringan kopling oranye yang dibaut, jadi servo memutar poros dan poros memiringkan talang: 45° ke organik, 135° ke anorganik, diam datar di 90°, tahan ±1,5 detik lalu kembali datar. Jarum penunjuk di kopling ikut berputar menunjuk skala sudutnya. Karena cuma 1 servo untuk 2 kotak, biayanya jauh lebih hemat dari desain 2 tutup.',
            wire:'<b>Sinyal (oranye)</b> → pin 6 · <b>Merah</b> → 5V · <b>Coklat</b> → GND · <b>Pasang:</b> braket servo dibaut ke tiang rangka belakang, kopling dibaut ke ujung poros talang' },
          { id:'org', no:'04', name:'Kotak Sampah Organik', price:'wadah',
            desc:'Kotak hijau tujuan sampah basah: sisa makanan, kulit buah, daun. ISI DALAM (tekan “Lihat Isi Kotak” agar dindingnya tembus pandang): kantong plastik hitam, tumpukan sisa makanan + kulit pisang + daun, dan sensor HC-SR04 di sisi atas dalam yang memancarkan sinar ultrasonik ke tumpukan untuk memantau kepenuhan. Garis ukur 25/50/75% ada di sisi kotak.',
            wire:'<b>HC-SR04 organik:</b> Trig pin 9 · Echo pin 10' },
          { id:'anorg', no:'05', name:'Kotak Sampah Anorganik', price:'wadah baru',
            desc:'Kotak kuning tujuan semua sampah kering: plastik, kertas, kaca, dan logam — semuanya kering, jadi cukup dikenali dari satu bacaan sensor kelembapan tanpa sensor induktif/kapasitif mahal. ISI DALAM (tekan “Lihat Isi Kotak” agar dindingnya tembus pandang): kantong plastik hitam, botol plastik + kaleng + kertas kusut, dan sensor HC-SR04 di sisi atas dalam untuk memantau kepenuhan.',
            wire:'<b>HC-SR04 anorganik:</b> Trig pin 11 · Echo pin 12' },
          { id:'arduino', no:'06', name:'Arduino Uno', price:'sudah ada',
            desc:'Otak sistem. Membaca sensor kelembapan (A0), memutuskan organik/anorganik, menggerakkan servo, membaca kedua HC-SR04, dan menulis status ke LCD.',
            wire:'<b>LCD I2C:</b> SDA → A4 · SCL → A5 · Serial Monitor 9600 baud untuk kalibrasi' },
          { id:'hcsr', no:'07', name:'HC-SR04 ×2 (Sensor Penuh)', price:'sudah ada',
            desc:'Dua sensor ultrasonik, satu di tiap kotak, menghadap ke bawah dari sisi atas kotak. Kalau jarak ke tumpukan sampah ≤ 5 cm, kotak dinyatakan PENUH dan LCD memberi peringatan.',
            wire:'<b>Organik:</b> Trig 9 / Echo 10 · <b>Anorganik:</b> Trig 11 / Echo 12 · VCC 5V' },
          { id:'lcd', no:'08', name:'LCD 16×2 I2C', price:'sudah ada',
            desc:'Menampilkan hasil sortir dan status kapasitas: “Sortir: Organik/Anorganik”, nilai kelembapan, dan peringatan “Organik PENUH!” / “Anorganik PENUH!”.',
            wire:'<b>SDA</b> → A4 · <b>SCL</b> → A5 · Alamat I2C 0x3F · VCC 5V' },
          { id:'power', no:'09', name:'Baterai 18650 ×2 + Holder', price:'sudah ada',
            desc:'Sumber daya portabel: 2 sel 18650 di holder dengan saklar. Menyuplai Arduino, servo, dan semua sensor lewat breadboard.',
            wire:'<b>Holder</b> → Vin/GND Arduino lewat saklar · Cek tegangan sebelum demo' },
          { id:'bread', no:'10', name:'Breadboard & Kabel Jumper', price:'sudah ada',
            desc:'Papan distribusi daya dan sinyal: rel 5V/GND untuk servo dan sensor-sensor, plus kabel jumper ke pin-pin Arduino sesuai daftar kabel di tiap komponen.',
            wire:'Samakan semua <b>GND</b> (common ground) supaya bacaan sensor stabil' },
          { id:'bin1', no:'11', name:'Kotak Tunggal Bersekat', price:'wadah',
            desc:'Satu kotak sampah saja, disekat di tengah jadi dua ruang: kiri ORGANIK (hijau) untuk sampah basah, kanan ANORGANIK (kuning) untuk sampah kering. Pemilah (bawaan: Talang V) mengarahkan sampah ke ruang yang tepat, dan tiap ruang punya sensor HC-SR04 sendiri untuk memantau kepenuhan. Lebih ringkas dari 2 kotak terpisah karena cuma butuh 1 wadah. Pilih desain ini lewat tombol “1 Kotak (Sekat Tengah)”.',
            wire:'<b>HC-SR04 kiri (organik):</b> Trig pin 9 · Echo pin 10 · <b>HC-SR04 kanan (anorganik):</b> Trig pin 11 · Echo pin 12' },
          { id:'papan', no:'12', name:'Papan Datar', price:'buat sendiri',
            desc:'Pelat datar yang berporos di tengah seperti jungkat-jungkit. Servo memiringkannya 45° ke kiri/kanan, sampah meluncur turun ke kotak. Paling sederhana dan paling mirip Talang V, hanya pelatnya datar bukan V — jadi sampah lebih mudah lari ke samping. Sensor kelembapan menempel di permukaan papan.',
            wire:'<b>Servo:</b> pin 6 · <b>Sensor AOUT:</b> A0 · <b>Sudut:</b> datar 90°, organik 45°, anorganik 135°' },
          { id:'corong', no:'13', name:'Corong Putar', price:'buat sendiri',
            desc:'Corong kerucut yang diam di atas kotak; moncong pendek di bawah corong berputar/miring kiri-kanan digerakkan servo. Sampah masuk corong, moncong mengarah ke ruang yang tepat, sampah keluar lewat moncong. Corong menahan sampah supaya tidak muncrat ke samping, tapi moncongnya sempit sehingga sampah besar bisa nyangkut.',
            wire:'<b>Servo moncong:</b> pin 6 · <b>Sensor di dalam corong:</b> A0' },
          { id:'pendorong', no:'14', name:'Lengan Pendorong', price:'buat sendiri',
            desc:'Platform datar yang tetap diam + bilah pendorong vertikal yang menyapu di atas platform seperti wiper, digerakkan servo. Sampah diam di platform, bilah menyapu dan mendorong sampah jatuh ke kiri/kanan. Platform tidak miring jadi tidak ada bagian yang bergerak naik-turun, tapi butuh ruang sapu yang lebar.',
            wire:'<b>Servo bilah:</b> pin 6 · <b>Sensor di permukaan platform:</b> A0' },
          { id:'pintu', no:'15', name:'Pintu Ayun Ganda', price:'buat sendiri',
            desc:'Platform berupa dua pintu jebakan (kiri dan kanan), masing-masing berengsel di tepi luar. Sampah diam di atas pintu tertutup; pintu yang sesuai berayun ke bawah 90°, sampah jatuh lurus ke bawah lewat bukaan ke kotak. Jatuhnya paling tepat (lurus ke bawah), tapi butuh 2 servo (satu per pintu) dan sampah harus pas di tengah.',
            wire:'<b>Servo pintu kiri:</b> pin 6 · <b>Servo pintu kanan:</b> pin 7 · <b>Sensor di pintu:</b> A0' }
        ];

        /* ---------- Bangun daftar komponen ---------- */
        var listEl = document.getElementById('partsList');
        var infoTitle = document.getElementById('infoTitle');
        var infoDesc = document.getElementById('infoDesc');
        var infoWire = document.getElementById('infoWire');
        var buttonsById = {};
        PARTS.forEach(function(p){
          var li = document.createElement('li');
          var b = document.createElement('button');
          b.type='button';
          b.innerHTML = '<span class="no">'+p.no+'</span><span class="nm">'+p.name+'</span><span class="pr">'+p.price+'</span>';
          b.addEventListener('click', function(){ selectPart(p.id, true); });
          li.appendChild(b); listEl.appendChild(li);
          buttonsById[p.id]=b;
        });

        /* ---------- Setup three.js ---------- */
        var stage = document.getElementById('stage');
        var scene = new THREE.Scene();
        scene.background = null;
        scene.fog = new THREE.Fog(0xdfe4da, 16, 34);

        var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
        var CAM_HOME = new THREE.Vector3(6.4, 5.2, 8.6);
        camera.position.copy(CAM_HOME);

        var renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
        stage.appendChild(renderer.domElement);

        /* Tanpa PMREM/RoomEnvironment: pembuatan environment map sangat lambat
           di renderer software sehingga halaman gagal termuat tepat waktu.
           Logam diterangi langsung oleh rig cahaya di bawah. */
        scene.environment = null;

        var controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.target.set(0, 1.9, 0);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.minDistance = 4.5;
        controls.maxDistance = 18;
        controls.maxPolarAngle = Math.PI * 0.52;
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        /* Cahaya */
        scene.add(new THREE.HemisphereLight(0xffffff, 0x8a947f, 0.75));
        var key = new THREE.DirectionalLight(0xfff2dd, 1.6);
        key.position.set(6, 10, 5);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left=-8; key.shadow.camera.right=8;
        key.shadow.camera.top=9; key.shadow.camera.bottom=-4;
        key.shadow.bias = -0.0004;
        scene.add(key);
        var fill = new THREE.DirectionalLight(0xdfeaff, 0.5);
        fill.position.set(-7, 5, -4);
        scene.add(fill);
        var rim = new THREE.DirectionalLight(0xffffff, 0.45);
        rim.position.set(0, 6, -9);
        scene.add(rim);

        /* Lantai */
        var ground = new THREE.Mesh(
          new THREE.CircleGeometry(16, 48),
          new THREE.MeshStandardMaterial({ color:0xb9bfae, roughness:1, metalness:0 })
        );
        ground.rotation.x = -Math.PI/2; ground.position.y = -0.02;
        ground.receiveShadow = true;
        scene.add(ground);
        /* Alas kerja (cutting mat) bergaris kotak di bawah papan rakit */
        var matC = document.createElement('canvas'); matC.width = matC.height = 256;
        (function(){ var g = matC.getContext('2d');
          g.fillStyle = '#3f5a4a'; g.fillRect(0,0,256,256);
          g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 1;
          for (var i=0;i<=256;i+=16){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,256); g.stroke(); g.beginPath(); g.moveTo(0,i); g.lineTo(256,i); g.stroke(); }
          g.strokeStyle = 'rgba(255,255,255,0.5)';
          for (var j=0;j<=256;j+=80){ g.beginPath(); g.moveTo(j,0); g.lineTo(j,256); g.stroke(); g.beginPath(); g.moveTo(0,j); g.lineTo(256,j); g.stroke(); }
        })();
        var matTex = new THREE.CanvasTexture(matC);
        matTex.wrapS = matTex.wrapT = THREE.RepeatWrapping; matTex.repeat.set(2, 1.4);
        var workMat = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 6.4),
          new THREE.MeshStandardMaterial({ map:matTex, roughness:0.9 }));
        workMat.rotation.x = -Math.PI/2; workMat.position.y = 0.005;
        workMat.receiveShadow = true;
        scene.add(workMat);

        /* ---------- Helper ---------- */
        function mat(color, rough, metal, extra){
          var m = new THREE.MeshStandardMaterial({ color:color, roughness:(rough==null?0.6:rough), metalness:(metal==null?0:metal) });
          if (extra) for (var k in extra){
            /* emissive harus tetap objek THREE.Color: angka hex diteruskan lewat
               setHex, bukan ditimpa langsung (menimpa akan menghapus getHex/setHex
               dan membuat highlight komponen melempar TypeError). */
            if (k==='emissive' && m.emissive && typeof m.emissive.setHex==='function' && typeof extra[k]==='number') m.emissive.setHex(extra[k]);
            else m[k]=extra[k];
          }
          return m;
        }
        function box(w,h,d,material,x,y,z,parent){
          var m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
          m.position.set(x||0,y||0,z||0);
          m.castShadow = true; m.receiveShadow = true;
          (parent||scene).add(m);
          return m;
        }
        function labelTexture(lines, bg, fg, sub){
          var c = document.createElement('canvas'); c.width=512; c.height=320;
          var g = c.getContext('2d');
          g.fillStyle = bg; g.fillRect(0,0,512,320);
          g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth=10; g.strokeRect(8,8,496,304);
          g.fillStyle = fg; g.textAlign='center';
          g.font = '900 74px Arial, sans-serif';
          g.fillText(lines[0], 256, 128);
          if (lines[1]){ g.font='900 74px Arial, sans-serif'; g.fillText(lines[1], 256, 208); }
          if (sub){ g.font='700 34px Arial, sans-serif'; g.fillText(sub, 256, 272); }
          var t = new THREE.CanvasTexture(c);
          if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
          return t;
        }
        function taperedBox(wTop,wBot,dTop,dBot,h,material){
          var hw=wTop/2, hb=wBot/2, hd=dTop/2, hdb=dBot/2, hh=h/2;
          var v = new Float32Array([
            -hb,-hh,-hdb,  hb,-hh,-hdb,  hb,-hh,hdb,  -hb,-hh,hdb,
            -hw, hh,-hd,   hw, hh,-hd,   hw, hh, hd,   -hw, hh, hd
          ]);
          var idx = [0,1,2, 0,2,3, 4,6,5, 4,7,6, 0,4,5, 0,5,1, 1,5,6, 1,6,2, 2,6,7, 2,7,3, 3,7,4, 3,4,0];
          var geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(v,3));
          geo.setIndex(idx);
          geo.computeVertexNormals();
          var m = new THREE.Mesh(geo, material);
          m.castShadow = true; m.receiveShadow = true;
          return m;
        }
        function tube(points, color, radius){
          var curve = new THREE.CatmullRomCurve3(points.map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); }));
          var m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius||0.028, 6), mat(color, 0.55, 0));
          m.castShadow = true;
          return m;
        }
        /* Baut & sekrup kecil untuk detail rakitan */
        var boltMat = mat(0xb9bfc6, 0.3, 0.9);
        var darkBoltMat = mat(0x3a3f45, 0.4, 0.8);
        function bolt(parent, x, y, z, r, axis){
          var b = new THREE.Mesh(new THREE.CylinderGeometry(r||0.045, r||0.045, 0.05, 6), boltMat.clone());
          if (axis==='x') b.rotation.z = Math.PI/2;
          if (axis==='z') b.rotation.x = Math.PI/2;
          b.position.set(x, y, z); b.castShadow = true;
          parent.add(b); return b;
        }
        function screwHead(parent, x, y, z, r){
          var s = new THREE.Mesh(new THREE.CylinderGeometry(r||0.035, r||0.035, 0.025, 12), boltMat.clone());
          s.rotation.x = Math.PI/2; s.position.set(x, y, z);
          parent.add(s); return s;
        }
        function textPlate(lines, w, h, bg, fg, sub){
          var tex = labelTexture(lines, bg, fg, sub);
          var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
            new THREE.MeshStandardMaterial({ map:tex, roughness:0.55 }));
          return m;
        }

        /* Grup utama + registrasi bagian untuk explode & highlight */
        var rig = new THREE.Group(); scene.add(rig);
        var partGroups = {};   // id -> Group
        var partHome = {};     // id -> Vector3
        var partOffset = {};   // id -> Vector3 (arah ledakan)
        function registerPart(id, group, offset){
          rig.add(group);
          partGroups[id]=group;
          partHome[id]=group.position.clone();
          partOffset[id]=offset;
          group.traverse(function(o){ o.userData.partId = id; });
        }

        /* ===== Alas / meja rakit ===== */
        var baseG = new THREE.Group();
        var baseBoard = box(6.6, 0.18, 3.6, mat(0x8a6f4d, 0.85, 0), 0, 0.09, 0, baseG);
        box(6.9, 0.1, 3.9, mat(0x6e573c, 0.9, 0), 0, 0.02, 0, baseG);
        // serat kayu: garis-garis tipis memanjang di permukaan alas
        for (var wi=0; wi<7; wi++){
          box(6.55, 0.012, 0.03, mat(0x77572f + wi*0x020202, 0.9, 0), 0, 0.185, -1.5 + wi*0.5, baseG);
        }
        // sekrup sudut alas + kaki karet di bawah papan bawah
        [[-3.1,-1.6],[3.1,-1.6],[-3.1,1.6],[3.1,1.6]].forEach(function(p){
          bolt(baseG, p[0], 0.19, p[1], 0.045);
          var bf = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.06, 12), mat(0x17191c, 0.9, 0));
          bf.position.set(p[0], -0.05, p[1]); baseG.add(bf);
        });
        // label nama proyek terukir di tepi depan alas
        var baseLab = textPlate(['ECO BIN'], 1.1, 0.3, '#6e573c', '#f2e7d3', null);
        baseLab.position.set(-2.2, 0.1, 1.81); baseG.add(baseLab);
        baseG.position.set(0,0,0);
        rig.add(baseG);

        /* ===== Fungsi kotak sampah ===== */
        var binShellMats = []; // material dinding kotak, untuk mode tembus pandang
        function makeBin(bodyColor, labelLines, labelBg, labelFg, fillColor, kind){
          var g = new THREE.Group();
          var body = taperedBox(2.15, 1.85, 1.85, 1.6, 2.5, mat(bodyColor, 0.5, 0.05));
          body.position.y = 1.25; g.add(body);
          binShellMats.push(body.material);
          // rusuk vertikal penguat badan kotak (depan, belakang, samping)
          var ribMat = mat(0x363c45, 0.55, 0.05);
          binShellMats.push(ribMat);
          [-0.62, 0, 0.62].forEach(function(x){
            box(0.09, 2.1, 0.05, ribMat, x, 1.22, 0.845, g);
            box(0.09, 2.1, 0.05, ribMat, x, 1.22, -0.845, g);
          });
          [-0.45, 0.45].forEach(function(z){
            box(0.05, 2.1, 0.09, ribMat, 1.0, 1.22, z, g);
            box(0.05, 2.1, 0.09, ribMat, -1.0, 1.22, z, g);
          });
          // garis horizontal pemisah badan
          box(1.92, 0.05, 1.68, ribMat, 0, 0.62, 0, g);
          // alas kotak sedikit menonjol + kaki karet
          box(1.98, 0.12, 1.72, mat(0x2b2f2c, 0.6, 0.05), 0, 0.06, 0, g);
          [[-0.8,-0.65],[0.8,-0.65],[-0.8,0.65],[0.8,0.65]].forEach(function(p){
            var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.07, 12), mat(0x17191c, 0.9, 0));
            foot.position.set(p[0], -0.02, p[1]); g.add(foot);
          });
          // bibir atas + baut keliling
          var rimMesh = box(2.32, 0.16, 2.02, mat(0x2b2f2c, 0.45, 0.1), 0, 2.56, 0, g);
          binShellMats.push(rimMesh.material);
          [[-1.02,0.85],[1.02,0.85],[-1.02,-0.85],[1.02,-0.85],[0,0.85],[0,-0.85]].forEach(function(p){
            bolt(g, p[0], 2.66, p[1], 0.04);
          });
          // pegangan angkat di kedua sisi
          [-1.06, 1.06].forEach(function(x){
            var grip = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 18, Math.PI), mat(0x2b2f2c, 0.5, 0.1));
            grip.position.set(x, 2.05, 0); grip.rotation.z = x < 0 ? Math.PI/2 : -Math.PI/2; grip.rotation.y = Math.PI/2;
            grip.castShadow = true; g.add(grip);
          });
          // kantong plastik hitam menjuntai di bibir dalam
          var liner = taperedBox(1.98, 1.9, 1.68, 1.6, 0.34, mat(0x1d1f22, 0.85, 0));
          liner.position.y = 2.42; g.add(liner);
          binShellMats.push(liner.material);
          // isi bagian bawah kotak (kelihatan jelas saat tembus pandang / dari atas)
          var pileLow = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 10), mat(fillColor, 0.95, 0));
          pileLow.scale.set(1.02, 0.85, 0.82); pileLow.position.y = 1.15; g.add(pileLow);
          var pileMid = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 10), mat(fillColor, 0.95, 0));
          pileMid.scale.set(1.0, 0.6, 0.8); pileMid.position.y = 1.85; g.add(pileMid);
          // garis ukur ketinggian isi di sisi kanan kotak + labelnya
          var gaugeX = 1.09;
          box(0.03, 2.2, 0.3, mat(0xffffff, 0.5, 0, { transparent:true, opacity:0.35 }), gaugeX, 1.3, 0.45, g);
          [0.55, 1.15, 1.75, 2.3].forEach(function(gy){
            box(0.035, 0.035, 0.22, mat(0xffffff, 0.6, 0), gaugeX, gy, 0.45, g);
          });
          var gaugeLab = textPlate(['ISI'], 0.5, 0.16, '#2b2f2c', '#ffffff', null);
          gaugeLab.rotation.y = Math.PI/2;
          gaugeLab.position.set(gaugeX + 0.02, 2.52, 0.45); g.add(gaugeLab);
          // jendela intip transparan di dinding depan: potongan isi terlihat dari depan
          var winFrame = box(0.92, 1.3, 0.04, mat(0x2b2f2c, 0.45, 0.1), -0.48, 1.05, 0.9, g);
          binShellMats.push(winFrame.material);
          var winGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.16),
            new THREE.MeshPhysicalMaterial({ color:0xcfe8ef, roughness:0.08, metalness:0, transparent:true, opacity:0.28, side:THREE.DoubleSide }));
          winGlass.position.set(-0.48, 1.05, 0.925); g.add(winGlass);
          var winFill = box(0.72, kind==='org' ? 0.62 : 0.82, 0.02, mat(fillColor, 0.95, 0), -0.48, kind==='org' ? 0.72 : 0.82, 0.918, g);
          winFill.castShadow = false;
          // rongga dalam gelap
          var cavity = box(1.86, 0.1, 1.56, mat(0x101215, 0.95, 0), 0, 2.52, 0, g);
          cavity.castShadow = false;
          // tumpukan sampah di dalam + isi khas tiap kotak
          var heap = new THREE.Mesh(new THREE.SphereGeometry(0.82, 18, 12), mat(fillColor, 0.95, 0));
          heap.scale.set(1.05, 0.38, 0.85); heap.position.y = 2.3;
          heap.castShadow = true; g.add(heap);
          if (kind==='org'){
            // kulit pisang: 3 lengkung kuning di atas tumpukan
            [-0.35, 0.05, 0.42].forEach(function(x, i){
              var peel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 14, Math.PI*1.2), mat(0xe3c93a, 0.7, 0));
              peel.position.set(x, 2.56, -0.2 + i*0.22); peel.rotation.set(0.6, i*0.9, 0.4);
              peel.castShadow = true; g.add(peel);
            });
            // gumpalan sisa makanan
            [[-0.15,0.3],[0.3,-0.35]].forEach(function(p){
              var lump = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), mat(0x8a6a3d, 0.95, 0));
              lump.position.set(p[0], 2.55, p[1]); lump.castShadow = true; g.add(lump);
            });
            // daun kering
            var leaf = box(0.34, 0.02, 0.2, mat(0x5d7d2e, 0.9, 0), 0.12, 2.58, 0.05, g);
            leaf.rotation.y = 0.6;
          } else {
            // botol plastik tergeletak
            var bottle = new THREE.Group();
            var bb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 14), mat(0xbfd9e8, 0.25, 0, { transparent:true, opacity:0.75 }));
            bb2.castShadow = true; bottle.add(bb2);
            var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, 0.14, 12), mat(0xbfd9e8, 0.25, 0, { transparent:true, opacity:0.75 }));
            neck.position.y = 0.32; bottle.add(neck);
            var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12), mat(0xc22e2e, 0.5, 0));
            cap.position.y = 0.41; bottle.add(cap);
            bottle.position.set(-0.3, 2.52, 0.15); bottle.rotation.z = Math.PI/2 - 0.15; bottle.rotation.y = 0.5;
            g.add(bottle);
            // kaleng penyok + kertas kusut
            var can = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 14), mat(0xc9ced4, 0.35, 0.85));
            can.position.set(0.35, 2.5, -0.3); can.rotation.z = 0.25; can.castShadow = true; g.add(can);
            var paper = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), mat(0xe8e4da, 0.95, 0));
            paper.position.set(0.15, 2.56, 0.3); paper.castShadow = true; g.add(paper);
          }
          // label depan + 4 sekrup sudut label
          var tex = labelTexture(labelLines, labelBg, labelFg, '♻');
          var lab = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.92),
            new THREE.MeshStandardMaterial({ map:tex, roughness:0.6 }));
          lab.position.set(0, 1.45, 0.948); lab.rotation.x = -0.045; g.add(lab);
          [[-0.66,1.84],[0.66,1.84],[-0.66,1.06],[0.66,1.06]].forEach(function(p){
            screwHead(g, p[0], p[1], 0.955, 0.032);
          });
          return g;
        }

        var orgG = makeBin(0x2e7d4f, ['SAMPAH','ORGANIK'], '#1e7a46', '#ffffff', 0x6d5136, 'org');
        orgG.position.set(-1.62, 0.18, 0);
        registerPart('org', orgG, new THREE.Vector3(-1.5, 0.35, 0));

        var anorgG = makeBin(0xc7a227, ['SAMPAH','ANORGANIK'], '#e3b81c', '#26220a', 0x9aa0a4, 'anorg');
        anorgG.position.set(1.62, 0.18, 0);
        registerPart('anorg', anorgG, new THREE.Vector3(1.5, 0.35, 0));

        /* ===== HC-SR04 di dalam tiap kotak ===== */
        function makeHCSR(){
          var g = new THREE.Group();
          box(0.62, 0.3, 0.05, mat(0x1450a0, 0.5, 0.1), 0, 0, 0, g);
          // lubang mounting di 4 sudut PCB
          [[-0.27,0.12],[0.27,0.12],[-0.27,-0.12],[0.27,-0.12]].forEach(function(p){
            var hole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.06, 10), mat(0x0d2c55, 0.6, 0));
            hole.rotation.x = Math.PI/2; hole.position.set(p[0], p[1], 0); g.add(hole);
          });
          [-0.16, 0.16].forEach(function(x){
            // ring luar + jaring kawat di muka transduser
            var ring = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.075, 20), mat(0x9aa1a9, 0.35, 0.85));
            ring.rotation.x = Math.PI/2; ring.position.set(x, 0, -0.05);
            ring.castShadow = true; g.add(ring);
            var meshC = document.createElement('canvas'); meshC.width = meshC.height = 64;
            var mg = meshC.getContext('2d');
            mg.fillStyle = '#565d63'; mg.fillRect(0,0,64,64);
            mg.strokeStyle = '#c9ced4'; mg.lineWidth = 2;
            for (var i=0;i<=64;i+=8){ mg.beginPath(); mg.moveTo(i,0); mg.lineTo(i,64); mg.stroke(); mg.beginPath(); mg.moveTo(0,i); mg.lineTo(64,i); mg.stroke(); }
            var meshTex = new THREE.CanvasTexture(meshC);
            var face = new THREE.Mesh(new THREE.CircleGeometry(0.082, 20), new THREE.MeshStandardMaterial({ map:meshTex, roughness:0.5, metalness:0.4 }));
            face.position.set(x, 0, -0.09); face.rotation.y = Math.PI; g.add(face);
          });
          // kristal osilator + label T/R kecil
          box(0.09, 0.06, 0.03, mat(0xc9ced4, 0.3, 0.85), 0, 0.09, -0.03, g);
          var tLab = textPlate(['T   R'], 0.34, 0.09, '#1450a0', '#ffffff', null);
          tLab.position.set(0, -0.1, -0.028); tLab.rotation.y = Math.PI; g.add(tLab);
          // 4 pin header di bawah (VCC Trig Echo GND)
          [-0.09, -0.03, 0.03, 0.09].forEach(function(x){
            box(0.025, 0.09, 0.025, boltMat, x, -0.19, 0, g);
          });
          box(0.26, 0.05, 0.05, mat(0x14161a, 0.5, 0.2), 0, -0.15, 0, g);
          return g;
        }
        var hcsrG = new THREE.Group();
        var h1 = makeHCSR(); h1.position.set(-1.62, 2.62, 0.72); h1.rotation.x = 0.5; hcsrG.add(h1);
        var h2 = makeHCSR(); h2.position.set( 1.62, 2.62, 0.72); h2.rotation.x = 0.5; hcsrG.add(h2);
        // braket kecil
        box(0.1, 0.34, 0.1, mat(0x555b60,0.5,0.4), -1.62, 2.5, 0.86, hcsrG);
        box(0.1, 0.34, 0.1, mat(0x555b60,0.5,0.4),  1.62, 2.5, 0.86, hcsrG);
        // kerucut sinar ultrasonik dari sensor ke tumpukan sampah di dalam kotak
        [-1.62, 1.62].forEach(function(bx){
          var beam = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.15, 20, 1, true),
            new THREE.MeshBasicMaterial({ color:0x53b7e8, transparent:true, opacity:0.16, side:THREE.DoubleSide, depthWrite:false }));
          beam.position.set(bx, 1.95, 0.45); beam.rotation.x = Math.PI + 0.35;
          hcsrG.add(beam);
          var beamRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.015, 6, 24),
            new THREE.MeshBasicMaterial({ color:0x53b7e8, transparent:true, opacity:0.35 }));
          beamRing.position.set(bx, 1.48, 0.26); beamRing.rotation.x = Math.PI/2 - 0.35;
          hcsrG.add(beamRing);
        });
        registerPart('hcsr', hcsrG, new THREE.Vector3(0, 1.15, 0.45));

        /* ===== Kotak tunggal bersekat (desain 1 kotak) =====
           Satu wadah kecil seukuran 1 kotak biasa, disekat di tengah jadi 2 ruang: kiri ORGANIK
           (hijau) untuk sampah basah, kanan ANORGANIK (kuning) untuk sampah
           kering. Tiap ruang punya label, jendela intip, garis ukur,
           tumpukan, dan HC-SR04 sendiri. */
        function makeBinSingle(){
          var g = new THREE.Group();
          var HX = 0.6; // titik tengah tiap ruang (kiri -HX organik, kanan +HX anorganik); kotak kecil seukuran 1 kotak biasa
          // badan kotak kecil (satu wadah, seukuran 1 kotak biasa, bukan 2 kotak digabung)
          var body = taperedBox(2.4, 2.2, 1.85, 1.6, 2.5, mat(0x3a4048, 0.5, 0.05));
          body.position.y = 1.25; g.add(body);
          binShellMats.push(body.material);
          // sekat tengah: dinding pemisah kedua ruang
          var sekatMat = mat(0x23272b, 0.5, 0.05);
          box(0.09, 2.5, 1.66, sekatMat, 0, 1.25, 0, g);
          binShellMats.push(sekatMat);
          // rusuk vertikal penguat (depan & belakang, hanya di tepi luar)
          var ribMat = mat(0x363c45, 0.55, 0.05);
          binShellMats.push(ribMat);
          [-1.02, 1.02].forEach(function(x){
            box(0.09, 2.1, 0.05, ribMat, x, 1.22, 0.845, g);
            box(0.09, 2.1, 0.05, ribMat, x, 1.22, -0.845, g);
          });
          // rusuk samping kiri/kanan
          [-0.45, 0.45].forEach(function(z){
            box(0.05, 2.1, 0.09, ribMat, 1.18, 1.22, z, g);
            box(0.05, 2.1, 0.09, ribMat, -1.18, 1.22, z, g);
          });
          // garis horizontal pemisah badan
          box(2.15, 0.05, 1.68, ribMat, 0, 0.62, 0, g);
          // alas + kaki
          box(2.22, 0.12, 1.72, mat(0x2b2f2c, 0.6, 0.05), 0, 0.06, 0, g);
          [[-1.0,-0.65],[0,-0.65],[1.0,-0.65],[-1.0,0.65],[0,0.65],[1.0,0.65]].forEach(function(p){
            var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.07, 12), mat(0x17191c, 0.9, 0));
            foot.position.set(p[0], -0.02, p[1]); g.add(foot);
          });
          // bibir atas + baut keliling
          var rimMesh = box(2.56, 0.16, 2.02, mat(0x2b2f2c, 0.45, 0.1), 0, 2.56, 0, g);
          binShellMats.push(rimMesh.material);
          [[-1.1,0.85],[1.1,0.85],[-1.1,-0.85],[1.1,-0.85],[-0.6,0.85],[0.6,0.85],[-0.6,-0.85],[0.6,-0.85],[0,0.85],[0,-0.85]].forEach(function(p){
            bolt(g, p[0], 2.66, p[1], 0.04);
          });
          // pegangan angkat di sisi luar kiri/kanan
          [-1.26, 1.26].forEach(function(x){
            var grip = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 18, Math.PI), mat(0x2b2f2c, 0.5, 0.1));
            grip.position.set(x, 2.05, 0); grip.rotation.z = x < 0 ? Math.PI/2 : -Math.PI/2; grip.rotation.y = Math.PI/2;
            grip.castShadow = true; g.add(grip);
          });
          // kantong plastik hitam per ruang
          [-HX, HX].forEach(function(cx){
            var liner = taperedBox(1.05, 0.95, 1.68, 1.6, 0.34, mat(0x1d1f22, 0.85, 0));
            liner.position.set(cx, 2.42, 0); g.add(liner);
            binShellMats.push(liner.material);
          });
          // tumpukan isi per ruang
          function pile(cx, color){
            var p1 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 10), mat(color, 0.95, 0));
            p1.scale.set(1.02, 0.85, 0.82); p1.position.set(cx, 1.15, 0); g.add(p1);
            var p2 = new THREE.Mesh(new THREE.SphereGeometry(0.47, 16, 10), mat(color, 0.95, 0));
            p2.scale.set(1.0, 0.6, 0.8); p2.position.set(cx, 1.85, 0); g.add(p2);
            var heap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 12), mat(color, 0.95, 0));
            heap.scale.set(1.05, 0.38, 0.85); heap.position.set(cx, 2.3, 0);
            heap.castShadow = true; g.add(heap);
          }
          pile(-HX, 0x6d5136); // organik (kiri)
          pile(HX, 0x9aa0a4);  // anorganik (kanan)
          // rongga dalam gelap (satu, selebar kotak)
          var cavity = box(2.0, 0.1, 1.56, mat(0x101215, 0.95, 0), 0, 2.52, 0, g);
          cavity.castShadow = false;
          // isi khas ruang organik (kiri): kulit pisang, sisa makanan, daun
          [-0.35, 0.05, 0.42].forEach(function(dx, i){
            var peel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 14, Math.PI*1.2), mat(0xe3c93a, 0.7, 0));
            peel.position.set(-HX+dx, 2.56, -0.2 + i*0.22); peel.rotation.set(0.6, i*0.9, 0.4);
            peel.castShadow = true; g.add(peel);
          });
          [[-0.15,0.3],[0.3,-0.35]].forEach(function(p){
            var lump = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), mat(0x8a6a3d, 0.95, 0));
            lump.position.set(-HX+p[0], 2.55, p[1]); lump.castShadow = true; g.add(lump);
          });
          var leaf = box(0.34, 0.02, 0.2, mat(0x5d7d2e, 0.9, 0), -HX+0.12, 2.58, 0.05, g);
          leaf.rotation.y = 0.6;
          // isi khas ruang anorganik (kanan): botol, kaleng, kertas kusut
          var bottle = new THREE.Group();
          var bb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 14), mat(0xbfd9e8, 0.25, 0, { transparent:true, opacity:0.75 }));
          bb2.castShadow = true; bottle.add(bb2);
          var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, 0.14, 12), mat(0xbfd9e8, 0.25, 0, { transparent:true, opacity:0.75 }));
          neck.position.y = 0.32; bottle.add(neck);
          var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12), mat(0xc22e2e, 0.5, 0));
          cap.position.y = 0.41; bottle.add(cap);
          bottle.position.set(HX-0.3, 2.52, 0.15); bottle.rotation.z = Math.PI/2 - 0.15; bottle.rotation.y = 0.5;
          g.add(bottle);
          var can = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 14), mat(0xc9ced4, 0.35, 0.85));
          can.position.set(HX+0.35, 2.5, -0.3); can.rotation.z = 0.25; can.castShadow = true; g.add(can);
          var paper = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), mat(0xe8e4da, 0.95, 0));
          paper.position.set(HX+0.15, 2.56, 0.3); paper.castShadow = true; g.add(paper);
          // garis ukur di sisi luar kiri & kanan
          [-1.18, 1.18].forEach(function(gx){
            box(0.03, 2.2, 0.3, mat(0xffffff, 0.5, 0, { transparent:true, opacity:0.35 }), gx, 1.3, 0.45, g);
            [0.55, 1.15, 1.75, 2.3].forEach(function(gy){
              box(0.035, 0.035, 0.22, mat(0xffffff, 0.6, 0), gx, gy, 0.45, g);
            });
          });
          var gl1 = textPlate(['ISI'], 0.5, 0.16, '#2b2f2c', '#ffffff', null);
          gl1.rotation.y = Math.PI/2; gl1.position.set(1.2, 2.52, 0.45); g.add(gl1);
          var gl2 = textPlate(['ISI'], 0.5, 0.16, '#2b2f2c', '#ffffff', null);
          gl2.rotation.y = -Math.PI/2; gl2.position.set(-1.2, 2.52, 0.45); g.add(gl2);
          // jendela intip + label tiap ruang (depan)
          [
            { cx:-HX, fillH:0.62, fillY:0.72, fill:0x6d5136, lines:['ORGANIK'], fg:'#4ade80' },
            { cx: HX, fillH:0.82, fillY:0.82, fill:0x9aa0a4, lines:['ANORGANIK'], fg:'#facc15' }
          ].forEach(function(wd){
            var wx = wd.cx;
            var winFrame = box(0.8, 1.3, 0.04, mat(0x2b2f2c, 0.45, 0.1), wx, 1.05, 0.9, g);
            binShellMats.push(winFrame.material);
            var winGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.16),
              new THREE.MeshPhysicalMaterial({ color:0xcfe8ef, roughness:0.08, metalness:0, transparent:true, opacity:0.28, side:THREE.DoubleSide }));
            winGlass.position.set(wx, 1.05, 0.925); g.add(winGlass);
            var winFill = box(0.6, wd.fillH, 0.02, mat(wd.fill, 0.95, 0), wx, wd.fillY, 0.918, g);
            winFill.castShadow = false;
            // label kecil di atas jendela: teks warna, latar gelap senada badan (satu kotak, bukan dua pelat warna)
            var lab = textPlate(wd.lines, 0.75, 0.45, '#2b2f2c', wd.fg, null);
            lab.position.set(wd.cx, 2.2, 0.93); g.add(lab);
          });
          // HC-SR04 tiap ruang (sisi atas dalam, menghadap ke bawah)
          [-HX, HX].forEach(function(cx){
            var hs = makeHCSR(); hs.position.set(cx, 2.62, 0.72); hs.rotation.x = 0.5; g.add(hs);
            box(0.1, 0.34, 0.1, mat(0x555b60,0.5,0.4), cx, 2.5, 0.86, g);
            var beam = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.15, 20, 1, true),
              new THREE.MeshBasicMaterial({ color:0x53b7e8, transparent:true, opacity:0.16, side:THREE.DoubleSide, depthWrite:false }));
            beam.position.set(cx, 1.95, 0.45); beam.rotation.x = Math.PI + 0.35; g.add(beam);
            var beamRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.015, 6, 24),
              new THREE.MeshBasicMaterial({ color:0x53b7e8, transparent:true, opacity:0.35 }));
            beamRing.position.set(cx, 1.48, 0.26); beamRing.rotation.x = Math.PI/2 - 0.35; g.add(beamRing);
          });
          return g;
        }

        var bin1G = makeBinSingle();
        bin1G.position.set(0, 0.18, 0);
        registerPart('bin1', bin1G, new THREE.Vector3(0, 0.35, 0));
        bin1G.visible = false; // desain 2 kotak aktif bawaan

        /* ---------- Pilih desain kotak (2 kotak / 1 kotak bersekat) ---------- */
        var design = 'dua';
        var btnDesign2 = document.getElementById('btnDesign2');
        var btnDesign1 = document.getElementById('btnDesign1');
        function setDesign(d){
          design = d;
          var dua = d==='dua';
          orgG.visible = dua; anorgG.visible = dua; hcsrG.visible = dua;
          bin1G.visible = !dua;
          if (typeof cableHcsr2G !== 'undefined' && cableHcsr2G) cableHcsr2G.visible = dua;
          if (typeof cableHcsr1G !== 'undefined' && cableHcsr1G) cableHcsr1G.visible = !dua;
          if (typeof moveBinLabels === 'function') moveBinLabels();
          if (btnDesign2) btnDesign2.setAttribute('aria-pressed', dua ? 'true' : 'false');
          if (btnDesign1) btnDesign1.setAttribute('aria-pressed', !dua ? 'true' : 'false');
        }
        if (btnDesign2) btnDesign2.addEventListener('click', function(){ setDesign('dua'); });
        if (btnDesign1) btnDesign1.addEventListener('click', function(){ setDesign('satu'); });

        /* ===== Rangka penyangga talang ===== */
        var frameG = new THREE.Group();
        var frameMat = mat(0x707880, 0.35, 0.8);
        [-0.95, 0.95].forEach(function(z){
          var post = box(0.12, 1.6, 0.12, frameMat, 0, 3.35, z, frameG);
          box(0.5, 0.1, 0.12, frameMat, 0, 2.6, z, frameG);
          // pelat kaki + baut jangkar ke alas
          box(0.34, 0.05, 0.3, frameMat, 0, 2.57, z, frameG);
          bolt(frameG, -0.1, 2.61, z, 0.035); bolt(frameG, 0.1, 2.61, z, 0.035);
          // blok bantalan (bearing) tempat poros talang duduk + bautnya
          box(0.26, 0.3, 0.2, mat(0x3c4147, 0.4, 0.7), 0, 4.12, z, frameG);
          var brg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 18), mat(0x22262b, 0.35, 0.8));
          brg.rotation.x = Math.PI/2; brg.position.set(0, 4.12, z); frameG.add(brg);
          bolt(frameG, -0.08, 4.24, z, 0.03, 'z'); bolt(frameG, 0.08, 4.24, z, 0.03, 'z');
          // penguat diagonal dari tiang ke palang bawah
          var brace = box(0.07, 0.85, 0.07, frameMat, 0.16, 2.95, z, frameG);
          brace.rotation.z = 0.5;
        });
        box(0.12, 0.12, 2.0, frameMat, 0, 4.12, 0, frameG);
        // palang penghubung bawah antar tiang + siku penguat atas
        box(0.1, 0.1, 1.9, frameMat, 0, 2.62, 0, frameG);
        [-0.95, 0.95].forEach(function(z){
          var gus = box(0.07, 0.5, 0.07, frameMat, 0.13, 3.9, z, frameG);
          gus.rotation.z = -0.6;
        });
        frameG.traverse(function(o){ o.userData.partId='talang'; });
        rig.add(frameG);

        /* ===== Talang V (grup putar) ===== */
        var talangPivot = new THREE.Group();
        talangPivot.position.set(0, 4.12, 0);
        var acrylic = new THREE.MeshPhysicalMaterial({ color:0x9fc6e8, roughness:0.15, metalness:0, transparent:true, opacity:0.55, side:THREE.DoubleSide });
        var plateGeo = new THREE.BoxGeometry(0.93, 0.05, 1.7);
        var plateL = new THREE.Mesh(plateGeo, acrylic);
        plateL.position.set(-0.31, 0.16, 0); plateL.rotation.z = -0.62;
        plateL.castShadow = true; talangPivot.add(plateL);
        var plateR = new THREE.Mesh(plateGeo, acrylic);
        plateR.position.set(0.31, 0.16, 0); plateR.rotation.z = 0.62;
        plateR.castShadow = true; talangPivot.add(plateR);
        // lis tepi aluminium di ujung luar tiap pelat + sekrup pelat
        var trimMat = mat(0x8f979e, 0.3, 0.85);
        [-1, 1].forEach(function(s){
          var trim = box(0.06, 0.09, 1.74, trimMat, s*0.71, 0.41, 0, talangPivot);
          trim.rotation.z = s * 0.62; // sejajar kemiringan pelatnya
          // 3 sekrup di sepanjang tiap pelat
          [-0.6, 0, 0.6].forEach(function(z){
            var sc = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10), darkBoltMat);
            sc.position.set(s*0.33, 0.2, z); sc.rotation.z = s<0 ? -0.62 : 0.62;
            talangPivot.add(sc);
          });
        });
        // tulang penguat di bawah lembah V
        var spine = box(0.08, 0.07, 1.7, mat(0x5b636b, 0.4, 0.7), 0, -0.1, 0, talangPivot);
        // garis ukur sudut di dinding samping (busur kecil penanda 45°/90°/135°)
        [-0.845, 0.845].forEach(function(z){
          [0.785, 0, -0.785].forEach(function(a){
            var tick = box(0.03, 0.1, 0.012, mat(0x2b2f2c, 0.6, 0), Math.sin(a)*0.37, Math.cos(a)*0.37 - 0.012, z, talangPivot);
            tick.rotation.z = -a;
          });
        });
        // dinding samping talang (pengaman depan-belakang), mengikuti profil V
        [-0.83, 0.83].forEach(function(z){
          var wallGeo = new THREE.BufferGeometry();
          var wv = new Float32Array([-0.75,0.43,z, 0.75,0.43,z, 0,-0.08,z]);
          wallGeo.setAttribute('position', new THREE.BufferAttribute(wv,3));
          wallGeo.setIndex([0,1,2]); wallGeo.computeVertexNormals();
          var wall = new THREE.Mesh(wallGeo, new THREE.MeshPhysicalMaterial({ color:0x9fc6e8, roughness:0.2, transparent:true, opacity:0.35, side:THREE.DoubleSide }));
          talangPivot.add(wall);
        });
        // poros
        var axle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.15, 16), mat(0x3c4147, 0.3, 0.9));
        axle.rotation.x = Math.PI/2; talangPivot.add(axle);
        // mur pengunci + ring di kedua ujung poros
        [-1.1, 1.1].forEach(function(z){
          var nut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 6), boltMat);
          nut.rotation.x = Math.PI/2; nut.position.z = z; talangPivot.add(nut);
          var washer = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16), mat(0x8f979e, 0.3, 0.85));
          washer.rotation.x = Math.PI/2; washer.position.z = z*0.94; talangPivot.add(washer);
        });
        // perpanjangan poros ke belakang + flensa kopling sisi talang (menyambung ke servo)
        var axleExt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 16), mat(0x3c4147, 0.3, 0.9));
        axleExt.rotation.x = Math.PI/2; axleExt.position.z = -1.2; talangPivot.add(axleExt);
        var flangeT = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 20), mat(0xe8641c, 0.5, 0.1));
        flangeT.rotation.x = Math.PI/2; flangeT.position.z = -1.32; flangeT.castShadow = true; talangPivot.add(flangeT);
        [-0.1, 0.1].forEach(function(x){
          [-0.1, 0.1].forEach(function(y){
            var fb = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.1, 8), boltMat);
            fb.rotation.x = Math.PI/2; fb.position.set(x*0.8, y*0.8, -1.32); talangPivot.add(fb);
          });
        });
        var talangG = new THREE.Group();
        talangG.add(talangPivot);
        registerPart('talang', talangG, new THREE.Vector3(0, 1.35, 0));
        var TALANG_DATAR = 0, TALANG_ORG = 0.62, TALANG_ANORG = -0.62;

        /* ===== Sensor kelembapan v1.2 (dibangun sekali, dipakai ulang tiap mekanisme) ===== */
        function buildLembap(){
          var g = new THREE.Group();
          box(0.34, 0.05, 0.95, mat(0x14532a, 0.45, 0.1), 0, 0, 0, g);
          // jalur elektroda kapasitif: garis-garis sisir emas di permukaan probe
          for (var ei=0; ei<7; ei++){
            box(0.26, 0.012, 0.035, mat(0xd8b93a, 0.35, 0.7), 0, 0.032, -0.38 + ei*0.1, g);
          }
          box(0.035, 0.012, 0.68, mat(0xd8b93a, 0.35, 0.7), -0.11, 0.032, -0.05, g);
          box(0.035, 0.012, 0.68, mat(0xd8b93a, 0.35, 0.7), 0.11, 0.032, -0.05, g);
          // garis batas celup + tulisan versi di PCB
          box(0.34, 0.012, 0.02, mat(0xffffff, 0.6, 0), 0, 0.032, 0.18, g);
          var lab = textPlate(['v1.2'], 0.26, 0.13, '#14532a', '#ffffff', null);
          lab.rotation.x = -Math.PI/2; lab.position.set(0, 0.033, 0.32); g.add(lab);
          box(0.34, 0.16, 0.3, mat(0x24282c, 0.5, 0.2), 0, 0.08, 0.62, g); // kepala konektor
          // IC + komponen kecil di kepala sensor
          box(0.12, 0.04, 0.12, mat(0x14161a, 0.45, 0.2), -0.06, 0.18, 0.58, g);
          box(0.06, 0.03, 0.09, mat(0xc9ced4, 0.3, 0.85), 0.08, 0.175, 0.66, g);
          box(0.045, 0.02, 0.045, mat(0xff3b30, 0.4, 0, { emissive:0xff3b30, emissiveIntensity:0.7 }), 0.09, 0.17, 0.52, g);
          // 3 pin konektor JST (VCC GND AOUT)
          [-0.08, 0, 0.08].forEach(function(x){
            box(0.03, 0.03, 0.12, boltMat, x, 0.1, 0.82, g);
          });
          g.traverse(function(o){ o.userData.partId='lembap'; });
          return g;
        }
        // sensor tiap mekanisme (untuk klik/select + sorot): talang di sini, sisanya di grupnya masing-masing
        var lembapBySorter = {};
        /* Sensor kelembapan di dasar talang V */
        var lembapG = buildLembap();
        lembapG.position.set(0.05, -0.1, 0);
        lembapG.rotation.z = 0.1;
        talangPivot.add(lembapG);
        lembapBySorter['talang'] = lembapG;
        // daftarkan manual untuk highlight/explode ringan (ikut talang, jadi offset kecil lokal tidak dipakai)
        partGroups['lembap'] = lembapG; partHome['lembap'] = lembapG.position.clone(); partOffset['lembap'] = new THREE.Vector3(0,0,0);

        /* ===== Servo MG90S — di ujung belakang poros talang, satu sumbu =====
           Urutan dari depan ke belakang: talang → poros → flensa talang →
           flensa servo (grup putar servoRotor) → poros keluaran → badan servo
           → braket → tiang rangka belakang. servoRotor berputar seirama talang. */
        var servoG = new THREE.Group();
        var servoRotor = new THREE.Group(); // bagian yang berputar bersama talang
        // --- skala sudut diam (45° / 90° / 135°) di belakang flensa ---
        var dial = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.03, 28),
          mat(0xf2ead8, 0.55, 0.05));
        dial.rotation.x = Math.PI/2; dial.position.z = 0.02; servoG.add(dial);
        [-0.785, 0, 0.785].forEach(function(a){
          var tick = box(0.04, 0.15, 0.02, mat(0x2b2f2c, 0.6, 0),
            Math.sin(a)*0.35, Math.cos(a)*0.35, 0.045, servoG);
          tick.rotation.z = -a;
        });
        var dialLab = textPlate(['45°  90°  135°'], 0.56, 0.13, '#f2ead8', '#2b2f2c', null);
        dialLab.position.set(0, -0.53, 0.03); dialLab.rotation.y = Math.PI; servoG.add(dialLab);
        // --- flensa servo + jarum penunjuk (berputar) ---
        var flangeS = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 20), mat(0xe8641c, 0.5, 0.1));
        flangeS.rotation.x = Math.PI/2; flangeS.castShadow = true; servoRotor.add(flangeS);
        var needle = box(0.055, 0.4, 0.03, mat(0xc22e2e, 0.5, 0.1), 0, 0.22, 0.02, servoRotor);
        needle.castShadow = true;
        var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), boltMat);
        hub.rotation.x = Math.PI/2; servoRotor.add(hub);
        servoRotor.position.z = 0.1;
        servoG.add(servoRotor);
        // --- poros keluaran bergigi dari flensa ke badan servo ---
        var outShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 12), boltMat);
        outShaft.rotation.x = Math.PI/2; outShaft.position.z = -0.08; servoG.add(outShaft);
        // --- badan servo: kotak hitam, muka depan (arah +Z lokal = ke talang) ---
        box(0.66, 0.56, 0.46, mat(0x22262b, 0.45, 0.2), 0, 0, -0.42, servoG);
        box(0.66, 0.04, 0.47, mat(0x14161a, 0.5, 0.2), 0, -0.2, -0.42, servoG); // garis tutup bawah
        box(0.5, 0.2, 0.03, mat(0x3a3f45, 0.4, 0.4), 0, 0.3, -0.42, servoG);   // tutup atas
        // kuping mounting kiri-kanan + bautnya ke braket
        [-0.44, 0.44].forEach(function(x){
          box(0.14, 0.1, 0.4, mat(0x22262b, 0.45, 0.2), x, 0.18, -0.42, servoG);
          bolt(servoG, x, 0.18, -0.19, 0.035, 'z');
        });
        // label MG90S di belakang badan (terbaca saat melihat dari belakang) + di sisi kanan
        var servoLab = textPlate(['MG90S','SERVO'], 0.5, 0.31, '#b3541e', '#ffffff', null);
        servoLab.position.set(0, 0, -0.755); servoLab.rotation.y = Math.PI; servoG.add(servoLab);
        var servoLab2 = textPlate(['MG90S'], 0.44, 0.18, '#b3541e', '#ffffff', null);
        servoLab2.position.set(0.335, 0, -0.42); servoLab2.rotation.y = Math.PI/2; servoG.add(servoLab2);
        // --- braket logam: pelat di belakang servo + lengan turun ke tiang rangka ---
        box(0.78, 0.68, 0.05, mat(0x555b60, 0.45, 0.6), 0, 0, -0.72, servoG);
        [[-0.32,0.26],[0.32,0.26],[-0.32,-0.26],[0.32,-0.26]].forEach(function(p){
          bolt(servoG, p[0], p[1], -0.76, 0.035, 'z');
        });
        // lengan penyangga horizontal dari bawah servo ke tiang rangka belakang (z dunia -0,95)
        box(0.16, 0.08, 1.0, mat(0x555b60, 0.45, 0.6), 0, -0.34, 0.12, servoG);
        box(0.3, 0.42, 0.06, mat(0x555b60, 0.45, 0.6), 0, -0.18, 0.6, servoG); // pelat sambung ke tiang
        bolt(servoG, -0.09, -0.1, 0.64, 0.032, 'z'); bolt(servoG, 0.09, -0.26, 0.64, 0.032, 'z');
        // grommet kabel di bawah badan servo
        var grom = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 10), mat(0x14161a, 0.6, 0));
        grom.position.set(0.15, -0.32, -0.42); servoG.add(grom);
        servoG.position.set(0, 4.12, -1.52);
        registerPart('servo', servoG, new THREE.Vector3(0, 0.35, -1.1));

        /* ===== 4 mekanisme pemilah lain (pilihan selain Talang V) =====
           Tiap mekanisme grupnya sendiri, duduk di area yang sama (y=4.12,
           di antara tiang rangka, lebar total ~1,5 supaya pas di atas kotak
           kecil 2,4). Hanya satu yang tampil, dipilih lewat setSorter(). */

        // servo mini untuk tiap mekanisme: badan kecil + rotor (cakram oranye
        // + jarum) yang berputar seirama bagian yang digerakkannya.
        // axis 'z' = poros mendatar (seperti servo talang), 'y' = poros tegak.
        function makeMiniServo(axis){
          var g = new THREE.Group();
          var rotor = new THREE.Group();
          box(0.42, 0.36, 0.3, mat(0x22262b, 0.45, 0.2), 0, 0, 0, g); // badan
          box(0.5, 0.1, 0.32, mat(0x22262b, 0.45, 0.2), 0, 0.14, 0, g); // kuping mounting
          var lab = textPlate(['MG90S'], 0.3, 0.12, '#b3541e', '#ffffff', null);
          var flange = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 18), mat(0xe8641c, 0.5, 0.1));
          flange.castShadow = true;
          if (axis==='y'){
            // poros tegak: cakram menghadap ke atas, jarum mendatar di atasnya
            lab.rotation.x = -Math.PI/2; lab.position.set(0, 0.2, 0); g.add(lab);
            flange.position.set(0, 0.21, 0);
            box(0.04, 0.02, 0.26, mat(0xc22e2e, 0.5, 0.1), 0, 0.245, 0.08, rotor);
          } else {
            // poros mendatar: cakram menghadap ke depan (+z), jarum tegak di mukanya
            lab.position.set(0, 0, 0.16); g.add(lab);
            flange.rotation.x = Math.PI/2; flange.position.set(0, 0, 0.18);
            box(0.04, 0.26, 0.02, mat(0xc22e2e, 0.5, 0.1), 0, 0.14, 0.21, rotor);
          }
          rotor.add(flange);
          g.add(rotor);
          return { group:g, rotor:rotor };
        }

        /* --- Papan Datar: pelat datar berporos di tengah (jungkat-jungkit) --- */
        var papanG = new THREE.Group();
        var papanPivot = new THREE.Group();
        papanPivot.position.set(0, 4.12, 0);
        var papanPlate = box(1.5, 0.05, 1.7, acrylic, 0, 0, 0, papanPivot); // pelat datar
        papanPlate.castShadow = true;
        // rel tepi depan-belakang supaya sampah tidak lari ke depan/belakang
        [-0.82, 0.82].forEach(function(z){
          box(1.5, 0.09, 0.05, trimMat, 0, 0.05, z, papanPivot);
        });
        // lis ujung kiri-kanan
        [-0.72, 0.72].forEach(function(x){
          box(0.06, 0.09, 1.74, trimMat, x, 0.05, 0, papanPivot);
        });
        // poros (masuk ke bantalan rangka, sama seperti talang)
        var papanAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.0, 14), mat(0x3c4147, 0.3, 0.9));
        papanAxle.rotation.x = Math.PI/2; papanPivot.add(papanAxle);
        // sensor kelembapan di permukaan papan
        var lembapPapan = buildLembap();
        lembapPapan.position.set(0, 0.06, 0);
        papanPivot.add(lembapPapan);
        lembapBySorter['papan'] = lembapPapan;
        papanG.add(papanPivot);
        // servo mini di belakang poros papan (seporos, seperti servo talang)
        var papanServo = makeMiniServo('z');
        papanServo.group.position.set(0, 4.12, -1.35);
        papanG.add(papanServo.group);
        var papanRotor = papanServo.rotor;
        var papanShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.35, 12), mat(0x3c4147, 0.3, 0.9));
        papanShaft.rotation.x = Math.PI/2; papanShaft.position.set(0, 4.12, -1.18); papanG.add(papanShaft);
        box(0.12, 0.08, 0.5, frameMat, 0, 3.9, -1.15, papanG); // braket servo ke tiang
        registerPart('papan', papanG, new THREE.Vector3(0, 1.35, 0));
        papanG.visible = false;

        /* --- Corong Putar: corong kerucut diam + moncong miring --- */
        var corongG = new THREE.Group();
        // corong kerucut (atas lebar 1,5, bawah sempit), dinding tembus pandang
        var funnel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 0.22, 0.9, 28, 1, true),
          new THREE.MeshPhysicalMaterial({ color:0x9fc6e8, roughness:0.15, metalness:0, transparent:true, opacity:0.5, side:THREE.DoubleSide })
        );
        funnel.position.set(0, 4.57, 0); // alas kerucut di y=4.12, bibir atas di 5.02
        funnel.castShadow = true;
        corongG.add(funnel);
        // bibir atas corong (cincin penguat)
        var funnelRim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 10, 32), mat(0x8f979e, 0.3, 0.85));
        funnelRim.rotation.x = Math.PI/2; funnelRim.position.set(0, 5.02, 0); corongG.add(funnelRim);
        // cincin penjepit leher + 2 lengan penahan ke tiang rangka
        var neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 24), mat(0x5b636b, 0.4, 0.7));
        neckRing.rotation.x = Math.PI/2; neckRing.position.set(0, 4.15, 0); corongG.add(neckRing);
        [-0.62, 0.62].forEach(function(z){
          box(0.08, 0.08, 0.65, frameMat, 0, 4.15, z, corongG);
        });
        // moncong (penyalur) di bawah corong, berporos di leher
        var spoutPivot = new THREE.Group();
        spoutPivot.position.set(0, 4.12, 0);
        var spout = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.15, 0.75, 20, 1, true),
          new THREE.MeshPhysicalMaterial({ color:0x9fc6e8, roughness:0.2, metalness:0, transparent:true, opacity:0.55, side:THREE.DoubleSide })
        );
        spout.position.set(0, -0.38, 0); spout.castShadow = true; spoutPivot.add(spout);
        // cincin di ujung moncong
        var spoutRim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 20), mat(0x8f979e, 0.3, 0.85));
        spoutRim.rotation.x = Math.PI/2; spoutRim.position.set(0, -0.75, 0); spoutPivot.add(spoutRim);
        // poros moncong (mendatar, seporos servo mini)
        var spoutAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 12), mat(0x3c4147, 0.3, 0.9));
        spoutAxle.rotation.x = Math.PI/2; spoutPivot.add(spoutAxle);
        corongG.add(spoutPivot);
        // servo mini di belakang poros moncong
        var corongServo = makeMiniServo('z');
        corongServo.group.position.set(0, 4.12, -1.3);
        corongG.add(corongServo.group);
        var spoutRotor = corongServo.rotor;
        var spoutShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.4, 12), mat(0x3c4147, 0.3, 0.9));
        spoutShaft.rotation.x = Math.PI/2; spoutShaft.position.set(0, 4.12, -1.12); corongG.add(spoutShaft);
        box(0.12, 0.08, 0.5, frameMat, 0, 3.9, -1.12, corongG); // braket servo ke tiang
        // sensor kelembapan di dinding dalam corong (miring mengikuti dinding)
        var lembapCorong = buildLembap();
        lembapCorong.position.set(0.42, 4.55, 0);
        lembapCorong.rotation.z = -1.0;
        corongG.add(lembapCorong);
        lembapBySorter['corong'] = lembapCorong;
        registerPart('corong', corongG, new THREE.Vector3(0, 1.35, 0));
        corongG.visible = false;

        /* --- Lengan Pendorong: platform tetap + bilah penyapu (wiper) --- */
        var pendorongG = new THREE.Group();
        // platform datar tetap (tidak miring)
        var platDorong = box(1.5, 0.06, 1.7, mat(0x8a94a0, 0.4, 0.6), 0, 4.12, 0, pendorongG);
        platDorong.castShadow = true;
        // rel tepi depan-belakang
        [-0.82, 0.82].forEach(function(z){
          box(1.5, 0.09, 0.05, trimMat, 0, 4.18, z, pendorongG);
        });
        // braket penahan platform ke tiang rangka (depan-belakang)
        [-0.9, 0.9].forEach(function(z){
          box(0.5, 0.08, 0.14, frameMat, 0, 4.05, z, pendorongG);
        });
        // servo mini di bawah tengah platform (poros tegak) + pelat dudukan
        box(0.5, 0.05, 0.5, frameMat, 0, 4.05, 0, pendorongG);
        var dorongServo = makeMiniServo('y');
        dorongServo.group.position.set(0, 3.82, 0);
        pendorongG.add(dorongServo.group);
        var wiperRotor = dorongServo.rotor;
        // poros tegak dari servo ke bilah (menembus platform)
        var wiperShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 12), mat(0x3c4147, 0.3, 0.9));
        wiperShaft.position.set(0, 4.05, 0); pendorongG.add(wiperShaft);
        // bilah penyapu: pelat tegak di atas platform, berporos di tengah;
        // bawahnya 0,09 di atas platform supaya lewat di atas sensor
        var wiperPivot = new THREE.Group();
        wiperPivot.position.set(0, 4.15, 0);
        var blade = box(0.05, 0.42, 1.5, mat(0x2e7d4f, 0.5, 0.1), 0, 0.3, 0, wiperPivot);
        blade.castShadow = true;
        pendorongG.add(wiperPivot);
        // sensor kelembapan di permukaan platform
        var lembapDorong = buildLembap();
        lembapDorong.position.set(0, 4.18, 0);
        pendorongG.add(lembapDorong);
        lembapBySorter['pendorong'] = lembapDorong;
        registerPart('pendorong', pendorongG, new THREE.Vector3(0, 1.35, 0));
        pendorongG.visible = false;

        /* --- Pintu Ayun Ganda: dua pintu jebakan berengsel di tepi luar --- */
        var pintuG = new THREE.Group();
        // rangka persegi penahan pintu (bingkai)
        [-0.78, 0.78].forEach(function(x){
          box(0.06, 0.08, 1.74, frameMat, x, 4.12, 0, pintuG);
        });
        [-0.86, 0.86].forEach(function(z){
          box(1.62, 0.08, 0.06, frameMat, 0, 4.12, z, pintuG);
        });
        // braket rangka ke tiang
        [-0.9, 0.9].forEach(function(z){
          box(0.5, 0.08, 0.14, frameMat, 0, 4.05, z, pintuG);
        });
        // pintu kiri (engsel di tepi luar x=-0.75), pintu kanan (engsel x=+0.75)
        var doorLPivot = new THREE.Group();
        doorLPivot.position.set(-0.75, 4.12, 0);
        var doorL = box(0.72, 0.05, 1.7, acrylic, 0.36, 0, 0, doorLPivot);
        doorL.castShadow = true;
        [-0.82, 0.82].forEach(function(z){
          box(0.72, 0.07, 0.05, trimMat, 0.36, 0.04, z, doorLPivot);
        });
        pintuG.add(doorLPivot);
        var doorRPivot = new THREE.Group();
        doorRPivot.position.set(0.75, 4.12, 0);
        var doorR = box(0.72, 0.05, 1.7, acrylic, -0.36, 0, 0, doorRPivot);
        doorR.castShadow = true;
        [-0.82, 0.82].forEach(function(z){
          box(0.72, 0.07, 0.05, trimMat, -0.36, 0.04, z, doorRPivot);
        });
        pintuG.add(doorRPivot);
        // engsel tiap pintu (silinder di tepi luar, sepanjang pintu)
        [-0.75, 0.75].forEach(function(x){
          var hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 12), mat(0x3c4147, 0.3, 0.9));
          hinge.rotation.x = Math.PI/2; hinge.position.set(x, 4.12, 0); pintuG.add(hinge);
        });
        // servo mini tiap pintu (seporos engsel, di belakang, nempel rel belakang)
        var doorLServo = makeMiniServo('z');
        doorLServo.group.position.set(-0.75, 4.12, -1.05);
        pintuG.add(doorLServo.group);
        var doorLRotor = doorLServo.rotor;
        var doorRServo = makeMiniServo('z');
        doorRServo.group.position.set(0.75, 4.12, -1.05);
        pintuG.add(doorRServo.group);
        var doorRRotor = doorRServo.rotor;
        // poros penghubung servo -> engsel
        [-0.75, 0.75].forEach(function(x){
          var ds = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.25, 10), mat(0x3c4147, 0.3, 0.9));
          ds.rotation.x = Math.PI/2; ds.position.set(x, 4.12, -0.95); pintuG.add(ds);
        });
        // sensor kelembapan di pintu kiri (ikut berayun saat pintu kiri membuka)
        var lembapPintu = buildLembap();
        lembapPintu.position.set(0.36, 0.06, 0);
        doorLPivot.add(lembapPintu);
        lembapBySorter['pintu'] = lembapPintu;
        registerPart('pintu', pintuG, new THREE.Vector3(0, 1.35, 0));
        pintuG.visible = false;

        /* Peta mekanisme + tinggi diam sampah tiap mekanisme (pusat sampah di atas permukaan) */
        var sorters = { talang: talangG, papan: papanG, corong: corongG, pendorong: pendorongG, pintu: pintuG };
        var SORTER_REST_Y = { talang: 4.22, papan: 4.44, corong: 4.55, pendorong: 4.44, pintu: 4.44 };
        var sorter = 'talang'; // mekanisme aktif bawaan

        /* ===== Arduino Uno ===== */
        var ardG = new THREE.Group();
        box(1.5, 0.07, 1.05, mat(0x0f6f8f, 0.45, 0.1), 0, 0.04, 0, ardG);
        // lubang mounting 4 sudut
        [[-0.68,-0.44],[0.68,-0.44],[-0.68,0.44],[0.68,0.44]].forEach(function(p){
          var mh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 12), mat(0x0a4d63, 0.5, 0));
          mh.position.set(p[0], 0.04, p[1]); ardG.add(mh);
        });
        box(0.34, 0.24, 0.3, mat(0xc9ced4, 0.3, 0.85), -0.5, 0.19, -0.3, ardG); // USB
        box(0.26, 0.1, 0.2, mat(0x14161a, 0.5, 0.2), -0.5, 0.12, -0.3, ardG);   // mulut USB bawah
        box(0.24, 0.2, 0.24, mat(0x14161a, 0.5, 0.2), -0.55, 0.17, 0.32, ardG); // jack daya
        var jackHole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12), mat(0x000000, 0.6, 0));
        jackHole.rotation.z = Math.PI/2; jackHole.position.set(-0.68, 0.17, 0.32); ardG.add(jackHole);
        box(1.25, 0.12, 0.14, mat(0x14161a, 0.5, 0.2), 0.05, 0.13, -0.42, ardG); // header pin
        box(1.25, 0.12, 0.14, mat(0x14161a, 0.5, 0.2), 0.05, 0.13, 0.42, ardG);
        // pin-pin header individual (lubang soket berjajar)
        for (var pi=0; pi<12; pi++){
          box(0.055, 0.03, 0.055, mat(0xd8b93a, 0.35, 0.7), -0.5 + pi*0.1, 0.2, -0.42, ardG);
          if (pi < 10) box(0.055, 0.03, 0.055, mat(0xd8b93a, 0.35, 0.7), -0.45 + pi*0.1, 0.2, 0.42, ardG);
        }
        var chip = box(0.5, 0.08, 0.22, mat(0x1c1f24, 0.45, 0.2), 0.18, 0.11, 0.05, ardG);
        // titik penanda pin 1 chip + kaki-kaki chip
        var dot1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10), mat(0xe8e8e8, 0.5, 0));
        dot1.position.set(-0.02, 0.16, 0.0); ardG.add(dot1);
        for (var ci=0; ci<7; ci++){
          box(0.04, 0.02, 0.03, boltMat, -0.05 + ci*0.075, 0.09, -0.14, ardG);
          box(0.04, 0.02, 0.03, boltMat, -0.05 + ci*0.075, 0.09, 0.24, ardG);
        }
        // kapasitor elektrolit ×2 + kristal + regulator
        [[-0.28,0.3],[0.62,-0.28]].forEach(function(p){
          var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 14), mat(0x24304a, 0.45, 0.2));
          cap.position.set(p[0], 0.15, p[1]); cap.castShadow = true; ardG.add(cap);
          var capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 14), mat(0xc9ced4, 0.3, 0.85));
          capTop.position.set(p[0], 0.235, p[1]); ardG.add(capTop);
        });
        box(0.16, 0.05, 0.1, mat(0xc9ced4, 0.3, 0.85), 0.5, 0.1, 0.18, ardG);  // kristal 16 MHz
        box(0.14, 0.14, 0.12, mat(0x1c1f24, 0.45, 0.2), -0.3, 0.14, -0.05, ardG); // regulator
        // tombol reset + LED ON/TX/RX/L
        box(0.11, 0.06, 0.11, mat(0x8a2f2a, 0.5, 0.1), 0.62, 0.1, -0.38, ardG);
        var ledOn = box(0.05, 0.025, 0.03, mat(0x37d67a, 0.4, 0, { emissive:0x37d67a, emissiveIntensity:0.8 }), 0.35, 0.09, -0.3, ardG);
        box(0.05, 0.025, 0.03, mat(0xe8b400, 0.4, 0, { emissive:0xe8b400, emissiveIntensity:0.35 }), 0.44, 0.09, -0.3, ardG);
        box(0.05, 0.025, 0.03, mat(0xe8b400, 0.4, 0, { emissive:0xe8b400, emissiveIntensity:0.35 }), 0.53, 0.09, -0.3, ardG);
        box(0.05, 0.025, 0.03, mat(0xff7a1a, 0.4, 0, { emissive:0xff7a1a, emissiveIntensity:0.5 }), 0.62, 0.09, -0.3, ardG);
        var unoTex = labelTexture(['UNO'], '#0f6f8f', '#ffffff', null);
        var unoLab = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshStandardMaterial({ map:unoTex, roughness:0.6, transparent:true }));
        unoLab.rotation.x = -Math.PI/2; unoLab.position.set(0.42, 0.085, 0.18); ardG.add(unoLab);
        ardG.position.set(2.15, 0.18, 1.28); ardG.rotation.y = -0.5;
        registerPart('arduino', ardG, new THREE.Vector3(0.7, 0.85, 0.7));

        /* ===== LCD 16x2 ===== */
        var lcdCanvas = document.createElement('canvas'); lcdCanvas.width=512; lcdCanvas.height=160;
        var lcdTex = new THREE.CanvasTexture(lcdCanvas);
        if (THREE.SRGBColorSpace) lcdTex.colorSpace = THREE.SRGBColorSpace;
        function drawLCD(l1, l2){
          var g = lcdCanvas.getContext('2d');
          g.fillStyle = '#79c7d4'; g.fillRect(0,0,512,160);
          g.fillStyle = '#0d2f38'; g.font='700 44px "Courier New", monospace'; g.textAlign='left';
          g.fillText(l1, 18, 62); g.fillText(l2, 18, 128);
          lcdTex.needsUpdate = true;
        }
        drawLCD('Eco Bin siap!', '');
        var lcdG = new THREE.Group();
        box(1.35, 0.85, 0.1, mat(0x1c1f24, 0.45, 0.2), 0, 0.45, 0, lcdG);
        // PCB hijau di sekeliling layar + bezel logam
        box(1.5, 0.95, 0.04, mat(0x1d7a3a, 0.5, 0.1), 0, 0.45, -0.03, lcdG);
        box(1.24, 0.5, 0.03, mat(0x9aa1a9, 0.35, 0.8), 0, 0.52, 0.045, lcdG);
        var screen = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.36), new THREE.MeshBasicMaterial({ map:lcdTex }));
        screen.position.set(0, 0.52, 0.062); lcdG.add(screen);
        // sekrup 4 sudut PCB
        [[-0.7,0.87],[0.7,0.87],[-0.7,0.03],[0.7,0.03]].forEach(function(p){
          screwHead(lcdG, p[0], p[1], 0.0, 0.03);
        });
        // modul I2C di belakang: PCB kecil + chip + potensiometer kontras + 4 pin
        box(0.7, 0.45, 0.04, mat(0x1450a0, 0.5, 0.1), 0, 0.45, -0.09, lcdG);
        box(0.2, 0.14, 0.03, mat(0x14161a, 0.45, 0.2), -0.12, 0.5, -0.12, lcdG);
        var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), mat(0x2266cc, 0.45, 0.2));
        pot.rotation.x = Math.PI/2; pot.position.set(0.18, 0.38, -0.12); lcdG.add(pot);
        [-0.12, -0.04, 0.04, 0.12].forEach(function(x){
          box(0.025, 0.12, 0.025, boltMat, x, 0.78, -0.1, lcdG);
        });
        // tiang penyangga + pelat kaki berbaur
        box(0.1, 0.5, 0.1, mat(0x555b60, 0.5, 0.4), 0, -0.05, -0.05, lcdG);
        box(0.5, 0.05, 0.34, mat(0x555b60, 0.5, 0.4), 0, -0.3, -0.05, lcdG);
        bolt(lcdG, -0.18, -0.26, -0.05, 0.032); bolt(lcdG, 0.18, -0.26, -0.05, 0.032);
        lcdG.position.set(0, 0.42, 1.95); lcdG.rotation.x = -0.12;
        registerPart('lcd', lcdG, new THREE.Vector3(0, 0.7, 1.0));

        /* ===== Baterai + holder ===== */
        var powG = new THREE.Group();
        box(1.05, 0.32, 0.5, mat(0x24282c, 0.55, 0.1), 0, 0.16, 0, powG);
        // dinding pemisah antar sel + rel kontak kuningan di ujung holder
        box(0.9, 0.2, 0.04, mat(0x17191c, 0.6, 0), 0, 0.2, 0, powG);
        [-0.5, 0.5].forEach(function(x){
          box(0.03, 0.14, 0.4, mat(0xd8b93a, 0.3, 0.8), x, 0.22, 0, powG);
        });
        [-0.24, 0.24].forEach(function(x){
          var cell = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.78, 18), mat(0x2e7d4f, 0.4, 0.3));
          cell.rotation.z = Math.PI/2; cell.position.set(0, 0.42, x*0.8);
          cell.castShadow = true; powG.add(cell);
          // label sel + cincin isolator + terminal positif menonjol
          var wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.4, 18), mat(0x256b41, 0.45, 0.2));
          wrap.rotation.z = Math.PI/2; wrap.position.set(-0.05, 0.42, x*0.8); powG.add(wrap);
          var cellLab = textPlate(['18650'], 0.3, 0.12, '#256b41', '#ffffff', null);
          cellLab.position.set(-0.05, 0.555, x*0.8); cellLab.rotation.x = -0.5; powG.add(cellLab);
          var term = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), boltMat);
          term.rotation.z = Math.PI/2; term.position.set(0.4, 0.42, x*0.8); powG.add(term);
          var ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 8, 18), mat(0xe8e4da, 0.6, 0));
          ring.rotation.y = Math.PI/2; ring.position.set(0.34, 0.42, x*0.8); powG.add(ring);
        });
        box(0.16, 0.12, 0.2, mat(0xc22e2e, 0.5, 0.1), 0.62, 0.2, 0, powG); // saklar
        box(0.05, 0.05, 0.1, mat(0xffffff, 0.5, 0), 0.62, 0.28, 0, powG);    // tuas saklar
        // kabel keluaran merah-hitam dari holder
        powG.add(tube([[0.55,0.15,0.12],[0.85,0.1,0.3],[1.1,0.25,0.15]], 0xc22e2e, 0.022));
        powG.add(tube([[0.55,0.15,-0.12],[0.85,0.08,-0.28],[1.08,0.2,-0.1]], 0x1c1f24, 0.022));
        powG.position.set(-2.3, 0.18, 1.3); powG.rotation.y = 0.45;
        registerPart('power', powG, new THREE.Vector3(-0.8, 0.8, 0.7));

        /* ===== Breadboard ===== */
        var breadG = new THREE.Group();
        var bbCanvas = document.createElement('canvas'); bbCanvas.width=256; bbCanvas.height=128;
        (function(){ var g=bbCanvas.getContext('2d'); g.fillStyle='#f2f2ee'; g.fillRect(0,0,256,128);
          g.fillStyle='#c9c9c2'; for(var i=0;i<24;i++) for(var j=0;j<10;j++){ g.beginPath(); g.arc(12+i*10, 12+j*11, 2.2, 0, 7); g.fill(); } })();
        var bbTex = new THREE.CanvasTexture(bbCanvas);
        var bb = box(1.35, 0.14, 0.7, mat(0xffffff, 0.6, 0), 0, 0.07, 0, breadG);
        bb.material = new THREE.MeshStandardMaterial({ map:bbTex, roughness:0.6 });
        // garis rel daya merah (+) dan biru (−) di tepi breadboard
        box(1.3, 0.012, 0.03, mat(0xc22e2e, 0.6, 0), 0, 0.145, -0.29, breadG);
        box(1.3, 0.012, 0.03, mat(0x2266cc, 0.6, 0), 0, 0.145, 0.29, breadG);
        // kaki-kaki jumper yang tertancap + jembatan kabel kecil
        [[-0.45,0xc22e2e],[-0.2,0x1c1f24],[0.05,0xe8b400],[0.3,0x2266cc],[0.5,0x2e9e5b]].forEach(function(p){
          box(0.03, 0.1, 0.03, mat(p[1], 0.55, 0), p[0], 0.18, -0.12, breadG);
          box(0.03, 0.1, 0.03, mat(p[1], 0.55, 0), p[0], 0.18, 0.12, breadG);
          var arc = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 6, 12, Math.PI), mat(p[1], 0.55, 0));
          arc.position.set(p[0], 0.22, 0); arc.rotation.y = Math.PI/2; breadG.add(arc);
        });
        // resistor tertancap: badan krem + gelang warna
        var resBody = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10), mat(0xd9c9a3, 0.6, 0));
        resBody.rotation.z = Math.PI/2; resBody.position.set(-0.05, 0.24, -0.02); breadG.add(resBody);
        [-0.1, -0.03, 0.04].forEach(function(dx, i){
          var band = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.02, 10), mat([0xc22e2e,0x7a4a21,0xd8b93a][i], 0.55, 0));
          band.rotation.z = Math.PI/2; band.position.set(-0.05 + dx, 0.24, -0.02); breadG.add(band);
        });
        box(0.015, 0.12, 0.015, boltMat, -0.19, 0.18, -0.02, breadG);
        box(0.015, 0.12, 0.015, boltMat, 0.09, 0.18, -0.02, breadG);
        breadG.position.set(0.75, 0.18, 1.45); breadG.rotation.y = 0.18;
        registerPart('bread', breadG, new THREE.Vector3(0.25, 0.85, 0.8));

        /* ===== Kabel-kabel ===== */
        var cableG = new THREE.Group();
        cableG.add(tube([[0.15,3.78,-1.9],[0.9,2.6,-1.2],[1.6,0.7,0.9],[2.0,0.45,1.15]], 0xc22e2e));       // servo -> arduino
        cableG.add(tube([[0.1,4.25,0.2],[0.7,3.4,0.9],[0.8,1.2,1.3],[0.85,0.35,1.4]], 0xe8b400));        // sensor lembap -> breadboard
        var cableHcsr2G = new THREE.Group(); // kabel HC-SR04 desain 2 kotak (sensor di ±1.62)
        cableHcsr2G.add(tube([[-1.62,2.7,0.8],[-1.2,1.6,1.2],[-0.2,0.6,1.6],[0.6,0.4,1.5]], 0x2266cc));      // HC-SR04 org
        cableHcsr2G.add(tube([[1.62,2.7,0.8],[1.3,1.7,1.25],[1.9,0.6,1.35],[2.05,0.45,1.3]], 0x2266cc));      // HC-SR04 anorg
        cableG.add(cableHcsr2G);
        var cableHcsr1G = new THREE.Group(); // kabel HC-SR04 desain 1 kotak (sensor di ±0.6)
        cableHcsr1G.add(tube([[-0.6,2.7,0.8],[-0.5,1.6,1.2],[-0.2,0.6,1.6],[0.6,0.4,1.5]], 0x2266cc));      // HC-SR04 org
        cableHcsr1G.add(tube([[0.6,2.7,0.8],[0.7,1.7,1.25],[1.9,0.6,1.35],[2.05,0.45,1.3]], 0x2266cc));      // HC-SR04 anorg
        cableHcsr1G.visible = false;
        cableG.add(cableHcsr1G);
        cableG.add(tube([[0,0.9,1.9],[0.4,0.5,1.6],[1.2,0.4,1.45],[1.9,0.4,1.3]], 0x2b2f2c));            // LCD -> arduino
        cableG.add(tube([[-1.8,0.45,1.3],[-0.9,0.3,1.5],[0.4,0.3,1.5],[1.5,0.35,1.4]], 0xc22e2e));       // daya
        // trio kabel servo: oranye (sinyal pin 6), merah (5V), coklat (GND) — berdampingan
        cableG.add(tube([[0.2,3.8,-1.92],[0.95,2.65,-1.25],[1.55,0.75,0.85],[1.95,0.5,1.1]], 0xe8641c, 0.02));
        cableG.add(tube([[0.08,3.76,-1.96],[0.8,2.55,-1.35],[1.45,0.65,0.8],[1.85,0.42,1.05]], 0x7a4a21, 0.02));
        // trio kabel sensor kelembapan: merah VCC, hitam GND, kuning AOUT→A0
        cableG.add(tube([[0.16,4.3,0.25],[0.75,3.45,0.95],[0.9,1.25,1.35],[0.95,0.38,1.45]], 0xc22e2e, 0.018));
        cableG.add(tube([[0.0,4.28,0.3],[0.6,3.35,1.0],[0.7,1.15,1.4],[0.75,0.33,1.5]], 0x1c1f24, 0.018));
        // bundel 4 kabel HC-SR04 anorganik (merah, oranye trig, hijau echo, hitam)
        cableHcsr2G.add(tube([[1.56,2.72,0.85],[1.25,1.75,1.3],[1.85,0.65,1.4],[2.0,0.5,1.35]], 0xe8641c, 0.016));
        cableHcsr2G.add(tube([[1.68,2.72,0.85],[1.35,1.8,1.32],[1.95,0.7,1.42],[2.1,0.52,1.36]], 0x2e9e5b, 0.016));
        cableHcsr1G.add(tube([[1.09,2.72,0.85],[1.0,1.75,1.3],[1.85,0.65,1.4],[2.0,0.5,1.35]], 0xe8641c, 0.016));
        cableHcsr1G.add(tube([[1.21,2.72,0.85],[1.1,1.8,1.32],[1.95,0.7,1.42],[2.1,0.52,1.36]], 0x2e9e5b, 0.016));
        // bundel LCD I2C: SDA putih, SCL abu, VCC merah, GND hitam
        cableG.add(tube([[0.06,0.95,1.92],[0.45,0.55,1.62],[1.25,0.45,1.48],[1.95,0.45,1.32]], 0xf2f2ee, 0.016));
        cableG.add(tube([[-0.06,0.92,1.95],[0.35,0.5,1.65],[1.15,0.38,1.5],[1.85,0.38,1.34]], 0x8f979e, 0.016));
        // pengikat kabel (cable tie) di beberapa titik bundel
        [[0.8,1.15,1.42],[1.3,1.72,1.28],[-1.2,1.6,1.22]].forEach(function(p){
          var tie = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 14), mat(0xe8e4da, 0.7, 0));
          tie.position.set(p[0], p[1], p[2]); tie.rotation.set(0.6, 0.4, 0.2);
          cableG.add(tie);
        });
        cableG.traverse(function(o){ o.userData.partId='bread'; });
        rig.add(cableG);

        /* ===== Label nama bagian (sprite selalu menghadap kamera) ===== */
        var labelGroup = new THREE.Group();
        function makeLabel(text, accent){
          var c = document.createElement('canvas'); c.width = 512; c.height = 112;
          var g2 = c.getContext('2d');
          g2.fillStyle = 'rgba(18,24,20,0.88)';
          g2.beginPath();
          if (g2.roundRect) g2.roundRect(6, 14, 500, 84, 20); else g2.rect(6, 14, 500, 84);
          g2.fill();
          g2.fillStyle = accent; g2.beginPath(); g2.arc(48, 56, 17, 0, 7); g2.fill();
          g2.fillStyle = '#ffffff'; g2.font = '700 40px Arial, sans-serif';
          g2.textAlign = 'left'; g2.textBaseline = 'middle';
          g2.fillText(text, 82, 58);
          var tex = new THREE.CanvasTexture(c);
          if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:tex, transparent:true, depthTest:false }));
          sp.scale.set(1.9, 0.42, 1);
          sp.renderOrder = 20;
          return sp;
        }
        function addLabel(text, accent, labelPos, targetPos){
          var sp = makeLabel(text, accent);
          sp.position.set(labelPos[0], labelPos[1], labelPos[2]);
          labelGroup.add(sp);
          var lg = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(labelPos[0], labelPos[1]-0.2, labelPos[2]),
            new THREE.Vector3(targetPos[0], targetPos[1], targetPos[2])
          ]);
          var line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color:0x22281f, transparent:true, opacity:0.55 }));
          labelGroup.add(line);
          return { sp:sp, line:line };
        }
        /* label nama mekanisme: satu per mekanisme, hanya yang aktif yang tampil */
        var lblSorter = {
          talang: addLabel('TALANG V', '#53b7e8', [0, 5.75, 0.3], [0, 4.55, 0]),
          papan: addLabel('PAPAN DATAR', '#53b7e8', [0, 5.75, 0.3], [0, 4.55, 0]),
          corong: addLabel('CORONG PUTAR', '#53b7e8', [0, 5.75, 0.3], [0, 4.55, 0]),
          pendorong: addLabel('LENGAN PENDORONG', '#53b7e8', [0, 5.75, 0.3], [0, 4.55, 0]),
          pintu: addLabel('PINTU AYUN', '#53b7e8', [0, 5.75, 0.3], [0, 4.55, 0])
        };
        var lblLembap = addLabel('Sensor Lembap v1.2', '#37d67a', [2.35, 5.15, 0.7], [0.1, 4.15, 0]);
        var lblServo = addLabel('SERVO MG90S', '#e8641c', [-1.15, 5.35, -2.3], [0, 4.12, -1.55]);
        /* target label sensor tiap mekanisme (sensornya pindah tempat) */
        var SORTER_SENSOR_TARGET = {
          talang: [0.1, 4.15, 0], papan: [0, 4.2, 0], corong: [0.42, 4.55, 0],
          pendorong: [0, 4.2, 0], pintu: [-0.39, 4.18, 0]
        };
        function moveSorterLabels(){
          for (var k in lblSorter){
            var on = k===sorter;
            lblSorter[k].sp.visible = on;
            lblSorter[k].line.visible = on;
          }
          lblServo.sp.visible = sorter==='talang';
          lblServo.line.visible = sorter==='talang';
          var tp = SORTER_SENSOR_TARGET[sorter] || SORTER_SENSOR_TARGET.talang;
          var pa = lblLembap.line.geometry.attributes.position;
          pa.setXYZ(1, tp[0], tp[1], tp[2]);
          pa.needsUpdate = true;
        }
        moveSorterLabels();
        var lblOrg = addLabel('ORGANIK', '#2e9e5b', [-1.62, 3.75, 0.9], [-1.62, 2.7, 0.3]);
        var lblAnorg = addLabel('ANORGANIK', '#d9a514', [1.72, 3.75, 0.9], [1.62, 2.7, 0.3]);
        var lblHcsr = addLabel('HC-SR04 Sensor Penuh', '#53b7e8', [2.5, 3.35, 1.0], [1.62, 2.62, 0.72]);
        /* label ORGANIK/ANORGANIK/HC-SR04 ikut desain: di 1 kotak (kecil) menunjuk ke ±0.6, di 2 kotak ke ±1.62 */
        function moveBinLabels(){
          var satu = design==='satu';
          var items = [
            [lblOrg, satu?[-0.7, 3.75, 0.9]:[-1.62, 3.75, 0.9], satu?[-0.6, 2.7, 0.3]:[-1.62, 2.7, 0.3]],
            [lblAnorg, satu?[0.7, 3.75, 0.9]:[1.72, 3.75, 0.9], satu?[0.6, 2.7, 0.3]:[1.62, 2.7, 0.3]],
            [lblHcsr, satu?[2.2, 3.2, 1.0]:[2.5, 3.35, 1.0], satu?[0.6, 2.62, 0.72]:[1.62, 2.62, 0.72]]
          ];
          items.forEach(function(it){
            var sp = it[0].sp, line = it[0].line, lp = it[1], tp = it[2];
            sp.position.set(lp[0], lp[1], lp[2]);
            var pa = line.geometry.attributes.position;
            pa.setXYZ(0, lp[0], lp[1]-0.2, lp[2]);
            pa.setXYZ(1, tp[0], tp[1], tp[2]);
            pa.needsUpdate = true;
          });
        }
        addLabel('ARDUINO UNO', '#0f6f8f', [2.9, 1.35, 1.9], [2.15, 0.45, 1.28]);
        addLabel('LCD 16x2', '#79c7d4', [-1.35, 1.6, 2.5], [0, 0.95, 1.95]);

        /* ---------- Pilih mekanisme pemilah ---------- */
        var btnSorterTalang = document.getElementById('btnSorterTalang');
        var btnSorterPapan = document.getElementById('btnSorterPapan');
        var btnSorterCorong = document.getElementById('btnSorterCorong');
        var btnSorterPendorong = document.getElementById('btnSorterPendorong');
        var btnSorterPintu = document.getElementById('btnSorterPintu');
        var sorterBtns = { talang: btnSorterTalang, papan: btnSorterPapan, corong: btnSorterCorong, pendorong: btnSorterPendorong, pintu: btnSorterPintu };
        /* langkah cara kerja per mekanisme (ditulis ke daftar di halaman) */
        var flowList = document.getElementById('flowList');
        var FLOW_STEPS = {
          talang: [
            'Sampah dijatuhkan ke <b>talang V</b> dan menyentuh <b>sensor kelembapan v1.2</b> yang terpasang di dasar talang.',
            'Arduino membaca nilai analog sensor: <b class="org">basah (nilai &lt; 600) → organik</b>, <b class="anorg">kering → anorganik</b>.',
            '<b>Servo MG90S</b> memiringkan talang — 45° ke ruang organik, 135° ke ruang anorganik — dan sampah meluncur masuk (ke kotaknya masing-masing, atau ke ruang kiri/kanan kalau pakai desain 1 kotak bersekat).',
            'Talang kembali datar (90°). <b>HC-SR04</b> di tiap kotak/ruang menjaga kapasitas: jarak sampah ≤ 5 cm berarti PENUH, ditampilkan di LCD.'
          ],
          papan: [
            'Sampah dijatuhkan ke <b>papan datar</b> dan menyentuh <b>sensor kelembapan v1.2</b> di permukaan papan.',
            'Arduino membaca nilai analog sensor: <b class="org">basah (nilai &lt; 600) → organik</b>, <b class="anorg">kering → anorganik</b>.',
            '<b>Servo MG90S</b> memiringkan papan seperti jungkat-jungkit — 45° ke ruang organik, 135° ke ruang anorganik — dan sampah meluncur turun ke kotak (pelat datar, jadi sampah bisa lari ke samping).',
            'Papan kembali datar (90°). <b>HC-SR04</b> di tiap kotak/ruang menjaga kapasitas: jarak sampah ≤ 5 cm berarti PENUH, ditampilkan di LCD.'
          ],
          corong: [
            'Sampah dijatuhkan ke <b>corong kerucut</b> dan menyentuh <b>sensor kelembapan v1.2</b> di dinding dalam corong.',
            'Arduino membaca nilai analog sensor: <b class="org">basah (nilai &lt; 600) → organik</b>, <b class="anorg">kering → anorganik</b>.',
            '<b>Servo MG90S</b> memiringkan <b>moncong</b> di bawah corong ke kiri/kanan — moncong mengarah ke ruang organik atau anorganik — dan sampah keluar lewat moncong ke kotak.',
            'Moncong kembali tegak. <b>HC-SR04</b> di tiap kotak/ruang menjaga kapasitas: jarak sampah ≤ 5 cm berarti PENUH, ditampilkan di LCD.'
          ],
          pendorong: [
            'Sampah dijatuhkan ke <b>platform datar</b> dan menyentuh <b>sensor kelembapan v1.2</b> di permukaan platform.',
            'Arduino membaca nilai analog sensor: <b class="org">basah (nilai &lt; 600) → organik</b>, <b class="anorg">kering → anorganik</b>.',
            '<b>Servo MG90S</b> memutar <b>bilah pendorong</b> seperti wiper — bilah menyapu dan mendorong sampah jatuh ke kiri (organik) atau ke kanan (anorganik). Platformnya sendiri tidak miring.',
            'Bilah kembali ke tengah. <b>HC-SR04</b> di tiap kotak/ruang menjaga kapasitas: jarak sampah ≤ 5 cm berarti PENUH, ditampilkan di LCD.'
          ],
          pintu: [
            'Sampah dijatuhkan ke <b>dua pintu jebakan</b> yang tertutup dan menyentuh <b>sensor kelembapan v1.2</b> di pintu kiri.',
            'Arduino membaca nilai analog sensor: <b class="org">basah (nilai &lt; 600) → organik</b>, <b class="anorg">kering → anorganik</b>.',
            '<b>Servo MG90S</b> membuka pintu yang sesuai — pintu kiri berayun ke bawah untuk organik, pintu kanan untuk anorganik — dan sampah jatuh lurus ke bawah lewat bukaan ke kotak.',
            'Pintu menutup kembali. <b>HC-SR04</b> di tiap kotak/ruang menjaga kapasitas: jarak sampah ≤ 5 cm berarti PENUH, ditampilkan di LCD.'
          ]
        };
        function updateFlow(){
          if (!flowList || !FLOW_STEPS[sorter]) return;
          flowList.innerHTML = FLOW_STEPS[sorter].map(function(s){ return '<li>'+s+'</li>'; }).join('');
        }
        function setSorter(name){
          if (!sorters[name]) return;
          sorter = name;
          for (var k in sorters) sorters[k].visible = (k===name);
          if (typeof servoG !== 'undefined' && servoG) servoG.visible = (name==='talang');
          for (var b in sorterBtns) if (sorterBtns[b]) sorterBtns[b].setAttribute('aria-pressed', b===name ? 'true' : 'false');
          if (typeof moveSorterLabels === 'function') moveSorterLabels();
          updateFlow();
          // kalau info panel sedang menampilkan mekanisme lain, ganti ke yang aktif
          if (typeof selectPart === 'function' && typeof selectedId !== 'undefined' && selectedId && sorters[selectedId] && selectedId!==name) selectPart(name, false);
        }
        if (btnSorterTalang) btnSorterTalang.addEventListener('click', function(){ setSorter('talang'); });
        if (btnSorterPapan) btnSorterPapan.addEventListener('click', function(){ setSorter('papan'); });
        if (btnSorterCorong) btnSorterCorong.addEventListener('click', function(){ setSorter('corong'); });
        if (btnSorterPendorong) btnSorterPendorong.addEventListener('click', function(){ setSorter('pendorong'); });
        if (btnSorterPintu) btnSorterPintu.addEventListener('click', function(){ setSorter('pintu'); });
        updateFlow(); // isi daftar cara kerja bawaan (Talang V)
        rig.add(labelGroup);

        /* ===== Sampah untuk simulasi ===== */
        var trash = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), mat(0x7a5c33, 0.95, 0));
        trash.castShadow = true; trash.visible = false;
        scene.add(trash);
        // detail sampah basah: kulit pisang + gumpalan kecil menempel
        var trashWet = new THREE.Group();
        var peelT = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 14, Math.PI*1.25), mat(0xe3c93a, 0.7, 0));
        peelT.position.y = 0.16; peelT.rotation.set(0.4, 0.3, 0.2); peelT.castShadow = true; trashWet.add(peelT);
        var lumpT = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), mat(0x8a6a3d, 0.95, 0));
        lumpT.position.set(0.2, -0.12, 0.12); lumpT.castShadow = true; trashWet.add(lumpT);
        trash.add(trashWet);
        // detail sampah kering: kaleng kecil + kertas kusut menempel
        var trashDry = new THREE.Group();
        var canT = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 14), mat(0xc9ced4, 0.35, 0.85));
        canT.position.set(0.16, 0.1, 0.05); canT.rotation.z = 0.7; canT.castShadow = true; trashDry.add(canT);
        var paperT = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), mat(0xe8e4da, 0.95, 0));
        paperT.position.set(-0.18, -0.08, -0.1); paperT.castShadow = true; trashDry.add(paperT);
        trash.add(trashDry);

        /* ---------- Ukuran canvas ---------- */
        function resize(){
          var w = stage.clientWidth, h = stage.clientHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w/h;
          /* Responsif: di layar tegak (HP) bidang pandang horizontal menyempit,
             jadi naikkan FOV supaya seluruh model muat tanpa terpotong di kiri-kanan.
             Setengah lebar model + margin ~3.2 pada jarak kamera ~11.2. */
          var baseFov = 42, fov = baseFov;
          if (camera.aspect < 0.8){
            fov = 2 * Math.atan(0.286 / camera.aspect) * 180 / Math.PI;
            fov = Math.min(fov, 70);
            fov = Math.max(fov, baseFov);
          }
          camera.fov = fov;
          camera.updateProjectionMatrix();
        }
        window.addEventListener('resize', resize);
        resize();

        /* ---------- Pilih komponen ---------- */
        var selectedId = null;
        var emissiveBackup = [];
        function clearHighlight(){
          emissiveBackup.forEach(function(e){ if (e.mat.emissive && typeof e.mat.emissive.setHex==='function'){ e.mat.emissive.setHex(e.hex); e.mat.emissiveIntensity = e.inten; } });
          emissiveBackup = [];
        }
        function selectPart(id, focus){
          selectedId = id;
          // klik komponen desain lain → pindah desain dulu supaya kelihatan
          if (id==='bin1' && design!=='satu') setDesign('satu');
          if ((id==='org'||id==='anorg'||id==='hcsr') && design!=='dua') setDesign('dua');
          // klik mekanisme lain → pindah mekanisme dulu supaya kelihatan
          if (typeof sorters !== 'undefined' && sorters[id] && sorter!==id) setSorter(id);
          clearHighlight();
          var p = null;
          PARTS.forEach(function(x){ if (x.id===id) p=x; });
          if (!p) return;
          infoTitle.textContent = p.name;
          infoDesc.textContent = p.desc;
          infoWire.innerHTML = p.wire;
          for (var k in buttonsById) buttonsById[k].classList.toggle('sel', k===id);
          // sensor kelembapan: sorot salinan di mekanisme yang sedang aktif
          var g = (id==='lembap' && typeof lembapBySorter !== 'undefined' && lembapBySorter[sorter]) ? lembapBySorter[sorter] : partGroups[id];
          if (g){
            g.traverse(function(o){
              if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.emissive && typeof o.material.emissive.getHex==='function'){
                emissiveBackup.push({ mat:o.material, hex:o.material.emissive.getHex(), inten:o.material.emissiveIntensity });
                o.material.emissive.setHex(0x2e7d4f);
                o.material.emissiveIntensity = 0.45;
              }
            });
          }
          if (focus && g){
            var c = new THREE.Vector3();
            new THREE.Box3().setFromObject(g).getCenter(c);
            controls.target.lerp(c, 0.65);
          }
        }
        selectPart('talang', false);

        /* Klik pada model 3D */
        var ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), downPos = null;
        renderer.domElement.addEventListener('pointerdown', function(e){ downPos = [e.clientX, e.clientY]; });
        renderer.domElement.addEventListener('pointerup', function(e){
          if (!downPos) return;
          var dx = e.clientX-downPos[0], dy = e.clientY-downPos[1];
          downPos = null;
          if (dx*dx + dy*dy > 36) return; // itu drag, bukan ketuk
          var r = renderer.domElement.getBoundingClientRect();
          ptr.x = ((e.clientX-r.left)/r.width)*2-1;
          ptr.y = -((e.clientY-r.top)/r.height)*2+1;
          ray.setFromCamera(ptr, camera);
          var hits = ray.intersectObjects(rig.children, true);
          for (var i=0;i<hits.length;i++){
            var pid = hits[i].object.userData.partId;
            if (!pid) continue;
            // lewati bagian desain yang sedang tidak tampil (kotak tersembunyi)
            if (pid==='bin1' && design!=='satu') continue;
            if ((pid==='org'||pid==='anorg'||pid==='hcsr') && design!=='dua') continue;
            // lewati bagian mekanisme yang sedang tidak tampil (termasuk salinan sensornya)
            var obj = hits[i].object, hiddenSorter = false;
            while (obj){
              if (typeof sorters !== 'undefined'){
                for (var sk in sorters){ if (sorters[sk]===obj && sk!==sorter){ hiddenSorter = true; break; } }
              }
              if (hiddenSorter) break;
              obj = obj.parent;
            }
            if (hiddenSorter) continue;
            selectPart(pid, false); break;
          }
        });

        /* ---------- Bongkar / rakit ---------- */
        var explodeTarget = 0, explodeVal = 0;
        var btnExplode = document.getElementById('btnExplode');
        btnExplode.addEventListener('click', function(){
          explodeTarget = explodeTarget ? 0 : 1;
          btnExplode.textContent = explodeTarget ? 'Rakit Kembali' : 'Bongkar Susunan';
          btnExplode.setAttribute('aria-pressed', explodeTarget ? 'true' : 'false');
        });

        /* ---------- Putar otomatis & reset ---------- */
        var btnSpin = document.getElementById('btnSpin');
        controls.autoRotate = false; controls.autoRotateSpeed = 1.4;
        btnSpin.addEventListener('click', function(){
          controls.autoRotate = !controls.autoRotate;
          btnSpin.setAttribute('aria-pressed', controls.autoRotate ? 'true' : 'false');
        });
        if (reduceMotion){ /* putar otomatis tetap mati secara bawaan */ }
        document.getElementById('btnReset').addEventListener('click', function(){
          camera.position.copy(CAM_HOME);
          controls.target.set(0, 1.9, 0);
        });

        /* ---------- Kejelasan: tembus pandang, label, fokus kamera ---------- */
        function flyTo(px, py, pz, tx, ty, tz){
          camera.position.set(px, py, pz);
          controls.target.set(tx, ty, tz);
          controls.update();
        }
        var xrayOn = false;
        var btnXray = document.getElementById('btnXray');
        btnXray.addEventListener('click', function(){
          xrayOn = !xrayOn;
          btnXray.setAttribute('aria-pressed', xrayOn ? 'true' : 'false');
          btnXray.textContent = xrayOn ? 'Isi Kotak Terlihat — Matikan Tembus Pandang' : 'Lihat Isi Kotak (Tembus Pandang)';
          binShellMats.forEach(function(m){
            m.transparent = xrayOn;
            m.opacity = xrayOn ? 0.16 : 1;
            m.depthWrite = !xrayOn;
            m.needsUpdate = true;
          });
          if (xrayOn) flyTo(4.6, 5.6, 6.4, 0, 1.7, 0);
        });
        var btnLabels = document.getElementById('btnLabels');
        btnLabels.addEventListener('click', function(){
          labelGroup.visible = !labelGroup.visible;
          btnLabels.setAttribute('aria-pressed', labelGroup.visible ? 'true' : 'false');
          btnLabels.textContent = labelGroup.visible ? 'Label Bagian: Nyala' : 'Label Bagian: Mati';
        });
        document.getElementById('btnFocusServo').addEventListener('click', function(){
          selectPart('servo', false);
          flyTo(3.1, 5.3, -3.6, 0, 4.05, -1.45);
        });
        document.getElementById('btnFocusBins').addEventListener('click', function(){
          if (!xrayOn) btnXray.click();
          flyTo(0, 8.6, 3.4, 0, 1.6, 0);
        });
        document.getElementById('btnBack').addEventListener('click', function(){
          flyTo(-1.5, 5.0, -8.8, 0, 2.6, -0.6);
        });

        /* ---------- Simulasi sortir ---------- */
        var simBadge = document.getElementById('simBadge');
        var btnWet = document.getElementById('btnWet');
        var btnDry = document.getElementById('btnDry');
        var sim = null; // {type:'org'|'anorg', t0}
        function startSim(type){
          if (sim) return;
          sim = { type:type, start:performance.now() };
          btnWet.disabled = true; btnDry.disabled = true;
          trash.visible = true;
          trashWet.visible = type==='org';
          trashDry.visible = type!=='org';
          trash.material.color.setHex(type==='org' ? 0x7a5c33 : 0xb9bec4);
          trash.material.roughness = type==='org' ? 0.95 : 0.5;
          trash.position.set(0, 6.4, 0);
          trash.rotation.set(0,0,0);
          var actOrg = {
            talang: 'servo di belakang talang berputar ke 45°, talang miring ke Organik',
            papan: 'servo memiringkan papan ke 45°, papan miring ke Organik',
            corong: 'servo memiringkan moncong ke kiri, sampah keluar ke Organik',
            pendorong: 'servo memutar bilah, bilah mendorong sampah ke Organik',
            pintu: 'servo membuka pintu kiri, sampah jatuh ke Organik'
          };
          var actAnorg = {
            talang: 'servo di belakang talang berputar ke 135°, talang miring ke Anorganik',
            papan: 'servo memiringkan papan ke 135°, papan miring ke Anorganik',
            corong: 'servo memiringkan moncong ke kanan, sampah keluar ke Anorganik',
            pendorong: 'servo memutar bilah, bilah mendorong sampah ke Anorganik',
            pintu: 'servo membuka pintu kanan, sampah jatuh ke Anorganik'
          };
          if (type==='org'){
            simBadge.textContent = 'Sensor membaca: BASAH (nilai 320 < 600) → ' + (actOrg[sorter] || actOrg.talang);
            drawLCD('Sortir: Organik', 'Lembab: 320');
          } else {
            simBadge.textContent = 'Sensor membaca: KERING (nilai 870 ≥ 600) → ' + (actAnorg[sorter] || actAnorg.talang);
            drawLCD('Sortir: Anorgnk', 'Lembab: 870');
          }
          simBadge.classList.add('show');
        }
        btnWet.addEventListener('click', function(){ startSim('org'); });
        btnDry.addEventListener('click', function(){ startSim('anorg'); });

        /* Pose mekanisme kembali datar (dipakai saat tidak ada simulasi) */
        function relaxSorters(){
          talangPivot.rotation.z += (TALANG_DATAR - talangPivot.rotation.z) * 0.08;
          papanPivot.rotation.z += (0 - papanPivot.rotation.z) * 0.08;
          spoutPivot.rotation.z += (0 - spoutPivot.rotation.z) * 0.08;
          wiperPivot.rotation.y += (0 - wiperPivot.rotation.y) * 0.08;
          doorLPivot.rotation.z += (0 - doorLPivot.rotation.z) * 0.08;
          doorRPivot.rotation.z += (0 - doorRPivot.rotation.z) * 0.08;
        }
        function resetSorterPose(){
          talangPivot.rotation.z = 0;
          papanPivot.rotation.z = 0;
          spoutPivot.rotation.z = 0;
          wiperPivot.rotation.y = 0;
          doorLPivot.rotation.z = 0;
          doorRPivot.rotation.z = 0;
        }

        function simStep(now){
          if (!sim) { relaxSorters(); return; }
          var t = (now - sim.start) / 1000;
          var dir = sim.type==='org' ? -1 : 1;
          var tiltTarget = sim.type==='org' ? TALANG_ORG : TALANG_ANORG;
          var halfX = design==='satu' ? 0.6 : 1.62;
          var binX = sim.type==='org' ? -halfX : halfX;
          var restY = SORTER_REST_Y[sorter] || 4.22;
          if (t < 0.9){
            // sampah jatuh dari atas ke mekanisme
            var k = t / 0.9, e = 1 - Math.pow(1-k, 2);
            trash.position.set(0, 6.4 - (6.4-restY)*e, 0);
            trash.rotation.x = k * 2.2;
            talangPivot.rotation.z *= 0.9;
            papanPivot.rotation.z *= 0.9;
            spoutPivot.rotation.z *= 0.9;
            wiperPivot.rotation.y *= 0.9;
            doorLPivot.rotation.z *= 0.9;
            doorRPivot.rotation.z *= 0.9;
          } else if (t < 1.7){
            // jeda ukur kelembapan, sampah diam di mekanisme
            trash.position.set(0, restY, 0);
          } else if (t < 2.5){
            // fase aksi: mekanisme bergerak sesuai caranya
            var k2 = (t-1.7)/0.8, e2 = k2*k2*(3-2*k2);
            if (sorter==='papan'){
              papanPivot.rotation.z = tiltTarget * e2;
              trash.position.set(dir * 0.28 * e2, restY - 0.12*e2, 0);
            } else if (sorter==='corong'){
              spoutPivot.rotation.z = dir * 0.5 * e2;
              trash.position.set(dir * 0.3 * e2, restY - 0.35*e2, 0);
            } else if (sorter==='pendorong'){
              wiperPivot.rotation.y = dir * 1.2 * e2;
              trash.position.set(dir * 0.65 * e2, restY - 0.05*e2, 0);
            } else if (sorter==='pintu'){
              if (dir < 0) doorLPivot.rotation.z = -Math.PI/2 * e2;
              else doorRPivot.rotation.z = Math.PI/2 * e2;
              trash.position.set(dir * 0.2 * e2, restY - 0.3*e2, 0);
            } else { // talang (bawaan, perilaku tidak diubah)
              talangPivot.rotation.z = tiltTarget * e2;
              trash.position.set(dir * 0.28 * e2, restY - 0.12*e2, 0);
            }
          } else if (t < 3.3){
            // sampah meluncur & jatuh ke kotak
            var k3 = (t-2.5)/0.8;
            var sx = 0.28, sy = 4.1; // titik awal luncur (talang/papan)
            if (sorter==='corong'){ sx = 0.3; sy = restY - 0.35; }
            else if (sorter==='pendorong'){ sx = 0.65; sy = restY - 0.05; }
            else if (sorter==='pintu'){ sx = 0.2; sy = restY - 0.3; }
            trash.position.x = dir * (sx + (Math.abs(binX)-sx) * k3);
            trash.position.y = sy - (sy - 2.5) * k3 * k3;
            trash.rotation.z = -dir * k3 * 3;
          } else if (t < 4.1){
            trash.visible = false;
            // mekanisme kembali ke posisi diam
            var fr = 1 - (t-3.3)/0.8;
            if (sorter==='papan') papanPivot.rotation.z = tiltTarget * fr;
            else if (sorter==='corong') spoutPivot.rotation.z = dir * 0.5 * fr;
            else if (sorter==='pendorong') wiperPivot.rotation.y = dir * 1.2 * fr;
            else if (sorter==='pintu'){
              if (dir < 0) doorLPivot.rotation.z = -Math.PI/2 * fr;
              else doorRPivot.rotation.z = Math.PI/2 * fr;
            } else talangPivot.rotation.z = tiltTarget * fr;
          } else {
            resetSorterPose();
            sim = null;
            btnWet.disabled = false; btnDry.disabled = false;
            simBadge.classList.remove('show');
            drawLCD('Organik: aman', 'Anorganik: aman');
          }
        }

        /* ---------- Loop render ---------- */
        function animate(){
          requestAnimationFrame(animate);
          try {
            var now = performance.now();
            simStep(now);
            // flensa + jarum servo berputar persis seirama kemiringan talang
            if (typeof servoRotor !== 'undefined' && servoRotor) servoRotor.rotation.z = talangPivot.rotation.z;
            // rotor servo mini tiap mekanisme ikut bagian yang digerakkannya
            if (typeof papanRotor !== 'undefined' && papanRotor) papanRotor.rotation.z = papanPivot.rotation.z;
            if (typeof spoutRotor !== 'undefined' && spoutRotor) spoutRotor.rotation.z = spoutPivot.rotation.z;
            if (typeof wiperRotor !== 'undefined' && wiperRotor) wiperRotor.rotation.y = wiperPivot.rotation.y;
            if (typeof doorLRotor !== 'undefined' && doorLRotor) doorLRotor.rotation.z = doorLPivot.rotation.z;
            if (typeof doorRRotor !== 'undefined' && doorRRotor) doorRRotor.rotation.z = doorRPivot.rotation.z;
            // animasi explode halus
            explodeVal += (explodeTarget - explodeVal) * 0.09;
            if (Math.abs(explodeTarget - explodeVal) < 0.001) explodeVal = explodeTarget;
            for (var id in partGroups){
              if (id==='lembap') continue; // ikut talang
              var g = partGroups[id];
              g.position.copy(partHome[id]).addScaledVector(partOffset[id], explodeVal);
            }
            // rangka ikut naik sedikit saat dibongkar
            frameG.position.y = explodeVal * 0.55;
            controls.update();
            renderer.render(scene, camera);
          } catch(err){ showErr(err.message); }
        }
        /* Hook uji (dipakai smoke-test.js): baca status sorter/sim/sampah tanpa mengubah perilaku. */
        window.__ecoBinTest = {
          sorter: function(){ return sorter; },
          design: function(){ return design; },
          simActive: function(){ return !!sim; },
          trash: function(){ return { x: trash.position.x, y: trash.position.y, visible: trash.visible }; }
        };
        animate();
      })();
    