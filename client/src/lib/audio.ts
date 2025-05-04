export async function getAudioStream(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    console.error('Error accessing microphone:', error);
    throw new Error('Could not access the microphone. Please check your permissions and try again.');
  }
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64data = reader.result as string;
      // Remove the data:audio/wav;base64, prefix
      resolve(base64data.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function convertAudioToMono(audioBuffer: AudioBuffer): Promise<AudioBuffer> {
  const audioContext = new AudioContext();
  const monoBuffer = audioContext.createBuffer(1, audioBuffer.length, audioBuffer.sampleRate);
  
  // Mix down to mono
  const leftChannel = audioBuffer.getChannelData(0);
  const monoChannel = monoBuffer.getChannelData(0);
  
  if (audioBuffer.numberOfChannels > 1) {
    const rightChannel = audioBuffer.getChannelData(1);
    for (let i = 0; i < audioBuffer.length; i++) {
      monoChannel[i] = (leftChannel[i] + rightChannel[i]) / 2;
    }
  } else {
    for (let i = 0; i < audioBuffer.length; i++) {
      monoChannel[i] = leftChannel[i];
    }
  }
  
  return monoBuffer;
}

export function createDownloadLink(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 100);
}
