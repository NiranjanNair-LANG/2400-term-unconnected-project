import { auth, db } from './firebase.js';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const form = document.querySelector('#auth-form');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const formMessage = document.querySelector('#form-message');
const submitButton = document.querySelector('#submit-button');
let mode = 'login';
let authActionInProgress = false;

async function saveUserProfile(user, isNewAccount) {
  const userRef = doc(db, 'users', user.uid);
  if (isNewAccount) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp()
    });
    return;
  }
  const snapshot = await getDoc(userRef);
  if (snapshot.exists()) {
    await updateDoc(userRef, { lastLoginAt: serverTimestamp() });
  } else {
    // Repair a missing profile document without blocking an existing Auth account.
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp()
    });
  }
}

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

function friendlyError(error) {
  const messages = {
    'auth/email-already-in-use': 'An account already uses this email. Try logging in instead.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/invalid-credential': 'Email or password is incorrect. Check your details and try again.',
    'auth/user-disabled': 'This account is disabled. Please contact support.',
    'auth/too-many-requests': 'Too many attempts. Please wait a little and try again.',
    'auth/weak-password': 'Choose a stronger password with at least 6 characters.',
    'auth/network-request-failed': 'Could not reach Firebase. Check your internet connection.'
  };
  return messages[error.code] || 'Something went wrong. Please try again.';
}

document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
document.querySelector('#switch-mode').addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login'));

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors();
  let valid = true;
  const email = emailInput.value.trim();
  if (!email) { showError(emailInput, 'Please enter your email address.'); valid = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError(emailInput, 'Enter a valid email address, like you@example.com.'); valid = false; }
  if (!passwordInput.value) { showError(passwordInput, 'Please enter a password.'); valid = false; }
  else if (mode === 'signup' && passwordInput.value.length < 6) { showError(passwordInput, 'Use at least 6 characters for your password.'); valid = false; }
  if (!valid) return;

  submitButton.disabled = true;
  authActionInProgress = true;
  submitButton.textContent = mode === 'signup' ? 'Creating account…' : 'Logging in…';
  try {
    if (mode === 'signup') {
      const credential = await createUserWithEmailAndPassword(auth, email, passwordInput.value);
      try {
        await saveUserProfile(credential.user, true);
      } catch (profileError) {
        console.error('Could not create Firestore user profile:', profileError);
        formMessage.textContent = 'Your account was created, but we could not save your profile. Please check your connection and try logging in again.';
        return;
      }
      formMessage.textContent = 'Your account was created. Taking you to your dashboard…';
    } else {
      const credential = await signInWithEmailAndPassword(auth, email, passwordInput.value);
      try {
        await saveUserProfile(credential.user, false);
      } catch (profileError) {
        console.error('Could not update Firestore user profile:', profileError);
        formMessage.textContent = 'You’re signed in, but we could not update your profile. Please check your connection and try again.';
        return;
      }
      formMessage.textContent = 'You’re signed in. Taking you to your dashboard…';
    }
    formMessage.classList.add('success');
    window.location.assign('dashboard.html');
  } catch (error) {
    formMessage.textContent = friendlyError(error);
  } finally {
    authActionInProgress = false;
    submitButton.disabled = false;
    submitButton.innerHTML = mode === 'signup' ? 'Create account <span aria-hidden="true">→</span>' : 'Log in <span aria-hidden="true">→</span>';
  }
});

onAuthStateChanged(auth, (user) => {
  if (user && !authActionInProgress) window.location.replace('dashboard.html');
});
