const contactForm = document.querySelector('#contact-form');
const feedback = document.querySelector('#contact-feedback');
const fields = [
  { input: document.querySelector('#contact-name'), error: document.querySelector('#name-error'), message: 'Please enter your name.' },
  { input: document.querySelector('#contact-email'), error: document.querySelector('#contact-email-error'), message: 'Please enter a valid email address.' },
  { input: document.querySelector('#contact-subject'), error: document.querySelector('#subject-error'), message: 'Please add a subject.' },
  { input: document.querySelector('#contact-message'), error: document.querySelector('#message-error'), message: 'Please write a message.' }
];

fields.forEach(({ input }) => input.addEventListener('input', () => {
  input.removeAttribute('aria-invalid');
  fields.find((field) => field.input === input).error.textContent = '';
  feedback.textContent = '';
  feedback.classList.remove('success');
}));

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  feedback.textContent = '';
  feedback.classList.remove('success');
  let firstInvalid = null;
  fields.forEach(({ input, error, message }) => {
    const value = input.value.trim();
    const invalidEmail = input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!value || invalidEmail) {
      input.setAttribute('aria-invalid', 'true');
      error.textContent = message;
      firstInvalid ||= input;
    } else {
      input.removeAttribute('aria-invalid');
      error.textContent = '';
    }
  });
  if (firstInvalid) {
    feedback.textContent = 'Please check the highlighted fields and try again.';
    firstInvalid.focus();
    return;
  }
  feedback.classList.add('success');
  feedback.textContent = 'Thanks for reaching out! Your message is ready. Contact form delivery will be available when a backend is connected.';
  contactForm.reset();
});
