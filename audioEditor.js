let audioBuffer;
let context = new (window.AudioContext || window.webkitAudioContext)();
let startTime = 0;
let endTime = 0;

document.getElementById('upload-audio').addEventListener('change', function(event) {
  const file = event.target.files[0];
  const audioElement = document.getElementById('audio-display');
  const reader = new FileReader();
  
  reader.onload = function(e) {
    context.decodeAudioData(e.target.result, function(buffer) {
      audioBuffer = buffer;
      audioElement.src = URL.createObjectURL(file);
      audioElement.onloadedmetadata = function() {
        document.getElementById('start-time').max = audioElement.duration;
        document.getElementById('end-time').max = audioElement.duration;
        document.getElementById('end-time').value = audioElement.duration;
      };
    });
  };
  
  reader.readAsArrayBuffer(file);
});

document.getElementById('start-time').addEventListener('input', function() {
  startTime = parseFloat(this.value);
  document.getElementById('start-time-text').value = secondsToTime(startTime);
});

document.getElementById('end-time').addEventListener('input', function() {
  endTime = parseFloat(this.value);
  document.getElementById('end-time-text').value = secondsToTime(endTime);
});

document.getElementById('cut-audio').addEventListener('click', function() {
  startTime = parseFloat(document.getElementById('start-time').value);
  endTime = parseFloat(document.getElementById('end-time').value);
});

document.getElementById('download-button').addEventListener('click', function() {
  processAudio();
});

function secondsToTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return minutes + ':' + (remainingSeconds < 10 ? '0' : '') + remainingSeconds;
}

function processAudio() {
  if (!audioBuffer) return;

  const duration = endTime - startTime;
  const offlineContext = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, duration * context.sampleRate, context.sampleRate);
  
  const source = offlineContext.createBufferSource();
  source.buffer = audioBuffer;
  
  // Aplicar filtro de notch para eliminar el ruido a 60 Hz
  const filter = offlineContext.createBiquadFilter();
  filter.type = 'notch';
  filter.frequency.value = 60; // Frecuencia del ruido a eliminar
  filter.Q.value = 10; // Factor de calidad del filtro
  
  source.connect(filter);
  filter.connect(offlineContext.destination);

  source.start(0, startTime, duration);

  offlineContext.startRendering().then(renderedBuffer => {
    const blob = bufferToWave(renderedBuffer, duration * context.sampleRate);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = 'audio_recortado.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });
}

function bufferToWave(abuffer, len) {
  let numOfChan = abuffer.numberOfChannels,
      length = len * numOfChan * 2 + 44,
      buffer = new ArrayBuffer(length),
      view = new DataView(buffer),
      channels = [], i, sample,
      offset = 0,
      pos = 0;

  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8); // file length - 8
  setUint32(0x45564157); // "WAVE"

  setUint32(0x20746d66); // "fmt " chunk
  setUint32(16); // length = 16
  setUint16(1); // PCM (uncompressed)
  setUint16(numOfChan);
  setUint32(abuffer.sampleRate);
  setUint32(abuffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
  setUint16(numOfChan * 2); // block-align
  setUint16(16); // 16-bit (hardcoded in this demo)

  setUint32(0x61746164); // "data" - chunk
  setUint32(length - pos - 4); // chunk length

  for (i =


  