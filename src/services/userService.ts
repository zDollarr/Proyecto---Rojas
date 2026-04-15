// src/services/userService.ts
import { doc, getDoc, updateDoc, setDoc } from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, db } from "../firebaseConfig";

export interface UserProfile {
  username: string;
  email: string;
  role: string;
  profileImage: string | null;
}

// Obtiene los datos del usuario desde Firestore
export const fetchUserProfile = async (uid: string): Promise<UserProfile> => {
  const docRef = doc(db, "users", uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      username: data.username || "",
      email: data.email || "",
      role: (data.role || "client").trim(),
      profileImage: data.profileImage || null,
    };
  } else {
    // Si no existe el doc, se crea uno básico
    const currentUser = auth.currentUser;
    const initialData: UserProfile = {
      username: currentUser?.email?.split("@")[0] || "Usuario",
      email: currentUser?.email || "",
      role: "client",
      profileImage: null,
    };
    await setDoc(docRef, initialData);
    return initialData;
  }
};

// Actualiza username e imagen de perfil en Firestore
export const updateUserProfile = async (
  uid: string,
  username: string,
  profileImage: string | null
): Promise<void> => {
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, { username, profileImage });
};

// Envía correo de restablecimiento de contraseña
export const sendResetPasswordEmail = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

// Cierra sesión
export const logoutUser = async (): Promise<void> => {
  await auth.signOut();
};
