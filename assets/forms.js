/* Sends the booking and consultation forms to Den Studio's inbox through Formspree.
   Paste the form endpoint from formspree.io (e.g. "https://formspree.io/f/abcdwxyz") below.
   While it's empty, the forms validate and confirm but send nothing. */
window.PB_FORM_ENDPOINT = "https://formspree.io/f/xqpqgzzj";

window.pbSend = async (form, note, firstName) => {
  const btn = form.querySelector('button[type="submit"], button:not([type])');
  if (!window.PB_FORM_ENDPOINT) {
    note.textContent = "Thanks, " + firstName + ". This preview form isn't connected yet, so nothing was sent.";
    return;
  }
  if (btn) btn.disabled = true;
  note.textContent = "Sending…";
  try {
    const res = await fetch(window.PB_FORM_ENDPOINT, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    note.textContent = "Thanks, " + firstName + ". We've got your details and will be in touch soon.";
  } catch (err) {
    note.textContent = "Sorry, that didn't go through. Please try again in a moment.";
  } finally {
    if (btn) btn.disabled = false;
  }
};
