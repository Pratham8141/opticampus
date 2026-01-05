import { auth, db } from "./firebaseauth.js";
import {
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

window.addEventListener("DOMContentLoaded", async () => {
  const user = auth.currentUser;

  // Wait for Firebase to fully initialize the current user
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      alert("Please log in to view your bookings.");
      window.location.href = "login.html";
      return;
    }

    const userId = user.uid;
    const bookingsRef = collection(db, "bookings");
    const q = query(bookingsRef, where("userId", "==", userId));
    const snapshot = await getDocs(q);

    const list = document.getElementById("requests-list");
    list.innerHTML = ""; // Clear static demo cards

    snapshot.forEach((doc) => {
      const data = doc.data();

      const card = document.createElement("div");
      card.className = "request-card";

      card.innerHTML = `
        <h3>${data.room}</h3>
        <p><strong>Date:</strong> ${data.date}</p>
        <p><strong>Time:</strong> ${data.startTime} - ${data.endTime}</p>
        <p><strong>Status:</strong> ${data.status.charAt(0).toUpperCase() + data.status.slice(1)}</p>
      `;

      list.appendChild(card);
    });
  });
});
