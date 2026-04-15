// src/services/authService.ts
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  UserCredential
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  getDocs,
  doc,
  setDoc
} from "firebase/firestore";
import app from "../firebaseConfig";

const auth = getAuth(app);
const db = getFirestore(app);

// Registro de usuario
export const registerUser = async (
  email: string,
  password: string,
  username: string
): Promise<UserCredential> => {

  // Verificar si el username ya existe
  const usersCol = collection(db, "users");
  const q = query(usersCol, where("username", "==", username));
  const querySnapshot = await getDocs(q);
  
  if (!querySnapshot.empty) {
    throw new Error("USERNAME_EXISTS");
  }

  // Crear usuario en authentication
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);

  // Guardar datos adicionales en firestore
  await setDoc(doc(db, "users", userCredential.user.uid), {
    username,
    email,
    role: "client"
  });

  return userCredential;
};

// login
export const loginUser = async (
  emailOrUsername: string,
  password: string
): Promise<UserCredential> => {
  let emailToLogin = emailOrUsername.trim();
  
  // Si no es un correo, buscar el username en firestore
  if (!emailToLogin.includes("@")) {
    const usersCol = collection(db, "users");
    const q = query(usersCol, where("username", "==", emailToLogin));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error("USER_NOT_FOUND");
    }
    emailToLogin = querySnapshot.docs[0].data().email;
  }

  // login con correo
  return await signInWithEmailAndPassword(auth, emailToLogin, password);
};

// recup contraseña
export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email.trim());
};
