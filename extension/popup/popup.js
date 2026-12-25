async function updateStatus() {
  try {
    const status = await browser.runtime.sendMessage({ command: 'status' });
    const el = document.getElementById('wsStatus');
    if (status.connected) {
      el.textContent = 'Connected';
      el.className = 'status connected';
    } else {
      el.textContent = 'Disconnected';
      el.className = 'status disconnected';
    }
  } catch (e) {}
}

document.getElementById('observeBtn').addEventListener('click', async () => {
  const output = document.getElementById('output');
  output.textContent = 'Observing...';
  try {
    const response = await browser.runtime.sendMessage({ from: 'popup', command: 'testObserve' });
    if (response && response.success) {
      output.textContent = JSON.stringify(response.observation, null, 2);
    } else {
      output.textContent = 'Error: ' + (response?.error || 'Unknown');
    }
  } catch (err) {
    output.textContent = 'Error: ' + err.message;
  }
});

document.getElementById('screenshotBtn').addEventListener('click', async () => {
  const output = document.getElementById('output');
  output.textContent = 'Capturing...';
  try {
    const dataUrl = await browser.tabs.captureVisibleTab(null, { format: 'png' });
    output.textContent = 'Screenshot captured (' + Math.round(dataUrl.length / 1024) + ' KB). See console or agent.';
    console.log('Screenshot:', dataUrl.slice(0, 100) + '...');
  } catch (err) {
    output.textContent = 'Screenshot error: ' + err.message;
  }
});

updateStatus();
setInterval(updateStatus, 2000);
