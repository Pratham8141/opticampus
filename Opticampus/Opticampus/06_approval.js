import { auth, db } from "./firebaseauth.js";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

import { getDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";


// Load pending bookings on page load
window.addEventListener("DOMContentLoaded", async () => {
  const list = document.getElementById("pending-requests");

  // Check if admin is logged in
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      alert("Please log in as admin.");
      window.location.href = "login.html";
      return;
    }

    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (!userDoc.exists() || userDoc.data().role !== "admin") {
      alert("Access denied. Only admins can view this page.");
      window.location.href = "login.html";
      return;
    }

    const bookingsRef = collection(db, "bookings");
    const q = query(bookingsRef, where("status", "==", "pending"));
    const snapshot = await getDocs(q);

    list.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const docId = docSnap.id;

      const card = document.createElement("div");
      card.className = "request-card";
      card.innerHTML = `
        <h3>${data.room}</h3>
        <p><strong>Date:</strong> ${data.date}</p>
        <p><strong>Time:</strong> ${data.startTime} - ${data.endTime}</p>
        <p><strong>Requested by:</strong> ${data.name}</p>
        <p><strong>Purpose:</strong> ${data.purpose}</p>
        <div class="action-buttons">
          <button class="approve-btn" data-id="${docId}">Approve</button>
          <button class="reject-btn" data-id="${docId}">Reject</button>
        </div>
      `;

      list.appendChild(card);
    });

    // Add click events to buttons
    list.addEventListener("click", async (e) => {
      const id = e.target.dataset.id;
      if (!id) return;

      const bookingRef = doc(db, "bookings", id);

      if (e.target.classList.contains("approve-btn")) {
        await updateDoc(bookingRef, { status: "approved" });
        e.target.closest(".request-card").remove();
      }

      if (e.target.classList.contains("reject-btn")) {
        await updateDoc(bookingRef, { status: "rejected" });
        e.target.closest(".request-card").remove();
      }
    });
  });
});

const modal = document.getElementById("eventModal");
const openBtn = document.getElementById("add-event-btn");
const closeBtn = document.querySelector(".close-btn");
const form = document.getElementById("eventForm");

openBtn.onclick = () => (modal.style.display = "block");
closeBtn.onclick = () => (modal.style.display = "none");
window.onclick = (e) => {
  if (e.target === modal) modal.style.display = "none";
};

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = document.getElementById("eventTitle").value.trim();
  const date = document.getElementById("eventDate").value;
  const time = document.getElementById("eventTime").value.trim();
  const venue = document.getElementById("eventVenue").value.trim();

  if (!title || !date || !time || !venue) {
    alert("All fields are required.");
    return;
  }

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      alert("Authentication error. Please login again.");
      return;
    }

    try {
      await addDoc(collection(db, "events"), {
        title,
        date,
        time,
        venue,
        createdBy: user.uid,
        createdAt: new Date()
      });

      alert("Event scheduled successfully.");
      modal.style.display = "none";
      form.reset();
    } catch (err) {
      console.error("Error adding event:", err.message, err);
      alert("Failed to schedule event: " + err.message);
    }
  });
  
});
