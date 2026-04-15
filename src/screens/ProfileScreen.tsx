// IMPORTACIONES
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput,
  Modal,
  Pressable,
  Dimensions,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { COLORS, FONT_SIZES } from "../types";
import { useProfileViewModel } from "../viewmodels/useProfileViewModel";

const { width, height } = Dimensions.get("window");

// COMPONENTE PRINCIPAL (PERFIL)
const ProfileScreen = () => {
  const navigation = useNavigation();

  const {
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
  } = useProfileViewModel();

  // Estado para alertas personalizadas
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    message: string;
    buttons?: {
      text: string;
      onPress: () => void;
      style?: "cancel" | "destructive" | "default";
    }[];
  }>({ title: "", message: "" });

  // Estado para ver foto en grande
  const [fullImageVisible, setFullImageVisible] = useState(false);

  // ALERTAS
  const showAlert = (
    title: string,
    message: string,
    buttons?: {
      text: string;
      onPress: () => void;
      style?: "cancel" | "destructive" | "default";
    }[]
  ) => {
    setAlertConfig({ title, message, buttons });
    setAlertVisible(true);
  };

  const closeAlert = () => {
    setAlertVisible(false);
    setTimeout(
      () => setAlertConfig({ title: "", message: "", buttons: undefined }),
      200
    );
  };

  // LÓGICA DE IMAGEN
  const handleImagePress = () => {
    if (!profileImage) {
      showChangePhotoOptions();
      return;
    }
    showAlert("Foto de Perfil", "¿Qué te gustaría hacer con tu imagen?", [
      {
        text: "Ver en grande",
        style: "default",
        onPress: () => {
          closeAlert();
          setFullImageVisible(true);
        },
      },
      {
        text: "Cambiar imagen",
        style: "default",
        onPress: () => {
          closeAlert();
          setTimeout(showChangePhotoOptions, 300);
        },
      },
      { text: "Cancelar", style: "cancel", onPress: closeAlert },
    ]);
  };

  const showChangePhotoOptions = () => {
    showAlert("Cambiar Foto", "Elige el origen de tu nueva imagen:", [
      {
        text: "Usar Cámara",
        style: "default",
        onPress: () => {
          closeAlert();
          pickFromCamera().catch(() =>
            showAlert("Permiso denegado", "Necesitas dar acceso a la cámara.")
          );
        },
      },
      {
        text: "Abrir Galería",
        style: "default",
        onPress: () => {
          closeAlert();
          pickFromGallery().catch(() =>
            showAlert("Permiso denegado", "Necesitas dar acceso a la galería.")
          );
        },
      },
      { text: "Cancelar", style: "cancel", onPress: closeAlert },
    ]);
  };

  // GUARDAR CAMBIOS
  const handleSave = async () => {
    try {
      await saveProfile();
      showAlert("¡Todo listo!", "Tu perfil se ha actualizado correctamente.");
    } catch {
      showAlert("Error", "Hubo un problema al guardar los cambios.");
    }
  };

  // RESET PASSWORD
  const handleResetPassword = async () => {
    try {
      await resetPassword();
      showAlert(
        "Correo Enviado",
        `Se envió un enlace a ${user?.email} para restablecer tu contraseña.`
      );
    } catch {
      showAlert("Error", "No se pudo enviar el correo de recuperación.");
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      await logout();
      showAlert("Sesión Cerrada", "Ahora estás navegando como invitado.", [
        {
          text: "OK",
          style: "default",
          onPress: () => {
            closeAlert();
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: "Home" as never }],
              })
            );
          },
        },
      ]);
    } catch {
      showAlert("Error", "No se pudo cerrar sesión.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const currentAlertButtons = alertConfig.buttons || [
    { text: "Entendido", onPress: closeAlert, style: "default" as const },
  ];

  // RENDERIZADO VISUAL
  return (
    <SafeAreaView style={styles.container}>
      {/* Modal imagen en grande */}
      <Modal
        visible={fullImageVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFullImageVisible(false)}
      >
        <Pressable
          style={styles.fullImageOverlay}
          onPress={() => setFullImageVisible(false)}
        >
          <Image
            source={{ uri: profileImage || "" }}
            style={styles.fullImage}
            resizeMode="contain"
          />
          <TouchableOpacity
            style={styles.closeImageButton}
            onPress={() => setFullImageVisible(false)}
          >
            <MaterialIcons name="close" size={30} color="#fff" />
          </TouchableOpacity>
        </Pressable>
      </Modal>

      {/* Modal alerta personalizada */}
      <Modal
        animationType="fade"
        transparent
        visible={alertVisible}
        onRequestClose={closeAlert}
      >
        <Pressable style={styles.alertOverlay} onPress={closeAlert}>
          <Pressable
            style={styles.alertContainer}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={styles.alertTitle}>{alertConfig.title}</Text>
            <Text style={styles.alertMessage}>{alertConfig.message}</Text>
            <View style={styles.alertButtonContainer}>
              {currentAlertButtons.map((btn, index) => {
                let btnStyle = styles.alertButtonDefault;
                let textStyle = styles.alertButtonTextDefault;
                if (btn.style === "cancel") {
                  btnStyle = styles.alertButtonCancel;
                  textStyle = styles.alertButtonTextCancel;
                } else if (btn.style === "destructive") {
                  btnStyle = styles.alertButtonDestructive;
                  textStyle = styles.alertButtonTextDestructive;
                }
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.alertButtonBase,
                      btnStyle,
                      currentAlertButtons.length > 2
                        ? { width: "100%", marginBottom: 8 }
                        : { flex: 1, marginHorizontal: 5 },
                    ]}
                    onPress={btn.onPress}
                  >
                    <Text style={[styles.alertButtonTextBase, textStyle]}>
                      {btn.text}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Perfil</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {/* Avatar */}
        <TouchableOpacity
          style={styles.avatarContainer}
          onPress={handleImagePress}
          activeOpacity={0.8}
        >
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.avatarImage} />
          ) : (
            <View
              style={[
                styles.avatarImage,
                {
                  backgroundColor: "#eee",
                  justifyContent: "center",
                  alignItems: "center",
                },
              ]}
            >
              <MaterialIcons name="person" size={60} color="#aaa" />
            </View>
          )}
          <View style={styles.cameraButton}>
            <MaterialIcons name="camera-alt" size={20} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Badge rol */}
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {role === "owner" ? "DUEÑO / ADMIN" : "CLIENTE"}
          </Text>
        </View>

        {/* Username */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nombre de Usuario</Text>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            placeholder="Ingresa tu nombre de usuario . . ."
          />
        </View>

        {/* Email (solo lectura) */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Correo Electrónico (No editable)</Text>
          <TextInput
            style={[styles.input, styles.disabledInput]}
            value={user?.email || ""}
            editable={false}
          />
        </View>

        {/* UID (solo lectura) */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>ID de Usuario</Text>
          <TextInput
            style={[styles.input, styles.disabledInput, { fontSize: 12 }]}
            value={user?.uid || ""}
            editable={false}
          />
        </View>

        {/* Reset password */}
        <TouchableOpacity
          style={styles.passwordButton}
          onPress={handleResetPassword}
        >
          <MaterialIcons name="lock-reset" size={20} color={"#cba80bff"} />
          <Text style={[styles.passwordText, { color: "#cba80bff" }]}>
            Enviar correo para cambiar contraseña
          </Text>
        </TouchableOpacity>

        {/* Guardar cambios */}
        {hasChanges && (
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Guardar Cambios</Text>
            )}
          </TouchableOpacity>
        )}

        {/* Cerrar sesión */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="#fff" />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ESTILOS
const styles = StyleSheet.create({
  container: {
    top: 30,
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "KalamBold",
    color: COLORS.text,
  },
  content: {
    padding: 20,
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 15,
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#fff",
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    padding: 10,
    borderRadius: 20,
    elevation: 4,
  },
  roleBadge: {
    backgroundColor: "#e0f2f1",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    marginBottom: 25,
  },
  roleText: {
    color: "#00695c",
    fontFamily: "KalamBold",
    fontSize: 14,
    fontWeight: "bold",
  },
  formGroup: {
    width: "100%",
    marginBottom: 15,
  },
  label: {
    fontFamily: "KalamBold",
    color: COLORS.textSecondary,
    marginBottom: 5,
    marginLeft: 5,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontFamily: "KalamBold",
    fontSize: 16,
    color: COLORS.text,
    elevation: 1,
  },
  disabledInput: {
    backgroundColor: "#e9e9e9",
    color: "#888",
  },
  passwordButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
    marginBottom: 20,
    padding: 10,
  },
  passwordText: {
    color: COLORS.primary,
    fontFamily: "KalamBold",
    marginLeft: 10,
    textDecorationLine: "underline",
  },
  saveButton: {
    backgroundColor: "#48a24fff",
    width: "100%",
    paddingVertical: 12,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    marginBottom: 15,
  },
  saveButtonText: {
    color: "#fff",
    fontFamily: "KalamBold",
    fontSize: 18,
  },
  logoutButton: {
    flexDirection: "row",
    backgroundColor: "#ff4444",
    width: "100%",
    paddingVertical: 12,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
  logoutText: {
    color: "#fff",
    fontFamily: "KalamBold",
    fontSize: 16,
    marginLeft: 10,
  },
  alertOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  alertContainer: {
    width: "85%",
    backgroundColor: "#fff",
    padding: 25,
    borderRadius: 20,
    elevation: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  alertTitle: {
    fontSize: 22,
    fontFamily: "KalamBold",
    marginBottom: 10,
    color: "#333",
    textAlign: "center",
  },
  alertMessage: {
    fontSize: 16,
    fontFamily: "KalamBold",
    textAlign: "center",
    marginBottom: 25,
    color: "#666",
    lineHeight: 22,
  },
  alertButtonContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    width: "100%",
  },
  alertButtonBase: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    minWidth: 100,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  alertButtonTextBase: {
    fontFamily: "KalamBold",
    fontSize: 16,
    fontWeight: "600",
  },
  alertButtonDefault: {
    backgroundColor: "#48a24fff",
  },
  alertButtonTextDefault: {
    color: "#fff",
  },
  alertButtonCancel: {
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  alertButtonTextCancel: {
    color: "#666",
  },
  alertButtonDestructive: {
    backgroundColor: "#ff4444",
  },
  alertButtonTextDestructive: {
    color: "#fff",
  },
  fullImageOverlay: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: width,
    height: height * 0.8,
  },
  closeImageButton: {
    position: "absolute",
    top: 50,
    right: 20,
    padding: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 25,
  },
});

// EXPORTACIÓN
export default ProfileScreen;
