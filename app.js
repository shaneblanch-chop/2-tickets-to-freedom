const greetings = [
  "Morning, legend. Let's see how much you've annoyed the bank this month.",
  "Coffee first. Then let's rob the bank... legally.",
  "Finally decided to join us? Freedom was getting worried.",
  "The bank hopes you don't open this app today.",
  "Still alive? Good. Let's get you closer to freedom.",
  "11am? Brave of you to call this morning..."
];
const bankLines = [
  "The bank didn't get this.",
  "Somewhere a banker just sighed.",
  "Guess the bank manager's missing out on a new jet ski.",
  "The chairman's third yacht will have to wait.",
  "That's one less European holiday for the CEO.",
  "The bank was hoping you'd only pay the minimum."
];
const defaults = {
  passengerOne: 'Alex', passengerTwo: 'Casey', castleBalance: '$184k', castleTarget: '$60k',
  interestSaved: '$25,600', ohShitBalance: '$18k', ohShitTarget: '$30k', funtimesBalance: '$2.4k', ticketProgress: '54%'
};
const savedSettings = { ...defaults, ...JSON.parse(localStorage.getItem('twoTicketsSettings') || '{}') };
const pageMap = new Map([...document.querySelectorAll('.page')].map(page => [page.dataset.page, page]));
const navItems = document.querySelectorAll('[data-nav]');
let deferredInstallPrompt;

function longMoney(value) {
  const digits = String(value).replace(/[^0-9.]/g, '');
  if (!digits) return value;
  if (/k$/i.test(String(value).trim())) return `$${Math.round(Number(digits) * 1000).toLocaleString('en-AU')}`;
  return String(value).startsWith('$') ? value : `$${value}`;
}

function progressNumber(value) {
  const number = Number.parseFloat(String(value).replace(/[^0-9.]/g, ''));
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number)) : 0;
}

function setInput(id, value) { document.getElementById(id).value = value; }
function setText(id, value) { document.getElementById(id).textContent = value; }

function applySettings() {
  setInput('passenger-one', savedSettings.passengerOne);
  setInput('passenger-two', savedSettings.passengerTwo);
  setInput('castle-balance-input', savedSettings.castleBalance);
  setInput('castle-target', savedSettings.castleTarget);
  setInput('interest-saved-input', savedSettings.interestSaved);
  setInput('oh-shit-balance-input', savedSettings.ohShitBalance);
  setInput('oh-shit-target', savedSettings.ohShitTarget);
  setInput('funtimes-balance-input', savedSettings.funtimesBalance);
  setInput('ticket-progress-input', savedSettings.ticketProgress);

  setText('ticket-passenger-one', savedSettings.passengerOne);
  setText('ticket-passenger-two', savedSettings.passengerTwo);
  setText('interest-saved', savedSettings.interestSaved);
  setText('ticket-interest-saved', savedSettings.interestSaved);
  setText('castle-balance', savedSettings.castleBalance);
  setText('castle-target-label', `target ${savedSettings.castleTarget}`);
  setText('castle-detail-balance', longMoney(savedSettings.castleBalance));
  setText('oh-shit-balance', savedSettings.ohShitBalance);
  setText('oh-shit-target-label', `of ${savedSettings.ohShitTarget}`);
  setText('moment-oh-shit-balance', longMoney(savedSettings.ohShitBalance));
  setText('moment-oh-shit-target', `/ ${savedSettings.ohShitTarget}`);
  setText('funtimes-balance', savedSettings.funtimesBalance);
  setText('moment-funtimes-balance', longMoney(savedSettings.funtimesBalance));
  setText('ticket-progress-value', savedSettings.ticketProgress);
  const progress = progressNumber(savedSettings.ticketProgress);
  document.getElementById('ticket-progress-bar').style.width = `${progress}%`;
  document.getElementById('ticket-progress-track').setAttribute('aria-valuenow', progress);
}

function messageForTime() {
  const hour = new Date().getHours();
  if (hour >= 10 && hour < 12) return greetings[5];
  if (hour >= 17) return "Knock-off soon. Freedom doesn't take sickies.";
  return greetings[Math.floor(Math.random() * (greetings.length - 1))];
}

function showPage(name) {
  pageMap.forEach((page, pageName) => {
    const active = pageName === name;
    page.hidden = !active;
    page.classList.toggle('is-active', active);
  });
  navItems.forEach(button => button.classList.toggle('is-active', button.dataset.nav === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('greeting').textContent = messageForTime();
document.getElementById('bank-line').textContent = bankLines[Math.floor(Math.random() * bankLines.length)];
applySettings();
navItems.forEach(button => button.addEventListener('click', () => showPage(button.dataset.nav)));
document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.next)));

document.getElementById('save-settings').addEventListener('click', () => {
  savedSettings.passengerOne = document.getElementById('passenger-one').value || defaults.passengerOne;
  savedSettings.passengerTwo = document.getElementById('passenger-two').value || defaults.passengerTwo;
  savedSettings.castleBalance = document.getElementById('castle-balance-input').value || defaults.castleBalance;
  savedSettings.castleTarget = document.getElementById('castle-target').value || defaults.castleTarget;
  savedSettings.interestSaved = document.getElementById('interest-saved-input').value || defaults.interestSaved;
  savedSettings.ohShitBalance = document.getElementById('oh-shit-balance-input').value || defaults.ohShitBalance;
  savedSettings.ohShitTarget = document.getElementById('oh-shit-target').value || defaults.ohShitTarget;
  savedSettings.funtimesBalance = document.getElementById('funtimes-balance-input').value || defaults.funtimesBalance;
  savedSettings.ticketProgress = document.getElementById('ticket-progress-input').value || defaults.ticketProgress;
  localStorage.setItem('twoTicketsSettings', JSON.stringify(savedSettings));
  applySettings();
  const note = document.getElementById('save-note');
  note.textContent = 'Saved on this device. The bank remains annoyed.';
  setTimeout(() => { note.textContent = ''; }, 3200);
});

const installButton = document.getElementById('install-app');
const installHelp = document.getElementById('install-help');
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
  installHelp.hidden = true;
});
installButton.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installButton.hidden = true;
});
window.addEventListener('appinstalled', () => {
  installButton.hidden = true;
  installHelp.textContent = 'Installed. Your two tickets now have a home on this phone.';
  installHelp.hidden = false;
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js'));
