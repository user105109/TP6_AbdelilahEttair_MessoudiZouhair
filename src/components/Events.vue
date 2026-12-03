<script setup>
import { ref, onUnmounted } from "vue";
import { signOut } from "firebase/auth";
import {
  collection, doc, onSnapshot, query, where,
  writeBatch, increment, serverTimestamp, addDoc
} from "firebase/firestore";
import { auth, db } from "../firebase";

const props = defineProps({ user: Object });

const events = ref([]);
const myVotes = ref({});
const error = ref("");

const unsubEvents = onSnapshot(collection(db, "events"), (s) => {
  events.value = s.docs.map((d) => ({ id: d.id, ...d.data() }));
});

const unsubVotes = onSnapshot(
  query(collection(db, "votes"), where("userId", "==", props.user.uid)),
  (s) => {
    const v = {};
    s.docs.forEach((d) => (v[d.data().eventId] = d.data().vote));
    myVotes.value = v;
  }
);

onUnmounted(() => {
  unsubEvents();
  unsubVotes();
});

async function vote(e, v) {
  error.value = "";
  const batch = writeBatch(db);
  batch.set(doc(db, "votes", e.id + "_" + props.user.uid), {
    eventId: e.id,
    userId: props.user.uid,
    vote: v,
    createdAt: serverTimestamp()
  });
  batch.update(doc(db, "events", e.id), {
    [v + "Votes"]: increment(1),
    updatedAt: serverTimestamp()
  });
  try {
    await batch.commit();
  } catch (err) {
    error.value = err.message;
  }
}

function fmt(d) {
  if (!d) return "";
  return new Date(d.toDate ? d.toDate() : d).toLocaleString();
}

async function seed() {
  const data = [
    {
      img: "https://picsum.photos/400/200?1",
      title: "Concert de fin d'année",
      description: "Un concert pour célébrer la fin de l'année universitaire.",
      date: "2025-07-01T18:00:00Z",
      isFree: false,
      Price: 100
    },
    {
      img: "https://picsum.photos/400/200?2",
      title: "Tournoi de football",
      description: "Tournoi inter-écoles sur le campus.",
      date: "2025-05-15T14:00:00Z",
      isFree: true,
      Price: 0
    },
    {
      img: "https://picsum.photos/400/200?3",
      title: "Hackathon",
      description: "48 heures pour construire un projet innovant.",
      date: "2025-06-10T09:00:00Z",
      isFree: true,
      Price: 0
    }
  ];
  for (const e of data) {
    await addDoc(collection(db, "events"), {
      ...e,
      yesVotes: 0,
      noVotes: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
}
</script>

<template>
  <div>
    <div class="top">
      <h2>Événements</h2>
      <div>
        {{ user.email }}
        <button @click="signOut(auth)">Déconnexion</button>
      </div>
    </div>
    <button v-if="events.length === 0" @click="seed">Ajouter des événements exemple</button>
    <div class="grid">
      <div class="card" v-for="e in events" :key="e.id">
        <img v-if="e.img" :src="e.img">
        <h3>{{ e.title }}</h3>
        <p>{{ e.description }}</p>
        <p>{{ fmt(e.date) }}</p>
        <p>{{ e.isFree ? "Gratuit" : e.Price + " MAD" }}</p>
        <p>Yes : {{ e.yesVotes || 0 }} | No : {{ e.noVotes || 0 }}</p>
        <button :disabled="!!myVotes[e.id]" @click="vote(e, 'yes')">Yes</button>
        <button :disabled="!!myVotes[e.id]" @click="vote(e, 'no')">No</button>
        <p v-if="myVotes[e.id]">Vous avez voté : {{ myVotes[e.id] }}</p>
      </div>
    </div>
    <p class="err">{{ error }}</p>
  </div>
</template>
