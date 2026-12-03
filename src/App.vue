<script setup>
import { ref } from "vue";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import Login from "./components/Login.vue";
import Events from "./components/Events.vue";

const user = ref(null);
const ready = ref(false);

onAuthStateChanged(auth, (u) => {
  user.value = u;
  ready.value = true;
});
</script>

<template>
  <div class="box" v-if="ready">
    <Events v-if="user" :user="user" />
    <Login v-else />
  </div>
</template>
