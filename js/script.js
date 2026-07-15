    (function () {
      'use strict';

      /* ══════════════════════════════════════════
         SPLASH SCREEN
      ══════════════════════════════════════════ */
      var splash = document.getElementById('splash');
      var loading = document.getElementById('loading');
      var app = document.getElementById('app');
      var enterBtn = document.getElementById('enterBtn');
      var ldMsg = document.getElementById('ldMsg');
      var ldFill = document.getElementById('ldFill');

      /* Spawn floating music notes */
      var NOTES = ['♪', '♫', '♩', '♬', '♭', '♮', '𝄞'];
      for (var ni = 0; ni < 20; ni++) {
        (function (i) {
          setTimeout(function () {
            var el = document.createElement('div');
            el.className = 'fnote';
            el.textContent = NOTES[Math.floor(Math.random() * NOTES.length)];
            el.style.left = (Math.random() * 100) + '%';
            el.style.fontSize = (13 + Math.random() * 22) + 'px';
            var dur = 9 + Math.random() * 11;
            el.style.animationDuration = dur + 's';
            el.style.animationDelay = -(Math.random() * dur) + 's';
            splash.appendChild(el);
          }, i * 60);
        })(ni);
      }

      /* Loading messages at 0 / 30 / 60 / 85 % */
      var LD_MSGS = [
        'Warming up the vinyl...',
        'Tuning the frequencies...',
        'Syncing the rhythm...',
        'Almost ready ✨'
      ];
      var LD_BREAKPOINTS = [0, 30, 60, 85];
      var LD_DURATION = 3700; /* ms */
      var ld_msgIdx = 0;

      enterBtn.addEventListener('click', function () {
        splash.classList.add('fade-out');

        setTimeout(function () {
          splash.style.display = 'none';
          loading.classList.add('show');

          ldMsg.textContent = LD_MSGS[0];
          ldFill.style.width = '0%';
          ld_msgIdx = 0;

          var start = Date.now();
          var raf;
          function tick() {
            var elapsed = Date.now() - start;
            var pct = Math.min((elapsed / LD_DURATION) * 100, 100);
            ldFill.style.width = pct + '%';

            /* advance message at each breakpoint */
            for (var m = ld_msgIdx; m < LD_BREAKPOINTS.length; m++) {
              if (pct >= LD_BREAKPOINTS[m] && m < LD_MSGS.length && m !== ld_msgIdx) {
                ld_msgIdx = m;
                ldMsg.textContent = LD_MSGS[m];
                break;
              }
            }

            if (pct < 100) {
              raf = requestAnimationFrame(tick);
            } else {
              cancelAnimationFrame(raf);
              loading.style.display = 'none';
              app.classList.add('show');
              requestAnimationFrame(function () { app.classList.add('visible'); });
            }
          }
          raf = requestAnimationFrame(tick);

        }, 480);
      });

      /* ══════════════════════════════════════════
         PLAYER
      ══════════════════════════════════════════ */
      var audio = document.getElementById('audioEl');
      var fileInput = document.getElementById('fileInput');
      var folderInput = document.getElementById('folderInput');
      var playBtn = document.getElementById('playBtn');
      var vinylRing = document.getElementById('vinylRing');
      var songTitle = document.getElementById('songTitle');
      var songArtist = document.getElementById('songArtist');
      var progFill = document.getElementById('progFill');
      var progBar = document.getElementById('progBar');
      var curTimeEl = document.getElementById('curTime');
      var durTimeEl = document.getElementById('durTime');
      var volSlider = document.getElementById('volSlider');
      var muteBtn = document.getElementById('muteBtn');
      var trackList = document.getElementById('trackList');
      var emptyState = document.getElementById('emptyState');
      var shuffleBtn = document.getElementById('shuffleBtn');
      var loopBtn = document.getElementById('loopBtn');
      var themeBtn = document.getElementById('themeBtn');
      var tIcon = document.getElementById('tIcon');
      var tLabel = document.getElementById('tLabel');
      var addFilesBtn = document.getElementById('addFilesBtn');
      var addFolderBtn = document.getElementById('addFolderBtn');
      var prevBtn = document.getElementById('prevBtn');
      var nextBtn = document.getElementById('nextBtn');
      var logo = document.getElementById('logo');
      var plPanel = document.getElementById('playlistPanel');
      var discLoading = document.getElementById('discLoading');

      var tracks = [];
      var objectURLs = [];
      var idx = 0;
      var isShuffle = false;
      var isLoop = false;
      var isMuted = false;
      var savedVol = 0.8;

      /* Security constants */
      var AUDIO_MIME = /^audio\//i;
      var AUDIO_EXT = /\.(mp3|wav|ogg|m4a|flac|aac|opus|weba|webm)$/i;
      var MAX_BYTES = 500 * 1024 * 1024; /* 500 MB */

      /* ── Restore preferences ── */
      (function () {
        try {
          var t = localStorage.getItem('ava_theme');
          applyTheme(t === 'light' ? 'light' : 'dark');
          var v = parseFloat(localStorage.getItem('ava_vol'));
          if (isFinite(v) && v >= 0 && v <= 1) { savedVol = v; volSlider.value = v; }
        } catch (_) { }
        audio.volume = savedVol;
      })();

      /* ── Theme ── */
      function applyTheme(t) {
        document.documentElement.setAttribute('data-theme', t);
        tIcon.textContent = t === 'light' ? '☀️' : '🌙';
        tLabel.textContent = t === 'light' ? 'Light' : 'Dark';
      }
      themeBtn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try { localStorage.setItem('ava_theme', next); } catch (_) { }
      });

      /* ── Logo → home (reload) ── */
      logo.addEventListener('click', function (e) {
        e.preventDefault();
        revokeAllURLs();
        window.location.reload();
      });

      /* ── File inputs ── */
      addFilesBtn.addEventListener('click', function () { fileInput.click(); });
      addFolderBtn.addEventListener('click', function () { folderInput.click(); });
      fileInput.addEventListener('change', function (e) { addFiles(e.target.files); fileInput.value = ''; });
      folderInput.addEventListener('change', function (e) { addFiles(e.target.files); folderInput.value = ''; });

      /* ── Drag & drop ── */
      plPanel.addEventListener('dragover', function (e) {
        e.preventDefault(); plPanel.classList.add('dragover');
      });
      plPanel.addEventListener('dragleave', function (e) {
        if (!plPanel.contains(e.relatedTarget)) plPanel.classList.remove('dragover');
      });
      plPanel.addEventListener('drop', function (e) {
        e.preventDefault(); plPanel.classList.remove('dragover');
        addFiles(e.dataTransfer.files);
      });

      /* ── File validation + add ── */
      function addFiles(fileList) {
        if (!fileList || !fileList.length) return;
        var before = tracks.length, skipped = 0;
        for (var i = 0; i < fileList.length; i++) {
          var f = fileList[i];
          /* Security: validate type and size */
          if (!AUDIO_MIME.test(f.type) && !AUDIO_EXT.test(f.name)) { skipped++; continue; }
          if (f.size > MAX_BYTES) { skipped++; continue; }
          var url = URL.createObjectURL(f);
          objectURLs.push(url);
          tracks.push({ url: url, name: stripExt(f.name) });
        }
        if (tracks.length > before) {
          if (before === 0) { idx = 0; loadTrack(); playTrack(); }
          else renderPlaylist();
        }
        if (skipped) console.warn('[AVA-Player] ' + skipped + ' file(s) skipped (invalid or too large).');
      }

      function stripExt(name) {
        return name.replace(/\.[^/.]+$/, '') || 'Unknown Track';
      }
      function revokeAllURLs() {
        for (var i = 0; i < objectURLs.length; i++) {
          try { URL.revokeObjectURL(objectURLs[i]); } catch (_) { }
        }
        objectURLs = [];
      }
      window.addEventListener('beforeunload', revokeAllURLs);

      /* ── Core playback ── */
      function loadTrack() {
        if (!tracks.length) return;
        showDisc(true);
        audio.src = tracks[idx].url;
        songTitle.textContent = tracks[idx].name;  /* textContent — XSS safe */
        songArtist.textContent = 'Track ' + (idx + 1) + ' of ' + tracks.length;
        progFill.style.width = '0%';
        curTimeEl.textContent = '0:00';
        durTimeEl.textContent = '0:00';
        progBar.setAttribute('aria-valuenow', '0');
        renderPlaylist();
      }

      function playTrack() {
        if (!tracks.length) return;
        var p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(function () { setPlaying(true); })
            .catch(function (err) { console.warn('[AVA] Playback blocked:', err.message); setPlaying(false); });
        } else { setPlaying(true); }
      }

      function pauseTrack() { audio.pause(); setPlaying(false); }
      function togglePlay() { if (!tracks.length) return; audio.paused ? playTrack() : pauseTrack(); }

      function setPlaying(on) {
        playBtn.textContent = on ? '⏸' : '▶';
        playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
        vinylRing.classList.toggle('playing', on);
      }

      function nextTrack() {
        if (!tracks.length) return;
        if (isShuffle && tracks.length > 1) {
          var n = idx;
          while (n === idx) n = Math.floor(Math.random() * tracks.length);
          idx = n;
        } else { idx = (idx + 1) % tracks.length; }
        loadTrack(); playTrack();
      }

      function prevTrack() {
        if (!tracks.length) return;
        if (audio.currentTime > 3) { audio.currentTime = 0; return; }
        idx = (idx - 1 + tracks.length) % tracks.length;
        loadTrack(); playTrack();
      }

      function showDisc(loading) {
        discLoading.classList.toggle('show', loading);
      }

      /* ── Audio events ── */
      audio.addEventListener('canplay', function () { showDisc(false); });
      audio.addEventListener('waiting', function () { showDisc(true); });
      audio.addEventListener('playing', function () { showDisc(false); });
      audio.addEventListener('error', function () {
        showDisc(false); setPlaying(false);
        songTitle.textContent = 'Could not load track';
        songArtist.textContent = 'Check format or try another';
      });
      audio.addEventListener('timeupdate', function () {
        var cur = audio.currentTime, dur = audio.duration;
        if (isFinite(dur) && dur > 0) {
          var pct = (cur / dur) * 100;
          progFill.style.width = pct + '%';
          progBar.setAttribute('aria-valuenow', Math.round(pct));
        }
        curTimeEl.textContent = fmt(cur);
        durTimeEl.textContent = fmt(dur);
      });
      audio.addEventListener('ended', function () {
        if (isLoop) { audio.currentTime = 0; playTrack(); } else nextTrack();
      });

      /* ── Progress scrub ── */
      progBar.addEventListener('click', function (e) {
        var dur = audio.duration;
        if (!isFinite(dur) || dur <= 0) return;
        var rect = progBar.getBoundingClientRect();
        audio.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * dur;
      });

      /* ── Volume ── */
      volSlider.addEventListener('input', function () {
        var v = parseFloat(volSlider.value);
        if (!isFinite(v)) return;
        audio.volume = v;
        if (v > 0 && isMuted) isMuted = false;
        if (v > 0) savedVol = v;
        updateMuteIcon();
        try { localStorage.setItem('ava_vol', v); } catch (_) { }
      });

      /* ── Mute ── */
      function toggleMute() {
        isMuted = !isMuted;
        if (isMuted) {
          savedVol = audio.volume > 0 ? audio.volume : savedVol;
          audio.volume = 0; volSlider.value = 0;
        } else {
          var r = savedVol > 0 ? savedVol : 0.5;
          audio.volume = r; volSlider.value = r;
        }
        muteBtn.setAttribute('aria-pressed', String(isMuted));
        updateMuteIcon();
      }
      function updateMuteIcon() {
        var v = audio.volume;
        if (isMuted || v === 0) { muteBtn.textContent = '🔇'; muteBtn.classList.add('muted'); }
        else if (v < 0.45) { muteBtn.textContent = '🔉'; muteBtn.classList.remove('muted'); }
        else { muteBtn.textContent = '🔊'; muteBtn.classList.remove('muted'); }
      }
      muteBtn.addEventListener('click', toggleMute);

      /* ── Shuffle & Loop ── */
      shuffleBtn.addEventListener('click', function () {
        isShuffle = !isShuffle;
        shuffleBtn.classList.toggle('active', isShuffle);
        shuffleBtn.setAttribute('aria-pressed', String(isShuffle));
      });
      loopBtn.addEventListener('click', function () {
        isLoop = !isLoop;
        loopBtn.classList.toggle('active', isLoop);
        loopBtn.setAttribute('aria-pressed', String(isLoop));
      });

      /* ── Button wiring ── */
      playBtn.addEventListener('click', togglePlay);
      prevBtn.addEventListener('click', prevTrack);
      nextBtn.addEventListener('click', nextTrack);

      /* ── Keyboard shortcuts ── */
      document.addEventListener('keydown', function (e) {
        var tag = e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        switch (e.key) {
          case ' ': e.preventDefault(); togglePlay(); break;
          case 'ArrowRight': e.preventDefault(); nextTrack(); break;
          case 'ArrowLeft': e.preventDefault(); prevTrack(); break;
          case 's': case 'S': shuffleBtn.click(); break;
          case 'l': case 'L': loopBtn.click(); break;
          case 'm': case 'M': toggleMute(); break;
        }
      });

      /* ── Render playlist ── */
      function renderPlaylist() {
        var old = trackList.querySelectorAll('.track-item');
        for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
        if (!tracks.length) { emptyState.style.display = ''; return; }
        emptyState.style.display = 'none';
        var frag = document.createDocumentFragment();
        for (var j = 0; j < tracks.length; j++) frag.appendChild(buildItem(j));
        trackList.appendChild(frag);
        var cur = trackList.querySelector('.current');
        if (cur) cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }

      function buildItem(j) {
        var item = document.createElement('div');
        item.className = 'track-item' + (j === idx ? ' current' : '');
        var num = document.createElement('span'); num.className = 't-num'; num.textContent = j + 1;
        var name = document.createElement('span'); name.className = 't-name'; name.textContent = tracks[j].name;
        var bars = document.createElement('div'); bars.className = 't-bars'; bars.setAttribute('aria-hidden', 'true');
        bars.innerHTML = '<i></i><i></i><i></i>'; /* static markup, no user data */
        item.appendChild(num); item.appendChild(name); item.appendChild(bars);
        (function (index) {
          item.addEventListener('click', function () { idx = index; loadTrack(); playTrack(); });
        })(j);
        return item;
      }

      /* ── Time formatter ── */
      function fmt(s) {
        if (!isFinite(s) || s < 0) return '0:00';
        var m = Math.floor(s / 60), sec = Math.floor(s % 60);
        return m + ':' + (sec < 10 ? '0' + sec : sec);
      }

      /* ══════════════════════════════════════════
         MASCOT — say hi to the gecko buddy
      ══════════════════════════════════════════ */
      var mascot = document.getElementById('mascot');
      var mascotBubble = document.getElementById('mascotBubble');
      var MASCOT_LINES = [
        'Hi! I\'m Pip 👋',
        'Good taste in music 🎵',
        'Turn it up! 🔊',
        'Vibing over here ✨',
        'One more song? 🥺',
        'You + me + music = 💜'
      ];
      var mascotTimer = null;
      var mascotLineIdx = 0;

      function mascotSpeak() {
        if (!mascot || !mascotBubble) return;
        mascotBubble.textContent = MASCOT_LINES[mascotLineIdx % MASCOT_LINES.length];
        mascotLineIdx++;
        mascotBubble.classList.add('show');
        clearTimeout(mascotTimer);
        mascotTimer = setTimeout(function () {
          mascotBubble.classList.remove('show');
        }, 2400);
      }

      if (mascot) {
        mascot.addEventListener('click', mascotSpeak);
        mascot.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mascotSpeak(); }
        });
      }

      renderPlaylist();

    })();
