const form = document.querySelector('form');

form.addEventListener('submit', async event => {
  event.preventDefault();

  const button = form.querySelector('button');
  const result = form.querySelector('[role="status"]');

  button.disabled = true;
  result.textContent = 'Sending…';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new URLSearchParams(new FormData(form))
    });

    const data = await response.json();

    result.textContent = data.message || data.error;

    if (response.ok) {
      form.reset();
    }
  } catch {
    result.textContent = 'Could not connect. Please try again.';
  } finally {
    button.disabled = false;
  }
});