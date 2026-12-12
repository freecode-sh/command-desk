const $ = (selector) => document.querySelector(selector)
const examples = [
  'timer 10 minutes',
  'timer 30 seconds',
  'pause',
  'resume',
  'reset',
  'note Pick up sketchbook',
  'time',
  'help',
]
const notes = JSON.parse(localStorage.getItem('novaNotes') || '[]')
const input = $('input')
let duration = 1500,
  remaining = duration,
  end = null
function reply(message) {
  $('#response').textContent = message
}
function tick() {
  const now = new Date()
  $('#clock').textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (end) {
    remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000))
    if (!remaining) {
      end = null
      reply('Time’s up. Take a break.')
    }
  }
  $('output').textContent = [Math.floor(remaining / 60), remaining % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
  $('#start').textContent = end
    ? 'Pause'
    : remaining === duration || !remaining
      ? 'Start'
      : 'Resume'
}
function renderNotes() {
  $('ul').replaceChildren()
  notes.forEach((note, i) => {
    const row = document.createElement('li'),
      remove = document.createElement('button')
    remove.textContent = '×'
    remove.setAttribute('aria-label', 'Delete ' + note)
    remove.onclick = () => {
      notes.splice(i, 1)
      saveNotes()
    }
    row.append(note, remove)
    $('ul').append(row)
  })
}
function saveNotes() {
  localStorage.setItem('novaNotes', JSON.stringify(notes))
  renderNotes()
}
function prepare(value) {
  input.value = value
  input.focus()
}
function run(text) {
  const command = text
    .trim()
    .replace(/[.!?]$/, '')
    .toLowerCase()
  const timer = command.match(
    /^(?:set (?:a )?)?timer (?:for )?(\d+)\s*(s|seconds?|m|minutes?|min)?$/,
  )
  if (timer) {
    const seconds = Number(timer[1]) * (timer[2]?.startsWith('s') ? 1 : 60)
    if (seconds < 1 || seconds > 86400)
      return reply('Choose a duration between 1 second and 24 hours.')
    duration = remaining = seconds
    end = Date.now() + remaining * 1000
    reply('Focus timer started.')
  } else if (command === 'start' || command === 'resume') {
    if (!remaining) remaining = duration
    if (!end) end = Date.now() + remaining * 1000
    reply('Focus timer running.')
  } else if (command === 'pause' && end) {
    tick()
    end = null
    reply('Timer paused.')
  } else if (command === 'pause') {
    reply('No timer running.')
  } else if (command === 'reset') {
    end = null
    remaining = duration
    reply('Timer reset.')
  } else if (/^note\s+\S/.test(command)) {
    notes.unshift(text.trim().slice(5).trim())
    saveNotes()
    reply('Note saved on this device.')
  } else if (command === 'time' || command === 'what time is it') {
    reply(new Date().toLocaleTimeString())
  } else if (command === 'help') $('dialog').showModal()
  else reply('Unknown command. Try “help” for examples.')
  tick()
}
$('form').onsubmit = (e) => {
  e.preventDefault()
  run(input.value)
  input.value = ''
}
$('#start').onclick = () => run(end ? 'pause' : 'start')
$('#reset').onclick = () => run('reset')
$('#add').onclick = () => prepare('note ')
$('#help').onclick = () => run('help')
$('#close').onclick = () => $('dialog').close()
for (const text of examples) {
  const button = document.createElement('button')
  button.textContent = text
  button.onclick = () => {
    $('dialog').close()
    prepare(text)
  }
  $('#examples').append(button)
}
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
$('#mic').onclick = () => {
  if (!Recognition) return reply('Voice input unavailable in this browser. Type a command below.')
  const speech = new Recognition()
  speech.lang = 'en-US'
  speech.onstart = () => {
    $('#status').textContent = 'Listening'
    $('#mic').disabled = true
  }
  speech.onresult = (e) => run(e.results[0][0].transcript)
  speech.onerror = () => reply('Voice input failed. Check microphone access or type a command.')
  speech.onend = () => {
    $('#status').textContent = 'Ready for input'
    $('#mic').disabled = false
  }
  try {
    speech.start()
  } catch {
    speech.onerror()
  }
}
renderNotes()
tick()
setInterval(tick, 500)
