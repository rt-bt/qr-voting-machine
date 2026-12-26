/* =========================================================
   QR Electronic Voting Machine — Single Master QR Flow
   1) Scan 1 Master QR  ->  2) Enter Voter Name + OK
   3) Mark Candidate & Vote  ->  4) Print Vote Slip + Voice
   Admin Panel: Winner, Vote Counts, Voter Log, Editable Candidates
   ========================================================= */

(() => {
  'use strict';

  const STORAGE_KEY = 'qr_evm_single_v2';
  const DEFAULT_MASTER_QR = 'EVM-VOTE-QR';

  function getSmartDefaultQr() {
    if (/^https?:$/i.test(window.location.protocol)) {
      return window.location.origin + window.location.pathname + '?vote=1';
    }
    return DEFAULT_MASTER_QR;
  }

  const SYMBOL_CHOICES = [
    '☀️', '🌿', '🔔', '⭐', '🌸', '🪔', '🕊️', '🚀',
    '📘', '⚽', '🏆', '🌾', '🔥', '💎', '🦋', '🎯'
  ];

  const VOICE_PRESETS = {
    'en-IN': 'Dear {name}, your vote has been confirmed. Thank you!',
    'kn-IN': 'ಆತ್ಮೀಯ {name}, ನಿಮ್ಮ ಮತದಾನ ಯಶಸ್ವಿಯಾಗಿದೆ. ಧನ್ಯವಾದಗಳು!',
    'hi-IN': 'प्रिय {name}, आपका मतदान सफलतापूर्वक दर्ज हो गया है। धन्यवाद!',
  };

  const DEFAULT_SMS_TEMPLATE =
    'Vote Confirmed! Dear {name}, your vote in {title} is recorded. Receipt: {slip} | Ref: {ref} | {time}. Secret Ballot - Choice Private.';

  const I18N = {
    en: {
      adminPanelBtn: '⚙ Admin Panel',
      totalVotesLbl: 'Total Votes',
      step1: 'Scan QR Code',
      step2: 'Enter Name',
      step3: 'Mark & Vote',
      step4: 'Print Vote Slip',
      heroPill: 'DIGITAL SECRET BALLOT SYSTEM',
      heroTitle: 'Smart QR Electronic Voting Booth',
      heroSub: 'Fast • Transparent • Secret Ballot • Instant Voice & Print Receipt',
      masterQrTitle: 'Master Voting QR Code',
      masterQrSub: 'Scan this QR code to open the Voter Name entry screen',
      activeBadge: 'Active',
      scanToVotePill: '✨ SCAN TO VOTE ✨',
      masterQrHint: 'Scan with your <strong>mobile phone camera</strong> or booth scanner to jump straight to Voter Name entry.',
      startVotingBtn: '▶ QR Scan Complete — Enter Name →',
      dlQrBtn: '⬇ Download QR PNG',
      printPosterBtn: '🖨️ Print QR Poster (A4)',
      scanQrTitle: 'Scan QR Code',
      scanQrSub: 'Use webcam, phone camera, USB scanner, or upload a QR photo',
      readyBadge: 'Ready',
      cameraOffHint: 'Camera is off — press "Start Camera"',
      scanMasterQrHead: 'Scan Master QR',
      scanMasterQrDesc: 'Hold the Master QR Code in front of the camera to open the Voter Name screen.',
      usbScannerNote: 'USB QR scanners work directly — just scan and press Enter!',
      startCameraBtn: '📷 Start Camera',
      stopCameraBtn: '⏹ Stop Camera',
      switchCameraBtn: '🔄 Switch Camera',
      uploadQrBtn: '📁 Upload QR Photo',
      manualQrPh: 'USB QR scanner input or Master Code (EVM-VOTE-QR)',
      verifyQrBtn: 'Verify QR',
      qrScannedOk: '✅ QR CODE SCANNED SUCCESSFULLY',
      enterNameTitle: 'Enter Voter Name',
      enterNameSub: 'Type your full name and click <strong>OK</strong> to view the candidate list',
      voterNameLbl: 'Voter Name *',
      voterNamePh: 'e.g. Prashant Kulkarni',
      voterPhoneLbl: 'Mobile Number (Optional — for SMS confirmation)',
      voterPhonePh: 'e.g. 9876543210',
      voterNoteLbl: 'Roll No / Ward (Optional)',
      voterNotePh: 'Optional (e.g. Ward 2 / Roll 14)',
      backToQrBtn: '← Back to QR',
      okViewListBtn: '✅ OK — View Candidate List →',
      voterLbl: 'Voter',
      evmPressHint: 'Press the BLUE button next to your chosen candidate to cast your vote',
      cancelBtn: '✕ Cancel',
      colSno: 'S.No.',
      colPhoto: 'Photo',
      colCand: 'Candidate Name & Group',
      colSym: 'Symbol',
      colLamp: 'Lamp',
      colBtn: 'Vote Button',
      voteBtn: 'VOTE',
      voteConfirmedBadge: '✅ VOTE CONFIRMED!',
      voteRecordedDesc: 'Your vote has been securely recorded.',
      voiceAnnouncementLbl: 'VOICE ANNOUNCEMENT',
      receiptNoLbl: 'Receipt No',
      voterNameShortLbl: 'Voter Name',
      ballotStatusLbl: 'Ballot Status',
      voteRecordedPrivate: '🔒 Vote Recorded (Private)',
      refIdLbl: 'Reference ID',
      printSlipBtn: '🖨️ Print Vote Slip',
      replayVoiceBtn: '🔊 Replay Voice',
      nextVoterBtn: 'Next Voter',
      thankYou: 'Thank you, {name}!',
      smsBoxTitle: '📲 SMS Confirmation (TextBee)',
      smsBoxPh: 'Mobile number (e.g. 9876543210)',
      smsSendBtn: '📨 Send SMS',
      smsHint: 'Confirmation SMS is sent automatically from your connected Android SIM (choice stays private).',
    },
    kn: {
      adminPanelBtn: '⚙ ನಿರ್ವಹಣಾ ಫಲಕ',
      totalVotesLbl: 'ಒಟ್ಟು ಮತಗಳು',
      step1: 'QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್',
      step2: 'ಹೆಸರು ನಮೂದಿಸಿ',
      step3: 'ಮತ ಚಲಾಯಿಸಿ',
      step4: 'ರಶೀದಿ ಮುದ್ರಿಸಿ',
      heroPill: 'ಡಿಜಿಟಲ್ ಗೌಪ್ಯ ಮತದಾನ ವ್ಯವಸ್ಥೆ',
      heroTitle: 'ಸ್ಮಾರ್ಟ್ QR ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಮತದಾನ ಕೇಂದ್ರ',
      heroSub: 'ವೇಗ • ಪಾರದರ್ಶಕ • ಗೌಪ್ಯ ಮತದಾನ • ತಕ್ಷಣದ ಧ್ವನಿ ಮತ್ತು ಮುದ್ರಿತ ರಶೀದಿ',
      masterQrTitle: 'ಮಾಸ್ಟರ್ ಮತದಾನ QR ಕೋಡ್',
      masterQrSub: 'ಮತದಾರರ ಹೆಸರು ನಮೂದಿಸಲು ಈ QR ಕೋಡ್ ಅನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      activeBadge: 'ಸಕ್ರಿಯ',
      scanToVotePill: '✨ ಮತದಾನ ಮಾಡಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ✨',
      masterQrHint: 'ನಿಮ್ಮ <strong>ಮೊಬೈಲ್ ಫೋನ್ ಕ್ಯಾಮೆರಾ</strong> ಅಥವಾ ಬೂತ್ ಸ್ಕ್ಯಾನರ್‌ನಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.',
      startVotingBtn: '▶ QR ಸ್ಕ್ಯಾನ್ ಪೂರ್ಣ — ಹೆಸರು ನಮೂದಿಸಿ →',
      dlQrBtn: '⬇ QR PNG ಡೌನ್‌ಲೋಡ್',
      printPosterBtn: '🖨️ QR ಪೋಸ್ಟರ್ ಮುದ್ರಿಸಿ (A4)',
      scanQrTitle: 'QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      scanQrSub: 'ವೆಬ್‌ಕ್ಯಾಮ್, ಫೋನ್ ಕ್ಯಾಮೆರಾ, USB ಸ್ಕ್ಯಾನರ್ ಅಥವಾ QR ಫೋಟೋ ಬಳಸಿ',
      readyBadge: 'ಸಿದ್ಧ',
      cameraOffHint: 'ಕ್ಯಾಮೆರಾ ಆಫ್ ಆಗಿದೆ — "ಕ್ಯಾಮೆರಾ ಪ್ರಾರಂಭಿಸಿ" ಒತ್ತಿರಿ',
      scanMasterQrHead: 'ಮಾಸ್ಟರ್ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      scanMasterQrDesc: 'ಮತದಾರರ ಹೆಸರು ಪರದೆ ತೆರೆಯಲು QR ಕೋಡ್ ಅನ್ನು ಕ್ಯಾಮೆರಾ ಮುಂದೆ ಹಿಡಿಯಿರಿ.',
      usbScannerNote: 'USB QR ಸ್ಕ್ಯಾನರ್‌ಗಳು ನೇರವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ — ಸ್ಕ್ಯಾನ್ ಮಾಡಿ Enter ಒತ್ತಿರಿ!',
      startCameraBtn: '📷 ಕ್ಯಾಮೆರಾ ಪ್ರಾರಂಭಿಸಿ',
      stopCameraBtn: '⏹ ಕ್ಯಾಮೆರಾ ನಿಲ್ಲಿಸಿ',
      switchCameraBtn: '🔄 ಕ್ಯಾಮೆರಾ ಬದಲಾಯಿಸಿ',
      uploadQrBtn: '📁 QR ಫೋಟೋ ಅಪ್‌ಲೋಡ್',
      manualQrPh: 'USB QR ಸ್ಕ್ಯಾನರ್ ಇನ್‌ಪುಟ್ ಅಥವಾ ಕೋಡ್ (EVM-VOTE-QR)',
      verifyQrBtn: 'QR ಪರಿಶೀಲಿಸಿ',
      qrScannedOk: '✅ QR ಕೋಡ್ ಯಶಸ್ವಿಯಾಗಿ ಸ್ಕ್ಯಾನ್ ಆಗಿದೆ',
      enterNameTitle: 'ಮತದಾರರ ಹೆಸರು ನಮೂದಿಸಿ',
      enterNameSub: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ಬರೆದು ಅಭ್ಯರ್ಥಿ ಪಟ್ಟಿಗಾಗಿ <strong>OK</strong> ಒತ್ತಿರಿ',
      voterNameLbl: 'ಮತದಾರರ ಹೆಸರು *',
      voterNamePh: 'ಉದಾ: Prashant Kulkarni',
      voterPhoneLbl: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ — SMS ದೃಢೀಕರಣಕ್ಕಾಗಿ)',
      voterPhonePh: 'ಉದಾ: 9876543210',
      voterNoteLbl: 'ರೋಲ್ ಸಂಖ್ಯೆ / ವಾರ್ಡ್ (ಐಚ್ಛಿಕ)',
      voterNotePh: 'ಐಚ್ಛಿಕ (ಉದಾ: ವಾರ್ಡ್ 2 / ರೋಲ್ 14)',
      backToQrBtn: '← QR ಗೆ ಹಿಂತಿರುಗಿ',
      okViewListBtn: '✅ OK — ಅಭ್ಯರ್ಥಿ ಪಟ್ಟಿ ನೋಡಿ →',
      voterLbl: 'ಮತದಾರರು',
      evmPressHint: 'ನಿಮ್ಮ ಆಯ್ಕೆಯ ಅಭ್ಯರ್ಥಿಯ ಪಕ್ಕದ ನೀಲಿ ಬಟನ್ ಒತ್ತಿ ಮತ ಚಲಾಯಿಸಿ',
      cancelBtn: '✕ ರದ್ದು',
      colSno: 'ಕ್ರ.ಸಂ.',
      colPhoto: 'ಭಾವಚಿತ್ರ',
      colCand: 'ಅಭ್ಯರ್ಥಿಯ ಹೆಸರು ಮತ್ತು ಗುಂಪು',
      colSym: 'ಚಿಹ್ನೆ',
      colLamp: 'ದೀಪ',
      colBtn: 'ಮತ ಬಟನ್',
      voteBtn: 'ಮತ',
      voteConfirmedBadge: '✅ ಮತದಾನ ದೃಢಪಟ್ಟಿದೆ!',
      voteRecordedDesc: 'ನಿಮ್ಮ ಮತವನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ.',
      voiceAnnouncementLbl: 'ಧ್ವನಿ ಪ್ರಕಟಣೆ',
      receiptNoLbl: 'ರಶೀದಿ ಸಂಖ್ಯೆ',
      voterNameShortLbl: 'ಮತದಾರರ ಹೆಸರು',
      ballotStatusLbl: 'ಮತದಾನ ಸ್ಥಿತಿ',
      voteRecordedPrivate: '🔒 ಮತ ದಾಖಲಾಗಿದೆ (ಗೌಪ್ಯ)',
      refIdLbl: 'ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ',
      printSlipBtn: '🖨️ ಮತ ರಶೀದಿ ಮುದ್ರಿಸಿ',
      replayVoiceBtn: '🔊 ಧ್ವನಿ ಮತ್ತೆ ಕೇಳಿ',
      nextVoterBtn: 'ಮುಂದಿನ ಮತದಾರರು',
      thankYou: 'ಧನ್ಯವಾದಗಳು, {name}!',
      smsBoxTitle: '📲 SMS ದೃಢೀಕರಣ (TextBee)',
      smsBoxPh: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (ಉದಾ: 9876543210)',
      smsSendBtn: '📨 SMS ಕಳುಹಿಸಿ',
      smsHint: 'ನಿಮ್ಮ Android SIM ನಿಂದ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ದೃಢೀಕರಣ SMS ಕಳುಹಿಸಲಾಗುತ್ತದೆ (ಆಯ್ಕೆ ಗೌಪ್ಯವಾಗಿರುತ್ತದೆ).',
    },
    hi: {
      adminPanelBtn: '⚙ एडमिन पैनल',
      totalVotesLbl: 'कुल वोट',
      step1: 'QR कोड स्कैन',
      step2: 'नाम दर्ज करें',
      step3: 'मतदान करें',
      step4: 'पर्ची प्रिंट करें',
      heroPill: 'डिजिटल गुप्त मतदान प्रणाली',
      heroTitle: 'स्मार्ट QR इलेक्ट्रॉनिक मतदान बूथ',
      heroSub: 'तेज़ • पारदर्शी • गुप्त मतदान • तुरंत आवाज़ और प्रिंट रसीद',
      masterQrTitle: 'मास्टर वोटिंग QR कोड',
      masterQrSub: 'मतदाता का नाम दर्ज करने के लिए इस QR कोड को स्कैन करें',
      activeBadge: 'सक्रिय',
      scanToVotePill: '✨ वोट करने के लिए स्कैन करें ✨',
      masterQrHint: 'अपने <strong>मोबाइल फोन कैमरे</strong> या बूथ स्कैनर से सीधे स्कैन करें।',
      startVotingBtn: '▶ QR स्कैन पूरा — नाम दर्ज करें →',
      dlQrBtn: '⬇ QR PNG डाउनलोड करें',
      printPosterBtn: '🖨️ QR पोस्टर प्रिंट (A4)',
      scanQrTitle: 'QR कोड स्कैन करें',
      scanQrSub: 'वेबकैम, फोन कैमरा, USB स्कैनर या QR फोटो अपलोड करें',
      readyBadge: 'तैयार',
      cameraOffHint: 'कैमरा बंद है — "कैमरा शुरू करें" दबाएं',
      scanMasterQrHead: 'मास्टर QR स्कैन करें',
      scanMasterQrDesc: 'नाम दर्ज करने के लिए QR कोड को कैमरे के सामने रखें।',
      usbScannerNote: 'USB QR स्कैनर सीधे काम करते हैं — बस स्कैन करें और Enter दबाएं!',
      startCameraBtn: '📷 कैमरा शुरू करें',
      stopCameraBtn: '⏹ कैमरा बंद करें',
      switchCameraBtn: '🔄 कैमरा बदलें',
      uploadQrBtn: '📁 QR फोटो अपलोड',
      manualQrPh: 'USB QR स्कैनर इनपुट या कोड (EVM-VOTE-QR)',
      verifyQrBtn: 'QR सत्यापित करें',
      qrScannedOk: '✅ QR कोड सफलतापूर्वक स्कैन हुआ',
      enterNameTitle: 'मतदाता का नाम दर्ज करें',
      enterNameSub: 'अपना पूरा नाम लिखें और उम्मीदवार सूची देखने के लिए <strong>OK</strong> दबाएं',
      voterNameLbl: 'मतदाता का नाम *',
      voterNamePh: 'उदा: Prashant Kulkarni',
      voterPhoneLbl: 'मोबाइल नंबर (वैकल्पिक — SMS कन्फर्मेशन के लिए)',
      voterPhonePh: 'उदा: 9876543210',
      voterNoteLbl: 'रोल नंबर / वार्ड (वैकल्पिक)',
      voterNotePh: 'वैकल्पिक (उदा: वार्ड 2 / रोल 14)',
      backToQrBtn: '← QR पर वापस जाएं',
      okViewListBtn: '✅ OK — उम्मीदवार सूची देखें →',
      voterLbl: 'मतदाता',
      evmPressHint: 'अपने पसंदीदा उम्मीदवार के सामने वाला नीला बटन दबाकर वोट करें',
      cancelBtn: '✕ रद्द करें',
      colSno: 'क्र.सं.',
      colPhoto: 'फोटो',
      colCand: 'उम्मीदवार का नाम और दल',
      colSym: 'चुनाव चिह्न',
      colLamp: 'लैम्प',
      colBtn: 'वोट बटन',
      voteBtn: 'वोट',
      voteConfirmedBadge: '✅ मतदान सफल!',
      voteRecordedDesc: 'आपका मत सुरक्षित रूप से दर्ज हो गया है।',
      voiceAnnouncementLbl: 'ध्वनि घोषणा',
      receiptNoLbl: 'रसीद संख्या',
      voterNameShortLbl: 'मतदाता का नाम',
      ballotStatusLbl: 'मतदान स्थिति',
      voteRecordedPrivate: '🔒 मत दर्ज (गुप्त मतदान)',
      refIdLbl: 'संदर्भ आईडी',
      printSlipBtn: '🖨️ वोट पर्ची प्रिंट करें',
      replayVoiceBtn: '🔊 आवाज़ दोबारा सुनें',
      nextVoterBtn: 'अगला मतदाता',
      thankYou: 'धन्यवाद, {name}!',
      smsBoxTitle: '📲 SMS कन्फर्मेशन (TextBee)',
      smsBoxPh: 'मोबाइल नंबर (उदा: 9876543210)',
      smsSendBtn: '📨 SMS भेजें',
      smsHint: 'आपके Android SIM से अपने आप कन्फर्मेशन SMS भेजा जाता है (आपकी पसंद गुप्त रहती है)।',
    },
  };

  function createDefaultState() {
    return {
      settings: {
        displayLang: 'en',
        electionTitle: 'QR Electronic Voting Machine',
        electionSubtitle: 'Single QR Scan • Mark & Vote • Print Vote Slip • Voice',
        adminPin: 'Uhtme@0808',
        masterQrValue: getSmartDefaultQr(),
        autoResetSec: 15,
        blockDuplicateName: false,
        enableBeep: true,
        enableVoice: true,
        soundMuted: false,
        voiceLang: 'kn-IN',
        voiceTemplate: VOICE_PRESETS['kn-IN'],
        voiceName: '',
        voiceRate: 0.90,
        voicePitch: 1.05,
        slipWidth: '58',
        autoPrint: false,
        showVoterOnSlip: true,
        slipFooter: 'Thank you! Your vote is safely recorded.',
        enableNota: true,
        enableSms: true,
        requirePhone: false,
        smsCountryCode: '91',
        smsTemplate: DEFAULT_SMS_TEMPLATE,
      },
      candidates: [
        { id: 'cand_1', name: 'Vikas Yadav', party: 'Uday Party', symbol: '☀️', image: null, photo: null },
        { id: 'cand_2', name: 'Ananya Patel', party: 'Pragati Manch', symbol: '🌿', image: null, photo: null },
        { id: 'cand_3', name: 'Rajesh Mehta', party: 'Janta Ekta', symbol: '🔔', image: null, photo: null },
        { id: 'cand_4', name: 'Meera Joshi', party: 'Naya Savera', symbol: '⭐', image: null, photo: null },
      ],
      // Secret Ballot: voter participation and candidate counts are strictly decoupled
      voterRoll: [],    // { serial, voterName, voterNote, timestamp }
      ballotCounts: {}, // { [candidateId]: count }
      slipCounter: 0,
    };
  }

  let state = loadState();

  // Active voting session state
  let currentVoter = null; // { name, note }
  let markedCandidateId = null;
  let voteCasting = false;
  let lastVoteRecord = null;
  let resetTimerId = null;
  let resetRemaining = 0;

  // Candidate edit state
  let editingCandidateId = null;

  // Audio & toast
  let audioCtx = null;
  let toastTimer = null;
  let availableVoices = [];

  // Camera state
  let cameraStream = null;
  let scanRafId = null;
  let facingMode = 'environment';
  let lastScannedAt = 0;
  let uploadedCandImage = null;
  let uploadedCandPhoto = null;

  const $ = (id) => document.getElementById(id);

  /* ---------------- Storage ---------------- */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      const merged = {
        ...def,
        ...parsed,
        settings: { ...def.settings, ...(parsed.settings || {}) },
        candidates: Array.isArray(parsed.candidates) ? parsed.candidates : def.candidates,
        voterRoll: Array.isArray(parsed.voterRoll) ? parsed.voterRoll : [],
        ballotCounts: parsed.ballotCounts && typeof parsed.ballotCounts === 'object' ? { ...parsed.ballotCounts } : {},
        slipCounter: Number(parsed.slipCounter) || 0,
      };

      // One-time privacy migration: decouple legacy linked votes into anonymous ballotCounts + voterRoll
      if (Array.isArray(parsed.votes) && parsed.votes.length > 0) {
        parsed.votes.forEach((v, idx) => {
          const cid = v.candidateId;
          if (cid) {
            merged.ballotCounts[cid] = (Number(merged.ballotCounts[cid]) || 0) + 1;
          }
          merged.voterRoll.push({
            serial: parsed.votes.length - idx,
            voterName: v.voterName || 'Voter',
            voterNote: v.voterNote || '',
            timestamp: v.timestamp || Date.now(),
          });
        });
        delete merged.votes;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch {}
      } else {
        delete merged.votes;
      }

      // Auto-upgrade plain-text default QR to live URL when hosted over http/https
      if (
        /^https?:$/i.test(window.location.protocol) &&
        (!merged.settings.masterQrValue || merged.settings.masterQrValue === DEFAULT_MASTER_QR)
      ) {
        merged.settings.masterQrValue = getSmartDefaultQr();
      }

      // Migrate previous defaults cleanly
      if (!merged.settings.adminPin || merged.settings.adminPin === '1234') {
        merged.settings.adminPin = def.settings.adminPin;
      }
      if (
        merged.settings.voiceTemplate === 'Dear {name}, aapka vote confirm ho gaya' ||
        merged.settings.voiceTemplate === 'Dear {name}, your vote has been confirmed'
      ) {
        merged.settings.voiceLang = 'kn-IN';
        merged.settings.voiceTemplate = VOICE_PRESETS['kn-IN'];
      }
      if (!merged.settings.voiceLang) {
        merged.settings.voiceLang = 'kn-IN';
      }
      if (!merged.settings.displayLang || !I18N[merged.settings.displayLang]) {
        merged.settings.displayLang = 'en';
      }
      if (merged.settings.slipFooter === 'Aapka vote surakshit roop se darj hua!') {
        merged.settings.slipFooter = def.settings.slipFooter;
      }
      if (merged.settings.electionSubtitle === 'Single QR Scan • Mark & Vote • Print Vote Paper • Voice') {
        merged.settings.electionSubtitle = def.settings.electionSubtitle;
      }

      return merged;
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Storage full! Try removing large custom images.');
    }
    updateHeaderStats();
  }

  /* ---------------- Utilities ---------------- */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function showToast(msg, ms = 2600) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
  }

  function showBoothAlert(type, title, text) {
    const box = $('boothAlert');
    box.className = 'booth-alert';
    if (type === 'info') box.classList.add('info');
    if (type === 'warn') box.classList.add('warn');
    $('boothAlertIcon').textContent = type === 'info' ? '✅' : type === 'warn' ? '⚠️' : '⛔';
    $('boothAlertTitle').textContent = title;
    $('boothAlertText').textContent = text;
    box.classList.remove('hidden');
  }

  function hideBoothAlert() {
    $('boothAlert').classList.add('hidden');
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return {
      date: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
      time: `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
      full: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
    };
  }

  function makeHash(slipNo, voterName, candidateId) {
    const input = `${slipNo}|${voterName}|${candidateId}|${Date.now()}`;
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'VRF-' + (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
  }

  const SCHOOL_LOGO_SRC = 'school-logo.jpg';

  function generateBrandedQrSvg(text, sizePx = 248) {
    if (typeof window.qrcode !== 'function') {
      return `<div style="font-size:11px;padding:12px;border:1px solid #999;">${escapeHtml(text)}</div>`;
    }
    try {
      const qr = window.qrcode(0, 'H');
      qr.addData(String(text));
      qr.make();

      const count = qr.getModuleCount();
      const margin = 3;
      const total = count + margin * 2;
      const gradId = 'qrg_' + Math.random().toString(36).slice(2, 8);

      const isFinder = (r, c) =>
        (r < 7 && c < 7) ||
        (r < 7 && c >= count - 7) ||
        (r >= count - 7 && c < 7);

      // Center logo clear zone (~23% width — safe under Error Correction 'H')
      const logoModules = Math.max(7, Math.round(count * 0.23));
      const logoStart = (count - logoModules) / 2;
      const logoEnd = logoStart + logoModules;

      const isCenterLogo = (r, c) =>
        r >= logoStart - 0.55 &&
        r < logoEnd + 0.55 &&
        c >= logoStart - 0.55 &&
        c < logoEnd + 0.55;

      let dots = '';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (!qr.isDark(r, c) || isFinder(r, c) || isCenterLogo(r, c)) continue;
          const x = (c + margin + 0.04).toFixed(2);
          const y = (r + margin + 0.04).toFixed(2);
          dots += `<rect x="${x}" y="${y}" width="0.92" height="0.92" rx="0.32" />`;
        }
      }

      const eyeSvg = (ox, oy, outerColor, innerColor) => `
        <rect x="${ox + 0.5}" y="${oy + 0.5}" width="6" height="6" rx="1.6" fill="none" stroke="${outerColor}" stroke-width="1"/>
        <rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" rx="0.9" fill="${innerColor}"/>
      `;

      const lx = margin + logoStart;
      const ly = margin + logoStart;

      return `
        <svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="0 0 ${total} ${total}" role="img" aria-label="Branded Voting QR Code">
          <defs>
            <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#0b5d33" />
              <stop offset="50%" stop-color="#0f2557" />
              <stop offset="100%" stop-color="#991b1b" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="${total}" height="${total}" rx="2" fill="#ffffff"/>
          <g fill="url(#${gradId})">${dots}</g>
          ${eyeSvg(margin, margin, '#b91c1c', '#0b6e3c')}
          ${eyeSvg(margin + count - 7, margin, '#0f2557', '#b91c1c')}
          ${eyeSvg(margin, margin + count - 7, '#0b6e3c', '#0f2557')}
          <rect x="${(lx - 0.55).toFixed(2)}" y="${(ly - 0.55).toFixed(2)}" width="${(logoModules + 1.1).toFixed(2)}" height="${(logoModules + 1.1).toFixed(2)}" rx="1.5" fill="#ffffff" stroke="#f59e0b" stroke-width="0.32"/>
          <rect x="${(lx - 0.25).toFixed(2)}" y="${(ly - 0.25).toFixed(2)}" width="${(logoModules + 0.5).toFixed(2)}" height="${(logoModules + 0.5).toFixed(2)}" rx="1.2" fill="#ffffff" stroke="#b91c1c" stroke-width="0.14"/>
          <image href="${SCHOOL_LOGO_SRC}" x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoModules.toFixed(2)}" height="${logoModules.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>
        </svg>
      `;
    } catch {
      return generateQrSvg(text, sizePx);
    }
  }

  function generateQrSvg(text, sizePx = 180) {
    if (typeof window.qrcode !== 'function') {
      return `<div style="font-size:11px;padding:12px;border:1px solid #999;">${escapeHtml(text)}</div>`;
    }
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(String(text));
      qr.make();
      const tag = qr.createSvgTag({ scalable: true, margin: 3 });
      return tag.replace('<svg ', `<svg width="${sizePx}" height="${sizePx}" `);
    } catch {
      return `<div style="font-size:11px;">QR Error</div>`;
    }
  }

  function renderSymbolHtml(cand) {
    if (cand && cand.image) {
      return `<img src="${cand.image}" alt="${escapeHtml(cand.name)}" />`;
    }
    return escapeHtml((cand && cand.symbol) || '🗳️');
  }

  function getInitials(name) {
    const parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return '??';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderCandidatePhotoHtml(cand) {
    if (cand && cand.photo) {
      return `<img src="${cand.photo}" alt="${escapeHtml(cand.name)}" />`;
    }
    if (cand && cand.isNota) {
      return `<div class="evm-photo-initials evm-photo-nota">—</div>`;
    }
    return `<div class="evm-photo-initials">${escapeHtml(getInitials(cand && cand.name))}</div>`;
  }

  function compressImageToDataUrl(file, maxSize = 220, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function updateCandPhotoPreview() {
    const wrap = $('candPhotoPreviewWrap');
    const img = $('candPhotoPreviewImg');
    if (uploadedCandPhoto) {
      img.src = uploadedCandPhoto;
      wrap.classList.remove('hidden');
    } else {
      img.src = '';
      wrap.classList.add('hidden');
    }
  }

  function getAllBallotChoices() {
    const list = state.candidates.map((c, idx) => ({ ...c, serial: idx + 1, isNota: false }));
    if (state.settings.enableNota) {
      list.push({
        id: 'NOTA',
        name: 'NOTA (None of the Above)',
        party: 'None of the Above',
        symbol: '🚫',
        image: null,
        serial: list.length + 1,
        isNota: true,
      });
    }
    return list;
  }

  function getTotalBallotCount() {
    return Object.values(state.ballotCounts || {}).reduce((s, n) => s + (Number(n) || 0), 0);
  }

  function computeTallies() {
    const counts = state.ballotCounts || {};
    const list = getAllBallotChoices().map((c) => ({
      ...c,
      votes: Number(counts[c.id]) || 0,
    }));
    return list.sort((a, b) => b.votes - a.votes);
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function csvCell(v) {
    return `"${String(v ?? '').replace(/"/g, '""')}"`;
  }

  /* ---------------- Audio: EVM Beep & Sounds ---------------- */
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playEvmBeep(durationMs = 950) {
    if (state.settings.soundMuted || !state.settings.enableBeep) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2480, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1240, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    gain.gain.setValueAtTime(0.11, now + durationMs / 1000 - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + durationMs / 1000);
    osc2.stop(now + durationMs / 1000);
  }

  function playChime() {
    if (state.settings.soundMuted) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    [587.33, 880].forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.09;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    });
  }

  function playErrorBuzz() {
    if (state.settings.soundMuted) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    [0, 0.18].forEach((offset) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.1, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    });
  }

  /* ---------------- Real Human Voice Store (IndexedDB) ---------------- */
  const AUDIO_DB_NAME = 'qr_evm_audio_db';
  const AUDIO_STORE = 'clips';
  const CUSTOM_AUDIO_KEY = 'confirm_voice';
  let customAudioBlobUrl = null;
  let customAudioEl = null;
  let mediaRecorder = null;
  let recordedChunks = [];

  function openAudioDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = window.indexedDB.open(AUDIO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE)) {
          db.createObjectStore(AUDIO_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveCustomAudioBlob(blob) {
    const db = await openAudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE, 'readwrite');
      tx.objectStore(AUDIO_STORE).put(blob, CUSTOM_AUDIO_KEY);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    if (customAudioBlobUrl) URL.revokeObjectURL(customAudioBlobUrl);
    customAudioBlobUrl = URL.createObjectURL(blob);
    updateCustomAudioUi();
  }

  async function loadCustomAudioBlob() {
    try {
      const db = await openAudioDb();
      const blob = await new Promise((resolve, reject) => {
        const tx = db.transaction(AUDIO_STORE, 'readonly');
        const req = tx.objectStore(AUDIO_STORE).get(CUSTOM_AUDIO_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (blob) {
        if (customAudioBlobUrl) URL.revokeObjectURL(customAudioBlobUrl);
        customAudioBlobUrl = URL.createObjectURL(blob);
      }
    } catch {
      customAudioBlobUrl = null;
    }
    updateCustomAudioUi();
  }

  async function clearCustomAudioBlob() {
    try {
      const db = await openAudioDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(AUDIO_STORE, 'readwrite');
        tx.objectStore(AUDIO_STORE).delete(CUSTOM_AUDIO_KEY);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
    if (customAudioBlobUrl) {
      URL.revokeObjectURL(customAudioBlobUrl);
      customAudioBlobUrl = null;
    }
    updateCustomAudioUi();
  }

  function updateCustomAudioUi() {
    const badge = $('customAudioBadge');
    const prev = $('btnPreviewCustomVoice');
    const rem = $('btnRemoveCustomVoice');
    if (!badge) return;
    if (customAudioBlobUrl) {
      badge.textContent = '✅ Human Audio Active';
      badge.className = 'badge badge-green';
      prev?.classList.remove('hidden');
      rem?.classList.remove('hidden');
    } else {
      badge.textContent = 'Not Set';
      badge.className = 'badge badge-navy';
      prev?.classList.add('hidden');
      rem?.classList.add('hidden');
    }
  }

  function playCustomHumanAudio(force = false) {
    if (!customAudioBlobUrl) return false;
    if (!force && (state.settings.soundMuted || !state.settings.enableVoice)) return true;
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (customAudioEl) {
        customAudioEl.pause();
        customAudioEl.currentTime = 0;
      }
      customAudioEl = new Audio(customAudioBlobUrl);
      customAudioEl.volume = 1.0;
      customAudioEl.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  async function startVoiceRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      showToast('Mic recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunks.push(e.data);
      };
      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        await saveCustomAudioBlob(blob);
        showToast('✅ Real human voice recorded & saved!');
      };
      mediaRecorder.start();
      $('btnRecordVoice').classList.add('hidden');
      $('btnStopRecordVoice').classList.remove('hidden');
      showToast('🎙️ Recording… speak clearly in Kannada, then click Stop.');
    } catch {
      showToast('Microphone permission denied.');
    }
  }

  function stopVoiceRecording() {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    }
    $('btnRecordVoice').classList.remove('hidden');
    $('btnStopRecordVoice').classList.add('hidden');
  }

  /* ---------------- Voice Synthesis ---------------- */
  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    availableVoices = window.speechSynthesis.getVoices() || [];
    populateVoiceSelect();
  }

  function getPreferredVoice(targetLang) {
    if (!availableVoices.length) return null;
    if (state.settings.voiceName) {
      const exact = availableVoices.find((v) => v.name === state.settings.voiceName);
      if (exact) return exact;
    }
    const lang = targetLang || state.settings.voiceLang || 'kn-IN';
    if (/^kn/i.test(lang)) {
      // Strictly prefer Natural / Female Kannada voices (e.g. Microsoft Sapna Online Natural, Google ಕನ್ನಡ)
      return (
        availableVoices.find((v) => /sapna/i.test(v.name) && /natural|online/i.test(v.name)) ||
        availableVoices.find((v) => /sapna/i.test(v.name)) ||
        availableVoices.find((v) => /^kn[-_]IN/i.test(v.lang) && /natural|online|female|google/i.test(v.name)) ||
        availableVoices.find((v) => /^kn[-_]IN/i.test(v.lang)) ||
        availableVoices.find((v) => /^kn/i.test(v.lang)) ||
        availableVoices.find((v) => /kannada/i.test(v.name)) ||
        null
      );
    }
    if (/^hi/i.test(lang)) {
      return (
        availableVoices.find((v) => /^hi[-_]IN/i.test(v.lang) && /swara|natural|online|female|google|kalpana/i.test(v.name)) ||
        availableVoices.find((v) => /^hi[-_]IN/i.test(v.lang)) ||
        availableVoices.find((v) => /^en[-_]IN/i.test(v.lang) && /neerja|heera|female|natural/i.test(v.name)) ||
        availableVoices.find((v) => /^en[-_]IN/i.test(v.lang)) ||
        null
      );
    }
    return (
      availableVoices.find((v) => /^en[-_]IN/i.test(v.lang) && /neerja|heera|female|natural/i.test(v.name)) ||
      availableVoices.find((v) => /^en[-_]IN/i.test(v.lang)) ||
      availableVoices.find((v) => /^en[-_]US/i.test(v.lang) && /aria|jenny|samantha|female|natural/i.test(v.name)) ||
      availableVoices.find((v) => /^en[-_]GB/i.test(v.lang)) ||
      availableVoices.find((v) => /^en/i.test(v.lang)) ||
      availableVoices[0]
    );
  }

  function updateKannadaVoiceNote() {
    const note = $('knVoiceStatusNote');
    if (!note) return;
    const lang = ($('setVoiceLang') && $('setVoiceLang').value) || state.settings.voiceLang || 'kn-IN';
    if (!/^kn/i.test(lang)) {
      note.textContent = '';
      return;
    }
    const hasNativeKn = availableVoices.some((v) => /^kn/i.test(v.lang) || /kannada|sapna/i.test(v.name));
    if (hasNativeKn) {
      const best = getPreferredVoice('kn-IN');
      note.textContent = `✅ Native Kannada voice detected: ${best ? best.name : 'kn-IN'}`;
    } else {
      note.textContent = 'ℹ️ For the most natural Kannada female voice, upload/record a real audio clip above — or open this site in Microsoft Edge (Sapna Natural) / Android Chrome.';
    }
  }

  function populateVoiceSelect() {
    const sel = $('setVoiceName');
    if (!sel) return;
    const current = state.settings.voiceName;
    sel.innerHTML = `<option value="">Auto (Best Kannada / Indian Voice)</option>`;
    const sorted = [...availableVoices].sort((a, b) => {
      const score = (v) =>
        /^kn/i.test(v.lang) ? 0 : /^hi[-_]IN/i.test(v.lang) ? 1 : /^en[-_]IN/i.test(v.lang) ? 2 : /^en/i.test(v.lang) ? 3 : 4;
      return score(a) - score(b) || a.name.localeCompare(b.name);
    });
    sorted.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      if (v.name === current) opt.selected = true;
      sel.appendChild(opt);
    });
    updateKannadaVoiceNote();
  }

  function t(key, vars = {}) {
    const lang = state.settings.displayLang || 'en';
    const dict = I18N[lang] || I18N.en;
    let text = dict[key] ?? I18N.en[key] ?? key;
    Object.keys(vars).forEach((k) => {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'gi'), vars[k]);
    });
    return text;
  }

  function applyDisplayLanguage(lang, persist = false) {
    const safeLang = I18N[lang] ? lang : 'en';
    state.settings.displayLang = safeLang;
    document.documentElement.lang = safeLang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setLang === safeLang);
    });
    if ($('setDisplayLang')) {
      $('setDisplayLang').value = safeLang;
    }
    if (lastVoteRecord) {
      $('rcptHeading').textContent = t('thankYou', { name: lastVoteRecord.voterName });
    }
    if (!$('ballotView').classList.contains('hidden') && !voteCasting) {
      renderBallotRows();
    }
    if (persist) saveState();
  }

  function formatVoiceMessage(template, voterName) {
    return String(template || VOICE_PRESETS['kn-IN'])
      .replace(/\{name\}/gi, voterName || 'Voter');
  }

  function speakText(message, force = false, allowCustomAudio = false) {
    if (!force && (state.settings.soundMuted || !state.settings.enableVoice)) return;
    if (allowCustomAudio && playCustomHumanAudio(force)) return;
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const targetLang = state.settings.voiceLang || 'kn-IN';
      let spokenText = String(message || '');
      let voice = getPreferredVoice(targetLang);

      // If Kannada/Hindi text is requested but device lacks native voice, use clear phonetic fallback
      const hasNativeKn = availableVoices.some((v) => /^kn/i.test(v.lang) || /kannada|gagan|sapna/i.test(v.name));
      const hasNativeHi = availableVoices.some((v) => /^hi[-_]IN/i.test(v.lang) || /hindi|swara|kalpana/i.test(v.name));
      if (!voice && /^kn/i.test(targetLang) && !hasNativeKn && /[\u0C80-\u0CFF]/.test(spokenText)) {
        const nameMatch = spokenText.match(/ಆತ್ಮೀಯ\s+([^,]+)/);
        const voterName = nameMatch ? nameMatch[1].trim() : '';
        if (/ಈಗಾಗಲೇ/.test(spokenText)) {
          spokenText = `Aathmeeya ${voterName}, neevu eegaagale mathadaana maadiddeeri.`;
        } else {
          spokenText = `Aathmeeya ${voterName}, nimma mathadaana yashasviyaagide. Dhanyavaadagalu!`;
        }
        voice =
          availableVoices.find((v) => /^hi[-_]IN/i.test(v.lang)) ||
          availableVoices.find((v) => /^en[-_]IN/i.test(v.lang)) ||
          availableVoices.find((v) => /^en/i.test(v.lang)) ||
          availableVoices[0] ||
          null;
      } else if (!voice && /^hi/i.test(targetLang) && !hasNativeHi && /[\u0900-\u097F]/.test(spokenText)) {
        const nameMatch = spokenText.match(/प्रिय\s+([^,]+)/);
        const voterName = nameMatch ? nameMatch[1].trim() : '';
        if (/पहले/.test(spokenText)) {
          spokenText = `Dear ${voterName}, aapka vote pehle hi darj ho chuka hai.`;
        } else {
          spokenText = `Dear ${voterName}, aapka matdaan safaltapoorvak darj ho gaya hai. Dhanyavaad!`;
        }
        voice =
          availableVoices.find((v) => /^en[-_]IN/i.test(v.lang)) ||
          availableVoices.find((v) => /^en/i.test(v.lang)) ||
          availableVoices[0] ||
          null;
      }

      const utter = new SpeechSynthesisUtterance(spokenText);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = targetLang;
      }
      utter.rate = Number(state.settings.voiceRate) || 0.92;
      utter.pitch = Number(state.settings.voicePitch) || 1.0;
      utter.volume = 1;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors gracefully
    }
  }

  /* ---------------- UI Sync & Step Navigation ---------------- */
  function applySettingsToUi() {
    $('headerElectionTitle').textContent = state.settings.electionTitle;
    $('headerElectionSubtitle').textContent = state.settings.electionSubtitle;
    $('soundIcon').textContent = state.settings.soundMuted ? '🔇' : '🔊';
    $('btnPrinterSizeLbl').textContent =
      state.settings.slipWidth === 'a4' ? 'A4' : `${state.settings.slipWidth}mm`;

    document.body.classList.remove('print-slip-58', 'print-slip-80', 'print-slip-a4');
    document.body.classList.add(`print-slip-${state.settings.slipWidth}`);

    renderMasterQrVisuals();
    applyDisplayLanguage(state.settings.displayLang || 'en', false);
    updateHeaderStats();
  }

  function updateHeaderStats() {
    $('headerTotalVotes').textContent = getTotalBallotCount();
  }

  function renderMasterQrVisuals() {
    const val = state.settings.masterQrValue || getSmartDefaultQr();
    $('masterQrMainBox').innerHTML = generateBrandedQrSvg(val, 248);
    $('masterQrCodeLabel').textContent = val;
    if ($('adminMasterQrPreview')) {
      $('adminMasterQrPreview').innerHTML = generateBrandedQrSvg(val, 220);
      $('adminMasterQrText').textContent = val;
    }
  }

  function showStep(stepNum) {
    clearInterval(resetTimerId);
    resetTimerId = null;

    $('scanView').classList.toggle('hidden', stepNum !== 1);
    if ($('heroBanner')) $('heroBanner').classList.toggle('hidden', stepNum !== 1);
    $('nameView').classList.toggle('hidden', stepNum !== 2);
    $('ballotView').classList.toggle('hidden', stepNum !== 3);
    $('receiptView').classList.toggle('hidden', stepNum !== 4);

    for (let i = 1; i <= 4; i++) {
      const el = $(`stepInd${i}`);
      el.classList.remove('active', 'done');
      if (i < stepNum) el.classList.add('done');
      if (i === stepNum) el.classList.add('active');
    }

    if (stepNum !== 1) stopCamera();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function startClock() {
    const tick = () => {
      $('headerClock').textContent = new Date().toLocaleTimeString('en-IN', { hour12: true });
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- STEP 1: Master QR Scanning ---------------- */
  function isValidMasterQr(rawText) {
    const clean = String(rawText || '').trim();
    if (!clean) return false;
    const expected = String(state.settings.masterQrValue || getSmartDefaultQr()).trim();
    if (clean.toLowerCase() === expected.toLowerCase()) return true;
    if (clean.toLowerCase() === DEFAULT_MASTER_QR.toLowerCase()) return true;
    if (/[?&](vote|start)=1/i.test(clean)) return true;
    return false;
  }

  function handleMasterQrScanned(rawText) {
    ensureAudio();
    const clean = String(rawText || '').trim();
    if (!isValidMasterQr(clean)) {
      playErrorBuzz();
      showBoothAlert(
        'warn',
        'Invalid QR Code',
        `This is not the Master Voting QR Code ("${clean}"). Expected: "${state.settings.masterQrValue}".`
      );
      return;
    }
    openNameEntryStep();
  }

  function openNameEntryStep() {
    hideBoothAlert();
    playChime();
    currentVoter = null;
    markedCandidateId = null;
    $('voterNameInput').value = '';
    if ($('voterPhoneInput')) $('voterPhoneInput').value = '';
    $('voterNoteInput').value = '';
    $('nameErrorMsg').classList.add('hidden');
    showStep(2);
    setTimeout(() => $('voterNameInput').focus({ preventScroll: true }), 60);
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showBoothAlert(
        'warn',
        'Camera Unavailable',
        'Camera access is blocked by the browser. Open via HTTPS (or start-voting-machine.bat), or use Upload QR Photo.'
      );
      return;
    }
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      cameraStream = stream;
      const video = $('cameraVideo');
      video.srcObject = stream;
      await video.play();
      $('cameraPlaceholder').classList.add('hidden');
      $('btnStartCamera').classList.add('hidden');
      $('btnStopCamera').classList.remove('hidden');
      $('btnSwitchCamera').classList.remove('hidden');
      $('scannerStatusBadge').textContent = 'Scanning…';
      $('scannerStatusBadge').className = 'badge badge-green';
      $('cameraHint').textContent = 'Align the Master QR Code inside the frame';
      hideBoothAlert();
      scanRafId = requestAnimationFrame(scanVideoFrame);
    } catch (err) {
      showBoothAlert(
        'warn',
        'Could Not Start Camera',
        `Camera permission was denied or the camera is busy (${err.message}).`
      );
    }
  }

  function stopCamera() {
    if (scanRafId) {
      cancelAnimationFrame(scanRafId);
      scanRafId = null;
    }
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    const video = $('cameraVideo');
    if (video) video.srcObject = null;
    $('cameraPlaceholder').classList.remove('hidden');
    $('btnStartCamera').classList.remove('hidden');
    $('btnStopCamera').classList.add('hidden');
    $('btnSwitchCamera').classList.add('hidden');
    $('scannerStatusBadge').textContent = 'Ready';
    $('scannerStatusBadge').className = 'badge badge-navy';
    $('cameraHint').textContent = 'Camera is off — press "Start Camera"';
  }

  function scanVideoFrame() {
    const video = $('cameraVideo');
    if (!cameraStream || !video || video.readyState < 2) {
      scanRafId = requestAnimationFrame(scanVideoFrame);
      return;
    }
    const canvas = $('cameraCanvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const targetW = Math.min(video.videoWidth, 640);
    const scale = targetW / (video.videoWidth || 1);
    const targetH = Math.round((video.videoHeight || 1) * scale);
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.drawImage(video, 0, 0, targetW, targetH);

    if (typeof window.jsQR === 'function') {
      const imgData = ctx.getImageData(0, 0, targetW, targetH);
      const code = window.jsQR(imgData.data, imgData.width, imgData.height, {
        inversionAttempts: 'attemptBoth',
      });
      if (code && code.data) {
        const now = Date.now();
        if (now - lastScannedAt > 1800) {
          lastScannedAt = now;
          handleMasterQrScanned(code.data);
          if (currentVoter || !$('nameView').classList.contains('hidden')) return;
        }
      }
    }
    scanRafId = requestAnimationFrame(scanVideoFrame);
  }

  function decodeQrFromImageFile(file) {
    if (!file || typeof window.jsQR !== 'function') return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = $('cameraCanvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = window.jsQR(imgData.data, imgData.width, imgData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (code && code.data) {
          handleMasterQrScanned(code.data);
        } else {
          playErrorBuzz();
          showBoothAlert('warn', 'No QR Detected', 'Could not detect a clear QR code in the uploaded image.');
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------------- Master QR Download & Poster Print ---------------- */
  function drawRoundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function downloadMasterQrPng() {
    if (typeof window.qrcode !== 'function') return;
    const val = state.settings.masterQrValue || getSmartDefaultQr();
    const qr = window.qrcode(0, 'H');
    qr.addData(val);
    qr.make();

    const finishDraw = (logoImg) => {
      const W = 800;
      const H = 980;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');

      // Outer colorful gradient background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#b91c1c');
      bg.addColorStop(0.5, '#f59e0b');
      bg.addColorStop(1, '#0b6e3c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Inner white poster card
      drawRoundRectPath(ctx, 28, 28, W - 56, H - 56, 36);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Top school logo
      if (logoImg) {
        ctx.drawImage(logoImg, (W - 110) / 2, 52, 110, 110);
      }

      // Header title
      ctx.fillStyle = '#0f2557';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.settings.electionTitle.slice(0, 32), W / 2, 206);

      // Pill badge
      drawRoundRectPath(ctx, (W - 290) / 2, 224, 290, 44, 22);
      const pillG = ctx.createLinearGradient((W - 290) / 2, 0, (W + 290) / 2, 0);
      pillG.addColorStop(0, '#b91c1c');
      pillG.addColorStop(1, '#0b6e3c');
      ctx.fillStyle = pillG;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('SCAN TO VOTE', W / 2, 253);

      // Branded colorful QR matrix
      const qrBoxSize = 530;
      const qrX = (W - qrBoxSize) / 2;
      const qrY = 290;
      drawRoundRectPath(ctx, qrX - 14, qrY - 14, qrBoxSize + 28, qrBoxSize + 28, 28);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();

      const count = qr.getModuleCount();
      const margin = 3;
      const total = count + margin * 2;
      const cell = qrBoxSize / total;

      const isFinder = (r, col) =>
        (r < 7 && col < 7) ||
        (r < 7 && col >= count - 7) ||
        (r >= count - 7 && col < 7);

      const logoModules = Math.max(7, Math.round(count * 0.23));
      const logoStart = (count - logoModules) / 2;
      const logoEnd = logoStart + logoModules;
      const isCenterLogo = (r, col) =>
        r >= logoStart - 0.55 &&
        r < logoEnd + 0.55 &&
        col >= logoStart - 0.55 &&
        col < logoEnd + 0.55;

      const qg = ctx.createLinearGradient(qrX, qrY, qrX + qrBoxSize, qrY + qrBoxSize);
      qg.addColorStop(0, '#0b5d33');
      qg.addColorStop(0.5, '#0f2557');
      qg.addColorStop(1, '#991b1b');
      ctx.fillStyle = qg;

      for (let r = 0; r < count; r++) {
        for (let col = 0; col < count; col++) {
          if (!qr.isDark(r, col) || isFinder(r, col) || isCenterLogo(r, col)) continue;
          const x = qrX + (col + margin + 0.04) * cell;
          const y = qrY + (r + margin + 0.04) * cell;
          drawRoundRectPath(ctx, x, y, cell * 0.92, cell * 0.92, cell * 0.3);
          ctx.fill();
        }
      }

      const drawEye = (ox, oy, outerColor, innerColor) => {
        const ex = qrX + (ox + margin) * cell;
        const ey = qrY + (oy + margin) * cell;
        drawRoundRectPath(ctx, ex + cell * 0.5, ey + cell * 0.5, cell * 6, cell * 6, cell * 1.5);
        ctx.strokeStyle = outerColor;
        ctx.lineWidth = cell;
        ctx.stroke();
        drawRoundRectPath(ctx, ex + cell * 2, ey + cell * 2, cell * 3, cell * 3, cell * 0.85);
        ctx.fillStyle = innerColor;
        ctx.fill();
      };

      drawEye(0, 0, '#b91c1c', '#0b6e3c');
      drawEye(count - 7, 0, '#0f2557', '#b91c1c');
      drawEye(0, count - 7, '#0b6e3c', '#0f2557');

      // Center logo badge
      const lx = qrX + (margin + logoStart) * cell;
      const ly = qrY + (margin + logoStart) * cell;
      const ls = logoModules * cell;
      drawRoundRectPath(ctx, lx - cell * 0.55, ly - cell * 0.55, ls + cell * 1.1, ls + cell * 1.1, cell * 1.4);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();
      if (logoImg) {
        ctx.drawImage(logoImg, lx, ly, ls, ls);
      }

      // Footer text
      ctx.fillStyle = '#0f2557';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(val.slice(0, 48), W / 2, 870);
      ctx.fillStyle = '#0b6e3c';
      ctx.font = 'bold 21px sans-serif';
      ctx.fillText('Scan QR → Enter Name → Mark & Vote → Print Slip', W / 2, 912);

      const a = document.createElement('a');
      a.download = 'School-Branded-Voting-QR.png';
      a.href = c.toDataURL('image/png');
      a.click();
    };

    const logo = new Image();
    logo.onload = () => finishDraw(logo);
    logo.onerror = () => finishDraw(null);
    logo.src = SCHOOL_LOGO_SRC;
  }

  function printMasterQrPoster() {
    const val = state.settings.masterQrValue || getSmartDefaultQr();
    $('posterTitle').textContent = state.settings.electionTitle;
    $('posterSub').textContent = 'Scan This QR Code To Cast Your Vote';
    $('posterQrBox').innerHTML = generateBrandedQrSvg(val, 360);
    $('posterCodeText').textContent = val;

    document.body.classList.remove('print-mode-slip');
    document.body.classList.add('print-mode-poster');
    setTimeout(() => window.print(), 120);
  }

  /* ---------------- STEP 2 -> STEP 3: Voter Name & Candidate List ---------------- */
  function getSmsCountryCode() {
    const raw = String(state.settings.smsCountryCode || '91').replace(/\D/g, '');
    return raw || '91';
  }

  function normalizeSmsPhone(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return { empty: true, valid: false, e164: '', masked: '' };
    const hasPlus = trimmed.startsWith('+');
    let digits = trimmed.replace(/\D/g, '');
    const cc = getSmsCountryCode();
    if (!hasPlus) {
      if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
      if (digits.length === 10 && cc === '91') {
        digits = '91' + digits;
      } else if (digits.length >= 7 && digits.length <= 10 && !digits.startsWith(cc)) {
        digits = cc + digits;
      }
    }
    const validIndia = cc === '91' && /^91[6-9]\d{9}$/.test(digits);
    const validIntl = digits.length >= 10 && digits.length <= 15 && /^[1-9]\d+$/.test(digits);
    const valid = validIndia || (hasPlus && validIntl) || (cc !== '91' && validIntl);
    const prefix = digits.length > 10 ? digits.slice(0, digits.length - 10) : cc;
    return {
      empty: false,
      valid,
      e164: valid ? '+' + digits : '',
      masked: valid ? `+${prefix} XXXXX-XX${digits.slice(-3)}` : '',
    };
  }

  function formatSmsMessage(template, rec) {
    const dt = formatDateTime(rec.timestamp || Date.now());
    return String(template || DEFAULT_SMS_TEMPLATE)
      .replace(/\{name\}/gi, rec.voterName || 'Voter')
      .replace(/\{slip\}/gi, rec.slipNo || '')
      .replace(/\{ref\}/gi, rec.hash || '')
      .replace(/\{time\}/gi, `${dt.date} ${dt.time}`)
      .replace(/\{title\}/gi, state.settings.electionTitle || 'QR Voting Machine');
  }

  async function sendTextBeeSms(rec, phoneOverride, statusElOverride, badgeElOverride) {
    const statusEl = statusElOverride || $('smsStatusText');
    const badgeEl = badgeElOverride || $('smsBoxBadge');
    const raw = phoneOverride !== undefined ? phoneOverride : ($('rcptSmsPhone')?.value || rec.phone || '');
    const parsed = normalizeSmsPhone(raw);

    if (!parsed.valid) {
      if (statusEl) {
        statusEl.className = 'scb-status err';
        statusEl.textContent = '⚠️ Enter a valid 10-digit mobile number (or +country code).';
      }
      if (badgeEl) {
        badgeEl.textContent = 'Invalid';
        badgeEl.className = 'badge badge-amber';
      }
      return false;
    }

    if (statusEl) {
      statusEl.className = 'scb-status';
      statusEl.textContent = `📨 Sending confirmation SMS to ${parsed.masked}…`;
    }
    if (badgeEl) {
      badgeEl.textContent = 'Sending…';
      badgeEl.className = 'badge badge-navy';
    }

    const smsMessage = formatSmsMessage(state.settings.smsTemplate, rec);

    // Native Android APK Bridge: silent zero-API SMS directly from the phone's own SIM!
    if (window.AndroidSmsBridge && typeof window.AndroidSmsBridge.sendSms === 'function') {
      window.onAndroidSmsResult = (ok, detail) => {
        if (ok) {
          if (statusEl) {
            statusEl.className = 'scb-status ok';
            statusEl.textContent = `✅ Silent SMS sent from phone SIM to ${parsed.masked}!`;
          }
          if (badgeEl) {
            badgeEl.textContent = 'Sent (SIM) ✓';
            badgeEl.className = 'badge badge-green';
          }
        } else {
          if (statusEl) {
            statusEl.className = 'scb-status err';
            statusEl.textContent = `⚠️ ${detail || 'SIM SMS failed. Check SEND_SMS permission & SIM pack.'}`;
          }
          if (badgeEl) {
            badgeEl.textContent = 'Failed';
            badgeEl.className = 'badge badge-amber';
          }
        }
      };
      try {
        window.AndroidSmsBridge.sendSms(parsed.e164, smsMessage);
        return true;
      } catch {
        window.onAndroidSmsResult(false, 'Android SIM bridge error.');
        return false;
      }
    }

    try {
      const resp = await fetch('/api/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: parsed.e164,
          countryCode: getSmsCountryCode(),
          voterName: rec.voterName,
          slipNo: rec.slipNo,
          hash: rec.hash,
          message: smsMessage,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.ok) {
        if (statusEl) {
          statusEl.className = 'scb-status ok';
          statusEl.textContent = `✅ SMS queued to ${data.maskedPhone || parsed.masked}!`;
        }
        if (badgeEl) {
          badgeEl.textContent = 'Sent ✓';
          badgeEl.className = 'badge badge-green';
        }
        return true;
      } else {
        if (statusEl) {
          statusEl.className = 'scb-status err';
          statusEl.textContent = `⚠️ ${data.error || 'Could not send SMS. Check TextBee env vars on Vercel.'}`;
        }
        if (badgeEl) {
          badgeEl.textContent = 'Failed';
          badgeEl.className = 'badge badge-amber';
        }
        return false;
      }
    } catch {
      if (statusEl) {
        statusEl.className = 'scb-status err';
        statusEl.textContent = '⚠️ Network error reaching /api/send-sms.';
      }
      if (badgeEl) {
        badgeEl.textContent = 'Offline';
        badgeEl.className = 'badge badge-amber';
      }
      return false;
    }
  }

  function submitVoterName() {
    const name = $('voterNameInput').value.trim();
    const rawPhone = ($('voterPhoneInput')?.value || '').trim();
    const parsedPhone = normalizeSmsPhone(rawPhone);
    const note = $('voterNoteInput').value.trim();
    const errEl = $('nameErrorMsg');

    if (name.length < 2) {
      errEl.textContent = 'Please enter your full name (at least 2 characters).';
      errEl.classList.remove('hidden');
      playErrorBuzz();
      return;
    }

    if (state.settings.requirePhone && !parsedPhone.valid) {
      errEl.textContent = 'Please enter a valid 10-digit mobile number.';
      errEl.classList.remove('hidden');
      playErrorBuzz();
      return;
    }

    if (!parsedPhone.empty && !parsedPhone.valid) {
      errEl.textContent = 'Mobile number looks invalid. Enter a 10-digit number (or +country code).';
      errEl.classList.remove('hidden');
      playErrorBuzz();
      return;
    }

    if (state.settings.blockDuplicateName) {
      const exists = state.voterRoll.find(
        (v) => v.voterName.trim().toLowerCase() === name.toLowerCase()
      );
      if (exists) {
        errEl.textContent = `"${name}" has already voted (${formatDateTime(exists.timestamp).full}).`;
        errEl.classList.remove('hidden');
        playErrorBuzz();
        const dupMsg = /^kn/i.test(state.settings.voiceLang || 'kn-IN')
          ? `ಆತ್ಮೀಯ ${name}, ನೀವು ಈಗಾಗಲೇ ಮತದಾನ ಮಾಡಿದ್ದೀರಿ.`
          : `Dear ${name}, your vote has already been recorded`;
        speakText(dupMsg);
        return;
      }
    }

    errEl.classList.add('hidden');
    currentVoter = {
      name,
      phone: parsedPhone.valid ? parsedPhone.e164 : '',
      phoneMasked: parsedPhone.valid ? parsedPhone.masked : '',
      note,
    };
    markedCandidateId = null;
    openBallotStep();
  }

  function openBallotStep() {
    voteCasting = false;
    $('activeVoterName').textContent = currentVoter.name;
    $('activeVoterMeta').textContent = currentVoter.note
      ? `${currentVoter.note} • Press the BLUE button next to your chosen candidate to vote`
      : 'Press the BLUE button next to your chosen candidate to cast your vote';

    // Reset EVM hardware indicators to READY state
    $('evmReadyLamp').classList.add('on');
    $('evmUnitBadge').textContent = 'UNLOCKED';
    $('evmUnitBadge').classList.remove('locked');
    $('evmStatusPlate').textContent = 'READY — PRESS BLUE BUTTON TO VOTE';
    $('evmStatusPlate').classList.remove('recorded');
    $('btnCancelBallot').disabled = false;

    renderBallotRows();
    showStep(3);
  }

  function renderBallotRows() {
    const box = $('ballotRowsContainer');
    const items = getAllBallotChoices();
    if (!items.length) {
      box.innerHTML = `<div style="padding:26px;text-align:center;background:#fff;" class="muted">No candidates found. Add candidates from the Admin Panel.</div>`;
      return;
    }

    box.innerHTML = items
      .map((c) => `
        <div class="real-evm-row ${c.isNota ? 'nota-evm-row' : ''}" data-cand-row="${escapeHtml(c.id)}">
          <div class="evm-paper-side">
            <div class="evm-sno">${c.serial}</div>
            <div class="evm-photo-box">${renderCandidatePhotoHtml(c)}</div>
            <div class="evm-cand-block">
              <div class="evm-cand-name">${escapeHtml(c.name)}</div>
              <div class="evm-cand-party">${escapeHtml(c.party)}</div>
            </div>
            <div class="evm-sym-box">${renderSymbolHtml(c)}</div>
          </div>
          <div class="evm-panel-side">
            <div class="evm-led-cell">
              <span class="evm-lamp evm-lamp-red" data-cand-led="${escapeHtml(c.id)}"></span>
            </div>
            <button
              type="button"
              class="real-blue-btn"
              data-vote-btn="${escapeHtml(c.id)}"
              aria-label="Vote for ${escapeHtml(c.name)}"
            >
              ${escapeHtml(t('voteBtn'))}
            </button>
          </div>
        </div>
      `)
      .join('');

    box.querySelectorAll('[data-vote-btn]').forEach((btn) => {
      btn.addEventListener('click', () => handleEvmButtonPress(btn.dataset.voteBtn));
    });
  }

  function handleEvmButtonPress(candId) {
    if (voteCasting || !currentVoter) return;
    const cand = getAllBallotChoices().find((c) => c.id === candId);
    if (!cand) return;

    // 1. Physically lock all buttons & show authentic EVM beep + red LED feedback
    voteCasting = true;
    markedCandidateId = candId;
    ensureAudio();
    $('btnCancelBallot').disabled = true;
    $('evmReadyLamp').classList.remove('on');
    $('evmUnitBadge').textContent = 'LOCKED';
    $('evmUnitBadge').classList.add('locked');
    $('evmStatusPlate').textContent = 'VOTE RECORDED — PRINTING VVPAT SLIP…';
    $('evmStatusPlate').classList.add('recorded');

    document.querySelectorAll('[data-vote-btn]').forEach((b) => {
      b.disabled = true;
      if (b.dataset.voteBtn === candId) b.classList.add('pressed');
    });

    const led = document.querySelector(`[data-cand-led="${CSS.escape(candId)}"]`);
    const row = document.querySelector(`[data-cand-row="${CSS.escape(candId)}"]`);
    if (led) led.classList.add('on');
    if (row) row.classList.add('evm-row-voted');

    // 2. Record vote immediately
    const now = Date.now();
    state.slipCounter += 1;
    const slipNo = '#' + String(state.slipCounter).padStart(4, '0');
    const hash = makeHash(slipNo, currentVoter.name, 'SECRET-BALLOT');

    // Receipt record omits candidate choice completely for strict secret ballot
    const record = {
      slipNo,
      timestamp: now,
      voterName: currentVoter.name,
      phone: currentVoter.phone || '',
      phoneMasked: currentVoter.phoneMasked || '',
      voterNote: currentVoter.note || '',
      hash,
    };

    // Secret Ballot storage: record participation separately from anonymous candidate tally
    const participationNote = [
      currentVoter.phoneMasked || '',
      currentVoter.note || '',
    ].filter(Boolean).join(' • ');
    state.voterRoll.unshift({
      serial: state.slipCounter,
      voterName: currentVoter.name,
      voterNote: participationNote,
      timestamp: now,
    });
    state.ballotCounts[cand.id] = (Number(state.ballotCounts[cand.id]) || 0) + 1;
    lastVoteRecord = record;
    saveState();

    // 3. Play authentic long Indian EVM Beep right on button press
    playEvmBeep(1100);

    // 4. After the 1.15s LED/beep hold, transition to VVPAT Slip + Voice Confirmation
    setTimeout(() => {
      if (lastVoteRecord !== record) return;
      populateReceiptScreen(record);
      showStep(4);
      launchConfetti();

      const wrap = $('vvpatPaperWrap');
      wrap.classList.add('hidden');
      void wrap.offsetWidth;
      wrap.classList.remove('hidden');

      const voiceMsg = formatVoiceMessage(state.settings.voiceTemplate, record.voterName);
      $('voiceMsgText').textContent = voiceMsg;
      speakText(voiceMsg, false, true);

      // Show TextBee SMS box & auto-send if enabled and phone provided
      const smsBox = $('smsBox');
      if (smsBox) {
        const showSms = state.settings.enableSms !== false;
        smsBox.classList.toggle('hidden', !showSms);
        if (showSms) {
          $('rcptSmsPhone').value = record.phone || '';
          $('smsBoxBadge').textContent = 'Ready';
          $('smsBoxBadge').className = 'badge badge-navy';
          $('smsStatusText').className = 'scb-status';
          $('smsStatusText').textContent = t('smsHint');
          if (record.phone) {
            sendTextBeeSms(record, record.phone);
          }
        }
      }

      if (state.settings.autoPrint) {
        setTimeout(() => printVotePaper(record), 1200);
      }
      startResetTimerIfEnabled();
    }, 1150);
  }

  function launchConfetti() {
    const layer = $('confettiLayer');
    if (!layer) return;
    layer.innerHTML = '';
    const colors = ['#f97316', '#facc15', '#16a34a', '#2563eb', '#dc2626', '#8b5cf6'];
    for (let i = 0; i < 24; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = `${Math.random() * 96}%`;
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${Math.random() * 0.45}s`;
      p.style.animationDuration = `${1.9 + Math.random() * 1.1}s`;
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(p);
    }
    setTimeout(() => { layer.innerHTML = ''; }, 3500);
  }

  function populateReceiptScreen(rec) {
    const dt = formatDateTime(rec.timestamp);
    $('vpOrgTitle').textContent = state.settings.electionTitle;
    $('vpSlipNo').textContent = rec.slipNo;
    $('vpTime').textContent = `${dt.date} ${dt.time}`;
    if (state.settings.showVoterOnSlip) {
      $('vpVoterRow').classList.remove('hidden');
      $('vpVoterName').textContent = rec.voterName;
    } else {
      $('vpVoterRow').classList.add('hidden');
    }
    $('vpSymbol').textContent = '✅';
    $('vpCandName').textContent = 'VOTE RECORDED';
    $('vpPartyName').textContent = '🔒 Secret Ballot • Choice Private';
    $('vpQrBox').innerHTML = generateQrSvg(`${rec.slipNo}|${rec.hash}|VOTE-RECORDED`, 66);
    $('vpHash').textContent = rec.hash;
    $('vpFooter').textContent = state.settings.slipFooter;

    $('rcptHeading').textContent = t('thankYou', { name: rec.voterName });
    $('rsSlipNo').textContent = rec.slipNo;
    $('rsVoterName').textContent = rec.voterName;
    $('rsHash').textContent = rec.hash;
  }

  function printVotePaper(rec) {
    if (!rec) return;
    clearInterval(resetTimerId);
    resetTimerId = null;
    $('resetCountdownTag').textContent = '';
    $('countdownWrap').classList.add('hidden');

    const dt = formatDateTime(rec.timestamp);
    $('psOrgTitle').textContent = state.settings.electionTitle;
    $('psSubtitle').textContent = 'VOTE CONFIRMATION SLIP';
    $('psSlipNo').textContent = rec.slipNo;
    $('psDate').textContent = dt.date;
    $('psTime').textContent = dt.time;

    if (state.settings.showVoterOnSlip) {
      $('psVoterBlock').classList.remove('hidden');
      $('psVoterName').textContent = rec.voterName;
      if (rec.voterNote) {
        $('psVoterNoteRow').classList.remove('hidden');
        $('psVoterNote').textContent = rec.voterNote;
      } else {
        $('psVoterNoteRow').classList.add('hidden');
      }
    } else {
      $('psVoterBlock').classList.add('hidden');
    }

    $('psSymbol').textContent = '✓';
    $('psCandName').textContent = 'VOTE RECORDED';
    $('psPartyName').textContent = 'Secret Ballot - Choice Private';
    $('psQrBox').innerHTML = generateQrSvg(`${rec.slipNo}|${rec.hash}|VOTE-RECORDED`, 96);
    $('psHash').textContent = rec.hash;
    $('psFooter').textContent = state.settings.slipFooter;

    document.body.classList.remove('print-mode-poster');
    document.body.classList.add('print-mode-slip');
    setTimeout(() => window.print(), 80);
  }

  function startResetTimerIfEnabled() {
    clearInterval(resetTimerId);
    const total = Number(state.settings.autoResetSec) || 0;
    if (total <= 0) {
      $('countdownWrap').classList.add('hidden');
      $('resetCountdownTag').textContent = '';
      return;
    }
    resetRemaining = total;
    $('countdownWrap').classList.remove('hidden');
    $('resetCountdownTag').textContent = `(${resetRemaining}s)`;
    $('countdownBar').style.width = '100%';

    resetTimerId = setInterval(() => {
      resetRemaining -= 1;
      $('resetCountdownTag').textContent = `(${Math.max(0, resetRemaining)}s)`;
      $('countdownBar').style.width = `${Math.max(0, (resetRemaining / total) * 100)}%`;
      if (resetRemaining <= 0) {
        returnToScanStep();
      }
    }, 1000);
  }

  function returnToScanStep() {
    currentVoter = null;
    markedCandidateId = null;
    lastVoteRecord = null;
    $('manualQrInput').value = '';
    showStep(1);
  }

  /* ---------------- Candidate Edit Mode Helpers ---------------- */
  function startEditCandidate(candId) {
    const cand = state.candidates.find((c) => c.id === candId);
    if (!cand) return;
    editingCandidateId = candId;
    uploadedCandImage = cand.image || null;
    uploadedCandPhoto = cand.photo || null;
    $('candFormHeading').textContent = `✏️ Edit Candidate: ${cand.name}`;
    $('btnSubmitCandForm').textContent = 'Save Changes';
    $('btnSubmitCandForm').className = 'btn btn-success btn-sm';
    $('btnCancelEditCand').classList.remove('hidden');
    $('newCandName').value = cand.name;
    $('newCandParty').value = cand.party;
    $('newCandSymbol').value = cand.symbol || '🌟';
    updateCandPhotoPreview();
    $('newCandName').focus();
    renderAdminCandidates();
  }

  function resetCandidateForm() {
    editingCandidateId = null;
    uploadedCandImage = null;
    uploadedCandPhoto = null;
    $('candFormHeading').textContent = '+ Add New Candidate';
    $('btnSubmitCandForm').textContent = 'Add Candidate';
    $('btnSubmitCandForm').className = 'btn btn-primary btn-sm';
    $('btnCancelEditCand').classList.add('hidden');
    $('newCandName').value = '';
    $('newCandParty').value = '';
    $('newCandSymbol').value = '🌟';
    updateCandPhotoPreview();
    renderAdminCandidates();
  }

  /* ---------------- Admin Panel: Winner, Results & Voter Log ---------------- */
  function openAdminPin() {
    $('adminPinInput').value = '';
    $('adminPinError').classList.add('hidden');
    $('adminPinModal').classList.remove('hidden');
    setTimeout(() => $('adminPinInput').focus(), 50);
  }

  function openAdminPanel() {
    clearInterval(resetTimerId);
    renderAdminResults();
    renderAdminWhoVoted();
    renderAdminCandidates();
    loadSettingsIntoForm();
    renderMasterQrVisuals();
    $('setMasterQrValue').value = state.settings.masterQrValue || getSmartDefaultQr();
    $('adminModal').classList.remove('hidden');
  }

  function switchAdminTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-pane').forEach((p) => {
      p.classList.toggle('active', p.id === tabId);
    });
  }

  function renderAdminResults() {
    const tallies = computeTallies();
    const totalVotes = getTotalBallotCount();
    const candidateRows = tallies.filter((t) => !t.isNota);
    const topVotes = candidateRows.length ? candidateRows[0].votes : 0;
    const runners = candidateRows.filter((t) => t.votes === topVotes && topVotes > 0);
    const secondVotes = candidateRows.length > 1 ? candidateRows[1].votes : 0;
    const leadMargin = topVotes > 0 ? topVotes - secondVotes : 0;

    $('kpiTotalVotes').textContent = totalVotes;
    $('kpiTotalCands').textContent = state.candidates.length;
    $('kpiTopVotes').textContent = topVotes;
    $('kpiLeadMargin').textContent = runners.length > 1 ? 'TIE' : leadMargin;

    // Winner Banner
    const wb = $('winnerBannerBox');
    if (totalVotes === 0 || topVotes === 0) {
      wb.className = 'winner-banner empty';
      wb.innerHTML = `
        <div class="win-left">
          <div class="win-trophy">🗳️</div>
          <div>
            <div class="win-tag">Election Status</div>
            <div class="win-name">No Winner Yet</div>
            <div class="win-sub">The leading candidate will appear here automatically once votes are cast.</div>
          </div>
        </div>
      `;
    } else if (runners.length > 1) {
      wb.className = 'winner-banner tie';
      wb.innerHTML = `
        <div class="win-left">
          <div class="win-trophy">🤝</div>
          <div>
            <div class="win-tag">Tie Result</div>
            <div class="win-name">${runners.map((r) => escapeHtml(r.name)).join(' & ')}</div>
            <div class="win-sub">These candidates are tied with ${topVotes} vote${topVotes === 1 ? '' : 's'} each.</div>
          </div>
        </div>
        <div class="win-stat-pill">
          <strong>${topVotes}</strong>
          <span>Votes Each</span>
        </div>
      `;
    } else {
      const w = runners[0];
      const pct = ((w.votes / totalVotes) * 100).toFixed(1);
      wb.className = 'winner-banner';
      wb.innerHTML = `
        <div class="win-left">
          ${w.photo ? `<img src="${w.photo}" alt="${escapeHtml(w.name)}" class="win-photo" />` : `<div class="win-trophy">🏆</div>`}
          <div>
            <div class="win-tag">🏆 CURRENT WINNER</div>
            <div class="win-name">${renderSymbolHtml(w)} ${escapeHtml(w.name)}</div>
            <div class="win-sub">${escapeHtml(w.party)} • Lead Margin: +${leadMargin} vote${leadMargin === 1 ? '' : 's'}</div>
          </div>
        </div>
        <div class="win-stat-pill">
          <strong>${w.votes}</strong>
          <span>${pct}% Votes</span>
        </div>
      `;
    }

    // Votes by Candidate Bar Chart
    const box = $('resultsChartBox');
    box.innerHTML = tallies
      .map((r) => {
        const pct = totalVotes ? ((r.votes / totalVotes) * 100).toFixed(1) : '0.0';
        const isLeader = !r.isNota && topVotes > 0 && r.votes === topVotes && runners.length === 1;
        return `
          <div class="res-row ${isLeader ? 'leader' : ''}">
            <div class="res-head">
              <div class="res-cand">
                <span class="res-sym">${renderSymbolHtml(r)}</span>
                <div>
                  <div>${escapeHtml(r.name)} ${isLeader ? '<span class="badge badge-green">🏆 Winner</span>' : ''}</div>
                  <div class="muted small">${escapeHtml(r.party)}</div>
                </div>
              </div>
              <div style="text-align:right;font-variant-numeric:tabular-nums;">
                <strong style="font-size:19px;">${r.votes}</strong>
                <div class="muted small">${pct}%</div>
              </div>
            </div>
            <div class="res-track">
              <div class="res-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderAdminWhoVoted() {
    const roll = state.voterRoll || [];
    if ($('voterRollCountBadge')) {
      $('voterRollCountBadge').textContent = `${roll.length} Voted`;
    }

    const q = ($('logSearchInput').value || '').trim().toLowerCase();
    const filtered = roll.filter((v) => {
      if (!q) return true;
      return (
        String(v.voterName || '').toLowerCase().includes(q) ||
        String(v.voterNote || '').toLowerCase().includes(q)
      );
    });

    const tbody = $('logsTableBody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:20px;" class="muted">No voters have cast a vote yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (v, idx) => `
        <tr>
          <td><strong>#${v.serial || (filtered.length - idx)}</strong></td>
          <td><strong>${escapeHtml(v.voterName)}</strong></td>
          <td>${escapeHtml(v.voterNote || '-')}</td>
          <td class="small">${escapeHtml(formatDateTime(v.timestamp).full)}</td>
          <td><span class="badge badge-green">✓ Voted</span></td>
        </tr>
      `
      )
      .join('');
  }

  function renderSymbolPicker() {
    const picker = $('symbolPicker');
    picker.innerHTML = SYMBOL_CHOICES.map(
      (s) => `<button type="button" class="sym-chip" data-sym="${s}">${s}</button>`
    ).join('');
    picker.querySelectorAll('[data-sym]').forEach((b) => {
      b.addEventListener('click', () => {
        $('newCandSymbol').value = b.dataset.sym;
        uploadedCandImage = null;
      });
    });
  }

  function renderAdminCandidates() {
    $('chkEnableNota').checked = !!state.settings.enableNota;
    const tallies = computeTallies();
    const countMap = new Map(tallies.map((t) => [t.id, t.votes]));
    const box = $('candidatesAdminList');
    if (!state.candidates.length) {
      box.innerHTML = `<p class="muted small">No candidates added yet.</p>`;
      return;
    }

    box.innerHTML = state.candidates
      .map(
        (c, i) => `
        <div class="cand-admin-card ${editingCandidateId === c.id ? 'editing-cand' : ''}">
          <div class="cand-admin-photo">${renderCandidatePhotoHtml(c)}</div>
          <div class="cand-admin-sym">${renderSymbolHtml(c)}</div>
          <div class="cand-admin-info">
            <strong>#${i + 1} ${escapeHtml(c.name)}</strong>
            <span>${escapeHtml(c.party)} • Votes: ${countMap.get(c.id) || 0}</span>
          </div>
          <div class="cand-card-actions">
            <button type="button" class="btn btn-outline btn-sm" data-edit-cand="${escapeHtml(c.id)}" title="Edit candidate">✏️ Edit</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-del-cand="${escapeHtml(c.id)}" title="Delete candidate">✕</button>
          </div>
        </div>
      `
      )
      .join('');

    box.querySelectorAll('[data-edit-cand]').forEach((b) => {
      b.addEventListener('click', () => startEditCandidate(b.dataset.editCand));
    });

    box.querySelectorAll('[data-del-cand]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!confirm('Remove this candidate from the list?')) return;
        const delId = b.dataset.delCand;
        state.candidates = state.candidates.filter((c) => c.id !== delId);
        if (editingCandidateId === delId) {
          resetCandidateForm();
        }
        saveState();
        renderAdminCandidates();
        renderAdminResults();
        renderAdminWhoVoted();
        showToast('Candidate removed.');
      });
    });
  }

  function loadSettingsIntoForm() {
    const s = state.settings;
    $('setDisplayLang').value = s.displayLang || 'en';
    $('setElectionTitle').value = s.electionTitle;
    $('setElectionSubtitle').value = s.electionSubtitle;
    $('setAutoResetSec').value = s.autoResetSec;
    $('setBlockDuplicateName').checked = !!s.blockDuplicateName;

    $('setEnableBeep').checked = !!s.enableBeep;
    $('setEnableVoice').checked = !!s.enableVoice;
    $('setVoiceLang').value = s.voiceLang || 'kn-IN';
    $('setVoiceTemplate').value = s.voiceTemplate;
    $('setVoiceRate').value = s.voiceRate;
    $('lblVoiceRate').textContent = Number(s.voiceRate).toFixed(2);
    $('setVoicePitch').value = s.voicePitch;
    $('lblVoicePitch').textContent = Number(s.voicePitch).toFixed(2);
    populateVoiceSelect();

    $('setSlipWidth').value = s.slipWidth;
    $('setAutoPrint').checked = !!s.autoPrint;
    $('setShowVoterOnSlip').checked = !!s.showVoterOnSlip;
    $('setSlipFooter').value = s.slipFooter;
    if ($('setEnableSms')) $('setEnableSms').checked = s.enableSms !== false;
    if ($('setRequirePhone')) $('setRequirePhone').checked = !!s.requirePhone;
    if ($('setSmsCountryCode')) $('setSmsCountryCode').value = s.smsCountryCode || '91';
    if ($('setSmsTemplate')) $('setSmsTemplate').value = s.smsTemplate || DEFAULT_SMS_TEMPLATE;
  }

  function saveSettingsFromForm() {
    const s = state.settings;
    s.displayLang = $('setDisplayLang').value || 'en';
    s.electionTitle = $('setElectionTitle').value.trim() || 'QR Electronic Voting Machine';
    s.electionSubtitle = $('setElectionSubtitle').value.trim() || 'Single QR Scan • Mark & Vote • Print Vote Slip • Voice';
    s.autoResetSec = Math.min(60, Math.max(0, Number($('setAutoResetSec').value) || 0));
    s.blockDuplicateName = $('setBlockDuplicateName').checked;

    s.enableBeep = $('setEnableBeep').checked;
    s.enableVoice = $('setEnableVoice').checked;
    s.voiceLang = $('setVoiceLang').value || 'kn-IN';
    s.voiceTemplate = $('setVoiceTemplate').value.trim() || VOICE_PRESETS[s.voiceLang] || VOICE_PRESETS['kn-IN'];
    s.voiceName = $('setVoiceName').value;
    s.voiceRate = Number($('setVoiceRate').value) || 0.95;
    s.voicePitch = Number($('setVoicePitch').value) || 1.0;

    s.slipWidth = $('setSlipWidth').value;
    s.autoPrint = $('setAutoPrint').checked;
    s.showVoterOnSlip = $('setShowVoterOnSlip').checked;
    s.slipFooter = $('setSlipFooter').value.trim() || 'Thank you for voting!';
    if ($('setEnableSms')) s.enableSms = $('setEnableSms').checked;
    if ($('setRequirePhone')) s.requirePhone = $('setRequirePhone').checked;
    if ($('setSmsCountryCode')) s.smsCountryCode = $('setSmsCountryCode').value.replace(/\D/g, '') || '91';
    if ($('setSmsTemplate')) s.smsTemplate = $('setSmsTemplate').value.trim() || DEFAULT_SMS_TEMPLATE;

    saveState();
    applySettingsToUi();
    showToast('✅ All settings saved!');
  }

  function openResetElectionModal() {
    document.querySelector('input[name="resetMode"][value="votesOnly"]').checked = true;
    $('optCardVotesOnly').classList.add('active');
    $('optCardFullNew').classList.remove('active');
    $('fullNewElectionFields').classList.add('hidden');
    $('resetNewTitle').value = '';
    $('chkResetKeepSamples').checked = false;
    $('chkConfirmElectionReset').checked = false;
    $('btnConfirmElectionReset').disabled = true;
    $('resetElectionModal').classList.remove('hidden');
  }

  function closeResetElectionModal() {
    $('resetElectionModal').classList.add('hidden');
  }

  function performElectionReset() {
    const mode = document.querySelector('input[name="resetMode"]:checked')?.value || 'votesOnly';
    state.voterRoll = [];
    state.ballotCounts = {};
    state.slipCounter = 0;

    if (mode === 'fullNew') {
      const newTitle = $('resetNewTitle').value.trim();
      if (newTitle) state.settings.electionTitle = newTitle;
      if ($('chkResetKeepSamples').checked) {
        state.candidates = createDefaultState().candidates;
      } else {
        state.candidates = [];
      }
      resetCandidateForm();
    }

    currentVoter = null;
    markedCandidateId = null;
    lastVoteRecord = null;
    saveState();
    applySettingsToUi();
    renderAdminResults();
    renderAdminWhoVoted();
    renderAdminCandidates();
    loadSettingsIntoForm();
    closeResetElectionModal();
    showToast(
      mode === 'fullNew'
        ? '✅ New election ready! Add your new candidates.'
        : '✅ Election votes reset! Ready for the next round.'
    );
  }

  function exportBackupJson() {
    downloadFile(
      `qr-voting-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(state, null, 2),
      'application/json'
    );
  }

  /* ---------------- Event Binding ---------------- */
  function bindEvents() {
    // Header Display Language Pills (Independent from Voice Language!)
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyDisplayLanguage(btn.dataset.setLang, true);
        showToast(`Display: ${btn.textContent.trim()}`);
      });
    });

    $('setDisplayLang').addEventListener('change', (e) => {
      applyDisplayLanguage(e.target.value, true);
    });

    // Header
    $('btnToggleSound').addEventListener('click', () => {
      state.settings.soundMuted = !state.settings.soundMuted;
      saveState();
      applySettingsToUi();
      showToast(state.settings.soundMuted ? 'Sound Muted' : 'Sound ON');
    });

    $('btnFullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    $('btnOpenAdmin').addEventListener('click', openAdminPin);
    $('btnCloseAlert').addEventListener('click', hideBoothAlert);

    // Step 1: Master QR actions & scanner
    $('btnStartVotingNow').addEventListener('click', openNameEntryStep);
    $('btnDownloadMasterQr').addEventListener('click', downloadMasterQrPng);
    $('btnPrintMasterPoster').addEventListener('click', printMasterQrPoster);

    $('btnStartCamera').addEventListener('click', startCamera);
    $('btnStopCamera').addEventListener('click', stopCamera);
    $('btnSwitchCamera').addEventListener('click', () => {
      facingMode = facingMode === 'environment' ? 'user' : 'environment';
      startCamera();
    });

    $('qrImageInput').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) decodeQrFromImageFile(f);
      e.target.value = '';
    });

    $('manualQrForm').addEventListener('submit', (e) => {
      e.preventDefault();
      handleMasterQrScanned($('manualQrInput').value);
    });

    // Step 2: Voter Name Entry
    $('btnBackToScan').addEventListener('click', returnToScanStep);
    $('voterNameForm').addEventListener('submit', (e) => {
      e.preventDefault();
      submitVoterName();
    });

    // Step 3: Authentic EVM Ballot Unit
    $('btnCancelBallot').addEventListener('click', () => {
      if (!voteCasting) returnToScanStep();
    });

    // Step 4: Receipt, Voice & Print
    $('btnPrintSlip').addEventListener('click', () => printVotePaper(lastVoteRecord));
    $('btnSendSmsNow').addEventListener('click', () => {
      if (lastVoteRecord) {
        clearInterval(resetTimerId);
        resetTimerId = null;
        $('resetCountdownTag').textContent = '';
        $('countdownWrap').classList.add('hidden');
        sendTextBeeSms(lastVoteRecord);
      }
    });
    $('btnTestSms').addEventListener('click', () => {
      const oldTpl = state.settings.smsTemplate;
      const oldCc = state.settings.smsCountryCode;
      state.settings.smsTemplate = $('setSmsTemplate').value.trim() || DEFAULT_SMS_TEMPLATE;
      state.settings.smsCountryCode = $('setSmsCountryCode').value.replace(/\D/g, '') || '91';
      sendTextBeeSms(
        {
          voterName: 'Test Voter',
          slipNo: '#TEST',
          hash: 'VRF-TEST0001',
          timestamp: Date.now(),
        },
        $('testSmsPhone').value,
        $('testSmsResult'),
        null
      );
      state.settings.smsTemplate = oldTpl;
      state.settings.smsCountryCode = oldCc;
    });
    $('btnReplayVoice').addEventListener('click', () => {
      if (lastVoteRecord) {
        speakText(formatVoiceMessage(state.settings.voiceTemplate, lastVoteRecord.voterName), true, true);
      }
    });
    $('btnNextVoter').addEventListener('click', returnToScanStep);

    // Admin PIN
    $('btnCancelPin').addEventListener('click', () => $('adminPinModal').classList.add('hidden'));
    $('adminPinBackdrop').addEventListener('click', () => $('adminPinModal').classList.add('hidden'));
    $('adminPinForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('adminPinInput').value.trim() === String(state.settings.adminPin)) {
        $('adminPinModal').classList.add('hidden');
        openAdminPanel();
      } else {
        $('adminPinError').classList.remove('hidden');
        playErrorBuzz();
      }
    });

    // Admin modal & tabs
    $('btnCloseAdmin').addEventListener('click', () => {
      resetCandidateForm();
      $('adminModal').classList.add('hidden');
    });
    $('adminModalBackdrop').addEventListener('click', () => {
      resetCandidateForm();
      $('adminModal').classList.add('hidden');
    });
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchAdminTab(btn.dataset.tab));
    });
    $('btnGotoAllVoterLog').addEventListener('click', () => {
      renderAdminWhoVoted();
      switchAdminTab('tabWhoVoted');
    });

    // Admin Results actions
    $('btnExportResultsCsv').addEventListener('click', () => {
      const tallies = computeTallies();
      const rows = [['Rank', 'Candidate', 'Party', 'Votes']];
      tallies.forEach((t, i) => rows.push([i + 1, t.name, t.party, t.votes]));
      downloadFile('voting-results.csv', rows.map((r) => r.map(csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
    });

    $('btnResetVotesOnly').addEventListener('click', openResetElectionModal);
    $('btnOpenResetModalSettings').addEventListener('click', openResetElectionModal);
    $('btnCancelElectionReset').addEventListener('click', closeResetElectionModal);
    $('resetElectionBackdrop').addEventListener('click', closeResetElectionModal);
    $('btnResetModalBackup').addEventListener('click', exportBackupJson);
    $('btnConfirmElectionReset').addEventListener('click', performElectionReset);

    document.querySelectorAll('input[name="resetMode"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        const isFull = radio.value === 'fullNew' && radio.checked;
        $('optCardVotesOnly').classList.toggle('active', !isFull);
        $('optCardFullNew').classList.toggle('active', isFull);
        $('fullNewElectionFields').classList.toggle('hidden', !isFull);
      });
    });

    $('chkConfirmElectionReset').addEventListener('change', (e) => {
      $('btnConfirmElectionReset').disabled = !e.target.checked;
    });

    // Admin Voters Who Voted (Participation only — secret ballot)
    $('logSearchInput').addEventListener('input', renderAdminWhoVoted);
    $('btnExportLogCsv').addEventListener('click', () => {
      const rows = [['No', 'Voter Name', 'Mobile / Ward', 'Date & Time', 'Status']];
      (state.voterRoll || []).forEach((v, idx) =>
        rows.push([
          v.serial || ((state.voterRoll.length || 0) - idx),
          v.voterName,
          v.voterNote || '',
          formatDateTime(v.timestamp).full,
          'Voted',
        ])
      );
      downloadFile('voters-who-voted.csv', rows.map((r) => r.map(csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
    });

    // Admin Candidates (Add & Edit)
    $('btnCancelEditCand').addEventListener('click', resetCandidateForm);

    $('newCandPhoto').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        uploadedCandPhoto = await compressImageToDataUrl(f, 220, 0.84);
        updateCandPhotoPreview();
        showToast('Candidate photo loaded!');
      } catch {
        showToast('Could not read photo file.');
      }
      e.target.value = '';
    });

    $('btnRemoveCandPhoto').addEventListener('click', () => {
      uploadedCandPhoto = null;
      updateCandPhotoPreview();
    });

    $('newCandImage').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedCandImage = reader.result;
        showToast('Custom symbol icon loaded!');
      };
      reader.readAsDataURL(f);
      e.target.value = '';
    });

    $('addCandidateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('newCandName').value.trim();
      const party = $('newCandParty').value.trim();
      const symbol = $('newCandSymbol').value.trim() || '🌟';
      if (!name || !party) return;

      if (editingCandidateId) {
        const cand = state.candidates.find((c) => c.id === editingCandidateId);
        if (cand) {
          cand.name = name;
          cand.party = party;
          cand.symbol = symbol;
          cand.image = uploadedCandImage;
          cand.photo = uploadedCandPhoto;
          showToast('✅ Candidate updated!');
        }
      } else {
        state.candidates.push({
          id: 'cand_' + Date.now(),
          name,
          party,
          symbol,
          image: uploadedCandImage,
          photo: uploadedCandPhoto,
        });
        showToast('✅ Candidate added!');
      }

      saveState();
      resetCandidateForm();
      renderAdminResults();
      renderAdminWhoVoted();
      if (!$('ballotView').classList.contains('hidden') && !voteCasting) {
        renderBallotRows();
      }
    });

    $('chkEnableNota').addEventListener('change', (e) => {
      state.settings.enableNota = e.target.checked;
      saveState();
      renderAdminResults();
      renderAdminWhoVoted();
    });

    // Admin Master QR settings
    $('btnAdminDlMasterQr').addEventListener('click', downloadMasterQrPng);
    $('btnAdminPrintMasterPoster').addEventListener('click', printMasterQrPoster);
    $('btnSaveMasterQr').addEventListener('click', () => {
      const val = $('setMasterQrValue').value.trim() || getSmartDefaultQr();
      state.settings.masterQrValue = val;
      saveState();
      renderMasterQrVisuals();
      showToast('Master QR Code updated!');
    });
    $('btnUseCurrentUrlQr').addEventListener('click', () => {
      const u = window.location.origin + window.location.pathname + '?vote=1';
      $('setMasterQrValue').value = u;
      state.settings.masterQrValue = u;
      saveState();
      renderMasterQrVisuals();
      showToast('Master QR set to current app URL!');
    });
    $('btnResetDefaultQr').addEventListener('click', () => {
      const def = getSmartDefaultQr();
      $('setMasterQrValue').value = def;
      state.settings.masterQrValue = def;
      saveState();
      renderMasterQrVisuals();
      showToast('Master QR reset to default!');
    });

    // Custom Real Human Voice upload / mic record
    $('customVoiceFileInput').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        await saveCustomAudioBlob(f);
        showToast('✅ Real human voice uploaded! Playing automatically after each vote.');
      } catch {
        showToast('Could not save audio file.');
      }
      e.target.value = '';
    });
    $('btnRecordVoice').addEventListener('click', startVoiceRecording);
    $('btnStopRecordVoice').addEventListener('click', stopVoiceRecording);
    $('btnPreviewCustomVoice').addEventListener('click', () => playCustomHumanAudio(true));
    $('btnRemoveCustomVoice').addEventListener('click', async () => {
      await clearCustomAudioBlob();
      showToast('Custom voice removed. Using browser voice.');
    });

    // Admin Password Change shortcut & form handler
    $('btnJumpChangePassword').addEventListener('click', () => {
      switchAdminTab('tabSettings');
      const card = $('changePasswordCard');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => $('cpCurrent').focus(), 200);
    });

    $('chkShowPasswords').addEventListener('change', (e) => {
      const type = e.target.checked ? 'text' : 'password';
      $('cpCurrent').type = type;
      $('cpNew').type = type;
      $('cpConfirm').type = type;
    });

    $('btnUpdateAdminPassword').addEventListener('click', () => {
      const cur = $('cpCurrent').value.trim();
      const next = $('cpNew').value.trim();
      const conf = $('cpConfirm').value.trim();
      const msgEl = $('cpMsg');

      if (cur !== String(state.settings.adminPin)) {
        msgEl.style.color = '#dc2626';
        msgEl.textContent = '❌ Current password is incorrect.';
        playErrorBuzz();
        return;
      }
      if (next.length < 4) {
        msgEl.style.color = '#dc2626';
        msgEl.textContent = '❌ New password must be at least 4 characters.';
        return;
      }
      if (next !== conf) {
        msgEl.style.color = '#dc2626';
        msgEl.textContent = '❌ New password and confirmation do not match.';
        return;
      }
      state.settings.adminPin = next;
      saveState();
      $('cpCurrent').value = '';
      $('cpNew').value = '';
      $('cpConfirm').value = '';
      msgEl.style.color = '#15803d';
      msgEl.textContent = '✅ Admin password updated successfully!';
      showToast('✅ Admin password updated!');
    });

    // Settings tab
    $('setVoiceLang').addEventListener('change', (e) => {
      const lang = e.target.value;
      if (VOICE_PRESETS[lang]) {
        $('setVoiceTemplate').value = VOICE_PRESETS[lang];
      }
      state.settings.voiceName = '';
      if ($('setVoiceName')) $('setVoiceName').value = '';
      updateKannadaVoiceNote();
    });

    $('setVoiceRate').addEventListener('input', (e) => {
      $('lblVoiceRate').textContent = Number(e.target.value).toFixed(2);
    });
    $('setVoicePitch').addEventListener('input', (e) => {
      $('lblVoicePitch').textContent = Number(e.target.value).toFixed(2);
    });

    $('btnTestVoice').addEventListener('click', () => {
      const oldRate = state.settings.voiceRate;
      const oldPitch = state.settings.voicePitch;
      const oldVoice = state.settings.voiceName;
      const oldLang = state.settings.voiceLang;
      state.settings.voiceRate = Number($('setVoiceRate').value);
      state.settings.voicePitch = Number($('setVoicePitch').value);
      state.settings.voiceName = $('setVoiceName').value;
      state.settings.voiceLang = $('setVoiceLang').value || 'kn-IN';
      speakText(formatVoiceMessage($('setVoiceTemplate').value, 'Prashant Kulkarni'), true, true);
      state.settings.voiceRate = oldRate;
      state.settings.voicePitch = oldPitch;
      state.settings.voiceName = oldVoice;
      state.settings.voiceLang = oldLang;
    });

    $('btnTestPrintSlip').addEventListener('click', () => {
      saveSettingsFromForm();
      printVotePaper({
        slipNo: '#TEST',
        timestamp: Date.now(),
        voterName: 'Prashant Kulkarni',
        voterNote: 'Ward 1',
        hash: 'VRF-TEST0001',
      });
    });

    $('btnSaveSettings').addEventListener('click', saveSettingsFromForm);

    $('btnExportBackup').addEventListener('click', exportBackupJson);

    $('importBackupInput').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.candidates)) {
            throw new Error('Invalid');
          }
          const def = createDefaultState();
          const restored = {
            ...def,
            ...parsed,
            settings: { ...def.settings, ...(parsed.settings || {}) },
            voterRoll: Array.isArray(parsed.voterRoll) ? parsed.voterRoll : [],
            ballotCounts: parsed.ballotCounts && typeof parsed.ballotCounts === 'object' ? { ...parsed.ballotCounts } : {},
          };
          if (Array.isArray(parsed.votes) && parsed.votes.length > 0) {
            parsed.votes.forEach((v, idx) => {
              if (v.candidateId) {
                restored.ballotCounts[v.candidateId] = (Number(restored.ballotCounts[v.candidateId]) || 0) + 1;
              }
              restored.voterRoll.push({
                serial: parsed.votes.length - idx,
                voterName: v.voterName || 'Voter',
                voterNote: v.voterNote || '',
                timestamp: v.timestamp || Date.now(),
              });
            });
            delete restored.votes;
          }
          state = restored;
          saveState();
          applySettingsToUi();
          renderAdminResults();
          renderAdminWhoVoted();
          renderAdminCandidates();
          loadSettingsIntoForm();
          showToast('✅ Backup restored!');
        } catch {
          showToast('Invalid JSON backup file!');
        }
      };
      reader.readAsText(f);
      e.target.value = '';
    });

    $('btnFactoryReset').addEventListener('click', () => {
      if (!confirm('Reset everything back to defaults? All recorded votes will be deleted.')) return;
      state = createDefaultState();
      saveState();
      applySettingsToUi();
      resetCandidateForm();
      renderAdminResults();
      renderAdminWhoVoted();
      loadSettingsIntoForm();
      showToast('Reset complete.');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $('adminPinModal').classList.add('hidden');
        closeResetElectionModal();
      }
    });
  }

  /* ---------------- Init ---------------- */
  function init() {
    applySettingsToUi();
    renderSymbolPicker();
    startClock();
    bindEvents();
    loadVoices();
    loadCustomAudioBlob();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('vote') === '1' || params.get('start') === '1') {
      openNameEntryStep();
    } else {
      showStep(1);
    }
  }

  init();
})();
