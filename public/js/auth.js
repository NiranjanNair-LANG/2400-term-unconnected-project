// Front-end only demo: authentication is not connected to Firebase yet.
const form = document.querySelector('#auth-form');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const formMessage = document.querySelector('#form-message');
const submitButton = document.querySelector('#submit-button');
let mode = 'login';

function setMode(nextMode) {
  mode = nextMode;
  const signup = mode === 'signup';
  document.querySelector('#mode-label').textContent = signup ? 'GET STARTED' : 'WELCOME BACK';
  document.querySelector('#form-title').textContent = signup ? 'Create your account' : 'Log in to your account';
  document.querySelector('#form-description').textContent = signup ? 'A little more focus starts with your free account.' : 'Your tasks are waiting right where you left them.';
  document.querySelector('#login-tab').classList.toggle('active', !signup);
  document.querySelector('#signup-tab').classList.toggle('active', signup);
  document.querySelector('#login-tab').setAttribute('aria-selected', String(!signup));
  document.querySelector('#signup-tab').setAttribute('aria-selected', String(signup));
  document.querySelector('#switch-text').textContent = signup ? 'Already have an account?' : 'New to TaskMate AI?';
  document.querySelector('#switch-mode').textContent = signup ? 'Log in' : 'Create an account';
  submitButton.innerHTML = signup ? 'Create account <span aria-hidden="true">→</span>' : 'Log in <span aria-hidden="true">→</span>';
  passwordInput.autocomplete = signup ? 'new-password' : 'current-password';
  clearErrors();
}

function clearErrors() {
  document.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
  document.querySelectorAll('.field-group input').forEach((input) => input.removeAttribute('aria-invalid'));
  formMessage.textContent = '';
  formMessage.classList.remove('success');
}

function showError(input, message) {
  input.setAttribute('aria-invalid', 'true');
  document.querySelector(`#${input.id}-error`).textContent = message;
}

document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
document.querySelector('#switch-mode').addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login'));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearErrors();
  let valid = true;
  const email = emailInput.value.trim();
  if (!email) { showError(emailInput, 'Please enter your email address.'); valid = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError(emailInput, 'Enter a valid email address, like you@example.com.'); valid = false; }
  if (!passwordInput.value) { showError(passwordInput, 'Please enter a password.'); valid = false; }
  else if (mode === 'signup' && passwordInput.value.length < 8) { showError(passwordInput, 'Use at least 8 characters for your password.'); valid = false; }
  if (!valid) return;
  formMessage.classList.add('success');
  formMessage.textContent = mode === 'signup' ? 'Looks good! Account creation will be available when authentication is connected.' : 'Looks good! Login will be available when authentication is connected.';
});
