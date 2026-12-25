document.getElementById('observeBtn').addEventListener('click', async () => {
  const status = document.getElementById('status');
  const output = document.getElementById('output');
  status.textContent = 'Observing...';

  try {
    const response = await browser.runtime.sendMessage({ from: 'popup', command: 'testObserve' });
    if (response && response.success) {
      output.textContent = JSON.stringify(response.observation, null, 2);
      status.textContent = 'Observation received';
    } else {
      output.textContent = 'Error: ' + (response?.error || 'Unknown');
      status.textContent = 'Failed';
    }
  } catch (err) {
    output.textContent = 'Error: ' + err.message;
    status.textContent = 'Error';
  }
});
