import fs from 'fs';
import path from 'path';
import { getAllLiveCultureScenes } from '../src/data/cultureScenes';
import { ALL_CULINARY_DISHES } from '../src/data/culinaryBook';
import { getStageCulture } from '../src/data/cultureIndonesia';
import { getStageLandmarkSites } from '../src/data/indonesiaLandmarks';
import { LEVELS } from '../src/data/levels';
import {
  cariPemeranSuara,
  type SupertonicVoiceCode,
} from '../src/data/pemeranSuara';
import {
  buildFriendConversation,
  buildMentorConversation,
  getBossEmotionalStances,
  getFieldEnemyEmotionalStances,
  pickIslandCompanion,
} from '../src/data/socialEmotions';
import { STAGE_STORIES, STORY_CHAPTERS } from '../src/data/story';
import { ALL_TRADITIONAL_ATTIRES, getAttirePartsForStyle } from '../src/data/traditionalAttire';

interface ScriptRow {
  id_audio: string;
  stage: string;
  nama_karakter: string;
  jenis_suara: string;
  kode_suara: SupertonicVoiceCode;
  emosi: string;
  catatan: string;
  teks: string;
  teks_baca: string;
}

interface LicenseRow {
  nama_file: string;
  judul: string;
  pembuat: string;
  tautan_sumber: string;
  lisensi: string;
}

function csvEscape(value: string): string {
  const clean = value.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (/[",]/.test(clean)) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

function formatStage(levelNum: number): string {
  return `stage${String(levelNum).padStart(2, '0')}`;
}

function sanitizeIdPart(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function voiceTypeLabel(
  peran: string,
  jenisKelamin: 'laki-laki' | 'perempuan'
): string {
  return `${peran}_${jenisKelamin}`;
}

/** Converts integer 0..9999 into natural Indonesian spoken words for teks_baca. */
function numberToIndonesianWords(n: number): string {
  if (!Number.isFinite(n) || n < 0) return String(n);
  const units = [
    'nol',
    'satu',
    'dua',
    'tiga',
    'empat',
    'lima',
    'enam',
    'tujuh',
    'delapan',
    'sembilan',
    'sepuluh',
    'sebelas',
  ];
  if (n < 12) return units[n];
  if (n < 20) return `${units[n - 10]} belas`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const rem = n % 10;
    return rem === 0 ? `${units[tens]} puluh` : `${units[tens]} puluh ${units[rem]}`;
  }
  if (n < 200) {
    const rem = n - 100;
    return rem === 0 ? 'seratus' : `seratus ${numberToIndonesianWords(rem)}`;
  }
  if (n < 1000) {
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;
    return rem === 0
      ? `${units[hundreds]} ratus`
      : `${units[hundreds]} ratus ${numberToIndonesianWords(rem)}`;
  }
  if (n < 2000) {
    const rem = n - 1000;
    return rem === 0 ? 'seribu' : `seribu ${numberToIndonesianWords(rem)}`;
  }
  if (n < 10000) {
    const thousands = Math.floor(n / 1000);
    const rem = n % 1000;
    return rem === 0
      ? `${units[thousands]} ribu`
      : `${units[thousands]} ribu ${numberToIndonesianWords(rem)}`;
  }
  return String(n);
}

/**
 * Removes `{hero}` (player name placeholder) so spoken `teks_baca` sounds completely natural
 * in Indonesian without ever reading `{hero}` aloud, while `teks` preserves the subtitle.
 */
function stripHeroPlaceholderNaturally(raw: string): string {
  let t = raw;
  // Specific natural Indonesian rewrites containing {hero}
  t = t.replace(/pelajar kecil seperti\s*\{hero\}/gi, 'pelajar kecil sepertimu');
  t = t.replace(/,\s*Nak\s*\{hero\}([!?.,]?)/gi, '$1');
  t = t.replace(/\bNak\s*\{hero\},\s*/gi, '');
  t = t.replace(/\bHei\s*\{hero\},\s*/gi, 'Hei, ');
  t = t.replace(/\bAyo\s*\{hero\},\s*/gi, 'Ayo, ');
  t = t.replace(/,\s*\{hero\}(?=[!?.])/g, '');
  t = t.replace(/,\s*\{hero\},\s*/g, ', ');
  t = t.replace(/\b(terima kasih|kamu|siap|mantap|sama-sama|wah|halo)\s+\{hero\}([!?.,]?)/gi, '$1$2');
  t = t.replace(/^\s*\{hero\},\s*/g, '');
  t = t.replace(/([.!?]\s+)\{hero\},\s*/g, '$1');
  t = t.replace(/\s*\{hero\}\s*/g, ' ');

  // Clean up stray punctuation / capitalization after removal
  t = t.replace(/\s+([,.;!?])/g, '$1');
  t = t.replace(/,\s*([!?.])/g, '$1');
  t = t.replace(/^,\s*/, '');
  t = t.replace(/\s+/g, ' ').trim();
  if (t.length > 0 && /^[a-z]/.test(t)) {
    t = t[0].toUpperCase() + t.slice(1);
  }
  return t;
}

/**
 * Generates Indonesian pronunciation spelling (teks_baca) for TTS while keeping original teks for subtitles.
 */
function buildTeksBaca(rawText: string): string {
  let t = stripHeroPlaceholderNaturally(rawText).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();

  // Punctuation & symbols to spoken Indonesian
  t = t.replace(/\s*&\s*/g, ' dan ');
  t = t.replace(/\s*·\s*/g, ', ');
  t = t.replace(/\s*\/\s*/g, ', ');
  t = t.replace(/(\d+)\s*%/g, (_, num) => `${numberToIndonesianWords(Number(num))} persen`);
  t = t.replace(/(\d+)\s*°/g, (_, num) => `${numberToIndonesianWords(Number(num))} derajat`);
  t = t.replace(/(\d+)\s*[×xX]\b/g, (_, num) => `${numberToIndonesianWords(Number(num))} kali`);
  t = t.replace(/\b(\d+)\s*[–-]\s*(\d+)\b/g, (_, a, b) => {
    return `${numberToIndonesianWords(Number(a))} sampai ${numberToIndonesianWords(Number(b))}`;
  });
  t = t.replace(/\b(\d+)\s*KM\b/gi, (_, num) => `${numberToIndonesianWords(Number(num))} kilometer`);
  t = t.replace(/\b(\d+)\s*m\b/g, (_, num) => `${numberToIndonesianWords(Number(num))} meter`);
  t = t.replace(/\bRp\.?\s*(\d+)\b/gi, (_, num) => `${numberToIndonesianWords(Number(num))} rupiah`);

  // Common Indonesian abbreviations & game acronyms
  const abbrMap: Array<[RegExp, string]> = [
    [/\b3D\b/g, 'tiga dimensi'],
    [/\b2D\b/g, 'dua dimensi'],
    [/\bSD\b/g, 'es de'],
    [/\bSMP\b/g, 'es em pe'],
    [/\bNTT\b/g, 'en te te'],
    [/\bNTB\b/g, 'en te be'],
    [/\bDKI\b/g, 'de ka i'],
    [/\bDIY\b/g, 'de i ye'],
    [/\bNKRI\b/g, 'en ka er i'],
    [/\bHP\b/g, 'ha pe'],
    [/\bSP\b/g, 'es pe'],
    [/\bXP\b/g, 'eks pe'],
    [/\bKM\b/g, 'kilometer'],
  ];
  for (const [rx, rep] of abbrMap) {
    t = t.replace(rx, rep);
  }

  // Remaining standalone integers (0..9999)
  t = t.replace(/\b(\d{1,4})\b/g, (_, num) => numberToIndonesianWords(Number(num)));

  // Normalize dashes & spacing
  t = t.replace(/[–—]/g, ', ').replace(/\s+/g, ' ').replace(/\s+([,.;!?])/g, '$1').trim();
  return t;
}

/**
 * Detects regional greetings & regional-language sentences across Indonesia so they are marked REKAM_MANUSIA.
 */
const REGIONAL_GREETING_OR_PHRASE_RX =
  /\b(saleum\s+teuka|peue\s+haba|teurimong\s+geunaseh|horas|mejuah[\s-]juah|baa\s+kaba|salamaik\s+datang|rancak\s+bana|dunsanak|apo\s+kabar|lemak\s+nian|dulur|kumaha\s+damang|sampurasun|rampes|sae\s+pisan|geulis\s+pisan|merdu\s+pisan|wilujeng|cakep\s+bener|sugeng\s+rawuh|matur\s+nuwun|sami[\s-]sami|piye\s+kabare|apik,?\s*rek|jos\s+tenan|sakalangkong|om\s+swastiastu|matur\s+suksma|suksma|punapi\s+gatra|rahajeng|berembe\s+kabar|solah\s+gati|tabe|tabea|flobamora|adil\s+ka['’]?\s*talino|bacuramin\s+ka['’]?\s*saruga|apa\s+habar|bungas\s+banar|nyaman\s+banar|ulun\s+handak|tarima\s+kasih|sanak|tanah\s+etam|aga\s+kareba|ewako|makanja\s+ladde|kurre\s+sumanga|melo\s+tangbara|sitou\s+timou\s+tumou\s+tou|mapalus|dangke|kinaonak|amole|wa\s+wa\s+wa|syalom|salama['’]?|salamat|mejuah|nua|ale\s+rasa\s+beta\s+rasa|bahasa\s+aceh|bahasa\s+batak|bahasa\s+minang|bahasa\s+palembang|bahasa\s+betawi|bahasa\s+sunda|bahasa\s+jawa|bahasa\s+madura|bahasa\s+bali|bahasa\s+sasak|bahasa\s+manggarai|bahasa\s+sumba|bahasa\s+rote|bahasa\s+dayak|bahasa\s+banjar|bahasa\s+kutai|bahasa\s+bugis|bahasa\s+makassar|bahasa\s+toraja|bahasa\s+minahasa)\b/i;

function shouldRecordHuman(idAudio: string, text: string): boolean {
  const lowerId = idAudio.toLowerCase();
  if (
    lowerId.endsWith('_sapa') ||
    lowerId.endsWith('_sapa_dekat') ||
    lowerId.endsWith('_salam_awal') ||
    lowerId.includes('_sapaan')
  ) {
    return true;
  }
  return REGIONAL_GREETING_OR_PHRASE_RX.test(text);
}

function main() {
  const scriptRows: ScriptRow[] = [];
  const seenKey = new Set<string>();
  const missingSpeakers = new Set<string>();

  const pushScript = (input: {
    id_audio: string;
    stage: string;
    nama_karakter: string;
    emosi: string;
    teks: string;
    teksBacaOverride?: string;
    forceHuman?: boolean;
  }) => {
    const idClean = input.id_audio.trim().replace(/^\/+/, '');
    const fullId = idClean.includes('/') ? idClean : `${input.stage}/${idClean}`;
    if (!idClean || !input.teks.trim() || seenKey.has(fullId)) return;
    seenKey.add(fullId);

    const pemeran = cariPemeranSuara(input.nama_karakter);
    if (!pemeran) {
      missingSpeakers.add(input.nama_karakter);
      throw new Error(`Pemeran belum terdaftar di src/data/pemeranSuara.ts: "${input.nama_karakter}" (${fullId})`);
    }

    const isHuman = Boolean(input.forceHuman || shouldRecordHuman(fullId, input.teks));
    const teksBaca = buildTeksBaca(input.teksBacaOverride ?? input.teks);

    scriptRows.push({
      id_audio: fullId,
      stage: fullId.split('/')[0],
      nama_karakter: pemeran.nama,
      jenis_suara: voiceTypeLabel(pemeran.peran, pemeran.jenisKelamin),
      kode_suara: pemeran.kodeSuara,
      emosi: input.emosi,
      catatan: isHuman ? 'REKAM_MANUSIA' : '',
      teks: input.teks,
      teks_baca: teksBaca,
    });
  };

  /**
   * Emits BOTH `_putra` (Pemain Putra, M3) and `_putri` (Pemain Putri, F3) versions
   * for every player sentence (Requirement 15).
   */
  const pushHeroPair = (input: {
    baseId: string;
    stage: string;
    emosi: string;
    teks: string;
    teksBacaOverride?: string;
    forceHuman?: boolean;
  }) => {
    const cleanBase = input.baseId.trim().replace(/_(putra|putri)$/, '');
    pushScript({
      id_audio: `${cleanBase}_putra`,
      stage: input.stage,
      nama_karakter: 'Pemain Putra',
      emosi: input.emosi,
      teks: input.teks,
      teksBacaOverride: input.teksBacaOverride,
      forceHuman: input.forceHuman,
    });
    pushScript({
      id_audio: `${cleanBase}_putri`,
      stage: input.stage,
      nama_karakter: 'Pemain Putri',
      emosi: input.emosi,
      teks: input.teks,
      teksBacaOverride: input.teksBacaOverride,
      forceHuman: input.forceHuman,
    });
  };

  // =========================================================================
  // 1. LIVE CULTURE SCENES (Stages 1–4: Rumah Adat, Situs Ikonik, Sanggar Busana, Aksi Khas, Warung & Quiz)
  // =========================================================================
  getAllLiveCultureScenes().forEach((liveScene) => {
    const st = formatStage(liveScene.level);
    pushScript({
      id_audio: liveScene.proximityAudioId,
      stage: st,
      nama_karakter: liveScene.guideName,
      emosi: 'warm',
      teks: liveScene.proximityGreeting,
      forceHuman: true,
    });

    liveScene.steps.forEach((step) => {
      pushScript({
        id_audio: step.audioId,
        stage: st,
        nama_karakter: step.pembicara,
        emosi: step.emosi,
        teks: step.teks,
        forceHuman: step.aksiPemain.tipe === 'sapaan_daerah',
      });

      if (step.aksiPemain.tipe === 'pilih_balasan') {
        step.aksiPemain.pilihan.forEach((opt) => {
          pushScript({
            id_audio: opt.audioIdBalasan,
            stage: st,
            nama_karakter: step.pembicara,
            emosi: opt.emosiBalasan,
            teks: opt.balasanPemandu,
          });
        });
      } else if (step.aksiPemain.tipe === 'sapaan_daerah') {
        pushScript({
          id_audio: step.aksiPemain.audioIdPujian,
          stage: st,
          nama_karakter: step.pembicara,
          emosi: 'proud',
          teks: step.aksiPemain.balasanPujian,
          forceHuman: true,
        });
      } else if (
        step.aksiPemain.tipe === 'tari_tortor' ||
        step.aksiPemain.tipe === 'susun_songket' ||
        step.aksiPemain.tipe === 'balik_kerak_telor' ||
        step.aksiPemain.tipe === 'main_angklung' ||
        step.aksiPemain.tipe === 'membatik_canting' ||
        step.aksiPemain.tipe === 'gerak_relief' ||
        step.aksiPemain.tipe === 'kenal_kluwek' ||
        step.aksiPemain.tipe === 'tari_bali' ||
        step.aksiPemain.tipe === 'tenun_irama' ||
        step.aksiPemain.tipe === 'main_sasando' ||
        step.aksiPemain.tipe === 'bayangan_khatulistiwa' ||
        step.aksiPemain.tipe === 'belanja_perahu_banjar' ||
        step.aksiPemain.tipe === 'petik_sape' ||
        step.aksiPemain.tipe === 'layar_phinisi' ||
        step.aksiPemain.tipe === 'warna_passura' ||
        step.aksiPemain.tipe === 'observasi_bunaken' ||
        step.aksiPemain.tipe === 'papeda_rempah_maluku' ||
        step.aksiPemain.tipe === 'perahu_cenderawasih_raja_ampat' ||
        step.aksiPemain.tipe === 'bakar_batu_baliem' ||
        step.aksiPemain.tipe === 'ukir_asmat'
      ) {
        pushScript({
          id_audio: step.aksiPemain.audioIdPujian,
          stage: st,
          nama_karakter: step.pembicara,
          emosi: 'proud',
          teks: step.aksiPemain.balasanPujian,
        });
      } else if (step.aksiPemain.tipe === 'sapaan_pulau_nusantara') {
        step.aksiPemain.wilayahList.forEach((wilayah) => {
          pushScript({
            id_audio: wilayah.audioIdSapaan,
            stage: st,
            nama_karakter: wilayah.namaPemandu,
            emosi: 'happy',
            teks: wilayah.sapaanDaerah,
            forceHuman: true,
          });
        });
        pushScript({
          id_audio: step.aksiPemain.audioIdPujian,
          stage: st,
          nama_karakter: step.pembicara,
          emosi: 'proud',
          teks: step.aksiPemain.balasanPujian,
        });
      }
    });

    // Sanggar Busana parts for putra, putri, and hijab for this stage
    ALL_TRADITIONAL_ATTIRES.filter((attire) => attire.stageLevel === liveScene.level).forEach((attire) => {
      const attireGuideName = attire.guideSpeakerName ?? liveScene.guideName;
      const styles: Array<'putra' | 'putri' | 'hijab'> = ['putra', 'putri', 'hijab'];
      styles.forEach((style) => {
        const parts = getAttirePartsForStyle(attire.id, style);
        parts.forEach((part) => {
          pushScript({
            id_audio: part.audioId,
            stage: st,
            nama_karakter: attireGuideName,
            emosi: 'warm',
            teks: part.introText,
          });
          pushScript({
            id_audio: `${part.audioId}_fit`,
            stage: st,
            nama_karakter: attireGuideName,
            emosi: 'proud',
            teks: part.fittedPraise,
          });
          pushScript({
            id_audio: `${part.audioId}_hint`,
            stage: st,
            nama_karakter: attireGuideName,
            emosi: 'warm',
            teks: part.wrongZoneHint,
          });
          pushScript({
            id_audio: `${part.audioId}_order`,
            stage: st,
            nama_karakter: attireGuideName,
            emosi: 'warm',
            teks: `Yuk kita pasang ${part.name} dulu satu per satu ya!`,
          });
        });

        pushScript({
          id_audio: `${attire.mirrorAudioPrefix}_${style}`,
          stage: st,
          nama_karakter: attireGuideName,
          emosi: 'proud',
          teks: attire.mirrorPraise[style],
        });
      });
    });

    // Warung ingredients & 4 cooking steps for this stage
    ALL_CULINARY_DISHES.filter((dish) => dish.stageLevel === liveScene.level).forEach((dish) => {
      const dishStage = formatStage(dish.stageLevel);
      dish.ingredients.forEach((ing) => {
        pushScript({
          id_audio: ing.audioId,
          stage: dishStage,
          nama_karakter: dish.chefName,
          emosi: 'warm',
          teks: ing.aromaTasteSentence,
        });
      });
      dish.cookingSteps.forEach((cs) => {
        pushScript({
          id_audio: cs.audioId,
          stage: dishStage,
          nama_karakter: dish.chefName,
          emosi: 'warm',
          teks: cs.guidePrompt,
        });
        pushScript({
          id_audio: cs.doneAudioId,
          stage: dishStage,
          nama_karakter: dish.chefName,
          emosi: 'proud',
          teks: cs.donePraise,
        });
      });
    });

    // Live Culture Quiz lines (Benar/Salah diputar berurutan sebelum quiz_fb_<id>!)
    const stageSites = getStageLandmarkSites(liveScene.level);
    stageSites.traditionalHouse.reviewQuestions.forEach((q, idx) => {
      pushScript({
        id_audio: `quiz_q_${q.id}`,
        stage: st,
        nama_karakter: liveScene.guideName,
        emosi: 'warm',
        teks: `Soal ${idx + 1}: ${q.question}`,
      });
      pushScript({
        id_audio: `quiz_fb_${q.id}`,
        stage: st,
        nama_karakter: liveScene.guideName,
        emosi: 'warm',
        teks: q.explanation,
      });
    });

    // Skor kuis hanya tampil di subtitle, tidak dibacakan di teks_baca (Requirement 7)
    const closingText =
      liveScene.level === 1
        ? 'Terima kasih sudah berkunjung ke Rumoh Aceh! Sampai jumpa di petualangan berikutnya.'
        : liveScene.selesaiTeks;
    pushScript({
      id_audio: liveScene.selesaiAudioId,
      stage: st,
      nama_karakter: liveScene.guideName,
      emosi: 'proud',
      teks: closingText,
      teksBacaOverride: closingText,
    });
  });

  // =========================================================================
  // 2. STORY CHAPTER PROLOGUES (StoryModal — Bab 1 s.d. Bab 4)
  // =========================================================================
  STORY_CHAPTERS.forEach((chapter) => {
    chapter.prologueLines.forEach((line) => {
      if (!line.audioId) return;
      const emosi = line.speakerType === 'boss' ? 'angry' : line.speakerType === 'hero' ? 'excited' : 'warm';
      if (line.speakerType === 'hero') {
        pushHeroPair({
          baseId: line.audioId,
          stage: 'umum',
          emosi,
          teks: line.text,
        });
      } else {
        pushScript({
          id_audio: line.audioId,
          stage: 'umum',
          nama_karakter: line.speaker,
          emosi,
          teks: line.text,
        });
      }
    });
  });

  // =========================================================================
  // 3. FIELD SKIRMISHES (Exploration3D — Musuh Lapangan Umum)
  // =========================================================================
  pushScript({
    id_audio: 'umum/musuh_hadang_perompak',
    stage: 'umum',
    nama_karakter: 'Penjahat Perompak',
    emosi: 'angry',
    teks: 'Heh, pelajar berseragam! Berani sekali kamu melintasi pulau ini! Tunjukkan kecerdasanmu kalau memang tangguh!',
  });
  pushScript({
    id_audio: 'umum/musuh_hadang_monster',
    stage: 'umum',
    nama_karakter: 'Monster Pulau',
    emosi: 'angry',
    teks: 'Grrr! Aku penjaga jalur pulau ini! Hanya penjelajah berhati berani yang boleh lewat!',
  });
  pushScript({
    id_audio: 'umum/musuh_hadang_hewan',
    stage: 'umum',
    nama_karakter: 'Hewan Liar',
    emosi: 'angry',
    teks: 'Graaa! Jangan gentar, atur napas dan hadapi tantangan di jalur ini!',
  });

  const fieldStances = getFieldEnemyEmotionalStances('lawan');
  fieldStances.forEach((stance) => {
    if (stance.heroAudioId) {
      const cleanHeroLine =
        stance.id === 'berani'
          ? 'Aku tidak takut padamu! Dengan ilmu dan keberanian, aku pasti menang!'
          : stance.id === 'empati'
          ? 'Tenanglah, aku datang dengan damai untuk belajar dan menjaga pulau ini!'
          : stance.heroSpokenLine;
      pushHeroPair({
        baseId: stance.heroAudioId,
        stage: 'umum',
        emosi: stance.id === 'empati' ? 'warm' : 'excited',
        teks: cleanHeroLine,
      });
    }
    if (stance.enemyReactionAudioId) {
      const cleanEnemyLine =
        stance.id === 'berani'
          ? 'Ghh! Tatapan matamu tajam sekali, aku mulai gentar menghadapi keberanianmu!'
          : stance.id === 'empati'
          ? 'Hmm? Suaramu begitu tenang. Amarahku sedikit mereda.'
          : 'Cih! Kamu tidak panik sedikit pun?! Rasakan tantanganku!';
      pushScript({
        id_audio: stance.enemyReactionAudioId,
        stage: 'umum',
        nama_karakter: 'Penjahat Perompak',
        emosi: stance.enemyVoiceEmotion,
        teks: cleanEnemyLine,
      });
    }
  });

  pushHeroPair({
    baseId: 'umum/musuh_menang',
    stage: 'umum',
    emosi: 'excited',
    teks: 'Berhasil! Lawan berhasil kita kalahkan!',
  });
  pushScript({
    id_audio: 'umum/musuh_salah',
    stage: 'umum',
    nama_karakter: 'Penjahat Perompak',
    emosi: 'angry',
    teks: 'Heh, jawabanmu meleset! Rasakan seranganku!',
  });

  // =========================================================================
  // 4. ALL 20 STAGES: Quiz Prefix, Boss Battle, Story Briefing, CultureModal,
  //    & ExplorationDialogueModal (Friend & Mentor).
  //    (LandmarkVisitModal sengaja dilewati karena akan diganti adegan hidup.)
  // =========================================================================
  LEVELS.forEach((lvl) => {
    const st = formatStage(lvl.level);
    const pad = String(lvl.level).padStart(2, '0');
    const culture = getStageCulture(lvl.level);
    const sites = getStageLandmarkSites(lvl.level);
    const guideName = sites.traditionalHouse.guideName;

    // 4a. Prefix Benar / Salah kuis oleh pemandu tiap stage (Requirement 6)
    pushScript({
      id_audio: `s${pad}_kuis_benar`,
      stage: st,
      nama_karakter: guideName,
      emosi: 'proud',
      teks: 'Benar sekali!',
    });
    pushScript({
      id_audio: `s${pad}_kuis_salah`,
      stage: st,
      nama_karakter: guideName,
      emosi: 'warm',
      teks: 'Belum tepat, tidak apa-apa!',
    });

    // 4b. BossBattle3D: mulai, murka, kalah, dan 3 sikap emosional
    pushScript({
      id_audio: `s${pad}_boss_mulai`,
      stage: st,
      nama_karakter: lvl.bossName,
      emosi: 'angry',
      teks: lvl.bossQuoteStart,
    });
    pushScript({
      id_audio: `s${pad}_boss_murka`,
      stage: st,
      nama_karakter: lvl.bossName,
      emosi: 'angry',
      teks: `Tidak mungkin! ${lvl.bossName} tidak akan kalah begitu saja! Rasakan kekuatan penuhku!`,
    });
    pushScript({
      id_audio: `s${pad}_boss_kalah`,
      stage: st,
      nama_karakter: lvl.bossName,
      emosi: 'sad',
      teks: lvl.bossQuoteDefeat,
    });

    const defaultCompanion = pickIslandCompanion('SD', 'putra', lvl.level);
    const bossStances = getBossEmotionalStances(
      lvl.bossName,
      '{hero}',
      defaultCompanion.meta.name,
      lvl.level
    );
    bossStances.forEach((stance) => {
      if (stance.heroAudioId) {
        const heroBaca =
          stance.id === 'sahabat'
            ? `Sahabat! Pinjamkan semangat persahabatan kita untuk melawan ${lvl.bossName}!`
            : stance.heroSpokenLine;
        pushHeroPair({
          baseId: stance.heroAudioId,
          stage: st,
          emosi: stance.id === 'empati' ? 'warm' : 'excited',
          teks: stance.heroSpokenLine,
          teksBacaOverride: heroBaca,
        });
      }
      if (stance.enemyReactionAudioId) {
        const reactSpeaker = stance.id === 'sahabat' ? defaultCompanion.meta.name : lvl.bossName;
        const reactBaca =
          stance.id === 'sahabat'
            ? 'Ayo, aku selalu mendukungmu dari tepi arena! Kamu pasti menang!'
            : stance.enemyReactionLine;
        pushScript({
          id_audio: stance.enemyReactionAudioId,
          stage: st,
          nama_karakter: reactSpeaker,
          emosi: stance.enemyVoiceEmotion,
          teks: stance.enemyReactionLine,
          teksBacaOverride: reactBaca,
        });
      }
    });

    // 4c. StoryModal: Stage Story Briefings
    const story = STAGE_STORIES[lvl.level];
    if (story) {
      story.briefingLines.forEach((line) => {
        if (!line.audioId) return;
        const emosi = line.speakerType === 'boss' ? 'angry' : line.speakerType === 'hero' ? 'excited' : 'warm';
        if (line.speakerType === 'hero') {
          pushHeroPair({
            baseId: line.audioId,
            stage: st,
            emosi,
            teks: line.text,
          });
        } else {
          pushScript({
            id_audio: line.audioId,
            stage: st,
            nama_karakter: line.speaker,
            emosi,
            teks: line.text,
          });
        }
      });
    }

    // 4d. CultureModal: Atlas + CulturalPavilion (3 adegan, 6 balasan, & kuis budaya)
    pushScript({
      id_audio: `s${pad}_atlas_panduan`,
      stage: st,
      nama_karakter: guideName,
      emosi: 'warm',
      teks: `${culture.greetingPhrase}! Saya ${guideName}. Selamat mengenal budaya ${culture.tribeName} di ${culture.locationTitle}. Pakaian adat kami adalah ${culture.traditionalClothing}, rumah adat kami ${culture.traditionalHouse}, dan makanan khas yang wajib dicoba adalah ${culture.traditionalFood}. ${culture.foodDetail}`,
    });
    pushScript({
      id_audio: `s${pad}_atlas_sapaan`,
      stage: st,
      nama_karakter: guideName,
      emosi: 'warm',
      teks: `${culture.greetingPhrase}. Artinya ${culture.greetingMeaning}`,
      forceHuman: true,
    });

    pushScript({
      id_audio: `s${pad}_budaya_bahasa`,
      stage: st,
      nama_karakter: guideName,
      emosi: 'warm',
      teks: `${culture.greetingPhrase}, {hero}! Saya ${guideName}. Selamat datang di ${culture.locationTitle}! Masyarakat ${culture.tribeName} menuturkan ${culture.languageName}. Ucapan "${culture.greetingPhrase}" artinya "${culture.greetingMeaning}". ${culture.languageNote}`,
    });
    pushScript({
      id_audio: `s${pad}_budaya_pakaian`,
      stage: st,
      nama_karakter: guideName,
      emosi: 'warm',
      teks: `Sekarang lihatlah keanggunan pakaian adat kami, yaitu ${culture.traditionalClothing}. ${culture.clothingDetail} Masyarakat ${culture.tribeName} juga memiliki rumah adat ${culture.traditionalHouse}. ${culture.culturalFact}`,
    });
    pushScript({
      id_audio: `s${pad}_budaya_kuliner`,
      stage: st,
      nama_karakter: guideName,
      emosi: 'warm',
      teks: `Bagian paling lezat dari perjalanan kita adalah makanan khas lokal ${culture.traditionalFood}! ${culture.foodDetail} Kalau kamu berkunjung ke ${culture.locationTitle}, wajib mencicipi ${culture.traditionalFood} ya!`,
    });

    const pavilionReplies = [
      {
        id: 'greet_back',
        hero: `${culture.greetingPhrase}, ${guideName}! Ceritakan tentang pakaian adat ${culture.traditionalClothing} dan rumah adatnya dong!`,
        guide: `Wah, ramah sekali kamu {hero}! Yuk kita saksikan tayangan ${culture.traditionalClothing} dan ${culture.traditionalHouse}!`,
      },
      {
        id: 'jump_food',
        hero: `Seru banget bahasanya! Kalau makanan khas yang paling terkenal di ${culture.locationTitle} apa, ${guideName}?`,
        guide: `Haha, sudah penasaran dengan kulinernya ya! Mari kita lihat sajian khas ${culture.traditionalFood}!`,
      },
      {
        id: 'to_food',
        hero: `Keren sekali ${culture.traditionalClothing}! Sekarang aku mau kenal makanan khas ${culture.traditionalFood} dari ${culture.tribeName}!`,
        guide: `Siap, {hero}! Mari kita cicipi kisahnya di tayangan kuliner ${culture.traditionalFood}!`,
      },
      {
        id: 'to_quiz_mid',
        hero: `Aku sudah kenal budaya ${culture.tribeName}! Ayo uji pengetahuanku lewat tantangan budaya!`,
        guide: `Mantap, {hero}! Mari kita mulai tantangan budaya ${culture.tribeName}!`,
      },
      {
        id: 'praise_and_quiz',
        hero: `Wah, ${culture.traditionalFood} terdengar lezat sekali! Terima kasih ${guideName}, aku siap menjawab tantangan budaya!`,
        guide: `Sama-sama, {hero}! Ayo buktikan kecintaanmu pada budaya ${culture.tribeName} di tantangan berikut!`,
      },
      {
        id: 'replay_culture',
        hero: `Aku mau menonton ulang pengenalan bahasa dan budaya ${culture.tribeName} dari awal!`,
        guide: `Dengan senang hati, {hero}! Mari kita putar kembali dari adegan pertama.`,
      },
    ];
    pavilionReplies.forEach((rep) => {
      pushHeroPair({
        baseId: `${st}/s${pad}_budaya_h_${rep.id}`,
        stage: st,
        emosi: 'excited',
        teks: rep.hero,
      });
      pushScript({
        id_audio: `s${pad}_budaya_g_${rep.id}`,
        stage: st,
        nama_karakter: guideName,
        emosi: 'happy',
        teks: rep.guide,
      });
    });

    culture.culturalQuestions.forEach((q) => {
      const qSlug = sanitizeIdPart(q.id);
      pushScript({
        id_audio: `s${pad}_budaya_q_${qSlug}`,
        stage: st,
        nama_karakter: guideName,
        emosi: 'warm',
        teks: q.question,
      });
      pushScript({
        id_audio: `s${pad}_budaya_fb_${qSlug}`,
        stage: st,
        nama_karakter: guideName,
        emosi: 'warm',
        teks: q.explanation,
      });
    });

    // 4e. ExplorationDialogueModal: Friend & Mentor Conversations
    const friendConv = buildFriendConversation('{hero}', defaultCompanion, lvl, culture);
    if (friendConv.openingAudioId) {
      pushScript({
        id_audio: friendConv.openingAudioId,
        stage: st,
        nama_karakter: defaultCompanion.meta.name,
        emosi: friendConv.initialVoiceEmotion,
        teks: friendConv.openingLine,
      });
    }
    friendConv.choices.forEach((ch) => {
      if (ch.heroAudioId) {
        const heroCleanBaca = ch.heroSpokenLine.replaceAll(defaultCompanion.meta.name, 'Sahabat');
        pushHeroPair({
          baseId: ch.heroAudioId,
          stage: st,
          emosi: 'excited',
          teks: ch.heroSpokenLine,
          teksBacaOverride: heroCleanBaca,
        });
      }
      if (ch.partnerReplyAudioId) {
        pushScript({
          id_audio: ch.partnerReplyAudioId,
          stage: st,
          nama_karakter: defaultCompanion.meta.name,
          emosi: ch.partnerVoiceEmotion,
          teks: ch.partnerReply,
        });
      }
    });

    const mentorConv = buildMentorConversation(
      '{hero}',
      lvl,
      culture,
      'pelajaran',
      'ingatlah semangat belajar dengan teliti dan jujur!'
    );
    if (mentorConv.openingAudioId) {
      pushScript({
        id_audio: mentorConv.openingAudioId,
        stage: st,
        nama_karakter: lvl.npcName,
        emosi: mentorConv.initialVoiceEmotion,
        teks: mentorConv.openingLine,
        teksBacaOverride: `${culture.greetingPhrase}! Selamat datang di tanah ${culture.tribeName}, ${lvl.regionName}. Sebelum menantang ${lvl.bossName}, ingatlah pelajaranmu dengan teliti ya!`,
      });
    }
    mentorConv.choices.forEach((ch) => {
      if (ch.heroAudioId) {
        const heroCleanBaca =
          ch.id === 'respect'
            ? `Terima kasih banyak, ${lvl.npcName}! Saya akan mengingat pesan pelajaran dan menghormati adat ${culture.tribeName}.`
            : ch.heroSpokenLine;
        pushHeroPair({
          baseId: ch.heroAudioId,
          stage: st,
          emosi: 'excited',
          teks: ch.heroSpokenLine,
          teksBacaOverride: heroCleanBaca,
        });
      }
      if (ch.partnerReplyAudioId) {
        pushScript({
          id_audio: ch.partnerReplyAudioId,
          stage: st,
          nama_karakter: lvl.npcName,
          emosi: ch.partnerVoiceEmotion,
          teks: ch.partnerReply,
        });
      }
    });
  });

  // =========================================================================
  // 5. VALIDATION ASSERTIONS (Zero {hero} in teks_baca, Zero character code conflicts)
  // =========================================================================
  const heroLeak = scriptRows.filter((r) => r.teks_baca.includes('{hero}'));
  if (heroLeak.length > 0) {
    throw new Error(
      `Ditemukan {hero} yang masih tersisa di teks_baca (${heroLeak.length} baris): ${heroLeak[0].id_audio}`
    );
  }

  const charVoiceCheck = new Map<string, Set<string>>();
  for (const r of scriptRows) {
    const set = charVoiceCheck.get(r.nama_karakter) ?? new Set<string>();
    set.add(r.kode_suara);
    charVoiceCheck.set(r.nama_karakter, set);
  }
  for (const [charName, codes] of charVoiceCheck.entries()) {
    if (codes.size > 1) {
      throw new Error(`Karakter "${charName}" memiliki lebih dari 1 kode_suara: ${[...codes].join(', ')}`);
    }
  }

  // =========================================================================
  // 6. Build public/audio/LISENSI.csv (Honest attribution — ZERO fake URLs)
  // =========================================================================
  const licenseRows: LicenseRow[] = [
    {
      nama_file: 'internal/web-audio-synthesizer',
      judul: 'Efek Suara & Suasana Cadangan Web Audio',
      pembuat: 'Kode internal Odyssey Pelajar Nusantara',
      tautan_sumber: 'Dibangkitkan lokal di browser (tanpa berkas eksternal)',
      lisensi: 'Lisensi internal proyek (bebas hak cipta)',
    },
    {
      nama_file: 'studio-suara/supertonic-3 (dev-only)',
      judul: 'Model Suara AI Supertonic 3 (pembuat audio pra-rekam pengembang)',
      pembuat: 'Supertone OSS Archive',
      tautan_sumber:
        'https://huggingface.co/supertone-oss-archive/supertonic-3/tree/aafc6e32416a594460b32413efc49d7fe4ce6d46',
      lisensi: 'OpenRAIL-M (model) · MIT (kode web/helper.js)',
    },
  ];

  const ambienceSlots: Array<{ file: string; title: string }> = [
    { file: 'suasana/ombak.mp3', title: 'Suasana Ombak Pantai Nusantara' },
    { file: 'suasana/burung.mp3', title: 'Suasana Kicau Burung Hutan Tropis' },
    { file: 'suasana/hujan.mp3', title: 'Suasana Hujan Tropis' },
    { file: 'suasana/pasar.mp3', title: 'Suasana Keramaian Kampung & Pasar' },
    { file: 'suasana/api_dapur.mp3', title: 'Suasana Api Tungku & Wajan Warung' },
  ];

  ambienceSlots.forEach((slot) => {
    licenseRows.push({
      nama_file: slot.file,
      judul: slot.title,
      pembuat: 'Belum diunggah',
      tautan_sumber: '-',
      lisensi: 'Menunggu unggahan pengembang (wajib bebas hak cipta / CC0 / CC-BY)',
    });
  });

  LEVELS.forEach((lvl) => {
    const st = formatStage(lvl.level);
    licenseRows.push({
      nama_file: `musik/${st}.mp3`,
      judul: `Musik Daerah ${lvl.name} (${lvl.regionName})`,
      pembuat: 'Belum diunggah',
      tautan_sumber: '-',
      lisensi: 'Menunggu unggahan pengembang (wajib bebas hak cipta / CC0 / CC-BY)',
    });
  });

  LEVELS.forEach((lvl) => {
    const st = formatStage(lvl.level);
    licenseRows.push({
      nama_file: `${st}/*.mp3`,
      judul: `Audio Dialog Stage ${String(lvl.level).padStart(2, '0')} (${lvl.name})`,
      pembuat: 'Sebagian suara karakter dibuat dengan AI (Supertonic 3) & rekaman manusia untuk bahasa daerah',
      tautan_sumber: '-',
      lisensi: 'OpenRAIL-M (Supertonic 3) / Rekaman internal tim (lihat naskah.csv)',
    });
  });

  const outDir = path.resolve(process.cwd(), 'public', 'audio');
  fs.mkdirSync(outDir, { recursive: true });

  const naskahCsv = [
    'id_audio,stage,nama_karakter,jenis_suara,kode_suara,emosi,catatan,teks,teks_baca',
    ...scriptRows.map((r) =>
      [
        csvEscape(r.id_audio),
        csvEscape(r.stage),
        csvEscape(r.nama_karakter),
        csvEscape(r.jenis_suara),
        csvEscape(r.kode_suara),
        csvEscape(r.emosi),
        csvEscape(r.catatan),
        csvEscape(r.teks),
        csvEscape(r.teks_baca),
      ].join(',')
    ),
  ].join('\n');

  const lisensiCsv = [
    'nama_file,judul,pembuat,tautan_sumber,lisensi',
    ...licenseRows.map((r) =>
      [
        csvEscape(r.nama_file),
        csvEscape(r.judul),
        csvEscape(r.pembuat),
        csvEscape(r.tautan_sumber),
        csvEscape(r.lisensi),
      ].join(',')
    ),
  ].join('\n');

  fs.writeFileSync(path.join(outDir, 'naskah.csv'), `${naskahCsv}\n`, 'utf-8');
  fs.writeFileSync(path.join(outDir, 'LISENSI.csv'), `${lisensiCsv}\n`, 'utf-8');

  const humanCount = scriptRows.filter((r) => r.catatan === 'REKAM_MANUSIA').length;
  const stage01Count = scriptRows.filter((r) => r.stage === 'stage01').length;
  const heroPutraCount = scriptRows.filter((r) => r.id_audio.endsWith('_putra')).length;
  const heroPutriCount = scriptRows.filter((r) => r.id_audio.endsWith('_putri')).length;
  console.log(
    `Generated public/audio/naskah.csv (${scriptRows.length} rows; stage01=${stage01Count}; REKAM_MANUSIA=${humanCount}; hero _putra=${heroPutraCount}, _putri=${heroPutriCount}; unique characters=${charVoiceCheck.size})`
  );
  console.log(`Generated public/audio/LISENSI.csv (${licenseRows.length} rows)`);
}

main();
