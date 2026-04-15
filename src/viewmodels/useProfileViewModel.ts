// src/viewmodels/useProfileViewModel.ts
import { useState, useEffect } from "react";
import * as ImagePicker from "expo-image-picker";
import { auth } from "../firebaseConfig";
import {
  fetchUserProfile,
  updateUserProfile,
  sendResetPasswordEmail,
  logoutUser,
} from "../services/userService";

export const useProfileViewModel = () => {
  const user = auth.currentUser;

  const [username, setUsername] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [role, setRole] = useState("client");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [originalData, setOriginalData] = useState<{
    username: string;
    profileImage: string | null;
  }>({ username: "", profileImage: null });

  // Carga datos del usuario al montar
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      try {
        const profile = await fetchUserProfile(user.uid);
        setUsername(profile.username);
        setProfileImage(profile.profileImage);
        setRole(profile.role);
        setOriginalData({
          username: profile.username,
          profileImage: profile.profileImage,
        });
      } catch (error) {
        console.error("Error cargando perfil:", error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [user]);

  // Guarda cambios en Firestore
  const saveProfile = async (): Promise<void> => {
    if (!user) return;
    setSaving(true);
    try {
      await updateUserProfile(user.uid, username, profileImage);
      setOriginalData({ username, profileImage });
    } finally {
      setSaving(false);
    }
  };

  // Envía correo de reset
  const resetPassword = async (): Promise<void> => {
    if (!user?.email) return;
    await sendResetPasswordEmail(user.email);
  };

  // Cierra sesión
  const logout = async (): Promise<void> => {
    await logoutUser();
  };

  // Abre cámara
  const pickFromCamera = async (): Promise<void> => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new Error("CAMERA_DENIED");
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  // Abre galería
  const pickFromGallery = async (): Promise<void> => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) throw new Error("GALLERY_DENIED");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  // Detecta si hay cambios pendientes
  const hasChanges =
    (username || "") !== (originalData.username || "") ||
    (profileImage || null) !== (originalData.profileImage || null);

  return {
    user,
    username,
    setUsername,
    profileImage,
    role,
    loading,
    saving,
    hasChanges,
    saveProfile,
    resetPassword,
    logout,
    pickFromCamera,
    pickFromGallery,
  };
};
