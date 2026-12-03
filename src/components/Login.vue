<script setup>
import { ref } from "vue";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut
} from "firebase/auth";
import { auth, DOMAIN } from "../firebase";

const email = ref("");
const password = ref("");
const error = ref("");
const info = ref("");

function valid() {
  return email.value.toLowerCase().endsWith("@" + DOMAIN);
}

async function register() {
  error.value = "";
  info.value = "";
  if (!valid()) {
    error.value = "Email universitaire requis (@" + DOMAIN + ")";
    return;
  }
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email.value, password.value);
    await sendEmailVerification(userCredential.user);
    await signOut(auth);
    info.value = "Un email de vérification a été envoyé. Veuillez vérifier votre boîte de réception avant de vous connecter.";
  } catch (e) {
    error.value = e.message;
  }
}

async function login() {
  error.value = "";
  info.value = "";
  if (!valid()) {
    error.value = "Email universitaire requis (@" + DOMAIN + ")";
    return;
  }
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email.value, password.value);
    if (!userCredential.user.emailVerified) {
      await signOut(auth);
      error.value = "Veuillez vérifier votre adresse email avant de vous connecter.";
      return;
    }
  } catch (e) {
    error.value = e.message;
  }
}
</script>

<template>
  <div class="card">
    <h2>Connexion</h2>
    <input v-model="email" type="email" placeholder="Email universitaire">
    <input v-model="password" type="password" placeholder="Mot de passe">
    <button @click="login">Se connecter</button>
    <button @click="register">S'inscrire</button>
    <p v-if="error" class="err">{{ error }}</p>
    <p v-if="info" class="info">{{ info }}</p>
  </div>
</template>
