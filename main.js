import html2canvas from 'html2canvas';

// State
const phases = {
  SETUP: 'setup-phase',
  DESTRUCTION: 'destruction-phase',
  RELEASE: 'release-phase'
};



// Elements
const heavyTextInput = document.getElementById('heavy-text');
const burnBtn = document.getElementById('burn-btn');
const burningTextDisplay = document.getElementById('burning-text-display');
const incineratorResponse = document.getElementById('incinerator-response');

// Release Phase Elements
const resetBtn = document.getElementById('reset-btn');
const buryBtn = document.getElementById('bury-btn');
const downloadBtn = document.getElementById('download-btn');
const ashesDialogue = document.getElementById('ashes-dialogue');
const receiptContainer = document.getElementById('receipt-container');
const visualDeathCertificate = document.getElementById('visual-death-certificate');
const receiptItem = document.getElementById('receipt-item');
const receiptTime = document.getElementById('receipt-time');

// Audio Elements
const sfxLoop = document.getElementById('sfx-loop');
const sfxType = document.getElementById('sfx-type');
const sfxBurn = document.getElementById('sfx-burn');

// Audio Engine State
let audioStarted = false;

function initAudio() {
  if (!audioStarted) {
    sfxLoop.volume = 0.3; // Low drone
    sfxLoop.play().catch(e => console.log("Audio autoplay functionality requires user interaction first."));
    audioStarted = true;
  }
}

function playSound(sound) {
  if (sound) {
    sound.currentTime = 0;
    sound.play().catch(e => { }); // Ignore interaction errors
  }
}

// Categories for logic
const categories = {
  'EX': 'TOXIC RELATIONSHIP',
  'BREAKUP': 'HEARTBREAK',
  'BOSS': 'WORKPLACE TOXICITY',
  'JOB': 'WORK STRESS',
  'MONEY': 'FINANCIAL STRESS',
  'DEBT': 'FINANCIAL STRESS',
  'PARENT': 'FAMILY TRAUMA',
  'MOM': 'FAMILY TRAUMA',
  'DAD': 'FAMILY TRAUMA',
  'FAILURE': 'INTERNAL SHAME',
  'UGLY': 'INTERNAL SHAME',
  'FAT': 'BODY IMAGE',
  'STUPID': 'INTERNAL SHAME'
};



const responses = [
  {
    trigger: 'ex',
    text: "*wrapping the memory in old paper... lighting the edge.*\nWatching the name curl up and turn black. The smoke smells like freedom.\nGone."
  },
  {
    trigger: 'fail',
    text: "*feeding the failure into the shredder.*\nThe machine screams as it tears the disappointment into confetti. \nIt is just paper now."
  },
  {
    trigger: 'default',
    text: "*striking a match.*\nThe flame catches. The words turn to carbon and heat. \nFeel lighter? Good."
  }
];

// Setup
function init() {
  heavyTextInput.addEventListener('input', () => {
    initAudio(); // Start loop on first type
    // Pitch shift randomizer for 'clack' sound could go here
    sfxType.volume = 0.5 + Math.random() * 0.5;
    playSound(sfxType);

    if (heavyTextInput.value.trim().length > 0) {
      burnBtn.disabled = false;
    } else {
      burnBtn.disabled = true;
    }
  });
  burnBtn.addEventListener('click', handleBurn);
  resetBtn.addEventListener('click', handleReset);
  buryBtn.addEventListener('click', handleBury);
  downloadBtn.addEventListener('click', handleDownload);
}

function switchPhase(fromId, toId) {
  const fromEl = document.getElementById(fromId);
  const toEl = document.getElementById(toId);

  fromEl.classList.add('hidden');
  fromEl.classList.remove('active');

  setTimeout(() => {
    toEl.classList.remove('hidden');
    toEl.classList.add('active');
  }, 100); // Slight delay for transition
}

function getResponse(text) {
  const lowerText = text.toLowerCase();
  const match = responses.find(r => lowerText.includes(r.trigger));
  return match ? match.text : responses.find(r => r.trigger === 'default').text;
}

function getCategory(text) {
  const lowerText = text.toLowerCase();
  for (const [key, value] of Object.entries(categories)) {
    if (key !== 'default' && lowerText.includes(key)) {
      return value;
    }
  }
  return categories['default'];
}

async function typeWriter(text, element) {
  element.innerHTML = '';
  element.classList.add('typing');

  // Convert newlines to breaks
  const lines = text.split('\n');

  for (let line of lines) {
    const p = document.createElement('p');
    element.appendChild(p);

    for (let char of line) {
      p.innerHTML += char;
      await new Promise(r => setTimeout(r, 30)); // Typing speed
    }
    await new Promise(r => setTimeout(r, 300)); // Pause between lines
  }

  element.classList.remove('typing');
}

const visualAsset = document.getElementById('visual-asset');

async function fetchBurnResponse(text) {
  try {
    const res = await fetch('/api/burn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text })
    });
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Brain disconnect:", err);
    return null;
  }
}

async function handleBurn() {
  const text = heavyTextInput.value.trim();
  if (!text) return;

  // Sound FX
  playSound(sfxBurn);

  // 1. Move to Destruction Phase
  switchPhase(phases.SETUP, phases.DESTRUCTION);

  // Wait for transition to finish so element is visible
  await new Promise(r => setTimeout(r, 150));

  // 2. Visual Destruction Animation (Text)
  burningTextDisplay.textContent = text;
  burningTextDisplay.style.display = 'block'; // Ensure visible
  burningTextDisplay.classList.remove('ash'); // Reset
  burningTextDisplay.classList.add('burning');

  const brainPromise = fetchBurnResponse(text);

  await new Promise(r => setTimeout(r, 3000)); // Wait for burn animation
  burningTextDisplay.classList.add('ash');

  // 3. Incinerator Response
  const data = await brainPromise; // Get full data object

  // Hide text to show visual cleanly
  burningTextDisplay.style.display = 'none';

  // Display Visual Asset (Video/Image)
  if (data && data.content && data.content.messages) {
    const videoMsg = data.content.messages.find(m => m.type === 'video');
    if (videoMsg && videoMsg.url) {
      visualAsset.src = videoMsg.url;
      visualAsset.classList.remove('hidden');
      visualAsset.classList.add('visible');
    }

    const textMsg = data.content.messages.find(m => m.type === 'text');
    const responseText = textMsg ? textMsg.text : getResponse(text);
    await typeWriter(responseText, incineratorResponse);
  } else {
    // Fallback
    await typeWriter(getResponse(text), incineratorResponse);
  }

  await new Promise(r => setTimeout(r, 3000)); // Let them reflect

  // 4. Move to Release Phase
  switchPhase(phases.DESTRUCTION, phases.RELEASE);

  // Reset for next time
  visualAsset.classList.remove('visible');
  visualAsset.classList.add('hidden');
  burningTextDisplay.style.display = 'block';
  burningTextDisplay.classList.remove('burning');
  visualAsset.src = '';
}


function handleBury() {
  // Populate Receipt
  const text = heavyTextInput.value;
  const category = getCategory(text);
  const now = new Date();
  // Format: "10:45 PM on 12/31/2025"
  const timeString = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + ' on ' + now.toLocaleDateString();

  receiptItem.textContent = category;
  receiptTime.textContent = timeString;

  // Transition within Release Phase
  ashesDialogue.classList.add('hidden');
  receiptContainer.classList.remove('hidden');
}

async function handleDownload() {
  try {
    downloadBtn.textContent = "GENERATING...";
    downloadBtn.disabled = true;

    const canvas = await html2canvas(visualDeathCertificate, {
      backgroundColor: '#0f0f0f', // Match the CSS background
      scale: 2, // Higher quality
      logging: false,
      useCORS: true
    });

    const link = document.createElement('a');
    link.download = 'death-certificate.png';
    link.href = canvas.toDataURL('image/png');
    link.click();

    downloadBtn.textContent = "[ DOWNLOAD EVIDENCE ]";
    downloadBtn.disabled = false;
  } catch (err) {
    console.error("Failed to generate receipt:", err);
    downloadBtn.textContent = "ERROR. TRY SCREENSHOT.";
  }
}

function handleReset() {
  heavyTextInput.value = '';
  burningTextDisplay.textContent = '';
  burningTextDisplay.classList.remove('burning', 'ash');
  incineratorResponse.innerHTML = '';

  // Reset Release Phase state
  ashesDialogue.classList.remove('hidden');
  receiptContainer.classList.add('hidden');

  switchPhase(phases.RELEASE, phases.SETUP);
}

init();
