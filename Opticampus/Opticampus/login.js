import { auth, db } from "./firebaseauth.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    // Log in with Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // Get user data from Firestore
    const userDocRef = doc(db, "users", uid);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      const userData = userDoc.data();
      const role = userData.role;

      // Redirect based on role
      if (role === "admin") {
        window.location.href = "06_ApprovalPage.html"; // admin approval page
      } else if (role === "student" || role === "faculty") {
        window.location.href = "03_booking.html"; // booking page
      } else {
        alert("Unknown role. Please contact support.");
      }
    } else {
      alert("No user data found. Please contact admin.");
    }
  } catch (error) {
    alert("Login failed: " + error.message);
  }
});
