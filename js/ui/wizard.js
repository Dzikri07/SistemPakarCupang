window.SPC=window.SPC||{};
(function (S) {
  'use strict';

  let draft = {
    fishLabel: '', fishVariety: '', symptoms: [], duration: 'tidak_tahu', pattern: 'tidak_tahu',
    tempC: null, phValue: null, waterChangeDaysAgo: null, volumeL: null,
    containerDirty: 'tidak_tahu', ammoniaSuspected: 'tidak_tahu', ammoniaPpm: null,
    nitritePpm: null, lastMoveDaysAgo: null, acclimated: 'tidak_tahu',
    suddenTempChange: 'tidak_tahu', mirrorExposure: 'tidak_tahu', feeding: 'tidak_tahu', diseaseSigns: []
  };
  let step = 0;
  let unverified = {};

  function opt(valueKey, options) {
    return options.map(option => `<option value="${S.ui.esc(option.v)}" ${draft[valueKey] === option.v ? 'selected' : ''}>${S.ui.esc(option.t)}</option>`).join('');
  }

  function numField(key, label, unit, range, help) {
    const value = draft[key] == null ? '' : draft[key];
    const specs = {
      tempC: [10, 40, 0.1], phValue: [3, 11, 0.1], waterChangeDaysAgo: [0, 365, 1],
      volumeL: [0.1, 200, 0.1], ammoniaPpm: [0, 100, 0.01], nitritePpm: [0, 100, 0.01]
    };
    const [min, max, stepValue] = specs[key] || range;
    return `<div class="field numeric-field"><label for="${key}">${label} <span class="muted">(${unit})</span></label><input id="${key}" name="${key}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${stepValue}" value="${S.ui.esc(value)}" aria-describedby="${key}-help"><small id="${key}-help" class="muted">${help}</small><label class="skip-toggle" for="${key}-skip"><input type="checkbox" id="${key}-skip" ${draft[key] == null ? 'checked' : ''}><span>Lewati/Tidak tahu</span></label></div>`;
  }

  function symptomsView() {
    const kb = S.store.getKB();
    return kb.symptoms.filter(item => item.active).map(item => `<label><input type="checkbox" data-symptom="${item.code}" ${draft.symptoms.includes(item.code) ? 'checked' : ''}><span class="symptom-card"><strong>${item.code}</strong><span>${S.ui.esc(item.name)}</span></span></label>`).join('');
  }

  S.ui.wizard = function () {
    function render() {
      const out = document.getElementById('main');
      const progress = `<div class="progress" aria-label="Progres">${[0, 1, 2, 3].map(index => `<span class="${index <= step ? 'active' : ''}"></span>`).join('')}</div>`;
      let body = '';

      if (step === 0) {
        body = `<h1>Profil ikan</h1><div class="card"><div class="field"><label for="fishLabel">Nama atau label ikan (opsional)</label><input id="fishLabel" data-fact="fishLabel" value="${S.ui.esc(draft.fishLabel)}"></div><div class="field"><label for="fishVariety">Jenis ikan</label><select id="fishVariety" data-fact="fishVariety"><option value="" ${!draft.fishVariety ? 'selected' : ''}>Tidak tahu</option><option value="Plakat" ${draft.fishVariety === 'Plakat' ? 'selected' : ''}>Plakat</option><option value="Halfmoon" ${draft.fishVariety === 'Halfmoon' ? 'selected' : ''}>Halfmoon</option><option value="Crowntail" ${draft.fishVariety === 'Crowntail' ? 'selected' : ''}>Crowntail</option><option value="Double Tail" ${draft.fishVariety === 'Double Tail' ? 'selected' : ''}>Double tail</option><option value="Jenis lain" ${draft.fishVariety === 'Jenis lain' ? 'selected' : ''}>Jenis lain</option></select></div></div>`;
      }

      if (step === 1) {
        body = `<h1>Pilih gejala</h1><p class="muted">Minimal satu gejala untuk melanjutkan.</p><div class="symptom-grid">${symptomsView()}</div><fieldset class="card"><legend>Tanda lain yang Anda lihat</legend><label><input type="checkbox" data-disease="bintik_putih" ${draft.diseaseSigns.includes('bintik_putih') ? 'checked' : ''}> Bintik putih</label><br><label><input type="checkbox" data-disease="sisik_berdiri" ${draft.diseaseSigns.includes('sisik_berdiri') ? 'checked' : ''}> Sisik berdiri</label><br><label><input type="checkbox" data-disease="tanda_lain" ${draft.diseaseSigns.includes('tanda_lain') ? 'checked' : ''}> Tanda lain yang tidak ada di daftar</label></fieldset><div class="grid2"><div class="field"><label for="duration">Durasi</label><select id="duration" data-fact="duration"><option value="tidak_tahu" ${draft.duration === 'tidak_tahu' ? 'selected' : ''}>Tidak tahu</option><option value="<1j" ${draft.duration === '<1j' ? 'selected' : ''}>Kurang dari 1 jam</option><option value="1-6j" ${draft.duration === '1-6j' ? 'selected' : ''}>1–6 jam</option><option value=">6j" ${draft.duration === '>6j' ? 'selected' : ''}>Lebih dari 6 jam</option></select></div><div class="field"><label for="pattern">Pola gejala</label><select id="pattern" data-fact="pattern"><option value="tidak_tahu" ${draft.pattern === 'tidak_tahu' ? 'selected' : ''}>Tidak tahu</option><option value="terus" ${draft.pattern === 'terus' ? 'selected' : ''}>Terus-menerus</option><option value="sesaat" ${draft.pattern === 'sesaat' ? 'selected' : ''}>Sesaat</option></select></div></div>`;
      }

      if (step === 2) {
        body = `<h1>Kondisi pemeliharaan</h1><p class="muted">Semua field boleh dilewati.</p><div class="grid2">${numField('tempC', 'Suhu', '°C', [10, 40, 0.1], 'Suhu air saat ini.')}${numField('phValue', 'pH', 'pH', [3, 11, 0.1], 'Kondisi keasaman air.')}${numField('waterChangeDaysAgo', 'Terakhir ganti air', 'hari', [0, 365, 1], 'Berapa hari lalu air diganti.')}${numField('volumeL', 'Volume wadah', 'liter', [0.1, 200, 0.1], 'Volume wadah saat ini.')}${numField('ammoniaPpm', 'Amonia', 'ppm', [0, 100, 0.01], 'Disimpan sebagai data, tidak dipakai sebagai aturan.')}${numField('nitritePpm', 'Nitrit', 'ppm', [0, 100, 0.01], 'Disimpan sebagai data, tidak dipakai sebagai aturan.')}</div><div class="grid2"><div class="field"><label for="containerDirty">Wadah kotor</label><select id="containerDirty" data-fact="containerDirty">${opt('containerDirty', [{ v: 'tidak_tahu', t: 'Tidak tahu' }, { v: 'ya', t: 'Ya' }, { v: 'tidak', t: 'Tidak' }])}</select></div><div class="field"><label for="ammoniaSuspected">Dugaan amonia/nitrit tinggi</label><select id="ammoniaSuspected" data-fact="ammoniaSuspected">${opt('ammoniaSuspected', [{ v: 'tidak_tahu', t: 'Tidak tahu' }, { v: 'ya', t: 'Ya' }, { v: 'tidak', t: 'Tidak' }])}</select></div><div class="field"><label for="lastMoveDaysAgo">Terakhir dipindah/transportasi</label><select id="lastMoveDaysAgo" data-fact="lastMoveDaysAgo"><option value="" ${draft.lastMoveDaysAgo == null ? 'selected' : ''}>Tidak tahu / tidak pernah</option><option value="0" ${draft.lastMoveDaysAgo === 0 ? 'selected' : ''}>Hari ini atau kemarin</option><option value="2" ${draft.lastMoveDaysAgo === 2 ? 'selected' : ''}>2–3 hari lalu</option><option value="5" ${draft.lastMoveDaysAgo === 5 ? 'selected' : ''}>4–7 hari lalu</option><option value="8" ${draft.lastMoveDaysAgo === 8 ? 'selected' : ''}>Lebih dari 7 hari atau tidak pernah</option></select></div><div class="field"><label for="acclimated">Aklimatisasi dilakukan</label><select id="acclimated" data-fact="acclimated">${opt('acclimated', [{ v: 'tidak_tahu', t: 'Tidak tahu' }, { v: 'ya', t: 'Ya' }, { v: 'tidak', t: 'Tidak' }])}</select></div><div class="field"><label for="suddenTempChange">Suhu berubah mendadak</label><select id="suddenTempChange" data-fact="suddenTempChange">${opt('suddenTempChange', [{ v: 'tidak_tahu', t: 'Tidak tahu' }, { v: 'ya', t: 'Ya' }, { v: 'tidak', t: 'Tidak' }])}</select></div><div class="field"><label for="mirrorExposure">Terpapar cermin/ikan jantan lain</label><select id="mirrorExposure" data-fact="mirrorExposure">${opt('mirrorExposure', [{ v: 'tidak_tahu', t: 'Tidak tahu' }, { v: 'ya', t: 'Ya' }, { v: 'tidak', t: 'Tidak' }])}</select></div><div class="field"><label for="feeding">Pola pakan</label><select id="feeding" data-fact="feeding">${opt('feeding', [{ v: 'tidak_tahu', t: 'Tidak tahu' }, { v: 'sesuai', t: 'Sesuai' }, { v: 'berlebih', t: 'Berlebih' }, { v: 'kurang', t: 'Kurang' }])}</select></div></div>`;
      }

      if (step === 3) {
        body = `<h1>Tinjau jawaban</h1><div class="card"><h2>Gejala</h2><p>${draft.symptoms.length ? draft.symptoms.join(', ') : '<span class="muted">Tidak diisi</span>'}</p><h2>Profil</h2><p>Nama: ${S.ui.esc(draft.fishLabel || 'Tidak diisi')} · Jenis: ${S.ui.esc(draft.fishVariety || 'Tidak diisi')}</p><h2>Kondisi</h2><p>Suhu: ${draft.tempC ?? 'Tidak diisi'} · pH: ${draft.phValue ?? 'Tidak diisi'} · Ganti air: ${draft.waterChangeDaysAgo ?? 'Tidak diisi'} hari · Volume: ${draft.volumeL ?? 'Tidak diisi'} L</p></div>`;
      }

      body += `<div class="toolbar" style="margin-top:16px">${step > 0 ? '<button type="button" id="back">Kembali</button>' : ''}${step < 3 ? '<button type="button" id="next" class="primary">Lanjut</button>' : '<button type="button" id="run" class="primary">Lihat hasil</button>'}</div>`;
      out.innerHTML = progress + body;
      bind();
    }

    function bind() {
      document.querySelectorAll('[data-symptom]').forEach(element => element.addEventListener('change', () => {
        draft.symptoms = [...document.querySelectorAll('[data-symptom]:checked')].map(item => item.dataset.symptom);
      }));
      document.querySelectorAll('[data-disease]').forEach(element => element.addEventListener('change', () => {
        draft.diseaseSigns = [...document.querySelectorAll('[data-disease]:checked')].map(item => item.dataset.disease);
      }));

      document.querySelectorAll('[data-fact]').forEach(element => {
        const sync = () => {
          const key = element.dataset.fact;
          if (key === 'lastMoveDaysAgo') draft[key] = element.value === '' ? null : Number(element.value);
          else if (key === 'fishLabel') draft[key] = element.value;
          else draft[key] = element.value === '' ? null : element.value;
        };
        element.addEventListener(element.type === 'text' ? 'input' : 'change', sync);
      });

      document.querySelectorAll('input[id$="-skip"]').forEach(element => element.addEventListener('change', () => {
        const key = element.id.replace('-skip', '');
        const input = document.getElementById(key);
        if (element.checked) {
          draft[key] = null;
          if (input) input.value = '';
        } else if (input) {
          input.focus();
        }
      }));

      document.querySelectorAll('.field input[type="number"]').forEach(element => {
        const syncNumber = () => {
          const key = element.id;
          const skip = document.getElementById(key + '-skip');
          if (element.value.trim() === '') {
            draft[key] = null;
            return;
          }
          const number = Number(element.value);
          if (!Number.isFinite(number)) return;
          const cfg = S.store.getConfig();
          const ranges = {
            tempC: cfg.plausibleRanges.tempC,
            phValue: cfg.plausibleRanges.ph,
            waterChangeDaysAgo: cfg.plausibleRanges.daysAgo,
            volumeL: cfg.plausibleRanges.volumeL,
            ammoniaPpm: cfg.plausibleRanges.ppm,
            nitritePpm: cfg.plausibleRanges.ppm
          };
          const validation = SPC.validators.validateRange(key, number, ranges[key]);
          if (!validation.ok) {
            S.ui.modal(`<h2>Nilai perlu dikonfirmasi</h2><p>${S.ui.esc(validation.reason)}. Jika yakin benar, konfirmasi untuk memakai nilai ini. Jika tidak, nilai diperlakukan tidak diketahui.</p><div class="toolbar"><button type="button" id="confirm-unverified">Nilai ini benar</button><button type="button" id="cancel-unverified">Tidak diketahui</button></div>`);
            document.getElementById('confirm-unverified').onclick = () => {
              unverified[key] = true; draft[key] = number;
              if (skip) skip.checked = false;
              S.ui.closeModal();
            };
            document.getElementById('cancel-unverified').onclick = () => {
              draft[key] = null; element.value = '';
              if (skip) skip.checked = true;
              unverified[key] = false;
              S.ui.closeModal();
            };
          } else {
            draft[key] = number;
            if (skip) skip.checked = false;
          }
        };
        element.addEventListener('input', syncNumber);
        element.addEventListener('change', syncNumber);
      });

      const next = document.getElementById('next');
      if (next) next.onclick = () => {
        if (step === 1 && !draft.symptoms.length) {
          S.ui.toast('Pilih minimal satu gejala.', 'danger');
          return;
        }
        step += 1;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };

      const back = document.getElementById('back');
      if (back) back.onclick = () => {
        step -= 1;
        render();
      };

      const run = document.getElementById('run');
      if (run) run.onclick = execute;
    }

    function execute() {
      try {
        const kb = S.store.getKB();
        const cfg = S.store.getConfig();
        const settings = S.store.getSettings();
        const engineSeed = Object.assign({}, kb, { config: cfg, causeRules: [] });
        const result = SPC.engine.run(draft, engineSeed, settings.mode);
        const record = {
          id: 'draft-' + Date.now(),
          createdAt: new Date().toISOString(),
          fishLabel: draft.fishLabel || '',
          fishVariety: draft.fishVariety || '',
          facts: JSON.parse(JSON.stringify(draft)),
          result: { severity: result.severity, flags: result.flags, causes: result.causes, recommendations: [] },
          kbVersion: kb.kbVersion,
          engineMode: settings.mode,
          configSnapshot: JSON.parse(JSON.stringify(cfg)),
          trace: result.trace || []
        };
        let recommendations = kb.recommendations || [];
        const causes = result.causes.map(cause => cause.code);
        recommendations = recommendations.filter(item => settings.mode === 'ketat'
          ? item.status === 'disetujui'
          : ['disetujui', 'draft', 'perlu_validasi'].includes(item.status));
        recommendations = recommendations.filter(item => item.id === 'RC-04' || item.causeCodes.some(code => causes.includes(code)));
        record.result.recommendations = recommendations;
        sessionStorage.setItem('spc.v1.draft', JSON.stringify(record));
        location.hash = '#/hasil/draft';
      } catch (error) {
        console.error(error);
        S.ui.toast('Hasil belum dapat dibuat. Periksa jawaban lalu coba lagi.', 'danger');
      }
    }

    render();
  };
})(window.SPC);